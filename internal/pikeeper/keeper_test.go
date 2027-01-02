//go:build !windows

package pikeeper

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net"
	"os"
	"path/filepath"
	"slices"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"syscall"
	"testing"
	"time"

	"pi-web/internal/agentdir"
	"pi-web/internal/ownerlock"
)

// echoes is a pi that writes back what it reads, and "ready" at first.
const echoes = `echo ready; while read -r line; do echo "got $line"; done`

type place struct {
	t                         *testing.T
	agentDir, webDir, session string
	client                    *Client
	keeper                    *Keeper
	served                    chan struct{}
}

func newPlace(t *testing.T, change func(*Keeper)) *place {
	t.Helper()
	dir, err := os.MkdirTemp("", "pis") // t.TempDir can be too long for a socket
	if err != nil {
		t.Fatal(err)
	}
	p := &place{t: t, agentDir: dir, webDir: agentdir.WebDir(dir), session: filepath.Join(dir, "s.jsonl"), served: make(chan struct{})}
	if err := errors.Join(os.Mkdir(p.webDir, 0o700), os.WriteFile(p.session, []byte("{}\n"), 0o600)); err != nil {
		t.Fatal(err)
	}
	socket := filepath.Join(dir, "k.sock")
	listener, err := net.Listen("unix", socket)
	if err != nil {
		t.Fatal(err)
	}
	p.keeper = NewKeeper(dir, func() bool { return true })
	if change != nil {
		change(p.keeper)
	}
	ctx, cancel := context.WithCancel(context.Background())
	go func() { defer close(p.served); p.keeper.Serve(ctx, listener) }()
	t.Cleanup(func() { cancel(); <-p.served; os.RemoveAll(dir) })
	p.client = &Client{Socket: socket, Launch: func() error { return errors.New("no launch in this test") }}
	return p
}

func (p *place) start(script string) *Process {
	p.t.Helper()
	process, err := p.client.Start(Start{SessionID: "s", SessionPath: p.session, Command: []string{"/bin/sh", "-c", script}, Dir: p.agentDir, Env: os.Environ()})
	if err != nil {
		p.t.Fatal(err)
	}
	return process
}

func (p *place) say(process *Process, text string) {
	p.t.Helper()
	if _, err := process.Write([]byte(text + "\n")); err != nil {
		p.t.Fatal(err)
	}
}

func (p *place) expect(process *Process, want string) *Line {
	p.t.Helper()
	line, exit, err := process.Next()
	if err != nil || line == nil || line.Text != want {
		p.t.Fatalf("got %+v, %+v, %v, want %q", line, exit, err, want)
	}
	return line
}

func (p *place) attach(id string) (*Process, Handover, []string) {
	p.t.Helper()
	process, handover, lines, err := p.client.Attach(id)
	if err != nil {
		p.t.Fatal(err)
	}
	var texts []string
	for i, line := range lines {
		if want := handover.First + uint64(i); line.Number != want {
			p.t.Errorf("line %d has the number %d, want %d", i, line.Number, want)
		}
		if line.At == 0 {
			p.t.Error("a line without a time")
		}
		mark := "< "
		if line.ToPi {
			mark = "> "
		}
		texts = append(texts, mark+line.Text)
	}
	return process, handover, texts
}

func waitFor(t *testing.T, what string, reached func() bool) {
	t.Helper()
	for deadline := time.Now().Add(20 * time.Second); time.Now().Before(deadline); time.Sleep(10 * time.Millisecond) {
		if reached() {
			return
		}
	}
	t.Fatalf("not reached: %s", what)
}

func isGone(pid int) bool { return errors.Is(syscall.Kill(pid, 0), syscall.ESRCH) }

