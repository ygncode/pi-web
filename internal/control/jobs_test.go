package control

import (
	"errors"
	"fmt"
	"testing"
	"time"
)

func newJobStore(t *testing.T, now *time.Time) *Store {
	t.Helper()
	store := newTestStore(t, now)
	for _, statement := range []string{JobsTableDDL, SessionsTableDDL} {
		if _, err := store.db.Exec(statement); err != nil {
			t.Fatal(err)
		}
	}
	return store
}

var win, mac = Caller{ID: "w", Name: "win"}, Caller{ID: "m", Name: "mac"}

func start(caller Caller, number string) Job {
	return Job{Caller: caller, Number: number, Digest: "d" + number, Kind: KindStart, Message: "secret text"}
}

func always(Job) error { return nil }

func mustAsk(t *testing.T, store *Store, job Job, withoutAsking bool) Job {
	t.Helper()
	kept, isNew, err := store.Ask(job, withoutAsking)
	if err != nil || !isNew {
		t.Fatalf("%+v %v %v", kept, isNew, err)
	}
	return kept
}

func texts(t *testing.T, store *Store) (count int) {
	t.Helper()
	if err := store.db.QueryRow(`SELECT COUNT(*) FROM control_jobs WHERE message <> ''`).Scan(&count); err != nil {
		t.Fatal(err)
	}
	return count
}

func TestTheSameNumberIsOneJob(t *testing.T) {
	now := time.Now()
	store := newJobStore(t, &now)
	first := mustAsk(t, store, start(win, "1"), false)
	again, isNew, err := store.Ask(start(win, "1"), true)
	if err != nil || isNew || again.ID != first.ID || again.State != Waiting {
		t.Fatalf("%+v %v %v", again, isNew, err)
	}
	other := start(win, "1")
	other.Digest = "another text"
	if _, _, err := store.Ask(other, false); !errors.Is(err, ErrOtherNumber) {
		t.Fatalf("another text: %v", err)
	}
	if mustAsk(t, store, start(mac, "1"), false).ID == first.ID {
		t.Fatal("two computers share a number")
	}
}

func TestAnswers(t *testing.T) {
	now := time.Now()
	store := newJobStore(t, &now)
	job := mustAsk(t, store, start(win, "1"), false)
	refused := errors.New("the pair is gone")
	if _, err := store.Answer(job.ID, true, func(Job) error { return refused }); !errors.Is(err, refused) {
		t.Fatal(err)
	}
	agreed, err := store.Answer(job.ID, true, always)
	if err != nil || agreed.State != Agreed || agreed.Message != job.Message {
		t.Fatalf("%+v %v", agreed, err)
	}
	for _, yes := range []bool{true, false} {
		if _, err := store.Answer(job.ID, yes, always); !errors.Is(err, ErrNotWaiting) {
			t.Fatalf("a second answer: %v", err)
		}
	}
	if err := store.Began(agreed, "s", true); err != nil {
		t.Fatal(err)
	}
	no := mustAsk(t, store, start(win, "2"), false)
	if _, err := store.Answer(no.ID, false, func(Job) error { t.Error("asked before a no"); return nil }); err != nil {
		t.Fatal(err)
	}
	if got, err := store.Get(win, "2"); err != nil || got.State != No {
		t.Fatalf("%+v %v", got, err)
	}
	if n := texts(t, store); n != 0 {
		t.Fatalf("%d texts are kept", n)
	}
	if _, err := store.Get(mac, "2"); err == nil {
		t.Fatal("another computer sees it")
	}
}

func TestAYesCoversMessagesForADay(t *testing.T) {
	now := time.Now()
	store := newJobStore(t, &now)
	job := mustAsk(t, store, start(win, "1"), false)
	if err := store.Began(job, "s", true); err != nil {
		t.Fatal(err)
	}
	number := 10
	message := func(caller Caller) (Job, error) {
		number++
		job, _, err := store.Ask(Job{Caller: caller, Number: fmt.Sprint(number), Kind: KindMessage, SessionID: "s", Message: "more"}, false)
		return job, err
	}
	if _, err := message(mac); !errors.Is(err, ErrNotYours) {
		t.Fatalf("another computer: %v", err)
	}
	now = now.Add(20 * time.Hour)
	covered, err := message(win)
	if err != nil || covered.State != Agreed {
		t.Fatalf("%+v %v", covered, err)
	}
	// That the earlier yes covers it is no new yes.
	if err := store.Began(covered, "s", false); err != nil {
		t.Fatal(err)
	}
	now = now.Add(5 * time.Hour)
	if late, err := message(win); err != nil || late.State != Waiting {
		t.Fatalf("after a day: %+v %v", late, err)
	}
}

