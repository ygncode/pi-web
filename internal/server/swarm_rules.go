package server

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"os"
	"strconv"
	"strings"
	"unicode/utf8"

	"pi-web/internal/sessions"
	"pi-web/internal/swarms"
)

// The rules are text for the model, put before the first message of a session in a
// swarm. They are no lock: the limits are enforced in internal/swarms.
const (
	settingSwarmRulesLead = "swarm-rules:lead"
	settingSwarmRulesNode = "swarm-rules:node"
	maxSwarmRules         = 8000 // characters
)

const originalLeadRules = `You lead a swarm. You may start other sessions for parts of this work. They are shown below you, and the user sees all of them.
- Split only when it helps. Work that fits in one session stays in yours. Parts must be able to run without waiting for each other.
- Start a session with: pi-web-ctl swarm add --name "SHORT NAME" --message "TASK". A new session knows nothing of this chat: say in TASK what is wanted, which files or branch it may touch, and how to tell that it is done.
- Two sessions never edit the same files or the same branch. Give each its own branch or worktree.
- Do not ask sessions to report, and do not wait in a loop: end your turn. pi-web sends you the last answer of each session when its run ends. Do not answer a report only to say thanks. After {max_report_runs} runs started by reports, they wait for the user: that is no fault, do not work around it.
- A session on another machine (pi-web-ctl --machine NAME session new) belongs to the swarm too and reports the same way. When that machine is off, its report comes once it is back.
- This swarm may have {max_sessions} sessions, you included. "held" means that the message waits, and the answer says for what. It goes out by itself then. "refused" is final. Do not retry either, and do not start it another way. If the work does not fit, tell the user.
- Use the question tool, with a reason and your recommendation, before anything that is merged, published, deleted, costs money or cannot be undone, and when two sessions disagree.
- At the end, write one short report: what is done, what failed, what is left for the user.`

const originalNodeRules = `You are one session of the swarm "{swarm}", started by "{parent}".
- Do only this task. Touch only what it names.
- End with a short report: what changed, how you checked it, what is open. pi-web passes it to "{parent}". Do not send it yourself.
- If you are blocked or must choose, use the question tool, with a reason and your recommendation. The user answers. Do not guess, and do not wait silently.
- Start further sessions only if the task says that you may.
- Never merge, publish, delete or spend unless the task says that the user allowed it.`

func (s *Server) swarmRules() swarms.Rules {
	rules := swarms.Rules{Lead: originalLeadRules, Node: originalNodeRules}
	if s.db == nil {
		return rules
	}
	rows, err := s.db.Query(`SELECT key, value FROM settings WHERE key IN (?, ?) AND value <> ''`, settingSwarmRulesLead, settingSwarmRulesNode)
	if err != nil {
		return rules
	}
	defer rows.Close()
	for rows.Next() {
		var key, value string
		if rows.Scan(&key, &value) != nil {
			continue
		}
		if key == settingSwarmRulesLead {
			rules.Lead = value
		} else {
			rules.Node = value
		}
	}
	return rules
}

// rulesFor is the filled in text for a session of the swarm, or "".
func (s *Server) rulesFor(sessionID string) string {
	swarm, err := s.swarms.Of(sessionID)
	if err != nil {
		return ""
	}
	if swarm.ID == "" {
		// Of a swarm on another computer. Once it starts others here, it leads them.
		rules, _, _ := s.swarms.Guest(sessionID)
		return rules
	}
	if swarm.Rules == (swarms.Rules{}) {
		swarm.Rules = s.swarmRules() // it began before swarms had rules
	}
	text, parent := swarm.Rules.Node, ""
	for _, node := range swarm.Nodes {
		if node.SessionID == sessionID {
			parent = node.StartedBy
			if node.Level == 0 {
				text = swarm.Rules.Lead
			}
		}
	}
	return s.fillRules(swarm, text, parent)
}

// rulesForAway are for a session on another machine that parent starts.
func (s *Server) rulesForAway(parent string) string {
	swarm, err := s.swarms.Of(parent)
	if err != nil || swarm.ID == "" {
		return ""
	}
	if swarm.Rules == (swarms.Rules{}) {
		swarm.Rules = s.swarmRules()
	}
	return s.fillRules(swarm, swarm.Rules.Node, parent)
}

func (s *Server) fillRules(swarm swarms.Swarm, text, parent string) string {
	nameOf := func(id string) string {
		resolved, err := s.resolveSummary(id)
		if err != nil {
			return "another session"
		}
		return strings.ReplaceAll(sessions.PlainLine(resolved.Session.Name, 80), `"`, "")
	}
	return strings.NewReplacer(
		"{max_sessions}", strconv.Itoa(swarm.MaxSessions), "{max_report_runs}", strconv.Itoa(swarms.MaxReportRuns), "{swarm}", nameOf(swarm.Nodes[0].SessionID), "{parent}", nameOf(parent),
	).Replace(strings.TrimSpace(text))
}

