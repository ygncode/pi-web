package insights

import (
	"cmp"
	"maps"
	"slices"
	"time"
)

const (
	topSessions = 10
	dateFormat  = "2006-01-02"
)

// Group is the use in one day, by one model and so on, and how many sessions had a
// part in it.
type Group struct {
	Sessions int `json:"sessions"`
	Use
	last *sessionFile
}

func (g *Group) addFrom(file *sessionFile, use Use) {
	if g.last != file {
		g.last = file
		g.Sessions++
	}
	g.add(use)
}

type Period struct {
	Start string `json:"start"` // first day, YYYY-MM-DD
	*Group
}

type ModelUse struct {
	Model
	*Group
}

type ProjectUse struct {
	Path string `json:"path"`
	*Group
}

type SessionUse struct {
	ID       string `json:"id"`
	Name     string `json:"name"` // filled in by the caller
	Project  string `json:"project"`
	Archived bool   `json:"archived"`
	Use
}

// ComputerUse is what the user's other computers may ask for: numbers and names of
// models, no folders and no sessions.
type ComputerUse struct {
	Totals  *Group   `json:"totals"`
	Unit    string   `json:"unit"` // of Periods: day, week (from Monday) or month
	Periods []Period `json:"periods"`
	// Coarser has the same in the longer units, for all time only: another computer that
	// was used for longer has longer bars, and sessions of days cannot be added to weeks.
	Coarser map[string][]Period `json:"coarser,omitempty"`
	Models  []ModelUse          `json:"models"`
	// WorkSeconds by weekday, from Monday, and hour.
	Hours [7][24]float64 `json:"hours"`
	// Unreadable is how many session files and project folders are missing in all this.
	Unreadable int `json:"unreadable"`
}

type Summary struct {
	ComputerUse
	Projects []ProjectUse `json:"projects"`
	// The largest by tokens, by cost and by time.
	Sessions []SessionUse `json:"sessions"`
}

// Summarize adds up the last `days` days until now, today included, or everything when
// days is 0. Days and hours are those of now's time zone.
func (s *Store) Summarize(sessionsDir, archivesDir string, now time.Time, days int) (Summary, error) {
	files, unreadable, err := s.load(sessionsDir, archivesDir)
	if err != nil {
		return Summary{}, err
	}

	today := dateOf(now)
	start := today.AddDate(0, 0, 1-days)
	if days == 0 {
		start = today
		for _, file := range files {
			for _, b := range file.use.Buckets {
				if day := dateOf(time.Unix(b.At, 0).In(now.Location())); day.Before(start) {
					start = day
				}
			}
		}
	}

	summary := Summary{ComputerUse: ComputerUse{Totals: &Group{}, Unreadable: unreadable, Unit: unitFor(start, today)}}
	units := []string{summary.Unit}
	if days == 0 {
		units = allUnits[slices.Index(allUnits, summary.Unit):]
		summary.Coarser = map[string][]Period{}
	}
	type periodKey struct{ unit, start string }
	periods := map[periodKey]*Group{}
	for _, unit := range units {
		var list []Period
		for day := startOfUnit(start, unit); !day.After(today); day = nextUnit(day, unit) {
			period := Period{day.Format(dateFormat), &Group{}}
			periods[periodKey{unit, period.Start}] = period.Group
			list = append(list, period)
		}
		if unit == summary.Unit {
			summary.Periods = list
		} else {
			summary.Coarser[unit] = list
		}
	}

	models := map[Model]*Group{}
	projects := map[string]*Group{}
	sessions := []SessionUse{}
	for _, file := range files {
		session := SessionUse{ID: file.id, Project: file.use.Project, Archived: file.archived}
		for _, b := range file.use.Buckets {
			at := time.Unix(b.At, 0).In(now.Location())
			day := dateOf(at)
			if day.Before(start) || day.After(today) {
				continue
			}
			session.add(b.Use)
			summary.Totals.addFrom(file, b.Use)
			for _, unit := range units {
				periods[periodKey{unit, startOfUnit(day, unit).Format(dateFormat)}].addFrom(file, b.Use)
			}
			groupOf(models, file.use.Models[b.Model]).addFrom(file, b.Use)
			groupOf(projects, file.use.Project).addFrom(file, b.Use)
			summary.Hours[daysSinceMonday(day)][at.Hour()] += b.WorkSeconds
		}
		if session.Use != (Use{}) {
			sessions = append(sessions, session)
		}
	}

	summary.Models = []ModelUse{}
	for model, group := range models {
		summary.Models = append(summary.Models, ModelUse{model, group})
	}
	slices.SortFunc(summary.Models, func(a, b ModelUse) int {
		return cmp.Or(cmp.Compare(b.tokens(), a.tokens()), cmp.Compare(a.Model.Model, b.Model.Model), cmp.Compare(a.Provider, b.Provider))
	})
	summary.Projects = []ProjectUse{}
	for path, group := range projects {
		summary.Projects = append(summary.Projects, ProjectUse{path, group})
	}
	slices.SortFunc(summary.Projects, func(a, b ProjectUse) int {
		return cmp.Or(cmp.Compare(b.tokens(), a.tokens()), cmp.Compare(a.Path, b.Path))
	})
	summary.Sessions = largest(sessions)
	return summary, nil
}

func largest(sessions []SessionUse) []SessionUse {
	chosen := map[string]SessionUse{}
	byTokens := func(a, b SessionUse) int {
		return cmp.Or(cmp.Compare(b.tokens(), a.tokens()), cmp.Compare(a.ID, b.ID))
	}
	for _, order := range []func(a, b SessionUse) int{
		byTokens,
		func(a, b SessionUse) int { return cmp.Or(cmp.Compare(b.Cost, a.Cost), byTokens(a, b)) },
		func(a, b SessionUse) int { return cmp.Or(cmp.Compare(b.WorkSeconds, a.WorkSeconds), byTokens(a, b)) },
	} {
		slices.SortFunc(sessions, order)
		for _, session := range sessions[:min(topSessions, len(sessions))] {
			chosen[session.ID] = session
		}
	}
	return slices.SortedFunc(maps.Values(chosen), byTokens)
}

func groupOf[K comparable](groups map[K]*Group, key K) *Group {
	if groups[key] == nil {
		groups[key] = &Group{}
	}
	return groups[key]
}

// dateOf is the calendar day of t as midnight UTC, so that counting days is not
// disturbed by the change to summer time.
func dateOf(t time.Time) time.Time {
	return time.Date(t.Year(), t.Month(), t.Day(), 0, 0, 0, 0, time.UTC)
}

var allUnits = []string{"day", "week", "month"}

// unitFor keeps the number of bars readable, also on a phone.
func unitFor(first, last time.Time) string {
	switch days := last.Sub(first).Hours() / 24; {
	case days <= 31:
		return "day"
	case days <= 366:
		return "week"
	}
	return "month"
}

func startOfUnit(day time.Time, unit string) time.Time {
	switch unit {
	case "week":
		return day.AddDate(0, 0, -daysSinceMonday(day))
	case "month":
		return day.AddDate(0, 0, 1-day.Day())
	}
	return day
}

func nextUnit(day time.Time, unit string) time.Time {
	switch unit {
	case "week":
		return day.AddDate(0, 0, 7)
	case "month":
		return day.AddDate(0, 1, 0)
	}
	return day.AddDate(0, 0, 1)
}

func daysSinceMonday(day time.Time) int { return (int(day.Weekday()) + 6) % 7 }
