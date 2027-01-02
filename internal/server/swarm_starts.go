package server

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"os"
	"regexp"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/machines"
)

// A start on another machine has a number, so that a lost answer leads neither to a second
// session nor to one that nobody counts. The start itself is never sent twice: an older
// pi-web would make two.

const startAsks = 4

var startNumber = regexp.MustCompile(`^[0-9A-Za-z]{16,64}$`)

// guestComputer is the computer whose swarm a new session belongs to, "" for none. A
// program of a session here that claims to be a hub is none.
func (s *Server) guestComputer(r *http.Request) string {
	if computer, ok := auth.FromOtherComputer(r.Context()); ok && s.swarms != nil {
		return computer.ID
	}
	if s.swarms == nil || r.Header.Get(machines.HubHeader) == "" {
		return ""
	}
	if caller, err := s.callingSession(r); err != nil || caller != "" {
		return ""
	}
	return sourceHub
}

// isLedFrom is asked before a session here follows an order of another computer: only the
// one that leads its swarm gives one. A hub of beta.65 does not say that it is one, and a
// session that it has started has no computer noted. Both count as a hub. A computer that
// comes through the website needs the note.
func (s *Server) isLedFrom(computer, sessionID string) (bool, error) {
	noted, err := s.swarms.GuestComputer(sessionID)
	if err != nil {
		return false, err
	}
	isHub := func(name string) bool { return name == "" || name == sourceHub }
	return noted == computer || isHub(noted) && isHub(computer), nil
}

// beginStart is asked before a session is made. isAnswered: it was made already, or must
// not be made any more. end is called in any case after it.
func (s *Server) beginStart(w http.ResponseWriter, r *http.Request, from *guest) (end func(), isAnswered bool) {
	end = func() {}
	if from == nil || from.Number == "" {
		return end, false
	}
	computer := s.guestComputer(r)
	if computer == "" {
		return end, false
	}
	if !startNumber.MatchString(from.Number) {
		writeJSONError(w, http.StatusBadRequest, "invalid number of a start")
		return end, true
	}
	start, isNew, err := s.swarms.BeginStart(computer, from.Number)
	switch {
	case err != nil:
		writeJSONError(w, http.StatusInternalServerError, err.Error())
	case isNew:
		return func() {
			if err := s.swarms.DropStart(computer, from.Number); err != nil {
				fmt.Fprintf(os.Stderr, "start of a session: %v\n", err)
			}
		}, false
	case start.SessionID != "":
		writeJSON(w, 0, map[string]any{"ok": true, "id": start.SessionID})
	case start.IsClosed:
		writeJSONError(w, http.StatusConflict, "this start was given up")
	default:
		writeJSONError(w, http.StatusConflict, "this start is under way")
	}
	return end, true
}

func (s *Server) handleSwarmStart(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	computer, number := s.guestComputer(r), r.URL.Query().Get("number")
	if computer == "" {
		writeJSONError(w, http.StatusForbidden, "only the computer of a swarm's lead can ask this")
		return
	}
	if !startNumber.MatchString(number) {
		writeJSONError(w, http.StatusBadRequest, "invalid number of a start")
		return
	}
	start, err := s.swarms.CloseStart(computer, number)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return
	}
	writeJSON(w, 0, map[string]any{"ok": true, "id": start.SessionID, "isOpen": start.SessionID == "" && !start.IsClosed})
}

var errStartUnknown = errors.New("it is not known yet what became of a start")

// settleStart asks what became of a start without a clear answer. id is "" when there is
// no session, and its place is free again then.
func (s *Server) settleStart(ctx context.Context, remote machines.Remote, place string) (id string, err error) {
	id, isOpen, err := remote.WhatBecameOf(ctx, place)
	switch {
	case errors.Is(err, machines.ErrUnsupported):
		return "", errors.Join(err, s.swarms.SettleUnsureStart(place)) // it keeps its place for a while
	case err != nil:
		return "", err
	case isOpen || id != "" && !validMachineSessionID(id):
		return "", errStartUnknown
	case id == "":
		err = s.swarms.GiveBackAway(place)
	default:
		// It can be a fork or a clone; a new session has no end yet. Before it is in the
		// swarm, or a look could take the copy for a run that has ended. When it cannot be
		// read that can happen, but outside the swarm no pause would reach it.
		if err := s.noteCopyAway(ctx, remote, id); err != nil {
			fmt.Fprintf(os.Stderr, "the last answer in %s on %s: %v\n", id, remote.Machine.ID, err)
		}
		if err := s.swarms.FillAway(place, id); err != nil {
			return "", err
		}
	}
	return id, errors.Join(err, s.swarms.SettleUnsureStart(place))
}

// askForStart is for the request that still waits for its answer.
func (s *Server) askForStart(ctx context.Context, machineID, place string) (id string, err error) {
	if err := s.swarms.NoteUnsureStart(place); err != nil {
		return "", err
	}
	remote, ok := s.awayRemote(machineID)
	if !ok {
		return "", machines.ErrOffline
	}
	for range startAsks {
		if id, err = s.settleStart(ctx, remote, place); err == nil || errors.Is(err, machines.ErrUnsupported) {
			return id, err
		}
		select {
		case <-time.After(time.Second):
		case <-ctx.Done():
			return "", err
		}
	}
	return "", err
}

// settleStarts is for those of a machine that did not answer then.
func (s *Server) settleStarts(ctx context.Context, remote machines.Remote) error {
	unsure, err := s.swarms.UnsureStarts()
	if err != nil {
		return err
	}
	var failed error
	for _, place := range unsure[remote.Machine.ID] {
		id, err := s.settleStart(ctx, remote, place)
		if err != nil && !errors.Is(err, machines.ErrUnsupported) {
			failed = err
		}
		if err != nil || id == "" {
			continue
		}
		if starter, err := s.swarms.AwayStartedBy(remote.Machine.ID, id); err == nil && starter != "" {
			s.noteSessionChanged(starter)
			s.orderToPaused(ctx, starter)
		}
	}
	return failed
}