// rulesDue are the rules for a lead that has not had them: its swarm began with the
// session that it has just started.
func (s *Server) rulesDue(caller string) string {
	isDue, err := s.swarms.TakeRulesDue(caller)
	if err != nil {
		fmt.Fprintf(os.Stderr, "rules for %s: %v\n", caller, err)
	}
	if !isDue {
		return ""
	}
	s.noteSessionChanged(caller) // it leads a swarm now
	return s.rulesFor(caller)
}

// withSwarmRules puts the rules before the first message of a session in a swarm. One
// that began before its swarm gets them as the answer to its first new session.
func (s *Server) withSwarmRules(sessionID, message string) string {
	if s.swarms == nil || (strings.HasPrefix(message, "/") && !strings.HasPrefix(message, "/skill:")) {
		return message
	}
	resolved, err := s.resolveSummary(sessionID)
	if err != nil || s.cache == nil {
		return message
	}
	// A "!" command is no message of the user, and the model has not read anything yet.
	if said, err := s.cache.TitleInputs(resolved.Path); err != nil || said.UserMsgCount > 0 {
		return message
	}
	rules := s.rulesFor(sessionID)
	if rules == "" {
		return message
	}
	s.swarmTold.mu.Lock()
	defer s.swarmTold.mu.Unlock()
	if s.swarmTold.rulesOnTheWay[sessionID] {
		return message // pi has not written the first message yet
	}
	if s.swarmTold.rulesOnTheWay == nil {
		s.swarmTold.rulesOnTheWay = make(map[string]bool)
	}
	s.swarmTold.rulesOnTheWay[sessionID] = true
	return sessions.WithRules(rules, message)
}

// noteRulesOnTheWay is for a message from the queue, which got the rules there.
func (s *Server) noteRulesOnTheWay(sessionID, message string) {
	if !sessions.HasRules(message) {
		return
	}
	s.swarmTold.mu.Lock()
	defer s.swarmTold.mu.Unlock()
	if s.swarmTold.rulesOnTheWay == nil {
		s.swarmTold.rulesOnTheWay = make(map[string]bool)
	}
	s.swarmTold.rulesOnTheWay[sessionID] = true
}

// rulesDidNotGoOut is also called at the end of each run: by then the first message is in
// the session, or it never will be.
func (s *Server) rulesDidNotGoOut(sessionID string) {
	s.swarmTold.mu.Lock()
	defer s.swarmTold.mu.Unlock()
	delete(s.swarmTold.rulesOnTheWay, sessionID)
}

// handleSwarmRules is not part of /api/settings: every page loads those.
func (s *Server) handleSwarmRules(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodPost {
		// Or a session could set what all later swarms are told.
		if !s.isByUser(r) {
			writeJSONError(w, http.StatusForbidden, "only the user can change the swarm rules")
			return
		}
		var body struct {
			Lead *string `json:"lead"`
			Node *string `json:"node"`
			// Limits has only those that change: a page may not know of another change yet.
			Limits json.RawMessage `json:"limits"`
		}
		if !decodeJSONBody(w, r, &body) {
			return
		}
		if body.Limits != nil {
			if err := s.changeSwarmLimits(body.Limits); errors.Is(err, errBadLimit) {
				writeJSONError(w, http.StatusBadRequest, err.Error())
				return
			} else if err != nil {
				writeJSONError(w, http.StatusInternalServerError, err.Error())
				return
			}
		}
		for _, change := range []struct {
			key, original string
			text          *string
		}{{settingSwarmRulesLead, originalLeadRules, body.Lead}, {settingSwarmRulesNode, originalNodeRules, body.Node}} {
			if change.text == nil {
				continue
			}
			text := strings.TrimSpace(strings.ReplaceAll(*change.text, "\r\n", "\n"))
			if utf8.RuneCountInString(text) > maxSwarmRules {
				writeJSONError(w, http.StatusRequestEntityTooLarge, "the rules are too long")
				return
			}
			if text == change.original {
				text = "" // a later version may have a better one
			}
			if err := s.storeSetting(change.key, text); err != nil {
				writeJSONError(w, http.StatusInternalServerError, err.Error())
				return
			}
		}
	}
	rules := s.swarmRules()
	writeJSON(w, 0, map[string]any{
		"lead": rules.Lead, "node": rules.Node, "limits": s.swarmLimits(),
		"original": map[string]any{"lead": originalLeadRules, "node": originalNodeRules, "limits": originalSwarmLimits},
	})
}
