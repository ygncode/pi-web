package sessions

import (
	"bufio"
	"bytes"
	"encoding/json"
	"errors"
	"io"
	"os"
	"slices"
	"strings"
	"unicode"
)

// How much of the end of a session is searched for an open question. pi stops after
// it has asked, so little follows.
const questionTailBytes = 1 << 20

// Question is a call of the question tool that nobody has answered. Its texts are from
// a model: they are cut, and have no characters that could change how they read.
type Question struct {
	ID    string         `json:"id"` // of the entry with the call
	Parts []QuestionPart `json:"parts"`
}

type QuestionPart struct {
	Question    string           `json:"question"`
	Reason      string           `json:"reason,omitempty"`
	Recommended string           `json:"recommended,omitempty"` // the label of an option
	MultiSelect bool             `json:"multiSelect,omitempty"`
	Options     []QuestionOption `json:"options"`
}

type QuestionOption struct {
	Label       string `json:"label"`
	Description string `json:"description,omitempty"`
}

// The same names as QUESTION_TOOLS in activity-rows.js.
var questionTools = []string{"ask_user_question", "pi_web_ask_user_question", "ask_question"}

type questionEntry struct {
	Type     string `json:"type"`
	ID       string `json:"id"`
	ParentID string `json:"parentId"`
	Message  struct {
		Role       string          `json:"role"`
		Content    json.RawMessage `json:"content"`
		ToolCallID string          `json:"toolCallId"`
		StopReason string          `json:"stopReason"`
		Error      string          `json:"errorMessage"`
		IsError    bool            `json:"isError"`
		Details    json.RawMessage `json:"details"`
	} `json:"message"`
}

// End is how the conversation of a session stands.
type End struct {
	// Question is the last one, nil when there is none or a message of the user came
	// after it.
	Question *Question
	// StopReason is pi's word for how its last answer ended, such as "stop", "error" or
	// "aborted". "" when a message of the user has no answer.
	StopReason string
	// Text is what pi wrote in that answer, and Error why it failed.
	Text, Error string
	// IsCutOff: pi stopped in the middle, after a message, a tool call or its result.
	IsCutOff bool
	// ID is the last entry of the conversation, "" without one.
	ID string
	// Step is the last tool call of its last answer, such as "bash npm test". It is one
	// line of a model's text.
	Step string
}

func ReadEnd(path string) (End, error) {
	var end End
	file, err := os.Open(path)
	if err != nil {
		return end, err
	}
	defer file.Close()
	info, err := file.Stat()
	if err != nil {
		return end, err
	}
	start := max(0, info.Size()-questionTailBytes)
	tail, err := io.ReadAll(io.NewSectionReader(file, start, info.Size()-start))
	if err != nil {
		return end, err
	}
	lines := bytes.Split(tail, []byte("\n"))
	if start > 0 {
		lines = lines[1:] // cut in the middle
	}
	return endOf(lines), nil
}

// EndOf is ReadEnd for the last entries of a session on another machine.
func EndOf(entries []json.RawMessage) End { return endOf(linesOf(entries)) }

// EndBefore is how the run before the last message of the user ended. isThere is false
// when entries do not go back to that run.
func EndBefore(entries []json.RawMessage) (end End, isThere bool) {
	lines := linesOf(entries)
	next := ""
	for i, line := range slices.Backward(lines) {
		var entry questionEntry
		if json.Unmarshal(line, &entry) != nil || entry.ID == "" || (next != "" && entry.ID != next) {
			continue
		}
		next = entry.ParentID
		if entry.Type != "message" || entry.Message.Role != "user" {
			continue
		}
		for before := i; before > 0 && next != ""; before-- {
			var parent questionEntry
			if json.Unmarshal(lines[before-1], &parent) == nil && parent.ID == next {
				end = endOf(lines[:before])
				return end, end.ID != ""
			}
		}
		end = endOf(lines[:i]) // pi starts a new root when it resumes a session
		return end, end.ID != ""
	}
	return End{}, false
}

func linesOf(entries []json.RawMessage) [][]byte {
	lines := make([][]byte, len(entries))
	for i, entry := range entries {
		lines[i] = entry
	}
	return lines
}

func endOf(lines [][]byte) (end End) {
	settled := map[string]bool{} // calls whose result waits for no message
	isLastSeen := false
	next := "" // the entry before, on the branch that is open
	for _, line := range slices.Backward(lines) {
		var entry questionEntry
		if json.Unmarshal(line, &entry) != nil || entry.ID == "" || (next != "" && entry.ID != next) {
			continue
		}
		next = entry.ParentID
		if entry.Type == "message" {
			if role := entry.Message.Role; !isLastSeen && (role == "user" || role == "toolResult" || role == "assistant") {
				isLastSeen = true
				end.ID = entry.ID
				end.IsCutOff = role != "assistant" || entry.Message.StopReason == "toolUse"
			}
			switch entry.Message.Role {
			case "user":
				return end
			case "toolResult":
				// Other question tools wait, and have the answer in their result.
				var details struct {
					AwaitingChatReply bool `json:"awaitingChatReply"`
				}
				_ = json.Unmarshal(entry.Message.Details, &details)
				if entry.Message.IsError || !details.AwaitingChatReply {
					settled[entry.Message.ToolCallID] = true
				}
			case "assistant":
				if end.StopReason == "" {
					end.StopReason, end.Error = entry.Message.StopReason, entry.Message.Error
					end.Text = strings.TrimSpace(extractRawText(entry.Message.Content))
					end.Step = stepIn(entry.Message.Content)
				}
				if end.Question = questionIn(entry, settled); end.Question != nil {
					return end
				}
			}
		}
		if next == "" {
			return end
		}
	}
	return end
}

