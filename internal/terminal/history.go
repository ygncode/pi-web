package terminal

import (
	"bytes"
	"regexp"
	"sort"
	"strings"
)

const (
	// historySize is how much output a page gets when it opens a terminal.
	historySize = 1 << 20
	// historySlack is how far history grows before it is cut again.
	historySlack = 256 << 10
)

var privateMode = regexp.MustCompile(`\x1b\[\?([0-9;]+)([hl])`)

// history is the newest output of a terminal. Positions count every byte the
// terminal ever wrote, so a reader can tell that what it wanted is gone.
type history struct {
	data  []byte
	start int64
	// modes are the modes (full screen, mouse, paste, …) that the dropped
	// output switched on. Without them a running editor would look broken.
	modes map[string]bool
}

func (h *history) end() int64 { return h.start + int64(len(h.data)) }

func (h *history) write(p []byte) {
	h.data = append(h.data, p...)
	if len(h.data) <= historySize+historySlack {
		return
	}
	cut := len(h.data) - historySize
	// Not in the middle of a character or a control sequence.
	if next := bytes.IndexAny(h.data[cut:], "\x1b\n"); next >= 0 {
		cut += next
	}
	for _, match := range privateMode.FindAllSubmatch(h.data[:cut], -1) {
		for _, mode := range strings.Split(string(match[1]), ";") {
			if h.modes == nil {
				h.modes = map[string]bool{}
			}
			h.modes[mode] = match[2][0] == 'h'
		}
	}
	h.data = append(make([]byte, 0, historySize+historySlack+64<<10), h.data[cut:]...)
	h.start += int64(cut)
}

// prelude puts a fresh screen into the state the kept output starts from.
func (h *history) prelude() []byte {
	var on []string
	for mode, set := range h.modes {
		if set {
			on = append(on, "\x1b[?"+mode+"h")
		} else if mode == "25" || mode == "7" { // on by default
			on = append(on, "\x1b[?"+mode+"l")
		}
	}
	sort.Strings(on)
	return []byte(strings.Join(on, ""))
}
