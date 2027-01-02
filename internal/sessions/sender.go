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
var computerMark = regexp.MustCompile(`^\[Sent from the computer "[^"\n]*"(?:, by the session "[^"\n]*")?(?: \(([A-Z0-9]+)\))?\]\s*`)

// AfterComputerMark is what a session wrote after the message of another computer with
// this id in its mark, up to the next one of a computer. ok is false when the message is
// not there: pi has not got it yet.
func AfterComputerMark(entries []map[string]any, id string) (after []map[string]any, ok bool) {
	for i, entry := range entries {
		message, _ := entry["message"].(map[string]any)
		if message == nil || message["role"] != "user" {
			continue
		}
		match := computerMark.FindStringSubmatch(strings.TrimSpace(extractMessageText(message["content"])))
		switch {
		case match == nil:
		case ok:
			return after[:len(after)-(len(entries)-i)], true
		case match[1] == id:
			after, ok = entries[i+1:], true
		}
	}
	return after, ok
}

// The lines around the rules that pi-web puts before the first message in a swarm, or
// after it for a skill (internal/server/swarm_rules.go). The page folds what is between
// them (session-sender.js), so no other text may have them: see WithoutRuleLines.
const (
	rulesBegin = "[Swarm rules from pi-web. The message is not part of them.]"
	rulesEnd   = "[End of the swarm rules]"
)

// WithoutRuleLines is for every text that pi-web did not write itself. A round bracket is
// in neither line, so none can be put together again from what is left.
func WithoutRuleLines(text string) string {
	for _, line := range []string{rulesBegin, rulesEnd} {
		text = strings.ReplaceAll(text, line, "("+line[1:])
	}
	return text
}

// WithRules puts the rules before the message, or after a skill: pi reads the command from
// the beginning and puts what follows after its text.
func WithRules(rules, message string) string {
	rules = rulesBegin + "\n" + WithoutRuleLines(rules) + "\n" + rulesEnd
	if strings.HasPrefix(message, "/") {
		if !strings.Contains(message, " ") {
			return message + " " + rules // pi ends the name only at a space
		}
		return message + "\n\n" + rules
	}
	return rules + "\n\n" + message
}

// HasRules is only for a text that went through WithoutRuleLines first.
func HasRules(message string) bool { return withoutRules(message) != strings.TrimSpace(message) }

func withoutRules(text string) string {
	text = strings.TrimSpace(text)
	if rest, ok := strings.CutPrefix(text, rulesBegin+"\n"); ok {
		if _, message, ok := strings.Cut(rest, "\n"+rulesEnd); ok {
			return strings.TrimSpace(message)
		}
	}
	if rest, ok := strings.CutSuffix(text, "\n"+rulesEnd); ok {
		if i := strings.LastIndex(rest, rulesBegin+"\n"); i >= 0 {
			return strings.TrimSpace(rest[:i])
		}
	}
	return text
}

var notInUUID = regexp.MustCompile(`[^\w-]+`)

// SenderMark is the same line for a message that pi-web writes for a session. Another
// machine can have chosen the uuid.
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
	if uuid = notInUUID.ReplaceAllString(uuid, ""); uuid == "" {
		uuid = "unknown"
	}
	return "[Sent by the session " + name + "(" + uuid[:min(len(uuid), 128)] + ")]"
}

// SenderOf is the UUID of the session that a message names as its sender, or "". It is
// a hint: a program can write any.
func SenderOf(message string) string {
	if match := senderMark.FindStringSubmatch(withoutRules(message)); match != nil {
		return match[1]
	}
	return ""
}

// withoutSenderMark is what the message says, for titles.
func withoutSenderMark(text string) string {
	return senderMark.ReplaceAllString(computerMark.ReplaceAllString(withoutRules(text), ""), "")
}
