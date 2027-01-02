//go:build !windows

package rpc

import (
	"bufio"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net"
	"os"
	"os/exec"
	"path/filepath"
	"slices"
	"strings"
	"sync"
	"syscall"
	"testing"
	"time"

	"pi-web/internal/agentdir"
	"pi-web/internal/chat"
	"pi-web/internal/pikeeper"
	"pi-web/internal/workers"
)

func TestMain(m *testing.M) {
	if dir := os.Getenv("FAKE_PI"); dir != "" {
		standInPi(dir)
		return
	}
	os.Exit(m.Run())
}

// standInPi answers like pi. What it does follows from the words of a message, and it goes on
// when a file of that name is in dir.
func standInPi(dir string) {
	var mu sync.Mutex
	say := func(format string, args ...any) {
		mu.Lock()
		defer mu.Unlock()
		fmt.Printf(format+"\n", args...)
	}
	wait := func(name string) {
		for {
			if _, err := os.Stat(filepath.Join(dir, name)); err == nil {
				return
			}
			time.Sleep(5 * time.Millisecond)
		}
	}
	lines := bufio.NewScanner(os.Stdin)
	for lines.Scan() {
		var asked struct{ ID, Type, Message, Command string }
		_ = json.Unmarshal(lines.Bytes(), &asked)
		ok := func(data string) {
			say(`{"id":%q,"type":"response","command":%q,"success":true,"data":%s}`, asked.ID, asked.Type, data)
		}
		text, _ := json.Marshal(asked.Message)
		switch asked.Type {
		case "get_state":
			ok(`{"thinkingLevel":"low","isStreaming":false,"isCompacting":false,"model":{"id":"m","provider":"p"}}`)
		case "prompt":
			go func() {
				switch asked.Message {
				case "slow hook":
					wait("hook")
				case "handled":
					ok(`{"disposition":"handled"}`)
					return
				case "handled and out":
					ok(`{"disposition":"handled"}`)
					os.Exit(0)
				case "job":
					job := exec.Command("sleep", "60")
					_ = job.Start()
					go func() { _ = job.Wait() }()
					say(`{"type":"extension_ui_request","id":"w","method":"setWidget","widgetKey":"pi-web:background-jobs","widgetLines":["%d"]}`, job.Process.Pid)
					say(`{"type":"extension_ui_request","id":"s","method":"setStatus","statusKey":"k","statusText":"a status"}`)
				}
				say(`{"type":"agent_start"}`)
				ok(`{"disposition":"started"}`)
				say(`{"type":"message_start","message":{"role":"user","content":%s}}`, text)
				say(`{"type":"message_end","message":{"role":"user","content":%s}}`, text)
				say(`{"type":"message_start","message":{"role":"assistant","content":[]}}`)
				say(`{"type":"message_update","assistantMessageEvent":{"type":"text_start","contentIndex":0}}`)
				say(`{"type":"message_update","assistantMessageEvent":{"type":"text_delta","contentIndex":0,"delta":"so far"}}`)
				if asked.Message == "long" || asked.Message == "slow hook" {
					wait("go")
				}
				say(`{"type":"message_update","assistantMessageEvent":{"type":"text_delta","contentIndex":0,"delta":", and the rest"}}`)
				say(`{"type":"message_end","message":{"role":"assistant","content":[{"type":"text","text":"so far, and the rest"}]}}`)
				say(`{"type":"agent_end","messages":[]}`)
				say(`{"type":"agent_settled","aborted":false}`)
			}()
		case "bash":
			go func() {
				say(`{"id":%q,"type":"bash_execution_update","delta":"some output\n"}`, asked.ID)
				wait("bash")
				ok(`{"output":"some output\n","exitCode":0,"cancelled":false}`)
			}()
		case "abort_bash":
			_ = os.WriteFile(filepath.Join(dir, "aborted"), nil, 0o600)
			ok(`null`)
		case "never answered":
		default:
			ok(`{}`)
		}
	}
}

// piHouse is a computer with a keeper, on which one worker follows another as one pi-web
// follows another.
type piHouse struct {
	t            *testing.T
	dir, session string
	keeper       *pikeeper.Client
	cut          func() // ends the keeper

	mu       sync.Mutex
	previews []string
	runs     []string
	outcomes map[int64][]workers.CopyOutcome
	given    map[int64]string
	gone     []string
	hold     bool // the reports of copies are not saved
	held     []func()
}

