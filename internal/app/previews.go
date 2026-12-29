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
	file := "previews.json"
	if developmentMode {
		file = "previews-dev.json"
	}
	config.Path = filepath.Join(agentdir.WebDir(agentDir), file)

	config.Tailnet.Taken = func(ctx context.Context, port int) (bool, error) {
		bin, err := tailscaleCLI()
		if err != nil {
			return false, err
		}
		number := strconv.Itoa(port)
		state, err := tailscaleServeRuleState(ctx, bin, number, "http://127.0.0.1:"+number)
		return state != serveRuleMissing, err
	}
	config.Tailnet.Unpublish = func(ctx context.Context, port int) error {
		return removeTailscaleServe(ctx, strconv.Itoa(port))
	}
	if tailscale {
		config.Tailnet.Publish = func(ctx context.Context, port int) (string, error) {
			address, _, err := configureTailscaleServe(ctx, strconv.Itoa(port))
			if errors.Is(err, errServeRuleConflict) {
				err = preview.ErrAddressTaken
			}
			return address, err
		}
	}
	return preview.NewManager(config)
}
