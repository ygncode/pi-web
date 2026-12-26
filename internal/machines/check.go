package machines

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"sync"
	"time"
)

// CheckTimeout bounds one status check. It must stay longer than
// /api/machine-info takes to answer when pi is slow.
const CheckTimeout = 3 * time.Second

// Info is the body of GET /api/machine-info.
type Info struct {
	APIVersion int    `json:"apiVersion"`
	Version    string `json:"version"`
	Hostname   string `json:"hostname"`
	PiReady    bool   `json:"piReady"`
	// Headless means the machine serves no web pages of its own.
	Headless bool `json:"headless"`
}

// CheckResult is what a hub learned about a machine. Version and Hostname are
// empty unless the machine sent its Info.
type CheckResult struct {
	Status   Status `json:"status"`
	Version  string `json:"version"`
	Hostname string `json:"hostname"`
}

var checkClient = &http.Client{
	// Every check opens its own connection: one kept from before a machine
	// slept or changed network would report it offline after it is back. No
	// HTTP proxy, so tokens only travel over the tailnet.
	Transport: &http.Transport{DisableKeepAlives: true},
	// Following a redirect could take the token to another host.
	CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse },
}

// Check asks the pi-web at url what it is. url must come from NormalizeURL.
func Check(ctx context.Context, url, token string) CheckResult {
	ctx, cancel := context.WithTimeout(ctx, CheckTimeout)
	defer cancel()
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url+"/api/machine-info", nil)
	if err != nil {
		return CheckResult{Status: StatusOffline}
	}
	req.Header.Set("Authorization", "Bearer "+token)
	res, err := checkClient.Do(req)
	if err != nil {
		return CheckResult{Status: StatusOffline}
	}
	defer res.Body.Close()

	switch {
	case res.StatusCode == http.StatusUnauthorized, res.StatusCode == http.StatusForbidden:
		return CheckResult{Status: StatusUnauthorized}
	case res.StatusCode >= http.StatusInternalServerError:
		// Tailscale Serve answers 502 while the pi-web behind it is stopped.
		return CheckResult{Status: StatusOffline}
	case res.StatusCode != http.StatusOK:
		return CheckResult{Status: StatusOutdated}
	}

	body, err := io.ReadAll(io.LimitReader(res.Body, 64<<10))
	if err != nil {
		return CheckResult{Status: StatusOffline}
	}
	var info Info
	if json.Unmarshal(body, &info) != nil {
		return CheckResult{Status: StatusOutdated}
	}
	result := CheckResult{Status: StatusReady, Version: info.Version, Hostname: info.Hostname}
	switch {
	case info.APIVersion != APIVersion:
		result.Status = StatusOutdated
	case !info.PiReady:
		result.Status = StatusPiNotReady
	}
	return result
}

// CheckAll checks every machine at the same time, so it takes no longer than
// the slowest one, at most CheckTimeout. Results are in the order of list.
func CheckAll(ctx context.Context, list []Machine) []CheckResult {
	results := make([]CheckResult, len(list))
	var wg sync.WaitGroup
	for i, m := range list {
		wg.Go(func() { results[i] = Check(ctx, m.URL, m.Token) })
	}
	wg.Wait()
	return results
}
