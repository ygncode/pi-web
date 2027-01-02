package machines

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"regexp"
	"strings"
	"time"
	"unicode/utf8"
)

// How long a machine may take to answer each request of an update.
const (
	versionTimeout = 5 * time.Second
	// /api/check-update and /api/update give up after 30 seconds and 5 minutes
	// themselves; their own answer says more than a timeout here.
	checkUpdateTimeout = 35 * time.Second
	installTimeout     = 6 * time.Minute
	restartTimeout     = 15 * time.Second
	// sendTimeout is for a way with more steps, see Remote.Send.
	sendTimeout = 20 * time.Second

	maxUpdateAnswerBytes = 4 << 20
	maxErrorRunes        = 600
)

// Why a machine did not do what an update asked of it.
var (
	ErrOffline      = errors.New("no answer from the machine")
	ErrUnauthorized = errors.New("the machine rejected its token")
	// ErrUnsupported means its pi-web is too old to have the endpoint.
	ErrUnsupported = errors.New("the machine's pi-web cannot be updated from here")
)

// ForbiddenError is the code of a 403 that pi-web there answered with itself.
type ForbiddenError string

func (e ForbiddenError) Error() string        { return ErrUnauthorized.Error() }
func (e ForbiddenError) Is(target error) bool { return target == ErrUnauthorized }

// RefusedError is an error pi-web on the machine answered with itself.
type RefusedError string

func (e RefusedError) Error() string { return string(e) }

var terminalCodes = regexp.MustCompile(`\x1b\[[0-9;?]*[A-Za-z]`)

// NewRefusedError makes an installer's output fit to store and show. It keeps
// the end, which says what went wrong.
func NewRefusedError(message string) RefusedError {
	message = terminalCodes.ReplaceAllString(strings.ToValidUTF8(message, ""), "")
	if extra := utf8.RuneCountInString(message) - maxErrorRunes; extra > 0 {
		message = "…" + string([]rune(message)[extra:])
	}
	return RefusedError(message)
}

// Release is what a pi-web says about its version.
type Release struct {
	Current   string `json:"current"`
	Latest    string `json:"latest"`
	HasUpdate bool   `json:"hasUpdate"`
	IsDev     bool   `json:"isDev"`
	// CanRestart is whether a service starts it again after a restart. Older
	// versions leave it out.
	CanRestart *bool `json:"canRestart,omitempty"`
	// Package is the npm package its updates come from. Versions that know only
	// @ygncode/pi-web leave it out.
	Package string `json:"package,omitempty"`
}

// Process identifies a running pi-web and what a restart would stop.
type Process struct {
	PID             int
	Uptime          float64
	RunningSessions []string
	// Terminals are the open terminals. Nil means that its version does not say.
	Terminals []string
	// BackgroundJobs is 0 also when its version or extension does not say.
	BackgroundJobs int
}

// ReplacedBy reports whether later is another process than p.
func (p Process) ReplacedBy(later Process) bool {
	// The PID alone is not enough: in a container it can be the same again.
	return later.PID != p.PID || later.Uptime < p.Uptime
}

// Remote sends a machine the few requests an update needs. The proxy refuses to look
// for and to install one on purpose, so only the hub's own update can do that.
type Remote struct {
	Machine Machine
	// Send is another way to the machine than its URL, nil for none.
	Send Sender
}

// Sender sends a request once. Its error is one of this package when it knows more than
// that there was no answer.
type Sender func(ctx context.Context, method, path string, header http.Header, body io.Reader) (*http.Response, error)

// Version is what the machine knows without asking the release registry.
func (r Remote) Version(ctx context.Context) (Release, error) {
	return r.release(ctx, versionTimeout, http.MethodGet, "/api/version")
}

// CheckUpdate makes the machine look for a new release now.
func (r Remote) CheckUpdate(ctx context.Context) (Release, error) {
	return r.release(ctx, checkUpdateTimeout, http.MethodPost, "/api/check-update")
}

// These are shown to the user and stored, so nothing else may pass for one.
var (
	versionText = regexp.MustCompile(`^[0-9A-Za-z.+-]{0,100}$`)
	sessionID   = regexp.MustCompile(`^[^\x00-\x1f\x7f]{1,255}$`)
	terminalID  = regexp.MustCompile(`^[0-9A-Za-z]{1,64}$`)
)

func (r Remote) release(ctx context.Context, timeout time.Duration, method, path string) (Release, error) {
	var release Release
	if err := r.call(ctx, timeout, method, path, &release); err != nil {
		return Release{}, err
	}
	for _, version := range []string{release.Current, release.Latest} {
		if !versionText.MatchString(version) || r.Machine.Token != "" && strings.Contains(version, r.Machine.Token) {
			return Release{}, ErrUnsupported
		}
	}
	return release, nil
}

