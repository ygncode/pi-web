package remote

import (
	"bytes"
	"encoding/binary"
	"encoding/json"
	"errors"
)

// ProtocolVersion is the line protocol in hello.v and ready.v.
const ProtocolVersion = 1

const (
	// maxBodyFrame is the largest body in one binary message.
	maxBodyFrame = 64 << 10
	// initialCredit is how much of a body may be in flight before the receiver
	// confirms it took some.
	initialCredit = 512 << 10
	// minCreditStep is the smallest amount of credit given back at once.
	minCreditStep = 128 << 10
	// maxIncoming is the largest message the website may send.
	maxIncoming = 1 << 20
	// maxOutgoingJSON is the largest JSON message the website accepts. A larger
	// event is replaced by reload-topic; the page then loads it itself.
	maxOutgoingJSON = 1 << 20
	// maxTextPiece is how much live text one frame carries. JSON can take six
	// bytes for one.
	maxTextPiece = 128 << 10
)

// Close codes of the line, see docs/architecture/remote-control.md.
const (
	closeReplaced     = 4001
	closeDisconnected = 4003
	// closeBlocked: the account is blocked; the machine keeps its key.
	closeBlocked  = 4004
	closeProtocol = 4008
	closeVersion  = 4010
)

// frame is every text message on the line. Unknown t values are ignored, and
// fields that a type does not use stay empty.
type frame struct {
	T string `json:"t"`

	// hello and ready
	V          int    `json:"v,omitempty"`
	Version    string `json:"version,omitempty"`
	Hostname   string `json:"hostname,omitempty"`
	OS         string `json:"os,omitempty"`
	PiReady    *bool  `json:"piReady,omitempty"`
	APIVersion int    `json:"apiVersion,omitempty"`
	Push       bool   `json:"push,omitempty"`
	// Terminal: whether the website may open terminals here, also in state.
	// Terminals in hello: who has some running, so that the website can say who signed
	// out. In ready: who of them is still signed in to the account of this computer. An
	// older website leaves it out there, which is not the same as nobody.
	Terminal *bool `json:"terminal,omitempty"`
	// Files, in ready: the website passes on the If-Match of a file that is saved.
	Files     bool     `json:"files,omitempty"`
	Terminals []string `json:"terminals,omitempty"`
	// Update: which form of /api/self-update this pi-web knows, in hello.
	Update int `json:"update,omitempty"`
	// AutoUpdate: the same of /api/auto-update.
	AutoUpdate int `json:"autoUpdate,omitempty"`
	// Control: the same of requests of other computers, see control.go. ControlOn, also
	// in state: whether the user lets them use this one.
	Control   int   `json:"control,omitempty"`
	ControlOn *bool `json:"controlOn,omitempty"`
	// From, in control: the id of the computer that asks. In control-news from the
	// website: the name of the one where it happened. To, in control-news to it: whom it
	// is for. Number, Session and State are those of ControlNews.
	From string `json:"from,omitempty"`
	// FromName, in control: the name of that computer, as the website has it.
	FromName string `json:"fromName,omitempty"`
	// ByUser, in control: see ControlCaller.
	ByUser bool   `json:"byUser,omitempty"`
	To     string `json:"to,omitempty"`
	// IDs, in control-callers: the computers that may use this one. Sent after ready and
	// after each change.
	IDs []string `json:"ids,omitempty"`
	// Hash, in new-key and key-renewed: of the new key, see key.go.
	Hash string `json:"hash,omitempty"`
	// Due, in renew-key and new-key: the website's number of this renewal.
	Due     int64  `json:"due,omitempty"`
	Number  string `json:"number,omitempty"`
	Session string `json:"session,omitempty"`
	State   string `json:"state,omitempty"`

	// streams
	ID      uint32            `json:"id,omitempty"`
	Method  string            `json:"method,omitempty"`
	Path    string            `json:"path,omitempty"`
	Headers map[string]string `json:"headers,omitempty"`
	Body    bool              `json:"body,omitempty"`
	Status  int               `json:"status,omitempty"`
	Code    string            `json:"code,omitempty"`
	Bytes   int64             `json:"bytes,omitempty"`

	// terminals: which signed-in browser asks, until when it is signed in (Unix
	// milliseconds), and a JSON message of the terminal's own protocol
	Who   string `json:"who,omitempty"`
	Until int64  `json:"until,omitempty"`
	Text  string `json:"text,omitempty"`

	// topics
	Topic string          `json:"topic,omitempty"`
	Name  string          `json:"name,omitempty"`
	Data  *string         `json:"data,omitempty"`
	Ask   bool            `json:"ask,omitempty"`
	N     *int            `json:"n,omitempty"`
	Full  *string         `json:"full,omitempty"`
	Add   *string         `json:"add,omitempty"`
	Done  bool            `json:"done,omitempty"`
	End   json.RawMessage `json:"end,omitempty"`
}

// encodeFrame leaves "<" and "&" as they are; escaped they take six bytes each.
func encodeFrame(f frame) []byte {
	var encoded bytes.Buffer
	encoder := json.NewEncoder(&encoded)
	encoder.SetEscapeHTML(false)
	_ = encoder.Encode(f) // every field of a frame can be encoded
	return bytes.TrimSuffix(encoded.Bytes(), []byte("\n"))
}

var errBadFrame = errors.New("malformed frame")

// parseFrames reads one text message: a JSON object or an array of them.
func parseFrames(message []byte) ([]frame, error) {
	for _, b := range message {
		switch b {
		case ' ', '\t', '\r', '\n':
			continue
		case '[':
			var frames []frame
			if err := json.Unmarshal(message, &frames); err != nil {
				return nil, errBadFrame
			}
			return frames, nil
		}
		break
	}
	var one frame
	if err := json.Unmarshal(message, &one); err != nil {
		return nil, errBadFrame
	}
	return []frame{one}, nil
}

// bodyFrame is a binary message: the stream id, then up to maxBodyFrame bytes.
func bodyFrame(id uint32, body []byte) []byte {
	message := make([]byte, 4+len(body))
	binary.BigEndian.PutUint32(message, id)
	copy(message[4:], body)
	return message
}

func parseBodyFrame(message []byte) (uint32, []byte, error) {
	if len(message) < 4 || len(message)-4 > maxBodyFrame {
		return 0, nil, errBadFrame
	}
	return binary.BigEndian.Uint32(message), message[4:], nil
}

func intPtr(n int) *int       { return &n }
func strPtr(s string) *string { return &s }
func boolPtr(b bool) *bool    { return &b }
