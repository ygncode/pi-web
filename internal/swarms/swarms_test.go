package swarms

import (
	"database/sql"
	"errors"
	"fmt"
	"path/filepath"
	"sync"
	"testing"
	"time"

	_ "modernc.org/sqlite"
)

func open(t *testing.T, path string) *Store {
	t.Helper()
	db, err := sql.Open("sqlite", path)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { db.Close() })
	db.SetMaxOpenConns(1)
	for _, ddl := range []string{SwarmsTableDDL, NodesTableDDL, AwayTableDDL, NodesSessionIndexDDL, OptionsTableDDL, ReportedTableDDL, HoldsTableDDL, HeldReportsTableDDL, ReportRunsTableDDL, RulesTableDDL, RulesDueTableDDL, WaitingTableDDL, PausedTableDDL, PausedHereTableDDL, GuestsTableDDL, GuestComputersTableDDL, GuestLevelsTableDDL, AwayBelowTableDDL, EndsOverTableDDL, StartsTableDDL, UnsureStartsTableDDL, OrdersTableDDL, PressedOrdersTableDDL, OrderNumbersTableDDL, OrdersHereTableDDL, InterruptedTableDDL} {
		if _, err := db.Exec(ddl); err != nil {
			t.Fatal(err)
		}
	}
	return NewStore(db, time.Now)
}

func all(string, string) bool { return true }

func start(t *testing.T, s *Store, caller, session string) {
	t.Helper()
	node, err := s.Reserve(caller, all)
	if err == nil {
		err = s.Fill(node, session)
	}
	if err != nil {
		t.Fatalf("%s starts %s: %v", caller, session, err)
	}
}

func refused(t *testing.T, s *Store, caller string, exists func(machine, sessionID string) bool) {
	t.Helper()
	_, err := s.Reserve(caller, exists)
	if refusal := Refusal(""); !errors.As(err, &refusal) {
		t.Fatalf("%s: %v, want a refusal", caller, err)
	}
}

func TestTheTreeIsThereAfterARestart(t *testing.T) {
	path := filepath.Join(t.TempDir(), "db")
	s := open(t, path)
	start(t, s, "lead", "a")
	start(t, s, "a", "a1")
	start(t, s, "other", "b")
	s.db.Close()

	s = open(t, path)
	swarm, err := s.Of("a1")
	if err != nil {
		t.Fatal(err)
	}
	want := []Node{{"lead", "", 0}, {"a", "lead", 1}, {"a1", "a", 2}}
	if fmt.Sprint(swarm.Nodes) != fmt.Sprint(want) || swarm.MaxSessions != MaxSessions {
		t.Fatalf("%+v", swarm)
	}
	startedBy, err := s.StartedBy()
	if err != nil || len(startedBy) != 3 || startedBy["a"] != "lead" || startedBy["a1"] != "a" || startedBy["b"] != "other" {
		t.Fatalf("%v %v", startedBy, err)
	}
	if nobody, err := s.Of(""); err != nil || nobody.ID != "" {
		t.Fatalf("%+v %v", nobody, err)
	}
}

func TestTwoLevelsBelowTheLead(t *testing.T) {
	s := open(t, filepath.Join(t.TempDir(), "db"))
	start(t, s, "lead", "a")
	start(t, s, "a", "a1")
	refused(t, s, "a1", all)
	// Also once the sessions above it are deleted.
	for _, id := range []string{"lead", "a"} {
		if err := s.Forget(id); err != nil {
			t.Fatal(err)
		}
	}
	refused(t, s, "a1", all)
}

func TestTheLimitHoldsWhenManyAskAtOnce(t *testing.T) {
	s := open(t, filepath.Join(t.TempDir(), "db"))
	var wg sync.WaitGroup
	var mu sync.Mutex
	started, refusals := 0, 0
	for i := range 40 {
		wg.Go(func() {
			node, err := s.Reserve("lead", all)
			refusal := Refusal("")
			mu.Lock()
			defer mu.Unlock()
			switch {
			case err == nil:
				started++
				// Some are still being created. Their places are taken too.
				if i%2 == 0 {
					if err := s.Fill(node, fmt.Sprint("s", i)); err != nil {
						t.Error(err)
					}
				}
			case errors.As(err, &refusal):
				refusals++
			default:
				t.Error(err)
			}
		})
	}
	wg.Wait()
	if started != MaxSessions-1 || refusals != 40-started {
		t.Fatalf("%d started, %d refused", started, refusals)
	}
}

