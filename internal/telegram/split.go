package telegram

import (
	"strings"
	"unicode/utf16"
)

// MessageLimit is the length of a message, in UTF-16 units as Telegram counts.
const MessageLimit = 4096

// Split cuts text into at most parts messages, at the end of a line or word where there is
// one in the second half. When text is longer, rest stands at the end of the last one.
func Split(text string, parts int, rest string) []string {
	text = strings.TrimSpace(text)
	var messages []string
	for text != "" {
		if len(messages) == parts-1 && length(text) > MessageLimit {
			end := "\n\n" + rest
			head, _ := cut(text, MessageLimit-length(end))
			return append(messages, head+end)
		}
		var head string
		head, text = cut(text, MessageLimit)
		if head != "" {
			messages = append(messages, head)
		}
	}
	return messages
}

func length(text string) int {
	units := 0
	for _, r := range text {
		units += max(1, utf16.RuneLen(r))
	}
	return units
}

func cut(text string, limit int) (head, tail string) {
	units, end := 0, len(text)
	for i, r := range text {
		if units += max(1, utf16.RuneLen(r)); units > limit {
			end = i
			break
		}
	}
	if end < len(text) {
		for _, separator := range []string{"\n", " "} {
			if at := strings.LastIndex(text[:end], separator); at > end/2 {
				end = at
				break
			}
		}
	}
	return strings.TrimRight(text[:end], " \n"), strings.TrimLeft(text[end:], "\n")
}