func TestAPiGoesOnWithoutPiWebAndKeepsItsLines(t *testing.T) {
	p := newPlace(t, nil)
	first := p.start(echoes)
	p.expect(first, "ready")
	p.say(first, `one <&> "é"`)
	p.expect(first, `got one <&> "é"`)
	// Not read by this pi-web any more.
	p.say(first, "two")
	first.Leave()
	if _, err := first.Write([]byte("late\n")); !errors.Is(err, ErrLeft) {
		t.Errorf("written after Leave: %v", err)
	}

	pis, err := p.client.List()
	if err != nil || len(pis) != 1 || pis[0].SessionID != "s" || pis[0].SessionPath != p.session || pis[0].PID != first.PID {
		t.Fatalf("listed %+v, %v", pis, err)
	}
	time.Sleep(200 * time.Millisecond) // for the last answer
	second, handover, lines := p.attach(first.ID)
	if want := []string{"< ready", `> one <&> "é"`, `< got one <&> "é"`, "> two", "< got two"}; !slices.Equal(lines, want) {
		t.Errorf("lines %q, want %q", lines, want)
	}
	if handover.First != 1 || handover.Last != 5 || handover.AreLost {
		t.Errorf("handover %+v", handover)
	}
	p.say(second, "three")
	if line := p.expect(second, "got three"); line.Number != 7 {
		t.Errorf("number %d", line.Number)
	}
}

// What a pi-web has sent before it ended is in the lines, also when it arrives with the
// next pi-web.
func TestNoSentLineIsMissing(t *testing.T) {
	p := newPlace(t, nil)
	process := p.start(echoes)
	id := process.ID
	p.expect(process, "ready")
	const each = 40
	for round := range 25 {
		for i := range each {
			p.say(process, fmt.Sprintf("%d-%d", round, i))
		}
		process.Leave()
		var handover Handover
		var lines []string
		process, handover, lines = p.attach(id)
		sent := 0
		for _, line := range lines {
			if strings.HasPrefix(line, "> ") {
				sent++
			}
		}
		if sent != (round+1)*each || handover.Last != uint64(len(lines)) {
			t.Fatalf("round %d: %d sent lines, want %d; %+v", round, sent, (round+1)*each, handover)
		}
	}
}

// An old pi-web that hangs, or that has not noticed: what it sends after another one has
// taken the pi must not reach it.
func TestALateLineOfTheOldPiWebDoesNotReachPi(t *testing.T) {
	p := newPlace(t, nil)
	old := p.start(echoes)
	p.expect(old, "ready")
	began := time.Now()
	next, handover, _ := p.attach(old.ID)
	if took := time.Since(began); took > 4*time.Second {
		t.Errorf("took %v", took)
	}
	for range 5 {
		_, _ = old.Write([]byte("late\n"))
		time.Sleep(20 * time.Millisecond)
	}
	p.say(next, "mine")
	if line := p.expect(next, "got mine"); line.Number != handover.Last+2 {
		t.Errorf("number %d after %d: something came between", line.Number, handover.Last)
	}
	// Several at once: one of them has it in the end, and no line is counted twice.
	processes := make(chan *Process, 4)
	for range cap(processes) {
		go func() { process, _, _, _ := p.client.Attach(old.ID); processes <- process }()
	}
	for range cap(processes) {
		if process := <-processes; process != nil {
			defer process.Leave()
		}
	}
	last, _, lines := p.attach(old.ID)
	for _, line := range lines {
		if strings.Contains(line, "late") {
			t.Errorf("pi got %q", line)
		}
	}
	p.say(last, "end")
	p.expect(last, "got end")
}

// pi writes all the time while one pi-web after another takes it: a line is either in the
// lines or comes after them.
func TestNoLineComesTwiceAtATakeover(t *testing.T) {
	p := &heldPi{record: record{dir: t.TempDir(), all: new(atomic.Int64)}, Pi: Pi{SessionPath: filepath.Join(t.TempDir(), "s.jsonl")}}
	p.changed = sync.NewCond(&p.mu)
	// Several, so that one always waits for its turn: it gets it wherever the lock is let go.
	stop := make(chan struct{})
	var writers sync.WaitGroup
	for range 8 {
		writers.Go(func() {
			for {
				select {
				case <-stop:
					return
				default:
					p.wrote("line")
				}
			}
		})
	}
	defer func() { close(stop); writers.Wait() }()
	over := make(chan struct{})
	close(over) // the pi-web before has sent everything
	for round := range 200 {
		mine := &connection{over: over}
		handover, _ := p.take(mine)
		var first []byte
		for first == nil {
			p.mu.Lock()
			if len(mine.waiting) > 0 {
				first = mine.waiting[0]
			}
			p.mu.Unlock()
		}
		var next fromKeeper
		if err := json.Unmarshal(first, &next); err != nil {
			t.Fatal(err)
		}
		if next.Line.Number != handover.Last+1 {
			t.Fatalf("round %d: line %d comes after %d", round, next.Line.Number, handover.Last)
		}
		p.drop(mine, next.Line.Number, "", nil)
	}
}

