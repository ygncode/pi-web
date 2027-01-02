package server

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"io"
	"mime/multipart"
	"net/http"
	"net/url"
	"slices"
	"time"

	"pi-web/internal/machines"
	"pi-web/internal/remote"
	"pi-web/internal/swarms"
)

const awayPressTimeout = 30 * time.Second

// codeAnswered: the question is not the last thing in its session any more.
const codeAnswered = "already_answered"

// awayPress is what the user pressed on the lead's page for one session on a computer that
// is reached through the website. The page cannot reach that computer itself.
type awayPress struct {
	Machine string `json:"machine"`
	ID      string `json:"id"`
	// Do is answer, stop or start. start: without room for it.
	Do string `json:"do"`
	// Question is the id of the one that Answer is for.
	Question string `json:"question"`
	Answer   string `json:"answer"`
}

// pressAway carries it out, once. It reports whether the request can go on.
func (s *Server) pressAway(w http.ResponseWriter, r *http.Request, swarm swarms.Swarm, press awayPress) bool {
	if !s.fromBrowser(r) {
		writeJSONError(w, http.StatusForbidden, "only the user can do this, on a page of this computer or on the website")
		return false
	}
	all, err := s.swarms.Away(swarm.ID)
	if err != nil {
		writeJSONError(w, http.StatusInternalServerError, err.Error())
		return false
	}
	_, _, isWebsite := websiteComputer(press.Machine)
	isOurs := func(id string) bool {
		return slices.ContainsFunc(all, func(away swarms.Away) bool { return away.Machine == press.Machine && away.SessionID == id && id != "" })
	}
	// One that a session there has started is known only from what was seen.
	isInSwarm := func() bool {
		below, _ := s.websiteSeen.below(press.Machine, press.ID)
		return isOurs(press.ID) || isOurs(below.top)
	}
	hasSome := slices.ContainsFunc(all, func(away swarms.Away) bool { return away.Machine == press.Machine && away.SessionID != "" })
	if !isWebsite || press.ID == "" || !hasSome {
		writeJSONError(w, http.StatusNotFound, "this swarm has no such session")
		return false
	}
	computer, ok := s.websiteRemote(press.Machine)
	if !ok {
		writeJSONError(w, http.StatusConflict, "this computer was connected to the website anew, and that one does not know it any more")
		return false
	}
	// A page that is closed must not leave it half done.
	ctx, cancel := context.WithTimeout(context.WithoutCancel(r.Context()), awayPressTimeout)
	defer cancel()
	if !isInSwarm() {
		if err := s.seeThroughWebsite(ctx, computer, nil); err != nil {
			s.writePressFailed(w, err)
			return false
		}
		if !isInSwarm() {
			writeJSONError(w, http.StatusNotFound, "this swarm has no such session")
			return false
		}
	}
	id := url.QueryEscape(press.ID)
	var path string
	var body io.Reader
	header := http.Header{}
	switch press.Do {
	case "answer":
		if press.Answer == "" {
			writeJSONError(w, http.StatusBadRequest, "an answer is required")
			return false
		}
		// The page shows what was seen, which can be old.
		work, end, err := endAway(ctx, computer, press.ID)
		if err != nil {
			s.writePressFailed(w, err)
			return false
		}
		if work.IsResponding || end.Question == nil || end.Question.ID != press.Question {
			s.websiteSeen.change(press.Machine, press.ID, true, func(session *swarmSession) { session.take(work, end) })
			writeJSON(w, http.StatusConflict, map[string]string{"error": "this question was answered already", "code": codeAnswered})
			return false
		}
		var form bytes.Buffer
		fields := multipart.NewWriter(&form)
		_ = fields.WriteField("message", press.Answer)
		_ = fields.WriteField("quiet", "1")
		_ = fields.Close()
		path, body = "/api/chat?id="+id, &form
		header.Set("Content-Type", fields.FormDataContentType())
	case "stop":
		path, body = "/api/chat/cancel?id="+id, bytes.NewReader([]byte("{}"))
		header.Set("Content-Type", "application/json")
	case "start":
		path = machines.PausePath + "?do=" + orderStart + "&id=" + id
	default:
		writeJSONError(w, http.StatusBadRequest, "do must be answer, stop or start")
		return false
	}
	res, err := s.askThroughWebsite(press.Machine, press.Do == "start")(ctx, http.MethodPost, path, header, body)
	if err != nil {
		// Also when it is not known: then the next look tells.
		s.websiteSeen.drop(press.Machine)
		s.writePressFailed(w, err)
		return false
	}
	answer, err := io.ReadAll(res.Body)
	if err != nil {
		s.websiteSeen.drop(press.Machine)
		s.writePressFailed(w, err)
		return false
	}
	if res.StatusCode >= http.StatusMultipleChoices {
		var refused struct {
			Error string `json:"error"`
		}
		if json.Unmarshal(answer, &refused) != nil || refused.Error == "" {
			refused.Error = "that computer did not do it"
		}
		writeJSONError(w, http.StatusConflict, machines.NewRefusedError(refused.Error).Error())
		return false
	}
	switch press.Do {
	case "answer":
		s.noteSentThroughWebsite(press.Machine, http.MethodPost, path, answer)
	case "start":
		s.websiteSeen.change(press.Machine, press.ID, true, func(session *swarmSession) {
			session.State, session.isResponding = "running", true
		})
	}
	return true
}

func (s *Server) writePressFailed(w http.ResponseWriter, err error) {
	var problem remote.ControlProblem
	if errors.As(err, &problem) && !problem.IsUnknown() {
		writeJSON(w, http.StatusConflict, map[string]string{"error": problem.Text, "code": problem.Code})
		return
	}
	if errors.Is(err, machines.ErrOffline) || errors.Is(err, machines.ErrUnauthorized) || errors.Is(err, machines.ErrUnsupported) {
		writeJSON(w, http.StatusConflict, map[string]string{"error": "that computer does not answer", "code": machines.CodeOffline}) // only read until then
		return
	}
	writeJSON(w, http.StatusBadGateway, map[string]string{"error": "the answer got lost, so it is not known whether it was done", "code": remote.CodeControlUnconfirmed})
}
