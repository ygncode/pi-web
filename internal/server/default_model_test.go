package server

import (
	"errors"
	"net/http"
	"os"
	"path/filepath"
	"runtime"
	"sync"
	"testing"
	"time"
)

const piSettings = `{
  "zeta": [1, 2.50],
  "defaultProvider": "old",
  "defaultModel": "m0",
  "nested": {"b": "<&>", "a": 1}
}`

func TestDefaultModel(t *testing.T) {
	for _, tc := range []struct {
		name, file, body string // no body is a GET
		code             int
		provider, model  string
		level            string
		wantFile         string // empty: the file is unchanged
	}{
		{name: "read without a file", code: 200},
		{name: "read a blank file", file: " ", code: 409},
		{name: "read", file: piSettings, code: 200, provider: "old", model: "m0"},
		{name: "nothing to change", file: piSettings, body: `{}`, code: 200, provider: "old", model: "m0"},
		{name: "create", body: `{"provider":"p","modelId":"m"}`, code: 200, provider: "p", model: "m",
			wantFile: "{\n  \"defaultProvider\": \"p\",\n  \"defaultModel\": \"m\"\n}\n"},
		{name: "change model, keep the rest", file: piSettings, body: `{"provider":"p","modelId":"a/b"}`, code: 200, provider: "p", model: "a/b",
			wantFile: "{\n  \"zeta\": [\n    1,\n    2.50\n  ],\n  \"defaultProvider\": \"p\",\n  \"defaultModel\": \"a/b\",\n  \"nested\": {\n    \"b\": \"<&>\",\n    \"a\": 1\n  }\n}\n"},
		{name: "level only", file: `{"defaultProvider":"p","defaultModel":"m"}`, body: `{"thinkingLevel":"max"}`, code: 200, provider: "p", model: "m", level: "max",
			wantFile: "{\n  \"defaultProvider\": \"p\",\n  \"defaultModel\": \"m\",\n  \"defaultThinkingLevel\": \"max\"\n}\n"},
		{name: "remove", file: `{"defaultProvider":"p","x":1,"defaultModel":"m","defaultThinkingLevel":"low"}`, body: `{"provider":"","modelId":"","thinkingLevel":""}`, code: 200,
			wantFile: "{\n  \"x\": 1\n}\n"},
		{name: "byte order mark", file: "\ufeff{}", body: `{"thinkingLevel":"off"}`, code: 200, level: "off",
			wantFile: "{\n  \"defaultThinkingLevel\": \"off\"\n}\n"},
		{name: "provider alone", file: piSettings, body: `{"provider":"p"}`, code: 400},
		{name: "model alone", file: piSettings, body: `{"modelId":"m"}`, code: 400},
		{name: "half removed", file: piSettings, body: `{"provider":"p","modelId":" "}`, code: 400},
		{name: "unknown level", file: piSettings, body: `{"thinkingLevel":"huge"}`, code: 400},
		{name: "read a broken file", file: `{"a":1,}`, code: 409},
		{name: "write a broken file", file: `{"a":1,}`, body: `{"thinkingLevel":"off"}`, code: 409},
		{name: "write a file that is no object", file: `[]`, body: `{"thinkingLevel":"off"}`, code: 409},
	} {
		t.Run(tc.name, func(t *testing.T) {
			mux, machinesFile := newMachinesMux(t, hubToken, nil)
			path := filepath.Join(filepath.Dir(filepath.Dir(machinesFile)), "settings.json")
			if tc.file != "" {
				if err := os.WriteFile(path, []byte(tc.file), 0640); err != nil {
					t.Fatal(err)
				}
			}
			method := http.MethodPost
			if tc.body == "" {
				method = http.MethodGet
			}
			code, got := callHub(t, mux, method, "/api/default-model", tc.body)
			if code != tc.code {
				t.Fatalf("got %d %v, want %d", code, got, tc.code)
			}
			if code == 200 && (len(got) != 3 || got["provider"] != tc.provider || got["modelId"] != tc.model || got["thinkingLevel"] != tc.level) {
				t.Errorf("answer %v", got)
			}
			if code != 200 && got["error"] == nil {
				t.Errorf("no error in %v", got)
			}

			want := tc.wantFile
			if want == "" {
				want = tc.file
			}
			data, err := os.ReadFile(path)
			if string(data) != want || (want == "") != errors.Is(err, os.ErrNotExist) {
				t.Errorf("file is %q (%v), want %q", data, err, want)
			}
			// Windows has no Unix permission bits.
			if info, err := os.Stat(path); runtime.GOOS != "windows" && err == nil && tc.file != "" && info.Mode().Perm() != 0640 {
				t.Errorf("mode became %v", info.Mode())
			}
			if _, err := os.Stat(path + ".lock"); !errors.Is(err, os.ErrNotExist) {
				t.Errorf("lock left behind: %v", err)
			}
		})
	}
}

