package server

import (
	"context"
	"crypto/tls"
	"encoding/json"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"net/http/httputil"
	"net/url"
	"os"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"testing"
	"time"

	"github.com/coder/websocket"

	"pi-web/internal/terminal"
)

const terminalSession = "2026-01-01T00-00-00.000Z_terminal.jsonl"

// startTerminalServer runs a pi-web with one session, whose folder it returns.
func startTerminalServer(t *testing.T, token string, on bool) (*Server, *httptest.Server, string) {
	t.Helper()
	t.Setenv("PI_WEB_TOKEN", "must-not-reach-the-shell")
	s, srv := startPiWeb(t, token, nil)
	cwd, err := filepath.EvalSymlinks(t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	// Ends the shells before their folder is removed, which Windows needs.
	t.Cleanup(s.terminals.Close)
	header, _ := json.Marshal(map[string]any{"type": "session", "version": 3, "id": "terminal", "timestamp": "2026-01-01T00:00:00Z", "cwd": cwd})
	dir := filepath.Join(s.sessionsDir, "--project--")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(dir, terminalSession), append(header, '\n'), 0o644); err != nil {
		t.Fatal(err)
	}
	turnTerminal(t, s, strconv.FormatBool(on))
	return s, srv, cwd
}

func turnTerminal(t *testing.T, s *Server, value string) {
	t.Helper()
	w := httptest.NewRecorder()
	body := `{"settings":{"` + settingTerminalEnabled + `":"` + value + `"}}`
	s.handleSaveSettings(w, httptest.NewRequest(http.MethodPost, "/api/settings", strings.NewReader(body)))
	if w.Code != http.StatusOK {
		t.Fatal(w.Code, w.Body)
	}
}

type terminalRequest struct {
	method, path, body  string
	origin, host, token string
}

func (r terminalRequest) do(t *testing.T, srv *httptest.Server) (int, string) {
	t.Helper()
	req, err := http.NewRequest(r.method, srv.URL+r.path, strings.NewReader(r.body))
	if err != nil {
		t.Fatal(err)
	}
	if r.origin != "" {
		req.Header.Set("Origin", r.origin)
	}
	if r.token != "" {
		req.Header.Set("Cookie", signInCookie(t, srv, r.token))
	}
	if r.host != "" {
		req.Host = r.host
	}
	res, err := srv.Client().Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	body, _ := io.ReadAll(res.Body)
	return res.StatusCode, string(body)
}

// signInCookie is what a browser holds after signing in with token.
func signInCookie(t *testing.T, srv *httptest.Server, token string) string {
	t.Helper()
	res, err := srv.Client().Transport.RoundTrip(httptest.NewRequest(http.MethodGet, srv.URL+"/?token="+token, nil))
	if err != nil {
		t.Fatal(err)
	}
	res.Body.Close()
	for _, cookie := range res.Cookies() {
		return cookie.Name + "=" + cookie.Value
	}
	t.Fatalf("no cookie after signing in: %d", res.StatusCode)
	return ""
}

func startShell(t *testing.T, srv *httptest.Server) terminal.Info {
	t.Helper()
	status, body := terminalRequest{method: "POST", path: "/api/terminals", origin: srv.URL,
		body: `{"sessionId":"` + terminalSession + `","cols":80,"rows":24}`}.do(t, srv)
	var info terminal.Info
	if status != http.StatusCreated || json.Unmarshal([]byte(body), &info) != nil {
		t.Fatalf("%d %s", status, body)
	}
	return info
}

func dialTerminal(t *testing.T, srv *httptest.Server, id, origin, host, token string) (*websocket.Conn, int, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	header := http.Header{}
	if origin != "" {
		header.Set("Origin", origin)
	}
	if token != "" {
		header.Set("Cookie", signInCookie(t, srv, token))
	}
	conn, res, err := websocket.Dial(ctx, srv.URL+"/api/terminals/socket?cols=80&rows=24&id="+id,
		&websocket.DialOptions{HTTPHeader: header, Host: host})
	status := 0
	if res != nil {
		status = res.StatusCode
	}
	return conn, status, err
}

