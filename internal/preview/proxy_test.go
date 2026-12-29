package preview

import (
	"bufio"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strconv"
	"strings"
	"testing"

	"pi-web/internal/auth"
)

const previewHost = "mini.example.ts.net:31420"

func startApp(t *testing.T, handler http.HandlerFunc) int {
	t.Helper()
	app := httptest.NewServer(handler)
	t.Cleanup(app.Close)
	u, _ := url.Parse(app.URL)
	port, _ := strconv.Atoi(u.Port())
	return port
}

func testProxy(appPort int) *proxy {
	return newProxy(appPort, []string{previewHost}, []string{"https://mini.example.ts.net:31415"}, func(r *http.Request) bool {
		cookie, err := r.Cookie(auth.TokenCookieName)
		return err == nil && cookie.Value == "dummy"
	}, func(value string) bool { return value == "dummy-token" })
}

func previewRequest(method, path string) *http.Request {
	r := httptest.NewRequest(method, path, nil)
	r.Host = previewHost
	r.Header.Set("Cookie", auth.TokenCookieName+"=dummy")
	return r
}

func TestAppNeverSeesPiWebsCredentials(t *testing.T) {
	var got *http.Request
	port := startApp(t, func(_ http.ResponseWriter, r *http.Request) { got = r })
	r := previewRequest(http.MethodPost, "/save?token=the-apps-own")
	r.Header["Cookie"] = []string{"theme=dark; " + auth.TokenCookieName + "=dummy", auth.TokenCookieName + "=dummy; lang=en"}
	r.Header.Set("X-Pi-Token", "dummy")
	r.Header.Set("Authorization", "Bearer the-apps-own")
	r.Header.Set("Tailscale-User-Login", "me@example.com")
	r.Header.Set("Origin", "https://"+previewHost)
	r.Header.Set("Referer", "https://"+previewHost+"/form")
	rec := httptest.NewRecorder()
	testProxy(port).ServeHTTP(rec, r)
	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d: %s", rec.Code, rec.Body)
	}
	if cookies := got.Header.Get("Cookie"); cookies != "theme=dark; lang=en" {
		t.Errorf("Cookie = %q", cookies)
	}
	if strings.Contains(fmt.Sprint(got.Header), "dummy") || got.Header.Get("Tailscale-User-Login") != "" {
		t.Errorf("headers = %v", got.Header)
	}
	local := fmt.Sprintf("localhost:%d", port)
	if got.Host != local || got.Header.Get("Origin") != "http://"+local || got.Header.Get("Referer") != "http://"+local+"/form" {
		t.Errorf("host = %q, headers = %v", got.Host, got.Header)
	}
	if got.Header.Get("Authorization") != "Bearer the-apps-own" || got.URL.RawQuery != "token=the-apps-own" {
		t.Error("the app's own sign-in was changed")
	}
}

func TestPiWebsTokenIsRemovedWhereverItIs(t *testing.T) {
	var got *http.Request
	port := startApp(t, func(_ http.ResponseWriter, r *http.Request) { got = r })
	r := previewRequest(http.MethodGet, "/?a=1&token=app&token=dummy-token")
	r.Header.Set("Authorization", "bearer  dummy-token")
	testProxy(port).ServeHTTP(httptest.NewRecorder(), r)
	if got.URL.RawQuery != "a=1" || got.Header.Get("Authorization") != "" {
		t.Fatalf("query = %q, Authorization = %q", got.URL.RawQuery, got.Header.Get("Authorization"))
	}
}

func TestWhoMayOpenAPreview(t *testing.T) {
	for name, tc := range map[string]struct {
		change func(*http.Request)
		want   int
	}{
		"signed in":                 {func(*http.Request) {}, 200},
		"signed out":                {func(r *http.Request) { r.Header.Del("Cookie") }, 401},
		"DNS rebinding":             {func(r *http.Request) { r.Host = "evil.example:31420" }, 403},
		"another port of the host":  {func(r *http.Request) { r.Host = "mini.example.ts.net:31421" }, 403},
		"own page":                  {func(r *http.Request) { r.Header.Set("Origin", "https://"+previewHost) }, 200},
		"another preview":           {func(r *http.Request) { r.Header.Set("Origin", "https://mini.example.ts.net:31421") }, 403},
		"another website":           {func(r *http.Request) { r.Header.Set("Origin", "https://evil.example") }, 403},
		"sandboxed page":            {func(r *http.Request) { r.Header.Set("Origin", "null") }, 403},
		"script of another preview": {func(r *http.Request) { r.Header.Set("Sec-Fetch-Site", "same-site") }, 403},
		"link from pi-web": {func(r *http.Request) {
			r.Header.Set("Sec-Fetch-Site", "same-site")
			r.Header.Set("Sec-Fetch-Mode", "navigate")
		}, 200},
		"form of another website": {func(r *http.Request) {
			r.Method = "POST"
			r.Header.Set("Sec-Fetch-Site", "cross-site")
			r.Header.Set("Sec-Fetch-Mode", "navigate")
		}, 403},
		"WebSocket of another origin": {func(r *http.Request) {
			r.Header.Set("Upgrade", "websocket")
			r.Header.Set("Connection", "Upgrade")
			r.Header.Set("Origin", "https://evil.example")
		}, 403},
	} {
		t.Run(name, func(t *testing.T) {
			reached := false
			proxy := testProxy(startApp(t, func(http.ResponseWriter, *http.Request) { reached = true }))
			r := previewRequest(http.MethodGet, "/")
			tc.change(r)
			rec := httptest.NewRecorder()
			proxy.ServeHTTP(rec, r)
			if rec.Code != tc.want || reached != (tc.want == 200) {
				t.Fatalf("status = %d, want %d; reached the app: %v", rec.Code, tc.want, reached)
			}
		})
	}
}

