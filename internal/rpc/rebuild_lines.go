package rpc

import "encoding/json"

// isKnownFromPi reports whether pi writes such a line (1.11.0 and 1.12.0 have the same
// types), with every field that handleRPCLine reads in the form it expects: it drops what
// it cannot decode. TestKnowsTheLineTypesOfTheInstalledPi compares the list with pi.
func isKnownFromPi(text string) bool {
	var line struct {
		Type, Level, Method, StatusKey, WidgetKey, ToolName, Reason, ErrorMessage, ID string

		StatusText            *string
		Delta                 *string
		Aborted               bool
		Steering, WidgetLines []string
		AssistantMessageEvent struct {
			Type           string
			Delta, Content *string
		}
	}
	if json.Unmarshal([]byte(text), &line) != nil {
		return false
	}
	switch line.Type {
	case "response":
		return isKnownAnswer(text)
	case "message_update":
		event := line.AssistantMessageEvent
		switch event.Type {
		case "text_delta":
			return event.Delta != nil
		case "text_end":
			return event.Content != nil
		case "start", "text_start", "thinking_start", "thinking_delta", "thinking_end",
			"toolcall_start", "toolcall_delta", "toolcall_end", "done", "error":
			return true
		}
		return false
	case "message_start", "message_end":
		var message struct{ Message struct{ Role string } }
		return json.Unmarshal([]byte(text), &message) == nil && message.Message.Role != ""
	case "queue_update":
		return line.Steering != nil
	case "compaction_start":
		return line.Reason != ""
	case "compaction_end":
		var end struct{ Result *compactionResult }
		return line.Reason != "" && json.Unmarshal([]byte(text), &end) == nil
	case "bash_execution_update":
		return line.Delta != nil
	case "thinking_level_changed":
		return line.Level != ""
	case "extension_ui_request":
		switch line.Method {
		case "select", "confirm", "input", "editor", "notify", "setStatus", "setWidget", "setTitle", "set_editor_text":
			return true
		}
		return false
	case "agent_start", "agent_end", "agent_settled", "turn_start", "turn_end",
		"tool_execution_start", "tool_execution_update", "tool_execution_end",
		"entry_appended", "session_info_changed", "extension_error",
		"auto_retry_start", "auto_retry_end", "summarization_retry_scheduled",
		"summarization_retry_attempt_start", "summarization_retry_finished":
		return true
	}
	return false
}

func isKnownAnswer(text string) bool {
	var answer response
	var has struct{ Success *bool }
	// Without an id, pi could not read a command, and nobody knows which.
	if json.Unmarshal([]byte(text), &answer) != nil || json.Unmarshal([]byte(text), &has) != nil || has.Success == nil || answer.ID == "" {
		return false
	}
	if !answer.Success || len(answer.Data) == 0 {
		return true
	}
	switch answer.Command {
	case "prompt":
		var data struct{ Disposition string }
		if json.Unmarshal(answer.Data, &data) != nil {
			return false
		}
		switch data.Disposition {
		case "", "started", "queued", "handled": // "" is an older pi
			return true
		}
		return false
	case "bash":
		var data struct {
			Output    string
			ExitCode  *int
			Cancelled bool
		}
		return json.Unmarshal(answer.Data, &data) == nil
	case "compact":
		var data compactionResult
		return json.Unmarshal(answer.Data, &data) == nil
	}
	return true
}
