package chat

import (
	"strings"
	"unicode"
)

// CompactCommand reports whether message is the "/compact" command and
// returns the instructions after it. pi's own prompt path does not know the
// command: sent as a prompt, the text goes to the model. Every path that
// forwards user text therefore asks here first.
//
// pi's terminal accepts "/compact" and "/compact <instructions>". Any
// whitespace after the command counts here, so "/compact\nkeep the API
// notes" compacts as well instead of reaching the model.
func CompactCommand(message string) (instructions string, ok bool) {
	rest, found := strings.CutPrefix(strings.TrimSpace(message), "/compact")
	if !found {
		return "", false
	}
	if rest != "" && !unicode.IsSpace([]rune(rest)[0]) {
		return "", false
	}
	return strings.TrimSpace(rest), true
}