func TestPlacesComeBack(t *testing.T) {
	s := open(t, filepath.Join(t.TempDir(), "db"))
	for i := range MaxSessions - 1 {
		start(t, s, "lead", fmt.Sprint("s", i))
	}
	refused(t, s, "lead", all)
	archived := func(_, id string) bool { return id != "s3" }
	node, err := s.Reserve("lead", archived)
	if err != nil {
		t.Fatal(err)
	}
	refused(t, s, "lead", archived)
	if err := s.GiveBack(node); err != nil {
		t.Fatal(err)
	}
	if _, err := s.Reserve("lead", archived); err != nil {
		t.Fatal(err)
	}
	refused(t, s, "lead", archived)
	if err := s.GiveBackAll(); err != nil {
		t.Fatal(err)
	}
	if err := s.Forget("s4"); err != nil {
		t.Fatal(err)
	}
	start(t, s, "lead", "new")
}

func TestReportsAreOnUntilTurnedOffForOneSwarm(t *testing.T) {
	s := open(t, filepath.Join(t.TempDir(), "db"))
	start(t, s, "lead", "a")
	start(t, s, "other", "b")
	reports := func(id string) bool {
		swarm, err := s.Of(id)
		if err != nil {
			t.Fatal(err)
		}
		return swarm.Reports
	}
	swarm, _ := s.Of("lead")
	for _, on := range []bool{true, false, true, false} {
		if err := s.SetReports(swarm.ID, on); err != nil {
			t.Fatal(err)
		}
		if reports("a") != on || !reports("b") {
			t.Fatalf("%v: %v %v", on, reports("a"), reports("b"))
		}
	}
	for _, id := range []string{"lead", "a"} {
		if err := s.Forget(id); err != nil {
			t.Fatal(err)
		}
	}
	left := 0
	if err := s.db.QueryRow(`SELECT COUNT(*) FROM swarm_options`).Scan(&left); err != nil || left != 0 {
		t.Fatalf("%d left, %v", left, err)
	}
}

func TestReportsOfAStoppedSessionWait(t *testing.T) {
	path := filepath.Join(t.TempDir(), "db")
	s := open(t, path)
	if isHeld, err := s.HoldReport("lead", "0"); isHeld || err != nil {
		t.Fatal(isHeld, err)
	}
	if err := s.Hold("lead"); err != nil {
		t.Fatal(err)
	}
	for _, report := range []string{"1", "2"} {
		if isHeld, err := s.HoldReport("lead", report); !isHeld || err != nil {
			t.Fatal(isHeld, err)
		}
	}
	s.db.Close()
	s = open(t, path) // also after a restart
	if isHeld, err := s.HoldReport("lead", "3"); !isHeld || err != nil {
		t.Fatal(isHeld, err)
	}
	if err := s.Hold("lead"); err != nil { // stopped twice
		t.Fatal(err)
	}
	if reports, err := s.Release("lead"); err != nil || fmt.Sprint(reports) != "[1 2 3]" {
		t.Fatal(reports, err)
	}
	if isHeld, err := s.IsHeld("lead"); isHeld || err != nil {
		t.Fatal(isHeld, err)
	}
}

