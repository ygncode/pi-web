package machines

import (
	"net/url"
	"os"
	"regexp"
	"strconv"
	"strings"
)

const loopbackHost = "127.0.0.1"

var tailscaleHost = regexp.MustCompile(`^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+ts\.net$`)

// NormalizeURL checks that raw is the root of a pi-web on the tailnet and
// returns it as scheme://host[:port].
func NormalizeURL(raw string) (string, error) {
	const usage = InputError("url must look like https://machine.tailnet.ts.net:31415")
	u, err := url.Parse(strings.TrimSpace(raw))
	if err != nil || u.User != nil || u.RawQuery != "" || u.Fragment != "" || (u.Path != "" && u.Path != "/") {
		return "", usage
	}
	host := strings.TrimSuffix(strings.ToLower(u.Hostname()), ".")
	onTailnet := u.Scheme == "https" && tailscaleHost.MatchString(host)
	allowedLoopback := os.Getenv(AllowLoopbackEnv) == "1" && u.Scheme == "http" && host == loopbackHost
	if !onTailnet && !allowedLoopback {
		return "", usage
	}
	port := u.Port()
	if port == "" || (onTailnet && port == "443") {
		return u.Scheme + "://" + host, nil
	}
	n, err := strconv.ParseUint(port, 10, 16)
	if err != nil || n == 0 {
		return "", usage
	}
	return u.Scheme + "://" + host + ":" + strconv.FormatUint(n, 10), nil
}

// defaultName is the machine's Tailscale name: the first label of its host.
func defaultName(normalizedURL string) string {
	u, err := url.Parse(normalizedURL)
	if err != nil {
		return ""
	}
	if u.Hostname() == loopbackHost {
		return loopbackHost
	}
	name, _, _ := strings.Cut(u.Hostname(), ".")
	return name
}
