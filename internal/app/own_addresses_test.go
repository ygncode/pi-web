package app

import (
	"reflect"
	"testing"
)

func TestOwnAddresses(t *testing.T) {
	const tailscale = "https://mini.tail1.ts.net:31415"
	for _, tc := range []struct {
		name, host, tailscaleURL string
		want                     []string
	}{
		{"default", "127.0.0.1", "", []string{"http://127.0.0.1:31415"}},
		{"with Tailscale", "127.0.0.1", tailscale, []string{"http://127.0.0.1:31415", tailscale}},
		{"every interface includes loopback", "0.0.0.0", "", []string{"http://127.0.0.1:31415"}},
		{"every IPv6 interface", "::", "", []string{"http://127.0.0.1:31415"}},
		{"IPv6 loopback", "::1", "", []string{"http://[::1]:31415"}},
		{"one address does not include loopback", "100.64.0.1", "", []string{"http://100.64.0.1:31415"}},
	} {
		t.Run(tc.name, func(t *testing.T) {
			if got := ownAddresses(tc.host, "31415", tc.tailscaleURL); !reflect.DeepEqual(got, tc.want) {
				t.Errorf("ownAddresses = %v, want %v", got, tc.want)
			}
		})
	}
}
