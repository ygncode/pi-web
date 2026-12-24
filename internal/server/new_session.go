package server

import (
	"context"
	"time"

	"pi-web/internal/sessions"
)

// initialSettings is the model and thinking level a new session inherits from
// the session it was created from. Zero fields mean "keep pi's default".
type initialSettings struct {
	ModelProvider string
	ModelID       string
	ThinkingLevel string
}

func (s *Server) initialSettingsFromSource(ctx context.Context, sourceSessionID string) initialSettings {
	if s.chatSender == nil || sourceSessionID == "" {
		return initialSettings{}
	}
	if _, err := sessions.ResolveByID(s.sessionsDir, sourceSessionID); err != nil {
		return initialSettings{}
	}
	state, err := s.chatSender.GetState(ctx, sourceSessionID)
	if err != nil {
		return initialSettings{}
	}
	return initialSettings{
		ModelProvider: state.ModelProvider,
		ModelID:       state.Model,
		ThinkingLevel: state.ThinkingLevel,
	}
}

// initializeNewSessionWorker starts the session's worker and puts the
// inherited settings on it. pi starts an empty session on its defaults
// whatever the file says, so the settings have to go through the worker. Each
// call appends a visible "Switched to model"/thinking entry, hence only when
// the worker's own value differs.
func (s *Server) initializeNewSessionWorker(ctx context.Context, sessionID, sessionPath string, settings initialSettings) {
	if s.chatSender == nil {
		return
	}
	workerCtx, cancel := context.WithTimeout(ctx, 35*time.Second)
	defer cancel()
	if err := s.chatSender.EnsureWorker(workerCtx, sessionID, sessionPath); err != nil {
		return
	}
	if settings.ModelProvider != "" && settings.ModelID != "" {
		state, err := s.chatSender.GetState(workerCtx, sessionID)
		if err != nil {
			return
		}
		if state.ModelProvider != settings.ModelProvider || state.Model != settings.ModelID {
			if err := s.chatSender.SetModel(workerCtx, sessionID, sessionPath, settings.ModelProvider, settings.ModelID); err != nil {
				return
			}
		}
	}
	if settings.ThinkingLevel != "" {
		// Read again: switching the model can change the thinking level.
		state, err := s.chatSender.GetState(workerCtx, sessionID)
		if err != nil || state.ThinkingLevel == settings.ThinkingLevel {
			return
		}
		_ = s.chatSender.SetThinkingLevel(workerCtx, sessionID, sessionPath, settings.ThinkingLevel)
	}
}
