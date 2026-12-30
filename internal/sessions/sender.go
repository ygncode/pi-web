package sessions

import (
	"regexp"
	"strings"
)

// senderMark is the line pi-web-ctl puts before a message that one session sends to
// another (sender_mark in pi_web.py). The page reads it too: session-sender.js.
var senderMark = regexp.MustCompile(`^\[Sent by the session (?:"[^"\n]*" )?\([\w-]+\)\]\s*`)

// A skill or prompt template has the line at its end.
var senderMarkAtEnd = regexp.MustCompile(`\n\[From the session (?:"[^"\n]*" )?\([\w-]+\), not from the user\]\s*$`)

// IsFromSession reports whether another session sent the message with pi-web-ctl. It is
// a hint: a program can leave the line out.
func IsFromSession(text string) bool {
	return senderMark.MatchString(strings.TrimSpace(text)) || senderMarkAtEnd.MatchString(text)
}

// withoutSenderMark is what the message says, for titles.
func withoutSenderMark(text string) string {
	return senderMark.ReplaceAllString(strings.TrimSpace(text), "")
}
