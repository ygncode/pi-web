package server

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"time"

	"pi-web/internal/machines"
)

const (
	machineEventName = "machine-event"
	connectionEvent  = "connection"
	// machineListInterval is how soon an open stream notices an added, changed
	// or removed machine.
	machineListInterval = 2 * time.Second
)

// machineEvents are the events passed on from machines other than the page's.
var machineEvents = map[string]bool{
	"status-snapshot": true,
	"status-delta":    true,
	"session-index":   true,
	inboxEvent:        true,
}

// machineEvent is the payload of the `machine-event` SSE event. Machine is
// empty for this pi-web itself.
type machineEvent struct {
	Machine string          `json:"machine"`
	Event   string          `json:"event"`
	Data    json.RawMessage `json:"data"`
}

// machineMessage is one formatted SSE event waiting to be sent.
type machineMessage struct {
	text string
	from context.Context // ends when its machine is removed or changed
}

// handleMachineEvents merges the __all__ event streams of this pi-web and its
// machines, so a page showing all of them still needs only one connection.
// Events of ?page=<machine id> (empty = this pi-web) keep their own names;
// those of the others arrive as `machine-event`.
func (s *Server) handleMachineEvents(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		w.Header().Set("Allow", "GET")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	flusher, ok := w.(http.Flusher)
	if !ok {
		writeJSONError(w, http.StatusInternalServerError, "streaming not supported")
		return
	}
	page := r.URL.Query().Get("page")
	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	fmt.Fprint(w, ":ok\n\n")
	flusher.Flush()

	var followers sync.WaitGroup
	defer followers.Wait()
	ctx, cancel := context.WithCancel(r.Context())
	defer cancel()

	// Unbuffered: while the browser is slow every machine waits, and each one's
	// own server drops events and resends its snapshots afterwards.
	messages := make(chan machineMessage)
	queue := func(ctx context.Context, text string) {
		select {
		case messages <- machineMessage{text, ctx}:
		case <-ctx.Done():
		}
	}
	onEvent := func(ctx context.Context, id string) func(machines.Event) {
		return func(event machines.Event) {
			if text := formatMachineEvent(id, page, event); text != "" {
				queue(ctx, text)
			}
		}
	}

	followers.Go(func() {
		// Without this pi-web's events the stream is incomplete; ending it
		// makes the browser reconnect.
		defer cancel()
		if page != "" {
			queue(ctx, formatConnection("", true))
		}
		s.followOwnEvents(ctx, onEvent(ctx, ""))
	})

	following := machineFollowers{}
	followListed := func() {
		// Like the proxy, never use a stored token once the hub has none.
		if s.machines == nil || !s.auth.Enabled() {
			return
		}
		list, err := s.machines.List()
		if err != nil {
			return
		}
		removed := following.update(ctx, list, func(ctx context.Context, machine machines.Machine) {
			followers.Go(func() {
				machines.Follow(ctx, machine, machines.AllEventsPath, machines.MaxEventsRetry, onEvent(ctx, machine.ID), func(online bool) {
					queue(ctx, formatConnection(machine.ID, online))
				})
			})
		})
		for _, id := range removed {
			fmt.Fprint(w, formatConnection(id, false))
			flusher.Flush()
		}
	}
	followListed()
	if _, listed := following[page]; page != "" && !listed {
		fmt.Fprint(w, formatConnection(page, false))
		flusher.Flush()
	}

	listTicker := time.NewTicker(machineListInterval)
	defer listTicker.Stop()
	for {
		select {
		case message := <-messages:
			if message.from.Err() != nil {
				continue
			}
			fmt.Fprint(w, message.text)
			flusher.Flush()
		case <-listTicker.C:
			followListed()
		case <-ctx.Done():
			return
		}
	}
}

// formatMachineEvent returns "" for an event that is not passed on.
func formatMachineEvent(id, page string, event machines.Event) string {
	if id != page {
		if !machineEvents[event.Name] || !json.Valid([]byte(event.Data)) {
			return ""
		}
		return wrapMachineEvent(id, event.Name, event.Data)
	}
	// Only the hub itself may speak for other machines.
	if event.Name == machineEventName {
		return ""
	}
	data := "data: " + strings.ReplaceAll(event.Data, "\n", "\ndata: ") + "\n\n"
	if event.Name == "" {
		return data
	}
	return "event: " + event.Name + "\n" + data
}

func formatConnection(id string, online bool) string {
	return wrapMachineEvent(id, connectionEvent, fmt.Sprintf(`{"online":%t}`, online))
}

func wrapMachineEvent(id, name, data string) string {
	msg, err := formatSSEJSONEvent(machineEventName, machineEvent{id, name, json.RawMessage(data)})
	if err != nil {
		return ""
	}
	return msg + "\n\n"
}

// followOwnEvents passes on what a browser on /events?id=__all__ would receive.
func (s *Server) followOwnEvents(ctx context.Context, onEvent func(machines.Event)) {
	s.FollowEvents(ctx, globalSessID, onEvent)
}

// FollowEvents passes on what a browser on /events?id=<topic> would receive,
// until ctx ends.
func (s *Server) FollowEvents(ctx context.Context, topic string, onEvent func(machines.Event)) {
	s.followStream(ctx, "/events", "id="+url.QueryEscape(topic), s.handleEvents, onEvent)
}

// FollowRunEnds passes on this machine's finished runs, as /api/run-ends
// streams them to a hub, until ctx ends.
func (s *Server) FollowRunEnds(ctx context.Context, onEnd func(data string)) {
	s.followStream(ctx, runEndsPath, "", s.handleRunEnds, func(event machines.Event) {
		if event.Name == runEndEvent {
			onEnd(event.Data)
		}
	})
}

func (s *Server) followStream(ctx context.Context, path, query string, handle http.HandlerFunc, onEvent func(machines.Event)) {
	ctx, cancel := context.WithCancel(ctx)
	reader, writer := io.Pipe()
	stopReading := context.AfterFunc(ctx, func() { reader.CloseWithError(ctx.Err()) })
	defer stopReading()

	request := (&http.Request{
		Method: http.MethodGet,
		URL:    &url.URL{Path: path, RawQuery: query},
	}).WithContext(ctx)
	var handler sync.WaitGroup
	handler.Go(func() {
		defer writer.Close()
		handle(pipeResponseWriter{writer, http.Header{}}, request)
	})
	_ = machines.ReadEvents(reader, onEvent)
	reader.Close()
	cancel()
	handler.Wait()
}

type pipeResponseWriter struct {
	*io.PipeWriter
	header http.Header
}

func (w pipeResponseWriter) Header() http.Header { return w.header }
func (w pipeResponseWriter) WriteHeader(int)     {}
func (w pipeResponseWriter) Flush()              {}
