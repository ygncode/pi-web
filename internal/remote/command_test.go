package remote

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

// The setup script passes the code on standard input: arguments can be read
// by every user of the computer.
func TestConnectReadsTheCodeFromStandardInput(t *testing.T) {
	var got string
	site := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		var body map[string]string
		_ = json.NewDecoder(r.Body).Decode(&body)
		got = body["code"]
		_ = json.NewEncoder(w).Encode(map[string]string{"machineId": "abcdefghijklmnop", "key": "prc_abcdefghijklmnop_" + strings.Repeat("k", 43)})
	}))
	defer site.Close()
	path := filepath.Join(t.TempDir(), "remote.json")
	var out, errs bytes.Buffer
	status := Command([]string{"connect", "--code-stdin", "--url", site.URL}, path, strings.NewReader("abcde-fghjk\n"), &out, &errs)
	if status != 0 {
		t.Fatalf("status %d: %s", status, errs.String())
	}
	if got != "abcde-fghjk" {
		t.Fatalf("code sent = %q", got)
	}
	if strings.Contains(out.String()+errs.String(), "prc_") {
		t.Fatal("the key was printed")
	}
}

func TestConnectRefusesAnEmptyCodeOnStandardInput(t *testing.T) {
	var out, errs bytes.Buffer
	status := Command([]string{"connect", "--code-stdin", "--url", "http://127.0.0.1:1"}, t.TempDir(), strings.NewReader("\n"), &out, &errs)
	if status != 2 {
		t.Fatalf("status %d", status)
	}
}

func TestDisconnectSaysWhatItDoesNotEnd(t *testing.T) {
	dir := t.TempDir()
	if err := SaveConfig(ConfigPath(dir), testConfig(DefaultURL)); err != nil {
		t.Fatal(err)
	}
	var out, errs bytes.Buffer
	if status := Command([]string{"disconnect"}, dir, nil, &out, &errs); status != 0 {
		t.Fatalf("status %d: %s", status, errs.String())
	}
	if _, err := os.Stat(ConfigPath(dir)); !os.IsNotExist(err) {
		t.Fatalf("remote.json is still there: %v", err)
	}
	for _, text := range []string{"still lists this machine", "started from the website goes on"} {
		if !strings.Contains(out.String(), text) {
			t.Errorf("%q is missing: %s", text, out.String())
		}
	}
}

// The user learns what the website may do before anything is sent to it.
func TestConnectSaysWhatTheWebsiteMayDoFirst(t *testing.T) {
	var out, errs bytes.Buffer
	said := ""
	site := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		said = out.String()
		w.WriteHeader(http.StatusNotFound)
	}))
	defer site.Close()
	dir := t.TempDir()
	if status := Command([]string{"connect", "--code", "abcde", "--url", site.URL}, dir, nil, &out, &errs); status != 1 {
		t.Fatalf("status %d", status)
	}
	for _, word := range []string{site.URL, "shell commands", "schedules", "files", "not a sandbox"} {
		if !strings.Contains(said, word) {
			t.Fatalf("%q is missing before the request: %q", word, said)
		}
	}
	if _, err := os.Stat(ConfigPath(dir)); !os.IsNotExist(err) {
		t.Fatalf("a refused code left a file: %v", err)
	}
}
