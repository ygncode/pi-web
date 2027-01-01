package insights

import (
	"database/sql"
	"fmt"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
	"time"

	_ "modernc.org/sqlite"
)

func newStore(t *testing.T) *Store {
	t.Helper()
	db, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { db.Close() })
	db.SetMaxOpenConns(1)
	if _, err := db.Exec(TableDDL); err != nil {
		t.Fatal(err)
	}
	return NewStore(db)
}

func writeSession(t *testing.T, dir, name string, lines ...string) string {
	t.Helper()
	path := filepath.Join(dir, "--work-app--", name)
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(path, []byte(strings.Join(lines, "\n")+"\n"), 0o644); err != nil {
		t.Fatal(err)
	}
	return path
}

func header(at, extra string) string {
	return fmt.Sprintf(`{"type":"session","id":"x","timestamp":%q,"cwd":"/work/app"%s}`, at, extra)
}

func user(at string) string {
	return fmt.Sprintf(`{"type":"message","timestamp":%q,"message":{"role":"user","content":"hi"}}`, at)
}

func toolResult(at string) string {
	return fmt.Sprintf(`{"type":"message","timestamp":%q,"message":{"role":"toolResult","content":"ok"}}`, at)
}

func assistant(at, model string, output int) string {
	return fmt.Sprintf(`{"type":"message","timestamp":%q,"message":{"role":"assistant","provider":"p","model":%q,"usage":{"input":1,"output":%d,"cacheRead":10,"cacheWrite":2,"cost":{"total":0.5}}}}`, at, model, output)
}

func TestReadSession(t *testing.T) {
	const usage = `"usage":{"input":3,"output":4,"cacheRead":0,"cacheWrite":0,"cost":{"total":0.25}}`
	cases := []struct {
		name  string
		lines []string
		want  Use
		model string // of the last bucket
	}{
		{
			name: "pi works from the message of the user to its last answer",
			lines: []string{
				header("2026-05-04T10:00:00Z", ""), user("2026-05-04T10:00:00Z"),
				assistant("2026-05-04T10:00:20Z", "m", 5), toolResult("2026-05-04T10:01:00Z"),
				assistant("2026-05-04T10:01:10Z", "m", 5), user("2026-05-04T18:00:00Z"),
				assistant("2026-05-04T18:00:05Z", "m", 5),
			},
			want:  Use{Input: 3, Output: 15, CacheRead: 30, CacheWrite: 6, Cost: 1.5, WorkSeconds: 75},
			model: "m",
		},
		{
			name: "a very long step counts for half an hour",
			lines: []string{
				user("2026-05-04T10:00:00Z"), toolResult("2026-05-04T22:00:00Z"),
			},
			want: Use{WorkSeconds: 1800},
		},
		{
			name: "a run that an extension starts begins with its message",
			lines: []string{
				assistant("2026-05-04T10:00:00Z", "m", 5),
				`{"type":"custom_message","timestamp":"2026-05-04T11:00:00Z","customType":"job"}`,
				assistant("2026-05-04T11:00:05Z", "m", 5),
			},
			want:  Use{Input: 2, Output: 10, CacheRead: 20, CacheWrite: 4, Cost: 1, WorkSeconds: 5},
			model: "m",
		},
		{
			name: "compaction belongs to the model before it, cache warming names its own",
			lines: []string{
				`{"type":"model_change","timestamp":"2026-05-04T10:00:00Z","provider":"p","modelId":"chosen"}`,
				`{"type":"compaction","timestamp":"2026-05-04T10:00:00Z",` + usage + `}`,
				`{"type":"usage","kind":"cache_warm","timestamp":"2026-05-04T10:00:00Z","provider":"p","model":"warm",` + usage + `}`,
			},
			want:  Use{Input: 6, Output: 8, Cost: 0.5},
			model: "warm",
		},
		{
			name: "what a fork copied counts only where it was used",
			lines: []string{
				header("2026-05-04T12:00:00Z", `,"parentSession":"/a.jsonl"`),
				user("2026-05-04T10:00:00Z"), assistant("2026-05-04T10:00:20Z", "m", 5),
				user("2026-05-04T12:01:00Z"), assistant("2026-05-04T12:01:10Z", "m", 7),
			},
			want:  Use{Input: 1, Output: 7, CacheRead: 10, CacheWrite: 2, Cost: 0.5, WorkSeconds: 10},
			model: "m",
		},
		{
			name: "broken lines and impossible times are left out",
			lines: []string{
				"{", "", assistant("yesterday", "m", 5), assistant("0001-01-01T00:00:00Z", "m", 5),
				assistant("2026-05-04T10:00:00Z", "m", 1),
			},
			want:  Use{Input: 1, Output: 1, CacheRead: 10, CacheWrite: 2, Cost: 0.5},
			model: "m",
		},
		{
			name: "a line longer than the buffer",
			lines: []string{
				`{"type":"message","timestamp":"2026-05-04T10:00:00Z","message":{"role":"user","content":"` + strings.Repeat("x", 700_000) + `"}}`,
				assistant("2026-05-04T10:00:03Z", "m", 1),
			},
			want:  Use{Input: 1, Output: 1, CacheRead: 10, CacheWrite: 2, Cost: 0.5, WorkSeconds: 3},
			model: "m",
		},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			use, err := readSession(writeSession(t, t.TempDir(), "a.jsonl", tc.lines...))
			if err != nil {
				t.Fatal(err)
			}
			var got Use
			for _, b := range use.Buckets {
				got.add(b.Use)
			}
			if got != tc.want {
				t.Errorf("got %+v, want %+v", got, tc.want)
			}
			if last := use.Buckets[len(use.Buckets)-1]; use.Models[last.Model].Model != tc.model {
				t.Errorf("model %q, want %q", use.Models[last.Model].Model, tc.model)
			}
		})
	}
}

