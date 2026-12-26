// Package machines lets one pi-web (the hub) reach the pi-web servers on the
// user's other machines.
package machines

import "regexp"

// APIVersion is what /api/machine-info reports. Raise it when a hub can no
// longer work with an older remote.
const APIVersion = 1

type Machine struct {
	ID    string `json:"id"`
	Name  string `json:"name"`
	URL   string `json:"url"`
	Token string `json:"token"`
}

// Lookup finds a configured machine by id.
type Lookup func(id string) (Machine, bool)

type Status string

const (
	StatusReady        Status = "ready"
	StatusOffline      Status = "offline"
	StatusUnauthorized Status = "unauthorized"
	StatusOutdated     Status = "outdated"
	StatusPiNotReady   Status = "pi_not_ready"
)

// Codes in the {error, code} body of a request the proxy could not forward.
const (
	CodeUnknown       = "machine_unknown"
	CodePathForbidden = "machine_path_forbidden"
	CodeOffline       = "machine_offline"
	CodeUnauthorized  = "machine_unauthorized"
)

// AllowLoopbackEnv, when "1", also accepts http://127.0.0.1 machine URLs so
// tests can run a hub and a remote on one computer.
const AllowLoopbackEnv = "PI_WEB_MACHINES_ALLOW_LOOPBACK"

var validID = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

func ValidID(id string) bool {
	return len(id) <= 63 && validID.MatchString(id)
}
