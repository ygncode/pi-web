package server

import (
	"bufio"
	"context"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/machines"
)

type sseEvent struct{ name, data string }

// openMachineEvents reads the merged stream as a browser on the hub does.
func openMachineEvents(t *testing.T, hubURL, page string) (events <-chan sseEvent, disconnect func()) {
	t.Helper()
	ctx, cancel := context.WithCancel(t.Context())
	t.Cleanup(cancel)
	res, err := http.DefaultClient.Do(browserRequest(t, ctx, http.MethodGet, hubURL+"/api/machines/events?page="+page, nil))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { res.Body.Close() })
	if res.StatusCode != http.StatusOK || res.Header.Get("Content-Type") != "text/event-stream" {
		t.Fatalf("events = %d %v", res.StatusCode, res.Header)
	}
	ch := make(chan sseEvent, 1000)
	go func() {
		defer close(ch)
		var event sseEvent
		for lines := bufio.NewScanner(res.Body); lines.Scan(); {
			switch line := lines.Text(); {
			case strings.HasPrefix(line, "event: "):
				event.name = line[len("event: "):]
			case strings.HasPrefix(line, "data: "):
				event.data = line[len("data: "):]
			case line == "" && event != sseEvent{}:
				ch <- event
				event = sseEvent{}
			}
		}
	}()
	return ch, cancel
}

// expectEvents waits until every wanted event has arrived, in any order, and
// returns all events seen by then. A wanted data only has to be contained.
func expectEvents(t *testing.T, events <-chan sseEvent, want ...sseEvent) []sseEvent {
	t.Helper()
	timeout := time.After(10 * time.Second)
	var seen []sseEvent
	for len(want) > 0 {
		select {
		case got, open := <-events:
			if !open {
				t.Fatalf("stream ended before %v; saw %v", want, seen)
			}
			seen = append(seen, got)
			for i, w := range want {
				if got.name == w.name && strings.Contains(got.data, w.data) {
					want = append(want[:i], want[i+1:]...)
					break
				}
			}
		case <-timeout:
			t.Fatalf("%v did not arrive; saw %v", want, seen)
		}
	}
	return seen
}

func wrapped(machine, event, data string) sseEvent {
	return sseEvent{machineEventName, `{"machine":"` + machine + `","event":"` + event + `","data":` + data}
}

func TestMachineEventsMergeEveryMachine(t *testing.T) {
	for _, tt := range []struct{ page, other string }{{"", "pirc"}, {"pirc", ""}} {
		t.Run("page of "+tt.page, func(t *testing.T) {
			remote, remoteSrv := startPiWeb(t, remoteToken, nil)
			hub, hubSrv := startHub(t, remoteSrv.URL)
			own, other := hub, remote
			if tt.page != "" {
				own, other = remote, hub
			}
			events, disconnect := openMachineEvents(t, hubSrv.URL, tt.page)
			want := []sseEvent{
				{"status-snapshot", `{"running":[]`}, {"session-index", `"hello"`},
				wrapped(tt.other, "connection", `{"online":true}`),
				wrapped(tt.other, "status-snapshot", `{"running":[]`), wrapped(tt.other, "session-index", `{"type":"hello"`),
			}
			if tt.page != "" {
				want = append(want, wrapped(tt.page, "connection", `{"online":true}`))
			}
			expectEvents(t, events, want...)

			for _, s := range []*Server{own, other} {
				s.broadcast(globalSessID, "new-session")
				s.broadcast(globalSessID, "event: settings\ndata: {}")
				s.broadcast(globalSessID, "event: machine-event\ndata: \"forged\"")
				s.broadcast(globalSessID, "event: status-delta\ndata: {\"id\":\"last\"}")
			}
			seen := expectEvents(t, events, sseEvent{"status-delta", `{"id":"last"}`}, wrapped(tt.other, "status-delta", `{"id":"last"}`))
			counts := map[string]int{}
			for _, event := range seen {
				counts[event.name]++
				if strings.Contains(event.data, "forged") {
					t.Error("a machine-event of a machine itself was passed on")
				}
			}
			if counts[""] != 1 || counts["settings"] != 1 {
				t.Errorf("own events must pass once and the other's not at all: %v", seen)
			}

			disconnect()
			eventually(t, "both streams to close", func() bool {
				return !hub.hasClient(globalSessID) && !remote.hasClient(globalSessID)
			})
		})
	}
}

func TestMachineEventsReportAnOfflineMachineAndItsReturn(t *testing.T) {
	remote, remoteSrv := startPiWeb(t, remoteToken, nil)
	hub, hubSrv := startHub(t, remoteSrv.URL)
	events, _ := openMachineEvents(t, hubSrv.URL, "pirc")
	expectEvents(t, events, wrapped("pirc", "connection", `{"online":true}`), sseEvent{"status-snapshot", ""}, wrapped("", "status-snapshot", ""))

	remoteSrv.CloseClientConnections()
	expectEvents(t, events, wrapped("pirc", "connection", `{"online":false}`))
	hub.broadcast(globalSessID, "event: status-delta\ndata: {\"id\":\"meanwhile\"}")
	expectEvents(t, events, wrapped("", "status-delta", `{"id":"meanwhile"}`))
	expectEvents(t, events, wrapped("pirc", "connection", `{"online":true}`), sseEvent{"status-snapshot", ""})
	eventually(t, "one stream to the machine", func() bool { return remote.hasClient(globalSessID) })
}