func TestAPiThatDoesNotReadHoldsNobodyUp(t *testing.T) {
	p := newPlace(t, nil)
	process := p.start(`echo ready; sleep 60`)
	p.expect(process, "ready")
	for range 2 {
		go func() { _, _ = process.Write([]byte(strings.Repeat("x", 8<<20) + "\n")) }()
	}
	time.Sleep(300 * time.Millisecond)
	began := time.Now()
	process.Leave()
	if took := time.Since(began); took > leaveLimit+time.Second {
		t.Errorf("Leave took %v", took)
	}
	began = time.Now()
	next, _, _, err := p.client.Attach(process.ID)
	if err != nil || time.Since(began) > 4*time.Second {
		t.Fatalf("the next pi-web: %v after %v", err, time.Since(began))
	}
	if err := next.End(); err != nil || !isGone(process.PID) {
		t.Errorf("it cannot be ended: %v", err)
	}
}

func TestTwoStartsAtOnceGiveOnePi(t *testing.T) {
	p := newPlace(t, nil)
	for range 20 {
		over := make(chan struct{})
		for range 3 {
			go func() {
				_, _ = p.client.Start(Start{SessionID: "s", SessionPath: p.session, Command: []string{"/bin/sh", "-c", echoes}, Dir: p.agentDir, Env: os.Environ()})
				over <- struct{}{}
			}()
		}
		for range 3 {
			<-over
		}
		if pis := p.keeper.list(); len(pis) != 1 {
			t.Fatalf("%d pis for one session", len(pis))
		}
	}
}

func TestOnlyWholeLinesReachPi(t *testing.T) {
	p := newPlace(t, nil)
	process := p.start("cat")
	picture := strings.Repeat("x", 2<<20) // a frame of the terminals has 64 KiB
	p.say(process, picture)
	if line, _, err := process.Next(); err != nil || line == nil || line.Text != picture {
		t.Fatalf("a picture did not come through: %v", err)
	}
	// pi-web dies in the middle of the next one.
	half := encode(toKeeper{Text: &picture})
	if _, err := process.conn.Write(half[:len(half)/2]); err != nil {
		t.Fatal(err)
	}
	process.Leave()
	process, handover, _ := p.attach(process.ID)
	if handover.Last != 2 {
		t.Errorf("the half line was counted: %+v", handover)
	}
	p.say(process, "ab")
	p.expect(process, "ab")
}

func TestDropAndNote(t *testing.T) {
	p := newPlace(t, nil)
	process := p.start(echoes)
	p.expect(process, "ready")
	p.say(process, "one")
	last := p.expect(process, "got one")
	process.Drop(last.Number, []byte(`{"a":1}`))
	process.Leave()
	process, handover, lines := p.attach(process.ID)
	if len(lines) != 0 || handover.First != 4 || handover.Last != 3 || handover.AreLost || string(handover.Note) != `{"a":1}` {
		t.Errorf("after all were dropped: %q, %+v", lines, handover)
	}

	for _, text := range []string{"two", "three", "four"} {
		p.say(process, text)
		last = p.expect(process, "got "+text)
	}
	process.Drop(last.Number-3, []byte(`{"a":2}`))
	process.Drop(2, []byte(`{"a":3}`)) // long gone, but the note is new
	process.Leave()
	process, handover, lines = p.attach(process.ID)
	if want := []string{"< got three", "> four", "< got four"}; !slices.Equal(lines, want) || handover.First != 7 || handover.Last != 9 || string(handover.Note) != `{"a":3}` {
		t.Errorf("after some were dropped: %q, %+v", lines, handover)
	}
	// No line that pi-web has not seen can go.
	process.Drop(1000, nil)
	p.say(process, "five")
	if line := p.expect(process, "got five"); line.Number != 11 {
		t.Errorf("number %d", line.Number)
	}
	process.Leave()
	if _, handover, lines = p.attach(process.ID); len(lines) != 2 || handover.First != 10 {
		t.Errorf("after too many were dropped: %q, %+v", lines, handover)
	}
}

