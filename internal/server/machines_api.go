package server

import "net/http"

// handleMachines lists (GET), adds or updates (POST) and removes (DELETE) the
// hub's machines.
func (s *Server) handleMachines(w http.ResponseWriter, r *http.Request) {
	writeJSONError(w, http.StatusNotImplemented, "not implemented")
}

// handleTestMachine checks a URL and token without saving them.
func (s *Server) handleTestMachine(w http.ResponseWriter, r *http.Request) {
	writeJSONError(w, http.StatusNotImplemented, "not implemented")
}

// handleMachineInfo tells a hub what it is connecting to.
func (s *Server) handleMachineInfo(w http.ResponseWriter, r *http.Request) {
	writeJSONError(w, http.StatusNotImplemented, "not implemented")
}
