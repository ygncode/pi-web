package rpc

import (
	"encoding/json"
	"fmt"
	"io"

	"pi-web/internal/chat"
	"pi-web/internal/workers"
)

type response struct {
	ID      string          `json:"id"`
	Type    string          `json:"type"`
	Command string          `json:"command"`
	Success bool            `json:"success"`
	Data    json.RawMessage `json:"data"`
	Error   string          `json:"error"`
	// failure is why pi can no longer answer. It is not from pi.
	failure error
	// settledRuns is how many runs were over when it came.
	settledRuns int
}

// refusal is the error of a response without success.
func (r response) refusal(command string) error {
	switch {
	case r.failure != nil:
		return r.failure
	case r.Error != "":
		return &workers.PiError{Problem: "pi refused " + command, Words: r.Error}
	}
	return fmt.Errorf("rpc %s rejected", command)
}

type model struct {
	ID       string `json:"id"`
	Name     string `json:"name"`
	Provider string `json:"provider"`
}

func WriteCommand(w io.Writer, cmd map[string]any) error {
	data, err := json.Marshal(cmd)
	if err != nil {
		return err
	}
	if _, err = w.Write(append(data, '\n')); err != nil {
		return fmt.Errorf("pi exited; start pi in a terminal in the same folder to see why: %w", err)
	}
	return nil
}

func buildSwitchSessionCommand(id, sessionPath string) map[string]any {
	return map[string]any{"id": id, "type": "switch_session", "sessionPath": sessionPath}
}

func BuildPromptCommand(id string, chat chat.Request, streaming bool) map[string]any {
	cmd := map[string]any{"id": id, "type": "prompt", "message": chat.Message}
	if len(chat.Images) > 0 {
		cmd["images"] = chat.Images
	}
	if streaming {
		cmd["streamingBehavior"] = "steer"
	}
	return cmd
}

func BuildGetStateCommand(id string) map[string]any {
	return map[string]any{"id": id, "type": "get_state"}
}

func BuildAbortCommand(id string) map[string]any {
	return map[string]any{"id": id, "type": "abort"}
}

// BuildClearQueueCommand takes the messages that wait for the current response
// away from pi and returns them. pi knows it since 0.84.4.
func BuildClearQueueCommand(id string) map[string]any {
	return map[string]any{"id": id, "type": "clear_queue"}
}

// BuildCompactCommand asks pi to compact the session. It is its own command:
// "/compact" sent as a prompt reaches the model as plain text.
func BuildCompactCommand(id, customInstructions string) map[string]any {
	cmd := map[string]any{"id": id, "type": "compact"}
	if customInstructions != "" {
		cmd["customInstructions"] = customInstructions
	}
	return cmd
}

// BuildBashCommand runs a shell command the user typed. pi adds it and its
// output to the session.
func BuildBashCommand(id, command string, excludeFromContext bool) map[string]any {
	cmd := map[string]any{"id": id, "type": "bash", "command": command}
	if excludeFromContext {
		cmd["excludeFromContext"] = true
	}
	return cmd
}

func BuildAbortBashCommand(id string) map[string]any {
	return map[string]any{"id": id, "type": "abort_bash"}
}

func BuildSetThinkingLevelCommand(id, level string) map[string]any {
	return map[string]any{"id": id, "type": "set_thinking_level", "level": level}
}

func BuildGetCommandsCommand(id string) map[string]any {
	return map[string]any{"id": id, "type": "get_commands"}
}