func TestLinesGoWithTheirSession(t *testing.T) {
	putBack := func(p *place) error {
		return errors.Join(os.Remove(p.session), os.WriteFile(p.session, []byte("{}\n"), 0o600))
	}
	for name, happens := range map[string]func(p *place) error{
		"deleted":              func(p *place) error { return os.Remove(p.session) },
		"deleted and put back": putBack,
		"moved to the archive": func(p *place) error { return os.Rename(p.session, p.session+".archive") },
		"written anew": func(p *place) error {
			return errors.Join(os.WriteFile(p.session+"n", nil, 0o600), os.Rename(p.session+"n", p.session))
		},
	} {
		t.Run(name, func(t *testing.T) {
			p := newPlace(t, nil)
			process := p.start(echoes)
			p.expect(process, "ready")
			p.say(process, "secret")
			last := p.expect(process, "got secret")
			process.Leave()
			if err := happens(p); err != nil {
				t.Fatal(err)
			}
			process, handover, lines := p.attach(process.ID)
			if len(lines) != 0 || !handover.AreLost || handover.Last != last.Number {
				t.Errorf("%q, %+v", lines, handover)
			}
			// Also what comes after it: nobody can use it without the rest.
			p.say(process, "more")
			last = p.expect(process, "got more")
			process.Leave()
			if process, handover, lines = p.attach(process.ID); len(lines) != 0 || !handover.AreLost {
				t.Errorf("later %q, %+v", lines, handover)
			}
			// Until pi-web says that it has settled everything.
			process.Drop(last.Number, nil)
			p.say(process, "again")
			p.expect(process, "got again")
			process.Leave()
			if _, handover, lines = p.attach(process.ID); len(lines) != 2 || handover.AreLost {
				t.Errorf("after Drop %q, %+v", lines, handover)
			}
		})
	}
	t.Run("deleted and put back when all lines were dropped", func(t *testing.T) {
		p := newPlace(t, nil)
		process := p.start(echoes)
		process.Drop(p.expect(process, "ready").Number, []byte(`{"a":1}`))
		process.Leave()
		process, handover, _ := p.attach(process.ID) // now the keeper has the Drop
		if handover.AreLost || handover.Lines != 0 || len(handover.Note) == 0 {
			t.Errorf("before %+v", handover)
		}
		process.Leave()
		if err := putBack(p); err != nil {
			t.Fatal(err)
		}
		if _, handover, _ = p.attach(process.ID); !handover.AreLost || string(handover.Note) != "" && string(handover.Note) != "null" {
			t.Errorf("after %+v", handover)
		}
	})
	t.Run("moved to the archive and back", func(t *testing.T) {
		p := newPlace(t, nil)
		process := p.start(echoes)
		p.expect(process, "ready")
		process.Leave()
		if err := errors.Join(os.Rename(p.session, p.session+"a"), os.Rename(p.session+"a", p.session)); err != nil {
			t.Fatal(err)
		}
		if _, handover, lines := p.attach(process.ID); len(lines) != 1 || handover.AreLost {
			t.Errorf("the same file: %q, %+v", lines, handover)
		}
	})
}

// It is still under way when the session is written anew.
func TestALateDropIsForTheFileThatItMeant(t *testing.T) {
	p := newPlace(t, nil)
	process := p.start(echoes)
	line := p.expect(process, "ready")
	held := p.keeper.held(process.ID)
	held.mu.Lock()
	process.Drop(line.Number, []byte(`{"a":1}`))
	time.Sleep(50 * time.Millisecond)
	process.Leave()
	if err := errors.Join(os.WriteFile(p.session+"n", []byte("{}\n"), 0o600), os.Rename(p.session+"n", p.session)); err != nil {
		t.Fatal(err)
	}
	held.mu.Unlock()
	if _, handover, _ := p.attach(process.ID); !handover.AreLost || len(handover.Note) > 0 && string(handover.Note) != "null" {
		t.Errorf("%+v", handover)
	}
}

func TestLinesHaveNoName(t *testing.T) {
	p := newPlace(t, nil)
	process := p.start(echoes)
	p.expect(process, "ready")
	p.say(process, "secret")
	p.expect(process, "got secret")
	_ = filepath.WalkDir(p.agentDir, func(path string, entry os.DirEntry, err error) error {
		if err == nil && entry.Type().IsRegular() {
			if text, _ := os.ReadFile(path); strings.Contains(string(text), "secret") || strings.Contains(path, "lines-") {
				t.Errorf("%s: %q", path, text)
			}
		}
		return nil
	})
}