func TestReportRunsAreLimitedUntilTheUserWrites(t *testing.T) {
	path := filepath.Join(t.TempDir(), "db")
	s := open(t, path)
	start(t, s, "lead", "a")
	start(t, s, "other", "b")
	swarm, _ := s.Of("a")
	other, _ := s.Of("b")
	take := func(swarmID string) bool {
		ok, err := s.TakeReportRun(swarmID)
		if err != nil {
			t.Fatal(err)
		}
		return ok
	}
	for i := range MaxReportRuns {
		if !take(swarm.ID) {
			t.Fatalf("only %d", i)
		}
	}
	s.db.Close()
	s = open(t, path) // a restart does not start the count again
	if take(swarm.ID) || !take(other.ID) {
		t.Fatal("the limit is for each swarm")
	}
	if err := s.GiveBackReportRun(swarm.ID); err != nil || !take(swarm.ID) || take(swarm.ID) {
		t.Fatal("one was given back", err)
	}
	if err := s.Hold("a"); err != nil {
		t.Fatal(err)
	}
	if _, err := s.HoldReport("a", "stopped"); err != nil {
		t.Fatal(err)
	}
	for _, report := range []Report{{"lead", "1"}, {"lead", "2"}} {
		if err := s.Withhold(report); err != nil {
			t.Fatal(err)
		}
	}
	first := 0
	var wg sync.WaitGroup
	var mu sync.Mutex
	for range 20 { // many end at the same time
		wg.Go(func() {
			isFirst, err := s.NoteReportsWait(swarm.ID)
			mu.Lock()
			defer mu.Unlock()
			if err != nil {
				t.Error(err)
			} else if isFirst {
				first++
			}
		})
	}
	if wg.Wait(); first != 1 || take(swarm.ID) {
		t.Fatalf("%d were the first", first)
	}
	if count, err := s.Withheld(swarm.ID); err != nil || count != 2 {
		t.Fatal(count, err)
	}
	if reports, err := s.StartReportRunsAgain(swarm.ID); err != nil || fmt.Sprint(reports) != "[{lead 1} {lead 2}]" {
		t.Fatal(reports, err)
	}
	if isFirst, err := s.NoteReportsWait(swarm.ID); !isFirst || err != nil {
		t.Fatal("not told the next time", err)
	}
	if err := s.GiveBackReportRun(swarm.ID); err != nil || !take(swarm.ID) || take(swarm.ID) {
		t.Fatal("one was given back after he was told", err)
	}
	if _, err := s.StartReportRunsAgain(swarm.ID); err != nil {
		t.Fatal(err)
	}
	if runs, err := s.ReportRuns(swarm.ID); err != nil || runs != 0 || !take(swarm.ID) {
		t.Fatal(runs, err)
	}
	if reports, err := s.Release("a"); err != nil || fmt.Sprint(reports) != "[stopped]" {
		t.Fatal(reports, err)
	}
}

func TestTheOneThatWaitsLongestIsFirst(t *testing.T) {
	path := filepath.Join(t.TempDir(), "db")
	s := open(t, path)
	start(t, s, "lead", "a")
	start(t, s, "lead", "b")
	at := time.UnixMilli(1000)
	s.now = func() time.Time { return at }
	for _, id := range []string{"b", "a", "b"} { // the second time changes nothing
		if err := s.Wait(id); err != nil {
			t.Fatal(err)
		}
		at = at.Add(time.Second)
	}
	if err := s.NoteTold("b"); err != nil {
		t.Fatal(err)
	}
	s.db.Close()
	s = open(t, path) // also after a restart
	all, err := s.Waiting()
	if err != nil || len(all) != 2 || all[0] != (Waiting{"b", time.UnixMilli(1000), true}) || all[1].Told {
		t.Fatalf("%+v %v", all, err)
	}
	if was, err := s.StopWaiting("b"); !was || err != nil {
		t.Fatal(was, err)
	}
	if was, err := s.StopWaiting("b"); was || err != nil {
		t.Fatal(was, err)
	}
	if err := s.Forget("a"); err != nil {
		t.Fatal(err)
	}
	if waits, err := s.IsWaiting("a"); waits || err != nil {
		t.Fatal("deleted, and it still waits", err)
	}
	if started, err := s.Started(); err != nil || len(started) != 1 || !started["b"] {
		t.Fatal(started, err)
	}
}

