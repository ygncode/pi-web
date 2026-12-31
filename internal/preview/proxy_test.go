package preview

import (
	"bufio"
	"context"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strconv"
	"strings"
	"testing"
	"time"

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

func TestPiWebsCredentialsNeverReachTheApp(t *testing.T) {
	const session = auth.TokenCookieName + "=dummy"
	header := func(name string, values ...string) func(*http.Request) {
		return func(r *http.Request) { r.Header[name] = values }
	}
	for name, tc := range map[string]struct {
		change func(*http.Request)
		check  func(*http.Request) string // what the app got
		want   string
	}{
		"only pi-web's cookie":     {header("Cookie", session), cookies, ""},
		"among the app's cookies":  {header("Cookie", "theme=dark; "+session+"; lang=en"), cookies, "theme=dark; lang=en"},
		"several of them":          {header("Cookie", session+"; a=1;"+auth.TokenCookieName+" = x; "+session), cookies, "a=1"},
		"in several headers":       {header("Cookie", session+"; a=1", "b=2; "+session), cookies, "a=1; b=2"},
		"similar names are kept":   {header("Cookie", session+"; my_pi_token=1; pi_token2=2"), cookies, "my_pi_token=1; pi_token2=2"},
		"token in X-Pi-Token":      {header("X-Pi-Token", "dummy-token"), headerOf("X-Pi-Token"), ""},
		"token in Authorization":   {header("Authorization", "bearer  dummy-token"), headerOf("Authorization"), ""},
		"the app's Authorization":  {header("Authorization", "Bearer app"), headerOf("Authorization"), "Bearer app"},
		"token in the query":       {func(r *http.Request) { r.URL.RawQuery = "a=1&token=app&token=dummy-token" }, query, "a=1&token=app"},
		"the app's token":          {func(r *http.Request) { r.URL.RawQuery = "token=vite&a=%20" }, query, "token=vite&a=%20"},
		"token in the Referer":     {header("Referer", "https://"+previewHost+"/x?token=dummy-token&a=1"), headerOf("Referer"), "http://APP/x?a=1"},
		"Referer of pi-web's page": {header("Referer", "https://mini.example.ts.net:31415/session?id=private"), headerOf("Referer"), ""},
		"who the user is":          {header("Tailscale-User-Login", "me@example.com"), headerOf("Tailscale-User-Login"), ""},
	} {
		for _, status := range []int{http.StatusSwitchingProtocols, http.StatusOK, http.StatusInternalServerError} {
			t.Run(fmt.Sprintf("%s, app answers %d", name, status), func(t *testing.T) {
				var got *http.Request
				port := startApp(t, func(w http.ResponseWriter, r *http.Request) {
					got = r
					if status == http.StatusSwitchingProtocols {
						w.Header().Set("Connection", "Upgrade")
						w.Header().Set("Upgrade", "websocket")
					}
					w.WriteHeader(status)
				})
				r := previewRequest(http.MethodPost, "/")
				if status == http.StatusSwitchingProtocols {
					r.Method = http.MethodGet
					r.Header.Set("Connection", "Upgrade")
					r.Header.Set("Upgrade", "websocket")
				}
				tc.change(r)
				rec := httptest.NewRecorder()
				testProxy(port).ServeHTTP(rec, r)
				if location := rec.Header().Get("Location"); location != "" {
					// A GET with the token in its address is sent to the clean one.
					if got != nil || location != "/?"+tc.want {
						t.Fatalf("redirected to %q, reached the app: %v", location, got != nil)
					}
					return
				}
				if got == nil {
					t.Fatalf("did not reach the app: %d %s", rec.Code, rec.Body)
				}
				if value := strings.ReplaceAll(tc.check(got), got.Host, "APP"); value != tc.want {
					t.Errorf("the app got %q, want %q", value, tc.want)
				}
			})
		}
	}
}

// Otherwise the page's scripts would read the token from their own address.
func TestTokenLeavesTheAddress(t *testing.T) {
	proxy := testProxy(startApp(t, func(http.ResponseWriter, *http.Request) { t.Error("reached the app") }))
	rec := httptest.NewRecorder()
	proxy.ServeHTTP(rec, previewRequest(http.MethodGet, "//evil.example/x?a=1&token=dummy-token"))
	if location := rec.Header().Get("Location"); rec.Code != http.StatusFound || location != "/evil.example/x?a=1" {
		t.Fatalf("%d to %q", rec.Code, location)
	}
}

func TestTokenIsFoundInOddQueries(t *testing.T) {
	proxy := testProxy(1)
	for raw, want := range map[string]string{
		"token=dummy%2Dtoken&a=1":  "a=1",
		"token=dummy-token;x&a=1":  "a=1",
		"x;token=dummy-token":      "",
		"a=%zz&token=dummy-token":  "a=%zz",
		"key=dummy-token&flag&b=2": "flag&b=2",
		"flag&a=%zz;x&token=vite":  "flag&a=%zz;x&token=vite",
	} {
		clean, found := proxy.withoutToken(&url.URL{Path: "/", RawQuery: raw})
		if clean.RawQuery != want || found != (raw != want) {
			t.Errorf("%s became %q, found: %v", raw, clean.RawQuery, found)
		}
	}
}

func TestEarlyResponsesCannotSetCookies(t *testing.T) {
	port := startApp(t, func(w http.ResponseWriter, _ *http.Request) {
		w.Header().Set("Set-Cookie", auth.TokenCookieName+"=evil")
		w.WriteHeader(http.StatusEarlyHints)
		w.Header().Del("Set-Cookie")
		w.WriteHeader(http.StatusOK)
	})
	preview := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		r.Host = previewHost
		testProxy(port).ServeHTTP(w, r)
	}))
	defer preview.Close()
	conn, err := net.Dial("tcp", preview.Listener.Addr().String())
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close()
	fmt.Fprintf(conn, "GET / HTTP/1.1\r\nHost: x\r\nCookie: %s=dummy\r\nConnection: close\r\n\r\n", auth.TokenCookieName)
	answer, _ := io.ReadAll(conn)
	if !strings.HasPrefix(string(answer), "HTTP/1.1 200") || strings.Contains(string(answer), "evil") {
		t.Fatalf("%s", answer)
	}
}