func TestLinesAreLostWithoutADisk(t *testing.T) {
	p := newPlace(t, nil)
	process := p.start(`rm -rf "` + p.webDir + `"; ` + echoes)
	p.expect(process, "ready")
	p.say(process, "one")
	p.expect(process, "got one") // it goes on all the same
	process.Leave()
	if _, handover, lines := p.attach(process.ID); len(lines) != 0 || !handover.AreLost || handover.Last != 3 {
		t.Errorf("%q, %+v", lines, handover)
	}
}

func TestAllRecordsTogetherHaveALimit(t *testing.T) {
	var all atomic.Int64
	one, two := record{dir: t.TempDir(), all: &all}, record{dir: t.TempDir(), all: &all}
	one.add(&Line{Text: "one"})
	two.add(&Line{Text: "two"})
	used := all.Load()
	if used != one.size+two.size || used == 0 {
		t.Fatalf("%d bytes counted, %d and %d used", used, one.size, two.size)
	}
	one.add(&Line{Text: "more"})
	one.drop(1)
	if all.Load() != one.size+two.size {
		t.Errorf("after a drop %d counted, %d and %d used", all.Load(), one.size, two.size)
	}
	all.Add(maxRecordedAll) // others
	if one.add(&Line{Text: "too much"}); !one.isBroken || two.isBroken || one.size != 0 {
		t.Errorf("one %+v, two %+v", one, two)
	}
	two.clear()
	if all.Load() != maxRecordedAll {
		t.Errorf("%d left", all.Load()-maxRecordedAll)
	}
}

func TestEndReturnsWhenThePiIsGone(t *testing.T) {
	p := newPlace(t, nil)
	process := p.start(`trap "" TERM HUP; ` + echoes)
	p.expect(process, "ready")
	if err := process.End(); err != nil || !isGone(process.PID) {
		t.Errorf("err %v, gone %v", err, isGone(process.PID))
	}
	if pis, err := p.client.List(); err != nil || len(pis) != 0 {
		t.Errorf("%v, %v", pis, err)
	}
	if err := p.client.End(process.ID); err != nil {
		t.Errorf("a second time: %v", err)
	}
	if _, _, _, err := p.client.Attach(process.ID); err == nil {
		t.Error("still given out")
	}
}

// firstWrite runs a function right before the answer goes out.
type firstWrite struct {
	net.Conn
	once sync.Once
	do   func()
}

func (c *firstWrite) Write(p []byte) (int, error) { c.once.Do(c.do); return c.Conn.Write(p) }

// pi ends while a pi-web takes it: that one gets all lines and the exit, or is told that
// lines are missing. Else a message that pi has used would come back as "never had it".
func TestAPiThatEndsWhileItIsTaken(t *testing.T) {
	for _, tc := range []struct {
		name                string
		beforeIt, onPurpose bool
		lines               int
	}{
		{"right before", true, false, 1},
		{"during the handover", false, false, 1},
		{"right before, on purpose", true, true, 0},
		{"during the handover, on purpose", false, true, 0},
	} {
		t.Run(tc.name, func(t *testing.T) {
			session := filepath.Join(t.TempDir(), "s.jsonl")
			if err := os.WriteFile(session, nil, 0o600); err != nil {
				t.Fatal(err)
			}
			k := NewKeeper(t.TempDir(), func() bool { return true })
			p := &heldPi{record: record{dir: t.TempDir(), all: &k.recorded}, Pi: Pi{ID: "x", SessionPath: session}}
			p.changed = sync.NewCond(&p.mu)
			k.pis["x"] = p
			p.wrote("last words")
			end := func() {
				p.mu.Lock()
				p.isEnding = tc.onPurpose
				p.mu.Unlock()
				k.ended(p, errors.New("exit status 3"))
			}
			if k.use("x") != p {
				t.Fatal("not there")
			}
			if tc.beforeIt {
				end()
				end = func() {}
			}
			here, there := net.Pipe()
			defer here.Close()
			shown := make(chan struct{})
			go func() {
				defer close(shown)
				k.show(p, &firstWrite{Conn: there, do: end}, json.NewDecoder(there))
				there.Close()
				k.release(p)
			}()
			_ = here.SetReadDeadline(time.Now().Add(5 * time.Second))
			decoder := json.NewDecoder(here)
			var told answer
			if err := decoder.Decode(&told); err != nil {
				t.Fatal(err)
			}
			process, lines := &Process{decoder: decoder}, 0
			for {
				line, exit, err := process.Next()
				if err != nil {
					t.Fatalf("no exit: %v", err)
				}
				if exit != nil {
					if exit.Error != "exit status 3" {
						t.Errorf("%+v", exit)
					}
					break
				}
				if lines++; line.Text != "last words" {
					t.Errorf("%+v", line)
				}
			}
			// None at all needs a word: either that they are lost, or how many there were.
			if lines != tc.lines || lines == 0 && !told.AreLost && told.Lines == 0 {
				t.Errorf("%d lines, told %+v", lines, told.Handover)
			}
			<-shown
			if p.record.file != nil || k.recorded.Load() != 0 {
				t.Errorf("%d bytes are left", k.recorded.Load())
			}
			if k.use("x") != nil {
				t.Error("still given out")
			}
		})
	}
}