func TestPauseAndResume(t *testing.T) {
	path := filepath.Join(t.TempDir(), "db")
	s := open(t, path)
	start(t, s, "lead", "a")
	start(t, s, "other", "b")
	swarm, _ := s.Of("lead")
	for _, now := range []bool{false, true, false} { // stopping now is not taken back
		if err := s.Pause(swarm.ID, now); err != nil {
			t.Fatal(err)
		}
	}
	for _, id := range []string{"a", "b", "a"} {
		if err := s.NoteInterrupted(id); err != nil {
			t.Fatal(err)
		}
	}
	s.db.Close()
	s = open(t, path) // also after a restart
	all, err := s.PausedSessions()
	if err != nil || len(all) != 2 || all["lead"] != (Pause{swarm.ID, true}) || all["a"] != all["lead"] {
		t.Fatal(all, err)
	}
	for id, want := range map[string]bool{"a": true, "b": false, "": false} {
		if got, err := s.IsPaused(id); got != want || err != nil {
			t.Errorf("%q: %v %v", id, got, err)
		}
	}
	if interrupted, err := s.Resume(swarm.ID); err != nil || fmt.Sprint(interrupted) != "[a]" {
		t.Fatal(interrupted, err)
	}
	if isPaused, err := s.IsPaused("a"); isPaused || err != nil {
		t.Fatal(isPaused, err)
	}
	if interrupted, err := s.Resume(swarm.ID); err != nil || len(interrupted) != 0 {
		t.Fatal("twice", interrupted, err)
	}
	if err := s.Pause(swarm.ID, false); err != nil {
		t.Fatal(err)
	}
	for _, id := range []string{"lead", "a"} {
		if err := s.Forget(id); err != nil {
			t.Fatal(err)
		}
	}
	left := 0
	if err := s.db.QueryRow(`SELECT COUNT(*) FROM swarm_paused`).Scan(&left); err != nil || left != 0 {
		t.Fatal(left, err)
	}
}

func TestAnEndIsNotedOnce(t *testing.T) {
	path := filepath.Join(t.TempDir(), "db")
	s := open(t, path)
	note := func(id, entry string) bool {
		isNew, err := s.NoteEnd(id, entry)
		if err != nil {
			t.Fatal(err)
		}
		return isNew
	}
	if !note("a", "e1") || note("a", "e1") || !note("b", "e1") || !note("a", "e2") {
		t.Fatal("wrong")
	}
	s.db.Close()
	if s = open(t, path); note("a", "e2") {
		t.Fatal("forgotten after a restart")
	}
}

func TestASwarmKeepsItsRules(t *testing.T) {
	s := open(t, filepath.Join(t.TempDir(), "db"))
	rules := Rules{"lead 1", "node 1"}
	s.NewRules = func() Rules { return rules }
	if err := s.Begin("button"); err != nil {
		t.Fatal(err)
	}
	start(t, s, "lead", "a")
	rules = Rules{"lead 2", "node 2"}
	start(t, s, "button", "b")
	for _, id := range []string{"b", "a"} {
		if swarm, err := s.Of(id); err != nil || swarm.Rules != (Rules{"lead 1", "node 1"}) {
			t.Fatalf("%+v %v", swarm, err)
		}
	}
	leads, err := s.Leads()
	if err != nil || len(leads) != 2 || !leads["button"] || !leads["lead"] {
		t.Fatalf("%v %v", leads, err)
	}
	for id, want := range map[string]bool{"button": true, "b": false, "": false} {
		if got, err := s.IsLead(id); err != nil || got != want {
			t.Errorf("%q: %v %v", id, got, err)
		}
	}
	for _, id := range []string{"button", "b"} {
		if err := s.Forget(id); err != nil {
			t.Fatal(err)
		}
	}
	left := 0
	if err := s.db.QueryRow(`SELECT COUNT(*) FROM swarm_rules`).Scan(&left); err != nil || left != 1 {
		t.Fatalf("%d rules left, %v", left, err)
	}
}

func TestForgettingASession(t *testing.T) {
	s := open(t, filepath.Join(t.TempDir(), "db"))
	start(t, s, "lead", "a")
	start(t, s, "a", "a1")
	if err := s.Forget("a"); err != nil {
		t.Fatal(err)
	}
	if parent, err := s.Parent("a1"); err != nil || parent != "lead" {
		t.Fatalf("%q %v", parent, err)
	}
	for _, id := range []string{"lead", "a1", "never"} {
		if err := s.Forget(id); err != nil {
			t.Fatal(err)
		}
	}
	left := 0
	if err := s.db.QueryRow(`SELECT COUNT(*) FROM swarms`).Scan(&left); err != nil || left != 0 {
		t.Fatalf("%d swarms left, %v", left, err)
	}
}

