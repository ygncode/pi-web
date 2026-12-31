package workers

import (
	"context"
	"errors"
	"testing"

	"pi-web/internal/chat"
)

func TestStartBashIsStoppedWhileTheWorkerStarts(t *testing.T) {
	spawning, spawn := make(chan struct{}), make(chan struct{})
	manager := NewManagerWithTTL(func(string, string) (ChatWorker, error) {
		close(spawning)
		<-spawn
		return &fakeChatWorker{}, nil
	}, 0)
	started, run, err := manager.StartBash("a", "/a", BashCommand{ID: "one", Command: "ls"})
	if err != nil {
		t.Fatal(err)
	}
	done := make(chan BashCommand, 1)
	go func() { done <- run(context.Background()) }()
	<-spawning
	status := manager.Status("a")
	if status.LastBashID != "one" || !status.BashOnly || len(status.Bash) != 1 || status.Bash[0].StartedAt != started.StartedAt {
		t.Fatalf("status = %+v", status)
	}
	if _, _, err := manager.StartBash("a", "/a", BashCommand{ID: "one", Command: "ls"}); !errors.Is(err, ErrBashRunning) {
		t.Fatalf("second command: %v", err)
	}
	if err := manager.Reload(context.Background(), "b", "/b"); err != nil {
		t.Fatal(err)
	}
	if err := manager.Abort(context.Background(), "a"); err != nil {
		t.Fatal(err)
	}
	close(spawn)
	// fakeChatWorker cannot run commands: reaching it would be a failure.
	if got := <-done; got.State != BashNotStarted {
		t.Fatalf("outcome = %+v", got)
	}
	if id := manager.Status("a").LastBashID; id != "one" {
		t.Fatalf("a command that ended is forgotten: %q", id)
	}
	// No entry will ever say so.
	if status := manager.Status("a"); status.BashOnly || len(status.Bash) != 1 || status.Bash[0].State != BashNotStarted {
		t.Fatalf("status afterwards = %+v", status)
	}
}

func TestFailedBashIsShownUntilTheNextMessage(t *testing.T) {
	broken := true
	manager := NewManagerWithTTL(func(string, string) (ChatWorker, error) {
		if broken {
			return nil, errors.New("pi executable not found")
		}
		return &fakeChatWorker{}, nil
	}, 0)
	_, run, err := manager.StartBash("a", "/a", BashCommand{ID: "one", Command: "ls"})
	if err != nil {
		t.Fatal(err)
	}
	run(context.Background())
	status := manager.Status("a")
	if status.State != WorkerStateIdle || len(status.Bash) != 1 || status.Bash[0].Error != "pi executable not found" {
		t.Fatalf("status = %+v", status)
	}
	broken = false
	if err := manager.Send(context.Background(), "a", "/a", chat.Request{Message: "hi"}); err != nil {
		t.Fatal(err)
	}
	if status := manager.Status("a"); len(status.Bash) != 0 {
		t.Fatalf("still shown: %+v", status)
	}
}

func TestStopBashWithAnIDStopsOnlyThatCommand(t *testing.T) {
	manager := NewManagerWithTTL(func(string, string) (ChatWorker, error) { return &fakeChatWorker{}, nil }, 0)
	stopped := false
	manager.bash["a"] = bashReservation{command: BashCommand{ID: "newer"}, stop: func() { stopped = true }}
	manager.StopBash("a", "older")
	if stopped {
		t.Fatal("a Stop for an older command reached a newer one")
	}
	manager.StopBash("a", "newer")
	if !stopped {
		t.Fatal("the named command was not stopped")
	}
}
