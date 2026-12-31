package machines

import (
	"bufio"
	"bytes"
	"context"
	"errors"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
)

const (
	// Above the largest real event: 2 MB of notes, with every byte escaped.
	maxEventBytes      = 16 << 20
	eventsStartTimeout = 10 * time.Second
	minEventsRetry     = time.Second
	// MaxEventsRetry suits a stream that a page is waiting for.
	MaxEventsRetry = 10 * time.Second
	// AllEventsPath is the stream of everything that is not about one session.
	AllEventsPath = "/events?id=__all__"
)

// A pi-web says something on __all__ every 25 seconds, so a longer silence
// means the connection is dead.
var eventsSilenceLimit = 60 * time.Second

var now = time.Now

// Event is one server-sent event. Name is empty for an unnamed one.
type Event struct {
	Name string
	Data string
}

// Follow passes on the events machine sends at path until ctx ends, reconnecting
// with a backoff of up to maxRetry. onConnection gets true for every connection and false for every
// failed attempt or lost connection.
func Follow(ctx context.Context, machine Machine, path string, maxRetry time.Duration, onEvent func(Event), onConnection func(online bool)) {
	retry := minEventsRetry
	for {
		started := time.Now()
		_ = followOnce(ctx, machine, path, onEvent, func() { onConnection(true) })
		if ctx.Err() != nil {
			return
		}
		onConnection(false)
		// Only a connection that lasted starts over; one that keeps breaking
		// right away must not be retried every second.
		if time.Since(started) > maxRetry {
			retry = minEventsRetry
		}
		select {
		case <-time.After(retry):
		case <-ctx.Done():
			return
		}
		retry = min(retry*2, maxRetry)
	}
}

// followOnce applies the proxy's rules to a single connection.
func followOnce(ctx context.Context, machine Machine, path string, onEvent func(Event), connected func()) error {
	target, err := url.Parse(machine.URL)
	if err != nil || !eligibleProxyTarget(target) {
		return errors.New("machine URL is invalid")
	}
	ctx, cancel := context.WithCancel(ctx)
	defer cancel()
	deadline := time.AfterFunc(eventsStartTimeout, cancel)
	defer deadline.Stop()

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, target.Scheme+"://"+target.Host+path, nil)
	if err != nil {
		return err
	}
	req.Header.Set("Authorization", "Bearer "+machine.Token)
	// Unlike a client, a round trip never follows a redirect.
	res, err := machineRoundTripper{}.RoundTrip(req)
	if err != nil {
		return err
	}
	defer res.Body.Close()
	if err := checkResponse("/events", res); err != nil {
		return err
	}
	if res.StatusCode != http.StatusOK || res.Header.Get("Content-Type") != "text/event-stream" || res.Header.Get("Content-Encoding") != "" {
		return errors.New("the machine did not answer with an event stream")
	}
	deadline.Stop()
	connected()
	return ReadEvents(silenceReader{res.Body, deadline}, onEvent)
}

// silenceReader lets deadline run only while waiting for the machine, not while
// a slow browser takes what was already read.
type silenceReader struct {
	io.Reader
	deadline *time.Timer
}

func (r silenceReader) Read(p []byte) (int, error) {
	r.deadline.Reset(eventsSilenceLimit)
	defer r.deadline.Stop()
	asked := now().Round(0)
	n, err := r.Reader.Read(p)
	// By the wall clock: the deadline's clock stands still during sleep.
	if err == nil && now().Round(0).Sub(asked) > eventsSilenceLimit {
		return 0, errors.New("this computer slept: what arrives now can be old")
	}
	return n, err
}

// ReadEvents parses an event stream until it ends. An oversized event ends it
// with an error.
func ReadEvents(stream io.Reader, onEvent func(Event)) error {
	lines := bufio.NewScanner(stream)
	lines.Buffer(nil, maxEventBytes)
	var name string
	var data []byte
	hasData := false
	for lines.Scan() {
		line := lines.Bytes()
		if len(line) == 0 {
			// Browsers end a line at a bare CR too, so passing one on would let
			// a machine smuggle in an event under another name.
			if hasData && !strings.Contains(name, "\r") && !bytes.Contains(data, []byte("\r")) {
				onEvent(Event{Name: name, Data: string(data)})
			}
			name, data, hasData = "", nil, false
			continue
		}
		field, value, _ := bytes.Cut(line, []byte(":"))
		value = bytes.TrimPrefix(value, []byte(" "))
		switch string(field) {
		case "event":
			name = string(value)
		case "data":
			if len(data)+len(value) >= maxEventBytes {
				return errors.New("event is too large")
			}
			if hasData {
				data = append(data, '\n')
			}
			data = append(data, value...)
			hasData = true
		}
	}
	return lines.Err()
}