// readUntil returns the output up to and including want.
func readUntil(t *testing.T, conn *websocket.Conn, want string) string {
	t.Helper()
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	var output strings.Builder
	for !strings.Contains(output.String(), want) {
		kind, data, err := conn.Read(ctx)
		if err != nil {
			t.Fatalf("%v while waiting for %q in %q", err, want, output.String())
		}
		if kind == websocket.MessageBinary {
			output.Write(data)
			// PowerShell asks for the cursor position and waits for the answer.
			if strings.Contains(string(data), "\x1b[6n") {
				_ = conn.Write(ctx, websocket.MessageBinary, []byte("\x1b[1;1R"))
			}
		} else {
			output.Write(data)
		}
	}
	return output.String()
}

func typeLine(t *testing.T, conn *websocket.Conn, line string) {
	t.Helper()
	if err := conn.Write(context.Background(), websocket.MessageBinary, []byte(line+"\r")); err != nil {
		t.Fatal(err)
	}
}

func terminalStatus(t *testing.T, srv *httptest.Server) int {
	t.Helper()
	status, _ := terminalRequest{method: "GET", path: "/api/terminals"}.do(t, srv)
	return status
}

func TestTerminalIsOnUnlessSomebodyTurnedItOff(t *testing.T) {
	s, srv, _ := startTerminalServer(t, "", true)
	if _, err := s.db.Exec("DELETE FROM settings"); err != nil {
		t.Fatal(err)
	}
	if status := terminalStatus(t, srv); status != http.StatusOK || len(s.terminals.List("")) != 0 {
		t.Fatalf("a new install: %d, %d shells", status, len(s.terminals.List("")))
	}
	// Saving something else must not store the default for the terminal.
	body := `{"settings":{"pi-web-theme":"nord"}}`
	s.handleSaveSettings(httptest.NewRecorder(), httptest.NewRequest(http.MethodPost, "/api/settings", strings.NewReader(body)))
	var stored int
	if err := s.db.QueryRow("SELECT COUNT(*) FROM settings WHERE key = ?", settingTerminalEnabled).Scan(&stored); err != nil || stored != 0 {
		t.Fatalf("stored without being asked: %d %v", stored, err)
	}
	turnTerminal(t, s, "false")
	if status := terminalStatus(t, srv); status != http.StatusForbidden {
		t.Fatalf("turned off: %d", status)
	}
}

// The default is on, so an error must not be taken for "nothing stored".
func TestTerminalStaysOffWhenTheSettingCannotBeRead(t *testing.T) {
	s, srv, _ := startTerminalServer(t, "", false)
	if _, err := s.db.Exec("ALTER TABLE settings RENAME TO unreadable"); err != nil {
		t.Fatal(err)
	}
	if status := terminalStatus(t, srv); status != http.StatusForbidden {
		t.Fatal(status)
	}
}

func TestTerminalRefusesWhileItIsOff(t *testing.T) {
	_, srv, _ := startTerminalServer(t, "", false)
	for _, r := range []terminalRequest{
		{method: "GET", path: "/api/terminals"},
		{method: "POST", path: "/api/terminals", body: `{"sessionId":"` + terminalSession + `"}`},
		{method: "DELETE", path: "/api/terminals?id=x"},
		{method: "GET", path: "/api/terminals/socket?id=x"},
	} {
		r.origin = srv.URL
		if status, body := r.do(t, srv); status != http.StatusForbidden || !strings.Contains(body, `"off"`) {
			t.Errorf("%s %s: %d %s", r.method, r.path, status, body)
		}
	}
}