func newPiHouse(t *testing.T) *piHouse {
	t.Helper()
	dir, err := os.MkdirTemp("", "house") // t.TempDir can be too long for a socket
	if err != nil {
		t.Fatal(err)
	}
	h := &piHouse{t: t, dir: dir, session: filepath.Join(dir, "s.jsonl"), outcomes: map[int64][]workers.CopyOutcome{}, given: map[int64]string{}}
	bin := filepath.Join(dir, "bin")
	test, _ := os.Executable()
	if err := errors.Join(os.MkdirAll(agentdir.WebDir(dir), 0o700), os.Mkdir(bin, 0o700), os.Symlink(test, filepath.Join(bin, "pi")),
		os.WriteFile(h.session, []byte(`{"type":"session","cwd":"`+dir+`"}`+"\n"), 0o600)); err != nil {
		t.Fatal(err)
	}
	t.Setenv("PATH", bin+":"+os.Getenv("PATH"))
	t.Setenv("FAKE_PI", dir)
	socket := filepath.Join(dir, "k.sock")
	listener, err := net.Listen("unix", socket)
	if err != nil {
		t.Fatal(err)
	}
	ctx, cancel := context.WithCancel(context.Background())
	served := make(chan struct{})
	go func() { defer close(served); pikeeper.NewKeeper(dir, func() bool { return true }).Serve(ctx, listener) }()
	h.cut = func() { cancel(); <-served }
	t.Cleanup(func() { h.cut(); os.RemoveAll(dir) })
	h.keeper = &pikeeper.Client{Socket: socket, Launch: func() error { return errors.New("no launch in this test") }}
	return h
}

func (h *piHouse) sinks() WorkerSinks {
	return WorkerSinks{
		SessionID: "s", Keeper: h.keeper,
		Stream: func(preview StreamPreview) {
			h.mu.Lock()
			defer h.mu.Unlock()
			h.previews = append(h.previews, preview.Content)
		},
		Run: func(event RunEvent) { h.mu.Lock(); defer h.mu.Unlock(); h.runs = append(h.runs, event.State) },
		Copies: func(_ string, outcome workers.CopyOutcome, ids []int64, settled func()) {
			h.mu.Lock()
			for _, id := range ids {
				h.outcomes[id] = append(h.outcomes[id], outcome)
			}
			if h.hold {
				h.held = append(h.held, settled)
				settled = func() {}
			}
			h.mu.Unlock()
			settled()
		},
		GiveCopy:  func(owner string, id int64) error { h.mu.Lock(); defer h.mu.Unlock(); h.given[id] = owner; return nil },
		OwnerGone: func(owner string) { h.mu.Lock(); defer h.mu.Unlock(); h.gone = append(h.gone, owner) },
	}
}

func (h *piHouse) start() *piRPCWorker {
	h.t.Helper()
	worker, err := NewPiWorkerWithStream(h.session, h.sinks())
	if err != nil {
		h.t.Fatal(err)
	}
	return worker.(*piRPCWorker)
}

// next is what the next pi-web gets.
func (h *piHouse) next(copies map[int64]string) (*piRPCWorker, workers.Adoption) {
	h.t.Helper()
	h.mu.Lock()
	h.previews, h.runs = nil, nil
	h.mu.Unlock()
	pis, err := h.keeper.List()
	if err != nil || len(pis) != 1 {
		h.t.Fatalf("the keeper has %v, %v", pis, err)
	}
	adopted, err := AdoptPi(pis[0], h.sinks(), copies, &keptMessages{})
	if err != nil {
		h.t.Fatal(err)
	}
	return adopted.Worker.(*piRPCWorker), adopted
}

func (h *piHouse) let(name string) {
	h.t.Helper()
	if err := os.WriteFile(filepath.Join(h.dir, name), nil, 0o600); err != nil {
		h.t.Fatal(err)
	}
}

func (h *piHouse) send(w *piRPCWorker, message string, copyID int64) {
	go func() { _ = w.Prompt(context.Background(), chat.Request{Message: message, CopyID: copyID}) }()
}

func (h *piHouse) until(what string, reached func() bool) {
	h.t.Helper()
	for deadline := time.Now().Add(20 * time.Second); time.Now().Before(deadline); time.Sleep(5 * time.Millisecond) {
		h.mu.Lock()
		isReached := reached()
		h.mu.Unlock()
		if isReached {
			return
		}
	}
	h.t.Fatalf("not reached: %s", what)
}

func (h *piHouse) lastPreview() string {
	if len(h.previews) == 0 {
		return ""
	}
	return h.previews[len(h.previews)-1]
}

