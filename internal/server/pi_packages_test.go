package server

import (
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"reflect"
	"strings"
	"testing"
)

func TestWithPiPackage(t *testing.T) {
	const name, beta = "@ygncode/pi-web", "npm:@ygncode/pi-web@beta"
	const added = "{\n  \"packages\": [\n    \"npm:@ygncode/pi-web@beta\"\n  ]\n}\n"
	for title, tc := range map[string]struct{ before, after string }{
		"a channel, and what the user set for it": {
			`{"packages":[{"source":"npm:@ygncode/pi-web","extensions":["!x"]}]}`,
			`{"packages":[{"source":"npm:@ygncode/pi-web","extensions":["!x"]}]}`,
		},
		"latest":              {`{"packages":["npm:@ygncode/pi-web@latest"]}`, `{"packages":["npm:@ygncode/pi-web@latest"]}`},
		"a version":           {`{"packages":["npm:@ygncode/pi-web@0.0.1-beta.52"]}`, ""},
		"a range":             {`{"packages":["npm:@ygncode/pi-web@^0.0.1-beta.52"]}`, ""},
		"any version":         {`{"packages":["npm:@ygncode/pi-web@*"]}`, ""},
		"a version, filtered": {`{"packages":[{"source":"npm:@ygncode/pi-web@0.0.1-beta.52","skills":[]}]}`, ""},
		"twice, one version":  {`{"packages":["npm:@ygncode/pi-web@beta","npm:@ygncode/pi-web@1.0.0"]}`, ""},
		"others stay": {
			`{"theme":"a<b","packages":["../x","npm:other@1"],"last":1}`,
			"{\n  \"theme\": \"a<b\",\n  \"packages\": [\n    \"../x\",\n    \"npm:other@1\",\n    \"npm:@ygncode/pi-web@beta\"\n  ],\n  \"last\": 1\n}\n",
		},
		"no entry":      {`{}`, added},
		"no file":       {"", added},
		"already right": {`{"packages":["npm:@ygncode/pi-web@beta"]}`, `{"packages":["npm:@ygncode/pi-web@beta"]}`},
		"another package": {
			`{"packages":["npm:@ygncode/pi-web-x@1"]}`,
			"{\n  \"packages\": [\n    \"npm:@ygncode/pi-web-x@1\",\n    \"npm:@ygncode/pi-web@beta\"\n  ]\n}\n",
		},
		"broken":     {`{"packages":`, ""},
		"not a list": {`{"packages":"x"}`, ""},
	} {
		got, err := WithPiPackage([]byte(tc.before), name, beta, "")
		if string(got) != tc.after || (err != nil) != (tc.after == "") {
			t.Errorf("%s: %v\n%s\nwant\n%s", title, err, got, tc.after)
		}
	}
}

func TestWithPiPackageUnpins(t *testing.T) {
	const name, beta = "@ygncode/pi-web", "npm:@ygncode/pi-web@beta"
	const before = `{"packages":["../x",{"source":"npm:@ygncode/pi-web@1.0.0","skills":[]}]}`
	same := func(got []byte, err error, want string) {
		t.Helper()
		var a, b any
		if err != nil || json.Unmarshal(got, &a) != nil || json.Unmarshal([]byte(want), &b) != nil || !reflect.DeepEqual(a, b) {
			t.Errorf("%v: %s\nwant %s", err, got, want)
		}
	}
	got, err := WithPiPackage([]byte(before), name, beta, "1.0.0")
	same(got, err, `{"packages":["../x",{"source":"npm:@ygncode/pi-web@beta","skills":[]}]}`)
	// Going back when somebody else changed the settings meanwhile.
	changed := strings.Replace(string(got), "{", `{"theme":"new",`, 1)
	got, err = WithoutPiPackage([]byte(changed), []byte(before), name, beta)
	same(got, err, `{"theme":"new","packages":["../x",{"source":"npm:@ygncode/pi-web@1.0.0","skills":[]}]}`)

	for _, entries := range []string{`"npm:@ygncode/pi-web@1.0.1"`, `"npm:@ygncode/pi-web@^1.0.0"`, `"npm:@ygncode/pi-web@1.0.0","npm:@ygncode/pi-web"`} {
		if _, err := WithPiPackage([]byte(`{"packages":[`+entries+`]}`), name, beta, "1.0.0"); !errors.Is(err, ErrPinned) {
			t.Errorf("%s: %v", entries, err)
		}
	}
}