func TestTerminalRefusesOtherWebsites(t *testing.T) {
	for name, token := range map[string]string{"without a token": "", "with a token": "secret"} {
		t.Run(name, func(t *testing.T) {
			s, srv, cwd := startTerminalServer(t, token, true)
			s.auth.AllowOtherDevices() // --insecure
			info, err := s.terminals.Start(t.Context(), "", cwd, 80, 24)
			if err != nil {
				t.Fatal(err)
			}
			port := srv.URL[strings.LastIndex(srv.URL, ":"):]
			for name, from := range map[string]struct{ origin, host string }{
				"another website": {"https://evil.example", ""},
				"another port":    {"http://127.0.0.1:1", ""},
				"another scheme":  {strings.Replace(srv.URL, "http:", "https:", 1), ""},
				"sandboxed frame": {"null", ""},
				"no origin":       {"", ""},
				"DNS rebinding":   {"http://evil.example" + port, "evil.example" + port},
			} {
				if name == "DNS rebinding" && token != "" {
					continue // The browser has no token for that name.
				}
				t.Run(name, func(t *testing.T) {
					conn, status, err := dialTerminal(t, srv, info.ID, from.origin, from.host, token)
					if err == nil {
						conn.CloseNow()
						t.Fatal("got a shell")
					}
					if status != http.StatusForbidden {
						t.Errorf("socket: %d", status)
					}
					for _, r := range []terminalRequest{
						{method: "POST", path: "/api/terminals", body: `{"sessionId":"` + terminalSession + `"}`},
						{method: "DELETE", path: "/api/terminals?id=" + info.ID},
					} {
						r.origin, r.host, r.token = from.origin, from.host, token
						if status, body := r.do(t, srv); status != http.StatusForbidden {
							t.Errorf("%s: %d %s", r.method, status, body)
						}
					}
				})
			}
			// A rebound name reads the list as its own page, without an Origin.
			if token == "" {
				r := terminalRequest{method: "GET", path: "/api/terminals", host: "evil.example" + port}
				if status, body := r.do(t, srv); status != http.StatusForbidden {
					t.Errorf("list: %d %s", status, body)
				}
			}
			if len(s.terminals.List("")) != 1 {
				t.Fatalf("terminals: %v", s.terminals.List(""))
			}
			// Proof that only the origin was wrong above.
			conn, _, err := dialTerminal(t, srv, info.ID, srv.URL, "", token)
			if err != nil {
				t.Fatal(err)
			}
			conn.CloseNow()
		})
	}
}

// startServe publishes srv the way Tailscale Serve does (addProxyForwardedHeaders
// in ipn/ipnlocal/serve.go): HTTPS outside, plain HTTP to loopback, the public
// host kept. The client reaches the proxy under every name.
func startServe(t *testing.T, srv *httptest.Server) (publicURL string, client *http.Client) {
	t.Helper()
	target, err := url.Parse(srv.URL)
	if err != nil {
		t.Fatal(err)
	}
	proxy := httptest.NewTLSServer(&httputil.ReverseProxy{Rewrite: func(r *httputil.ProxyRequest) {
		r.SetURL(target)
		r.Out.Host = r.In.Host
		r.Out.Header.Set("X-Forwarded-Host", r.In.Host)
		r.Out.Header.Set("X-Forwarded-Proto", "https")
	}})
	t.Cleanup(proxy.Close)
	address := proxy.Listener.Addr().String()
	client = &http.Client{Transport: &http.Transport{
		TLSClientConfig: &tls.Config{InsecureSkipVerify: true},
		DialContext: func(ctx context.Context, network, _ string) (net.Conn, error) {
			return (&net.Dialer{}).DialContext(ctx, network, address)
		},
	}}
	return "https://mini.tail.ts.net" + address[strings.LastIndex(address, ":"):], client
}

