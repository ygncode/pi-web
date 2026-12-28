package server

import (
	"net/http"
	"strings"
	"testing"
)

func TestArtifactPreviewFrameCannotConnect(t *testing.T) {
	mux, _ := modeMux(t, false)
	w := get(mux, "/artifact-preview", nil)
	if w.Code != http.StatusOK {
		t.Fatalf("status = %d: a file that reloads itself sends no cookie", w.Code)
	}
	policy := w.Header().Get("Content-Security-Policy")
	for _, want := range []string{"sandbox allow-scripts;", "default-src 'none'", "form-action 'none'", "frame-ancestors 'self'"} {
		if !strings.Contains(policy, want) {
			t.Errorf("policy %q lacks %q", policy, want)
		}
	}
	if strings.Contains(policy, "allow-same-origin") {
		t.Errorf("policy %q gives the file pi-web's origin", policy)
	}
	for name, want := range map[string]string{"Connection-Allowlist": "(response-origin)", "X-DNS-Prefetch-Control": "off"} {
		if got := w.Header().Get(name); got != want {
			t.Errorf("%s = %q, want %q", name, got, want)
		}
	}
}
