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
	if _, err := db.Exec(LogTableDDL); err != nil {
		t.Fatal(err)
	}
	return NewStore(db, func() time.Time { return *now })
}

func TestAskingAgainAndAgainIsOneLineAnHour(t *testing.T) {
	now := time.Date(2027, 1, 1, 10, 0, 0, 0, time.UTC)
	store := newTestStore(t, &now)
	win := Caller{ID: "a", Name: "win"}
	if err := store.Note(win, Refused, ""); err != nil {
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
	if counts[Looked] != maxLog+5 || counts[Refused] != 1 {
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