func TestTerminalBehindTailscaleServe(t *testing.T) {
	s, srv, cwd := startTerminalServer(t, "secret", true)
	public, client := startServe(t, srv)
	cookie := signInCookie(t, srv, "secret")
	info, err := s.terminals.Start(t.Context(), "", cwd, 80, 24)
	if err != nil {
		t.Fatal(err)
	}
	connect := func(origin string) (*websocket.Conn, int) {
		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		header := http.Header{"Cookie": {cookie}}
		if origin != "" {
			header.Set("Origin", origin)
		}
		conn, res, err := websocket.Dial(ctx, public+"/api/terminals/socket?cols=80&rows=24&id="+info.ID,
			&websocket.DialOptions{HTTPHeader: header, HTTPClient: client})
		if res == nil {
			t.Fatal(err)
		}
		return conn, res.StatusCode
	}
	for name, origin := range map[string]string{
		"another port":    "https://mini.tail.ts.net:9443",
		"default port":    "https://mini.tail.ts.net",
		"plain http":      strings.Replace(public, "https:", "http:", 1),
		"loopback":        srv.URL,
		"another machine": strings.Replace(public, "mini", "pirc", 1),
		"another website": "https://evil.example",
		"null":            "null",
		"no origin":       "",
	} {
		t.Run(name, func(t *testing.T) {
			if conn, status := connect(origin); status != http.StatusForbidden {
				if conn != nil {
					conn.CloseNow()
				}
				t.Errorf("socket: %d", status)
			}
			req, err := http.NewRequest(http.MethodPost, public+"/api/terminals", strings.NewReader(`{"sessionId":"`+terminalSession+`"}`))
			if err != nil {
				t.Fatal(err)
			}
			req.Header.Set("Cookie", cookie)
			if origin != "" {
				req.Header.Set("Origin", origin)
			}
			res, err := client.Do(req)
			if err != nil {
				t.Fatal(err)
			}
			res.Body.Close()
			if res.StatusCode != http.StatusForbidden || len(s.terminals.List("")) != 1 {
				t.Errorf("start: %d, terminals: %d", res.StatusCode, len(s.terminals.List("")))
			}
		})
	}
	conn, status := connect(public)
	if status != http.StatusSwitchingProtocols {
		t.Fatalf("its own page: %d", status)
	}
	conn.CloseNow()
}

func TestTerminalNeedsTheTokenWhenThereIsOne(t *testing.T) {
	_, srv, _ := startTerminalServer(t, "secret", true)
	if _, status, err := dialTerminal(t, srv, "x", srv.URL, "", ""); err == nil || status != http.StatusUnauthorized {
		t.Fatal(status, err)
	}
	r := terminalRequest{method: "GET", path: "/api/terminals"}
	if status, _ := r.do(t, srv); status != http.StatusUnauthorized {
		t.Fatal(status)
	}
}

func TestTerminalIsNotForwardedToOtherMachines(t *testing.T) {
	remote, remoteSrv, _ := startTerminalServer(t, remoteToken, true)
	_, hub := startHub(t, remoteSrv.URL)
	r := terminalRequest{method: "POST", path: "/m/pirc/api/terminals", origin: hub.URL, token: hubToken,
		body: `{"sessionId":"` + terminalSession + `"}`}
	if status, body := r.do(t, hub); status != http.StatusForbidden || !strings.Contains(body, "machine_path_forbidden") {
		t.Fatalf("%d %s", status, body)
	}
	if len(remote.terminals.List("")) != 0 {
		t.Fatal("a shell was started")
	}
}

func TestTerminalRunsAShellInTheSessionsFolder(t *testing.T) {
	s, srv, cwd := startTerminalServer(t, "", true)
	info := startShell(t, srv)
	if info.Dir != cwd || info.Number != 1 {
		t.Fatalf("%+v", info)
	}
	conn, _, err := dialTerminal(t, srv, info.ID, srv.URL, "", "")
	if err != nil {
		t.Fatal(err)
	}
	defer conn.CloseNow()
	command := `echo "[$((40+2))] $(basename "$PWD") token=$PI_WEB_TOKEN."`
	if runtime.GOOS == "windows" {
		command = `echo "[$(40+2)] $(Split-Path -Leaf $PWD) token=$env:PI_WEB_TOKEN."`
	}
	typeLine(t, conn, command)
	readUntil(t, conn, "[42] "+filepath.Base(cwd)+" token=.")

	// Another page, later: the shell is the same one and its output is there.
	conn.CloseNow()
	conn, _, err = dialTerminal(t, srv, info.ID, srv.URL, "", "")
	if err != nil {
		t.Fatal(err)
	}
	defer conn.CloseNow()
	readUntil(t, conn, "[42] ")
	typeLine(t, conn, "exit 3")
	readUntil(t, conn, `"type":"exit","code":3`)
	waitForNoTerminals(t, s)
}

func waitForNoTerminals(t *testing.T, s *Server) {
	t.Helper()
	deadline := time.Now().Add(20 * time.Second)
	for len(s.terminals.List("")) > 0 {
		if time.Now().After(deadline) {
			t.Fatal("the terminal is still there")
		}
		time.Sleep(10 * time.Millisecond)
	}
}

