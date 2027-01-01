package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"reflect"
	"slices"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/machines"
	"pi-web/internal/ownerlock"
	"pi-web/internal/pikeeper"
	"pi-web/internal/workers"
)

// stubAdopter gives out what a test wants.
type stubAdopter struct {
	mu     sync.Mutex
	adopt  func(pi pikeeper.Pi) (workers.Adoption, error)
	copies map[string]map[int64]string
	ended  []string
}

func (a *stubAdopter) Adopt(pi pikeeper.Pi, copies map[int64]string, _ workers.SteerKeeper) (workers.Adoption, error) {
	a.mu.Lock()
	if a.copies == nil {
		a.copies = map[string]map[int64]string{}
	}
	a.copies[pi.ID] = copies
	a.mu.Unlock()
	return a.adopt(pi)
}

func (a *stubAdopter) End(id string) error {
	a.mu.Lock()
	defer a.mu.Unlock()
	a.ended = append(a.ended, id)
	return nil
}

func (c *compactServer) runningPi(t *testing.T) pikeeper.Pi {
	t.Helper()
	resolved, err := c.resolveSummary(c.id)
	if err != nil {
		t.Fatal(err)
	}
	return pikeeper.Pi{ID: "pi-1", SessionID: c.id, SessionPath: resolved.Path, Owner: "lock-of-pi-1"}
}

func TestARunningPiIsTakenOver(t *testing.T) {
	c := newCompactServer(t)
	c.pi.setRunning(true)
	from := &stubAdopter{adopt: func(pikeeper.Pi) (workers.Adoption, error) { return workers.Adoption{Worker: c.pi}, nil }}
	c.TakeOverPis([]pikeeper.Pi{c.runningPi(t)}, from)
	if state := c.chatSender.Status(c.id).State; state != workers.WorkerStateRunning {
		t.Errorf("state %q", state)
	}
	if code, got := c.chat(t, "for the running pi"); code != http.StatusOK && code != http.StatusAccepted {
		t.Fatalf("chat = %d %v", code, got)
	}
	eventually(t, "the message", func() bool { return slices.Contains(c.pi.seenPrompts(), "for the running pi") })
	if n := c.spawned.Load(); n != 0 || len(from.ended) != 0 {
		t.Errorf("%d other pis started, %v ended", n, from.ended)
	}
}

// Also one that comes when the start of pi-web no longer waits.
func TestAMessageWaitsForAPiThatIsTakenOverSlowly(t *testing.T) {
	before := takeOverLimit
	takeOverLimit = 50 * time.Millisecond
	t.Cleanup(func() { takeOverLimit = before })
	c := newCompactServer(t)
	goOn := make(chan struct{})
	from := &stubAdopter{adopt: func(pikeeper.Pi) (workers.Adoption, error) { <-goOn; return workers.Adoption{Worker: c.pi}, nil }}
	began := time.Now()
	c.TakeOverPis([]pikeeper.Pi{c.runningPi(t)}, from)
	if took := time.Since(began); took > 5*time.Second {
		t.Fatalf("the start took %v", took)
	}
	if state := c.chatSender.Status(c.id).State; state != workers.WorkerStateRunning {
		t.Errorf("shown as %q", state)
	}
	if _, err := c.chatQueue.Add(c.id, "queued", "", nil, ""); err != nil {
		t.Fatal(err)
	}
	go c.chat(t, "early")
	time.Sleep(200 * time.Millisecond)
	if n := c.spawned.Load(); n != 0 || len(c.pi.seenPrompts()) != 0 {
		t.Fatalf("%d pis started, prompts %q", n, c.pi.seenPrompts())
	}
	close(goOn)
	eventually(t, "the message", func() bool { return slices.Contains(c.pi.seenPrompts(), "early") })
	if n := c.spawned.Load(); n != 0 {
		t.Errorf("%d other pis started", n)
	}
}