func isRunning(w *piRPCWorker) bool { return w.Status().State == workers.WorkerStateRunning }

// crash is what the keeper and pi see when pi-web is killed.
func crash(w *piRPCWorker) {
	w.mu.Lock()
	w.kept.isLeft.Store(true) // this process still runs, and would report the end
	w.mu.Unlock()
	w.kept.process.Leave()
}

func TestARunningResponseSurvivesARestart(t *testing.T) {
	for name, end := range map[string]func(t *testing.T, w *piRPCWorker){
		"restart": func(t *testing.T, w *piRPCWorker) {
			if !w.Leave() {
				t.Fatal("did not leave a running pi")
			}
		},
		"crash": func(_ *testing.T, w *piRPCWorker) { crash(w) },
	} {
		t.Run(name, func(t *testing.T) {
			h := newPiHouse(t)
			w := h.start()
			pid := w.PID()
			h.send(w, "long", 7)
			h.until("its first text", func() bool { return h.lastPreview() == "so far" })
			if h.given[7] != w.kept.process.Owner {
				t.Errorf("the copy belongs to %q", h.given[7])
			}
			end(t, w)
			time.Sleep(50 * time.Millisecond)

			// The copy was written to the session, so it has none any more.
			w, adopted := h.next(nil)
			if w.PID() != pid || !isRunning(w) || adopted.IsIdle {
				t.Fatalf("pid %d, want %d; %+v", w.PID(), pid, w.Status())
			}
			h.let("go")
			h.until("the end", func() bool { return slices.Contains(h.runs, RunStateIdle) })
			if !slices.Contains(h.previews, "so far, and the rest") {
				t.Errorf("text %q", h.previews)
			}
			if err := w.Prompt(context.Background(), chat.Request{Message: "another"}); err != nil {
				t.Errorf("the next message: %v", err)
			}
			h.until("quiet", func() bool { return !isRunning(w) })
			if w.Status().Model != "m" {
				t.Errorf("model %q", w.Status().Model)
			}
			if w.Leave() {
				t.Error("left an idle pi")
			}
			if err := w.Close(); err != nil || syscall.Kill(pid, 0) == nil {
				t.Errorf("pi goes on: %v", err)
			}
		})
	}
}

func TestAMessageThatPiHasNotAnsweredSurvivesARestart(t *testing.T) {
	h := newPiHouse(t)
	w := h.start()
	h.send(w, "slow hook", 3)
	h.until("the message", func() bool { return h.given[3] != "" })
	if !w.Leave() {
		t.Fatal("did not leave it")
	}
	time.Sleep(50 * time.Millisecond)
	if len(h.outcomes) != 0 {
		t.Errorf("reported %v after it left", h.outcomes)
	}
	// 4 was never given to pi: pi-web ended right before.
	w, _ = h.next(map[int64]string{3: "slow hook", 4: "never sent"})
	if !isRunning(w) {
		t.Errorf("%+v", w.Status())
	}
	h.let("hook")
	h.let("go")
	h.until("the end", func() bool { return len(h.outcomes[3]) > 0 && len(h.outcomes[4]) > 0 })
	if h.outcomes[3][0] != workers.CopyWritten || !slices.Equal(h.outcomes[4], []workers.CopyOutcome{workers.CopyLost}) {
		t.Errorf("outcomes %v", h.outcomes)
	}
}

// A stop of pi-web must not wait for a pi that it has let go.
func TestNobodyWaitsForAPiThatWasLeft(t *testing.T) {
	h := newPiHouse(t)
	w := h.start()
	h.send(w, "long", 0)
	h.until("its first text", func() bool { return h.lastPreview() == "so far" })
	waits := func(ctx context.Context, what func(context.Context) error) chan error {
		over := make(chan error, 1)
		go func() { over <- what(ctx) }()
		return over
	}
	request := waits(context.Background(), func(ctx context.Context) error {
		_, err := w.sendAndAwait(ctx, map[string]any{"id": w.nextID(), "type": "never answered"})
		return err
	})
	task, cancel := context.WithCancel(context.Background())
	defer cancel()
	message := waits(task, func(ctx context.Context) error { return w.Prompt(ctx, chat.Request{Message: "slow hook", CopyID: 8}) })
	h.until("the message", func() bool { return h.given[8] != "" })
	time.Sleep(50 * time.Millisecond)
	if !w.Leave() {
		t.Fatal("did not leave it")
	}
	select {
	case err := <-request:
		if !errors.Is(err, pikeeper.ErrLeft) {
			t.Errorf("the request: %v", err)
		}
	case <-time.After(5 * time.Second):
		t.Error("the request still waits")
	}
	// pi has the message, so it was not refused.
	select {
	case err := <-message:
		t.Errorf("the message: %v", err)
	case <-time.After(100 * time.Millisecond):
	}
	cancel()
	if err := <-message; !errors.Is(err, context.Canceled) {
		t.Errorf("the message at the end: %v", err)
	}
	// One that comes too late never reaches pi. The next pi-web sees that in the lines.
	if err := w.Prompt(context.Background(), chat.Request{Message: "too late", CopyID: 9}); err == nil {
		t.Error("a message after pi was left")
	}
	if len(h.outcomes) != 0 {
		t.Errorf("outcomes %v", h.outcomes)
	}
}

