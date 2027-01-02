package server

import (
	"fmt"
	"net/http"
	"strings"
	"testing"
)

// What a session of the hub writes to a session there is not the user's: its run is still
// reported to the session there that started it.
func TestAMessageOfAHubsSessionIsNotTheUsers(t *testing.T) {
	_, url, remote, _ := startGuest(t)
	setRoom(remote, 50, 50, 0)
	writeSessionFile(t, remote.sessionsDir, "p", "boss.jsonl")
	node, err := remote.swarms.Reserve("boss.jsonl", func(string, string) bool { return true })
	if err == nil {
		err = remote.swarms.Fill(node, "helper.jsonl")
	}
	if err != nil {
		t.Fatal(err)
	}
	makeOld(t, remote, "helper.jsonl", writeSessionFile(t, remote.sessionsDir, "p", "helper.jsonl"))
	address := url + "/m/pirc/api/chat/queue?id=helper.jsonl"
	// List does not say it, so as it is stored.
	sourceOfLast := func() (source string) {
		if err := remote.db.QueryRow(`SELECT source FROM chat_queue_source WHERE session_id = 'helper.jsonl' ORDER BY position DESC LIMIT 1`).Scan(&source); err != nil {
			t.Fatal(err)
		}
		return source
	}
	isUsersRun := func(source string) bool {
		remote.noteUserMessage("helper.jsonl", source)
		return remote.takeUserRun("helper.jsonl")
	}

	if status, answer := askFromProgram(t, address, `{"message":"By a session"}`, ""); status != http.StatusCreated {
		t.Fatal(status, answer)
	}
	if got := sourceOfLast(); got != sourceHubAgent || isUsersRun(got) {
		t.Fatalf("a session of the hub counts as the user: %q", got)
	}
	req := browserRequest(t, t.Context(), http.MethodPost, address, strings.NewReader(fmt.Sprintf(`{"message":%q}`, "By him")))
	if res, text := do(t, req); res.StatusCode != http.StatusCreated {
		t.Fatal(res.StatusCode, text)
	}
	if got := sourceOfLast(); got != sourceHub || !isUsersRun(got) {
		t.Fatalf("the user of the hub does not count: %q", got)
	}
}
