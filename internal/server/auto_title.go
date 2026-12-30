package server

import (
	"context"
	"fmt"
	"os"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"

	"pi-web/internal/rpc"
	"pi-web/internal/sessions"
)

const (
	autoTitleSystemPrompt = "You write short session titles. Reply with ONLY a 2-5 word Title Case title summarizing the user's task. No punctuation, no quotes, no extra words."
	autoTitleTimeout      = 25 * time.Second
	// titleRuneLimit tells a title from prose in scripts without word spaces.
	titleRuneLimit = 100

	settingAutoTitleEnabled = "pi-web:v1:auto-title:enabled"
	settingAutoTitleMode    = "pi-web:v1:auto-title:mode"
	settingAutoTitleModel   = "pi-web:v1:auto-title:model"
)

// autoTitleGenerate is the model call, injectable for tests.
var autoTitleGenerate = func(ctx context.Context, opts rpc.PromptOpts) (string, error) {
	return rpc.OneShotPrompt(ctx, opts)
}

func (s *Server) autoTitleEnabled() bool {
	return s.getSetting(settingAutoTitleEnabled, "true") == "true"
}

// autoTitleEachTurn reports whether titles should refresh on every new user
// message (vs. titling a session just once).
func (s *Server) autoTitleEachTurn() bool {
	return s.getSetting(settingAutoTitleMode, "each-turn") == "each-turn"
}

func (s *Server) autoTitleModel() string {
	return strings.TrimSpace(s.getSetting(settingAutoTitleModel, ""))
}

// maybeAutoTitle generates and applies a session title when appropriate. It is
// safe to call on every observed file change: it cheaply bails when titling is
// disabled or already handled, and runs the (slow) model call off the caller's
// goroutine is the caller's responsibility — invoke it with `go`.
func (s *Server) maybeAutoTitle(sessID string) {
	s.maybeAutoTitleContext(context.Background(), sessID)
}

func (s *Server) maybeAutoTitleContext(ctx context.Context, sessID string) {
	if sessID == "" || !s.autoTitleEnabled() {
		return
	}
	eachTurn := s.autoTitleEachTurn()

	// Cheap pre-parse gate.
	s.autoTitle.mu.Lock()
	if s.autoTitle.inFlight[sessID] || s.autoTitle.userOwned[sessID] {
		s.autoTitle.mu.Unlock()
		return
	}
	_, titledBefore := s.autoTitle.name[sessID]
	if !eachTurn && titledBefore {
		s.autoTitle.mu.Unlock()
		return
	}
	s.autoTitle.mu.Unlock()

	resolved, err := s.resolveSummary(sessID)
	if err != nil {
		return
	}
	inputs, err := s.titleInputs(resolved.Path)
	if err != nil || inputs.UserMsgCount == 0 || strings.TrimSpace(inputs.FirstUserText) == "" {
		return
	}

	titledMsgs, isOwn := s.isAutoTitle(sessID, inputs.CurrentName)
	isOwn = isOwn || inputs.AutoTitled

	s.autoTitle.mu.Lock()
	// An explicit name pi-web didn't write (a manual rename or a header name)
	// means the user owns the title — back off for good.
	if inputs.HasExplicitName && !isOwn {
		s.autoTitle.userOwned[sessID] = true
		s.autoTitle.mu.Unlock()
		return
	}
	if !eachTurn {
		// Title once: skip if already titled this run, or marked on disk.
		if _, done := s.autoTitle.name[sessID]; done || isOwn {
			s.autoTitle.mu.Unlock()
			return
		}
	} else {
		// Each turn: only re-title when a new user message has arrived. The file
		// tells after a restart; it cannot tell a message that arrived while the
		// title before it was still being written.
		titled, known := s.autoTitle.count[sessID]
		if !known {
			titled = max(titledMsgs, inputs.TitledUserMsgCount)
		}
		if inputs.UserMsgCount <= titled {
			s.autoTitle.mu.Unlock()
			return
		}
	}
	if s.autoTitle.inFlight[sessID] {
		s.autoTitle.mu.Unlock()
		return
	}
	s.autoTitle.inFlight[sessID] = true
	s.autoTitle.mu.Unlock()

	// In each-turn mode the title tracks the current focus (latest message);
	// otherwise it summarizes the opening message.
	basis := inputs.FirstUserText
	if eachTurn && inputs.LastUserText != "" {
		basis = inputs.LastUserText
	}
	title := strings.ToValidUTF8(s.generateTitleContext(ctx, basis), "")

	s.autoTitle.mu.Lock()
	delete(s.autoTitle.inFlight, sessID)
	// Also without a title: asking again about the same message would not help.
	s.autoTitle.name[sessID] = title
	s.autoTitle.count[sessID] = inputs.UserMsgCount
	if title == "" {
		s.autoTitle.mu.Unlock()
		return
	}
	s.autoTitle.mu.Unlock()
	// The model may have taken seconds, and the user may have named the session
	// meanwhile.
	unlock := s.lockName(sessID)
	defer unlock()
	current, err := s.titleInputs(resolved.Path)
	if err != nil {
		return
	}
	if _, isOwn := s.isAutoTitle(sessID, current.CurrentName); current.HasExplicitName && !current.AutoTitled && !isOwn {
		return
	}
	// First, or a crash in between would make it a name of the user.
	if err = s.rememberAutoTitle(sessID, title, inputs.UserMsgCount); err == nil {
		err = s.nameSession(sessID, title, func() error {
			return sessions.AutoTitleSession(resolved.Path, title, s.now)
		})
	}
	if err != nil {
		if !isBrokenPipe(err) {
			fmt.Fprintf(os.Stderr, "auto-title rename failed for %s: %v\n", sessID, err)
		}
		return
	}
	s.noteOwnWrite(sessID, resolved.Path)
	s.publishSession(sessID)
	s.broadcast(sessID, "reload")
	s.broadcast(globalSessID, "reload")
}

