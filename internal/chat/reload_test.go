package chat

import "testing"

func TestIsReloadCommand(t *testing.T) {
	for message, want := range map[string]bool{
		"/reload": true, "  /reload\n": true,
		"": false, "/reload now": false, "/reloaded": false, "please /reload": false, "/Reload": false,
	} {
		if got := IsReloadCommand(message); got != want {
			t.Errorf("IsReloadCommand(%q) = %v, want %v", message, got, want)
		}
	}
}
