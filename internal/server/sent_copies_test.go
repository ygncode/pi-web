package server

import (
	"fmt"
	"net/http"
	"os"
	"reflect"
	"testing"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/ownerlock"
	"pi-web/internal/workers"
)

func TestMessageThatCannotBeSavedIsRefused(t *testing.T) {
	c := newCompactServer(t)
	if _, err := c.db.Exec(`DROP TABLE chat_queue_sent`); err != nil {
		t.Fatal(err)
	}
	// An answer with an error gives the text back to the box.
	if code, got := c.chat(t, "keep me"); code != http.StatusInternalServerError || got["error"] == nil {
		t.Fatalf("chat = %d %v", code, got)
	}
	if got := c.pi.seenPrompts(); len(got) != 0 {
		t.Fatalf("pi got %q", got)
	}
}

func TestCopiesAreComparedWithTheSessionFile(t *testing.T) {
	image := []chat.Image{{Type: "image", Data: "aW1n", MimeType: "image/png"}}
	type item struct {
		message string
		images  int
		unsure  bool
	}
	for _, tc := range []struct {
		name    string
		before  []string // in the session before they were sent
		sent    []chat.Request
		written []string // by pi afterwards
		outcome workers.CopyOutcome
		want    []item
	}{
		{name: "pi-web ended before pi used it", before: []string{"same"}, sent: []chat.Request{{Message: "same", Images: image}},
			outcome: workers.CopyLost, want: []item{{"same", 1, false}}},
		{name: "pi-web ended just after pi used it", sent: []chat.Request{{Message: "two\r\nlines"}}, written: []string{"two\nlines"},
			outcome: workers.CopyLost},
		{name: "one of two equal ones was used", sent: []chat.Request{{Message: "same"}, {Message: "same"}}, written: []string{"same"},
			outcome: workers.CopyLost, want: []item{{"same", 0, false}}},
		{name: "pi may have changed the text", sent: []chat.Request{{Message: "/tidy"}}, written: []string{"Tidy the kitchen."},
			outcome: workers.CopyLost, want: []item{{"/tidy", 0, true}}},
		{name: "pi is idle and has used it under another text", sent: []chat.Request{{Message: "/tidy"}}, written: []string{"Tidy the kitchen."},
			outcome: workers.CopySettled},
		{name: "pi is idle and has never written it", sent: []chat.Request{{Message: "gone"}},
			outcome: workers.CopySettled, want: []item{{"gone", 0, false}}},
	} {
		t.Run(tc.name, func(t *testing.T) {
			c := newCompactServer(t)
			resolved, err := c.resolveSummary(c.id)
			if err != nil {
				t.Fatal(err)
			}
			write := func(texts []string) {
				file, err := os.OpenFile(resolved.Path, os.O_APPEND|os.O_WRONLY, 0)
				if err != nil {
					t.Fatal(err)
				}
				defer file.Close()
				for _, text := range texts {
					fmt.Fprintf(file, `{"type":"message","id":"x","message":{"role":"user","content":[{"type":"text","text":%q}]}}`+"\n", text)
				}
			}
			write(tc.before)
			for _, request := range tc.sent {
				if _, err := c.addCopy(c.id, resolved.Path, request); err != nil {
					t.Fatal(err)
				}
			}
			if snap, err := c.chatQueue.List(c.id); err != nil || len(snap.Items) != 0 {
				t.Fatalf("a copy is listed: %+v, %v", snap, err)
			}
			write(tc.written)
			c.settleCopiesOf(c.chatQueue.Owner, c.id, tc.outcome, nil, tc.outcome != workers.CopyUnsure)
			snap, err := c.chatQueue.List(c.id)
			if err != nil {
				t.Fatal(err)
			}
			var got []item
			for _, it := range snap.Items {
				if !it.Stopped {
					t.Errorf("%q would be sent by itself", it.Message)
				}
				got = append(got, item{it.Message, it.ImageCount, it.Unsure})
			}
			if !reflect.DeepEqual(got, tc.want) {
				t.Errorf("queue = %+v, want %+v", got, tc.want)
			}
			if left, err := c.chatQueue.Sent(c.id, ""); err != nil || len(left) != 0 {
				t.Errorf("copies left: %+v, %v", left, err)
			}
		})
	}
}