func TestDefaultModelWaitsForPiAndReadsAgain(t *testing.T) {
	path := filepath.Join(t.TempDir(), "settings.json")
	if err := os.Mkdir(path+".lock", 0755); err != nil {
		t.Fatal(err)
	}
	level := "high"
	done := make(chan error)
	go func() {
		_, err := updateDefaultModel(path, defaultModelInput{ThinkingLevel: &level})
		done <- err
	}()
	time.Sleep(3 * piLockRetry)
	if err := os.WriteFile(path, []byte(`{"written":"by pi"}`), 0600); err != nil {
		t.Fatal(err)
	}
	if err := os.Remove(path + ".lock"); err != nil {
		t.Fatal(err)
	}
	if err := <-done; err != nil {
		t.Fatal(err)
	}
	if data, _ := os.ReadFile(path); string(data) != "{\n  \"written\": \"by pi\",\n  \"defaultThinkingLevel\": \"high\"\n}\n" {
		t.Fatalf("lost pi's change: %s", data)
	}
}

func TestDefaultModelLock(t *testing.T) {
	for name, tc := range map[string]struct {
		age  time.Duration
		want error
	}{
		"held":  {0, errPiSettingsBusy},
		"stale": {piLockStale + time.Second, nil},
	} {
		t.Run(name, func(t *testing.T) {
			path := filepath.Join(t.TempDir(), "settings.json")
			if err := os.Mkdir(path+".lock", 0755); err != nil {
				t.Fatal(err)
			}
			old := time.Now().Add(-tc.age)
			if err := os.Chtimes(path+".lock", old, old); err != nil {
				t.Fatal(err)
			}
			if _, err := updateDefaultModel(path, defaultModelInput{}); !errors.Is(err, tc.want) {
				t.Fatalf("got %v, want %v", err, tc.want)
			}
			if _, err := os.Stat(path + ".lock"); (err == nil) != (tc.want != nil) {
				t.Fatalf("a lock someone holds must stay, ours must go: %v", err)
			}
		})
	}
}

func TestRemovePiLockTriesAgain(t *testing.T) {
	lock := filepath.Join(t.TempDir(), "settings.json.lock")
	// A directory with a file in it cannot be removed, like one in use on Windows.
	blocker := filepath.Join(lock, "in-use")
	if err := os.Mkdir(lock, 0755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(blocker, nil, 0600); err != nil {
		t.Fatal(err)
	}
	done := make(chan struct{})
	go func() {
		defer close(done)
		removePiLock(lock)
	}()
	time.Sleep(3 * piLockRetry)
	if err := os.Remove(blocker); err != nil {
		t.Fatal(err)
	}
	<-done
	if _, err := os.Stat(lock); !errors.Is(err, os.ErrNotExist) {
		t.Fatalf("lock left behind: %v", err)
	}
}

func TestDefaultModelConcurrentWrites(t *testing.T) {
	path := filepath.Join(t.TempDir(), "settings.json")
	level, provider, model := "low", "p", "m"
	var wg sync.WaitGroup
	for _, input := range []defaultModelInput{{ThinkingLevel: &level}, {Provider: &provider, ModelID: &model}} {
		wg.Go(func() {
			if _, err := updateDefaultModel(path, input); err != nil {
				t.Error(err)
			}
		})
	}
	wg.Wait()
	if got, err := updateDefaultModel(path, defaultModelInput{}); err != nil || got != (defaultModel{"p", "m", "low"}) {
		t.Fatalf("%v %v", got, err)
	}
}
