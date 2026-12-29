package app

import (
	"context"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"pi-web/internal/auth"
	"pi-web/internal/preview"
)

func TestPreviewsArePublishedOnlyWithTailscale(t *testing.T) {
	for _, tailscale := range []bool{true, false} {
		dir := t.TempDir()
		logPath := filepath.Join(dir, "tailscale-args.log")
		writeFakeTailscale(t, dir, `#!/bin/sh
case "$*" in
"status --json") printf '%s\n' '{"BackendState":"Running","Self":{"DNSName":"mini.example.ts.net."}}' ;;
"serve status --json")
  if [ -f "`+logPath+`" ]; then
    port=$(sed -n '1s/.*--https=\([0-9]*\) .*/\1/p' "`+logPath+`")
    printf '{"TCP":{"%s":{"HTTPS":true}},"Web":{"mini.example.ts.net:%s":{"Handlers":{"/":{"Proxy":"http://127.0.0.1:%s"}}}}}\n' $port $port $port
  else printf '{}\n'; fi ;;
*) printf '%s\n' "$*" >> "`+logPath+`" ;;
esac
`)
		ctx := context.Background()
		previews := newPreviews(dir, "30500", false, tailscale, auth.New("dummy-token"), nil)
		if err := previews.Switch(true); err != nil {
			t.Fatal(err)
		}
		if err := previews.Open(ctx, preview.Preview{AppPort: 5173}); err != nil {
			t.Fatal(err)
		}
		opened := previews.List()[0]
		if err := previews.Shutdown(ctx); err != nil {
			t.Fatal(err)
		}
		log, _ := os.ReadFile(logPath)
		if !tailscale {
			if opened.URL != "" || len(log) != 0 {
				t.Errorf("published without Tailscale: %q %s", opened.URL, log)
			}
			continue
		}
		lines := strings.Split(strings.TrimSpace(string(log)), "\n")
		if opened.URL == "" || len(lines) != 2 || !strings.HasPrefix(lines[0], "serve --bg --https=305") || !strings.HasSuffix(lines[1], " off") {
			t.Errorf("url = %q, commands = %q", opened.URL, lines)
		}
	}
}
