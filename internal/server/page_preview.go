package server

import (
	"crypto/rand"
	"encoding/json"
	"net/http"
	"net/url"
	"path"
	"strings"
	"sync"
	"time"

	"pi-web/internal/files"
	"pi-web/internal/machines"
)

const (
	pagePreviewPath = "/page/"
	// The Artifacts tab renews it while the page is open, see renew.
	pagePreviewTime = 15 * time.Minute
	maxPagePreviews = 200
)

// pagePreviewPolicy gives a page an origin of its own, in the frame and in a tab: its
// scripts run and load what they want, but have no part in pi-web. No other website can
// show it. A page in its own origin counts as another one, so it cannot frame a second.
const pagePreviewPolicy = "frame-ancestors 'self'; sandbox allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-downloads"

// PagePreview returns the policy of such pages and the types of their files by
// extension, for the piremotecontrol website, which serves them the same way.
func PagePreview() (policy string, types map[string]string) {
	return pagePreviewPolicy, files.PageTypes()
}

// pagePreview is an HTML file whose folder can be read with the key in its address.
type pagePreview struct {
	key, machine, session, page string
	ends                        time.Time
}

type pagePreviews struct {
	mu   sync.Mutex
	list []pagePreview // the oldest first
}

// renew gives an open preview more time. False when it has ended.
func (p *pagePreviews) renew(key string, now time.Time) bool {
	p.mu.Lock()
	defer p.mu.Unlock()
	for i, preview := range p.list {
		if preview.key == key && now.Before(preview.ends) {
			p.list[i].ends = now.Add(pagePreviewTime)
			return true
		}
	}
	return false
}

func (p *pagePreviews) add(preview pagePreview) string {
	p.mu.Lock()
	defer p.mu.Unlock()
	if len(p.list) >= maxPagePreviews {
		p.list = p.list[1:]
	}
	preview.key = rand.Text()
	p.list = append(p.list, preview)
	return preview.key
}

func (p *pagePreviews) find(key string, now time.Time) (pagePreview, bool) {
	p.mu.Lock()
	defer p.mu.Unlock()
	for _, preview := range p.list {
		if preview.key == key && now.Before(preview.ends) {
			return preview, true
		}
	}
	return pagePreview{}, false
}

// handleOpenPagePreview gives an HTML file an address under which it works as a page.
// The page has its own origin, so its requests have no cookie. The key stands for the
// user who opened it, and reaches only the folder of that page.
func (s *Server) handleOpenPagePreview(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	if r.Method != http.MethodPost {
		w.Header().Set("Allow", "POST")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	var body struct{ Machine, ID, Path, Renew string }
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 64<<10)).Decode(&body); err != nil ||
		body.Machine != "" && !machines.ValidID(body.Machine) {
		writeJSONError(w, http.StatusBadRequest, "invalid page")
		return
	}
	if body.Renew != "" {
		key, _, _ := strings.Cut(strings.TrimPrefix(body.Renew, pagePreviewPath), "/")
		if !s.pagePreviews.renew(key, time.Now()) {
			writeJSONError(w, http.StatusNotFound, "page unavailable")
			return
		}
		writeJSON(w, http.StatusOK, map[string]string{"url": body.Renew})
		return
	}
	preview := pagePreview{machine: body.Machine, session: body.ID, page: body.Path, ends: time.Now().Add(pagePreviewTime)}
	found := answerStatus{header: http.Header{}}
	s.servePageFile(&found, r, preview, http.MethodHead, "")
	if found.status != http.StatusOK {
		writeJSONError(w, http.StatusNotFound, "page unavailable")
		return
	}
	name := path.Base(strings.ReplaceAll(body.Path, `\`, "/"))
	writeJSON(w, http.StatusOK, map[string]string{"url": pagePreviewPath + s.pagePreviews.add(preview) + "/" + url.PathEscape(name)})
}

// handlePagePreview serves /page/<key>/<file>, without auth: see above.
func (s *Server) handlePagePreview(w http.ResponseWriter, r *http.Request) {
	header := w.Header()
	header.Set("Content-Security-Policy", pagePreviewPolicy)
	header.Set("X-Content-Type-Options", "nosniff")
	header.Set("Referrer-Policy", "no-referrer")
	header.Set("Cache-Control", "no-store")
	key, rel, _ := strings.Cut(strings.TrimPrefix(r.URL.Path, pagePreviewPath), "/")
	preview, ok := s.pagePreviews.find(key, time.Now())
	if !ok || rel == "" || r.Method != http.MethodGet && r.Method != http.MethodHead {
		http.Error(w, "This preview is closed. Open it again in pi-web.", http.StatusNotFound)
		return
	}
	// Fonts, modules and fetch() of an origin of its own need this. An ordinary
	// website has a name for its origin and cannot read an answer; a sandboxed frame of one
	// can, if it has the key.
	header.Set("Access-Control-Allow-Origin", "null")
	s.servePageFile(&pageWriter{ResponseWriter: w, mediaType: files.PageType(rel)}, r, preview, r.Method, rel)
}

// servePageFile asks the machine of the session for a file, as its page would.
func (s *Server) servePageFile(w http.ResponseWriter, r *http.Request, preview pagePreview, method, rel string) {
	query := url.Values{"id": {preview.session}, "page": {preview.page}}
	if rel != "" {
		query.Set("file", rel)
	}
	target := &url.URL{Path: "/api/page-file", RawQuery: query.Encode()}
	serve := s.handlePageFile
	if preview.machine != "" {
		target.Path = "/m/" + preview.machine + target.Path
		serve = s.handleMachine
	}
	req, err := http.NewRequestWithContext(r.Context(), method, target.String(), nil)
	if err != nil {
		http.Error(w, "invalid page", http.StatusBadRequest)
		return
	}
	if asked := r.Header.Get("Range"); asked != "" {
		req.Header.Set("Range", asked)
	}
	serve(w, req)
}

// answerStatus keeps only the status of an answer.
type answerStatus struct {
	header http.Header
	status int
}

func (a *answerStatus) Header() http.Header { return a.header }

func (a *answerStatus) WriteHeader(status int) {
	if a.status == 0 && status >= 200 {
		a.status = status
	}
}

func (a *answerStatus) Write(p []byte) (int, error) {
	a.WriteHeader(http.StatusOK)
	return len(p), nil
}

// pageWriter lets only the length and place of the bytes through, and names the type.
type pageWriter struct {
	http.ResponseWriter
	mediaType string
	header    http.Header
	wrote     bool
}

func (w *pageWriter) Header() http.Header {
	if w.header == nil {
		w.header = http.Header{}
	}
	return w.header
}

func (w *pageWriter) WriteHeader(status int) {
	if w.wrote || status < 200 {
		return
	}
	w.wrote = true
	header := w.ResponseWriter.Header()
	for _, name := range []string{"Accept-Ranges", "Content-Length", "Content-Range"} {
		if value := w.Header().Get(name); value != "" {
			header.Set(name, value)
		}
	}
	header.Set("Content-Type", w.mediaType)
	if status >= 400 {
		header.Set("Content-Type", "text/plain; charset=utf-8")
	}
	w.ResponseWriter.WriteHeader(status)
}

func (w *pageWriter) Write(p []byte) (int, error) {
	w.WriteHeader(http.StatusOK)
	return w.ResponseWriter.Write(p)
}

func (w *pageWriter) Flush() {
	if flusher, ok := w.ResponseWriter.(http.Flusher); ok {
		flusher.Flush()
	}
}