func TestAppCannotChangePiWeb(t *testing.T) {
	port := startApp(t, func(w http.ResponseWriter, _ *http.Request) {
		h := w.Header()
		h.Add("Set-Cookie", auth.TokenCookieName+"=evil; Path=/")
		h.Add("Set-Cookie", " "+auth.TokenCookieName+" =; Max-Age=0")
		h.Add("Set-Cookie", auth.TokenCookieName)
		h.Add("Set-Cookie", "own=1; Domain=example.ts.net; Path=/; HttpOnly")
		h.Set("Clear-Site-Data", `"cookies"`)
		h.Set("Strict-Transport-Security", "max-age=1")
		h.Set("X-Frame-Options", "DENY")
		h.Add("Content-Security-Policy", "default-src 'self'; frame-ancestors 'none'")
		h.Add("Content-Security-Policy", "Frame-Ancestors *")
	})
	rec := httptest.NewRecorder()
	testProxy(port).ServeHTTP(rec, previewRequest(http.MethodGet, "/"))
	h := rec.Header()
	if got := h.Values("Set-Cookie"); len(got) != 1 || got[0] != "own=1; Path=/; HttpOnly" {
		t.Errorf("Set-Cookie = %q", got)
	}
	for _, name := range []string{"Clear-Site-Data", "Strict-Transport-Security", "X-Frame-Options"} {
		if h.Get(name) != "" {
			t.Errorf("%s = %q", name, h.Get(name))
		}
	}
	want := []string{"default-src 'self'", "frame-ancestors 'self' https://mini.example.ts.net:31415"}
	if got := h.Values("Content-Security-Policy"); fmt.Sprint(got) != fmt.Sprint(want) {
		t.Errorf("Content-Security-Policy = %q", got)
	}
}

func TestRedirectsStayInThePreview(t *testing.T) {
	for location, want := range map[string]string{
		"/trails":                             "/trails",
		"http://localhost:PORT/a?b=c#d":       "/a?b=c#d",
		"http://127.0.0.1:PORT":               "/",
		"http://localhost:PORT//evil.example": "/evil.example",
		"https://login.example/start":         "https://login.example/start",
		"http://localhost:1/other-app":        "http://localhost:1/other-app",
	} {
		var port int
		port = startApp(t, func(w http.ResponseWriter, _ *http.Request) {
			w.Header().Set("Location", strings.ReplaceAll(location, "PORT", strconv.Itoa(port)))
			w.WriteHeader(http.StatusFound)
		})
		rec := httptest.NewRecorder()
		testProxy(port).ServeHTTP(rec, previewRequest(http.MethodGet, "/"))
		if got := rec.Header().Get("Location"); got != want {
			t.Errorf("%s became %q, want %q", location, got, want)
		}
	}
}

func TestStoppedAppIsNamed(t *testing.T) {
	listener, _ := net.Listen("tcp", "127.0.0.1:0")
	port := listener.Addr().(*net.TCPAddr).Port
	listener.Close()
	rec := httptest.NewRecorder()
	testProxy(port).ServeHTTP(rec, previewRequest(http.MethodGet, "/"))
	if rec.Code != http.StatusBadGateway || !strings.Contains(rec.Body.String(), strconv.Itoa(port)) {
		t.Fatalf("%d %q", rec.Code, rec.Body)
	}
}

func TestAppOnIPv6Only(t *testing.T) {
	listener, err := net.Listen("tcp6", "[::1]:0")
	if err != nil {
		t.Skip("no IPv6 loopback")
	}
	app := &http.Server{Handler: http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) { io.WriteString(w, "six") })}
	go app.Serve(listener)
	defer app.Close()
	rec := httptest.NewRecorder()
	testProxy(listener.Addr().(*net.TCPAddr).Port).ServeHTTP(rec, previewRequest(http.MethodGet, "/"))
	if rec.Body.String() != "six" {
		t.Fatalf("%d %q", rec.Code, rec.Body)
	}
}

// echoUpgrade answers like a WebSocket server, then echoes lines.
func echoUpgrade(w http.ResponseWriter, _ *http.Request) {
	conn, rw, err := http.NewResponseController(w).Hijack()
	if err != nil {
		return
	}
	defer conn.Close()
	io.WriteString(conn, "HTTP/1.1 101 Switching Protocols\r\nConnection: Upgrade\r\nUpgrade: websocket\r\n\r\n")
	io.Copy(conn, rw)
}

func openSocket(t *testing.T, address string) (net.Conn, *bufio.Reader) {
	t.Helper()
	conn, err := net.Dial("tcp", address)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { conn.Close() })
	fmt.Fprintf(conn, "GET / HTTP/1.1\r\nHost: %s\r\nOrigin: http://%s\r\nConnection: Upgrade\r\nUpgrade: websocket\r\n\r\n", address, address)
	reader := bufio.NewReader(conn)
	res, err := http.ReadResponse(reader, nil)
	if err != nil || res.StatusCode != http.StatusSwitchingProtocols {
		t.Fatalf("upgrade: %v %v", res, err)
	}
	io.WriteString(conn, "hello\n")
	if line, err := reader.ReadString('\n'); line != "hello\n" {
		t.Fatalf("echo = %q, %v", line, err)
	}
	return conn, reader
}
