package control

import (
	"database/sql"
	"fmt"
	"testing"
	"time"

	_ "modernc.org/sqlite"
)

func newTestStore(t *testing.T, now *time.Time) *Store {
	t.Helper()
	db, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatal(err)
	}
	db.SetMaxOpenConns(1)
	t.Cleanup(func() { db.Close() })
	if _, err := db.Exec(LogTableDDL + ";" + UsersTableDDL + ";" + LeftTableDDL); err != nil {
		t.Fatal(err)
	}
	return NewStore(db, func() time.Time { return *now })
}

func TestAskingAgainAndAgainIsOneLineAnHour(t *testing.T) {
	now := time.Date(2027, 1, 1, 10, 0, 0, 0, time.UTC)
	store := newTestStore(t, &now)
	win := Caller{ID: "a", Name: "win"}
	if err := store.Note(win, Deleted, ""); err != nil {
		t.Fatal(err)
	}
	for range maxLog + 5 {
		if err := store.Note(win, Looked, ""); err != nil {
			t.Fatal(err)
		}
	}
	now = now.Add(time.Hour)
	if err := store.Note(win, Looked, ""); err != nil {
		t.Fatal(err)
	}
	log, err := store.Log(10)
	if err != nil || len(log) != 3 || log[0].Count != 1 || !log[0].LastAt.Equal(now) {
		t.Fatalf("%+v %v", log, err)
	}
	counts := map[Kind]int{}
	for _, entry := range log[1:] {
		counts[entry.Kind] = entry.Count
	}
	if counts[Looked] != maxLog+5 || counts[Deleted] != 1 {
		t.Fatalf("%v", counts)
	}
}

func TestTheLogKeepsTheNewest(t *testing.T) {
	now := time.Date(2027, 1, 1, 10, 0, 0, 0, time.UTC)
	store := newTestStore(t, &now)
	for i := range maxLog + 3 {
		now = now.Add(time.Second)
		if err := store.Note(Caller{ID: "a", Name: "win"}, Looked, fmt.Sprint(i)); err != nil {
			t.Fatal(err)
		}
	}
	log, err := store.Log(maxLog * 2)
	if err != nil || len(log) != maxLog || log[0].SessionID != fmt.Sprint(maxLog+2) || log[maxLog-1].SessionID != "3" {
		t.Fatalf("%d %v", len(log), err)
	}
}

func TestTheComputersOfASession(t *testing.T) {
	now := time.Now()
	store := newTestStore(t, &now)
	for _, id := range []string{"win", "win", "mac"} {
		if err := store.Uses(Caller{ID: id}, "a.jsonl"); err != nil {
			t.Fatal(err)
		}
	}
	if users, err := store.Users("a.jsonl"); err != nil || len(users) != 2 {
		t.Errorf("%v %v", users, err)
	}
	if users, err := store.RecentUsers(now.Add(-time.Hour)); err != nil || len(users) != 2 {
		t.Errorf("%v %v", users, err)
	}
	if users, err := store.RecentUsers(now.Add(time.Hour)); err != nil || len(users) != 0 {
		t.Errorf("%v %v", users, err)
	}
	if users, err := store.Users("b.jsonl"); err != nil || len(users) != 0 {
		t.Errorf("%v %v", users, err)
	}
}

func TestLookingNeverPushesOutWhatWasDone(t *testing.T) {
	now := time.Date(2027, 1, 1, 10, 0, 0, 0, time.UTC)
	store := newTestStore(t, &now)
	win, mac := Caller{ID: "a", Name: "win"}, Caller{ID: "b", Name: "mac"}
	for _, caller := range []Caller{win, mac} {
		if err := store.Note(caller, Began, ""); err != nil {
			t.Fatal(err)
		}
		if err := store.NoteMade(caller, Began, "made-by-"+caller.Name); err != nil {
			t.Fatal(err)
		}
	}
	for i := range maxLog + 3 {
		now = now.Add(time.Second)
		if err := store.Note(win, Looked, fmt.Sprint(i)); err != nil {
			t.Fatal(err)
		}
	}
	log, err := store.Log(5)
	if err != nil || len(log) != 7 {
		t.Fatalf("%d %v", len(log), err)
	}
	for _, entry := range log[5:] {
		if entry.Kind != Began || entry.SessionID != "made-by-"+entry.Name || entry.Count != 1 {
			t.Errorf("%+v", entry)
		}
	}
}