func TestWithNpmPackage(t *testing.T) {
	const staged = `{"packages":{"":{"dependencies":{"a":"b"}},"node_modules/@y/w":{"version":"2.0.0"},"node_modules/@y/w/node_modules/q":{"version":"9.0.0"}}}`
	manifest, lock, err := WithNpmPackage(
		[]byte(`{"name":"pi-extensions","allowScripts":{"x":true},"dependencies":{"other":"^1.0.0","@y/w":"^1.0.0"}}`),
		[]byte(`{"lockfileVersion":3,"packages":{"":{"dependencies":{"other":"^1.0.0","@y/w":"^1.0.0"}},"node_modules/@y/w":{"version":"1.0.0"},"node_modules/@y/w/node_modules/gone":{},"node_modules/@y/w2":{"version":"5.0.0"},"node_modules/other":{"version":"1.0.0"}}}`),
		[]byte(staged), "@y/w")
	if err != nil {
		t.Fatal(err)
	}
	same := func(got []byte, want string) {
		t.Helper()
		var a, b any
		if json.Unmarshal(got, &a) != nil || json.Unmarshal([]byte(want), &b) != nil || !reflect.DeepEqual(a, b) {
			t.Errorf("got %s\nwant %s", got, want)
		}
	}
	same(manifest, `{"name":"pi-extensions","allowScripts":{"x":true},"dependencies":{"other":"^1.0.0","@y/w":"^2.0.0"}}`)
	same(lock, `{"lockfileVersion":3,"packages":{"":{"dependencies":{"other":"^1.0.0","@y/w":"^2.0.0"}},"node_modules/@y/w":{"version":"2.0.0"},"node_modules/@y/w/node_modules/q":{"version":"9.0.0"},"node_modules/@y/w2":{"version":"5.0.0"},"node_modules/other":{"version":"1.0.0"}}}`)

	if _, lock, err := WithNpmPackage([]byte(`{}`), nil, []byte(staged), "@y/w"); err != nil || lock != nil {
		t.Errorf("a user without a lock got %s, %v", lock, err)
	}
	for why, tc := range map[string][3]string{
		"outside":      {`{}`, `{"packages":{}}`, strings.Replace(staged, "/w/node_modules/q", "/q", 1)},
		"old npm":      {`{}`, `{"dependencies":{}}`, staged},
		"not in the":   {`{}`, `{"packages":{}}`, `{"packages":{}}`},
		"package.json": {`{`, `{"packages":{}}`, staged},
	} {
		if _, _, err := WithNpmPackage([]byte(tc[0]), []byte(tc[1]), []byte(tc[2]), "@y/w"); err == nil || !strings.Contains(err.Error(), why) {
			t.Errorf("err = %v, want %q", err, why)
		}
	}
}

func TestWithoutPiPackage(t *testing.T) {
	const name, beta = "@ygncode/pi-web", "npm:@ygncode/pi-web@beta"
	for title, tc := range map[string]struct{ settings, want string }{
		"only that one":       {`{"a":1,"packages":["npm:@ygncode/pi-web@beta"]}`, "{\n  \"a\": 1\n}\n"},
		"others stay":         {`{"packages":["../x","npm:@ygncode/pi-web@beta"]}`, "{\n  \"packages\": [\n    \"../x\"\n  ]\n}\n"},
		"with a filter":       {`{"packages":[{"source":"npm:@ygncode/pi-web@beta","skills":[]}]}`, "{}\n"},
		"gone already":        {`{"packages":["../x"]}`, `{"packages":["../x"]}`},
		"no list":             {`{}`, `{}`},
		"a version":           {`{"packages":["npm:@ygncode/pi-web@1.0.0"]}`, ""},
		"no version":          {`{"packages":["npm:@ygncode/pi-web"]}`, ""},
		"a similar name":      {`{"packages":["npm:@ygncode/pi-web-x"]}`, `{"packages":["npm:@ygncode/pi-web-x"]}`},
		"settings are broken": {`{`, ""},
	} {
		got, err := WithoutPiPackage([]byte(tc.settings), nil, name, beta)
		if string(got) != tc.want || (err != nil) != (tc.want == "") {
			t.Errorf("%s: %q, %v; want %q", title, got, err, tc.want)
		}
	}
}

func TestOtherPiWeb(t *testing.T) {
	agentDir := t.TempDir()
	for folder, name := range map[string]string{
		"clones/mine":               "@ygncode/pi-web",
		"clones/remote":             "@ygncode/pi-remote",
		"clones/else":               "something",
		"git/example.com/me/forked": "@ygncode/pi-web",
	} {
		path := filepath.Join(agentDir, folder)
		if err := os.MkdirAll(path, 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(filepath.Join(path, "package.json"), []byte(`{"name":"`+name+`"}`), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	for source, want := range map[string]bool{
		"npm:@ygncode/pi-web@beta":               false,
		"npm:@ygncode/pi-remote":                 false,
		"npm:@me/pi-web":                         true,
		"npm:pi-web-tools":                       false,
		"git:github.com/ygncode/pi-web":          true,
		"git:github.com/ygncode/pi-web@main":     true,
		"https://github.com/me/pi-web.git":       true,
		"git:git@github.com:me/pi-remote":        true,
		"git:github.com/ygncode/pi-automation":   false,
		"git:example.com/me/forked":              true,
		"git:git@example.com:me/forked@v1":       true,
		"ssh://git@example.com:22/me/forked.git": true,
		"clones/mine":                            true,
		"./clones/mine/.pi/extensions/pi-ask.ts": true,
		"clones/remote":                          true,
		"clones/else":                            false,
		"clones/gone":                            false,
		filepath.Join(agentDir, "clones/mine"):   true,
	} {
		settings, _ := json.Marshal(map[string]any{"packages": []any{"npm:other", map[string]any{"source": source, "skills": []string{}}}})
		if got := OtherPiWeb(settings, agentDir); (got == source) != want || got != "" && got != source {
			t.Errorf("%s: %q, want it found: %v", source, got, want)
		}
	}
}
