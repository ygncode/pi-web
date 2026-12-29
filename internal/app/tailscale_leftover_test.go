package app

import (
	"context"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestTailscaleWithoutToken(t *testing.T) {
	const ownRule = `{"TCP":{"31415":{"HTTPS":true}},"Web":{"mini.tailnet.ts.net:31415":{"Handlers":{"/":{"Proxy":"http://127.0.0.1:31415"}}}}}`
	const refused = "Tailscale still publishes https://mini.tailnet.ts.net:31415 "
	const remove = "run: tailscale serve --https=31415 off"
	for _, tc := range []struct {
		name, status string
		anyHost      bool
		want         []string // empty for no message
	}{
		{name: "nothing published", status: `{}`},
		{name: "an earlier start's address", status: ownRule, want: []string{refused, remove}},
		{name: "insecure", status: ownRule, anyHost: true, want: []string{"WARNING", "https://mini.tailnet.ts.net:31415", remove}},
		{name: "the port leads elsewhere", status: strings.ReplaceAll(ownRule, "127.0.0.1:31415", "127.0.0.1:9000")},
		{name: "another computer", status: strings.ReplaceAll(ownRule, "127.0.0.1:31415", "192.168.1.9:31415")},
		{name: "the user's own port and name", status: strings.ReplaceAll(strings.ReplaceAll(ownRule, "127.0.0.1", "localhost"), "ts.net:31415", "ts.net:443"),
			want: []string{"https://mini.tailnet.ts.net:443 ", "run: tailscale serve --https=443 off"}},
		{name: "plain HTTP", status: strings.ReplaceAll(ownRule, "HTTPS", "HTTP"),
			want: []string{"http://mini.tailnet.ts.net:31415 ", "run: tailscale serve --http=31415 off"}},
		{name: "shared with other paths", status: strings.ReplaceAll(ownRule, `"Handlers":{`, `"Handlers":{"/files":{"Path":"/srv"},`),
			want: []string{refused, "see: tailscale serve status"}},
		{name: "raw TCP forward", status: `{"TCP":{"5000":{"TCPForward":"127.0.0.1:31415"}}}`, want: []string{"WARNING", "TCP port 5000"}},
		{name: "raw TCP forward elsewhere", status: `{"TCP":{"31415":{"TCPForward":"127.0.0.1:9000"}}}`},
		{name: "unreadable", status: `not running`},
	} {
		t.Run(tc.name, func(t *testing.T) {
			dir := t.TempDir()
			calls := filepath.Join(dir, "calls")
			writeFakeTailscale(t, dir, `#!/bin/sh
printf '%s\n' "$*" >> "`+calls+`"
printf '%s\n' '`+tc.status+`'
`)
			got := tailscaleWithoutToken(context.Background(), "31415", tc.anyHost)
			if (got == "") != (len(tc.want) == 0) {
				t.Errorf("message = %q", got)
			}
			for _, part := range tc.want {
				if !strings.Contains(got, part) {
					t.Errorf("message lacks %q: %s", part, got)
				}
			}
			if strings.Contains(got, "WARNING") != (len(tc.want) > 0 && tc.want[0] == "WARNING") {
				t.Errorf("warning = %q", got)
			}
			if log, _ := os.ReadFile(calls); string(log) != "serve status --json\n" {
				t.Errorf("tailscale calls = %q, want only the status", log)
			}
		})
	}
}
