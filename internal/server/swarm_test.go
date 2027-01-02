package server

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/swarms"
	"pi-web/internal/workers"

	"pi-web/internal/machines"
	"pi-web/internal/sessions"
)

// swarmSender has one pi, which runs session.
type swarmSender struct {
	fakeSender
	session string
	pid     int
}

func (s *swarmSender) Snapshot() []workers.WorkerSnapshot {
	return []workers.WorkerSnapshot{{SessionID: s.session, PID: s.pid}}
}

// TestHelperRequest is not a test: it is the program that a pi starts.
func TestHelperRequest(t *testing.T) {
	address := os.Getenv("SWARM_TEST_URL")
	if address == "" {
		t.Skip("only as a program of another test")
	}
	req, _ := http.NewRequest(http.MethodPost, address, strings.NewReader(os.Getenv("SWARM_TEST_BODY")))
	req.Header.Set("Content-Type", "application/json")
	if os.Getenv("SWARM_TEST_HUB") != "" {
		req.Header.Set(machines.HubHeader, "1")
	}
	if token := os.Getenv("SWARM_TEST_TOKEN"); token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	if origin := os.Getenv("SWARM_TEST_ORIGIN"); origin != "" {
		req.Header.Set("Origin", origin)
	}
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	body, _ := io.ReadAll(res.Body)
	fmt.Printf("ANSWER %d %s\n", res.StatusCode, body)
}

func askFromProgram(t *testing.T, url, body, origin string) (int, map[string]any) {
	t.Helper()
	program := exec.Command(os.Args[0], "-test.run=^TestHelperRequest$", "-test.v")
	program.Env = append(os.Environ(), "SWARM_TEST_URL="+url, "SWARM_TEST_BODY="+body, "SWARM_TEST_ORIGIN="+origin)
	out, err := program.CombinedOutput()
	if err != nil {
		t.Fatalf("%v: %s", err, out)
	}
	_, answer, _ := bytes.Cut(out, []byte("ANSWER "))
	status := 0
	var text string
	if _, err := fmt.Sscanf(string(answer), "%d", &status); err != nil {
		t.Fatalf("%v: %s", err, out)
	}
	_, text, _ = strings.Cut(strings.SplitN(string(answer), "\n", 2)[0], " ")
	var payload map[string]any
	_ = json.Unmarshal([]byte(text), &payload)
	return status, payload
}

func startSwarmServer(t *testing.T, pid int) (*Server, string) {
	t.Helper()
	s, srv := startPiWeb(t, "", &swarmSender{session: "lead.jsonl", pid: pid})
	writeSessionFile(t, s.sessionsDir, "p", "lead.jsonl")
	return s, srv.URL
}

func TestASessionThatAProgramOfPiStartsIsBelowItsSession(t *testing.T) {
	s, url := startSwarmServer(t, os.Getpid())
	body := fmt.Sprintf(`{"path":%q,"swarm":true}`, t.TempDir())
	status, answer := askFromProgram(t, url+"/api/new-session", body, "")
	id, _ := answer["id"].(string)
	if status != http.StatusOK || id == "" {
		t.Fatalf("%d %v", status, answer)
	}
	if parent, err := s.swarms.Parent(id); err != nil || parent != "lead.jsonl" {
		t.Fatalf("parent %q, %v", parent, err)
	}

	var index struct {
		Sessions []sessionIndexRow `json:"sessions"`
	}
	getSwarmJSON(t, url+"/api/session-index", &index)
	startedBy := map[string]string{}
	for _, row := range index.Sessions {
		startedBy[row.ID] = row.StartedBy
	}
	if startedBy[id] != "lead.jsonl" || startedBy["lead.jsonl"] != "" {
		t.Fatalf("list: %v", startedBy)
	}
	if row, err := s.readSessionIndexRow(id); err != nil || row.StartedBy != "lead.jsonl" {
		t.Fatalf("change: %+v %v", row, err)
	}

	var swarm struct {
		Count, MaxSessions int
		Sessions           []swarmSession
	}
	getSwarmJSON(t, url+"/api/swarm?id="+id, &swarm)
	if swarm.Count != 2 || swarm.MaxSessions != swarms.MaxSessions || len(swarm.Sessions) != 2 ||
		swarm.Sessions[1].ID != id || swarm.Sessions[1].StartedBy != "lead.jsonl" || swarm.Sessions[1].Level != 1 {
		t.Fatalf("%+v", swarm)
	}

	// Its file was just written, which counts as running for a moment.
	eventually(t, "the session to be idle", func() bool { return !s.computeRunningStatus(id) })
	res, err := http.Post(url+"/api/archive", "application/json", strings.NewReader(fmt.Sprintf(`{"action":"delete","id":%q}`, id)))
	if err != nil {
		t.Fatal(err)
	}
	res.Body.Close()
	if swarm, err := s.swarms.Of(id); err != nil || swarm.ID != "" || res.StatusCode != http.StatusOK {
		t.Fatalf("%d, still %+v %v", res.StatusCode, swarm, err)
	}
}

