package sessions

import (
	"regexp"
	"strings"
)

// senderMark is the line pi-web-ctl puts before a message that one session sends to
// another (sender_mark in pi_web.py). The page reads it too: session-sender.js.
var senderMark = regexp.MustCompile(`^\[Sent by the session (?:"[^"\n]*" )?\(([\w-]+)\)\]\s*`)

// computerMark is what this computer puts before a message of another one (controlMark in
// internal/server).
var computerMark = regexp.MustCompile(`^\[Sent from the computer "[^"\n]*"(?:, by the session "[^"\n]*")?\]\s*`)

// SenderMark is the same line for a message that pi-web writes for a session.
func SenderMark(name, uuid string) string {
	name = strings.TrimSpace(strings.Map(func(r rune) rune {
		if strings.ContainsRune(`"[]`, r) {
			return -1
		}
		return r
	}, PlainLine(name, 80)))
	if name != "" {
		name = `"` + name + `" `
	}
	return "[Sent by the session " + name + "(" + uuid + ")]"
}

// SenderOf is the UUID of the session that a message names as its sender, or "". It is
// a hint: a program can write any.
func SenderOf(message string) string {
	if match := senderMark.FindStringSubmatch(strings.TrimSpace(message)); match != nil {
		return match[1]
	}
	return ""
}

// withoutSenderMark is what the message says, for titles.
func withoutSenderMark(text string) string {
	return senderMark.ReplaceAllString(computerMark.ReplaceAllString(strings.TrimSpace(text), ""), "")
}
