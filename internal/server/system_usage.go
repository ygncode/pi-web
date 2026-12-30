package server

import (
	"context"
	"math"
	"net/http"
	"sync"
	"time"

	"github.com/shirou/gopsutil/v4/cpu"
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

// systemUsage is how busy the whole machine is, 0-100. CPUPercent is nil when
// two readings cannot be compared.
type systemUsage struct {
	CPUPercent    *float64 `json:"cpuPercent"`
	MemoryPercent float64  `json:"memoryPercent"`
}

type systemReading struct {
	busy, total   float64 // cumulative CPU seconds of all cores
	memoryPercent float64
}

type systemUsageMeter struct {
	mu   sync.Mutex
	read func(ctx context.Context) (systemReading, error) // nil = readSystem
	last systemReading
	at   time.Time
	use  systemUsage
}

func readSystem(ctx context.Context) (systemReading, error) {
	times, err := cpu.TimesWithContext(ctx, false)
	if err != nil {
		return systemReading{}, err
	}
	memory, err := mem.VirtualMemoryWithContext(ctx)
	if err != nil {
		return systemReading{}, err
	}
	reading := systemReading{memoryPercent: memory.UsedPercent}
	for _, t := range times {
		// Guest time is already part of User and Nice.
		busy := t.User + t.Nice + t.System + t.Irq + t.Softirq + t.Steal
		reading.busy += busy
		reading.total += busy + t.Idle + t.Iowait
	}
	return reading, nil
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
	usage := systemUsage{MemoryPercent: reading.memoryPercent}
	if elapsed := reading.total - m.last.total; elapsed > 0 {
		percent := math.Min(100, math.Max(0, (reading.busy-m.last.busy)/elapsed*100))
		usage.CPUPercent = &percent
	}
	m.last, m.at, m.use = reading, now, usage
	return usage, nil
}

// handleSystemUsage reports the CPU and memory in use on this machine, for the
// bar under the composer, the search palette and the machine menu.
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
	writeJSON(w, 0, usage)
}
