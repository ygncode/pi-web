package server

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"os"
	"strings"
	"time"

	"pi-web/internal/machines"
)

const (
	tailscaleNameTimeout = time.Second
	// machineInfoTimeout must stay well below machines.CheckTimeout, or a slow
	// pi makes the whole machine look offline to its hub.
	machineInfoTimeout = 1500 * time.Millisecond
	// machineModelsTimeout outlasts the models callback's own limit, so an
	// answer that comes after the response still counts for the next one.
	machineModelsTimeout = 15 * time.Second
)

// machineView is a machine as the browser sees it: never with its token.
type machineView struct {
	ID      string          `json:"id"`
	Name    string          `json:"name"`
	URL     string          `json:"url"`
	Status  machines.Status `json:"status"`
	Version string          `json:"version"`
}

// handleMachines lists (GET), adds or updates (POST) and removes (DELETE) the
// hub's machines.
func (s *Server) handleMachines(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		s.listMachines(w, r)
	case http.MethodPost:
		s.saveMachine(w, r)
	case http.MethodDelete:
		if err := s.machines.Remove(r.URL.Query().Get("id")); err != nil {
			writeMachineError(w, err)
			return
		}
		s.machinePushesChanged()
		writeJSON(w, 0, map[string]any{"ok": true})
	default:
		w.Header().Set("Allow", "GET, POST, DELETE")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
	}
}

func (s *Server) listMachines(w http.ResponseWriter, r *http.Request) {
	list, err := s.machines.List()
	if err != nil {
		writeMachineError(w, err)
		return
	}
	views := make([]machineView, len(list))
	for i, result := range machines.CheckAll(r.Context(), list) {
		m := list[i]
		views[i] = machineView{ID: m.ID, Name: m.Name, URL: m.URL, Status: result.Status, Version: result.Version}
	}
	writeJSON(w, 0, map[string]any{
		"self":      map[string]string{"name": s.machineName(r.Context())},
		"machines":  views,
		"workspace": s.workspaceView(),
	})
}

func (s *Server) saveMachine(w http.ResponseWriter, r *http.Request) {
	// Updates too: a new URL and token turn an entry into another machine.
	if !s.auth.Enabled() {
		writeJSONError(w, http.StatusForbidden, "set PI_WEB_TOKEN on this pi-web before adding or changing machines")
		return
	}
	var input machines.Machine
	if !decodeJSONBody(w, r, &input) {
		return
	}
	saved, err := s.machines.Save(input)
	if err != nil {
		writeMachineError(w, err)
		return
	}
	s.machinePushesChanged()
	writeJSON(w, 0, map[string]string{"id": saved.ID, "name": saved.Name, "url": saved.URL})
}

// handleTestMachine checks a URL and token without saving them.
func (s *Server) handleTestMachine(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		w.Header().Set("Allow", "POST")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	var input struct {
		URL   string `json:"url"`
		Token string `json:"token"`
	}
	if !decodeJSONBody(w, r, &input) {
		return
	}
	url, err := machines.NormalizeURL(input.URL)
	if err != nil {
		writeMachineError(w, err)
		return
	}
	token := strings.TrimSpace(input.Token)
	if token == "" {
		// The browser never has a saved token, so an edit form that keeps it
		// sends none. Only the machine it belongs to may receive it.
		list, err := s.machines.List()
		if err != nil {
			writeMachineError(w, err)
			return
		}
		for _, m := range list {
			if m.URL == url {
				token = m.Token
			}
		}
	}
	writeJSON(w, 0, machines.Check(r.Context(), url, token))
}

func writeMachineError(w http.ResponseWriter, err error) {
	var inputError machines.InputError
	switch {
	case errors.Is(err, machines.ErrUnknownMachine):
		writeJSON(w, http.StatusNotFound, map[string]string{"error": err.Error(), "code": machines.CodeUnknown})
	case errors.Is(err, machines.ErrDuplicateURL):
		writeJSONError(w, http.StatusConflict, err.Error())
	case errors.As(err, &inputError):
		writeJSONError(w, http.StatusBadRequest, err.Error())
	default:
		writeJSONError(w, http.StatusInternalServerError, err.Error())
	}
}

// handleMachineInfo tells a hub what it is connecting to.
func (s *Server) handleMachineInfo(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		w.Header().Set("Allow", "GET")
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	info := s.MachineInfo(r.Context())
	writeJSON(w, 0, info)
}

// MachineInfo is what /api/machine-info answers about this machine.
func (s *Server) MachineInfo(ctx context.Context) machines.Info {
	ctx, cancel := context.WithTimeout(ctx, machineInfoTimeout)
	defer cancel()

	// Listing models can take pi several seconds, and the callback does not
	// stop when its context ends. Answer with the last known state by then;
	// before the first answer that is "not ready".
	checked := make(chan struct{})
	go func() {
		defer close(checked)
		s.piReady.Store(s.hasUsableModel())
	}()
	hostname := s.machineName(ctx)
	select {
	case <-checked:
	case <-ctx.Done():
	}

	info := machines.Info{APIVersion: machines.APIVersion, Hostname: hostname, PiReady: s.piReady.Load(), Headless: s.headless}
	if s.updater != nil {
		info.Version = s.updater.Info().Current
	}
	return info
}

func (s *Server) hasUsableModel() bool {
	if s.models == nil {
		return false
	}
	ctx, cancel := context.WithTimeout(context.Background(), machineModelsTimeout)
	defer cancel()
	data, err := s.models(ctx, false)
	if err != nil {
		return false
	}
	var payload struct {
		Models []json.RawMessage `json:"models"`
	}
	return json.Unmarshal(data, &payload) == nil && len(payload.Models) > 0
}

// machineName is this machine's Tailscale name, or its OS hostname without
// Tailscale. A found name is kept; a failed lookup is tried again next time.
func (s *Server) machineName(ctx context.Context) string {
	if name := s.tailscaleName.Load(); name != nil {
		return *name
	}
	if s.tailscaleDNS != nil {
		ctx, cancel := context.WithTimeout(ctx, tailscaleNameTimeout)
		defer cancel()
		if dns, err := s.tailscaleDNS(ctx); err == nil {
			if name, _, _ := strings.Cut(dns, "."); name != "" {
				s.tailscaleName.Store(&name)
				return name
			}
		}
	}
	hostname, _ := os.Hostname()
	return hostname
}
