package remote

import (
	"cmp"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"runtime"
	"strings"

	"pi-web/internal/agentdir"
	"pi-web/internal/fileinuse"
)

// Config is remote.json: which website this machine is connected to, and the
// key that opens its line there. The file is the user's to keep secret, like an
// ssh key, so it is written with mode 0600.
type Config struct {
	URL       string `json:"url"`
	MachineID string `json:"machineId"`
	Key       string `json:"key"`
	// NextKey waits for the website's word that it counts, see key.go.
	NextKey string `json:"nextKey,omitempty"`
	// NextKeyDue is the website's number of the renewal that NextKey is for.
	NextKeyDue int64 `json:"nextKeyDue,omitempty"`
	// FirstEnrollment is that of the key this computer was connected with. A renewed key
	// changes nothing for what is bound to the connection.
	FirstEnrollment string `json:"enrollment,omitempty"`
}

// DefaultURL is the website pi-web connects to when no other is given.
const DefaultURL = "https://app.piremotecontrol.com"

var machineIDPattern = regexp.MustCompile(`^[a-z0-9]{16}$`)

// ConfigPath is where remote.json lives for an agent dir.
func ConfigPath(agentDir string) string {
	return filepath.Join(agentdir.WebDir(agentDir), "remote.json")
}

// terminalOffPath is a file that exists while the user does not want terminals
// through the website. It is not part of remote.json, which goes with every
// disconnect: the choice holds when this computer is connected again.
func terminalOffPath(configPath string) string {
	return filepath.Join(filepath.Dir(configPath), "remote-terminal-off")
}

func terminalRevisionPath(configPath string) string {
	return filepath.Join(filepath.Dir(configPath), "remote-terminal-revision")
}

// TerminalAllowed is true unless the user turned the terminal off, or that
// cannot be told.
func TerminalAllowed(configPath string) bool {
	allowed, _ := terminalPreference(configPath)
	return allowed
}

func terminalPreference(configPath string) (allowed bool, revision string) {
	if _, err := os.Lstat(terminalOffPath(configPath)); !errors.Is(err, os.ErrNotExist) {
		return false, ""
	}
	data, err := os.ReadFile(terminalRevisionPath(configPath))
	if errors.Is(err, os.ErrNotExist) {
		return true, "" // No off/on cycle since support for revisions was added.
	}
	if err != nil {
		return false, ""
	}
	sum := sha256.Sum256(data)
	return true, hex.EncodeToString(sum[:])
}

// allowTerminal saves the choice of the user. Re-enabling moves the off marker
// rather than deleting it: a restart still knows which shells were revoked.
func allowTerminal(configPath string, allowed bool) error {
	path := terminalOffPath(configPath)
	if allowed {
		revision := terminalRevisionPath(configPath)
		if err := fileinuse.Retry(func() error { return os.Rename(path, revision) }); err != nil && !errors.Is(err, os.ErrNotExist) {
			return err
		}
		if !TerminalAllowed(configPath) {
			return fmt.Errorf("the terminal is still off; check %s and %s", path, revision)
		}
		return nil
	}
	return replacePrivateFile(path, []byte("Terminals through the website are off. To allow them: pi-web remote terminal on\nRevision: "+rand.Text()+"\n"))
}

// LoadConfig reads remote.json. A missing file is os.ErrNotExist. As ssh does
// with a key, it refuses a file that other users of this computer can use.
func LoadConfig(path string) (Config, error) {
	file, err := os.Open(path)
	if err != nil {
		return Config{}, err
	}
	defer file.Close()
	info, err := file.Stat()
	if err != nil {
		return Config{}, err
	}
	if runtime.GOOS != "windows" && info.Mode().Perm()&0o077 != 0 {
		return Config{}, fmt.Errorf("other users of this computer can use %s; connect again with a new code, or run: chmod 600 %q", path, path)
	}
	data, err := io.ReadAll(file)
	if err != nil {
		return Config{}, err
	}
	var config Config
	if err := json.Unmarshal(data, &config); err != nil {
		return Config{}, errors.New("remote.json is not valid JSON")
	}
	if err := config.check(); err != nil {
		return Config{}, err
	}
	return config, nil
}

// SaveConfig writes remote.json with mode 0600, replacing it in one step.
func SaveConfig(path string, config Config) error {
	return saveConfigIf(path, config, func() bool { return true })
}

func saveConfigIf(path string, config Config, isSame func() bool) error {
	if err := config.check(); err != nil {
		return err
	}
	data, err := json.MarshalIndent(config, "", "  ")
	if err != nil {
		return err
	}
	return replacePrivateFileIf(path, append(data, '\n'), isSame)
}

