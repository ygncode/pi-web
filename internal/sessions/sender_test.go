package sessions

import (
	"os"
	"path/filepath"
	"testing"
)

func TestTitlesLeaveOutTheSender(t *testing.T) {
	for text, want := range map[string]string{
		`[From the session \"Release [2.4\" (019e-ab), not from the user]\n\nCheck the links`: "Check the links",
		`[From the session (019e-ab), not from the user]\n\nCheck the links`:                  "Check the links",
		`Check [From the session (019e-ab), not from the user]`:                               "Check [From the session (019e-ab), not from the user]",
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
	}
}
