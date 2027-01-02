package server

import (
	"fmt"
	"net/http"
	"os"
	"slices"
	"strings"
	"testing"
	"time"

	"pi-web/internal/control"
	"pi-web/internal/remote"
	"pi-web/internal/swarms"
)

// startWebsiteSwarm: lead.jsonl on win runs pi-web-ctl, and the website is between win and
// mini. Nothing else connects them.
func startWebsiteSwarm(t *testing.T) (site *controlWebsite, win, mini *Server, url string, there *pauseSender, ctl piWebCtl) {
	t.Helper()
	site = newControlWebsite(t)
	there = &pauseSender{}
	mini, _ = startPiWeb(t, remoteToken, there)
	win, srv := startPiWeb(t, hubToken, &swarmSender{session: "lead.jsonl", pid: os.Getpid()})
	if err := win.EnableLocalCLI(); err != nil {
		t.Fatal(err)
	}
	writeSessionFile(t, win.sessionsDir, "p", "lead.jsonl")
	site.connect(mini, controlMiniID)
	site.connect(win, controlWinID)
	win.startTask(win.followMachineRuns)
	return site, win, mini, srv.URL, there, newPiWebCtl(t, win.agentDir, srv.URL, hubToken, t.TempDir(), "")
}

func (site *controlWebsite) countAsked() int {
	site.mu.Lock()
	defer site.mu.Unlock()
	return len(site.asked)
}

func TestASwarmThroughTheWebsite(t *testing.T) {
	site, win, mini, url, _, ctl := startWebsiteSwarm(t)
	id, _ := ctl.json("session", "new", "--machine", "mini", "--project", t.TempDir(), "--name", "Build there")["id"].(string)
	all, count := swarmOfLead(t, url)
	if count != 2 || all[1].ID != id || all[1].MachineName != "mini" || all[1].StartedBy != "lead.jsonl" || all[1].State == "offline" {
		t.Fatalf("%d %+v", count, all)
	}
	if isLed, err := mini.isLedFrom(mini.websiteKey(controlWinID), id); err != nil || !isLed {
		t.Fatal("mini does not know who leads it", err)
	}

	// Its end comes as a report, once.
	saysThere(t, mini, id, "a1", "", builtThere)
	mini.queueControlNews(control.Caller{ID: mini.websiteKey(controlWinID)}, remote.ControlNews{SessionID: id, State: "finished"})
	waitUntil(t, "the report", func() bool { return len(reports(t, win)) == 1 })
	if report := reports(t, win)[0]; !strings.Contains(report, "Built.") || !strings.Contains(report, "on mini") {
		t.Fatal(report)
	}
	// A page that asks again costs nothing.
	asked := 0
	waitUntil(t, "the end of the look after the news", func() bool {
		asked = site.countAsked()
		swarmOfLead(t, url)
		return site.countAsked() == asked
	})
	time.Sleep(300 * time.Millisecond)
	swarmOfLead(t, url)
	asked = site.countAsked()
	for range 5 {
		swarmOfLead(t, url)
	}
	if now := site.countAsked(); now != asked {
		t.Fatalf("%d requests for pages that look again", now-asked)
	}
	if now := len(reports(t, win)); now != 1 {
		t.Fatal(now, "reports")
	}
}

