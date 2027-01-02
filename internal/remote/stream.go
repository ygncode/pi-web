package remote

import (
	"context"
	"errors"
	"io"
	"net/http"
	"net/url"
	"strconv"
	"sync"
	"time"

	"pi-web/internal/auth"
	"pi-web/internal/machines"
)

// maxBufferedResponse is how much of a response the machine holds while the
// website has no credit for it. The handler waits beyond that.
const maxBufferedResponse = 256 << 10

// stream is one request from the website. Its fields are guarded by line.mu.
type stream struct {
	id     uint32
	line   *line
	ctx    context.Context
	cancel context.CancelFunc
	body   *requestBody
	// caller is the computer that asks, nil for a browser.
	caller *ControlCaller

	credit   int64
	out      []byte
	finished bool
	inOrder  bool
	answered bool
	room     chan struct{} // signalled when writeLoop took a body frame
}

// hasBody reports whether writeLoop can send something of s now.
func (s *stream) hasBody() bool {
	return len(s.out) > 0 && s.credit > 0 || s.finished && len(s.out) == 0
}

func (s *stream) enqueue() {
	if !s.inOrder && s.hasBody() {
		s.inOrder = true
		s.line.order = append(s.line.order, s.id)
	}
}

// takeBody hands writeLoop the next body frame, and whether the response is
// complete with it.
func (s *stream) takeBody() ([]byte, bool) {
	s.inOrder = false
	n := min(int64(len(s.out)), s.credit, maxBodyFrame)
	body := append([]byte(nil), s.out[:n]...)
	s.out = s.out[n:]
	s.credit -= n
	select {
	case s.room <- struct{}{}:
	default:
	}
	return body, s.finished && len(s.out) == 0
}

func (s *stream) addCredit(n int64) {
	s.credit += n
	s.enqueue()
}

// serve runs the request. owner is set for one about terminals.
func (s *stream) serve(method, path, query string, header http.Header, owner string) {
	defer func() {
		if recover() != nil {
			s.line.failStream(s, machines.CodeOffline)
		}
	}()
	target := &url.URL{Path: path, RawQuery: query}
	ctx := s.ctx
	if s.caller != nil {
		ctx = auth.WithOtherComputer(ctx, auth.OtherComputer{ID: s.caller.Scope(s.line.enrollment), Name: s.caller.Name, ByUser: s.caller.ByUser})
	} else {
		ctx = auth.WithRemoteLine(ctx, s.line.enrollment)
		if s.line.passesFiles {
			ctx = auth.WithWebsiteFiles(ctx)
		}
	}
	if owner != "" {
		ctx = auth.WithWebsiteTerminal(ctx, owner)
	}
	req, err := http.NewRequestWithContext(ctx, method, target.RequestURI(), s.body)
	if err != nil {
		s.line.failStream(s, machines.CodePathForbidden)
		return
	}
	req.Header = header
	req.Host = "remote.invalid"
	req.RemoteAddr = "remote"
	if length, err := strconv.ParseInt(header.Get("Content-Length"), 10, 64); err == nil {
		req.ContentLength = length
	} else if !s.body.expected {
		req.ContentLength = 0
		req.Body = http.NoBody
	} else {
		req.ContentLength = -1
	}
	req.Header.Del("Content-Length")

	got := time.AfterFunc(gotAfter, func() {
		s.line.mu.Lock()
		answered := s.answered
		s.line.mu.Unlock()
		if !answered {
			s.line.queue(frame{T: "got", ID: s.id})
		}
	})
	defer got.Stop()

	w := &responseWriter{stream: s, path: path, header: http.Header{}}
	// Much can have happened since the request was accepted.
	if s.ctx.Err() != nil {
		return
	}
	if !s.line.enrolled() {
		s.line.cancel(errConfigChanged)
		return
	}
	if s.caller != nil {
		if !s.line.controlAllowed() {
			s.line.failStream(s, codeControlOff)
			return
		}
		if !s.line.machine.NoteControl(req, s.line.enrollment, *s.caller) {
			http.Error(w, "refused: it could not be written to the log of this computer", http.StatusInternalServerError)
			s.finish()
			return
		}
	}
	s.line.handler.ServeHTTP(w, req)
	if s.ctx.Err() != nil {
		return
	}
	if !w.wroteHeader {
		w.WriteHeader(http.StatusOK)
	}
	s.finish()
}

func (s *stream) finish() {
	s.line.mu.Lock()
	s.finished = true
	s.enqueue()
	s.line.mu.Unlock()
	s.line.notify()
}

