package server

import (
	"context"
	"encoding/json"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func TestSystemUsageMeter(t *testing.T) {
	readings := []systemReading{
		{busy: 100, total: 1000, memory: &memoryUsage{Percent: 50}},
		{busy: 101, total: 1002, memory: &memoryUsage{Percent: 51}}, // 1 of 2 seconds busy
		{busy: 111, total: 1042, memory: &memoryUsage{Percent: 60}}, // 10 of 40 seconds busy
		{busy: 500, total: 9000, memory: &memoryUsage{Percent: 70}},
		{busy: 503, total: 9004, memory: &memoryUsage{Percent: 71}}, // 3 of 4 seconds busy
		{busy: 100, total: 100, memory: &memoryUsage{Percent: 80}},  // counters went back
	}
	reads := 0
	m := &systemUsageMeter{read: func(context.Context) (systemReading, error) {
		reads++
		return readings[reads-1], nil
	}}
	start := time.Unix(1000, 0)
	for _, step := range []struct {
		name  string
		at    time.Duration
		cpu   float64 // -1 = not known
		mem   float64
		reads int
	}{
		{"the first request samples CPU", 0, 50, 51, 2},
		{"second reading compares", 2 * time.Second, 25, 60, 3},
		{"another tab shares the reading", 2100 * time.Millisecond, 25, 60, 3},
		{"a stale baseline is sampled again", time.Minute, 75, 71, 5},
		{"counters that went back give no CPU", time.Minute + 2*time.Second, -1, 80, 6},
	} {
		got, err := m.get(context.Background(), start.Add(step.at))
		if err != nil {
			t.Fatal(err)
		}
		cpu := -1.0
		if got.CPUPercent != nil {
			cpu = *got.CPUPercent
		}
		if cpu != step.cpu || got.Percent != step.mem || reads != step.reads {
			t.Errorf("%s: cpu %v mem %v after %d reads, want %v %v after %d", step.name, cpu, got.Percent, reads, step.cpu, step.mem, step.reads)
		}
	}
}

func TestReadSystem(t *testing.T) {
	got, err := readSystem(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if got.total <= 0 || got.busy <= 0 || got.busy > got.total || got.memory == nil ||
		got.memory.Percent <= 0 || got.memory.Percent > 100 || got.memory.Used == 0 || got.memory.Used > got.memory.Total {
		t.Fatalf("implausible reading: %+v", got)
	}
}

func TestReadDisk(t *testing.T) {
	folder := t.TempDir()
	missing := filepath.Join(folder, "not there yet")
	if got := readDisk(context.Background(), missing, folder); got == nil || got.Total == 0 || got.Free > got.Total {
		t.Errorf("implausible disk: %+v", got)
	}
	if got := readDisk(context.Background(), missing); got != nil {
		t.Errorf("a disk that cannot be read is %+v, want nil", got)
	}
}

func TestSystemUsageLeavesOutWhatCannotBeRead(t *testing.T) {
	folder := t.TempDir()
	memory := &memoryUsage{Percent: 50, Used: 4, Total: 8}
	for _, tc := range []struct {
		name   string
		memory *memoryUsage
		folder string
		want   []string
	}{
		{"all", memory, folder, []string{"cpuPercent", "memoryPercent", "memoryUsedBytes", "memoryTotalBytes", "diskFreeBytes", "diskTotalBytes"}},
		{"no memory", nil, folder, []string{"cpuPercent", "diskFreeBytes", "diskTotalBytes"}},
		{"no disk", memory, filepath.Join(folder, "gone"), []string{"cpuPercent", "memoryPercent", "memoryUsedBytes", "memoryTotalBytes"}},
	} {
		t.Run(tc.name, func(t *testing.T) {
			s := &Server{agentDir: tc.folder, sessionsDir: tc.folder, now: time.Now}
			s.systemUsage.read = func(context.Context) (systemReading, error) { return systemReading{memory: tc.memory}, nil }
			w := httptest.NewRecorder()
			s.handleSystemUsage(w, httptest.NewRequest("GET", "/api/system-usage", nil))
			var got map[string]any
			if err := json.Unmarshal(w.Body.Bytes(), &got); err != nil {
				t.Fatal(err)
			}
			if len(got) != len(tc.want) {
				t.Errorf("got %v, want the fields %v", got, tc.want)
			}
			for _, field := range tc.want {
				if _, ok := got[field]; !ok {
					t.Errorf("no %s in %v", field, got)
				}
			}
			// CPU times that cannot be read are not 0% either.
			if got["cpuPercent"] != nil {
				t.Errorf("cpuPercent = %v, want null", got["cpuPercent"])
			}
			if strings.Contains(w.Body.String(), folder) {
				t.Errorf("names a folder: %s", w.Body)
			}
		})
	}
}
