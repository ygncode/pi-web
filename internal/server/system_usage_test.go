package server

import (
	"context"
	"testing"
	"time"
)

func TestSystemUsageMeter(t *testing.T) {
	readings := []systemReading{
		{busy: 100, total: 1000, memoryPercent: 50},
		{busy: 101, total: 1002, memoryPercent: 51}, // 1 of 2 seconds busy
		{busy: 111, total: 1042, memoryPercent: 60}, // 10 of 40 seconds busy
		{busy: 500, total: 9000, memoryPercent: 70},
		{busy: 503, total: 9004, memoryPercent: 71}, // 3 of 4 seconds busy
		{busy: 100, total: 100, memoryPercent: 80},  // counters went back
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
		if cpu != step.cpu || got.MemoryPercent != step.mem || reads != step.reads {
			t.Errorf("%s: cpu %v mem %v after %d reads, want %v %v after %d", step.name, cpu, got.MemoryPercent, reads, step.cpu, step.mem, step.reads)
		}
	}
}

func TestReadSystem(t *testing.T) {
	got, err := readSystem(context.Background())
	if err != nil {
		t.Fatal(err)
	}
	if got.total <= 0 || got.busy <= 0 || got.busy > got.total || got.memoryPercent <= 0 || got.memoryPercent > 100 {
		t.Fatalf("implausible reading: %+v", got)
	}
}
