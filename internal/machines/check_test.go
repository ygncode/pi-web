package machines

import (
	"context"
	"io"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"
)

// closeWithConnections is for handlers that wait for the end of their connection: Close
// alone would wait for that too, without a limit.
func closeWithConnections(server *httptest.Server) {
	server.CloseClientConnections()
	server.Close()
}

func fakeRemote(t *testing.T, handler http.HandlerFunc) string {
	t.Helper()
	remote := httptest.NewServer(handler)
	t.Cleanup(func() { closeWithConnections(remote) })
	return remote.URL
}

func answer(status int, body string) http.HandlerFunc {
	return func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(status)
		_, _ = io.WriteString(w, body)
	}
}

func TestCheckStatuses(t *testing.T) {
	for name, tc := range map[string]struct {
		handler http.HandlerFunc
		want    CheckResult
	}{
		"ready":        {answer(200, `{"apiVersion":1,"version":"1.2","hostname":"pirc","piReady":true}`), CheckResult{StatusReady, "1.2", "pirc"}},
		"pi not ready": {answer(200, `{"apiVersion":1,"version":"1.2","hostname":"pirc"}`), CheckResult{StatusPiNotReady, "1.2", "pirc"}},
		"other api":    {answer(200, `{"apiVersion":2,"version":"9","hostname":"pirc","piReady":true}`), CheckResult{StatusOutdated, "9", "pirc"}},
		"not json":     {answer(200, `<html>`), CheckResult{Status: StatusOutdated}},
		"no endpoint":  {answer(404, ""), CheckResult{Status: StatusOutdated}},
		"wrong token":  {answer(401, ""), CheckResult{Status: StatusUnauthorized}},
		"unknown host": {answer(403, ""), CheckResult{Status: StatusUnauthorized}},
		"bad gateway":  {answer(502, ""), CheckResult{Status: StatusOffline}},
	} {
		t.Run(name, func(t *testing.T) {
			if got := Check(context.Background(), fakeRemote(t, tc.handler), "x"); got != tc.want {
				t.Fatalf("Check = %+v, want %+v", got, tc.want)
			}
		})
	}
}

func TestCheckOfflineWhenNothingListens(t *testing.T) {
	// Not the port of a closed server: another test could get it.
	if got := Check(context.Background(), "http://127.0.0.1:1", "x"); got.Status != StatusOffline {
		t.Fatalf("status = %q", got.Status)
	}
}

func TestCheckSendsTokenOnlyAsBearerHeader(t *testing.T) {
	url := fakeRemote(t, func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("Authorization") != "Bearer secret" || r.URL.String() != "/api/machine-info" {
			w.WriteHeader(http.StatusUnauthorized)
			return
		}
		answer(200, `{"apiVersion":1,"piReady":true}`)(w, r)
	})
	if got := Check(context.Background(), url, "secret"); got.Status != StatusReady {
		t.Fatalf("status = %q", got.Status)
	}
}

func TestCheckDoesNotFollowRedirects(t *testing.T) {
	other := fakeRemote(t, func(http.ResponseWriter, *http.Request) { t.Error("redirect was followed") })
	url := fakeRemote(t, func(w http.ResponseWriter, r *http.Request) {
		http.Redirect(w, r, other, http.StatusFound)
	})
	if got := Check(context.Background(), url, "x"); got.Status != StatusOutdated {
		t.Fatalf("status = %q", got.Status)
	}
}

func TestCheckAllRunsInParallelAndKeepsOrder(t *testing.T) {
	hang := func(_ http.ResponseWriter, r *http.Request) { <-r.Context().Done() }
	ready := fakeRemote(t, answer(200, `{"apiVersion":1,"piReady":true}`))
	list := []Machine{
		{URL: fakeRemote(t, hang)}, {URL: ready}, {URL: fakeRemote(t, hang)}, {URL: fakeRemote(t, answer(401, ""))},
	}
	start := time.Now()
	results := CheckAll(context.Background(), list)
	if elapsed := time.Since(start); elapsed >= 2*CheckTimeout {
		t.Fatalf("took %s; hanging machines were checked one after another", elapsed)
	}
	for i, want := range []Status{StatusOffline, StatusReady, StatusOffline, StatusUnauthorized} {
		if results[i].Status != want {
			t.Errorf("result %d = %q, want %q", i, results[i].Status, want)
		}
	}
}
