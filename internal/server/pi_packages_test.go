package server

import (
	"os"
	"path/filepath"
	"testing"
)

func TestPiPackageSource(t *testing.T) {
	const name, beta = "@ygncode/pi-web", "npm:@ygncode/pi-web@beta"
	for title, tc := range map[string]struct{ before, previous, set, after string }{
		"a pinned entry follows the channel": {
			`{"theme":"a<b","packages":["../x","npm:@ygncode/pi-web@0.0.1-beta.52","npm:other"],"last":1}`,
			"npm:@ygncode/pi-web@0.0.1-beta.52", beta,
			"{\n  \"theme\": \"a<b\",\n  \"packages\": [\n    \"../x\",\n    \"npm:@ygncode/pi-web@beta\",\n    \"npm:other\"\n  ],\n  \"last\": 1\n}\n",
		},
		"filters of the user stay": {
			`{"packages":[{"source":"npm:@ygncode/pi-web","extensions":["!x"]}]}`, "npm:@ygncode/pi-web", beta,
			"{\n  \"packages\": [\n    {\n      \"source\": \"npm:@ygncode/pi-web@beta\",\n      \"extensions\": [\n        \"!x\"\n      ]\n    }\n  ]\n}\n",
		},
		"no entry":            {`{}`, "", beta, "{\n  \"packages\": [\n    \"npm:@ygncode/pi-web@beta\"\n  ]\n}\n"},
		"no file":             {"", "", beta, "{\n  \"packages\": [\n    \"npm:@ygncode/pi-web@beta\"\n  ]\n}\n"},
		"removed":             {`{"packages":["npm:@ygncode/pi-web@beta"]}`, beta, "", "{\n  \"packages\": []\n}\n"},
		"already right":       {`{"packages":["npm:@ygncode/pi-web@beta"]}`, beta, beta, `{"packages":["npm:@ygncode/pi-web@beta"]}`},
		"another one is left": {`{"packages":["npm:@ygncode/pi-web-x@1"]}`, "", "", `{"packages":["npm:@ygncode/pi-web-x@1"]}`},
	} {
		t.Run(title, func(t *testing.T) {
			path := filepath.Join(t.TempDir(), "settings.json")
			if tc.before != "" {
				if err := os.WriteFile(path, []byte(tc.before), 0o600); err != nil {
					t.Fatal(err)
				}
			}
			if got, err := PiPackageSource(path, name); err != nil || got != tc.previous {
				t.Fatalf("source = %q, %v; want %q", got, err, tc.previous)
			}
			if err := SetPiPackageSource(path, name, tc.set); err != nil {
				t.Fatal(err)
			}
			if got, _ := os.ReadFile(path); string(got) != tc.after {
				t.Errorf("file is\n%s\nwant\n%s", got, tc.after)
			}
		})
	}
}

func TestPiPackageSourceLeavesABrokenFileAlone(t *testing.T) {
	path := filepath.Join(t.TempDir(), "settings.json")
	for _, content := range []string{`{"packages":`, `{"packages":"x"}`} {
		if err := os.WriteFile(path, []byte(content), 0o600); err != nil {
			t.Fatal(err)
		}
		if err := SetPiPackageSource(path, "@ygncode/pi-web", "npm:@ygncode/pi-web@beta"); err == nil {
			t.Errorf("%s: no error", content)
		}
		if got, _ := os.ReadFile(path); string(got) != content {
			t.Errorf("the file was changed to %s", got)
		}
	}
}
