package ui

import (
	"os"
	"strings"
	"testing"
)

func TestSessionViteSourceIncludesChatPreviewSSEHandling(t *testing.T) {
	preview, err := os.ReadFile(repoPath("web/src/session/live/chat-preview.js"))
	if err != nil {
		t.Fatalf("read web/src/session/live/chat-preview.js: %v", err)
	}
	events, err := os.ReadFile(repoPath("web/src/session/live/live-events.js"))
	if err != nil {
		t.Fatalf("read web/src/session/live/live-events.js: %v", err)
	}
	runner, err := os.ReadFile(repoPath("web/src/components/session/LiveReload.svelte"))
	if err != nil {
		t.Fatalf("read web/src/components/session/LiveReload.svelte: %v", err)
	}
	combined := string(preview) + string(events) + string(runner)
	for _, want := range []string{
		"chat-preview",
		"renderChatPreview",
		"clearChatPreview",
	} {
		if !strings.Contains(combined, want) {
			t.Fatalf("live reload source missing %q", want)
		}
	}
}

func TestSessionViteSourceForcesFollowOnChatSendAndScrollsNewEntries(t *testing.T) {
	// Low-level scroll primitives live in session/live/live-scroll.js; the
	// follow-mode decision state lives in session/live/live-follow.js; the SSE
	// wiring that calls them remains in <LiveReload>.
	runner, err := os.ReadFile(repoPath("web/src/components/session/LiveReload.svelte"))
	if err != nil {
		t.Fatalf("read web/src/components/session/LiveReload.svelte: %v", err)
	}
	scroll, err := os.ReadFile(repoPath("web/src/session/live/live-scroll.js"))
	if err != nil {
		t.Fatalf("read web/src/session/live/live-scroll.js: %v", err)
	}
	follow, err := os.ReadFile(repoPath("web/src/session/live/live-follow.js"))
	if err != nil {
		t.Fatalf("read web/src/session/live/live-follow.js: %v", err)
	}
	combined := string(runner) + string(scroll) + string(follow)
	for _, want := range []string{
		"pi-chat-message-sent",
		"forcePreviewFollowUntil",
		"Date.now() < forcePreviewFollowUntil",
		"forceFollowToBottom",
		"scrollAfterLayout",
		"scrollElementAboveComposer",
		"chatComposerHeight",
		"showFollowButton",
	} {
		if !strings.Contains(combined, want) {
			t.Fatalf("live reload source missing %q", want)
		}
	}
}

func TestSessionViteSourceShowsAnimatedWorkingPreviewLabel(t *testing.T) {
	preview, err := os.ReadFile(repoPath("web/src/session/live/chat-preview.js"))
	if err != nil {
		t.Fatalf("read web/src/session/live/chat-preview.js: %v", err)
	}
	runner, err := os.ReadFile(repoPath("web/src/components/session/LiveReload.svelte"))
	if err != nil {
		t.Fatalf("read web/src/components/session/LiveReload.svelte: %v", err)
	}
	combined := string(preview) + string(runner)
	for _, want := range []string{
		"working<span class=\"working-dots\"",
		"chat-preview-working-dots",
		"animation: chat-preview-working-dots",
	} {
		if !strings.Contains(combined, want) && !strings.Contains(liveSessionCss, want) {
			t.Fatalf("session frontend source missing %q", want)
		}
	}
}

func TestClipboardHelperGuardsAndFallsBack(t *testing.T) {
	// The clipboard guard + insecure-context execCommand fallback live in one
	// shared helper (web/src/shared/clipboard.js); the copy sites delegate to it.
	source, err := os.ReadFile(repoPath("web/src/shared/clipboard.js"))
	if err != nil {
		t.Fatalf("read web/src/shared/clipboard.js: %v", err)
	}
	for _, want := range []string{
		"export async function copyToClipboard(",
		"navigatorImpl.clipboard && navigatorImpl.clipboard.writeText",
		"documentImpl.execCommand('copy')",
	} {
		if !strings.Contains(string(source), want) {
			t.Fatalf("shared clipboard helper missing %q", want)
		}
	}
}

func TestResumeButtonClipboardGuardAndFallback(t *testing.T) {
	// Resume behavior now lives in the <SessionHeader> Svelte component
	// (absorbed from the former live/resume-button.js in migration Phase 3).
	source, err := os.ReadFile(repoPath("web/src/components/session/SessionHeader.svelte"))
	if err != nil {
		t.Fatalf("read web/src/components/session/SessionHeader.svelte: %v", err)
	}
	if !strings.Contains(string(source), "copyToClipboard(text)") {
		t.Fatalf("resume clipboard code should delegate to the shared copyToClipboard helper")
	}
}

func TestResumeButtonShowsToastWithoutChangingButtonText(t *testing.T) {
	source, err := os.ReadFile(repoPath("web/src/components/session/SessionHeader.svelte"))
	if err != nil {
		t.Fatalf("read web/src/components/session/SessionHeader.svelte: %v", err)
	}
	src := string(source)
	if strings.Contains(src, `resumeBtn.textContent = 'Copied!'`) {
		t.Fatalf("resume button text should not change to Copied")
	}
	if strings.Contains(src, `Copied — tap to view`) || strings.Contains(src, `notice.onclick`) {
		t.Fatalf("resume copy notification should be a passive toast, not tap-to-expand")
	}
	if !strings.Contains(src, `Copied`) || !strings.Contains(liveSessionCss, `.toast-notice`) {
		t.Fatalf("resume copy should show an accent-colored toast notification")
	}
	if !strings.Contains(src, `sessionUUID || sessionId`) {
		t.Fatalf("resume copy should use the session UUID and fall back to the session file id")
	}
	if strings.Contains(src, `document.body.dataset.sessionUuid`) {
		t.Fatalf("resume copy should not depend on a missing SPA body data attribute")
	}
}
