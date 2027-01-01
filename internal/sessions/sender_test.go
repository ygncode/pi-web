package sessions

import (
	"os"
	"path/filepath"
	"testing"
)

func TestTitlesLeaveOutTheSender(t *testing.T) {
	for text, want := range map[string]string{
		`[Sent by the session \"Release [2.4\" (019e-ab)]\n\nCheck the links`: "Check the links",
		`[Sent by the session (019e-ab)]\n\nCheck the links`:                  "Check the links",
		`[Swarm rules from pi-web. The message is not part of them.]\nYou lead.\n- Split.\n[End of the swarm rules]\n\n[Sent by the session (019e-ab)]\n\nCheck the links`: "Check the links",
		`/skill:review\n\n[Swarm rules from pi-web. The message is not part of them.]\nYou lead.\n[End of the swarm rules]`:                                                "/skill:review",
		`Check [Sent by the session (019e-ab)]`:                                        "Check [Sent by the session (019e-ab)]",
		`[Sent from the computer \"win\", by the session \"Lead\"]\n\nCheck the links`: "Check the links",
		`[Sent from the computer \"win\" (AB12)]\n\nCheck the links`:                   "Check the links",
		`[Sent from the computer \"win\"]\n\nCheck the links`:                          "Check the links",
	} {
		path := filepath.Join(t.TempDir(), "s.jsonl")
		lines := `{"type":"session","id":"s"}` + "\n" + `{"type":"message","message":{"role":"user","content":"` + text + `"}}` + "\n"
		if err := os.WriteFile(path, []byte(lines), 0600); err != nil {
			t.Fatal(err)
		}
		inputs, err := ReadTitleInputs(path)
		if err != nil {
			t.Fatal(err)
		}
		if inputs.FirstUserText != want || inputs.LastUserText != want {
			t.Errorf("title inputs of %q = %q, %q", text, inputs.FirstUserText, inputs.LastUserText)
		}
		summary, err := ParseSummary(path, "s.jsonl", "p")
		if err != nil {
			t.Fatal(err)
		}
		if summary.Name != want {
			t.Errorf("name of %q = %q", text, summary.Name)
		}
		// The header of a session reads its name from the whole file.
		session, err := ParseFile(path, "p", "s.jsonl")
		if err != nil {
			t.Fatal(err)
		}
		if session.Name != want {
			t.Errorf("name of %q in the whole file = %q", text, session.Name)
		}
	}
}

func TestAfterComputerMark(t *testing.T) {
	message := func(role, text string) map[string]any {
		return map[string]any{"type": "message", "message": map[string]any{"role": role, "content": []any{map[string]any{"type": "text", "text": text}}}}
	}
	entries := []map[string]any{
		message("user", "[Sent from the computer \"win\" (OLD1)]\n\ncontinue"), message("assistant", "old"),
		message("user", "[Sent from the computer \"win\", by the session \"x\" (NEW2)]\n\ncontinue"),
		{"type": "model_change"}, message("toolResult", "[Sent from the computer \"win\" (NEW2)]"), message("assistant", "new"),
	}
	for id, want := range map[string]int{"OLD1": 1, "NEW2": 3, "": -1, "NONE": -1} {
		after, ok := AfterComputerMark(entries, id)
		if ok != (want >= 0) || ok && len(after) != want {
			t.Errorf("%q: %d %v", id, len(after), ok)
		}
	}
}
