package machines

import (
	"net/http"

	"pi-web/internal/render"
)

// NewProxy serves /m/<id>/api/…, /m/<id>/events and /m/<id>/share from the
// machine's own pi-web.
func NewProxy(lookup Lookup) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		render.WriteJSONError(w, http.StatusNotImplemented, "machine proxy not implemented")
	})
}