func TestSessionsOnOtherMachinesTakePlaces(t *testing.T) {
	s := open(t, filepath.Join(t.TempDir(), "db"))
	now := time.Unix(1_000_000, 0)
	s.now = func() time.Time { return now }
	id, err := s.ReserveAway("lead", "pirc", all)
	if err != nil {
		t.Fatal(err)
	}
	if err := s.FillAway(id, "there"); err != nil {
		t.Fatal(err)
	}
	swarm, err := s.Of("lead")
	if err != nil || swarm.ID == "" {
		t.Fatal(swarm, err)
	}
	for range MaxSessions - 2 {
		if _, err := s.ReserveAway("lead", "pirc", all); err != nil {
			t.Fatal(err)
		}
	}
	refused(t, s, "lead", all)
	if _, err := s.ReserveAway("lead", "pirc", all); err == nil {
		t.Fatal("one too many")
	}
	// Archived there, it takes up none.
	if _, err := s.Reserve("lead", func(machine, _ string) bool { return machine == "" }); err != nil {
		t.Fatal(err)
	}
	// Nobody heard of the others again.
	now = now.Add(UnknownTime + time.Second)
	away, err := s.Away(swarm.ID)
	if err != nil || len(away) != 1 || away[0] != (Away{Machine: "pirc", SessionID: "there", StartedBy: "lead", Level: 1}) {
		t.Fatalf("%+v %v", away, err)
	}
	if err := s.Forget("lead"); err != nil {
		t.Fatal(err)
	}
}

func TestOnlyReportsOfTheSameSessionAreDropped(t *testing.T) {
	for name, keep := range map[string]func(s *Store, message string) error{
		"above the limit": func(s *Store, message string) error {
			return s.Withhold(Report{SessionID: "lead", Message: message})
		},
		"stopped": func(s *Store, message string) error {
			_, err := s.HoldReport("lead", message)
			return err
		},
	} {
		s := open(t, filepath.Join(t.TempDir(), "db"))
		if name == "stopped" {
			if err := s.Hold("lead"); err != nil {
				t.Fatal(err)
			}
		}
		if err := keep(s, `[Sent by the session "Here" (one)]`+"\n\nmine"); err != nil {
			t.Fatal(err)
		}
		for i := range maxKept + 20 {
			// Its name can change, and its text can name another.
			message := fmt.Sprintf("[Sent by the session \"(one) %d\" (two)]\n\n(one)] %d", i, i)
			if err := keep(s, message); err != nil {
				t.Fatal(err)
			}
		}
		var ones, twos int
		err := s.db.QueryRow(`SELECT SUM(message LIKE '%(one)]%mine'), SUM(message LIKE '%(two)]%') FROM swarm_held_reports`).Scan(&ones, &twos)
		if err != nil || ones != 1 || twos != maxKept {
			t.Errorf("%s: %d and %d, %v", name, ones, twos, err)
		}
	}
}

func TestTheComputersThatLeadSessionsHere(t *testing.T) {
	s := open(t, filepath.Join(t.TempDir(), "db"))
	for session, computer := range map[string]string{"a": "mini", "b": "mini", "c": "pirc"} {
		if err := s.NoteGuestComputer(session, computer); err != nil {
			t.Fatal(err)
		}
	}
	if err := s.Forget("c"); err != nil {
		t.Fatal(err)
	}
	if all, err := s.GuestComputers(); err != nil || len(all) != 1 || all[0] != "mini" {
		t.Fatal(all, err)
	}
}

func TestAStartThatEndedWithPiWebIsGivenUp(t *testing.T) {
	path := filepath.Join(t.TempDir(), "db")
	s := open(t, path)
	for _, number := range []string{"made", "open"} {
		if _, isNew, err := s.BeginStart("hub", number); err != nil || !isNew {
			t.Fatal(err)
		}
	}
	if err := s.FillStart("hub", "made", "a.jsonl"); err != nil {
		t.Fatal(err)
	}
	if start, err := s.CloseStart("hub", "open"); err != nil || start.IsClosed {
		t.Fatal("it is still under way", err)
	}
	if err := s.CloseOpenStarts(); err != nil { // pi-web starts again
		t.Fatal(err)
	}
	if start, err := s.CloseStart("hub", "open"); err != nil || !start.IsClosed || start.SessionID != "" {
		t.Fatal(start, err)
	}
	if start, err := s.CloseStart("hub", "made"); err != nil || start.SessionID != "a.jsonl" {
		t.Fatal(start, err)
	}
}