func replacePrivateFile(path string, data []byte) error {
	return replacePrivateFileIf(path, data, func() bool { return true })
}

// replacePrivateFileIf asks again before each try, as removeConfigIf does.
func replacePrivateFileIf(path string, data []byte, isSame func() bool) error {
	if err := os.MkdirAll(filepath.Dir(path), 0o700); err != nil {
		return err
	}
	tmp, err := os.CreateTemp(filepath.Dir(path), ".remote-*")
	if err != nil {
		return err
	}
	defer os.Remove(tmp.Name())
	if err := tmp.Chmod(0o600); err != nil {
		tmp.Close()
		return err
	}
	if _, err := tmp.Write(data); err != nil {
		tmp.Close()
		return err
	}
	if err := tmp.Close(); err != nil {
		return err
	}
	return fileinuse.Retry(func() error {
		if !isSame() {
			return errConfigChanged
		}
		return os.Rename(tmp.Name(), path)
	})
}

// RemoveConfig deletes remote.json. A missing file is not an error.
func RemoveConfig(path string) error {
	return removeConfigIf(path, func() bool { return true })
}

// removeConfigIf asks again before each try: while it waits for a reader, somebody may
// connect this computer anew. Then it returns errConfigChanged.
func removeConfigIf(path string, isSame func() bool) error {
	if err := fileinuse.Retry(func() error {
		if !isSame() {
			return errConfigChanged
		}
		return os.Remove(path)
	}); err != nil && !errors.Is(err, os.ErrNotExist) {
		return err
	}
	return nil
}

// Enrollment names this connection of this computer: another address, machine or key
// gives another one. It does not give the key away.
func (c Config) Enrollment() string {
	if c.FirstEnrollment != "" {
		return c.FirstEnrollment
	}
	sum := sha256.Sum256(fmt.Appendf(nil, "%q %q %q", c.URL, c.MachineID, c.Key))
	return "website:" + hex.EncodeToString(sum[:])
}

func (c Config) check() error {
	if !machineIDPattern.MatchString(c.MachineID) {
		return errors.New("remote.json has no valid machine id")
	}
	for _, key := range []string{c.Key, cmp.Or(c.NextKey, c.Key)} {
		if !strings.HasPrefix(key, "prc_"+c.MachineID+"_") || len(key) < len("prc__")+len(c.MachineID)+40 {
			return errors.New("remote.json has no valid key")
		}
	}
	if _, err := websiteURL(c.URL); err != nil {
		return err
	}
	return nil
}

// websiteURL checks a website address: HTTPS, or plain HTTP to this computer
// for tests. It returns it without path, query or credentials.
func websiteURL(raw string) (*url.URL, error) {
	u, err := url.Parse(strings.TrimSpace(raw))
	if err != nil || u.Host == "" || u.User != nil || u.Opaque != "" {
		return nil, errors.New("the website address is not a valid URL")
	}
	switch u.Scheme {
	case "https":
	case "http":
		if !isLoopback(u.Hostname()) {
			return nil, errors.New("the website address must use https")
		}
	default:
		return nil, errors.New("the website address must use https")
	}
	return &url.URL{Scheme: u.Scheme, Host: u.Host}, nil
}

func isLoopback(host string) bool {
	if strings.EqualFold(host, "localhost") {
		return true
	}
	ip := net.ParseIP(host)
	return ip != nil && ip.IsLoopback()
}

// lineURL is the WebSocket address of the line.
func (c Config) lineURL() string {
	u, _ := websiteURL(c.URL)
	if u.Scheme == "https" {
		u.Scheme = "wss"
	} else {
		u.Scheme = "ws"
	}
	u.Path = "/line/v1"
	return u.String()
}

// configStamp changes whenever remote.json is written, replaced or removed, or
// gets another mode. Time and size are not enough: two keys have the same size,
// and files saved shortly after each other can have the same time.
// It also changes with the choice about terminals.
func configStamp(path string) string {
	stamp, _, _ := readStamp(path)
	return stamp
}

// readStamp also returns the terminal preference that is part of the stamp.
func readStamp(path string) (stamp string, terminalAllowed bool, terminalRevision string) {
	terminalAllowed, terminalRevision = terminalPreference(path)
	info, err := os.Stat(path)
	if err != nil {
		return "", terminalAllowed, terminalRevision
	}
	// Not the time or the content: a renewed key is still the same connection.
	connection := ""
	if config, err := LoadConfig(path); err == nil {
		connection = config.Enrollment()
	} else {
		content, _ := os.ReadFile(path)
		connection = fmt.Sprint(info.ModTime().UnixNano(), sha256.Sum256(content))
	}
	return fmt.Sprint(connection, info.Mode(), terminalAllowed, terminalRevision), terminalAllowed, terminalRevision
}
