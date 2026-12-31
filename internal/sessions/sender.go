package sessions

import (
	"regexp"
	"strings"
)

// senderMark is the line pi-web-ctl puts before a message that one session sends to
// another (sender_mark in pi_web.py). The page reads it too: session-sender.js.
var senderMark = regexp.MustCompile(`^\[From the session (?:"[^"\n]*" )?\([\w-]+\), not from the user\]\s*`)

// withoutSenderMark is what the message says, for titles.
func withoutSenderMark(text string) string {
	return senderMark.ReplaceAllString(strings.TrimSpace(text), "")
}