// pi has ended, and the pi-web that takes it needs long for its lines.
func TestTheKeeperServesUntilTheLastLinesAreTaken(t *testing.T) {
	p := newPlace(t, func(k *Keeper) { k.empty = 100 * time.Millisecond; k.hasJobs = func() bool { return false } })
	// More than fits into the connection.
	process := p.start(`i=0; while [ $i -lt 40 ]; do i=$((i+1)); head -c 100000 /dev/zero | tr "\\0" x; echo; done; echo last words`)
	waitFor(t, "the end of pi", func() bool { return len(p.keeper.list()) == 0 })
	select {
	case <-p.served:
		t.Fatal("the keeper has gone with lines that nobody has yet")
	case <-time.After(1500 * time.Millisecond):
	}
	last := ""
	for {
		line, exit, err := process.Next()
		if err != nil {
			t.Fatal(err)
		}
		if exit != nil {
			break
		}
		last = line.Text
	}
	if last != "last words" {
		t.Errorf("the last line has %d bytes", len(last))
	}
	process.Leave()
	<-p.served // now it goes
}

func TestFewerLinesThanPromisedAreLost(t *testing.T) {
	socket := filepath.Join(t.TempDir(), "k")
	listener, err := net.Listen("unix", socket)
	if err != nil {
		t.Skip(err) // the path is too long here
	}
	defer listener.Close()
	go func() {
		conn, err := listener.Accept()
		if err != nil {
			return
		}
		defer conn.Close()
		_, _ = conn.Read(make([]byte, 1024))
		_ = send(conn, answer{Handover: Handover{First: 1, Last: 2, Lines: 2}})
		_ = send(conn, fromKeeper{Line: &Line{Number: 1, Text: "one"}})
		_ = send(conn, fromKeeper{Exit: &Exit{Error: "killed"}})
	}()
	process, handover, lines, err := (&Client{Socket: socket}).Attach("x")
	if err != nil || len(lines) != 1 || !handover.AreLost {
		t.Fatalf("%v, %+v, %v", lines, handover, err)
	}
	if _, exit, err := process.Next(); err != nil || exit == nil || exit.Error != "killed" {
		t.Errorf("%+v, %v", exit, err)
	}
}

func TestAProgramThatPiLeavesBehindHoldsNothingUp(t *testing.T) {
	p := newPlace(t, nil)
	process := p.start(`sleep 30 & echo $!; exit 0`)
	line, _, err := process.Next()
	if err != nil || line == nil {
		t.Fatal(err)
	}
	left, _ := strconv.Atoi(line.Text)
	defer syscall.Kill(left, syscall.SIGKILL)
	before := time.Now()
	if _, exit, err := process.Next(); exit == nil || exit.Error != "" || time.Since(before) > 5*time.Second {
		t.Errorf("%+v, %v after %v", exit, err, time.Since(before))
	}
	if isGone(left) {
		t.Error("the test shows nothing: that program has ended too")
	}
}

func TestOneSessionHasOnePi(t *testing.T) {
	p := newPlace(t, nil)
	first := p.start(echoes)
	p.expect(first, "ready")
	first.Leave()
	second := p.start(echoes)
	if !isGone(first.PID) {
		t.Error("two pis for one session")
	}
	p.expect(second, "ready")
}

