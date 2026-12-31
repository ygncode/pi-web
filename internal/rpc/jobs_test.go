package rpc

import (
	"fmt"
	"os"
	"os/exec"
	"strconv"
	"testing"
)

func TestOnlyALivingChildOfPiCountsAsABackgroundJob(t *testing.T) {
	if _, err := exec.LookPath("sleep"); err != nil {
		t.Skip("needs sleep")
	}
	// This test is the pi: what it starts are pi's children.
	self, err := os.FindProcess(os.Getpid())
	if err != nil {
		t.Fatal(err)
	}
	w := &piRPCWorker{cmd: &exec.Cmd{Process: self}}
	job := exec.Command("sleep", "60")
	if err := job.Start(); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = job.Process.Kill(); _ = job.Wait() })
	own := strconv.Itoa(job.Process.Pid)
	say := func(lines string) {
		w.handleRPCLine(`{"type":"extension_ui_request","id":"x","method":"setWidget","widgetKey":"pi-web:background-jobs"` + lines + `}`)
	}
	names := func(pid string) string { return fmt.Sprintf(`,"widgetLines":[%q]`, pid) }

	if w.BackgroundJobs() != 0 {
		t.Error("counts a job that nobody named")
	}
	for name, tc := range map[string]struct {
		lines string
		want  int
	}{
		"a child":             {names(own), 1},
		"a child among other": {`,"widgetLines":["x","-1","99999999999","` + own + `"]`, 1},
		"a child named twice": {`,"widgetLines":["` + own + `","` + own + `"]`, 1},
		"none":                {``, 0},
		"an empty list":       {`,"widgetLines":[]`, 0},
		"not a list":          {`,"widgetLines":"` + own + `"`, 0},
		"another program":     {names(strconv.Itoa(os.Getppid())), 0},
		"pi itself":           {names(strconv.Itoa(os.Getpid())), 0},
	} {
		say(names(own)) // each list replaces the one before
		say(tc.lines)
		if got := w.BackgroundJobs(); got != tc.want {
			t.Errorf("%s: %d", name, got)
		}
	}

	say(names(own))
	w.handleRPCLine(`{"type":"extension_ui_request","id":"x","method":"setWidget","widgetKey":"other"}`)
	if w.BackgroundJobs() != 1 {
		t.Error("another widget took the job away")
	}
	_ = job.Process.Kill()
	_ = job.Wait()
	if w.BackgroundJobs() != 0 {
		t.Error("counts a job that has ended, although nobody said so")
	}
}