func TestWithoutAskingIsNoYesForLater(t *testing.T) {
	now := time.Now()
	store := newJobStore(t, &now)
	job := mustAsk(t, store, start(win, "1"), true)
	if job.State != Agreed {
		t.Fatalf("%+v", job)
	}
	if err := store.Began(job, "s", false); err != nil {
		t.Fatal(err)
	}
	// He wants to be asked again.
	if got := mustAsk(t, store, Job{Caller: win, Number: "2", Kind: KindMessage, SessionID: "s"}, false); got.State != Waiting {
		t.Fatalf("%+v", got)
	}
}

func TestWhatWaitsEnds(t *testing.T) {
	now := time.Now()
	store := newJobStore(t, &now)
	for i := range MaxWaiting {
		mustAsk(t, store, start(win, fmt.Sprint(i)), false)
	}
	if _, _, err := store.Ask(start(win, "x"), false); !errors.Is(err, ErrTooManyWaiting) {
		t.Fatal(err)
	}
	mustAsk(t, store, start(mac, "1"), false)
	if err := store.Withdraw(func(caller Caller) bool { return caller.ID == mac.ID }); err != nil {
		t.Fatal(err)
	}
	waiting, err := store.WaitingJobs()
	if err != nil || len(waiting) != 1 || waiting[0].Caller != mac || texts(t, store) != 1 {
		t.Fatalf("%+v %v", waiting, err)
	}
	now = now.Add(waitLimit)
	if _, err := store.Answer(waiting[0].ID, true, always); !errors.Is(err, ErrNotWaiting) {
		t.Fatalf("a day later: %v", err)
	}
	if n := texts(t, store); n != 0 {
		t.Fatalf("%d texts are kept", n)
	}
}

func TestAYesEndsWithThePermissionAndWithAStop(t *testing.T) {
	now := time.Now()
	store := newJobStore(t, &now)
	granted := Caller{ID: "w", Name: "win", Grant: "g1"}
	number := 0
	state := func(caller Caller) State {
		t.Helper()
		number++
		return mustAsk(t, store, Job{Caller: caller, Number: fmt.Sprint(number), Kind: KindMessage, SessionID: "s"}, false).State
	}
	yes := func(caller Caller) {
		t.Helper()
		if err := store.Began(Job{Caller: caller}, "s", true); err != nil {
			t.Fatal(err)
		}
	}
	yes(granted)
	if got := state(granted); got != Agreed {
		t.Fatalf("covered: %s", got)
	}
	again := granted
	again.Grant = "g2"
	if got := state(again); got != Waiting {
		t.Errorf("allowed anew: %s", got)
	}
	yes(again)
	if err := store.EndYes("s"); err != nil {
		t.Fatal(err)
	}
	if got := state(again); got != Waiting {
		t.Errorf("after a stop: %s", got)
	}
	yes(again)
	if err := store.Withdraw(func(Caller) bool { return false }); err != nil {
		t.Fatal(err)
	}
	if got := state(again); got != Waiting {
		t.Errorf("taken off the list and back: %s", got)
	}
}

func TestAtMostSixtyAnHourAlsoWithoutAsking(t *testing.T) {
	now := time.Now()
	store := newJobStore(t, &now)
	for i := range MaxPerHour {
		mustAsk(t, store, start(win, fmt.Sprint(i)), true)
	}
	if _, _, err := store.Ask(start(win, "more"), true); !errors.Is(err, ErrTooMany) {
		t.Fatal(err)
	}
	if _, isNew, err := store.Ask(start(win, "3"), true); err != nil || isNew {
		t.Fatalf("one of before: %v %v", isNew, err)
	}
	mustAsk(t, store, start(mac, "1"), true)
	now = now.Add(time.Hour + time.Second)
	mustAsk(t, store, start(win, "more"), true)
}

func TestAStartThatWasCutOffIsNotRepeated(t *testing.T) {
	now := time.Now()
	store := newJobStore(t, &now)
	mustAsk(t, store, start(win, "1"), true)
	if err := store.FailUnfinished(); err != nil {
		t.Fatal(err)
	}
	if got, isNew, err := store.Ask(start(win, "1"), true); err != nil || isNew || got.State != Failed || got.Problem == "" || texts(t, store) != 0 {
		t.Fatalf("%+v %v %v", got, isNew, err)
	}
}
