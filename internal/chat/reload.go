package chat

import "strings"

// IsReloadCommand reports whether message is the "/reload" command. Like
// "/compact", pi knows it only in its terminal: sent as a prompt, the text goes
// to the model.
func IsReloadCommand(message string) bool {
	return strings.TrimSpace(message) == "/reload"
}