func TestPisThatAreNotTakenOverEnd(t *testing.T) {
	fastTries(t)
	for name, tc := range map[string]struct {
		change func(pi *pikeeper.Pi)
		adopt  func() (workers.Adoption, error)
	}{
		"the session is gone":   {change: func(pi *pikeeper.Pi) { pi.SessionID = "nothing.jsonl" }},
		"the session has moved": {change: func(pi *pikeeper.Pi) { pi.SessionPath += ".old" }},
		"it cannot be attached": {adopt: func() (workers.Adoption, error) { return workers.Adoption{}, errors.New("no") }},
	} {
		t.Run(name, func(t *testing.T) {
			c := newCompactServer(t)
			pi := c.runningPi(t)
			if tc.change != nil {
				tc.change(&pi)
			}
			from := &stubAdopter{adopt: func(pikeeper.Pi) (workers.Adoption, error) {
				if tc.adopt == nil {
					t.Error("taken over")
					return workers.Adoption{}, errors.New("no")
				}
				return tc.adopt()
			}}
			c.TakeOverPis([]pikeeper.Pi{pi}, from)
			if !reflect.DeepEqual(from.ended, []string{"pi-1"}) {
				t.Errorf("ended %v", from.ended)
			}
			// The session is usable again, with a pi of its own.
			if code, got := c.chat(t, "hello"); code != http.StatusOK && code != http.StatusAccepted {
				t.Fatalf("chat = %d %v", code, got)
			}
			eventually(t, "a new pi", func() bool { return c.spawned.Load() == 1 })
		})
	}
	t.Run("it has nothing to do", func(t *testing.T) {
		c := newCompactServer(t)
		old := &closingPi{stubPi: newStubPi()}
		c.TakeOverPis([]pikeeper.Pi{c.runningPi(t)}, &stubAdopter{adopt: func(pikeeper.Pi) (workers.Adoption, error) {
			return workers.Adoption{Worker: old, IsIdle: true}, nil
		}})
		if !old.isClosed || c.chatSender.Status(c.id).State != workers.WorkerStateIdle {
			t.Errorf("closed %v, %+v", old.isClosed, c.chatSender.Status(c.id))
		}
	})
}

type closingPi struct {
	*stubPi
	isClosed bool
}

func (p *closingPi) Close() error { p.isClosed = true; return nil }

func TestWhatStillRunsIsFollowedToItsEnd(t *testing.T) {
	c := newCompactServer(t)
	end := make(chan struct{})
	from := &stubAdopter{adopt: func(pikeeper.Pi) (workers.Adoption, error) {
		return workers.Adoption{Worker: c.pi, Bash: func(ctx context.Context) workers.BashCommand {
			select {
			case <-end:
				return workers.BashCommand{Command: "make", State: workers.BashDone}
			case <-ctx.Done():
				return workers.BashCommand{Command: "make", State: workers.BashCancelled}
			}
		}}, nil
	}}
	c.TakeOverPis([]pikeeper.Pi{c.runningPi(t)}, from)
	if status := c.chatSender.Status(c.id); status.State != workers.WorkerStateRunning || !status.BashOnly {
		t.Errorf("%+v", status)
	}
	if _, _, err := c.chatSender.StartBash(c.id, "", workers.BashCommand{Command: "other"}); !errors.Is(err, workers.ErrBashRunning) {
		t.Errorf("a second command: %v", err)
	}
	close(end)
	eventually(t, "its end", func() bool { return c.chatSender.Status(c.id).State == workers.WorkerStateIdle })
}

// The copy of a message goes to the pi that gets it. Nobody else settles it while the pi
// lives, and not before its worker has told what became of it.
func TestOnlyTheWorkerOfAPiSettlesItsCopies(t *testing.T) {
	if !ownerlock.HeldByChildren {
		t.Skip("there is no keeper")
	}
	c := newCompactServer(t)
	dir := filepath.Join(c.agentDir, "owners")
	open := func() *ownerlock.Owner {
		owner, err := ownerlock.New(dir)
		if err != nil {
			t.Fatal(err)
		}
		return owner
	}
	c.owner = open()
	c.chatQueue.Owner = c.owner.ID
	pi := open()
	running := c.runningPi(t)
	sent, err := c.addCopy(c.id, running.SessionPath, chat.Request{Message: "used by an extension"})
	if err != nil {
		t.Fatal(err)
	}
	if err := c.GiveCopy(c.id, pi.ID, sent.CopyID); err != nil {
		t.Fatal(err)
	}
	other, err := c.addCopy(c.id, running.SessionPath, chat.Request{Message: "not given yet"})
	if err != nil {
		t.Fatal(err)
	}
	listed := func() (texts []string) {
		snap, err := c.chatQueue.List(c.id)
		if err != nil {
			t.Fatal(err)
		}
		for _, item := range snap.Items {
			texts = append(texts, fmt.Sprintf("%s unsure=%v", item.Message, item.Unsure))
		}
		return texts
	}
	c.settleCopiesOfEnded()
	if got := listed(); len(got) != 0 {
		t.Fatalf("shown while pi has it: %q", got)
	}

	// pi used it and ended at once. Its lock is free, and the worker still reads its lines.
	pi.Close()
	c.settleCopiesOfEnded()
	if got := listed(); len(got) != 0 {
		t.Fatalf("shown as stopped before the worker said a word: %q", got)
	}
	settled := make(chan struct{})
	c.SettleCopies(c.id, pi.ID, workers.CopyUsed, []int64{sent.CopyID}, func() { close(settled) })
	<-settled
	c.ReleaseOwner(pi.ID)
	if _, err := os.Stat(filepath.Join(dir, pi.ID)); err == nil {
		t.Error("its lock file is left behind")
	}
	if _, err := os.Stat(filepath.Join(dir, c.owner.ID)); err != nil {
		t.Error("the lock file of pi-web is gone")
	}
	c.settleCopiesOfEnded()
	if got := listed(); len(got) != 0 {
		t.Errorf("after it was settled: %q", got)
	}
	if left, err := c.chatQueue.Sent(c.id, c.chatQueue.Owner); err != nil || len(left) != 1 || left[0].Position != other.CopyID {
		t.Errorf("the other copy: %+v, %v", left, err)
	}
}

