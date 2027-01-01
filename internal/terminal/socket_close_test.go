//go:build !windows

package terminal

import (
	"bufio"
	"encoding/binary"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

// A page that is still sending when the shell ends must get a whole close. A connection
// that is cut can take the message about the end with it.
func TestTheServerWaitsForThePageToClose(t *testing.T) {
	t.Setenv("SHELL", "/bin/sh")
	t.Setenv("HOME", t.TempDir())
	m := NewManager(func() {})
	m.SetOn(true, 0)
	t.Cleanup(m.Close)
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { _ = m.ServeSocket(w, r) }))
	defer srv.Close()
	for range 20 {
		term, err := m.start(t.Context(), "", t.TempDir(), 80, 24)
		if err != nil {
			t.Fatal(err)
		}
		conn, err := net.Dial("tcp", strings.TrimPrefix(srv.URL, "http://"))
		if err != nil {
			t.Fatal(err)
		}
		_ = conn.SetDeadline(time.Now().Add(20 * time.Second))
		fmt.Fprintf(conn, "GET /?cols=80&rows=24&viewer=a&id=%s HTTP/1.1\r\nHost: x\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Key: AAAAAAAAAAAAAAAAAAAAAA==\r\n\r\n", term.ID)
		from := bufio.NewReader(conn)
		if res, err := http.ReadResponse(from, nil); err != nil || res.StatusCode != http.StatusSwitchingProtocols {
			t.Fatal(res, err)
		}
		send := func(opcode byte, data string) error {
			_, err := conn.Write(append([]byte{0x80 | opcode, 0x80 | byte(len(data)), 0, 0, 0, 0}, data...))
			return err
		}
		if err := send(2, "exit\r"); err != nil {
			t.Fatal(err)
		}
		hasEnd := false
		for {
			opcode, data, err := readServerFrame(from)
			if err != nil {
				t.Fatalf("cut before the close, told of the end: %v: %v", hasEnd, err)
			}
			hasEnd = hasEnd || strings.Contains(string(data), `"exit"`)
			if opcode == 8 {
				break
			}
		}
		if !hasEnd {
			t.Fatal("closed without telling of the end")
		}
		// The page has not answered yet: it still confirms output.
		for range 5 {
			time.Sleep(20 * time.Millisecond)
			if err := send(1, `{"type":"ack","bytes":1}`); err != nil {
				t.Fatalf("cut while the page still sends: %v", err)
			}
		}
		if err := send(8, "\x03\xe8"); err != nil {
			t.Fatal(err)
		}
		if _, err := from.ReadByte(); err != io.EOF {
			t.Fatalf("not closed after the page's answer: %v", err)
		}
		conn.Close()
	}
}

func TestAPageThatNeverFinishesTheCloseIsLetGo(t *testing.T) {
	before := closeLimit
	closeLimit = 300 * time.Millisecond
	t.Cleanup(func() { closeLimit = before })
	t.Setenv("SHELL", "/bin/sh")
	t.Setenv("HOME", t.TempDir())
	m := NewManager(func() {})
	m.SetOn(true, 0)
	t.Cleanup(m.Close)
	const ack = `{"type":"ack","bytes":1}`
	whole := append([]byte{0x81, 0x80 | byte(len(ack)), 0, 0, 0, 0}, ack...)
	half := append([]byte{0x81, 0x80 | 100, 0, 0, 0, 0}, "half"...)
	for name, sends := range map[string][][]byte{
		"silent": nil, "stops in a message": {half}, "stops in a later message": {whole, half},
	} {
		done := make(chan struct{})
		srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { _ = m.ServeSocket(w, r); close(done) }))
		term, err := m.start(t.Context(), "", t.TempDir(), 80, 24)
		if err != nil {
			t.Fatal(err)
		}
		conn, err := net.Dial("tcp", strings.TrimPrefix(srv.URL, "http://"))
		if err != nil {
			t.Fatal(err)
		}
		fmt.Fprintf(conn, "GET /?cols=80&rows=24&viewer=a&id=%s HTTP/1.1\r\nHost: x\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Key: AAAAAAAAAAAAAAAAAAAAAA==\r\n\r\n", term.ID)
		from := bufio.NewReader(conn)
		if _, err := http.ReadResponse(from, nil); err != nil {
			t.Fatal(err)
		}
		_, _ = conn.Write(append([]byte{0x82, 0x80 | 5, 0, 0, 0, 0}, "exit\r"...))
		for {
			opcode, _, err := readServerFrame(from)
			if err != nil {
				t.Fatalf("%s: cut before the close: %v", name, err)
			}
			if opcode == 8 {
				break
			}
		}
		for _, data := range sends {
			time.Sleep(50 * time.Millisecond)
			_, _ = conn.Write(data)
		}
		select {
		case <-done:
		case <-time.After(3 * time.Second):
			t.Errorf("%s: still held", name)
		}
		conn.Close()
		srv.Close()
	}
}

func readServerFrame(from *bufio.Reader) (opcode byte, data []byte, err error) {
	head := make([]byte, 2)
	if _, err := io.ReadFull(from, head); err != nil {
		return 0, nil, err
	}
	length := uint64(head[1])
	if length == 126 {
		wide := make([]byte, 2)
		if _, err := io.ReadFull(from, wide); err != nil {
			return 0, nil, err
		}
		length = uint64(binary.BigEndian.Uint16(wide))
	}
	data = make([]byte, length)
	_, err = io.ReadFull(from, data)
	return head[0] & 15, data, err
}
