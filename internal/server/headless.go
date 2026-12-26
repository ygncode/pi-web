package server

import "net/http"

const headlessNotFound = "This pi-web is headless: it has no web pages and is used from another pi-web."

// registerHeadless answers what registerWeb serves on a pi-web with pages.
func (s *Server) registerHeadless(mux *http.ServeMux) {
	mux.HandleFunc("/", s.auth.Wrap(func(w http.ResponseWriter, _ *http.Request) {
		http.Error(w, headlessNotFound, http.StatusNotFound)
	}))
	refuse := s.auth.Wrap(func(w http.ResponseWriter, _ *http.Request) {
		writeJSONError(w, http.StatusForbidden, "this pi-web is headless and cannot use other machines")
	})
	for _, path := range []string{"/m", "/m/", "/api/machines", "/api/machines/"} {
		mux.HandleFunc(path, refuse)
	}
}