func TestPauseAndResumeThroughTheWebsite(t *testing.T) {
	_, win, mini, url, _, ctl := startWebsiteSwarm(t)
	id, _ := ctl.json("session", "new", "--machine", "mini", "--project", t.TempDir())["id"].(string)
	tell := func(body string) {
		req := browserRequest(t, t.Context(), http.MethodPost, url+"/api/swarm?id=lead.jsonl", strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		if res, text := do(t, req); res.StatusCode != http.StatusOK {
			t.Fatal(res.StatusCode, text)
		}
	}
	tell(`{"pause":true}`)
	waitUntil(t, "the pause there", func() bool { return mini.isPaused(id) })
	tell(`{"resume":true}`)
	waitUntil(t, "the resume there", func() bool { return !mini.isPaused(id) })

	// Without a press on a page mini refuses, and that is final.
	tell(`{"pause":true}`)
	waitUntil(t, "the second pause", func() bool { return mini.isPaused(id) })
	swarm, err := win.swarms.Of("lead.jsonl")
	if err != nil {
		t.Fatal(err)
	}
	if err := win.orderAway(t.Context(), swarm, swarms.OrderResume, false, false); err != nil {
		t.Fatal(err)
	}
	waitUntil(t, "the refusal", func() bool {
		order, _, err := win.swarms.OrderOf(win.websiteKey(controlMiniID), id)
		return err == nil && order.State == swarms.OrderNeedsUser
	})
	if !mini.isPaused(id) {
		t.Fatal("resumed without the user")
	}
	if all, _ := swarmOfLead(t, url); all[1].Pause != swarms.OrderNeedsUser {
		t.Fatalf("the page does not say it: %+v", all[1])
	}
	tell(`{"resume":true}`)
	waitUntil(t, "the resume by a press", func() bool { return !mini.isPaused(id) })
}

// The website refuses more stops of another computer than it lets be open.
func TestAPauseOfALargeSwarmThroughTheWebsiteSendsTwoOrdersAtOnce(t *testing.T) {
	site, win, mini, _, _, ctl := startWebsiteSwarm(t)
	var ids []string
	for range 5 {
		id, _ := ctl.json("session", "new", "--machine", "mini", "--project", t.TempDir())["id"].(string)
		ids = append(ids, id)
	}
	swarm, err := win.swarms.Of("lead.jsonl")
	if err != nil {
		t.Fatal(err)
	}
	if err := win.orderAway(t.Context(), swarm, swarms.OrderPause, false, true); err != nil {
		t.Fatal(err)
	}
	for _, id := range ids {
		if !mini.isPaused(id) {
			t.Errorf("%s is not paused", id)
		}
	}
	site.mu.Lock()
	defer site.mu.Unlock()
	if site.mostOrders != maxWebsiteOrders {
		t.Errorf("%d orders open at once, want %d", site.mostOrders, maxWebsiteOrders)
	}
}

func TestALostStartThroughTheWebsiteIsFound(t *testing.T) {
	site, _, mini, url, _, ctl := startWebsiteSwarm(t)
	ctl.json("session", "list", "--machine", "mini")
	site.mu.Lock()
	site.lose = true
	site.mu.Unlock()
	id, _ := ctl.json("session", "new", "--machine", "mini", "--project", t.TempDir())["id"].(string)
	if all, count := swarmOfLead(t, url); count != 2 || all[1].ID != id {
		t.Fatalf("%d %+v", count, all)
	}
	if list, err := mini.cache.LoadAll(mini.sessionsDir); err != nil || len(list) != 1 {
		t.Fatal(len(list), "sessions there", err)
	}
}

func TestNoStartWhileTheComputerIsSwitchedOff(t *testing.T) {
	_, win, mini, url, _, ctl := startWebsiteSwarm(t)
	ctl.json("session", "new", "--machine", "mini", "--project", t.TempDir())
	if remote.Command([]string{"control", "off"}, remote.AgentDirs{Default: mini.agentDir}, nil, os.Stderr, os.Stderr) != 0 {
		t.Fatal("could not switch it off")
	}
	if out, err := ctl.run("session", "new", "--machine", "mini", "--project", t.TempDir()); err == nil || !strings.Contains(out, "switched this off") {
		t.Fatal(out)
	}
	win.websiteSeen.drop(win.websiteKey(controlMiniID))
	if all, count := swarmOfLead(t, url); count != 2 || all[1].State != "offline" {
		t.Fatalf("a refused start takes a place: %d %+v", count, all)
	}
}

// A page reads the swarm again after each look, and must not cause the next look by that.
func TestAnOpenPageDoesNotAskForEver(t *testing.T) {
	site, win, mini, url, _, ctl := startWebsiteSwarm(t)
	ctl.json("session", "new", "--machine", "mini", "--project", t.TempDir())
	if remote.Command([]string{"control", "off"}, remote.AgentDirs{Default: mini.agentDir}, nil, os.Stderr, os.Stderr) != 0 {
		t.Fatal("could not switch it off")
	}
	swarm, err := win.swarms.Of("lead.jsonl")
	if err != nil {
		t.Fatal(err)
	}
	if err := win.orderAway(t.Context(), swarm, swarms.OrderPause, false, false); err != nil {
		t.Fatal(err)
	}
	read := func(times int) {
		for range times {
			swarmOfLead(t, url)
			time.Sleep(50 * time.Millisecond)
		}
	}
	read(20)
	asked := site.countAsked()
	read(20)
	if more := site.countAsked() - asked; more > 0 {
		t.Fatalf("%d more requests to a computer that is switched off", more)
	}
	if all, _ := swarmOfLead(t, url); all[1].State != "offline" || all[1].Why != "control_off" {
		t.Fatalf("the page does not say why: %+v", all[1])
	}
}

// Each request costs the user's live time, and the website has a limit for them.
func TestTheEndOfOneSessionDoesNotAskAboutTheOthers(t *testing.T) {
	site, win, mini, url, _, ctl := startWebsiteSwarm(t)
	var ids []string
	for range 5 {
		id, _ := ctl.json("session", "new", "--machine", "mini", "--project", t.TempDir())["id"].(string)
		ids = append(ids, id)
	}
	rest := func() (asked int) {
		for still := 0; still < 10; {
			time.Sleep(50 * time.Millisecond)
			if now := site.countAsked(); now != asked {
				asked, still = now, 0
			} else {
				still++
			}
		}
		return asked
	}
	swarmOfLead(t, url)
	before := rest()
	saysThere(t, mini, ids[2], "a1", "", builtThere)
	mini.queueControlNews(control.Caller{ID: mini.websiteKey(controlWinID)}, remote.ControlNews{SessionID: ids[2], State: "finished"})
	waitUntil(t, "the report", func() bool { return len(reports(t, win)) == 1 })
	swarmOfLead(t, url)
	if asked := rest() - before; asked > 4 {
		t.Fatalf("%d requests for one end", asked)
	}
}

// pressOn is a press on the lead's page for a session on mini.
func pressOn(t *testing.T, win *Server, url, id, what string) (int, string) {
	t.Helper()
	body := fmt.Sprintf(`{"away":{"machine":%q,"id":%q,%s}}`, win.websiteKey(controlMiniID), id, what)
	req := browserRequest(t, t.Context(), http.MethodPost, url+"/api/swarm?id=lead.jsonl", strings.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Del("Accept-Encoding")
	res, text := do(t, req)
	return res.StatusCode, text
}

const mergeQuestion = `{"role":"assistant","stopReason":"toolUse","content":[{"type":"toolCall","id":"c1","name":"pi_web_ask_user_question","arguments":{"questions":[{"question":"Merge?","options":[{"label":"Yes"},{"label":"No"}]}]}}]}`

// asksOnMini is a session on mini whose question is on the lead's page.
func asksOnMini(t *testing.T, win, mini *Server, url string, ctl piWebCtl) (id, question string) {
	t.Helper()
	id, _ = ctl.json("session", "new", "--machine", "mini", "--project", t.TempDir())["id"].(string)
	saysThere(t, mini, id, "e1", "", mergeQuestion)
	mini.queueControlNews(control.Caller{ID: mini.websiteKey(controlWinID)}, remote.ControlNews{SessionID: id, State: "finished"})
	waitUntil(t, "the question on the page", func() bool {
		all, _ := swarmOfLead(t, url)
		if len(all) == 2 && all[1].Question != nil {
			question = all[1].Question.ID
		}
		return question != ""
	})
	return id, question
}

func TestAnAnswerThroughTheWebsiteReachesTheQuestion(t *testing.T) {
	t.Setenv("SWARM_TEST_TOKEN", hubToken)
	_, win, mini, url, there, ctl := startWebsiteSwarm(t)
	id, question := asksOnMini(t, win, mini, url, ctl)
	what := fmt.Sprintf(`"do":"answer","question":%q,"answer":"Yes, merge it"`, question)

	body := fmt.Sprintf(`{"away":{"machine":%q,"id":%q,%s}}`, win.websiteKey(controlMiniID), id, what)
	if status, answer := askFromProgram(t, url+"/api/swarm?id=lead.jsonl", body, ""); status != http.StatusForbidden {
		t.Fatal("a session answers for the user", status, answer)
	}
	if status, text := pressOn(t, win, url, "other.jsonl", what); status != http.StatusNotFound {
		t.Fatal("a session outside the swarm", status, text)
	}
	if status, text := pressOn(t, win, url, id, what); status != http.StatusOK {
		t.Fatal(status, text)
	}
	waitUntil(t, "the answer there", func() bool {
		there.mu.Lock()
		defer there.mu.Unlock()
		return strings.Contains(there.chat.Message, "Yes, merge it")
	})
	if all, _ := swarmOfLead(t, url); all[1].Question != nil {
		t.Fatal("the question is still on the page")
	}
}

func TestAQuestionThatWasAnsweredThereGetsNoSecondAnswer(t *testing.T) {
	site, win, mini, url, _, ctl := startWebsiteSwarm(t)
	id, question := asksOnMini(t, win, mini, url, ctl)
	saysThere(t, mini, id, "e2", "e1", `{"role":"user","content":[{"type":"text","text":"No"}]}`)
	saysThere(t, mini, id, "e3", "e2", builtThere)
	site.mu.Lock()
	site.asked = nil
	site.mu.Unlock()
	status, text := pressOn(t, win, url, id, fmt.Sprintf(`"do":"answer","question":%q,"answer":"Yes"`, question))
	if status != http.StatusConflict || !strings.Contains(text, codeAnswered) {
		t.Fatal(status, text)
	}
	site.mu.Lock()
	defer site.mu.Unlock()
	if slices.Contains(site.asked, "POST /api/chat") {
		t.Fatal("it was sent all the same")
	}
}

func TestALostAnswerToAPressIsNotCalledAFailure(t *testing.T) {
	site, win, _, url, _, ctl := startWebsiteSwarm(t)
	id, _ := ctl.json("session", "new", "--machine", "mini", "--project", t.TempDir())["id"].(string)
	swarmOfLead(t, url)
	waitUntil(t, "a quiet line", func() bool {
		before := site.countAsked()
		time.Sleep(300 * time.Millisecond)
		return site.countAsked() == before
	})
	site.mu.Lock()
	site.asked, site.lose = nil, true
	site.mu.Unlock()
	status, text := pressOn(t, win, url, id, `"do":"stop"`)
	if status != http.StatusBadGateway || !strings.Contains(text, remote.CodeControlUnconfirmed) {
		t.Fatal(status, text)
	}
	site.mu.Lock()
	defer site.mu.Unlock()
	sent := 0
	for _, asked := range site.asked {
		if asked == "POST /api/chat/cancel" {
			sent++
		}
	}
	if sent != 1 {
		t.Fatal(sent, "requests")
	}
}

func TestStartAnywayThroughTheWebsite(t *testing.T) {
	_, win, mini, url, _, ctl := startWebsiteSwarm(t)
	setRoom(mini, 1, 50, 0)
	id, _ := ctl.json("session", "new", "--machine", "mini", "--project", t.TempDir())["id"].(string)
	if err := mini.swarms.Wait(id); err != nil {
		t.Fatal(err)
	}
	win.websiteSeen.drop(win.websiteKey(controlMiniID))
	if all, _ := swarmOfLead(t, url); all[1].State != "held" {
		t.Fatalf("%+v", all[1])
	}
	if status, text := pressOn(t, win, url, id, `"do":"start"`); status != http.StatusOK {
		t.Fatal(status, text)
	}
	if waits, err := mini.swarms.IsWaiting(id); err != nil || waits {
		t.Fatal("it waits on", err)
	}
}

// What a session on mini starts there itself: in the swarm, told of, and in reach.
func TestWhatASessionStartsThereThroughTheWebsite(t *testing.T) {
	site, win, mini, url, there, ctl := startWebsiteSwarm(t)
	id, _ := ctl.json("session", "new", "--machine", "mini", "--project", t.TempDir(), "--name", "Build there")["id"].(string)
	if err := startsThere(t, mini, id, "helper.jsonl"); err != nil {
		t.Fatal(err)
	}
	saysThere(t, mini, "helper.jsonl", "e1", "aaaaaaaa", mergeQuestion)
	mini.tellControlUsers("helper.jsonl") // nobody elsewhere wrote to it
	question := ""
	waitUntil(t, "the question on the page", func() bool {
		all, count := swarmOfLead(t, url)
		if len(all) == 3 && count == 3 && all[2].ID == "helper.jsonl" && all[2].Level == 2 && all[2].StartedBy == id && all[2].Question != nil {
			question = all[2].Question.ID
		}
		return question != ""
	})
	waitUntil(t, "a quiet line", func() bool {
		before := site.countAsked()
		time.Sleep(300 * time.Millisecond)
		return site.countAsked() == before
	})
	before := site.countAsked()
	saysThere(t, mini, "helper.jsonl", "e2", "e1", mergeQuestion)
	mini.tellControlUsers("helper.jsonl")
	waitUntil(t, "the next question", func() bool {
		all, _ := swarmOfLead(t, url)
		return len(all) == 3 && all[2].Question != nil && all[2].Question.ID != question
	})
	all, _ := swarmOfLead(t, url)
	question = all[2].Question.ID
	if asked := site.countAsked() - before; asked > 4 {
		t.Fatalf("%d requests for one end", asked)
	}
	if status, text := pressOn(t, win, url, "stranger.jsonl", `"do":"stop"`); status != http.StatusNotFound {
		t.Fatal(status, text)
	}
	if status, text := pressOn(t, win, url, "helper.jsonl", fmt.Sprintf(`"do":"answer","question":%q,"answer":"Yes, merge it"`, question)); status != http.StatusOK {
		t.Fatal(status, text)
	}
	waitUntil(t, "the answer there", func() bool {
		there.mu.Lock()
		defer there.mu.Unlock()
		return there.sessionID == "helper.jsonl" && strings.Contains(there.chat.Message, "Yes, merge it")
	})
}

// Nobody elsewhere wrote to a session that one of another computer's swarm has started.
func TestTheLeadsComputerHearsOnceOfAnEndThere(t *testing.T) {
	s, _ := startPiWeb(t, remoteToken, &pauseSender{})
	lead := control.Caller{ID: remote.ControlCaller{ID: controlWinID}.Scope("website:test"), Name: "win"}
	if err := s.swarms.NoteGuestComputer("guest.jsonl", lead.ID); err != nil {
		t.Fatal(err)
	}
	if err := startsThere(t, s, "guest.jsonl", "helper.jsonl"); err != nil {
		t.Fatal(err)
	}
	heard := func(sessionID string) (ids []string) {
		t.Helper()
		out := &s.controlOut
		out.mu.Lock()
		out.waiting = nil
		out.mu.Unlock()
		s.tellControlUsers(sessionID)
		out.mu.Lock()
		defer out.mu.Unlock()
		for _, each := range out.waiting {
			if each.news.SessionID != sessionID || each.news.State != "finished" {
				t.Fatalf("%+v", each.news)
			}
			ids = append(ids, each.caller.ID)
		}
		return ids
	}
	if got := heard("helper.jsonl"); !slices.Equal(got, []string{lead.ID}) {
		t.Fatalf("nobody wrote to it: %q", got)
	}
	if err := s.control.Uses(lead, "helper.jsonl"); err != nil {
		t.Fatal(err)
	}
	if got := heard("helper.jsonl"); !slices.Equal(got, []string{lead.ID}) {
		t.Fatalf("the lead's computer wrote to it, too: %q", got)
	}
	if got := heard("stranger.jsonl"); len(got) != 0 {
		t.Fatalf("a session of no swarm: %q", got)
	}
}

// rest waits until nothing is asked any more, and returns how much was asked until then.
func (site *controlWebsite) rest() (asked int) {
	for still := 0; still < 12; {
		time.Sleep(50 * time.Millisecond)
		if now := site.countAsked(); now != asked {
			asked, still = now, 0
		} else {
			still++
		}
	}
	return asked
}

func TestStartAnywayForWhatASessionThereHasStarted(t *testing.T) {
	_, win, mini, url, _, ctl := startWebsiteSwarm(t)
	id, _ := ctl.json("session", "new", "--machine", "mini", "--project", t.TempDir())["id"].(string)
	if err := startsThere(t, mini, id, "helper.jsonl"); err != nil {
		t.Fatal(err)
	}
	if err := mini.swarms.Wait("helper.jsonl"); err != nil {
		t.Fatal(err)
	}
	win.websiteSeen.drop(win.websiteKey(controlMiniID))
	waitUntil(t, "the waiting one on the page", func() bool {
		all, _ := swarmOfLead(t, url)
		return len(all) == 3 && all[2].State == "held"
	})
	if status, text := pressOn(t, win, url, "helper.jsonl", `"do":"start"`); status != http.StatusOK {
		t.Fatal(status, text)
	}
	if waits, err := mini.swarms.IsWaiting("helper.jsonl"); err != nil || waits {
		t.Fatal("it waits on", err)
	}
}

// What was seen there is forgotten after many commands. The buttons are still on the page.
func TestAPressFindsASessionThatWasForgotten(t *testing.T) {
	site, win, mini, url, there, ctl := startWebsiteSwarm(t)
	id, _ := ctl.json("session", "new", "--machine", "mini", "--project", t.TempDir())["id"].(string)
	if err := startsThere(t, mini, id, "helper.jsonl"); err != nil {
		t.Fatal(err)
	}
	site.rest()
	key := win.websiteKey(controlMiniID)
	win.websiteSeen.drop(key)
	if status, text := pressOn(t, win, url, "helper.jsonl", `"do":"stop"`); status != http.StatusOK {
		t.Fatal(status, text)
	}
	there.mu.Lock()
	stopped := there.abortCalls
	there.mu.Unlock()
	if stopped != 1 {
		t.Fatalf("stopped %d times", stopped)
	}
	writeSessionFile(t, mini.sessionsDir, "p", "stranger.jsonl")
	win.websiteSeen.drop(key)
	if status, text := pressOn(t, win, url, "stranger.jsonl", `"do":"stop"`); status != http.StatusNotFound {
		t.Fatal(status, text)
	}
}

// Somebody wrote to it with pi-web-ctl, so its ends are told here. Each look costs live time.
func TestTheEndOfASessionInNoSwarmAsksForNothing(t *testing.T) {
	site, win, mini, url, _, ctl := startWebsiteSwarm(t)
	id, _ := ctl.json("session", "new", "--machine", "mini", "--project", t.TempDir())["id"].(string)
	writeSessionFile(t, mini.sessionsDir, "p", "stranger.jsonl")
	swarmOfLead(t, url)
	site.rest()
	ended := func(sessionID string) int {
		before := site.countAsked()
		mini.queueControlNews(control.Caller{ID: mini.websiteKey(controlWinID)}, remote.ControlNews{SessionID: sessionID, State: "finished"})
		return site.rest() - before
	}
	if first := ended("stranger.jsonl"); first == 0 {
		t.Fatal("nobody looked whether it is in the swarm")
	}
	for range 3 {
		if asked := ended("stranger.jsonl"); asked != 0 {
			t.Fatalf("%d requests for it", asked)
		}
	}
	// One that was started in the meantime is still found.
	if err := startsThere(t, mini, id, "helper.jsonl"); err != nil {
		t.Fatal(err)
	}
	ended("helper.jsonl")
	if _, ok := win.websiteSeen.below(win.websiteKey(controlMiniID), "helper.jsonl"); !ok {
		t.Fatal("the new one is not known")
	}
}
