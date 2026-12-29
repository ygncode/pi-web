package workers

import "errors"

// PiError is a failure that pi described in its own words. Those can come from
// one of the user's extensions and hold a key, so Error leaves them out and is
// safe to log. ForBrowser returns them.
type PiError struct {
	Problem string // what failed, in pi-web's words
	Words   string
}

func (e *PiError) Error() string {
	return e.Problem + "; to see pi's own message, open the session in pi-web or start pi in a terminal in its folder"
}

// ForBrowser returns the message of err for the user's own browser, where pi's
// words are needed to fix the problem. Never log it: people post logs.
func ForBrowser(err error) string {
	var piError *PiError
	if errors.As(err, &piError) {
		return piError.Words
	}
	return err.Error()
}
