package sessions

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

const askCall = `{"type":"message","id":"q","parentId":"u","message":{"role":"assistant","content":[{"type":"text","text":"Hm."},` +
	`{"type":"toolCall","id":"c1","name":"pi_web_ask_user_question","arguments":{"questions":[{"question":"Merge\nthe \u202elogin PR?",` +
	`"reason":"Tests pass.","recommended":"Merge","options":[{"label":"Merge","description":"Now"},{"label":"Wait"},{"label":"Wait"}]}]}}]}}`

func message(id, parent, role, rest string) string {
	return fmt.Sprintf(`{"type":"message","id":%q,"parentId":%q,"message":{"role":%q%s}}`, id, parent, role, rest)
}

func TestOpenQuestion(t *testing.T) {
	header := `{"type":"session","id":"s","cwd":"/x"}`
	user := message("u", "", "user", `,"content":"go"`)
	result := message("r", "q", "toolResult", `,"toolCallId":"c1","details":{"awaitingChatReply":true}`)
	after := message("a", "r", "assistant", `,"content":[{"type":"text","text":"Waiting."}]`)
	for name, tc := range map[string]struct {
		lines []string
		open  bool
	}{
		"asked":                  {[]string{header, user, askCall, result, after}, true},
		"being asked":            {[]string{header, user, askCall}, true},
		"with other entries":     {[]string{header, user, askCall, result, `{"type":"session_info","id":"n","parentId":"r","name":"x"}`, ""}, true},
		"answered":               {[]string{header, user, askCall, result, after, message("u2", "a", "user", `,"content":"Merge"`)}, false},
		"another branch is open": {[]string{header, user, askCall, result, message("b", "u", "assistant", `,"content":[]`)}, false},
		"the tool failed":        {[]string{header, user, askCall, message("r", "q", "toolResult", `,"toolCallId":"c1","isError":true`)}, false},
		"cancelled":              {[]string{header, user, askCall, message("r", "q", "toolResult", `,"toolCallId":"c1","details":{"cancelled":true}`)}, false},
		"answered in the result": {[]string{header, user, strings.Replace(askCall, "pi_web_ask", "ask", 1), message("r", "q", "toolResult", `,"toolCallId":"c1","details":{"answers":{"Merge?":"Merge"}}`), message("a", "r", "assistant", `,"content":[{"type":"text","text":"Merged, all done."}]`)}, false},
		"no question":            {[]string{header, user, message("a", "u", "assistant", `,"content":[{"type":"text","text":"Done?"}]`)}, false},
		"far back": {[]string{header, user, askCall, result,
			message("a", "r", "assistant", `,"content":[{"type":"text","text":"`+strings.Repeat("x", questionTailBytes)+`"}]`)}, false},
	} {
		t.Run(name, func(t *testing.T) {
			path := filepath.Join(t.TempDir(), "s.jsonl")
			if err := os.WriteFile(path, []byte(strings.Join(tc.lines, "\n")+"\n"), 0o600); err != nil {
				t.Fatal(err)
			}
			question, err := OpenQuestion(path)
			if err != nil || (question != nil) != tc.open {
				t.Fatalf("%+v %v", question, err)
			}
			if !tc.open {
				return
			}
			part := question.Parts[0]
			if question.ID != "q" || part.Question != "Merge the login PR?" || part.Recommended != "Merge" ||
				len(part.Options) != 2 || part.Options[0].Description != "Now" {
				t.Fatalf("%+v", question)
			}
		})
	}
}

func TestTextsOfAQuestionAreCut(t *testing.T) {
	part := cleanPart(QuestionPart{Question: strings.Repeat("ü", 900), Recommended: "nowhere", Options: make([]QuestionOption, 9)})
	if len([]rune(part.Question)) != 500 || part.Recommended != "" || len(part.Options) != 0 {
		t.Fatalf("%+v", part)
	}
}
