package app

import "net"

func chooseBindHost(override string) string {
	if override != "" {
		return override
	}
	return "127.0.0.1"
}

// isLoopbackHost reports whether host is a loopback literal we can safely bind
// without auth: empty (defaults to localhost), "localhost", or any 127.0.0.0/8
// or ::1 address. Hostnames other than "localhost" are treated as non-loopback
// since we can't trust DNS at startup.
func isLoopbackHost(host string) bool {
	if host == "" || host == "localhost" {
		return true
	}
	if ip := net.ParseIP(host); ip != nil {
		return ip.IsLoopback()
	}
	return false
}

// ownAddresses lists the origins that lead to this server and to nothing else.
func ownAddresses(bindHost, port, tailscaleURL string) []string {
	if ip := net.ParseIP(bindHost); bindHost == "" || (ip != nil && ip.IsUnspecified()) {
		bindHost = "127.0.0.1"
	}
	addresses := []string{"http://" + net.JoinHostPort(bindHost, port)}
	if tailscaleURL != "" {
		addresses = append(addresses, tailscaleURL)
	}
	return addresses
}
