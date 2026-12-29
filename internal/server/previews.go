package server

import (
	"context"
	"errors"
	"fmt"
	"net"
	"net/http"
	"os"
	"strconv"
	"strings"
	"sync"
	"time"

	"pi-web/internal/preview"
)

const (
	maxPreviewTitle  = 100
	previewProbeTime = time.Second
)

// SetPreviews connects the previews of running apps. Call it before serving;
// without it the API answers 404.
func (s *Server) SetPreviews(previews *preview.Manager) { s.previews = previews }

type previewItem struct {
	preview.Preview
	// URL replaces the tailnet address with the one for this visitor. The cookie
	// belongs to a hostname, so the preview must be opened under the same one.
	URL     string `json:"url"`
	Running bool   `json:"running"`
}

func (s *Server) handleGetPreviews(w http.ResponseWriter, r *http.Request) {
	if s.previews == nil {
		http.NotFound(w, r)
		return
	}
	s.writePreviews(w, r)
}

func (s *Server) handleUpdatePreviews(w http.ResponseWriter, r *http.Request) {
	if s.previews == nil {
		http.NotFound(w, r)
		return
	}
	var body struct {
		Action    string `json:"action"`
		On        bool   `json:"on"`
		AppPort   int    `json:"appPort"`
		Title     string `json:"title"`
		SessionID string `json:"sessionId"`
	}
	if !decodeJSONBody(w, r, &body) {
		return
	}
	// A visitor who leaves must not stop halfway what changes the addresses.
	ctx := context.WithoutCancel(r.Context())
	var err error
	switch body.Action {
	case "switch":
		err = s.previews.Switch(ctx, body.On)
	case "open":
		title := []rune(strings.TrimSpace(body.Title))
		_, err = s.previews.Open(ctx, preview.Preview{
			AppPort:   body.AppPort,
			Title:     string(title[:min(len(title), maxPreviewTitle)]),
			SessionID: body.SessionID,
		})
	case "close":
		err = s.previews.Close(ctx, body.AppPort)
	case "close-all":
		err = s.previews.CloseAll(ctx)
	default:
		writeJSONError(w, http.StatusBadRequest, "unknown action")
		return
	}
	switch {
	case errors.Is(err, preview.ErrSwitchOff):
		writeJSONError(w, http.StatusForbidden, err.Error())
	case errors.Is(err, preview.ErrBadPort), errors.Is(err, preview.ErrOwnPort):
		writeJSONError(w, http.StatusBadRequest, err.Error())
	case err != nil:
		writeJSONError(w, http.StatusInternalServerError, err.Error())
	default:
		s.writePreviews(w, r)
	}
}

func (s *Server) writePreviews(w http.ResponseWriter, r *http.Request) {
	list := s.previews.List()
	items := make([]previewItem, len(list))
	ctx, cancel := context.WithTimeout(r.Context(), previewProbeTime)
	defer cancel()
	var probes sync.WaitGroup
	for i, p := range list {
		items[i] = previewItem{Preview: p, URL: previewURL(p, r.Host)}
		probes.Go(func() { items[i].Running = preview.Answers(ctx, p.AppPort) })
	}
	probes.Wait()
	writeJSON(w, 0, map[string]any{
		"on":       s.previews.IsOn(),
		"tailnet":  s.previews.ReachesTailnet(),
		"previews": items,
	})
}

func previewURL(p preview.Preview, host string) string {
	hostname, _, err := net.SplitHostPort(host)
	if err != nil {
		hostname = host
	}
	if hostname == "localhost" || hostname == "127.0.0.1" {
		return "http://" + net.JoinHostPort(hostname, strconv.Itoa(p.Port))
	}
	return p.URL
}

// closeSessionPreviews closes what a session opened when it is put away.
func (s *Server) closeSessionPreviews(id string) {
	if s.previews == nil {
		return
	}
	if err := s.previews.CloseSession(context.Background(), id); err != nil {
		fmt.Fprintf(os.Stderr, "close previews of %s: %v\n", id, err)
	}
}
