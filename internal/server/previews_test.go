package server

import (
	"context"
	"encoding/json"
	"fmt"
	"net"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"pi-web/internal/preview"
)

func previewManager(t *testing.T) *preview.Manager {
	t.Helper()
	manager := preview.NewManager(preview.Config{
		FirstPort: 30400,
		OwnPorts:  []int{31415},
		SignedIn:  func(*http.Request) bool { return true },
		IsToken:   func(string) bool { return false },
	})
	t.Cleanup(func() { manager.Shutdown(context.Background()) })
	return manager
}

func previewMux(t *testing.T) *http.ServeMux {
	t.Helper()
	s := newTestServer(t)
	s.SetPreviews(previewManager(t))
	mux := http.NewServeMux()
	s.Register(mux)
	return mux
}

type previewsReply struct {
	On       bool
	Previews []struct {
		AppPort   int
		Port      int
		Title     string
		SessionID string
		URL       string
		Running   bool
	}
	Error string
	Code  string
}

func callPreviews(t *testing.T, mux *http.ServeMux, host, body string) (int, previewsReply) {
	t.Helper()
	r := httptest.NewRequest(http.MethodGet, "/api/previews", nil)
	if body != "" {
		r = httptest.NewRequest(http.MethodPost, "/api/previews", strings.NewReader(body))
	}
	r.Host = host
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, r)
	var reply previewsReply
	if err := json.Unmarshal(rec.Body.Bytes(), &reply); err != nil {
		t.Fatalf("%d %s", rec.Code, rec.Body)
	}
	return rec.Code, reply
}

func TestPreviewsAPI(t *testing.T) {
	mux := previewMux(t)
	const local = "127.0.0.1:31415"
	app, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	defer app.Close()
	port := app.Addr().(*net.TCPAddr).Port
	open := fmt.Sprintf(`{"action":"open","appPort":%d,"title":" Trail app ","sessionId":"a.jsonl"}`, port)

	if status, reply := callPreviews(t, mux, local, ""); status != 200 || reply.On || reply.Previews == nil {
		t.Fatalf("at first: %d %+v", status, reply)
	}
	if status, reply := callPreviews(t, mux, local, open); status != http.StatusForbidden || reply.Code != "off" {
		t.Fatalf("open while off: %d %+v", status, reply)
	}
	callPreviews(t, mux, local, `{"action":"switch","on":true}`)
	status, reply := callPreviews(t, mux, local, open)
	if status != 200 || len(reply.Previews) != 1 {
		t.Fatalf("open: %d %+v", status, reply)
	}
	got := reply.Previews[0]
	if got.Title != "Trail app" || got.SessionID != "a.jsonl" || !got.Running || got.URL != fmt.Sprintf("http://127.0.0.1:%d", got.Port) {
		t.Errorf("%+v", got)
	}
	app.Close()
	if _, reply := callPreviews(t, mux, local, ""); reply.Previews[0].Running {
		t.Error("a stopped app is shown as running")
	}
	for body, want := range map[string]string{
		`{"action":"open","appPort":31415}`: "own_port",
		`{"action":"open","appPort":0}`:     "bad_port",
		`{"action":"dance"}`:                "",
	} {
		if status, reply := callPreviews(t, mux, local, body); status != http.StatusBadRequest || reply.Code != want || reply.Error == "" {
			t.Errorf("%s: %d %+v, want %q", body, status, reply, want)
		}
	}
	if _, reply := callPreviews(t, mux, local, fmt.Sprintf(`{"action":"close","appPort":%d}`, port)); len(reply.Previews) != 0 {
		t.Errorf("after close: %+v", reply)
	}
	callPreviews(t, mux, local, open)
	if _, reply := callPreviews(t, mux, local, `{"action":"close-all"}`); len(reply.Previews) != 0 || !reply.On {
		t.Errorf("after close-all: %+v", reply)
	}
	callPreviews(t, mux, local, open)
	if _, reply := callPreviews(t, mux, local, `{"action":"switch","on":false}`); len(reply.Previews) != 0 || reply.On {
		t.Errorf("after switching off: %+v", reply)
	}
}

// The sign-in cookie belongs to a hostname, so a visitor gets the address under theirs.
func TestPreviewURLKeepsTheVisitorsHostname(t *testing.T) {
	p := preview.Preview{Port: 31420, URL: "https://mini.example.ts.net:31420"}
	for host, want := range map[string]string{
		"localhost:31415":           "http://localhost:31420",
		"127.0.0.1:31415":           "http://127.0.0.1:31420",
		"mini.example.ts.net:31415": p.URL,
	} {
		if got := previewURL(p, host); got != want {
			t.Errorf("%s: %q, want %q", host, got, want)
		}
	}
}

func TestPreviewsNeedPiWebsSignInAndOrigin(t *testing.T) {
	mux := previewMux(t)
	for name, change := range map[string]func(*http.Request){
		"another preview": func(r *http.Request) { r.Header.Set("Origin", "http://localhost:31420") },
		"DNS rebinding":   func(r *http.Request) { r.Host = "evil.example" },
	} {
		r := httptest.NewRequest(http.MethodPost, "/api/previews", strings.NewReader(`{"action":"switch","on":true}`))
		r.Host = "localhost:31415"
		change(r)
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, r)
		if rec.Code != http.StatusForbidden {
			t.Errorf("%s: %d, want 403", name, rec.Code)
		}
	}
}

func TestPuttingASessionAwayClosesItsPreviews(t *testing.T) {
	for _, action := range []string{"archive", "delete"} {
		t.Run(action, func(t *testing.T) {
			s := newArchiveTestServer(t)
			s.SetPreviews(previewManager(t))
			ctx := context.Background()
			s.previews.Switch(true)
			for port, session := range map[int]string{5173: "a1.jsonl", 3000: "b1.jsonl"} {
				if err := s.previews.Open(ctx, preview.Preview{AppPort: port, SessionID: session}); err != nil {
					t.Fatal(err)
				}
			}
			if w := postArchive(t, s, `{"action":"`+action+`","id":"a1.jsonl"}`); w.Code != http.StatusOK {
				t.Fatalf("%d %s", w.Code, w.Body)
			}
			if list := s.previews.List(); len(list) != 1 || list[0].AppPort != 3000 {
				t.Fatalf("%+v", list)
			}
		})
	}
}

func TestShowingAPreviewTellsThePagesOfItsSession(t *testing.T) {
	s := newTestServer(t)
	s.SetPreviews(previewManager(t))
	mux := http.NewServeMux()
	s.Register(mux)
	const local = "127.0.0.1:31415"
	client := s.addClient(globalSessID)
	shown := func() (found string) {
		for {
			select {
			case msg := <-client.ch:
				if strings.Contains(msg, "show-preview") {
					found = msg
				}
			default:
				return found
			}
		}
	}
	const open = `{"action":"open","appPort":5173,"sessionId":"a.jsonl","path":"/trails"`
	callPreviews(t, mux, local, open+`,"show":true}`)
	if msg := shown(); msg != "" {
		t.Fatalf("while off: %q", msg)
	}
	callPreviews(t, mux, local, `{"action":"switch","on":true}`)
	callPreviews(t, mux, local, open+"}")
	if msg := shown(); msg != "" {
		t.Fatalf("opened by the user: %q", msg)
	}
	callPreviews(t, mux, local, open+`,"show":true}`)
	if msg := shown(); !strings.Contains(msg, `"sessionId":"a.jsonl"`) || !strings.Contains(msg, `"path":"/trails"`) {
		t.Fatalf("msg = %q", msg)
	}
}
