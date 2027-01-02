package auth

import "context"

type remoteLineKey struct{}

// WithRemoteLine marks a request that arrived over this machine's own line to
// the piremotecontrol website. The website checked who sent it; Wrap lets it
// through. A context value cannot come from the network: only internal/remote,
// which builds these requests itself, sets it. enrollment is that of the line
// (remote.Config.Enrollment).
func WithRemoteLine(ctx context.Context, enrollment string) context.Context {
	return context.WithValue(ctx, remoteLineKey{}, enrollment)
}

// RemoteEnrollment is the enrollment of WithRemoteLine, "" without the mark.
func RemoteEnrollment(ctx context.Context) string {
	enrollment, _ := ctx.Value(remoteLineKey{}).(string)
	return enrollment
}

type websiteFilesKey struct{}

// WithWebsiteFiles marks a request over the line whose website passes on what
// saving a file needs. Only internal/remote sets it.
func WithWebsiteFiles(ctx context.Context) context.Context {
	return context.WithValue(ctx, websiteFilesKey{}, true)
}

// WebsitePassesFiles reports whether ctx carries the mark of WithWebsiteFiles.
func WebsitePassesFiles(ctx context.Context) bool {
	marked, _ := ctx.Value(websiteFilesKey{}).(bool)
	return marked
}

type websiteTerminalKey struct{}

// WithWebsiteTerminal marks a request over the line that may use the terminal,
// for the signed-in browser that owner names. Only internal/remote sets it, and
// only while the user has switched that on, on this computer.
func WithWebsiteTerminal(ctx context.Context, owner string) context.Context {
	return context.WithValue(ctx, websiteTerminalKey{}, owner)
}

// WebsiteTerminalOwner is the owner of WithWebsiteTerminal, "" without the mark.
func WebsiteTerminalOwner(ctx context.Context) string {
	owner, _ := ctx.Value(websiteTerminalKey{}).(string)
	return owner
}

// FromRemoteLine reports whether ctx carries the mark of WithRemoteLine.
func FromRemoteLine(ctx context.Context) bool {
	_, marked := ctx.Value(remoteLineKey{}).(string)
	return marked
}

// OtherComputer is another computer of the piremotecontrol account that sent a request.
// ID is bound to this computer's connection: compare it whole.
type OtherComputer struct {
	ID, Name string
	// ByUser is that computer's word that its user pressed this on a page.
	ByUser bool
}

type otherComputerKey struct{}

// WithOtherComputer marks a request of another computer of the account. It is neither the
// user nor the website, so it never has the mark of WithRemoteLine as well. Only
// internal/remote sets it.
func WithOtherComputer(ctx context.Context, computer OtherComputer) context.Context {
	return context.WithValue(ctx, otherComputerKey{}, computer)
}

// FromOtherComputer is the computer of WithOtherComputer.
func FromOtherComputer(ctx context.Context) (computer OtherComputer, ok bool) {
	computer, ok = ctx.Value(otherComputerKey{}).(OtherComputer)
	return computer, ok
}
