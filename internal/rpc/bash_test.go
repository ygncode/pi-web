package rpc

import (
	"context"
	"reflect"
	"strings"
	"testing"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/workers"
)

const bashOK = `{"output":"out\n","exitCode":0,"cancelled":false,"truncated":false}`

func startedBash(command string) workers.BashCommand {
	return workers.BashCommand{Command: command, State: workers.BashRunning, StartedAt: 1}
}

func TestBashOutcome(t *testing.T) {
	for _, tc := range []struct {
		name      string
		reply     piReply
		wantState workers.BashState
		wantCode  int
		wantError string
	}{
		{"success", piReply{data: bashOK}, workers.BashDone, 0, ""},
		{"exit code", piReply{data: `{"output":"","exitCode":3}`}, workers.BashDone, 3, ""},
		{"refused by pi", piReply{err: "Working directory does not exist"}, workers.BashFailed, -1, "Working directory does not exist"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			p := newFakePi(t, func(map[string]any) piReply { return tc.reply })
			got := p.w.Bash(context.Background(), startedBash("x"))
			code := -1
			if got.ExitCode != nil {
				code = *got.ExitCode
			}
			if got.State != tc.wantState || code != tc.wantCode || got.Error != tc.wantError {
				t.Fatalf("got %+v, exit code %d", got, code)
			}
			if status := p.w.Status(); status.State != workers.WorkerStateIdle || len(status.Bash) != 0 {
				t.Fatalf("status afterwards = %+v", status)
			}
		})
	}
}

func TestBashStreamsOutputAndStops(t *testing.T) {
	var p *fakePi
	var bashID string
	aborts := 0
	p = newFakePi(t, func(cmd map[string]any) piReply {
		switch cmd["type"] {
		case "bash":
			bashID = cmd["id"].(string)
			p.w.handleRPCLine(`{"type":"bash_execution_update","id":"` + bashID + `","delta":"one\n"}`)
			p.w.handleRPCLine(`{"type":"bash_execution_update","id":"other","delta":"not mine"}`)
			return piReply{silent: true}
		case "abort_bash":
			// pi ignores an abort that comes before the command has started.
			if aborts++; aborts == 2 {
				p.w.handleRPCLine(`{"type":"response","id":"` + bashID + `","success":true,"data":{"output":"one\n","cancelled":true}}`)
			}
		}
		return piReply{}
	})
	ctx, stop := context.WithCancel(context.Background())
	defer stop()
	done := make(chan workers.BashCommand, 1)
	go func() { done <- p.w.Bash(ctx, startedBash("sleep 99")) }()
	deadline := time.Now().Add(5 * time.Second)
	for {
		status := p.w.Status()
		if len(status.Bash) == 1 && status.Bash[0].Output == "one\n" {
			if !status.BashOnly || status.State != workers.WorkerStateRunning {
				t.Fatalf("status = %+v", status)
			}
			break
		}
		if time.Now().After(deadline) {
			t.Fatalf("no output: %+v", status)
		}
		time.Sleep(5 * time.Millisecond)
	}
	stop()
	if got := <-done; got.State != workers.BashCancelled || got.Output != "one\n" {
		t.Fatalf("outcome = %+v", got)
	}
}

func TestBashStopWithoutAnAnswer(t *testing.T) {
	withAbortAckTimeout(t, 20*time.Millisecond)
	for _, tc := range []struct {
		name         string
		acknowledges bool
		wantClosed   bool
	}{
		{"pi answers nothing: stop it", false, true},
		{"pi is alive: keep it", true, false},
	} {
		t.Run(tc.name, func(t *testing.T) {
			p := newFakePi(t, func(cmd map[string]any) piReply {
				return piReply{silent: cmd["type"] == "bash" || !tc.acknowledges}
			})
			ctx, stop := context.WithCancel(context.Background())
			time.AfterFunc(20*time.Millisecond, stop)
			got := p.w.Bash(ctx, startedBash("x"))
			if got.State != workers.BashFailed || p.wasClosed() != tc.wantClosed {
				t.Fatalf("outcome = %+v, closed = %v", got, p.wasClosed())
			}
		})
	}
}

// pi writes the entry of such a command when the response is over.
func TestBashBesideAResponseStaysListedUntilSaved(t *testing.T) {
	p := newFakePi(t, func(map[string]any) piReply { return piReply{data: bashOK} })
	p.w.handleRPCLine(`{"type":"agent_start"}`)
	p.w.Bash(context.Background(), startedBash("ls"))
	status := p.w.Status()
	if len(status.Bash) != 1 || status.Bash[0].State != workers.BashDone || status.BashOnly {
		t.Fatalf("during the response: %+v", status)
	}
	p.w.handleRPCLine(`{"type":"agent_settled"}`)
	if status := p.w.Status(); len(status.Bash) != 0 {
		t.Fatalf("after the response: %+v", status)
	}
}

// switch_session would kill the command.
func TestPromptBesideACommandDoesNotReload(t *testing.T) {
	p := newFakePi(t, func(cmd map[string]any) piReply { return piReply{silent: cmd["type"] == "bash"} })
	ctx, stop := context.WithCancel(context.Background())
	done := make(chan struct{})
	go func() { p.w.Bash(ctx, startedBash("sleep 99")); close(done) }()
	for len(p.commands()) == 0 {
		time.Sleep(time.Millisecond)
	}
	p.w.mu.Lock()
	p.w.syncedFile = fileStamp{}
	p.w.mu.Unlock()
	if err := p.w.Prompt(context.Background(), chat.Request{Message: "hi"}); err != nil {
		t.Fatal(err)
	}
	if got := p.commands(); !reflect.DeepEqual(got, []string{"bash", "prompt"}) {
		t.Fatalf("commands = %v", got)
	}
	withAbortAckTimeout(t, 20*time.Millisecond)
	stop()
	<-done
}

func TestBashTail(t *testing.T) {
	for _, tc := range []struct{ name, output, want string }{
		{"short", "a\nb\n", "a\nb\n"},
		{"last lines", strings.Repeat("x\n", 30), strings.Repeat("x\n", bashTailLines)},
		{"one long line keeps whole characters", strings.Repeat("é", bashTailBytes), strings.Repeat("é", bashTailBytes/2)},
		{"empty", "", ""},
	} {
		if got := bashTail(tc.output); got != tc.want {
			t.Errorf("%s: got %d bytes %.40q", tc.name, len(got), got)
		}
	}
}