func TestAShellCommandSurvivesARestart(t *testing.T) {
	h := newPiHouse(t)
	w := h.start()
	task, cancel := context.WithCancel(context.Background())
	over := make(chan struct{})
	go func() {
		defer close(over)
		w.Bash(task, workers.BashCommand{Command: "make", State: workers.BashRunning})
	}()
	h.until("the command", func() bool { return len(w.Status().Bash) == 1 && w.Status().Bash[0].Output != "" })
	if !w.Leave() {
		t.Fatal("did not leave it")
	}
	cancel() // as the shutdown does with all tasks
	<-over
	w, adopted := h.next(nil)
	if adopted.Bash == nil || !w.Status().BashOnly {
		t.Fatalf("%+v", w.Status())
	}
	if _, err := os.Stat(filepath.Join(h.dir, "aborted")); err == nil {
		t.Error("the shutdown stopped the command")
	}
	h.let("bash")
	if outcome := adopted.Bash(context.Background()); outcome.State != workers.BashDone || outcome.Command != "make" || outcome.Output != "some output" && outcome.Output != "some output\n" {
		t.Errorf("%+v", outcome)
	}
}

func TestAnIdlePiWithABackgroundJobSurvivesARestart(t *testing.T) {
	h := newPiHouse(t)
	w := h.start()
	h.send(w, "job", 0)
	h.until("the job", func() bool { return w.BackgroundJobs() == 1 })
	h.until("quiet", func() bool { return !isRunning(w) })
	used := w.lastActive.Load()
	time.Sleep(time.Second)
	for range 3 {
		if !w.Leave() {
			t.Fatal("did not leave a pi with a job")
		}
		time.Sleep(30 * time.Millisecond)
		var adopted workers.Adoption
		w, adopted = h.next(nil)
		if adopted.IsIdle || isRunning(w) || w.BackgroundJobs() != 1 {
			t.Fatalf("idle %v, %d jobs, %+v", adopted.IsIdle, w.BackgroundJobs(), w.Status())
		}
		if statuses := w.Status().ExtensionStatuses; len(statuses) != 1 || statuses[0].Text != "a status" {
			t.Errorf("statuses %v", statuses)
		}
		if moved := time.Duration(w.lastActive.Load() - used); moved.Abs() > 500*time.Millisecond {
			t.Errorf("the time of the last use moved by %v", moved)
		}
		h.until("the answer of get_state", func() bool { return w.Status().Model == "m" })
	}
	if len(h.outcomes) != 0 {
		t.Errorf("outcomes %v", h.outcomes)
	}
}

// Without the lines nobody knows whether pi has a job, so it is not ended as idle.
func TestAPiWhoseLinesAreLost(t *testing.T) {
	h := newPiHouse(t)
	w := h.start()
	h.send(w, "job", 5)
	h.until("the job", func() bool { return w.BackgroundJobs() == 1 })
	h.until("quiet", func() bool { return !isRunning(w) })
	w.Leave()
	if err := errors.Join(os.WriteFile(h.session+"n", []byte("{}\n"), 0o600), os.Rename(h.session+"n", h.session)); err != nil {
		t.Fatal(err)
	}
	w, adopted := h.next(map[int64]string{6: "in doubt"})
	if adopted.IsIdle || w.BackgroundJobs() == 0 {
		t.Errorf("idle %v, %d jobs", adopted.IsIdle, w.BackgroundJobs())
	}
	if !slices.Equal(h.outcomes[6], []workers.CopyOutcome{workers.CopyUnsure}) {
		t.Errorf("outcomes %v", h.outcomes)
	}
	h.until("pi says that it is idle", func() bool { return !isRunning(w) })
	h.send(w, "job", 0)
	h.until("the lines tell again", func() bool { w.mu.Lock(); defer w.mu.Unlock(); return !w.jobsUnknown })
}

