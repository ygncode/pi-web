package server

import (
	"html/template"
	"net/http"
	"net/url"
	"strconv"

	"pi-web/internal/preview"
)

// previewFramePage holds the frame with the app. pi-web's own pages may frame
// only pi-web (see handleAppShell), so they frame this page, which has a policy
// of its own. The sandbox keeps the app from moving the user to another page.
var previewFramePage = template.Must(template.New("preview").Parse(`<!doctype html>
<style>html,body,iframe{display:block;width:100%;height:100%;margin:0;border:0}</style>
<iframe src="{{.}}" sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads"></iframe>`))

// handlePreviewFrame shows the open preview of an app port at a path. It never
// opens one, and takes no address from the caller.
func (s *Server) handlePreviewFrame(w http.ResponseWriter, r *http.Request) {
	appPort, _ := strconv.Atoi(r.URL.Query().Get("port"))
	var address *url.URL
	if s.previews != nil {
		for _, p := range s.previews.List() {
			if p.AppPort == appPort {
				address = previewAddress(p, r.Host, r.URL.Query().Get("path"))
			}
		}
	}
	header := w.Header()
	header.Set("Cache-Control", "no-store")
	policy := "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'self'"
	if address == nil {
		header.Set("Content-Security-Policy", policy)
		http.Error(w, "This preview is not open.", http.StatusNotFound)
		return
	}
	header.Set("Content-Security-Policy", policy+"; frame-src "+address.Scheme+"://"+address.Host)
	header.Set("Content-Type", "text/html; charset=utf-8")
	_ = previewFramePage.Execute(w, address.String())
}

// previewAddress adds only the path, query and fragment of `path`, never a host.
// It returns nil when this visitor cannot reach the preview.
func previewAddress(p preview.Preview, host, path string) *url.URL {
	address, err := url.Parse(previewURL(p, host))
	if err != nil || address.Host == "" {
		return nil
	}
	address.Path = "/"
	if wanted, err := url.Parse(path); err == nil && wanted.Path != "" {
		address.Path, address.RawPath = wanted.Path, wanted.RawPath
		address.RawQuery, address.Fragment = wanted.RawQuery, wanted.Fragment
	}
	return address
}