// generateTitle asks the configured model for a concise title, falling back to
// a local heuristic when the model is unset, errors, or returns nothing usable.
func (s *Server) generateTitle(firstUserText string) string {
	return s.generateTitleContext(context.Background(), firstUserText)
}

func (s *Server) generateTitleContext(ctx context.Context, firstUserText string) string {
	model := s.autoTitleModel()
	if model != "" {
		modelCtx, cancel := context.WithTimeout(ctx, autoTitleTimeout)
		raw, err := autoTitleGenerate(modelCtx, rpc.PromptOpts{
			Message:      autoTitlePrompt(firstUserText),
			Model:        model,
			SystemPrompt: autoTitleSystemPrompt,
		})
		cancel()
		if err == nil {
			if title := sanitizeTitle(raw); title != "" {
				return title
			}
		} else if !isBrokenPipe(err) {
			fmt.Fprintf(os.Stderr, "auto-title model call failed: %v\n", err)
		}
	}
	return deriveTitleFromInput(firstUserText)
}

func autoTitlePrompt(firstUserText string) string {
	text := strings.TrimSpace(firstUserText)
	if len(text) > 2000 {
		text = text[:2000]
	}
	return "Summarize this task into a 2-5 word Title Case title. Reply with ONLY the title.\n\nTask: " + text
}

// sanitizeTitle trims model output down to a clean title: first line, stripped
// of quotes and markdown, capped to titleWordLimit words. Returns "" for output
// that is no title: prose, a tag or only punctuation.
func sanitizeTitle(raw string) string {
	line, _, _ := strings.Cut(strings.TrimSpace(raw), "\n")
	line = strings.Trim(strings.TrimLeft(line, "# "), "\"'`*_ \t\r")
	words := strings.Fields(line)
	if len(words) > 2*titleWordLimit || utf8.RuneCountInString(line) > titleRuneLimit ||
		strings.HasPrefix(line, "<") || !strings.ContainsFunc(line, isLetterOrNumber) {
		return ""
	}
	return strings.Join(words[:min(len(words), titleWordLimit)], " ")
}

func isLetterOrNumber(r rune) bool {
	return unicode.IsLetter(r) || unicode.IsNumber(r)
}

func (s *Server) titleInputs(path string) (sessions.TitleInputs, error) {
	if s.cache == nil {
		return sessions.ReadTitleInputs(path)
	}
	return s.cache.TitleInputs(path)
}