// One of two equal messages is written; the other must not be taken for it.
func TestWrittenCopyLeavesAnEqualOneWaiting(t *testing.T) {
	c := newCompactServer(t)
	resolved, err := c.resolveSummary(c.id)
	if err != nil {
		t.Fatal(err)
	}
	var ids []int64
	for range 2 {
		request, err := c.addCopy(c.id, resolved.Path, chat.Request{Message: "same"})
		if err != nil {
			t.Fatal(err)
		}
		ids = append(ids, request.CopyID)
	}
	file, err := os.OpenFile(resolved.Path, os.O_APPEND|os.O_WRONLY, 0)
	if err != nil {
		t.Fatal(err)
	}
	fmt.Fprintln(file, `{"type":"message","id":"x","message":{"role":"user","content":"same"}}`)
	file.Close()
	c.settleCopiesOf(c.chatQueue.Owner, c.id, workers.CopyWritten, ids[:1], workers.CopyWritten != workers.CopyUnsure)
	c.settleCopiesOf(c.chatQueue.Owner, c.id, workers.CopyLost, nil, workers.CopyLost != workers.CopyUnsure)
	snap, err := c.chatQueue.List(c.id)
	if err != nil || len(snap.Items) != 1 || snap.Items[0].Position != ids[1] || !snap.Items[0].Stopped {
		t.Fatalf("queue = %+v, %v", snap, err)
	}
}

func TestOnlyTheOwnerOrItsSuccessorSettlesCopies(t *testing.T) {
	dir := t.TempDir()
	sender := &fakeSender{sendCh: make(chan struct{}, 1)}
	open := func() *Server {
		s, err := New(Deps{AgentDir: dir, SessionsDir: dir, ChatSender: sender})
		if err != nil {
			t.Fatal(err)
		}
		t.Cleanup(s.Shutdown)
		return s
	}
	list := func(s *Server, id string) (texts []string) {
		snap, err := s.chatQueue.List(id)
		if err != nil {
			t.Fatal(err)
		}
		for _, item := range snap.Items {
			texts = append(texts, fmt.Sprintf("%s stopped=%v unsure=%v", item.Message, item.Stopped, item.Unsure))
		}
		return texts
	}
	expect := func(what string, got []string, want ...string) {
		t.Helper()
		if !reflect.DeepEqual(got, want) {
			t.Fatalf("%s: %q, want %q", what, got, want)
		}
	}
	first := open()
	id := writeQueueTestSession(t, dir)
	resolved, err := first.resolveSummary(id)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := first.addCopy(id, resolved.Path, chat.Request{Message: "waits in pi"}); err != nil {
		t.Fatal(err)
	}
	if _, err := first.chatQueue.Add(id, "queued", "", nil, ""); err != nil {
		t.Fatal(err)
	}

	second := open() // has neither the port nor the lock yet
	select {
	case <-sender.sendCh:
		t.Fatal("a second pi-web sent the queued message")
	case <-time.After(200 * time.Millisecond):
	}
	if err := first.chatQueue.SetPaused(id, true); err != nil {
		t.Fatal(err)
	}
	second.StartBackgroundJobs() // as beside the development server
	second.settleCopiesOfEnded()
	expect("while its owner runs", list(second, id), "waits in pi stopped=true unsure=true", "queued stopped=false unsure=false")
	expect("for its owner", list(first, id), "queued stopped=false unsure=false")

	first.Shutdown()
	second.settleCopiesOfEnded()
	unsure := !ownerlock.HeldByChildren
	expect("after its owner has ended", list(second, id),
		fmt.Sprintf("waits in pi stopped=true unsure=%v", unsure), "queued stopped=false unsure=false")
}
