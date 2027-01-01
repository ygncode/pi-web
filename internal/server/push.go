package server

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"time"

	webpush "github.com/SherClockHolmes/webpush-go"

	"pi-web/internal/agentdir"
	"pi-web/internal/control"
	"pi-web/internal/machines"
	"pi-web/internal/sessions"
)

// PushManager owns the VAPID key pair and the set of browser push
// subscriptions. Subscriptions are persisted as JSON on disk so they
// survive restarts; one file under ~/.pi/agent/web/.
type PushManager struct {
	mu         sync.Mutex
	publicKey  string
	privateKey string
	subject    string
	storeDir   string
	subs       map[string]pushSub
	client     *http.Client
	// onChange, if set, runs after a browser was added or removed.
	onChange func()
}

// How long the push service keeps a notification for a device that is offline or
// asleep. Long enough for a flight, a meeting or an empty battery. Shorter than a
// night, so that the morning does not begin with what ended the evening before.
const pushTTL = 4 * time.Hour

type pushSub struct {
	Endpoint string `json:"endpoint"`
	Keys     struct {
		P256dh string `json:"p256dh"`
		Auth   string `json:"auth"`
	} `json:"keys"`
}

type vapidFile struct {
	PublicKey  string `json:"publicKey"`
	PrivateKey string `json:"privateKey"`
}

// NewPushManager loads/creates VAPID keys and subscription store under
// <agentDir>/pi-web/. Returns a manager ready to register HTTP handlers.
func NewPushManager(agentDir string) (*PushManager, error) {
	dir := agentdir.WebDir(agentDir)
	if err := os.MkdirAll(dir, 0700); err != nil {
		return nil, err
	}

	// Migrate old push data from pre-pi-web directory layout.
	oldDir := filepath.Join(agentDir, "web")
	if info, err := os.Stat(oldDir); err == nil && info.IsDir() {
		for _, name := range []string{"vapid.json", "push-subs.json"} {
			oldPath := filepath.Join(oldDir, name)
			newPath := filepath.Join(dir, name)
			if _, err := os.Stat(oldPath); err == nil {
				if _, err := os.Stat(newPath); os.IsNotExist(err) {
					_ = os.Rename(oldPath, newPath)
				}
			}
		}
		_ = os.Remove(oldDir)
	}

	m := &PushManager{
		storeDir: dir,
		subs:     make(map[string]pushSub),
		subject:  "mailto:pi-web@local",
		client:   &http.Client{Timeout: 10 * time.Second},
	}
	if err := m.loadOrCreateKeys(); err != nil {
		return nil, err
	}
	m.loadSubs()
	return m, nil
}

func (m *PushManager) loadOrCreateKeys() error {
	path := filepath.Join(m.storeDir, "vapid.json")
	data, err := os.ReadFile(path)
	if err == nil {
		var v vapidFile
		if json.Unmarshal(data, &v) == nil && v.PublicKey != "" && v.PrivateKey != "" {
			m.publicKey = v.PublicKey
			m.privateKey = v.PrivateKey
			return nil
		}
	}
	priv, pub, err := webpush.GenerateVAPIDKeys()
	if err != nil {
		return fmt.Errorf("generate VAPID keys: %w", err)
	}
	m.publicKey = pub
	m.privateKey = priv
	out, _ := json.Marshal(vapidFile{PublicKey: pub, PrivateKey: priv})
	return os.WriteFile(path, out, 0600)
}

func (m *PushManager) subsPath() string {
	return filepath.Join(m.storeDir, "push-subs.json")
}

func (m *PushManager) loadSubs() {
	data, err := os.ReadFile(m.subsPath())
	if err != nil {
		return
	}
	var subs map[string]pushSub
	if json.Unmarshal(data, &subs) != nil {
		return
	}
	m.mu.Lock()
	defer m.mu.Unlock()
	m.subs = subs
	if m.subs == nil {
		m.subs = make(map[string]pushSub)
	}
}

func (m *PushManager) saveSubsLocked() {
	out, _ := json.MarshalIndent(m.subs, "", "  ")
	_ = os.WriteFile(m.subsPath(), out, 0600)
}

// HasSubscriptions reports whether any browser gets notifications.
func (m *PushManager) HasSubscriptions() bool {
	m.mu.Lock()
	defer m.mu.Unlock()
	return len(m.subs) > 0
}

func (m *PushManager) changed() {
	if m.onChange != nil {
		m.onChange()
	}
}

func (m *PushManager) PublicKey() string {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.publicKey
}

// Register installs the /api/push/* handlers on mux behind auth.
func (m *PushManager) Register(mux *http.ServeMux, auth func(http.HandlerFunc) http.HandlerFunc) {
	mux.HandleFunc("/api/push/vapid", auth(m.handleVapid))
	mux.HandleFunc("/api/push/subscribe", auth(m.handleSubscribe))
	mux.HandleFunc("/api/push/unsubscribe", auth(m.handleUnsubscribe))
}

func (m *PushManager) handleVapid(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, 0, map[string]any{"publicKey": m.PublicKey()})
}

// validPushEndpoint restricts subscriptions to absolute https:// URLs with a
// host. The endpoint is later POSTed to when notifying, so this keeps the push
// sender from being pointed at arbitrary schemes or internal hosts. Real Web
// Push services (FCM, Mozilla autopush, WNS) are always https.
func validPushEndpoint(endpoint string) bool {
	u, err := url.Parse(endpoint)
	return err == nil && u.Scheme == "https" && u.Host != ""
}

func (m *PushManager) handleSubscribe(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var sub pushSub
	if !decodeJSONBody(w, r, &sub) {
		return
	}
	if !validPushEndpoint(sub.Endpoint) {
		writeJSONError(w, http.StatusBadRequest, "invalid subscription")
		return
	}
	m.mu.Lock()
	m.subs[sub.Endpoint] = sub
	m.saveSubsLocked()
	m.mu.Unlock()
	m.changed()
	writeJSON(w, 0, map[string]any{"ok": true})
}

