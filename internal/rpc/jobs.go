package rpc

import (
	"encoding/json"
	"slices"
	"strconv"

	"github.com/shirou/gopsutil/v4/process"
)

// backgroundJobsKey is the widget in which an extension names the process IDs of its
// background jobs that wake pi when they end, one on each line: always all of them. See
// docs/sequence-flows/chat.md, "Worker Lifecycle".
const backgroundJobsKey = "pi-web:background-jobs"

const maxBackgroundJobs = 100

func (w *piRPCWorker) setBackgroundJobs(line string) {
	var widget struct {
		Lines []string `json:"widgetLines"`
	}
	_ = json.Unmarshal([]byte(line), &widget)
	var jobs []int
	for _, text := range widget.Lines[:min(len(widget.Lines), maxBackgroundJobs)] {
		if pid, err := strconv.ParseInt(text, 10, 32); err == nil && pid > 0 {
			jobs = append(jobs, int(pid))
		}
	}
	w.mu.Lock()
	w.backgroundJobs = jobs
	w.mu.Unlock()
}

// BackgroundJobs counts those that run. It does not trust the extension: a job counts only while its process
// runs and is a child of this pi. So an ID that another program got since does not.
func (w *piRPCWorker) BackgroundJobs() (running int) {
	w.mu.Lock()
	jobs := w.backgroundJobs
	w.mu.Unlock()
	pi := w.PID()
	for i, pid := range jobs {
		job := process.Process{Pid: int32(pid)}
		if parent, err := job.Ppid(); err == nil && pi > 0 && int(parent) == pi && !slices.Contains(jobs[:i], pid) {
			running++
		}
	}
	return running
}

func (w *piRPCWorker) AnnounceIdle() { w.emitRun(RunEvent{State: RunStateIdle}) }
