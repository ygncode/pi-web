package server

import (
	"context"
	"errors"
	"fmt"
	"os"
	"sync"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/chatqueue"
	"pi-web/internal/workers"
)

// queueDrainer is the autonomous worker that pulls items off the per-session
// chat_queue and feeds them to the chat sender, whether or not anyone has the
// session open in a browser.
//
// Wake-up paths:
//
//   - kick(sessionID): called by the chat-queue HTTP handlers and by the
//     running-to-idle transition when a run settles. Cheap and immediate.
//   - periodic tick: a safety net that catches sessions whose kick was
//     dropped (the kick channel is bounded) or that ended up paused-then-
//     unpaused via another tab.
//   - startup: drain once when the drainer starts so items from a previous
//     server run pick up automatically.
//
// Concurrency: the drainer runs a single goroutine that processes one
// dispatch at a time. We rely on ChatSender.Status (cheap) to avoid
// double-dispatching while a previous Send is still streaming.
type queueDrainer struct {
	server     *Server
	kickCh     chan string
	stopCh     chan struct{}
	doneCh     chan struct{}
	tickPeriod time.Duration
	nowFn      func() time.Time

	// dispatchTimeout caps how long a single Send may block before we give up
	// on it. The dispatch goroutine will continue in the background; we just
	// stop blocking the drainer loop on it.
	dispatchTimeout time.Duration

	// dispatching holds the sessions whose popped item is on its way to the
	// worker. The send runs on its own goroutine and the session only reports
	// running once that goroutine reaches the worker manager, so without this
	// a second wake-up in between pops the next item too, and the two race:
	// they can arrive in the wrong order, the later one as a steer.
	dispatchMu  sync.Mutex
	dispatching map[string]bool
}

func newQueueDrainer(s *Server) *queueDrainer {
	return &queueDrainer{
		server:          s,
		kickCh:          make(chan string, 64),
		stopCh:          make(chan struct{}),
		doneCh:          make(chan struct{}),
		tickPeriod:      5 * time.Second,
		nowFn:           time.Now,
		dispatchTimeout: 30 * time.Second,
		dispatching:     make(map[string]bool),
	}
}

func (d *queueDrainer) start() {
	go d.run()
}

func (d *queueDrainer) stop() {
	close(d.stopCh)
	<-d.doneCh
}

// kick asks the drainer to re-evaluate one session promptly. Safe to call
// from any goroutine; never blocks.
func (d *queueDrainer) kick(sessionID string) {
	if d == nil || sessionID == "" {
		return
	}
	select {
	case d.kickCh <- sessionID:
	default:
		// Buffer full — the drainer's about to wake up anyway from a tick or
		// another kick. Dropping is safe because drainAll() catches up.
	}
}

func (d *queueDrainer) run() {
	defer close(d.doneCh)
	// Initial scan: pick up any items left from a previous server run.
	d.drainAll()
	ticker := time.NewTicker(d.tickPeriod)
	defer ticker.Stop()
	for {
		select {
		case <-d.stopCh:
			return
		case sessionID := <-d.kickCh:
			d.drainSession(sessionID)
			d.server.startWaiting(context.Background()) // its run can be over
		case <-ticker.C:
			d.drainAll()
		}
	}
}

func (d *queueDrainer) drainAll() {
	if d.server.chatQueue == nil {
		return
	}
	d.server.keepPaused()
	d.server.startWaiting(context.Background())
	ids, err := d.server.chatQueue.SessionsWithItems()
	if err != nil {
		fmt.Fprintf(os.Stderr, "queue drainer: list sessions: %v\n", err)
		return
	}
	for _, id := range ids {
		d.drainSession(id)
	}
}

func (d *queueDrainer) isDispatching(sessionID string) bool {
	d.dispatchMu.Lock()
	defer d.dispatchMu.Unlock()
	return d.dispatching[sessionID]
}

func (d *queueDrainer) setDispatching(sessionID string, dispatching bool) {
	d.dispatchMu.Lock()
	defer d.dispatchMu.Unlock()
	if dispatching {
		d.dispatching[sessionID] = true
		return
	}
	delete(d.dispatching, sessionID)
}

// restore puts an item pi never received back at its place in the queue.
func (d *queueDrainer) restore(item chatqueue.Item, cause error) {
	if err := d.server.chatQueue.Requeue(item.SessionID, item.Position); err != nil {
		fmt.Fprintf(os.Stderr, "queue drainer: restore %s position %d after %q failed: %v\n",
			item.SessionID, item.Position, cause, err)
		return
	}
	d.server.notifyQueueChanged(item.SessionID)
}

// forget is for commands of pi-web, which never get into the session.
func (d *queueDrainer) forget(item chatqueue.Item) {
	if err := d.server.chatQueue.Remove(item.SessionID, item.Position); err != nil {
		fmt.Fprintf(os.Stderr, "queue drainer: remove %s position %d: %v\n", item.SessionID, item.Position, err)
	}
}