func getSwarmJSON(t *testing.T, url string, into any) {
	t.Helper()
	res, err := http.Get(url)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	if err := json.NewDecoder(res.Body).Decode(into); err != nil || res.StatusCode != http.StatusOK {
		t.Fatalf("%s: %d %v", url, res.StatusCode, err)
	}
}

// A fork and a clone are new sessions too.
func TestNewForkAndCloneAreLimited(t *testing.T) {
	s, url := startSwarmServer(t, os.Getpid())
	writeTreeSessionFile(t, s.sessionsDir, "p", "source.jsonl")
	for range swarms.MaxSessions - 1 {
		node, err := s.swarms.Reserve("lead.jsonl", func(string, string) bool { return true })
		if err != nil || node == "" {
			t.Fatal(err)
		}
	}
	before, _ := filepath.Glob(filepath.Join(s.sessionsDir, "*", "*.jsonl"))
	for path, body := range map[string]string{
		"/api/new-session":                   fmt.Sprintf(`{"path":%q}`, t.TempDir()),
		"/api/fork-session?id=source.jsonl":  `{"entryId":"c3d4e5f6"}`,
		"/api/clone-session?id=source.jsonl": `{"leafId":"d4e5f6g7"}`,
	} {
		status, answer := askFromProgram(t, url+path, body, "")
		if status != http.StatusConflict || answer["reason"] != "swarm_limit" {
			t.Errorf("%s: %d %v", path, status, answer)
		}
	}
	if after, _ := filepath.Glob(filepath.Join(s.sessionsDir, "*", "*.jsonl")); len(after) != len(before) {
		t.Fatalf("%d session files, want %d", len(after), len(before))
	}
}

func TestOnlyAPiOfThisPiWebHasASwarm(t *testing.T) {
	sleeper := exec.Command("sleep", "60")
	if err := sleeper.Start(); err != nil {
		t.Skip(err)
	}
	t.Cleanup(func() { _ = sleeper.Process.Kill(); _ = sleeper.Wait() })
	s, url := startSwarmServer(t, sleeper.Process.Pid)
	// Naming a session or a swarm in the request changes nothing.
	body := fmt.Sprintf(`{"path":%q,"swarm":true,"parent":"lead.jsonl","startedBy":"lead.jsonl"}`, t.TempDir())
	if status, answer := askFromProgram(t, url+"/api/new-session", body, ""); status != http.StatusConflict {
		t.Fatalf("a program that no pi started: %d %v", status, answer)
	}
	status, answer := askFromProgram(t, url+"/api/new-session", fmt.Sprintf(`{"path":%q,"startedBy":"lead.jsonl"}`, t.TempDir()), "")
	if status != http.StatusOK {
		t.Fatalf("%d %v", status, answer)
	}
	if swarm, err := s.swarms.Of("lead.jsonl"); err != nil || swarm.ID != "" {
		t.Fatalf("%+v %v", swarm, err)
	}
}

func TestAnotherWebPageCannotStartASession(t *testing.T) {
	s, url := startSwarmServer(t, os.Getpid())
	status, _ := askFromProgram(t, url+"/api/new-session", fmt.Sprintf(`{"path":%q}`, t.TempDir()), "https://other.example")
	if status != http.StatusForbidden {
		t.Fatalf("status %d", status)
	}
	if swarm, err := s.swarms.Of("lead.jsonl"); err != nil || swarm.ID != "" {
		t.Fatalf("%+v %v", swarm, err)
	}
}

