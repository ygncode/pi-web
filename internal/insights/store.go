package insights

import (
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"sync/atomic"
)

// TableDDL holds what each session file added up to, so that only changed files are
// read again. Everything in it can be made anew from the files.
const TableDDL = `CREATE TABLE IF NOT EXISTS insights_sessions (
	session_id TEXT PRIMARY KEY,
	version    INTEGER NOT NULL,
	mod_time   INTEGER NOT NULL,
	size       INTEGER NOT NULL,
	use        TEXT NOT NULL
)`

const formatVersion = 1

const parallelReads = 8

type Store struct {
	db *sql.DB
	mu sync.Mutex // two pages that open together read the files once
}

func NewStore(db *sql.DB) *Store { return &Store{db: db} }

type sessionFile struct {
	id, path      string
	modTime, size int64
	archived      bool
	use           sessionUse
	fresh         bool // read just now
}

// load returns every session of the two folders, and how many files and project folders
// could not be read. Archiving moves a file without a
// change, so it is not read again.
func (s *Store) load(sessionsDir, archivesDir string) (files []*sessionFile, unreadable int, err error) {
	s.mu.Lock()
	defer s.mu.Unlock()

	live, unreadableLive, err := listSessions(sessionsDir, false)
	if err != nil {
		return nil, 0, err
	}
	archived, unreadableArchived, err := listSessions(archivesDir, true)
	if err != nil {
		return nil, 0, err
	}
	files = append(live, archived...)

	unread := make(map[string]*sessionFile, len(files))
	for _, file := range files {
		unread[file.id] = file
	}
	gone, err := s.takeStored(unread)
	if err != nil {
		return nil, 0, err
	}

	var wg sync.WaitGroup
	var failed atomic.Int64
	slots := make(chan struct{}, parallelReads)
	for _, file := range unread {
		wg.Go(func() {
			slots <- struct{}{}
			defer func() { <-slots }()
			use, err := readSession(file.path)
			file.use, file.fresh = use, err == nil
			// One that was deleted meanwhile is not missed.
			if err != nil && !errors.Is(err, os.ErrNotExist) {
				failed.Add(1)
			}
		})
	}
	wg.Wait()

	if len(unread)+len(gone) > 0 {
		// Without it the files are read again next time.
		if err := s.save(unread, gone); err != nil {
			fmt.Fprintf(os.Stderr, "insights: could not store the totals: %v\n", err)
		}
	}
	return files, unreadableLive + unreadableArchived + int(failed.Load()), nil
}

// takeStored fills in the files that did not change and takes them out of unread. It
// returns the stored sessions whose file is gone.
func (s *Store) takeStored(unread map[string]*sessionFile) (gone []string, err error) {
	rows, err := s.db.Query(`SELECT session_id, version, mod_time, size, use FROM insights_sessions`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	stored := map[string][]byte{}
	for rows.Next() {
		var id string
		var version, modTime, size int64
		var use []byte
		if err := rows.Scan(&id, &version, &modTime, &size, &use); err != nil {
			return nil, err
		}
		file := unread[id]
		if file == nil {
			gone = append(gone, id)
			continue
		}
		if version != formatVersion || modTime != file.modTime || size != file.size {
			continue
		}
		stored[id] = use
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	// pi-web has one connection: open rows would keep everything else waiting.
	rows.Close()
	for id, use := range stored {
		if json.Unmarshal(use, &unread[id].use) == nil {
			delete(unread, id)
		}
	}
	return gone, nil
}

func (s *Store) save(read map[string]*sessionFile, gone []string) error {
	tx, err := s.db.Begin()
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback() }()
	for _, id := range gone {
		if _, err := tx.Exec(`DELETE FROM insights_sessions WHERE session_id = ?`, id); err != nil {
			return err
		}
	}
	for id, file := range read {
		if !file.fresh {
			continue
		}
		use, err := json.Marshal(file.use)
		if err != nil {
			return err
		}
		if _, err := tx.Exec(`INSERT OR REPLACE INTO insights_sessions (session_id, version, mod_time, size, use)
			VALUES (?, ?, ?, ?, ?)`, id, formatVersion, file.modTime, file.size, string(use)); err != nil {
			return err
		}
	}
	return tx.Commit()
}

// listSessions looks into the folder of every project, as pi writes them.
func listSessions(dir string, archived bool) (files []*sessionFile, unreadable int, err error) {
	projects, err := os.ReadDir(dir)
	if errors.Is(err, os.ErrNotExist) {
		return nil, 0, nil
	}
	if err != nil {
		return nil, 0, err
	}
	for _, project := range projects {
		if !project.IsDir() {
			continue
		}
		entries, err := os.ReadDir(filepath.Join(dir, project.Name()))
		if err != nil {
			unreadable++
			continue
		}
		for _, entry := range entries {
			if entry.IsDir() || !strings.HasSuffix(entry.Name(), ".jsonl") {
				continue
			}
			info, err := entry.Info()
			if err != nil {
				continue
			}
			files = append(files, &sessionFile{
				id:       entry.Name(),
				path:     filepath.Join(dir, project.Name(), entry.Name()),
				modTime:  info.ModTime().UnixNano(),
				size:     info.Size(),
				archived: archived,
			})
		}
	}
	return files, unreadable, nil
}
