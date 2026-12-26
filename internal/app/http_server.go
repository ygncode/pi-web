package app

import (
	"net"
	"net/http"
	"sync"
	"time"
)

// newHTTPServer returns a server whose Shutdown waits for ordinary requests
// only: endStreams has to end the requests that never finish by themselves.
func newHTTPServer(addr string, handler http.Handler, endStreams func()) *http.Server {
	httpServer := &http.Server{
		Addr:              addr,
		Handler:           handler,
		ReadHeaderTimeout: 10 * time.Second,
		IdleTimeout:       120 * time.Second,
		// WriteTimeout intentionally 0 — SSE streams are long-lived.
	}
	httpServer.RegisterOnShutdown(endStreams)
	closeUnusedConnsOnShutdown(httpServer)
	return httpServer
}

// closeUnusedConnsOnShutdown closes connections that never carried a request as
// soon as httpServer shuts down. Browsers open such connections in advance, and
// http.Server.Shutdown waits more than 5 seconds for a request on them.
func closeUnusedConnsOnShutdown(httpServer *http.Server) {
	var mu sync.Mutex
	unused := map[net.Conn]bool{}
	shuttingDown := false

	httpServer.ConnState = func(conn net.Conn, state http.ConnState) {
		mu.Lock()
		defer mu.Unlock()
		if state != http.StateNew {
			delete(unused, conn)
		} else if shuttingDown {
			conn.Close()
		} else {
			unused[conn] = true
		}
	}
	httpServer.RegisterOnShutdown(func() {
		mu.Lock()
		defer mu.Unlock()
		shuttingDown = true
		for conn := range unused {
			conn.Close()
		}
	})
}
