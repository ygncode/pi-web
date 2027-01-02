package server

import (
	"crypto/rand"
	"crypto/subtle"
	"encoding/hex"
	"errors"
	"net"
	"net/http"
	"os"
	"path/filepath"

	"pi-web/internal/agentdir"
	"pi-web/internal/auth"
)

// EnableLocalCLI publishes a separate key, known only to processes that can
// read this user's private files. Call it before serving and under the regular
// server's state lock. A development server never replaces the regular key.
func (s *Server) EnableLocalCLI() error {
	dir := agentdir.WebDir(s.agentDir)
	f, err := createLocalCLIKeyFile(dir)
	if err != nil {
		return err
	}
	defer os.Remove(f.Name())
	key := make([]byte, 32)
	rand.Read(key)
	proof := hex.EncodeToString(key)
	_, writeErr := f.WriteString(proof)
	closeErr := f.Close()
	if err := errors.Join(writeErr, closeErr); err != nil {
		return err
	}
	if err := os.Rename(f.Name(), filepath.Join(dir, "local-cli-key")); err != nil {
		return err
	}
	s.localCLIKey = proof
	return nil
}

func (s *Server) fromLocalCLI(r *http.Request) bool {
	if auth.FromRemoteLine(r.Context()) || auth.IsForwarded(r) {
		return false
	}
	if _, ok := auth.FromOtherComputer(r.Context()); ok {
		return false
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil || !net.ParseIP(host).IsLoopback() {
		return false
	}
	// Loopback alone is not proof: an SSH forward or a headerless proxy may
	// also present a loopback peer. The usual HTTP token is not local proof.
	return s.localCLIKey != "" && subtle.ConstantTimeCompare([]byte(s.localCLIKey), []byte(r.Header.Get("X-Pi-Local-Cli"))) == 1
}
