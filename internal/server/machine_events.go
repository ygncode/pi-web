package server

import "net/http"

// handleMachineEvents merges the __all__ event streams of this pi-web and its
// machines into one, so a page showing all of them needs one connection.
func (s *Server) handleMachineEvents(w http.ResponseWriter, r *http.Request) {
	writeJSONError(w, http.StatusNotImplemented, "not implemented")
}
