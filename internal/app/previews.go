package app

import (
	"context"
	"errors"
	"path/filepath"
	"strconv"

	"pi-web/internal/agentdir"
	"pi-web/internal/auth"
	"pi-web/internal/preview"
)

// previewPortDistance puts previews on 31420 and up for the default port.
const previewPortDistance = 5

func newPreviews(agentDir, port string, developmentMode, tailscale bool, middleware *auth.Middleware, pages []string) *preview.Manager {
	ownPort, _ := strconv.Atoi(port)
	config := preview.Config{
		FirstPort:      ownPort + previewPortDistance,
		OwnPorts:       []int{ownPort},
		FrameAncestors: append([]string{"http://localhost:" + port}, pages...),
		SignedIn:       preview.SignedInBy(middleware),
		IsToken:        preview.TokenOf(middleware),
	}
	// The development server shares the agent dir with the installed one, whose
	// previews it must not take over.
	if !developmentMode {
		config.Path = filepath.Join(agentdir.WebDir(agentDir), "previews.json")
	}
	if tailscale {
		config.Publish = func(ctx context.Context, port int) (string, error) {
			address, _, err := configureTailscaleServe(ctx, strconv.Itoa(port))
			if errors.Is(err, errServeRuleConflict) {
				err = preview.ErrAddressTaken
			}
			return address, err
		}
		config.Unpublish = func(ctx context.Context, port int) error {
			return removeTailscaleServe(ctx, strconv.Itoa(port))
		}
	}
	return preview.NewManager(config)
}