func (r Remote) Process(ctx context.Context) (Process, error) {
	var metrics struct {
		Process *struct {
			PID    int     `json:"pid"`
			Uptime float64 `json:"uptime_s"`
		} `json:"process"`
		Workers []struct {
			SessionID string `json:"session_id"`
			State     string `json:"state"`
			Jobs      int    `json:"background_jobs"`
			Survives  bool   `json:"survives_restart"`
		} `json:"workers"`
		Terminals []string `json:"terminals"`
	}
	if err := r.call(ctx, versionTimeout, http.MethodGet, "/api/metrics", &metrics); err != nil {
		return Process{}, err
	}
	if metrics.Process == nil {
		return Process{}, ErrUnsupported
	}
	process := Process{PID: metrics.Process.PID, Uptime: metrics.Process.Uptime, Terminals: metrics.Terminals}
	for _, id := range metrics.Terminals {
		if !terminalID.MatchString(id) {
			return Process{}, ErrUnsupported
		}
	}
	for _, worker := range metrics.Workers {
		if worker.Survives {
			continue
		}
		process.BackgroundJobs += max(0, worker.Jobs)
		if worker.State == "running" {
			if !sessionID.MatchString(worker.SessionID) {
				return Process{}, ErrUnsupported
			}
			process.RunningSessions = append(process.RunningSessions, worker.SessionID)
		}
	}
	return process, nil
}

// Install installs the latest release there. The machine keeps running its old
// version until Restart.
func (r Remote) Install(ctx context.Context) error {
	return r.call(ctx, installTimeout, http.MethodPost, "/api/update", &struct{}{})
}

func (r Remote) Restart(ctx context.Context) error {
	return r.call(ctx, restartTimeout, http.MethodPost, "/api/restart", &struct{}{})
}

// errUnreadable is an answer that is no JSON, as of something that is no pi-web.
var errUnreadable = fmt.Errorf("the answer cannot be read: %w", ErrUnsupported)

// ask is call for what a machine may have done already: an answer that cannot be read is
// one that got lost, and does not say that its pi-web is too old.
func (r Remote) ask(ctx context.Context, method, path string, answer any) error {
	err := r.call(ctx, sessionsTimeout, method, path, answer)
	if errors.Is(err, errUnreadable) {
		return ErrOffline
	}
	return err
}

// call follows the proxy's rules: a re-checked URL, only the machine's own
// token, no redirects, and never a second attempt.
func (r Remote) call(ctx context.Context, timeout time.Duration, method, path string, answer any) error {
	send := r.Send
	if send == nil {
		send = r.sendToURL
	} else {
		timeout = max(timeout, sendTimeout)
	}
	ctx, cancel := context.WithTimeout(ctx, timeout)
	defer cancel()
	res, err := send(ctx, method, path, http.Header{"Accept": {"application/json"}}, nil)
	if err != nil {
		if errors.Is(err, ErrUnsupported) || errors.Is(err, ErrUnauthorized) {
			return err
		}
		return ErrOffline
	}
	defer res.Body.Close()
	body, err := io.ReadAll(io.LimitReader(res.Body, maxUpdateAnswerBytes))
	if err != nil {
		return ErrOffline
	}

	switch res.StatusCode {
	case http.StatusOK:
		if json.Unmarshal(body, answer) != nil {
			return errUnreadable
		}
		return nil
	case http.StatusUnauthorized, http.StatusForbidden:
		var forbidden struct {
			Code string `json:"code"`
		}
		if json.Unmarshal(body, &forbidden) == nil && forbidden.Code != "" && res.StatusCode == http.StatusForbidden {
			return ForbiddenError(forbidden.Code)
		}
		return ErrUnauthorized
	case http.StatusNotFound, http.StatusMethodNotAllowed:
		return ErrUnsupported
	}
	var refused struct {
		Error string `json:"error"`
	}
	if json.Unmarshal(body, &refused) == nil && refused.Error != "" {
		message := terminalCodes.ReplaceAllString(refused.Error, "")
		if r.Machine.Token != "" {
			message = strings.ReplaceAll(message, r.Machine.Token, "…")
		}
		return NewRefusedError(message)
	}
	// Tailscale Serve answers 502, without JSON, while pi-web is stopped.
	return ErrOffline
}

func (r Remote) sendToURL(ctx context.Context, method, path string, header http.Header, body io.Reader) (*http.Response, error) {
	target, err := url.Parse(r.Machine.URL)
	if err != nil || !eligibleProxyTarget(target) {
		return nil, ErrOffline
	}
	path, query, _ := strings.Cut(path, "?")
	endpoint := url.URL{Scheme: target.Scheme, Host: target.Host, Path: path, RawQuery: query}
	req, err := http.NewRequestWithContext(ctx, method, endpoint.String(), body)
	if err != nil {
		return nil, err
	}
	req.Header = header.Clone()
	req.Header.Set("Authorization", "Bearer "+r.Machine.Token)
	if path == StartPath || path == PausePath {
		req.Header.Set(HubHeader, "1") // it matters there which computer asks
	}
	// Unlike a client, a round trip never follows a redirect.
	return machineRoundTripper{}.RoundTrip(req)
}