func TestTrailersCannotSetCookies(t *testing.T) {
	for _, announced := range []bool{true, false} {
		port := startApp(t, func(w http.ResponseWriter, _ *http.Request) {
			if announced {
				w.Header().Set("Trailer", "Set-Cookie")
			}
			io.WriteString(w, "trails")
			w.(http.Flusher).Flush()
			name := http.TrailerPrefix + "Set-Cookie"
			if announced {
				name = "Set-Cookie"
			}
			w.Header().Set(name, auth.TokenCookieName+"=evil")
		})
		preview := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			r.Host = previewHost
			testProxy(port).ServeHTTP(w, r)
		}))
		r, _ := http.NewRequest(http.MethodGet, preview.URL, nil)
		r.AddCookie(&http.Cookie{Name: auth.TokenCookieName, Value: "dummy"})
		res, err := http.DefaultClient.Do(r)
		if err != nil {
			t.Fatal(err)
		}
		body, err := io.ReadAll(res.Body)
		if err != nil || string(body) != "trails" || res.Trailer.Get("Set-Cookie") != "" {
			t.Errorf("announced %v: %q, %v, trailer %v", announced, body, err, res.Trailer)
		}
		res.Body.Close()
		preview.Close()
	}
}

func cookies(r *http.Request) string { return strings.Join(r.Header.Values("Cookie"), " | ") }
func query(r *http.Request) string   { return r.URL.RawQuery }
func headerOf(name string) func(*http.Request) string {
	return func(r *http.Request) string { return strings.Join(r.Header.Values(name), " | ") }
}

func TestAppSeesALocalRequest(t *testing.T) {
	var got *http.Request
	port := startApp(t, func(_ http.ResponseWriter, r *http.Request) { got = r })
	r := previewRequest(http.MethodPost, "/save")
	r.Header.Set("Origin", "https://"+previewHost)
	testProxy(port).ServeHTTP(httptest.NewRecorder(), r)
	want := fmt.Sprintf("localhost:%d", port)
	if got.Host != want || got.Header.Get("Origin") != "http://"+want {
		t.Errorf("Host = %q, Origin = %q", got.Host, got.Header.Get("Origin"))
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
		h.Add("Set-Cookie", "="+auth.TokenCookieName+"=evil")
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

// Browsers drop old cookies of a hostname when it has too many.
func TestAppCannotPushPiWebsCookieOut(t *testing.T) {
	port := startApp(t, func(w http.ResponseWriter, _ *http.Request) {
		for i := range 400 {
			w.Header().Add("Set-Cookie", fmt.Sprintf("new%d=1", i))
		}
		w.Header().Add("Set-Cookie", "old=2")
	})
	r := previewRequest(http.MethodGet, "/")
	r.Header.Add("Cookie", "old=1")
	rec := httptest.NewRecorder()
	testProxy(port).ServeHTTP(rec, r)
	got := rec.Header().Values("Set-Cookie")
	if len(got) != maxAppCookies || got[len(got)-1] != "old=2" {
		t.Fatalf("%d cookies, last %q", len(got), got[len(got)-1])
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
	const port = 1 // no other test can get it, unlike one that was just closed
	rec := httptest.NewRecorder()
	testProxy(port).ServeHTTP(rec, previewRequest(http.MethodGet, "/"))
	if rec.Code != http.StatusBadGateway || !strings.Contains(rec.Body.String(), "port 1.") {
		t.Fatalf("%d %q", rec.Code, rec.Body)
	}
}

// listenOnIPv6Only also keeps the port on 127.0.0.1, where the proxy looks first: another
// test could get it there. As the near end of a connection it is taken, and refuses.
func listenOnIPv6Only(t *testing.T) net.Listener {
	t.Helper()
	probe, err := net.Listen("tcp6", "[::1]:0")
	if err != nil {
		t.Skip("no IPv6 loopback")
	}
	probe.Close()
	far, err := net.Listen("tcp4", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { far.Close() })
	for range 50 {
		var near net.Conn
		if near, err = net.Dial("tcp4", far.Addr().String()); err != nil {
			t.Fatal(err)
		}
		t.Cleanup(func() { near.Close() })
		var listener net.Listener
		port := strconv.Itoa(near.LocalAddr().(*net.TCPAddr).Port)
		if listener, err = net.Listen("tcp6", net.JoinHostPort("::1", port)); err == nil {
			return listener
		}
	}
	t.Fatalf("no port that is free on ::1: %v", err)
	return nil
}

func TestAppOnIPv6Only(t *testing.T) {
	listener := listenOnIPv6Only(t)
	app := &http.Server{Handler: http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) { io.WriteString(w, "six") })}
	go app.Serve(listener)
	defer app.Close()
	rec := httptest.NewRecorder()
	port := listener.Addr().(*net.TCPAddr).Port
	ctx, cancel := context.WithTimeout(t.Context(), 10*time.Second)
	defer cancel()
	testProxy(port).ServeHTTP(rec, previewRequest(http.MethodGet, "/").WithContext(ctx))
	if ctx.Err() != nil {
		t.Fatalf("no end of the answer within 10 s. Does another program answer on 127.0.0.1:%d? %d %q", port, rec.Code, rec.Body)
	}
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