func (m *PushManager) handleUnsubscribe(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}
	var body struct {
		Endpoint string `json:"endpoint"`
	}
	if !decodeJSONBody(w, r, &body) {
		return
	}
	if body.Endpoint == "" {
		writeJSONError(w, http.StatusBadRequest, "invalid endpoint")
		return
	}
	m.mu.Lock()
	delete(m.subs, body.Endpoint)
	m.saveSubsLocked()
	m.mu.Unlock()
	m.changed()
	writeJSON(w, 0, map[string]any{"ok": true})
}

// NotifyDone sends a "response ready" push for a finished session.
func (m *PushManager) NotifyDone(sessionID string) {
	m.notify(map[string]string{
		"type":      "session-done",
		"sessionId": sessionID,
		"title":     "pi session",
		"body":      "Response ready",
	}, 0)
}

// NotifySwarm names the swarm and never says what was asked. ended is the session whose
// run it was: nobody who looks at it has to be told.
func (m *PushManager) NotifySwarm(news swarmNews, ended string) {
	title := sessions.PlainLine(news.Name, 100)
	if title == "" {
		title = "pi session"
	}
	m.notify(map[string]string{
		"type":      "swarm",
		"sessionId": news.Session,
		"about":     ended,
		"title":     title,
		"body":      title + " " + swarmNewsBody(news.Kind),
	}, 0)
}

// NotifyControlJob says that another computer asks for work, never for what. It has no
// session: a click opens the app, which shows the request.
func (m *PushManager) NotifyControlJob(computer, kind string) {
	body := "wants to start work on this computer"
	if kind == control.KindMessage {
		body = "wants to go on with its work on this computer"
	}
	computer = sessions.PlainLine(computer, 100)
	m.notify(map[string]string{"type": "control", "title": computer, "body": computer + " " + body, "url": "/"}, 0)
}

// NotifyScheduleDone sends a schedule-specific push when a scheduled run
// finishes. Unlike session-done, the service worker shows this even when the
// app is foregrounded, since a schedule firing is a background event the user
// may not be watching.
func (m *PushManager) NotifyScheduleDone(scheduleName, sessionID string, neverStarted bool) {
	title := scheduleName
	if strings.TrimSpace(title) == "" {
		title = "Scheduled run"
	}
	m.notify(map[string]string{
		"type":      "schedule-done",
		"sessionId": sessionID,
		"title":     title,
		"body":      scheduleDoneBody(neverStarted),
	}, 0)
}

func scheduleDoneBody(neverStarted bool) string {
	if neverStarted {
		return "Scheduled run did not start"
	}
	return "Scheduled run finished"
}

// NotifyMachineDone sends the push for a run that finished on another machine.
// It has a url and no sessionId, which means a session of this pi-web: a service
// worker from before this existed then opens the app and not a wrong session.
func (m *PushManager) NotifyMachineDone(machine machines.Machine, end runEnd) {
	payload := map[string]string{
		"type":        "session-done",
		"machine":     machine.ID,
		"machineName": machine.Name,
		"url":         machineSessionURL(machine.ID, end.SessionID),
		"title":       "pi session",
		"body":        "Response ready on " + machine.Name,
	}
	if body := swarmNewsBody(end.Swarm); body != "" {
		payload["type"] = "swarm"
		payload["body"] = "A swarm on " + machine.Name + " " + body
	}
	if end.Schedule != "" {
		payload["type"] = "schedule-done"
		payload["title"] = end.Schedule
		payload["body"] = scheduleDoneBody(end.NeverStarted) + " on " + machine.Name
	}
	m.notify(payload, time.Duration(end.AgeMs)*time.Millisecond)
}

// notify adds when the run ended, `age` ago, marshals payload and sends it to every registered subscription. Failed
// endpoints (gone / 410) are pruned. Best-effort: errors are logged to stderr.
func (m *PushManager) notify(payload map[string]string, age time.Duration) {
	if m == nil {
		return
	}
	m.mu.Lock()
	if len(m.subs) == 0 {
		m.mu.Unlock()
		return
	}
	subs := make([]pushSub, 0, len(m.subs))
	for _, s := range m.subs {
		subs = append(subs, s)
	}
	pub := m.publicKey
	priv := m.privateKey
	subj := m.subject
	m.mu.Unlock()

	payload["endedAt"] = strconv.FormatInt(time.Now().Add(-age).UnixMilli(), 10)
	payloadBytes, _ := json.Marshal(payload)

	var stale []string
	for _, s := range subs {
		ws := &webpush.Subscription{
			Endpoint: s.Endpoint,
			Keys:     webpush.Keys{P256dh: s.Keys.P256dh, Auth: s.Keys.Auth},
		}
		resp, err := webpush.SendNotification(payloadBytes, ws, &webpush.Options{
			HTTPClient:      m.client,
			Subscriber:      subj,
			VAPIDPublicKey:  pub,
			VAPIDPrivateKey: priv,
			TTL:             int(pushTTL.Seconds()),
		})
		if err != nil {
			fmt.Fprintf(os.Stderr, "push send failed: %v\n", err)
			continue
		}
		if resp != nil {
			resp.Body.Close()
			if resp.StatusCode == http.StatusGone || resp.StatusCode == http.StatusNotFound {
				stale = append(stale, s.Endpoint)
			}
		}
	}
	if len(stale) > 0 {
		m.mu.Lock()
		for _, e := range stale {
			delete(m.subs, e)
		}
		m.saveSubsLocked()
		m.mu.Unlock()
		m.changed()
	}
}
