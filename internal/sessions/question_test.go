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
			end, err := ReadEnd(path)
			question := end.Question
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

func TestARunThatWasCutOff(t *testing.T) {
	user := message("u", "", "user", `,"content":"go"`)
	call := message("a", "u", "assistant", `,"content":[{"type":"toolCall","id":"c","name":"bash","arguments":{}}],"stopReason":"toolUse"`)
	result := message("r", "a", "toolResult", `,"toolCallId":"c"`)
	for name, tc := range map[string]struct {
		want  bool
		lines []string
	}{
		"nothing asked":    {false, []string{`{"type":"model_change","id":"m"}`}},
		"no answer":        {true, []string{user}},
		"during a call":    {true, []string{user, call}},
		"after the result": {true, []string{user, call, result}},
		"answered":         {false, []string{user, call, result, message("b", "r", "assistant", `,"content":[],"stopReason":"stop"`), `{"type":"session_info","id":"n","parentId":"b","name":"x"}`}},
		"too long":         {false, []string{user, message("b", "u", "assistant", `,"content":[],"stopReason":"length"`)}},
	} {
		path := filepath.Join(t.TempDir(), "s.jsonl")
		if err := os.WriteFile(path, []byte(strings.Join(tc.lines, "\n")+"\n"), 0o600); err != nil {
			t.Fatal(err)
		}
		if end, err := ReadEnd(path); err != nil || end.IsCutOff != tc.want {
			t.Errorf("%s: %+v %v", name, end, err)
		}
	}
}

func TestHowTheLastAnswerEnded(t *testing.T) {
	user := message("u", "", "user", `,"content":"go"`)
	failed := message("a", "u", "assistant", `,"content":[],"stopReason":"error"`)
	for _, tc := range []struct {
		want  string
		lines []string
	}{
		{"error", []string{user, failed}},
		{"stop", []string{user, failed, message("b", "a", "assistant", `,"content":[],"stopReason":"stop"`)}},
		{"", []string{user, failed, message("u2", "a", "user", `,"content":"again"`)}},
	} {
		path := filepath.Join(t.TempDir(), "s.jsonl")
		if err := os.WriteFile(path, []byte(strings.Join(tc.lines, "\n")+"\n"), 0o600); err != nil {
			t.Fatal(err)
		}
		if end, err := ReadEnd(path); err != nil || end.StopReason != tc.want {
			t.Errorf("%+v %v, want %q", end, err, tc.want)
		}
	}
}

func TestTheStepASessionIsAt(t *testing.T) {
	for want, content := range map[string]string{
		"":                 `[{"type":"text","text":"Done."}]`,
		"bash npm test":    `[{"type":"text","text":"Now"},{"type":"toolCall","name":"bash","arguments":{"timeout":5,"command":"npm\n test"}}]`,
		"edit src/a.js":    `[{"type":"toolCall","name":"bash","arguments":{"command":"ls"}},{"type":"toolCall","name":"edit","arguments":{"path":"src/a.js"}}]`,
		"my_tool":          `[{"type":"toolCall","name":"my_tool","arguments":{"command":7}}]`,
		"no_arguments_yet": `[{"type":"toolCall","name":"no_arguments_yet"}]`,
	} {
		if got := stepIn([]byte(content)); got != want {
			t.Errorf("%q, want %q", got, want)
		}
	}
}

func TestUserTextsFrom(t *testing.T) {
	path := filepath.Join(t.TempDir(), "s.jsonl")
	first := `{"type":"message","id":"a","message":{"role":"user","content":"before"}}` + "\n"
	rest := `{"type":"message","id":"b","message":{"role":"user","content":[{"type":"text","text":"one"}]}}` + "\n" +
		`{"type":"message","id":"c","message":{"role":"assistant","content":"says \"user\""}}` + "\n" +
		`{"type":"message","id":"d","message":{"role":"user","content":"two"}}`
	if err := os.WriteFile(path, []byte(first+rest), 0o600); err != nil {
		t.Fatal(err)
	}
	if texts, err := UserTextsFrom(path, int64(len(first))); err != nil || strings.Join(texts, "|") != "one|two" {
		t.Fatalf("%q %v", texts, err)
	}
	if _, err := UserTextsFrom(path, 10_000); err == nil {
		t.Fatal("a shorter file is another one")
	}
}