func TestLinesStayUntilTheirMessagesAreSettled(t *testing.T) {
	h := newPiHouse(t)
	h.hold = true
	w := h.start()
	h.send(w, "handled", 9)
	h.until("its report", func() bool { return len(h.outcomes[9]) == 1 })
	h.until("quiet", func() bool { return !isRunning(w) })
	if _, err := w.GetState(context.Background()); err != nil { // another line from a quiet pi
		t.Fatal(err)
	}
	time.Sleep(50 * time.Millisecond)
	crash(w)
	// The report was not saved: the copy is still there, and only the lines tell of it.
	w, _ = h.next(map[int64]string{9: "handled"})
	h.until("a second report", func() bool { return len(h.outcomes[9]) == 2 })
	if !slices.Equal(h.outcomes[9], []workers.CopyOutcome{workers.CopyUsed, workers.CopyUsed}) {
		t.Fatalf("outcomes %v", h.outcomes)
	}
	h.mu.Lock()
	saved := h.held
	h.hold, h.held = false, nil
	h.mu.Unlock()
	saved[len(saved)-1]()
	h.until("the lines to go", func() bool { w.mu.Lock(); defer w.mu.Unlock(); return w.kept.dropped > 0 })
}

func TestAPiThatEndsReportsEverythingBeforeItsOwnerIsFree(t *testing.T) {
	h := newPiHouse(t)
	h.hold = true
	w := h.start()
	h.send(w, "handled and out", 2)
	h.until("the end of pi", func() bool { return w.Status().State == workers.WorkerStateError })
	h.until("its report", func() bool { return len(h.outcomes[2]) == 1 })
	time.Sleep(50 * time.Millisecond)
	if h.outcomes[2][0] != workers.CopyUsed || len(h.gone) != 0 {
		t.Fatalf("outcomes %v, gone %v", h.outcomes, h.gone)
	}
	for _, settled := range h.held {
		settled()
	}
	if !slices.Equal(h.gone, []string{w.kept.process.Owner}) {
		t.Errorf("gone %v", h.gone)
	}
}

func TestWithoutItsKeeperNobodyKnowsWhatPiGot(t *testing.T) {
	h := newPiHouse(t)
	w := h.start()
	h.send(w, "slow hook", 1)
	h.until("the message", func() bool { return h.given[1] != "" })
	time.Sleep(50 * time.Millisecond)
	w.kept.process.Leave() // the connection breaks
	h.until("the report", func() bool { return len(h.outcomes[1]) == 1 })
	if h.outcomes[1][0] != workers.CopyUnsure {
		t.Errorf("outcomes %v", h.outcomes)
	}
	h.until("the end of pi", func() bool { return errors.Is(syscall.Kill(w.PID(), 0), syscall.ESRCH) })
	if state := w.Status(); state.State != workers.WorkerStateError || !strings.Contains(state.Error, "keeper") {
		t.Errorf("%+v", state)
	}
}

// pi-web starts its own only when no keeper can hold a pi of that session.
func TestPiWithoutAKeeper(t *testing.T) {
	h := newPiHouse(t)
	h.cut()
	w := h.start()
	if w.kept != nil || w.PID() == 0 {
		t.Error("not a child")
	}
	h.send(w, "long", 1)
	h.until("its first text", func() bool { return h.lastPreview() == "so far" })
	if w.Leave() || h.given[1] != "" {
		t.Error("left a child")
	}
	_ = w.Close()

	listener, err := net.Listen("unix", h.keeper.Socket)
	if err != nil {
		t.Fatal(err)
	}
	defer listener.Close()
	go func() { // one that says nothing useful
		for {
			conn, err := listener.Accept()
			if err != nil {
				return
			}
			conn.Close()
		}
	}()
	if _, err := NewPiWorkerWithStream(h.session, h.sinks()); err == nil {
		t.Error("a second pi beside one that a broken keeper may hold")
	}
}

func TestAPiThatMayNotBeKeptIsAChildOfPiWeb(t *testing.T) {
	h := newPiHouse(t)
	h.keeper.MayKeep = func(string) bool { return false }
	worker := h.start()
	defer worker.Close()
	if worker.SurvivesRestart() {
		t.Error("the question before an update would not name it")
	}
	if held, err := h.keeper.List(); err != nil || len(held) != 0 {
		t.Errorf("the keeper has %v, %v", held, err)
	}
}
