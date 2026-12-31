package server

import (
	"bytes"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"pi-web/internal/files"
)

// shownFilesMux is a pi-web with a session, and a folder outside the session's.
func shownFilesMux(t *testing.T, contents map[string]string) (*Server, http.Handler, string) {
	t.Helper()
	s, srv := startPiWeb(t, hubToken, nil)
	writeSessionFile(t, s.sessionsDir, "project", "s.jsonl")
	folder := t.TempDir()
	for name, content := range contents {
		full := filepath.Join(folder, filepath.FromSlash(name))
		if err := os.MkdirAll(filepath.Dir(full), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(full, []byte(content), 0o600); err != nil {
			t.Fatal(err)
		}
	}
	return s, srv.Config.Handler, folder
}

func TestShownFileNeverRunsInOurOrigin(t *testing.T) {
	_, mux, folder := shownFilesMux(t, map[string]string{
		"a.png": "<script>1</script>", "a.svg": "<svg/>", "a.html": "<script>1</script>", "a.md": "# a", "a.js": "1", ".env.md": "SECRET",
	})
	for name, want := range map[string]struct {
		status    int
		mediaType string
	}{
		"a.png":    {200, "image/png"},
		"a.svg":    {200, "text/plain; charset=utf-8"},
		"a.html":   {200, "text/plain; charset=utf-8"},
		"a.md":     {200, "text/plain; charset=utf-8"},
		"a.js":     {415, "application/json"},
		"gone.png": {404, "application/json"},
		".env.md":  {403, "application/json"},
	} {
		w := get(mux, "/api/shown-file?id=s.jsonl&path="+url.QueryEscape(filepath.Join(folder, name)), map[string]string{"Authorization": "Bearer " + hubToken})
		if w.Code != want.status || w.Header().Get("Content-Type") != want.mediaType || w.Header().Get("X-Content-Type-Options") != "nosniff" {
			t.Errorf("%s: %d %v", name, w.Code, w.Header())
		}
		if want.status == 200 && !strings.HasPrefix(w.Header().Get("Content-Security-Policy"), "sandbox; default-src 'none'") {
			t.Errorf("%s: %q", name, w.Header().Get("Content-Security-Policy"))
		}
	}
	for _, path := range []string{"/api/shown-file", "/api/shown-files", "/api/page-file"} {
		if w := get(mux, path+"?id=s.jsonl&path=a.png", nil); w.Code != http.StatusUnauthorized {
			t.Errorf("%s without a sign-in: %d", path, w.Code)
		}
	}
}

func TestLimitRange(t *testing.T) {
	const size = 100 << 20
	for asked, want := range map[string]string{
		"":                       "",
		"bytes=0-":               "bytes=0-8388607",
		"bytes=0-1":              "bytes=0-1",
		"bytes=8388608-":         "bytes=8388608-16777215",
		"bytes=5-999999999":      "bytes=5-8388612",
		"bytes=-500":             "bytes=-500",
		"bytes=-999999999":       "bytes=-8388608",
		"bytes=0-1,5-6":          "",
		"bytes=-":                "",
		"items=0-1":              "",
		"bytes=999999999999999-": "bytes=999999999999999-",
	} {
		if got := limitRange(asked, size); got != want {
			t.Errorf("%q: %q, want %q", asked, got, want)
		}
	}
}

func TestShownFilesOfAnotherMachine(t *testing.T) {
	remote, remoteSrv := startPiWeb(t, remoteToken, nil)
	writeSessionFile(t, remote.sessionsDir, "project", "s.jsonl")
	folder := t.TempDir()
	film, page := filepath.Join(folder, "a.mp4"), filepath.Join(folder, "a.html")
	for name, content := range map[string]string{film: "0123456789", page: `<script src="/app.js"></script>`, filepath.Join(folder, "app.js"): "run()"} {
		if err := os.WriteFile(name, []byte(content), 0o600); err != nil {
			t.Fatal(err)
		}
	}
	_, hub := startHub(t, remoteSrv.URL)

	res, body := do(t, browserRequest(t, t.Context(), http.MethodGet, hub.URL+"/m/pirc/api/shown-files?id=s.jsonl&path=gone.png&path="+url.QueryEscape(film), nil))
	var infos struct{ Files []files.ShownInfo }
	if err := json.Unmarshal([]byte(body), &infos); err != nil || res.StatusCode != 200 || len(infos.Files) != 2 || infos.Files[0].State != "missing" || infos.Files[1].Kind != "video" {
		t.Fatalf("%d %s", res.StatusCode, body)
	}

	req := browserRequest(t, t.Context(), http.MethodGet, hub.URL+"/m/pirc/api/shown-file?id=s.jsonl&path="+url.QueryEscape(film), nil)
	req.Header.Set("Range", "bytes=2-4")
	res, body = do(t, req)
	if res.StatusCode != http.StatusPartialContent || body != "234" || res.Header.Get("Content-Range") != "bytes 2-4/10" || res.Header.Get("Content-Type") != "video/mp4" {
		t.Fatalf("%d %q %v", res.StatusCode, body, res.Header)
	}

	address := openPage(t, hub, "pirc", page)
	res, body = getPage(t, hub, address)
	if body != `<script src="./app.js"></script>` || res.Header.Get("Content-Type") != "text/html; charset=utf-8" {
		t.Fatalf("%d %q %v", res.StatusCode, body, res.Header)
	}
	if _, body = getPage(t, hub, strings.TrimSuffix(address, "a.html")+"app.js"); body != "run()" {
		t.Fatalf("script: %q", body)
	}
}

func askForPage(t *testing.T, srv *httptest.Server, machine, session, path string) (*http.Response, string) {
	t.Helper()
	body, err := json.Marshal(map[string]string{"machine": machine, "id": session, "path": path})
	if err != nil {
		t.Fatal(err)
	}
	return do(t, browserRequest(t, t.Context(), http.MethodPost, srv.URL+"/api/page-preview", bytes.NewReader(body)))
}

func openPage(t *testing.T, srv *httptest.Server, machine, path string) string {
	t.Helper()
	res, answer := askForPage(t, srv, machine, "s.jsonl", path)
	var opened struct{ URL string }
	if err := json.Unmarshal([]byte(answer), &opened); err != nil || res.StatusCode != http.StatusOK || !strings.HasPrefix(opened.URL, "/page/") {
		t.Fatalf("%d %s", res.StatusCode, answer)
	}
	return opened.URL
}

// getPage asks as the page itself does: from another origin and without a cookie.
func getPage(t *testing.T, srv *httptest.Server, address string) (*http.Response, string) {
	t.Helper()
	req, err := http.NewRequestWithContext(t.Context(), http.MethodGet, srv.URL+address, nil)
	if err != nil {
		t.Fatal(err)
	}
	req.Header.Set("Origin", "null")
	req.Header.Set("Sec-Fetch-Site", "cross-site")
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	body, err := io.ReadAll(res.Body)
	if err != nil {
		t.Fatal(err)
	}
	return res, string(body)
}

func TestPagePreview(t *testing.T) {
	s, srv := startPiWeb(t, hubToken, nil)
	writeSessionFile(t, s.sessionsDir, "project", "s.jsonl")
	folder := t.TempDir()
	write := func(name, content string) {
		full := filepath.Join(folder, filepath.FromSlash(name))
		if err := os.MkdirAll(filepath.Dir(full), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(full, []byte(content), 0o600); err != nil {
			t.Fatal(err)
		}
	}
	write("site/my report.html", `<link href="/css/a.css"><script src="//cdn.example/x.js"></script><a href="/">`)
	write("site/css/a.css", "body{}")
	write("site/sub/b.html", `<img src="/c.png">`)
	write("site/.env", "SECRET")
	write("outside.json", "SECRET")

	address := openPage(t, srv, "", filepath.Join(folder, "site", "my report.html"))
	base := address[:strings.LastIndex(address, "/")+1]
	res, body := getPage(t, srv, address)
	if want := `<link href="./css/a.css"><script src="//cdn.example/x.js"></script><a href="./">`; body != want {
		t.Fatalf("%d %q", res.StatusCode, body)
	}
	policy := res.Header.Get("Content-Security-Policy")
	if !strings.HasPrefix(policy, "frame-ancestors 'self'; sandbox allow-scripts ") || strings.Contains(policy, "allow-same-origin") || strings.Contains(policy, "allow-top-navigation") {
		t.Fatalf("policy = %q", policy)
	}
	for name, want := range map[string]struct {
		status          int
		mediaType, body string
	}{
		"css/a.css":                    {200, "text/css; charset=utf-8", "body{}"},
		"sub/b.html":                   {200, "text/html; charset=utf-8", `<img src="./../c.png">`},
		".env":                         {403, "text/plain; charset=utf-8", ""},
		"%2e%2e%2foutside.json":        {404, "text/plain; charset=utf-8", ""},
		"css%2f..%2f..%2foutside.json": {404, "text/plain; charset=utf-8", ""},
	} {
		res, body := getPage(t, srv, base+name)
		if res.StatusCode != want.status || strings.Contains(body, "SECRET") || want.body != "" && body != want.body {
			t.Errorf("%s: %d %q %v", name, res.StatusCode, body, res.Header)
		}
		if want.status == 200 && (res.Header.Get("Content-Type") != want.mediaType || res.Header.Get("Access-Control-Allow-Origin") != "null") {
			t.Errorf("%s: %v", name, res.Header)
		}
	}
	// Without the Artifacts tab, which renews it, the preview ends soon.
	key := strings.Split(address, "/")[2]
	renew := func() int {
		res, _ := do(t, browserRequest(t, t.Context(), http.MethodPost, srv.URL+"/api/page-preview", strings.NewReader(`{"renew":"`+address+`"}`)))
		return res.StatusCode
	}
	now := time.Now()
	if renew() != http.StatusOK || !s.pagePreviews.renew(key, now.Add(14*time.Minute)) || !s.pagePreviews.renew(key, now.Add(28*time.Minute)) {
		t.Error("an open preview ended")
	}
	if _, open := s.pagePreviews.find(key, now.Add(44*time.Minute)); open {
		t.Error("a preview nobody renewed is still open")
	}
	s.pagePreviews.list[0].ends = now
	if res, _ := getPage(t, srv, address); renew() != http.StatusNotFound || res.StatusCode != http.StatusNotFound {
		t.Errorf("an ended preview came back: %d", res.StatusCode)
	}
	for _, unknown := range []string{"/page/", "/page/x/a.html", base} {
		if res, _ := getPage(t, srv, unknown); res.StatusCode != http.StatusNotFound {
			t.Errorf("%s: %d", unknown, res.StatusCode)
		}
	}
	page := filepath.Join(folder, "site", "my report.html")
	for _, asked := range [][2]string{{"s.jsonl", filepath.Join(folder, "gone.html")}, {"s.jsonl", filepath.Join(folder, "outside.json")}, {"none.jsonl", page}} {
		if res, _ := askForPage(t, srv, "", asked[0], asked[1]); res.StatusCode != http.StatusNotFound {
			t.Errorf("%v: %d", asked, res.StatusCode)
		}
	}
}
