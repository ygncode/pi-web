package server

import (
	"context"
	"errors"
	"math"
	"net/http"
	"sync"
	"time"

	"github.com/shirou/gopsutil/v4/cpu"
	"github.com/shirou/gopsutil/v4/disk"
	"github.com/shirou/gopsutil/v4/mem"
)

const (
	// Several tabs poll at once. Within this time they share one reading, or
	// each would measure CPU over the few milliseconds since the previous tab.
	systemUsageMinInterval = time.Second
	// An older baseline would average CPU over a time nobody was looking.
	systemUsageMaxInterval = 10 * time.Second
	// Without a usable baseline, CPU is measured over this time instead.
	systemUsageSample = 250 * time.Millisecond
)

// systemUsage is how busy the whole machine is. What cannot be read is nil, never 0.
// Versions before the fields in bytes always sent memoryPercent without them, and
// pi-web-ctl recognises those versions by that.
type systemUsage struct {
	CPUPercent *float64 `json:"cpuPercent"` // also nil when two readings cannot be compared
	*memoryUsage
	*diskUsage
}

type memoryUsage struct {
	Percent float64 `json:"memoryPercent"`
	Used    uint64  `json:"memoryUsedBytes"`
	Total   uint64  `json:"memoryTotalBytes"`
}

type diskUsage struct {
	Free  uint64 `json:"diskFreeBytes"`
	Total uint64 `json:"diskTotalBytes"`
}

type systemReading struct {
	busy, total float64 // cumulative CPU seconds of all cores; 0 when not known
	memory      *memoryUsage
}

type systemUsageMeter struct {
	mu   sync.Mutex
	read func(ctx context.Context) (systemReading, error) // nil = readSystem
	last systemReading
	at   time.Time
	use  systemUsage
}

func readSystem(ctx context.Context) (systemReading, error) {
	times, cpuErr := cpu.TimesWithContext(ctx, false)
	memory, memoryErr := mem.VirtualMemoryWithContext(ctx)
	if cpuErr != nil && memoryErr != nil {
		return systemReading{}, errors.Join(cpuErr, memoryErr)
	}
	var reading systemReading
	if memoryErr == nil && memory.Total > 0 {
		reading.memory = &memoryUsage{memory.UsedPercent, memory.Used, memory.Total}
	}
	for _, t := range times {
		// Guest time is already part of User and Nice.
		busy := t.User + t.Nice + t.System + t.Irq + t.Softirq + t.Steal
		reading.busy += busy
		reading.total += busy + t.Idle + t.Iowait
	}
	return reading, nil
}

// readDisk is about the disk that holds the given folders, and the one with less free
// space when they are on two. A folder that does not exist yet does not count.
func readDisk(ctx context.Context, folders ...string) *diskUsage {
	var fullest *diskUsage
	for _, folder := range folders {
		usage, err := disk.UsageWithContext(ctx, folder)
		if err != nil || usage.Total == 0 {
			continue
		}
		if fullest == nil || usage.Free < fullest.Free {
			fullest = &diskUsage{usage.Free, usage.Total}
		}
	}
	return fullest
}

func (m *systemUsageMeter) get(ctx context.Context, now time.Time) (systemUsage, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	since := now.Sub(m.at)
	if !m.at.IsZero() && since >= 0 && since < systemUsageMinInterval {
		return m.use, nil
	}
	read := m.read
	if read == nil {
		read = readSystem
	}
	reading, err := read(ctx)
	if err != nil {
		return systemUsage{}, err
	}
	if m.at.IsZero() || since < 0 || since > systemUsageMaxInterval {
		m.last = reading
		select {
		case <-time.After(systemUsageSample):
		case <-ctx.Done():
			return systemUsage{}, ctx.Err()
		}
		if reading, err = read(ctx); err != nil {
			return systemUsage{}, err
		}
	}
	usage := systemUsage{memoryUsage: reading.memory}
	if elapsed := reading.total - m.last.total; m.last.total > 0 && elapsed > 0 {
		percent := math.Min(100, math.Max(0, (reading.busy-m.last.busy)/elapsed*100))
		usage.CPUPercent = &percent
	}
	m.last, m.at, m.use = reading, now, usage
	return usage, nil
}

// handleSystemUsage reports the CPU and memory in use on this machine, for the
// bar under the composer, the search palette and the machine menu, and with the free
// disk space for `pi-web-ctl machine usage`. Its errors name no path.
func (s *Server) handleSystemUsage(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		w.Header().Set("Allow", "GET")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	usage, err := s.systemUsage.get(r.Context(), s.now())
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, "could not read this machine's CPU and memory")
		return
	}
	usage.diskUsage = readDisk(r.Context(), s.agentDir, s.sessionsDir)
	writeJSON(w, 0, usage)
}
