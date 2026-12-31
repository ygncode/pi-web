package server

import (
	"bufio"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"os"
	"slices"
	"strings"
	"time"

	"pi-web/internal/chat"
	"pi-web/internal/chatqueue"
	"pi-web/internal/workers"
)

// A message on its way to pi exists only in memory, of pi-web and then of pi, until pi
// writes it to the session: for a message sent during a response that is after the current
// tool call. So a copy is on disk before the sender is told that it was accepted.

func fileSize(path string) int64 {
	info, err := os.Stat(path)
	if err != nil {
		return 0
	}
	return info.Size()
}

// addCopy returns the message with its copy.
func (s *Server) addCopy(sessionID, sessionPath string, message chat.Request) (chat.Request, error) {
	if s.chatQueue == nil {
		return message, nil
	}
	id, err := s.chatQueue.AddSent(sessionID, message, fileSize(sessionPath))
	message.CopyID = id
	return message, err
}

// SettleCopies is called by the worker of the pi that was given the messages. owner is
// empty for a pi that is a child of this pi-web. settled is called once it is saved.
func (s *Server) SettleCopies(sessionID, owner string, outcome workers.CopyOutcome, ids []int64, settled func()) {
	if s.chatQueue == nil {
		settled()
		return
	}
	if owner == "" {
		owner = s.chatQueue.Owner
	}
	// When pi-web is ending, the next one does it.
	s.startTask(func(context.Context) {
		s.settleCopiesOf(owner, sessionID, outcome, ids, outcome != workers.CopyUnsure)
		if owner != s.chatQueue.Owner {
			// Those that could not go over to the pi, which then did not get them.
			s.settleCopiesOf(s.chatQueue.Owner, sessionID, outcome, ids, outcome != workers.CopyUnsure)
		}
		settled()
	})
}

// GiveCopy is called right before the pi with that owner lock gets the message.
func (s *Server) GiveCopy(sessionID, owner string, id int64) error {
	if s.chatQueue == nil {
		return nil
	}
	return s.chatQueue.GiveSent(sessionID, id, owner)
}

// ReleaseOwner is called when that pi has ended and its worker has reported everything.
func (s *Server) ReleaseOwner(owner string) {
	if s.chatQueue != nil {
		s.chatQueue.ReleaseOwner(owner)
	}
	if s.owner != nil {
		s.owner.RemoveEnded(func(id string) bool { return id != owner })
	}
}

const otherOwnersInterval = time.Second

// settleCopiesOfOthers waits for other pi-webs on this folder to end: one that crashed, the
// one before a restart, or the development server. A pi can outlive its pi-web.
func (s *Server) settleCopiesOfOthers(stop <-chan struct{}) {
	ticker := time.NewTicker(otherOwnersInterval)
	defer ticker.Stop()
	for {
		s.settleCopiesOfEnded()
		select {
		case <-stop:
			return
		case <-ticker.C:
		}
	}
}

func (s *Server) settleCopiesOfEnded() {
	others, err := s.chatQueue.OtherOwners()
	if err != nil {
		fmt.Fprintf(os.Stderr, "messages sent by another pi-web: %v\n", err)
		return
	}
	for owner, sessionIDs := range others {
		hasEnded, isCertain := s.owner.HasEnded(owner)
		if !hasEnded {
			continue
		}
		for _, sessionID := range sessionIDs {
			s.settleCopiesOf(owner, sessionID, workers.CopyLost, nil, isCertain)
		}
	}
}

// settleCopiesOf deletes the copies of messages that are in the session, and shows the
// others as stopped. Without ids it does that for all copies the owner has in the session.
// Unless isCertain, its pi may still write them.
func (s *Server) settleCopiesOf(owner, sessionID string, outcome workers.CopyOutcome, ids []int64, isCertain bool) {
	s.copiesMu.Lock()
	defer s.copiesMu.Unlock()
	report := func(err error) {
		if err != nil {
			fmt.Fprintf(os.Stderr, "sent message of %s: %v\n", sessionID, err)
		}
	}
	copies, err := s.chatQueue.Sent(sessionID, owner)
	report(err)
	if ids != nil {
		copies = slices.DeleteFunc(copies, func(c chatqueue.Copy) bool { return !slices.Contains(ids, c.Position) })
	}
	if len(copies) == 0 {
		return
	}
	if outcome == workers.CopyUsed {
		for _, c := range copies {
			report(s.chatQueue.Remove(sessionID, c.Position))
		}
		return
	}
	var entries []userEntry
	resolved, err := s.resolveSummary(sessionID)
	if err == nil {
		from := copies[0].Offset
		for _, c := range copies {
			from = min(from, c.Offset)
		}
		entries, err = userEntriesAfter(resolved.Path, from)
	}
	isReadable := err == nil
	if outcome == workers.CopyWritten {
		for _, c := range copies {
			report(s.chatQueue.Remove(sessionID, c.Position))
			// Its entry must not count for another copy with the same text.
			if at := findEntry(entries, c); at >= 0 {
				report(s.chatQueue.MoveSent(sessionID, c.Message, entries[at].end))
			}
		}
		return
	}
	var missing []chatqueue.Copy
	for _, c := range copies {
		at := findEntry(entries, c)
		if at < 0 {
			missing = append(missing, c)
			continue
		}
		report(s.chatQueue.Remove(sessionID, c.Position))
		report(s.chatQueue.MoveSent(sessionID, c.Message, entries[at].end))
		entries = slices.Delete(entries, at, at+1)
	}
	for _, c := range missing {
		// pi changes the text of templates and skills, and extensions can change any.
		mayBeThere := !isReadable || slices.ContainsFunc(entries, func(entry userEntry) bool { return entry.start >= c.Offset })
		if outcome == workers.CopySettled && isReadable && mayBeThere {
			report(s.chatQueue.Remove(sessionID, c.Position))
			continue
		}
		report(s.chatQueue.StopSent(sessionID, c.Position, mayBeThere || !isCertain))
	}
	if len(missing) > 0 {
		s.notifyQueueChanged(sessionID)
	}
}

func findEntry(entries []userEntry, c chatqueue.Copy) int {
	return slices.IndexFunc(entries, func(entry userEntry) bool {
		return entry.start >= c.Offset && entry.text == plainText(c.Message)
	})
}

type userEntry struct {
	start, end int64 // in the file
	text       string
}

func plainText(text string) string {
	return strings.TrimSpace(strings.ReplaceAll(text, "\r\n", "\n"))
}

func userEntriesAfter(path string, offset int64) ([]userEntry, error) {
	file, err := os.Open(path)
	if err != nil {
		return nil, err
	}
	defer file.Close()
	if size := fileSize(path); size < offset {
		return nil, errors.New("the session file was rewritten")
	}
	if _, err := file.Seek(offset, io.SeekStart); err != nil {
		return nil, err
	}
	var entries []userEntry
	reader := bufio.NewReader(file)
	for at := offset; ; {
		line, err := reader.ReadBytes('\n')
		start := at
		at += int64(len(line))
		if text, ok := userText(line); ok {
			entries = append(entries, userEntry{start, at, plainText(text)})
		}
		if err == io.EOF {
			return entries, nil
		}
		if err != nil {
			return nil, err
		}
	}
}

func userText(line []byte) (string, bool) {
	var entry struct {
		Type    string `json:"type"`
		Message struct {
			Role    string          `json:"role"`
			Content json.RawMessage `json:"content"`
		} `json:"message"`
	}
	if json.Unmarshal(line, &entry) != nil || entry.Type != "message" || entry.Message.Role != "user" {
		return "", false
	}
	return workers.ContentText(entry.Message.Content), true
}
