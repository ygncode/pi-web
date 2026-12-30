package auth

import "context"

type remoteLineKey struct{}

// WithRemoteLine marks a request that arrived over this machine's own line to
// the piremotecontrol website. The website checked who sent it; Wrap lets it
// through. A context value cannot come from the network: only internal/remote,
// which builds these requests itself, sets it.
func WithRemoteLine(ctx context.Context) context.Context {
	return context.WithValue(ctx, remoteLineKey{}, true)
}

// FromRemoteLine reports whether ctx carries the mark of WithRemoteLine.
func FromRemoteLine(ctx context.Context) bool {
	marked, _ := ctx.Value(remoteLineKey{}).(bool)
	return marked
}
