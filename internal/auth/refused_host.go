package auth

import (
	"fmt"
	"html/template"
	"net/http"
	"os"
	"strings"
	"sync"
)

// maxRefusedHosts bounds the log: whoever reaches the server can make up names.
const maxRefusedHosts = 20

type refusedHosts struct {
	mu   sync.Mutex
	seen map[string]bool
}

// isNew reports whether host was not refused before and belongs in the log.
func (h *refusedHosts) isNew(host string) bool {
	h.mu.Lock()
	defer h.mu.Unlock()
	if h.seen[host] || len(h.seen) >= maxRefusedHosts {
		return false
	}
	if h.seen == nil {
		h.seen = make(map[string]bool)
	}
	h.seen[host] = true
	return true
}

// It loads nothing, because everything else is refused under this name too.
var refusedHostPage = template.Must(template.New("refused-host").Parse(`<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>pi-web does not know this address</title>
<style>
:root { color-scheme: light dark }
body { max-width: 34rem; margin: 15vh auto 0; padding: 0 1.5rem; font: 1rem/1.6 system-ui, sans-serif; overflow-wrap: anywhere }
h1 { font-size: 1.4rem; line-height: 1.3 }
</style>
<h1>pi-web does not know this address</h1>
<p>{{.Reason}}</p>
<p>What you can do:</p>
<ul>
<li>{{.Instead}}</li>
<li>To use any name, set <code>PI_WEB_TOKEN</code> on that computer and restart pi-web.</li>
</ul>
</html>
`))

// refuseHost says what to do to someone who really uses the name of r.
func (a *Middleware) refuseHost(w http.ResponseWriter, r *http.Request) {
	host := normalizeHostname(r.Host)
	reason := fmt.Sprintf("This pi-web runs without a token and does not know the name %q. "+
		"A website could have pointed that name here, so pi-web refuses it.", host)
	instead := "Open pi-web by the computer's IP address."
	if !a.otherDevices {
		instead = "Open pi-web as localhost, on its own computer."
	}
	message := reason + "\n" + instead + " Or, to use any name, set PI_WEB_TOKEN there and restart pi-web."
	if a.refusedHosts.isNew(host) {
		fmt.Fprintln(os.Stderr, strings.ReplaceAll(message, "\n", " "))
	}
	if !strings.Contains(r.Header.Get("Accept"), "text/html") {
		http.Error(w, message, http.StatusForbidden)
		return
	}
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.Header().Set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'")
	w.WriteHeader(http.StatusForbidden)
	_ = refusedHostPage.Execute(w, struct{ Reason, Instead string }{reason, instead})
}
