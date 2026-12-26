package app

import (
	"strings"
	"testing"
)

func TestCheckHeadless(t *testing.T) {
	for _, tc := range []struct {
		name, token string
		open        bool
		wantError   string
	}{
		{"token", "secret", false, ""},
		{"no token", "", false, tokenEnvVar},
		{"blank token", "  ", false, tokenEnvVar},
		{"open browser", "secret", true, "-o"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			err := checkHeadless(tc.token, tc.open)
			if tc.wantError == "" {
				if err != nil {
					t.Fatal(err)
				}
				return
			}
			if err == nil || !strings.Contains(err.Error(), tc.wantError) || strings.Contains(err.Error(), "secret") {
				t.Fatalf("got %v, want an error about %s", err, tc.wantError)
			}
		})
	}
}

func TestHeadlessNoticeSaysHowToAddTheMachine(t *testing.T) {
	for _, url := range []string{"https://pirc.x.ts.net", ""} {
		notice := headlessNotice(url)
		if !strings.Contains(notice, "Settings -> Machines") || !strings.Contains(notice, tokenEnvVar) || !strings.Contains(notice, url) {
			t.Errorf("notice for %q: %s", url, notice)
		}
	}
}
