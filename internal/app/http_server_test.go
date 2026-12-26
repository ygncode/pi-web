package app

import (
	"context"
	"io"
	"net"
	"net/http"
	"testing"
	"time"
)

func TestShutdownWaitsForOrdinaryRequestsOnly(t *testing.T) {
	started, finish := make(chan struct{}, 2), make(chan struct{})
	streams, endStreams := context.WithCancel(t.Context())
	mux := http.NewServeMux()
	mux.HandleFunc("/stream", func(http.ResponseWriter, *http.Request) {
		started <- struct{}{}
		<-streams.Done()
	})
	mux.HandleFunc("/request", func(w http.ResponseWriter, _ *http.Request) {
		started <- struct{}{}
		<-finish
		io.WriteString(w, "finished")
	})
	httpServer := newHTTPServer("", mux, endStreams)
	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	go httpServer.Serve(listener)
	defer httpServer.Close()

	unused, err := net.Dial("tcp", listener.Addr().String())
	if err != nil {
		t.Fatal(err)
	}
	defer unused.Close()
	get := func(path string) <-chan string {
		result := make(chan string, 1)
		go func() {
			res, err := http.Get("http://" + listener.Addr().String() + path)
			if err != nil {
				result <- err.Error()
				return
			}
			defer res.Body.Close()
			body, _ := io.ReadAll(res.Body)
			result <- string(body)
		}()
		return result
	}
	stream, request := get("/stream"), get("/request")
	<-started
	<-started

	shutdown := make(chan error, 1)
	go func() { shutdown <- httpServer.Shutdown(t.Context()) }()

	select {
	case <-stream:
	case <-time.After(2 * time.Second):
		t.Error("the stream did not end")
	}
	unused.SetReadDeadline(time.Now().Add(2 * time.Second))
	if _, err := unused.Read(make([]byte, 1)); err != io.EOF {
		t.Errorf("unused connection: %v, want EOF", err)
	}
	select {
	case err := <-shutdown:
		t.Errorf("shutdown returned %v during a request", err)
	default:
	}
	close(finish)
	if got := <-request; got != "finished" {
		t.Errorf("request in progress got %q", got)
	}
	select {
	case err := <-shutdown:
		if err != nil {
			t.Errorf("shutdown: %v", err)
		}
	case <-time.After(2 * time.Second):
		t.Error("shutdown did not return after the last request")
	}
}
