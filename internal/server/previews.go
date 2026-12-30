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
		// Show and Path come from pi: the page of its session brings the app up.
		Show bool   `json:"show"`
		Path string `json:"path"`
	}
	if !decodeJSONBody(w, r, &body) {
		return
	}
	var err error
	switch body.Action {
	case "switch":
		err = s.previews.Switch(body.On)
	case "open":
		title := []rune(strings.TrimSpace(body.Title))
		// A visitor who leaves does not cancel what was asked for.
		err = s.previews.Open(context.WithoutCancel(r.Context()), preview.Preview{
			AppPort:   body.AppPort,
			Title:     string(title[:min(len(title), maxPreviewTitle)]),
			SessionID: body.SessionID,
		})
	case "close":
		err = s.previews.Close(body.AppPort)
	case "close-all":
		err = s.previews.CloseAll()
	default:
		writeJSONError(w, http.StatusBadRequest, "unknown action")
		return
	}
	// The page translates the codes.
	refuse := func(status int, code string) {
		writeJSON(w, status, map[string]string{"error": err.Error(), "code": code})
	}
	switch {
	case err == nil:
		s.notifyPreviewsChanged()
		if body.Action == "open" && body.Show {
			s.showPreview(body.SessionID, body.AppPort, body.Path)
		}
		s.writePreviews(w, r)
	case errors.Is(err, preview.ErrSwitchOff):
		refuse(http.StatusForbidden, "off")
	case errors.Is(err, preview.ErrBadPort):
		refuse(http.StatusBadRequest, "bad_port")
	case errors.Is(err, preview.ErrOwnPort):
		refuse(http.StatusBadRequest, "own_port")
	case errors.Is(err, preview.ErrNoPort):
		refuse(http.StatusConflict, "no_port")
	case body.Action == "open":
		refuse(http.StatusBadGateway, "address")
	default:
		writeJSONError(w, http.StatusInternalServerError, err.Error())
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

// notifyPreviewsChanged makes open pages fetch the list again: its addresses
// depend on the visitor.
func (s *Server) notifyPreviewsChanged() {
	if msg, err := formatSSEJSONEvent("previews", struct{}{}); err == nil {
		s.broadcast(globalSessID, msg)
	}
}

// showPreview brings an app up on the open pages of a session.
func (s *Server) showPreview(sessionID string, appPort int, path string) {
	payload := map[string]any{"sessionId": sessionID, "appPort": appPort, "path": path}
	if msg, err := formatSSEJSONEvent("show-preview", payload); err == nil {
		s.broadcast(globalSessID, msg)
	}
}

// closeSessionPreviews closes what a session opened when it is put away.
func (s *Server) closeSessionPreviews(id string) {
	if s.previews == nil {
		return
	}
	if err := s.previews.CloseSession(id); err != nil {
		fmt.Fprintf(os.Stderr, "close previews of %s: %v\n", id, err)
	}
	s.notifyPreviewsChanged()
}