// stepArguments are what a tool call is about, in the order they are looked for.
var stepArguments = []string{"command", "path", "file_path", "pattern", "query", "url"}

func stepIn(content json.RawMessage) string {
	var blocks []struct {
		Type      string         `json:"type"`
		Name      string         `json:"name"`
		Arguments map[string]any `json:"arguments"`
	}
	if json.Unmarshal(content, &blocks) != nil {
		return ""
	}
	for _, block := range slices.Backward(blocks) {
		if block.Type != "toolCall" {
			continue
		}
		step := block.Name
		for _, name := range stepArguments {
			if about, ok := block.Arguments[name].(string); ok && about != "" {
				step += " " + about
				break
			}
		}
		return PlainLine(step, 200)
	}
	return ""
}

func questionIn(entry questionEntry, settled map[string]bool) *Question {
	var blocks []struct {
		Type      string          `json:"type"`
		ID        string          `json:"id"`
		Name      string          `json:"name"`
		Arguments json.RawMessage `json:"arguments"`
	}
	if json.Unmarshal(entry.Message.Content, &blocks) != nil {
		return nil
	}
	for _, block := range slices.Backward(blocks) {
		if block.Type != "toolCall" || !slices.Contains(questionTools, block.Name) || settled[block.ID] {
			continue
		}
		var arguments struct {
			Questions []QuestionPart `json:"questions"`
		}
		if json.Unmarshal(block.Arguments, &arguments) != nil {
			continue
		}
		question := &Question{ID: entry.ID}
		for _, part := range arguments.Questions[:min(len(arguments.Questions), 4)] {
			if part = cleanPart(part); part.Question != "" {
				question.Parts = append(question.Parts, part)
			}
		}
		if len(question.Parts) > 0 {
			return question
		}
	}
	return nil
}

func cleanPart(part QuestionPart) QuestionPart {
	options := []QuestionOption{}
	for _, option := range part.Options[:min(len(part.Options), 6)] {
		option.Label, option.Description = PlainLine(option.Label, 100), PlainLine(option.Description, 300)
		isTaken := slices.ContainsFunc(options, func(other QuestionOption) bool { return other.Label == option.Label })
		if option.Label != "" && !isTaken {
			options = append(options, option)
		}
	}
	part.Options = options
	part.Question, part.Reason, part.Recommended = PlainLine(part.Question, 500), PlainLine(part.Reason, 500), PlainLine(part.Recommended, 100)
	if !slices.ContainsFunc(options, func(option QuestionOption) bool { return option.Label == part.Recommended }) {
		part.Recommended = ""
	}
	return part
}

// PlainLine is for a text of a model or a name: one line, cut to limit characters. It
// removes control characters, and those that turn the direction of text.
func PlainLine(text string, limit int) string {
	text = strings.Map(func(r rune) rune {
		switch {
		case unicode.IsSpace(r):
			return ' '
		case r == '\u200c' || r == '\u200d': // joins letters in some languages, and emoji
			return r
		case unicode.IsControl(r) || unicode.Is(unicode.Cf, r):
			return -1
		}
		return r
	}, text)
	text = strings.Join(strings.Fields(text), " ")
	if runes := []rune(text); len(runes) > limit {
		return string(runes[:limit-1]) + "…"
	}
	return text
}

// UserTextsFrom returns the messages of users that were written to a session file after
// its first offset bytes, on any branch. It fails when the file is shorter.
func UserTextsFrom(path string, offset int64) ([]string, error) {
	file, err := os.Open(path)
	if err != nil {
		return nil, err
	}
	defer file.Close()
	if info, err := file.Stat(); err != nil || info.Size() < offset {
		return nil, errors.Join(err, errors.New("the session file is another one"))
	}
	if _, err := file.Seek(offset, io.SeekStart); err != nil {
		return nil, err
	}
	var texts []string
	for reader := bufio.NewReader(file); ; {
		line, err := reader.ReadBytes('\n')
		var entry questionEntry
		if bytes.Contains(line, []byte(`"user"`)) && json.Unmarshal(line, &entry) == nil && entry.Type == "message" && entry.Message.Role == "user" {
			texts = append(texts, extractRawText(entry.Message.Content))
		}
		if errors.Is(err, io.EOF) {
			return texts, nil
		}
		if err != nil {
			return nil, err
		}
	}
}