// A message whose pi has ended without a pi-web is settled by the next one, and only what
// that pi was given.
func TestTheNextPiWebGetsTheCopiesOfThatPiOnly(t *testing.T) {
	c := newCompactServer(t)
	c.chatQueue.Owner = "earlier pi-web"
	pi := c.runningPi(t)
	given, err := c.addCopy(c.id, pi.SessionPath, chat.Request{Message: "given"})
	if err != nil {
		t.Fatal(err)
	}
	if _, err := c.addCopy(c.id, pi.SessionPath, chat.Request{Message: "not given"}); err != nil {
		t.Fatal(err)
	}
	if err := c.GiveCopy(c.id, pi.Owner, given.CopyID); err != nil {
		t.Fatal(err)
	}
	c.chatQueue.ReleaseOwner(pi.Owner)
	c.chatQueue.Owner = "this pi-web"
	from := &stubAdopter{adopt: func(pikeeper.Pi) (workers.Adoption, error) { return workers.Adoption{Worker: c.pi}, nil }}
	c.TakeOverPis([]pikeeper.Pi{pi}, from)
	if want := map[int64]string{given.CopyID: "given"}; !reflect.DeepEqual(from.copies["pi-1"], want) {
		t.Errorf("got %v, want %v", from.copies["pi-1"], want)
	}
	others, err := c.chatQueue.OtherOwners()
	if want := map[string][]string{"earlier pi-web": {c.id}}; err != nil || !reflect.DeepEqual(others, want) {
		t.Errorf("others %v, %v", others, err)
	}
}

// The database was busy: the copy did not go over, so pi did not get the message either.
func TestAMessageWhoseCopyDidNotGoOverComesBack(t *testing.T) {
	c := newCompactServer(t)
	pi := c.runningPi(t)
	sent, err := c.addCopy(c.id, pi.SessionPath, chat.Request{Message: "not lost"})
	if err != nil {
		t.Fatal(err)
	}
	c.chatQueue.HoldOwner(pi.Owner)
	settled := make(chan struct{})
	c.SettleCopies(c.id, pi.Owner, workers.CopyLost, []int64{sent.CopyID}, func() { close(settled) })
	<-settled
	snap, err := c.chatQueue.List(c.id)
	if err != nil || len(snap.Items) != 1 || snap.Items[0].Message != "not lost" || !snap.Items[0].Stopped {
		t.Errorf("the user sees %+v, %v", snap.Items, err)
	}
}

// fastTries is for pis that the keeper does not hand over.
func fastTries(t *testing.T) {
	again, giveUp := adoptAgain, adoptGiveUp
	adoptAgain, adoptGiveUp = 10*time.Millisecond, 300*time.Millisecond
	t.Cleanup(func() { adoptAgain, adoptGiveUp = again, giveUp })
}

