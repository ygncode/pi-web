package ui

import (
	"os"
	"regexp"
	"strings"
	"testing"
)

func TestAppShellCSSDefinesUsedCustomProperties(t *testing.T) {
	assertCSSCustomPropertiesDefined(t, "app shell", renderShell(t))
}

func assertCSSCustomPropertiesDefined(t *testing.T, name, html string) {
	t.Helper()
	definedRE := regexp.MustCompile(`--([A-Za-z0-9_-]+)\s*:`)
	// Only uses without a fallback: those are the ones that break.
	usedRE := regexp.MustCompile(`var\(--([A-Za-z0-9_-]+)\s*\)`)
	defined := map[string]bool{}
	for _, match := range definedRE.FindAllStringSubmatch(html, -1) {
		defined[match[1]] = true
	}
	allowedRuntime := map[string]bool{
		"pi-chat-composer-height": true,
		"viewport-height":         true,
	}
	for _, match := range usedRE.FindAllStringSubmatch(html, -1) {
		if !defined[match[1]] && !allowedRuntime[match[1]] {
			t.Fatalf("%s CSS uses undefined custom property --%s", name, match[1])
		}
	}
}

func TestIndexSourceReferencesAPINewSession(t *testing.T) {
	data, err := os.ReadFile(repoPath("web/src/index/sessions.js"))
	if err != nil {
		t.Fatalf("read web/src/index/sessions.js: %v", err)
	}
	if !strings.Contains(string(data), "/api/new-session") {
		t.Fatal("web/src/index/sessions.js missing /api/new-session reference")
	}
}

func TestIndexSourceReferencesAPIRecentLocations(t *testing.T) {
	data, err := os.ReadFile(repoPath("web/src/index/sessions.js"))
	if err != nil {
		t.Fatalf("read web/src/index/sessions.js: %v", err)
	}
	if !strings.Contains(string(data), "/api/recent-locations") {
		t.Fatal("web/src/index/sessions.js missing /api/recent-locations reference")
	}
}