func TestNoSessionCallsThroughAProxyOrTheWebsite(t *testing.T) {
	s, _ := startSwarmServer(t, os.Getpid())
	seen := map[string]string{}
	srv := http.NewServeMux()
	srv.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		seen["direct"], _ = s.callingSession(r)
		seen["website"], _ = s.callingSession(r.WithContext(auth.WithRemoteLine(r.Context(), "website:x")))
		r.Header.Set("X-Forwarded-For", "100.1.2.3")
		seen["proxy"], _ = s.callingSession(r)
	})
	server := http.Server{Handler: srv}
	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	go server.Serve(listener)
	t.Cleanup(func() { server.Close() })
	askFromProgram(t, "http://"+listener.Addr().String()+"/", "", "")
	if seen["direct"] != "lead.jsonl" || seen["website"] != "" || seen["proxy"] != "" {
		t.Fatalf("%v", seen)
	}
}

func TestTheSwarmTellsWhatItsSessionsAsked(t *testing.T) {
	s, url := startSwarmServer(t, os.Getpid())
	path := writeSessionFile(t, s.sessionsDir, "p", "child.jsonl")
	node, err := s.swarms.Reserve("lead.jsonl", func(string, string) bool { return true })
	if err == nil {
		err = s.swarms.Fill(node, "child.jsonl")
	}
	if err != nil {
		t.Fatal(err)
	}
	// A file that was just written counts as running for a moment, and then has no question.
	asks := func(want string) {
		t.Helper()
		eventually(t, "the question "+want, func() bool {
			var swarm struct{ Sessions []swarmSession }
			getSwarmJSON(t, url+"/api/swarm?id=lead.jsonl", &swarm)
			child := swarm.Sessions[1]
			if child.State != string(workers.WorkerStateIdle) {
				return false
			}
			if want == "" {
				return child.Question == nil
			}
			return child.Question != nil && child.Question.Parts[0].Question == want
		})
	}
	add := func(line string) {
		file, err := os.OpenFile(path, os.O_APPEND|os.O_WRONLY, 0)
		if err != nil {
			t.Fatal(err)
		}
		defer file.Close()
		if _, err := file.WriteString(line + "\n"); err != nil {
			t.Fatal(err)
		}
	}
	asks("")
	add(`{"type":"message","id":"q","parentId":"aaaaaaaa","message":{"role":"assistant","content":[{"type":"toolCall","id":"c","name":"pi_web_ask_user_question","arguments":{"questions":[{"question":"Merge?","options":[{"label":"Yes"}]}]}}]}}`)
	asks("Merge?")
	add(`{"type":"message","id":"u","parentId":"q","message":{"role":"user","content":"Yes"}}`)
	asks("")
}

// Lead, mid and leaf: without mid, leaf is below the lead, and open pages are told.
func TestWithoutTheOneBetweenASessionIsBelowTheLead(t *testing.T) {
	for _, action := range []string{"archive", "delete"} {
		t.Run(action, func(t *testing.T) {
			s, url := startSwarmServer(t, os.Getpid())
			for _, pair := range [][2]string{{"lead.jsonl", "mid.jsonl"}, {"mid.jsonl", "leaf.jsonl"}} {
				writeSessionFile(t, s.sessionsDir, "p", pair[1])
				node, err := s.swarms.Reserve(pair[0], func(string, string) bool { return true })
				if err == nil {
					err = s.swarms.Fill(node, pair[1])
				}
				if err != nil {
					t.Fatal(err)
				}
			}
			eventually(t, "mid to be idle", func() bool { return !s.computeRunningStatus("mid.jsonl") })
			page := s.addClient(globalSessID)
			t.Cleanup(func() { s.removeClient(page) })
			change := func(action string) {
				res, err := http.Post(url+"/api/archive", "application/json", strings.NewReader(fmt.Sprintf(`{"action":%q,"id":"mid.jsonl"}`, action)))
				if err != nil {
					t.Fatal(err)
				}
				res.Body.Close()
				if res.StatusCode != http.StatusOK {
					t.Fatalf("%s: %d", action, res.StatusCode)
				}
			}
			leafIsBelow := func(parent string) {
				t.Helper()
				eventually(t, "the page to be told that leaf is below "+parent, func() bool {
					select {
					case event := <-page.ch:
						return strings.Contains(event, `"id":"leaf.jsonl"`) && strings.Contains(event, fmt.Sprintf(`"startedBy":%q`, parent))
					default:
						return false
					}
				})
				var index struct{ Sessions []sessionIndexRow }
				getSwarmJSON(t, url+"/api/session-index", &index)
				for _, row := range index.Sessions {
					if row.ID == "leaf.jsonl" && row.StartedBy != parent {
						t.Fatalf("list: %+v", row)
					}
				}
			}
			change(action)
			leafIsBelow("lead.jsonl")
			if action == "archive" {
				change("unarchive")
				leafIsBelow("mid.jsonl")
			}
		})
	}
}