func TestMachineEventsAreNotBlockedByASilentMachine(t *testing.T) {
	stuck := httptest.NewServer(http.HandlerFunc(func(_ http.ResponseWriter, r *http.Request) { <-r.Context().Done() }))
	defer stuck.Close()
	defer stuck.CloseClientConnections() // Close alone would wait for them without a limit
	hub, hubSrv := startHub(t, stuck.URL)
	_, workSrv := startPiWeb(t, remoteToken, nil)
	if _, err := hub.machines.Save(machines.Machine{Name: "work", URL: workSrv.URL, Token: remoteToken}); err != nil {
		t.Fatal(err)
	}
	events, disconnect := openMachineEvents(t, hubSrv.URL, "")
	expectEvents(t, events, sseEvent{"status-snapshot", ""}, wrapped("work", "status-snapshot", ""))
	disconnect()
	eventually(t, "the hub's stream to close", func() bool { return !hub.hasClient(globalSessID) })
}

func TestMachineEventsFollowTheMachineList(t *testing.T) {
	remote, remoteSrv := startPiWeb(t, remoteToken, nil)
	work, workSrv := startPiWeb(t, remoteToken, nil)
	hub, hubSrv := startHub(t, remoteSrv.URL)
	events, _ := openMachineEvents(t, hubSrv.URL, "")
	expectEvents(t, events, wrapped("pirc", "status-snapshot", ""))

	if _, err := hub.machines.Save(machines.Machine{Name: "work", URL: workSrv.URL, Token: remoteToken}); err != nil {
		t.Fatal(err)
	}
	expectEvents(t, events, wrapped("work", "status-snapshot", ""))

	if err := hub.machines.Remove("pirc"); err != nil {
		t.Fatal(err)
	}
	expectEvents(t, events, wrapped("pirc", "connection", `{"online":false}`))
	eventually(t, "the removed machine's stream to close", func() bool { return !remote.hasClient(globalSessID) })
	if !work.hasClient(globalSessID) {
		t.Fatal("removing one machine closed another's stream")
	}
}

func TestMachineEventsReportAnUnknownPageMachine(t *testing.T) {
	_, remoteSrv := startPiWeb(t, remoteToken, nil)
	_, hubSrv := startHub(t, remoteSrv.URL)
	events, _ := openMachineEvents(t, hubSrv.URL, "gone")
	expectEvents(t, events, wrapped("gone", "connection", `{"online":false}`), wrapped("pirc", "connection", `{"online":true}`))
}

func TestMachineEventsNeedTheHubTokenForOtherMachines(t *testing.T) {
	remote, remoteSrv := startPiWeb(t, remoteToken, nil)
	hub, hubSrv := startHub(t, remoteSrv.URL)

	res, err := http.Get(hubSrv.URL + "/api/machines/events")
	if err != nil {
		t.Fatal(err)
	}
	res.Body.Close()
	if res.StatusCode != http.StatusUnauthorized {
		t.Fatalf("without a login = %d, want 401", res.StatusCode)
	}
	post := browserRequest(t, t.Context(), http.MethodPost, hubSrv.URL+"/api/machines/events", nil)
	if res, _ := do(t, post); res.StatusCode != http.StatusMethodNotAllowed {
		t.Fatalf("POST = %d, want 405", res.StatusCode)
	}

	// A hub restarted without its token still has the machine list.
	tokenless, srv := startPiWeb(t, "", nil)
	tokenless.auth, tokenless.machines = auth.New(""), hub.machines
	events, _ := openMachineEvents(t, srv.URL, "pirc")
	expectEvents(t, events, wrapped("pirc", "connection", `{"online":false}`), wrapped("", "status-snapshot", ""))
	if remote.hasClient(globalSessID) {
		t.Fatal("a hub without a token connected to a machine")
	}
}

func TestMachineEventsPassLargeNotes(t *testing.T) {
	remote, remoteSrv := startPiWeb(t, remoteToken, nil)
	_, hubSrv := startHub(t, remoteSrv.URL)
	ctx, cancel := context.WithTimeout(t.Context(), 10*time.Second)
	defer cancel()
	res, err := http.DefaultClient.Do(browserRequest(t, ctx, http.MethodGet, hubSrv.URL+"/api/machines/events?page=pirc", nil))
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	eventually(t, "the machine's stream", func() bool { return remote.hasClient(globalSessID) })
	content, _ := json.Marshal(strings.Repeat("<", maxJSONRequestBytes-100))
	remote.broadcast(globalSessID, "event: scratchpad\ndata: "+string(content))

	reader := bufio.NewReader(res.Body)
	for {
		line, err := reader.ReadString('\n')
		if err != nil {
			t.Fatalf("the notes did not arrive: %v", err)
		}
		if line == "event: scratchpad\n" {
			break
		}
	}
	if _, err := io.ReadFull(reader, make([]byte, len(content))); err != nil {
		t.Fatal(err)
	}
}
