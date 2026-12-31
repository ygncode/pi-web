package rpc

import (
	"encoding/json"
	"slices"
)

// isKnownFromPi reports whether pi writes such a line (1.11.0 and 1.12.0 have the same
// types), with every field that handleRPCLine reads in the form it expects: it drops what
// it cannot decode. A missing field counts too, unless pi leaves it out itself: the text
// of a cleared status, the exit code of a stopped command, the id of an extension's
// command, the estimate after a compaction, and the disposition before pi had it.
// TestKnowsTheLineTypesOfTheInstalledPi compares the list with pi.
func isKnownFromPi(text string) bool {
	var line struct {
		Type, Level, Method, StatusKey, WidgetKey, ToolName, Reason, ID string

		StatusText            *string
		Delta                 *string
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
		var message struct {
			Message struct {
				Role    string
				Content json.RawMessage
			}
		}
		if json.Unmarshal([]byte(text), &message) != nil || message.Message.Role == "" {
			return false
		}
		return message.Message.Role != "user" || isKnownContent(message.Message.Content)
	case "queue_update":
		return line.Steering != nil
	case "compaction_start":
		return line.Reason != ""
	case "compaction_end":
		var end struct {
			Result       json.RawMessage
			Aborted      *bool
			ErrorMessage *string
		}
		if line.Reason == "" || json.Unmarshal([]byte(text), &end) != nil || end.Aborted == nil {
			return false
		}
		if len(end.Result) > 0 {
			return isKnownCompaction(end.Result)
		}
		return *end.Aborted || end.ErrorMessage != nil
	case "bash_execution_update":
		return line.Delta != nil
	case "thinking_level_changed":
		return line.Level != ""
	case "extension_ui_request":
		switch line.Method {
		case "setStatus":
			return line.StatusKey != ""
		case "setWidget":
			return line.WidgetKey != ""
		case "select", "confirm", "input", "editor", "notify", "setTitle", "set_editor_text":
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
	var has struct {
		Success *bool
		Error   *string
	}
	// Without an id, pi could not read a command, and nobody knows which.
	if json.Unmarshal([]byte(text), &answer) != nil || json.Unmarshal([]byte(text), &has) != nil || has.Success == nil || answer.ID == "" || answer.Command == "" {
		return false
	}
	if !answer.Success {
		return has.Error != nil
	}
	switch answer.Command {
	case "prompt":
		if len(answer.Data) == 0 {
			return true // an older pi
		}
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
			Output    *string
			ExitCode  *int
			Cancelled *bool
		}
		return json.Unmarshal(answer.Data, &data) == nil && data.Output != nil && data.Cancelled != nil
	case "compact":
		return isKnownCompaction(answer.Data)
	case "clear_queue":
		var data struct{ Steering, FollowUp []string }
		return json.Unmarshal(answer.Data, &data) == nil && data.Steering != nil && data.FollowUp != nil
	}
	return true
}

func isKnownCompaction(text json.RawMessage) bool {
	var result struct {
		FirstKeptEntryID     *string
		TokensBefore         *int
		EstimatedTokensAfter *int
	}
	return json.Unmarshal(text, &result) == nil && result.FirstKeptEntryID != nil && result.TokensBefore != nil
}

// isKnownContent is for a message of the user, whose text finds its copy.
func isKnownContent(content json.RawMessage) bool {
	var text *string
	if json.Unmarshal(content, &text) == nil {
		return text != nil
	}
	type contentPart struct {
		Type string
		Text *string
	}
	var parts []contentPart
	return json.Unmarshal(content, &parts) == nil && !slices.ContainsFunc(parts, func(part contentPart) bool {
		return part.Type == "" || (part.Type == "text" && part.Text == nil)
	})
}