func TestHowAPiEnded(t *testing.T) {
	for range 30 {
		howAPiEnded(t)
	}
}

func howAPiEnded(t *testing.T) {
	p := newPlace(t, nil)
	process := p.start(`echo last words; echo "no such model" >&2; exit 3`)
	p.expect(process, "last words")
	for range 2 {
		if line, exit, err := process.Next(); err != nil || line != nil || exit == nil || exit.Error != "exit status 3" || exit.Stderr != "no such model\n" {
			t.Fatalf("%+v, %+v, %v", line, exit, err)
		}
	}
	if _, err := p.client.Start(Start{SessionPath: p.session, Command: []string{p.agentDir + "/nothing"}}); err == nil {
		t.Error("started nothing")
	} else if failed := new(NotStarted); errors.As(err, &failed) {
		t.Error("pi-web would start its own, and that fails the same way")
	}
}

// A message on its way to a pi may be settled by nobody else while that pi lives.
func TestAPiHoldsItsOwnerLock(t *testing.T) {
	p := newPlace(t, nil)
	process := p.start(echoes)
	p.expect(process, "ready")
	other, err := ownerlock.New(filepath.Join(p.webDir, "owners"))
	if err != nil {
		t.Fatal(err)
	}
	defer other.Close()
	process.Leave()
	if hasEnded, _ := other.HasEnded(process.Owner); hasEnded {
		t.Error("free while the pi lives")
	}
	process, _, _ = p.attach(process.ID)
	if err := process.End(); err != nil {
		t.Fatal(err)
	}
	if hasEnded, isCertain := other.HasEnded(process.Owner); !hasEnded || !isCertain {
		t.Error("not free when the pi is gone")
	}
}

func TestPisEndWhenNobodyHasThem(t *testing.T) {
	const alone = 400 * time.Millisecond
	p := newPlace(t, func(k *Keeper) { k.alone = alone })
	_, leave, err := p.client.Stay()
	if err != nil {
		t.Fatal(err)
	}
	process := p.start(echoes)
	p.expect(process, "ready")
	time.Sleep(3 * alone)
	if isGone(process.PID) {
		t.Fatal("ended while pi-web has it")
	}
	process.Leave()
	waitFor(t, "end of the pi", func() bool { return isGone(process.PID) })
	select {
	case <-p.served:
		t.Fatal("the keeper ended while pi-web is there")
	case <-time.After(3 * alone):
	}
	leave()
	<-p.served
}

// Somebody at a terminal has no pi-web to ask.
func TestASessionThatRunsWithoutPiWebHasASign(t *testing.T) {
	p := newPlace(t, nil)
	runs := func() bool { return RunsWithoutPiWeb(p.agentDir, "s.jsonl") }
	process := p.start(echoes)
	last := p.expect(process, "ready")
	if runs() {
		t.Error("a sign while pi-web has it")
	}
	process.Leave()
	waitFor(t, "the sign", runs)
	written := func() time.Time {
		info, err := os.Stat(signPath(p.webDir, p.session))
		if err != nil {
			t.Fatal(err)
		}
		return info.ModTime()
	}
	first := written()
	waitFor(t, "the sign to be written again", func() bool { return written().After(first) })
	if late := written().Sub(first); late >= signCounts {
		t.Errorf("written again after %v, when it no longer counts", late)
	}
	if text, _ := os.ReadFile(signPath(p.webDir, p.session)); strings.TrimSpace(string(text)) != fmt.Sprintf(`{"pid":%d}`, process.PID) {
		t.Errorf("%s", text)
	}

	process, _, _ = p.attach(process.ID)
	if runs() {
		t.Error("a sign although pi-web has it again")
	}
	process.Drop(last.Number, nil) // it has nothing to do
	process.Leave()
	process, _, _ = p.attach(process.ID)
	process.Leave()
	time.Sleep(100 * time.Millisecond)
	if runs() {
		t.Error("a sign for a pi that has nothing to do")
	}

	process, _, _ = p.attach(process.ID)
	p.say(process, "more")
	p.expect(process, "got more")
	process.Leave()
	waitFor(t, "the sign", runs)
	if err := p.client.End(process.ID); err != nil || runs() {
		t.Errorf("a sign of a pi that is gone: %v", err)
	}
}