func TestStoreReadsOnlyChangedFiles(t *testing.T) {
	store := newStore(t)
	live, archives := t.TempDir(), t.TempDir()
	path := writeSession(t, live, "a.jsonl", assistant("2026-05-04T10:00:00Z", "m", 5))
	now := time.Date(2026, 5, 4, 12, 0, 0, 0, time.UTC)
	output := func() int64 {
		t.Helper()
		summary, err := store.Summarize(live, archives, now, 7)
		if err != nil {
			t.Fatal(err)
		}
		return summary.Totals.Output
	}
	if got := output(); got != 5 {
		t.Fatalf("first read: %d", got)
	}

	// The same size and time: what is stored is used, so the change is not seen.
	info, _ := os.Stat(path)
	writeSession(t, live, "a.jsonl", assistant("2026-05-04T10:00:00Z", "m", 6))
	if err := os.Chtimes(path, info.ModTime(), info.ModTime()); err != nil {
		t.Fatal(err)
	}
	if got := output(); got != 5 {
		t.Errorf("an unchanged file was read again: %d", got)
	}

	// Archiving moves the file and keeps its time.
	archived := filepath.Join(archives, "--work-app--", "a.jsonl")
	if err := os.MkdirAll(filepath.Dir(archived), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.Rename(path, archived); err != nil {
		t.Fatal(err)
	}
	if got := output(); got != 5 {
		t.Errorf("an archived file was not counted from the store: %d", got)
	}

	writeSession(t, archives, "a.jsonl", assistant("2026-05-04T10:00:00Z", "m", 5), assistant("2026-05-04T10:00:00Z", "m", 5))
	if got := output(); got != 10 {
		t.Errorf("a changed file: %d", got)
	}

	if err := os.Remove(archived); err != nil {
		t.Fatal(err)
	}
	if got := output(); got != 0 {
		t.Errorf("a deleted file still counts: %d", got)
	}
	var stored int
	if err := store.db.QueryRow(`SELECT COUNT(*) FROM insights_sessions`).Scan(&stored); err != nil || stored != 0 {
		t.Errorf("%d rows left for deleted files, %v", stored, err)
	}
}

func TestUnreadableFilesAreTold(t *testing.T) {
	if os.Getuid() == 0 || runtime.GOOS == "windows" {
		t.Skip("everything can be read")
	}
	store, live := newStore(t), t.TempDir()
	writeSession(t, live, "a.jsonl", assistant("2026-05-04T10:00:00Z", "m", 5))
	closed := writeSession(t, live, "b.jsonl", assistant("2026-05-04T10:00:00Z", "m", 5))
	if err := os.Chmod(closed, 0); err != nil {
		t.Fatal(err)
	}
	now := time.Date(2026, 5, 4, 12, 0, 0, 0, time.UTC)
	for range 2 {
		summary, err := store.Summarize(live, live+"-none", now, 7)
		if err != nil {
			t.Fatal(err)
		}
		if summary.Unreadable != 1 || summary.Totals.Sessions != 1 {
			t.Errorf("unreadable %d, sessions %d", summary.Unreadable, summary.Totals.Sessions)
		}
	}
}

func TestSummarize(t *testing.T) {
	store := newStore(t)
	live := t.TempDir()
	// 22:00 UTC on Sunday is Monday 04:30 in Yangon.
	writeSession(t, live, "a.jsonl", user("2026-05-03T22:00:00Z"), assistant("2026-05-03T22:00:30Z", "big", 100),
		assistant("2026-05-04T05:00:00Z", "small", 1))
	writeSession(t, live, "b.jsonl", assistant("2026-05-04T06:00:00Z", "small", 1))
	writeSession(t, live, "old.jsonl", assistant("2026-04-27T06:00:00Z", "small", 1))
	yangon := time.FixedZone("Yangon", 6*3600+1800)
	now := time.Date(2026, 5, 4, 12, 0, 0, 0, time.UTC).In(yangon)

	summary, err := store.Summarize(live, filepath.Join(live, "none"), now, 7)
	if err != nil {
		t.Fatal(err)
	}
	if summary.Totals.Sessions != 2 || summary.Totals.Output != 102 {
		t.Errorf("totals: %+v", summary.Totals)
	}
	if len(summary.Periods) != 7 || summary.Periods[0].Start != "2026-04-28" {
		t.Errorf("periods: %d from %s", len(summary.Periods), summary.Periods[0].Start)
	}
	if today := summary.Periods[6]; today.Start != "2026-05-04" || today.Sessions != 2 || today.Output != 102 {
		t.Errorf("today: %s %+v", today.Start, today.Group)
	}
	if summary.Hours[0][4] != 30 {
		t.Errorf("Monday at 4: %v", summary.Hours[0][4])
	}
	if len(summary.Models) != 2 || summary.Models[0].Model.Model != "big" || summary.Models[1].Sessions != 2 {
		t.Errorf("models: %+v", summary.Models)
	}
	if len(summary.Projects) != 1 || summary.Projects[0].Path != "/work/app" {
		t.Errorf("projects: %+v", summary.Projects)
	}
	if len(summary.Sessions) != 2 || summary.Sessions[0].ID != "a.jsonl" {
		t.Errorf("sessions: %+v", summary.Sessions)
	}

	all, err := store.Summarize(live, filepath.Join(live, "none"), now, 0)
	if err != nil {
		t.Fatal(err)
	}
	if all.Totals.Sessions != 3 || all.Periods[0].Start != "2026-04-27" {
		t.Errorf("all time: %d sessions from %s", all.Totals.Sessions, all.Periods[0].Start)
	}
}

func TestPeriodsCoverEveryDay(t *testing.T) {
	// Chile leaves out midnight when summer time begins.
	santiago, err := time.LoadLocation("America/Santiago")
	if err != nil {
		t.Skip(err)
	}
	for _, tc := range []struct {
		days  int
		unit  string
		count int
		first string
	}{
		{7, "day", 7, "2026-09-04"},
		{30, "day", 30, "2026-08-12"},
		{90, "week", 14, "2026-06-08"},
	} {
		store, live := newStore(t), t.TempDir()
		writeSession(t, live, "a.jsonl", assistant("2026-09-06T04:30:00Z", "m", 1))
		summary, err := store.Summarize(live, live+"-none", time.Date(2026, 9, 10, 12, 0, 0, 0, santiago), tc.days)
		if err != nil {
			t.Fatal(err)
		}
		if summary.Unit != tc.unit || len(summary.Periods) != tc.count || summary.Periods[0].Start != tc.first {
			t.Errorf("%d days: %d of %s from %s", tc.days, len(summary.Periods), summary.Unit, summary.Periods[0].Start)
		}
		counted := 0
		for _, period := range summary.Periods {
			counted += period.Sessions
		}
		if counted != 1 {
			t.Errorf("%d days: the session is in %d periods", tc.days, counted)
		}
	}
}

func TestAllTimeAlsoHasTheLongerUnits(t *testing.T) {
	store, live := newStore(t), t.TempDir()
	// One session on two days of one week.
	writeSession(t, live, "a.jsonl", assistant("2026-05-04T10:00:00Z", "m", 1), assistant("2026-05-05T10:00:00Z", "m", 1))
	now := time.Date(2026, 5, 6, 12, 0, 0, 0, time.UTC)
	all, err := store.Summarize(live, live+"-none", now, 0)
	if err != nil {
		t.Fatal(err)
	}
	if all.Unit != "day" || len(all.Periods) != 3 || len(all.Coarser) != 2 {
		t.Fatalf("%s %d %v", all.Unit, len(all.Periods), all.Coarser)
	}
	for unit, start := range map[string]string{"week": "2026-05-04", "month": "2026-05-01"} {
		list := all.Coarser[unit]
		if len(list) != 1 || list[0].Start != start || list[0].Sessions != 1 || list[0].Output != 2 {
			t.Errorf("%s: %+v", unit, list)
		}
	}
	if week, err := store.Summarize(live, live+"-none", now, 7); err != nil || week.Coarser != nil {
		t.Errorf("a fixed period has the same unit everywhere: %v %v", week.Coarser, err)
	}
}
