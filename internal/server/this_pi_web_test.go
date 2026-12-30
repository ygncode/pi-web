package server

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"runtime"
	"strings"
	"testing"

	"pi-web/internal/machines"
	"pi-web/internal/remote"
)

type thisPiWebAnswer struct {
	Name    string
	Token   bool
	Website *struct{ Host, Status, Disconnect string }
}

func askThisPiWeb(t *testing.T, s *Server, token string) (thisPiWebAnswer, string) {
	t.Helper()
	mux := http.NewServeMux()
	s.Register(mux)
	r := httptest.NewRequest(http.MethodGet, "http://localhost/api/this-pi-web", nil)
	r.Header.Set("X-Pi-Token", token)
	w := httptest.NewRecorder()
	mux.ServeHTTP(w, r)
	if w.Code != http.StatusOK {
		t.Fatalf("%d %s", w.Code, w.Body)
	}
	var answer thisPiWebAnswer
	if err := json.Unmarshal(w.Body.Bytes(), &answer); err != nil {
		t.Fatal(err)
	}
	return answer, w.Body.String()
}

func TestThisPiWebTellsNeitherTokenNorKey(t *testing.T) {
	open, _ := startPiWeb(t, "", nil)
	if answer, _ := askThisPiWeb(t, open, ""); answer.Token || answer.Website != nil || answer.Name == "" {
		t.Fatalf("without a token and a connection: %+v", answer)
	}

	s, _ := startPiWeb(t, hubToken, nil)
	address := connectToWebsite(t, s, func(http.ResponseWriter, *http.Request) { t.Error("the website was asked") })
	answer, body := askThisPiWeb(t, s, hubToken)
	if !answer.Token || answer.Website == nil || "http://"+answer.Website.Host != address || !strings.Contains(answer.Website.Disconnect, "remote disconnect") {
		t.Fatalf("connected: %s", body)
	}
	for _, secret := range []string{hubToken, remoteKeySecret, "abcdefghij012345"} {
		if strings.Contains(body, secret) {
			t.Errorf("the answer has %q", secret)
		}
	}

	if runtime.GOOS != "windows" {
		if err := os.Chmod(remote.ConfigPath(s.agentDir), 0o644); err != nil {
			t.Fatal(err)
		}
		if answer, body := askThisPiWeb(t, s, hubToken); answer.Website == nil || answer.Website.Host != "" || !strings.Contains(answer.Website.Status, "remote status") || strings.Contains(body, "chmod") {
			t.Errorf("a key that is not used: %s", body)
		}
	}
}

func TestThisPiWebIsOnlyForItsOwnPages(t *testing.T) {
	if machines.ForwardedPath("/api/this-pi-web", http.MethodGet) {
		t.Error("a hub and the website may ask for it")
	}
	s, srv := startPiWeb(t, hubToken, nil)
	res, err := http.Get(srv.URL + "/api/this-pi-web")
	if err != nil {
		t.Fatal(err)
	}
	res.Body.Close()
	if res.StatusCode != http.StatusUnauthorized {
		t.Errorf("without the token: %d", res.StatusCode)
	}
	s.headless = true
	mux := http.NewServeMux()
	s.Register(mux)
	r := httptest.NewRequest(http.MethodGet, "/api/this-pi-web", nil)
	r.Header.Set("X-Pi-Token", hubToken)
	w := httptest.NewRecorder()
	mux.ServeHTTP(w, r)
	if w.Code != http.StatusNotFound {
		t.Errorf("headless: %d", w.Code)
	}
}