func TestTurningTheTerminalOffEndsTheShells(t *testing.T) {
	s, srv, _ := startTerminalServer(t, "", true)
	info := startShell(t, srv)
	conn, _, err := dialTerminal(t, srv, info.ID, srv.URL, "", "")
	if err != nil {
		t.Fatal(err)
	}
	defer conn.CloseNow()
	turnTerminal(t, s, "false")
	readUntil(t, conn, `"type":"exit"`)
	if _, status, err := dialTerminal(t, srv, info.ID, srv.URL, "", ""); err == nil || status != http.StatusForbidden {
		t.Fatal(status, err)
	}
}

// Another process, such as the development server, can change the setting in the
// same database without this one being told.
func TestTerminalNoticesASettingChangedInTheDatabase(t *testing.T) {
	s, srv, _ := startTerminalServer(t, "", true)
	info := startShell(t, srv)
	if err := s.storeSetting(settingTerminalEnabled, "false"); err != nil {
		t.Fatal(err)
	}
	if _, status, err := dialTerminal(t, srv, info.ID, srv.URL, "", ""); err == nil || status != http.StatusForbidden {
		t.Fatal(status, err)
	}
	waitForNoTerminals(t, s)
}

// GHSA-33vc-2298-wqj8: coder/websocket before 1.8.16 needed about 100 MB for this.
func TestTerminalHandshakeWithAHugeHeaderIsCheap(t *testing.T) {
	_, srv, _ := startTerminalServer(t, "", true)
	req, err := http.NewRequest(http.MethodGet, srv.URL+"/api/terminals/socket?cols=80&rows=24&id="+startShell(t, srv).ID, nil)
	if err != nil {
		t.Fatal(err)
	}
	for name, value := range map[string]string{
		"Origin": srv.URL, "Upgrade": "websocket", "Connection": "Upgrade" + strings.Repeat(",", 900_000),
		"Sec-WebSocket-Version": "13", "Sec-WebSocket-Key": "AAAAAAAAAAAAAAAAAAAAAA==",
	} {
		req.Header.Set(name, value)
	}
	var before, after runtime.MemStats
	runtime.ReadMemStats(&before)
	res, err := srv.Client().Transport.RoundTrip(req)
	if err != nil {
		t.Fatal(err)
	}
	res.Body.Close()
	runtime.ReadMemStats(&after)
	if res.StatusCode != http.StatusSwitchingProtocols {
		t.Fatalf("the library did not get to read the header: %d", res.StatusCode)
	}
	if used := (after.TotalAlloc - before.TotalAlloc) >> 20; used > 40 {
		t.Fatalf("one handshake used %d MB", used)
	}
}

// A hub counts the terminals of this pi-web with this before it updates it.
func TestMetricsReportOpenTerminals(t *testing.T) {
	s, srv, _ := startTerminalServer(t, "", true)
	reported := func() []string {
		_, body := terminalRequest{method: "GET", path: "/api/metrics"}.do(t, srv)
		var metrics struct{ Terminals []string }
		if err := json.Unmarshal([]byte(body), &metrics); err != nil {
			t.Fatal(err)
		}
		return metrics.Terminals
	}
	if got := reported(); got == nil || len(got) != 0 {
		t.Fatalf("without a terminal: %v", got)
	}
	info := startShell(t, srv)
	if got := reported(); len(got) != 1 || got[0] != info.ID {
		t.Fatalf("with one: %v", got)
	}
	turnTerminal(t, s, "false")
	if got := reported(); got == nil || len(got) != 0 {
		t.Fatalf("turned off: %v", got)
	}
}

func TestTerminalLimit(t *testing.T) {
	_, srv, _ := startTerminalServer(t, "", true)
	for number := 1; number <= terminal.Limit; number++ {
		if info := startShell(t, srv); info.Number != number {
			t.Fatalf("%+v", info)
		}
	}
	r := terminalRequest{method: "POST", path: "/api/terminals", origin: srv.URL, body: `{"sessionId":"` + terminalSession + `"}`}
	if status, body := r.do(t, srv); status != http.StatusConflict || !strings.Contains(body, `"limit"`) {
		t.Fatalf("%d %s", status, body)
	}
}