// Two programs can have the same port number, each on an address of its own.
func TestTheCallerIsFoundByAddressAndPort(t *testing.T) {
	s, _ := startSwarmServer(t, os.Getpid())
	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	defer listener.Close()
	connection, err := net.Dial("tcp", listener.Addr().String())
	if err != nil {
		t.Fatal(err)
	}
	defer connection.Close()
	_, port, _ := net.SplitHostPort(connection.LocalAddr().String())
	request := func(remote string) *http.Request {
		r, _ := http.NewRequest(http.MethodPost, "http://127.0.0.1/api/new-session", nil)
		r.RemoteAddr = remote
		return r.WithContext(context.WithValue(t.Context(), http.LocalAddrContextKey, listener.Addr()))
	}
	for remote, want := range map[string]string{
		"127.0.0.1:" + port:          "lead.jsonl",
		"[::ffff:127.0.0.1]:" + port: "lead.jsonl",
		"127.0.0.2:" + port:          "",
	} {
		got, err := s.callingSession(request(remote))
		if got != want || (err != nil) != (want == "") {
			t.Errorf("%s: %q %v, want %q", remote, got, err, want)
		}
	}
}

func TestHangingUpIsNoWayAroundTheLimit(t *testing.T) {
	s, url := startSwarmServer(t, os.Getpid())
	for range swarms.MaxSessions - 1 {
		if _, err := s.swarms.Reserve("lead.jsonl", func(string, string) bool { return true }); err != nil {
			t.Fatal(err)
		}
	}
	body := fmt.Sprintf(`{"path":%q}`, t.TempDir())
	for range 10 {
		connection, err := net.Dial("tcp", strings.TrimPrefix(url, "http://"))
		if err != nil {
			t.Fatal(err)
		}
		fmt.Fprintf(connection, "POST /api/new-session HTTP/1.1\r\nHost: 127.0.0.1\r\nContent-Type: application/json\r\nContent-Length: %d\r\n\r\n%s", len(body), body)
		connection.Close()
	}
	// The server answers those first: one more request, and a moment for the slow ones.
	if status, answer := askFromProgram(t, url+"/api/new-session", body, ""); status != http.StatusConflict {
		t.Fatalf("%d %v", status, answer)
	}
	time.Sleep(time.Second)
	files, _ := filepath.Glob(filepath.Join(s.sessionsDir, "*", "*.jsonl"))
	if len(files) != 1 {
		t.Fatalf("%d sessions, want only the lead", len(files))
	}
}

func TestHowItEnded(t *testing.T) {
	for _, tc := range []struct {
		end  sessions.End
		want string
	}{
		{sessions.End{StopReason: "stop"}, ""},
		{sessions.End{StopReason: "error"}, "failed"},
		{sessions.End{StopReason: "aborted"}, "stopped"},
		{sessions.End{StopReason: "toolUse", IsCutOff: true}, "cut_off"},
		{sessions.End{StopReason: "toolUse", IsCutOff: true, Question: &sessions.Question{}}, ""},
	} {
		if got := howItEnded(tc.end); got != tc.want {
			t.Errorf("%+v: %q, want %q", tc.end, got, tc.want)
		}
	}
}