// responseWriter turns a handler's answer into res and body frames.
type responseWriter struct {
	stream      *stream
	path        string
	header      http.Header
	wroteHeader bool
	failed      bool
}

func (w *responseWriter) Header() http.Header { return w.header }

func (w *responseWriter) WriteHeader(status int) {
	if w.wroteHeader || status < 200 {
		return
	}
	w.wroteHeader = true
	header, err := machines.FilterResponse(w.path, status, w.header.Clone())
	s := w.stream
	if err != nil {
		w.failed = true
		s.line.failStream(s, machines.CodeOffline)
		return
	}
	headers := map[string]string{}
	for name := range header {
		headers[name] = header.Get(name)
	}
	s.line.mu.Lock()
	s.answered = true
	s.line.mu.Unlock()
	s.line.queue(frame{T: "res", ID: s.id, Status: status, Headers: headers})
}

var errStreamGone = errors.New("the website no longer wants this response")

func (w *responseWriter) Write(p []byte) (int, error) {
	if !w.wroteHeader {
		w.WriteHeader(http.StatusOK)
	}
	if w.failed {
		return 0, errStreamGone
	}
	s := w.stream
	l := s.line
	written := 0
	for written < len(p) {
		l.mu.Lock()
		if _, open := l.streams[s.id]; !open || l.closed {
			l.mu.Unlock()
			return written, errStreamGone
		}
		room := maxBufferedResponse - len(s.out)
		if room <= 0 {
			l.mu.Unlock()
			select {
			case <-s.room:
			case <-s.ctx.Done():
				return written, errStreamGone
			}
			continue
		}
		n := min(room, len(p)-written)
		s.out = append(s.out, p[written:written+n]...)
		written += n
		s.enqueue()
		l.mu.Unlock()
		l.notify()
	}
	return written, nil
}

func (w *responseWriter) Flush() {}

// requestBody is the body of a request, as the website sends it in body frames.
// The machine returns credit once the handler read it.
type requestBody struct {
	ctx      context.Context // of the request
	line     *line
	id       uint32
	expected bool

	mu       sync.Mutex
	chunks   [][]byte
	received int64
	unacked  int64
	credit   int64
	done     bool
	err      error
	arrived  chan struct{}
}

func newRequestBody(ctx context.Context, l *line, id uint32, expected bool) *requestBody {
	return &requestBody{ctx: ctx, line: l, id: id, expected: expected, credit: initialCredit, arrived: make(chan struct{}, 1), done: !expected}
}

var errBodyTooLarge = errors.New("request body is too large")

// add takes the next piece. An error means the website broke the protocol.
func (b *requestBody) add(chunk []byte) error {
	b.mu.Lock()
	defer b.mu.Unlock()
	if b.done {
		return errors.New("body after end")
	}
	if int64(len(chunk)) > b.credit {
		return errors.New("body beyond credit")
	}
	b.credit -= int64(len(chunk))
	b.received += int64(len(chunk))
	if b.received > maxRequestBody {
		b.err = errBodyTooLarge
		b.done = true
	} else {
		b.chunks = append(b.chunks, chunk)
	}
	select {
	case b.arrived <- struct{}{}:
	default:
	}
	return nil
}

func (b *requestBody) finish() {
	b.mu.Lock()
	b.done = true
	b.mu.Unlock()
	select {
	case b.arrived <- struct{}{}:
	default:
	}
}

func (b *requestBody) Read(p []byte) (int, error) {
	for {
		if err := b.ctx.Err(); err != nil {
			return 0, err
		}
		b.mu.Lock()
		if len(b.chunks) > 0 {
			n := copy(p, b.chunks[0])
			b.chunks[0] = b.chunks[0][n:]
			if len(b.chunks[0]) == 0 {
				b.chunks = b.chunks[1:]
			}
			b.unacked += int64(n)
			var give int64
			if b.unacked >= minCreditStep {
				give = b.unacked
				b.unacked = 0
				b.credit += give
			}
			b.mu.Unlock()
			if give > 0 {
				b.line.queue(frame{T: "credit", ID: b.id, Bytes: give})
			}
			return n, nil
		}
		if b.err != nil {
			err := b.err
			b.mu.Unlock()
			return 0, err
		}
		if b.done {
			b.mu.Unlock()
			return 0, io.EOF
		}
		b.mu.Unlock()
		select {
		case <-b.arrived:
		case <-b.ctx.Done():
		}
	}
}

func (b *requestBody) Close() error { return nil }
