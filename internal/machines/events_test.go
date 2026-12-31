package machines

import (
	"context"
	"fmt"
	"io"
	"net/http"
	"net/http/httptest"
	"slices"
	"strings"
	"sync/atomic"
	"testing"
	"time"
)

func TestReadEvents(t *testing.T) {
	for _, tt := range []struct {
		name, stream string
		want         []Event
	}{
		{"named and unnamed", "event: a\ndata: {}\n\ndata: reload\n\n", []Event{{"a", "{}"}, {"", "reload"}}},
		{"several data lines", "data: one\ndata: two\n\n", []Event{{"", "one\ntwo"}}},
		{"CRLF", "event: a\r\ndata: 1\r\n\r\n", []Event{{"a", "1"}}},
		{"comments, other fields and no data", ":ok\n\nid: 1\nretry: 5\nevent: a\n\n", nil},
		{"a bare CR", "event: a\ndata: x\revent: machine-event\n\nevent: a\rb\ndata: 1\n\n", nil},
		{"unfinished", "event: a\ndata: 1\n", nil},
	} {
		var got []Event
		if err := ReadEvents(strings.NewReader(tt.stream), func(e Event) { got = append(got, e) }); err != nil {
			t.Errorf("%s: %v", tt.name, err)
		}
		if !slices.Equal(got, tt.want) {
			t.Errorf("%s: got %q, want %q", tt.name, got, tt.want)
		}
	}
}

func TestReadEventsStopsAtTheSizeLimit(t *testing.T) {
	half := "data: " + strings.Repeat("x", maxEventBytes/2) + "\n"
	for name, stream := range map[string]string{
		"line":  "data: " + strings.Repeat("x", maxEventBytes) + "\n\n",
		"event": half + half + half + "\n",
	} {
		err := ReadEvents(strings.NewReader(stream), func(Event) { t.Errorf("%s: event was passed on", name) })
		if err == nil {
			t.Errorf("%s: no error", name)
		}
	}
}

func TestFollowOnceAppliesTheProxyRules(t *testing.T) {
	var elsewhere atomic.Int32
	other := httptest.NewServer(http.HandlerFunc(func(http.ResponseWriter, *http.Request) { elsewhere.Add(1) }))
	defer other.Close()
	for _, tt := range []struct {
		name    string
		handler http.HandlerFunc
		ok      bool
	}{
		{"stream", func(w http.ResponseWriter, r *http.Request) {
			if r.Header.Get("Authorization") != "Bearer "+fixtureToken || r.URL.String() != "/events?id=__all__" {
				t.Errorf("request = %s %v", r.URL, r.Header)
			}
			w.Header().Set("Content-Type", "text/event-stream")
			io.WriteString(w, "data: hi\n\n")
		}, true},
		{"redirect", func(w http.ResponseWriter, r *http.Request) { http.Redirect(w, r, other.URL, http.StatusFound) }, false},
		{"rejected token", func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusUnauthorized) }, false},
		{"another type", func(w http.ResponseWriter, _ *http.Request) {
			w.Header().Set("Content-Type", "text/plain")
			io.WriteString(w, "data: hi\n\n")
		}, false},
		{"error status", func(w http.ResponseWriter, _ *http.Request) {
			w.Header().Set("Content-Type", "text/event-stream")
			w.WriteHeader(http.StatusNotFound)
			io.WriteString(w, "data: hi\n\n")
		}, false},
	} {
		t.Run(tt.name, func(t *testing.T) {
			t.Setenv(AllowLoopbackEnv, "1")
			remote := httptest.NewServer(tt.handler)
			defer remote.Close()
			events, connected := 0, false
			err := followOnce(t.Context(), Machine{URL: remote.URL, Token: fixtureToken}, AllEventsPath, func(Event) { events++ }, func() { connected = true })
			if connected != tt.ok || (events == 1) != tt.ok || (err == nil) != tt.ok {
				t.Fatalf("connected=%v events=%d err=%v", connected, events, err)
			}
		})
	}
	if elsewhere.Load() != 0 {
		t.Fatal("a redirect was followed")
	}

	t.Setenv(AllowLoopbackEnv, "")
	if err := followOnce(t.Context(), Machine{URL: other.URL}, AllEventsPath, nil, nil); err == nil || elsewhere.Load() != 0 {
		t.Fatalf("an ineligible URL was used: %v", err)
	}
}

func TestFollowReconnectsAfterSilence(t *testing.T) {
	t.Setenv(AllowLoopbackEnv, "1")
	defer func(limit time.Duration) { eventsSilenceLimit = limit }(eventsSilenceLimit)
	eventsSilenceLimit = 50 * time.Millisecond

	var connects atomic.Int32
	remote := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.String() != AllEventsPath {
			t.Errorf("a request from another test or program: %s %s", r.Method, r.URL)
			return
		}
		w.Header().Set("Content-Type", "text/event-stream")
		fmt.Fprintf(w, "data: %d\n\n", connects.Add(1))
		w.(http.Flusher).Flush()
		<-r.Context().Done()
	}))
	defer closeWithConnections(remote)

	ctx, cancel := context.WithTimeout(t.Context(), 10*time.Second)
	defer cancel()
	var log []string
	Follow(ctx, Machine{URL: remote.URL}, AllEventsPath, MaxEventsRetry, func(e Event) {
		log = append(log, e.Data)
		if e.Data == "2" {
			cancel()
		}
	}, func(online bool) { log = append(log, fmt.Sprint(online)) })
	if want := []string{"true", "1", "false", "true", "2"}; !slices.Equal(log, want) {
		t.Fatalf("got %q, want %q", log, want)
	}
}

func TestSilenceReaderNoticesSleep(t *testing.T) {
	defer func(clock func() time.Time) { now = clock }(now)
	for _, tt := range []struct {
		slept time.Duration
		ok    bool
	}{{0, true}, {time.Second, true}, {time.Hour, false}} {
		clock := time.Now()
		now = func() time.Time {
			defer func() { clock = clock.Add(tt.slept) }()
			return clock
		}
		deadline := time.NewTimer(time.Hour)
		events := 0
		err := ReadEvents(silenceReader{strings.NewReader("data: hi\n\n"), deadline}, func(Event) { events++ })
		if (err == nil) != tt.ok || (events == 1) != tt.ok {
			t.Errorf("slept %v: events=%d err=%v", tt.slept, events, err)
		}
	}
}
