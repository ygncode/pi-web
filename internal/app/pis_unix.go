//go:build !windows

package app

import (
	"context"
	"net"

	"pi-web/internal/pikeeper"
)

func servePis(ctx context.Context, listener net.Listener, agentDir string, hasJobs func() bool) {
	pikeeper.NewKeeper(agentDir, hasJobs).Serve(ctx, listener)
}
