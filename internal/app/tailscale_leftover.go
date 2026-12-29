package app

import (
	"context"
	"fmt"
	"maps"
	"net"
	"net/url"
	"slices"
	"strings"
)

// tailscaleWithoutToken describes the Tailscale Serve rules that lead to port of
// a pi-web without a token, or returns "". It only reads: a rule that an earlier
// start published looks the same as one the user made.
//
// auth.Middleware refuses what arrives through web rules, unless anyHost
// (--insecure) turned that off. It cannot recognize a raw TCP forward.
func tailscaleWithoutToken(ctx context.Context, port string, anyHost bool) string {
	bin, err := tailscaleCLI()
	if err != nil {
		return ""
	}
	cfg, err := readTailscaleServeConfig(ctx, bin)
	if err != nil {
		return ""
	}
	var message strings.Builder
	for _, hostPort := range slices.Sorted(maps.Keys(cfg.Web)) {
		handlers := cfg.Web[hostPort].Handlers
		leadsHere := false
		for _, handler := range handlers {
			leadsHere = leadsHere || leadsToPort(handler.Proxy, port)
		}
		if !leadsHere {
			continue
		}
		_, servePort, _ := net.SplitHostPort(hostPort)
		scheme := "https"
		if cfg.TCP[servePort].HTTP {
			scheme = "http"
		}
		remove := fmt.Sprintf("run: tailscale serve --%s=%s off", scheme, servePort)
		if len(handlers) > 1 {
			remove = "see: tailscale serve status"
		}
		address := scheme + "://" + hostPort
		if anyHost {
			message.WriteString(openInTailnet(address, remove))
			continue
		}
		fmt.Fprintf(&message, "Tailscale still publishes %s for this pi-web, for example from an earlier start with a token.\n"+
			"  Without a token, pi-web refuses everyone who comes from there. To remove the address, %s\n", address, remove)
	}
	for _, servePort := range slices.Sorted(maps.Keys(cfg.TCP)) {
		if leadsToPort(cfg.TCP[servePort].TCPForward, port) {
			message.WriteString(openInTailnet("TCP port "+servePort, "see: tailscale serve status"))
		}
	}
	return message.String()
}

func openInTailnet(address, remove string) string {
	return fmt.Sprintf("WARNING: Tailscale publishes %s for this pi-web, which has no token.\n"+
		"  Other devices in your tailnet can use pi-web there and run commands on this computer.\n"+
		"  Set %s and restart pi-web. Or, to remove the address, %s\n", address, tokenEnvVar, remove)
}

// leadsToPort reports whether target, a URL or host:port, is port of this computer.
func leadsToPort(target, port string) bool {
	if !strings.Contains(target, "://") {
		target = "//" + target
	}
	u, err := url.Parse(target)
	return err == nil && u.Port() == port && isLoopbackHost(u.Hostname())
}