func TestASignThatIsLeftBehindHoldsNobodyUp(t *testing.T) {
	agentDir := t.TempDir()
	webDir := agentdir.WebDir(agentDir)
	writeSign(webDir, "/x/old.jsonl", 1)
	writeSign(webDir, "/x/new.jsonl", 1)
	before := time.Now().Add(-signCounts - time.Second)
	if err := os.Chtimes(signPath(webDir, "old.jsonl"), before, before); err != nil {
		t.Fatal(err)
	}
	if RunsWithoutPiWeb(agentDir, "old.jsonl") || !RunsWithoutPiWeb(agentDir, "new.jsonl") {
		t.Error("the age does not count")
	}
	clearSigns(webDir)
	entries, _ := os.ReadDir(filepath.Join(webDir, signFolder))
	if len(entries) != 1 || entries[0].Name() != "new.jsonl" {
		t.Errorf("left %v", entries)
	}
}

func TestAKeeperWithoutPisEnds(t *testing.T) {
	for _, hasJobs := range []bool{false, true} {
		p := newPlace(t, func(k *Keeper) { k.empty = 100 * time.Millisecond; k.hasJobs = func() bool { return hasJobs } })
		_, leave, err := p.client.Stay()
		if err != nil {
			t.Fatal(err)
		}
		defer leave()
		select {
		case <-p.served:
			if hasJobs {
				t.Error("ended with a job in its unit")
			}
		case <-time.After(time.Second):
			if !hasJobs {
				t.Error("goes on for nothing")
			}
		}
	}
}

// As with a pipe, pi waits for a pi-web that does not read.
func TestAPiWebThatDoesNotReadHoldsPiUp(t *testing.T) {
	p := newPlace(t, nil)
	process := p.start(`head -c 30000000 /dev/zero | tr "\0" x | fold -w 1000; echo; echo end; cat`)
	time.Sleep(1500 * time.Millisecond)
	p.keeper.mu.Lock()
	held := p.keeper.pis[process.ID]
	p.keeper.mu.Unlock()
	held.mu.Lock()
	waiting := held.conn.bytes
	held.mu.Unlock()
	if waiting > maxWaiting+maxWaiting/4 {
		t.Errorf("%d bytes wait", waiting)
	}
	process.Leave() // now it goes on
	waitFor(t, "the end of its text", func() bool {
		held.mu.Lock()
		defer held.mu.Unlock()
		return held.record.last > 30000
	})
	if _, handover, lines := p.attach(process.ID); handover.AreLost || !slices.Contains(lines, "< end") {
		t.Errorf("%d lines, %+v", len(lines), handover)
	}
}

// On macOS nothing is kept in a folder that needs the user's consent.
func TestAPiThatMayNotBeKept(t *testing.T) {
	p := newPlace(t, nil)
	before := p.start(echoes)
	p.expect(before, "ready")
	for name, refused := range map[string]string{"where pi works": "/protected", "where its session is": p.agentDir} {
		p.client.MayKeep = func(dir string) bool { return dir != refused }
		var notStarted *NotStarted
		_, err := p.client.Start(Start{SessionID: "s", SessionPath: p.session, Command: []string{"/bin/sh", "-c", echoes}, Dir: "/protected", Env: os.Environ()})
		if name == "where its session is" {
			_, err = p.client.Start(Start{SessionID: "s", SessionPath: p.session, Command: []string{"/bin/sh", "-c", echoes}, Dir: "/", Env: os.Environ()})
		}
		if !errors.As(err, &notStarted) || !errors.Is(err, ErrNotWanted) {
			t.Errorf("%s: %v", name, err)
		}
		// pi-web now starts one of its own.
		if held, err := p.client.List(); err != nil || len(held) != 0 || !isGone(before.PID) {
			t.Errorf("%s: an older pi of the session goes on: %v, %v", name, held, err)
		}
	}

	p.client.FindSocket = func() (string, error) { return "", errors.New("not known yet") }
	p.client.MayKeep = func(string) bool { return false }
	var notStarted *NotStarted
	if _, err := p.client.Start(Start{SessionID: "s", SessionPath: p.session}); err == nil || errors.As(err, &notStarted) {
		t.Errorf("a second pi could start while the keeper is not known: %v", err)
	}
}
