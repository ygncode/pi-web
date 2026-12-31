package terminal

import (
	"bytes"
	"strings"
	"testing"
	"time"
)

func TestHistoryKeepsTheNewestOutput(t *testing.T) {
	var h history
	h.write([]byte("\x1b[?1049h\x1b[?2004h\x1b[?2004l\x1b[?25l"))
	line := strings.Repeat("ก", 30) + "\n"
	for h.start == 0 {
		h.write([]byte(line))
	}
	h.write([]byte("newest"))
	if len(h.data) > historySize+historySlack || len(h.data) < historySize-200 {
		t.Fatalf("kept %d bytes", len(h.data))
	}
	if !bytes.HasPrefix(h.data, []byte("\nก")) || !bytes.HasSuffix(h.data, []byte("newest")) {
		t.Fatalf("cut in the wrong place: %q", h.data[:8])
	}
	if got := string(h.prelude()); got != "\x1b[?1049h\x1b[?25l" {
		t.Fatalf("prelude %q", got)
	}
}

// fakeShell lets a test decide what a program writes and when it reads.
type fakeShell struct{ sizes [][2]int }

func (*fakeShell) Read([]byte) (int, error)    { select {} }
func (*fakeShell) Write(p []byte) (int, error) { return len(p), nil }
func (f *fakeShell) Resize(cols, rows int) error {
	f.sizes = append(f.sizes, [2]int{cols, rows})
	return nil
}
func (*fakeShell) End(time.Duration, <-chan struct{}) {}
func (*fakeShell) Wait() int                          { select {} }
func (*fakeShell) Close() error                       { return nil }

func newFake() (*Terminal, *fakeShell) {
	sh := &fakeShell{}
	return &Terminal{shell: sh, viewers: map[*viewer]bool{}, input: make(chan []byte, 8), done: make(chan struct{})}, sh
}

func (t *Terminal) print(s string) {
	t.mu.Lock()
	defer t.mu.Unlock()
	t.history.write([]byte(s))
}

func drain(v *viewer) (output, messages string) {
	for {
		frames, _ := v.next()
		if len(frames) == 0 {
			return
		}
		for _, f := range frames {
			output += string(f.output)
			messages += string(f.text)
		}
	}
}

func TestReturningPageGetsTheOutputAgain(t *testing.T) {
	term, _ := newFake()
	term.print("before ")
	v := term.attach("a", 80, 24, func() {})
	output, messages := drain(v)
	if output != "before " || !strings.Contains(messages, `"replay"`) || !strings.Contains(messages, `"live"`) {
		t.Fatalf("%q %s", output, messages)
	}
	term.print("after")
	if output, messages = drain(v); output != "after" || messages != "" {
		t.Fatalf("%q %s", output, messages)
	}
}

func TestSlowPageSkipsOutput(t *testing.T) {
	term, _ := newFake()
	v := term.attach("a", 80, 24, func() {})
	drain(v)
	for range 4 * historySize / 1000 {
		term.print(strings.Repeat("x", 999) + "\n")
	}
	term.print("end")
	output, _ := drain(v)
	if len(output) > sendWindow+sendChunk {
		t.Fatalf("sent %d bytes that the page did not confirm", len(output))
	}
	for range 100 {
		v.ack(sendWindow)
		more, _ := drain(v)
		output += more
	}
	if !strings.HasSuffix(output, "end") || len(output) > 2*historySize {
		t.Fatalf("sent %d bytes, ending in %q", len(output), output[len(output)-3:])
	}
}

func TestTheWindowThatTypedLastSetsTheSize(t *testing.T) {
	term, sh := newFake()
	wide := term.attach("wide", 200, 50, func() {})
	phone := term.attach("phone", 40, 20, func() {})
	phone.resize(42, 20)
	if len(sh.sizes) != 1 {
		t.Fatalf("a page that only watches changed the size: %v", sh.sizes)
	}
	phone.write([]byte("a"))
	wide.resize(180, 50)
	if last := sh.sizes[len(sh.sizes)-1]; last != [2]int{42, 20} {
		t.Fatalf("size %v after typing on the phone", last)
	}
	_, messages := drain(wide)
	if !strings.Contains(messages, `"cols":42`) || strings.Contains(messages, `"active":true`) {
		t.Fatalf("the other window was told %s", messages)
	}
	term.detach(phone)
	if last := sh.sizes[len(sh.sizes)-1]; last != [2]int{180, 50} {
		t.Fatalf("size %v after the phone left", last)
	}
}

func TestReconnectReplacesTheLostConnection(t *testing.T) {
	term, _ := newFake()
	ended := false
	term.attach("page", 80, 24, func() { ended = true })
	again := term.attach("page", 80, 24, func() {})
	if !ended || len(term.viewers) != 1 || term.active != again {
		t.Fatalf("ended=%v viewers=%d", ended, len(term.viewers))
	}
}

func TestEnvironmentHasNoToken(t *testing.T) {
	env := strings.Join(environment([]string{"PATH=/bin", "PI_WEB_TOKEN=secret", "TERM=dumb"}), " ")
	if strings.Contains(env, "secret") || env != "PATH=/bin TERM=xterm-256color COLORTERM=truecolor" {
		t.Fatal(env)
	}
}

func TestManagerStartsNothingWhileOff(t *testing.T) {
	m := NewManager(func() {})
	if _, err := m.Start(t.Context(), "", t.TempDir(), 80, 24); err != ErrOff {
		t.Fatal(err)
	}
	m.Close()
	m.SetOn(true, 0) // A request that arrives during shutdown.
	if _, err := m.Start(t.Context(), "", t.TempDir(), 80, 24); err != ErrOff {
		t.Fatal(err)
	}
}