func TestAPiThatIsNotHandedOverIsTriedAgain(t *testing.T) {
	fastTries(t)
	c := newCompactServer(t)
	var tries atomic.Int32
	from := &stubAdopter{adopt: func(pikeeper.Pi) (workers.Adoption, error) {
		if tries.Add(1) < 4 {
			return workers.Adoption{}, errors.New("i/o timeout")
		}
		return workers.Adoption{Worker: c.pi}, nil
	}}
	c.TakeOverPis([]pikeeper.Pi{c.runningPi(t)}, from)
	if tries.Load() != 4 || len(from.ended) != 0 {
		t.Errorf("%d tries, ended %v", tries.Load(), from.ended)
	}

	// One that has ended by itself is not waited for.
	c = newCompactServer(t)
	var asked atomic.Int32
	c.TakeOverPis([]pikeeper.Pi{c.runningPi(t)}, &stubAdopter{adopt: func(pikeeper.Pi) (workers.Adoption, error) {
		asked.Add(1)
		return workers.Adoption{}, pikeeper.ErrUnknown
	}})
	if asked.Load() != 1 {
		t.Errorf("%d tries for a pi that is gone", asked.Load())
	}
}

func TestAMessageWhoseTurnComesWhilePiWebEndsKeepsItsPlace(t *testing.T) {
	for _, isQueued := range []bool{true, false} {
		c := newCompactServer(t)
		c.chatSender.(*workers.Manager).Leave()
		if isQueued {
			if _, err := c.chatQueue.Add(c.id, "next", "next", nil, ""); err != nil {
				t.Fatal(err)
			}
			c.queueDrainer.drainSession(c.id)
		} else if code, got := c.chat(t, "next"); code != http.StatusAccepted {
			t.Fatalf("chat = %d %v", code, got)
		}
		time.Sleep(200 * time.Millisecond)
		c.queueDrainer.stop()
		eventually(t, "the message in the queue", func() bool {
			snap, err := c.chatQueue.List(c.id)
			return err == nil && len(snap.Items) == 1 && snap.Items[0].Message == "next" && !snap.Items[0].Stopped
		})
	}
}

// survivingPi is one that a keeper holds.
type survivingPi struct{ *stubPi }

func (survivingPi) SurvivesRestart() bool { return true }

func TestAnUpdateDoesNotNameWhatGoesOn(t *testing.T) {
	for _, survives := range []bool{false, true} {
		c := newCompactServer(t)
		c.pi.setRunning(true)
		var worker workers.ChatWorker = c.pi
		if survives {
			worker = survivingPi{c.pi}
		}
		c.TakeOverPis([]pikeeper.Pi{c.runningPi(t)}, &stubAdopter{adopt: func(pikeeper.Pi) (workers.Adoption, error) {
			return workers.Adoption{Worker: worker}, nil
		}})
		// An update of this pi-web itself, and of one that a hub asks over HTTP.
		own, err := thisPiWeb{c.Server}.Process(t.Context())
		if err != nil {
			t.Fatal(err)
		}
		recorder := httptest.NewRecorder()
		c.handleMetrics(recorder, httptest.NewRequest(http.MethodGet, "/api/metrics", nil))
		t.Setenv(machines.AllowLoopbackEnv, "1")
		there := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) { _, _ = w.Write(recorder.Body.Bytes()) }))
		defer there.Close()
		remote, err := machines.Remote{Machine: machines.Machine{ID: "there", URL: there.URL, Token: "made-up"}}.Process(t.Context())
		if err != nil {
			t.Fatal(err)
		}
		for name, process := range map[string]machines.Process{"own": own, "over HTTP": remote} {
			if ends := slices.Contains(process.RunningSessions, c.id); ends == survives {
				t.Errorf("%s, survives %v: a restart ends %v", name, survives, process.RunningSessions)
			}
		}
	}
}

// Another pi-web, such as the development server, sees that the session runs.
func TestASessionThatRunsWithoutPiWebTakesNoMessage(t *testing.T) {
	c := newCompactServer(t)
	sign := filepath.Join(c.agentDir, "pi-web", "running", c.id)
	if err := errors.Join(os.MkdirAll(filepath.Dir(sign), 0o700), os.WriteFile(sign, []byte(`{"pid":1}`), 0o600)); err != nil {
		t.Fatal(err)
	}
	if code, got := c.chat(t, "wait for it"); code != http.StatusAccepted || got["external"] != true {
		t.Fatalf("chat = %d %v", code, got)
	}
	time.Sleep(100 * time.Millisecond)
	if n := c.spawned.Load(); n != 0 {
		t.Fatalf("%d pis started", n)
	}
	if err := os.Remove(sign); err != nil {
		t.Fatal(err)
	}
	eventually(t, "the message", func() bool { return slices.Contains(c.pi.seenPrompts(), "wait for it") })
}