func (d *queueDrainer) drainSession(sessionID string) {
	if sessionID == "" {
		return
	}
	if d.server.chatQueue == nil || d.server.chatSender == nil {
		return
	}
	paused, err := d.server.chatQueue.IsPaused(sessionID)
	if err != nil {
		fmt.Fprintf(os.Stderr, "queue drainer: IsPaused %s: %v\n", sessionID, err)
		return
	}
	if paused {
		return
	}
	if d.server.isPaused(sessionID) {
		return
	}
	if d.server.swarms != nil {
		if isWaiting, err := d.server.swarms.IsWaiting(sessionID); err != nil || isWaiting {
			return // for room, see startWaiting
		}
	}
	// If a previous Send for this session is still streaming, or another
	// process (a terminal pi) is running it, skip — we'll come back on the
	// next idle transition (or tick). A shell command alone is no reason to
	// wait: it may never end.
	status := d.server.chatSender.Status(sessionID)
	if (status.State == workers.WorkerStateRunning && !status.BashOnly) || d.server.runsOutsidePiWeb(sessionID) || d.isDispatching(sessionID) {
		return
	}
	// Resolve the on-disk path so chatSender can spawn the worker if needed.
	resolved, err := d.server.resolveSummary(sessionID)
	if err != nil {
		fmt.Fprintf(os.Stderr, "queue drainer: resolve %s: %v\n", sessionID, err)
		return
	}
	if !resolved.Session.ChatAvailable {
		// Chat is disabled for this session (e.g., its working directory was
		// removed). Leave the items in the queue; the user can clear them
		// from the UI.
		return
	}
	item, ok, err := d.server.chatQueue.SendHead(sessionID, fileSize(resolved.Path))
	if err != nil {
		fmt.Fprintf(os.Stderr, "queue drainer: SendHead %s: %v\n", sessionID, err)
		return
	}
	if !ok {
		return
	}
	if !d.server.telegram.mayRun(item.Source) {
		d.forget(item)
		d.server.telegram.noteDropped()
		d.server.notifyQueueChanged(sessionID) // the next one may
		return
	}
	req := chat.Request{Message: item.Message, Images: item.Images, CopyID: item.Position, Source: item.Source}
	if instructions, isCompact := chat.CompactCommand(item.Message); isCompact {
		// A queued "/compact" compacts when its turn comes. Sent as a prompt
		// it would reach the model as text.
		if err := d.server.startCompaction(sessionID, resolved.Path, instructions); err != nil {
			d.restore(item, err)
		} else {
			d.forget(item)
		}
	} else {
		d.setDispatching(sessionID, true)
		d.server.noteUserMessage(sessionID, item.Source)
		d.server.telegram.noteGiven(sessionID, req)
		d.server.noteRulesOnTheWay(sessionID, item.Message)
		started := d.server.startTask(func(taskCtx context.Context) {
			sent := false
			defer func() {
				d.setDispatching(sessionID, false)
				// A run that ended before Send returned.
				d.server.telegram.noteRunning(sessionID, false)
				if sent {
					// A short run can settle before Send returns, and its wake-up
					// is skipped while dispatching, so look again now.
					d.kick(sessionID)
				}
			}()
			ctx, cancel := context.WithTimeout(taskCtx, d.dispatchTimeout)
			defer cancel()
			var err error
			outOfTime := false
			if chat.IsReloadCommand(item.Message) {
				err = d.server.chatSender.Reload(ctx, sessionID, resolved.Path)
			} else {
				var send func(context.Context, func(error)) error
				if send, err = d.server.chatSender.StartSend(sessionID, resolved.Path, req); err == nil {
					// Asked again now that it is in line: what ends the permit later finds
					// it there, see telegramBot.holdBack.
					if !d.server.telegram.mayRun(item.Source) {
						cancel()
					}
					err = send(ctx, func(err error) {
						d.server.messageDidNotGoOut(sessionID)
						d.server.telegram.noteNotGiven(req)
						// Or shutting down. Those are restored below, at their old place.
						outOfTime = ctx.Err() != nil || errors.Is(err, workers.ErrEnding)
						if !outOfTime && !errors.Is(err, workers.ErrCompacting) {
							d.server.holdUnsent(sessionID, req)
							d.server.telegram.noteUnsent(req, err)
						}
					})
				}
			}
			if errors.Is(err, workers.ErrCompacting) || errors.Is(err, workers.ErrWorkerBusy) {
				// A compaction, or a run before a reload, got in first. pi never
				// saw the message, so it goes back to its place until that ends.
				d.restore(item, err)
				return
			}
			if errors.Is(err, workers.ErrStartStopped) {
				d.server.telegram.noteNotGiven(req)
				if !d.server.telegram.mayRun(item.Source) {
					d.server.messageDidNotGoOut(sessionID)
					d.forget(item)
					d.server.telegram.noteDropped()
					return
				}
				d.server.telegram.noteUnsent(req, err)
			}
			if chat.IsReloadCommand(item.Message) {
				d.forget(item)
			}
			if outOfTime {
				d.restore(item, err)
				return
			}
			if err != nil && !errors.Is(err, context.Canceled) && !errors.Is(err, workers.ErrStartStopped) {
				fmt.Fprintf(os.Stderr,
					"queue drainer: Send %s position %d failed: %v\n",
					sessionID, item.Position, err)
			}
			if sent = err == nil; !sent {
				d.server.rulesDidNotGoOut(sessionID)
			}
		})
		if !started {
			// Shutting down: the item was never sent, keep it for next start.
			d.setDispatching(sessionID, false)
			d.restore(item, errors.New("server is shutting down"))
		}
	}
	if msg, err := formatSSEJSONEvent("queue", map[string]any{"sessionId": sessionID}); err == nil {
		d.server.broadcast(sessionID, msg)
	}
}
