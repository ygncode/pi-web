package sessions

import (
	"regexp"
	"strings"
)

// senderMark is the line pi-web-ctl puts before a message that one session sends to
// another (sender_mark in pi_web.py). The page reads it too: session-sender.js.
var senderMark = regexp.MustCompile(`^\[Sent by the session (?:"[^"\n]*" )?\(([\w-]+)\)\]\s*`)

// swarmRules are before the first message in a swarm (internal/server/swarm_rules.go),
// or after a skill.
var swarmRules = regexp.MustCompile(`(?s)^\[Swarm rules from pi-web\. .*?\n\[End of the swarm rules\]\s*|\s*\[Swarm rules from pi-web\. .*?\n\[End of the swarm rules\]\s*$`)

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
	message = swarmRules.ReplaceAllString(strings.TrimSpace(message), "")
	if match := senderMark.FindStringSubmatch(message); match != nil {
		return match[1]
	}
	return ""
}

// withoutSenderMark is what the message says, for titles.
func withoutSenderMark(text string) string {
	text = swarmRules.ReplaceAllString(strings.TrimSpace(text), "")
	return senderMark.ReplaceAllString(text, "")
}
