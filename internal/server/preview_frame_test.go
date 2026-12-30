package server

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"pi-web/internal/preview"
)

func TestPreviewFrameShowsOnlyOpenPreviews(t *testing.T) {
	mux := previewMux(t)
	const local = "127.0.0.1:31415"
	get := func(target string) *httptest.ResponseRecorder {
		r := httptest.NewRequest(http.MethodGet, target, nil)
		r.Host = local
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, r)
		return rec
	}
	if rec := get("/preview-frame?port=5173"); rec.Code != http.StatusNotFound {
		t.Fatalf("while off: %d", rec.Code)
	}
	callPreviews(t, mux, local, `{"action":"switch","on":true}`)
	callPreviews(t, mux, local, `{"action":"open","appPort":5173}`)
	if rec := get("/preview-frame?port=3000"); rec.Code != http.StatusNotFound {
		t.Fatalf("a port that is not open: %d", rec.Code)
	}
	rec := get("/preview-frame?port=5173&path=/a%3Fx%3D%22%3E%3Cscript%3E")
	body := rec.Body.String()
	if rec.Code != http.StatusOK || !strings.Contains(body, `src="http://127.0.0.1:304`) || strings.Contains(body, "<script>") {
		t.Fatalf("%d %s", rec.Code, body)
	}
	if strings.Contains(body, "allow-top-navigation") {
		t.Error("the app may move the user to another page")
	}
	policy := rec.Header().Get("Content-Security-Policy")
	if !strings.Contains(policy, "frame-ancestors 'self'") || !strings.Contains(policy, "default-src 'none'") || !strings.Contains(policy, "frame-src http://127.0.0.1:304") {
		t.Errorf("policy = %q", policy)
	}
}

func TestPreviewAddressStaysOnThePreview(t *testing.T) {
	p := preview.Preview{Port: 31420, URL: "https://mini.example.ts.net:31420"}
	for path, want := range map[string]string{
		"":                      p.URL + "/",
		"/trails?max=8#list":    p.URL + "/trails?max=8#list",
		"//evil.example/x":      p.URL + "/x",
		"https://evil.example/": p.URL + "/",
		"javascript:alert(1)":   p.URL + "/",
		"@evil.example":         p.URL + "/@evil.example",
	} {
		if got := previewAddress(p, "mini.example.ts.net:31415", path).String(); got != want {
			t.Errorf("%q became %q, want %q", path, got, want)
		}
	}
	if got := previewAddress(preview.Preview{Port: 31420}, "192.168.1.5:31415", "/"); got != nil {
		t.Errorf("without an address for this visitor: %q", got)
	}
}
