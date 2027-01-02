package server

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"strings"

	"pi-web/internal/fileinuse"
)

// pi-web edits the user-level MCP configuration that pi itself reads,
// <agentDir>/mcp.json. The file belongs to pi and to the user: it can hold
// fields this editor does not know (oauth, toolExposure, autoEnableCodemode,
// "$schema", ...), so every write keeps unknown keys and the key order.

// mcpSecretMask stands in for env and header values on the way to the browser.
// Sending it back unchanged keeps the stored value.
const mcpSecretMask = "********"

var (
	mcpServerNamePattern = regexp.MustCompile(`^[A-Za-z0-9_-]+$`)
	mcpExposures         = map[string]bool{"codemode": true, "deferred": true, "direct": true, "hidden": true}
	// mcpEditedFields are the entry keys the settings form owns. Everything
	// else in an entry is reported as kept and never changed.
	mcpEditedFields = map[string]bool{
		"type": true, "command": true, "args": true, "env": true, "cwd": true,
		"url": true, "headers": true, "description": true, "exposure": true, "enabled": true,
	}
)

// orderedJSON is a JSON object that remembers key order, so rewriting mcp.json
// does not reshuffle a file the user also edits by hand.
type orderedJSON struct {
	keys   []string
	values map[string]json.RawMessage
}

func newOrderedJSON() *orderedJSON {
	return &orderedJSON{values: map[string]json.RawMessage{}}
}

func parseOrderedJSON(data []byte) (*orderedJSON, error) {
	dec := json.NewDecoder(bytes.NewReader(data))
	tok, err := dec.Token()
	if err != nil {
		return nil, err
	}
	if delim, ok := tok.(json.Delim); !ok || delim != '{' {
		return nil, errors.New("expected a JSON object")
	}
	obj := newOrderedJSON()
	for dec.More() {
		keyTok, err := dec.Token()
		if err != nil {
			return nil, err
		}
		var raw json.RawMessage
		if err := dec.Decode(&raw); err != nil {
			return nil, err
		}
		obj.set(keyTok.(string), raw)
	}
	if _, err := dec.Token(); err != nil {
		return nil, err
	}
	if _, err := dec.Token(); err != io.EOF {
		return nil, errors.New("unexpected data after the JSON object")
	}
	return obj, nil
}

func (o *orderedJSON) set(key string, raw json.RawMessage) {
	if _, exists := o.values[key]; !exists {
		o.keys = append(o.keys, key)
	}
	o.values[key] = raw
}

func (o *orderedJSON) setValue(key string, value any) {
	o.set(key, marshalJSONNoEscape(value))
}

func (o *orderedJSON) delete(key string) {
	if _, exists := o.values[key]; !exists {
		return
	}
	delete(o.values, key)
	for i, k := range o.keys {
		if k == key {
			o.keys = append(o.keys[:i], o.keys[i+1:]...)
			return
		}
	}
}

func (o *orderedJSON) str(key string) string {
	var s string
	_ = json.Unmarshal(o.values[key], &s)
	return s
}

func (o *orderedJSON) encode() json.RawMessage {
	var buf bytes.Buffer
	buf.WriteByte('{')
	for i, key := range o.keys {
		if i > 0 {
			buf.WriteByte(',')
		}
		buf.Write(marshalJSONNoEscape(key))
		buf.WriteByte(':')
		buf.Write(o.values[key])
	}
	buf.WriteByte('}')
	return buf.Bytes()
}

// marshalJSONNoEscape keeps "<", ">" and "&" readable in the file, as pi's own
// JSON.stringify does.
func marshalJSONNoEscape(value any) json.RawMessage {
	var buf bytes.Buffer
	enc := json.NewEncoder(&buf)
	enc.SetEscapeHTML(false)
	_ = enc.Encode(value)
	return bytes.TrimRight(buf.Bytes(), "\n")
}

type mcpConfigFile struct {
	path    string
	root    *orderedJSON
	servers *orderedJSON
}

func loadMcpConfigFile(path string) (*mcpConfigFile, error) {
	cfg := &mcpConfigFile{path: path, root: newOrderedJSON(), servers: newOrderedJSON()}
	data, err := os.ReadFile(path)
	if errors.Is(err, os.ErrNotExist) {
		return cfg, nil
	}
	if err != nil {
		return nil, err
	}
	data = bytes.TrimPrefix(data, []byte("\xef\xbb\xbf"))
	if cfg.root, err = parseOrderedJSON(data); err != nil {
		return nil, fmt.Errorf("%s is not valid JSON: %w", path, err)
	}
	if raw, ok := cfg.root.values["mcpServers"]; ok {
		if cfg.servers, err = parseOrderedJSON(raw); err != nil {
			return nil, fmt.Errorf("%s: mcpServers must be an object", path)
		}
	}
	return cfg, nil
}

// entry returns a server entry as an object. An entry that is not an object is
// invalid for pi too; it reads as empty so it can still be replaced or removed.
func (c *mcpConfigFile) entry(name string) *orderedJSON {
	if entry, err := parseOrderedJSON(c.servers.values[name]); err == nil {
		return entry
	}
	return newOrderedJSON()
}

func (c *mcpConfigFile) save() error {
	c.root.set("mcpServers", c.servers.encode())
	return c.root.writeFile(c.path)
}

// writeFile replaces the file at path atomically. It writes through a symlink
// (dotfile setups) instead of replacing it, and keeps the mode of an existing
// file. A new file is private because pi's config can hold credentials.
func (o *orderedJSON) writeFile(path string) error {
	var out bytes.Buffer
	if err := json.Indent(&out, o.encode(), "", "  "); err != nil {
		return err
	}
	out.WriteByte('\n')

	target := path
	mode := os.FileMode(0600)
	if resolved, err := filepath.EvalSymlinks(path); err == nil {
		target = resolved
		if info, err := os.Stat(target); err == nil {
			mode = info.Mode().Perm()
		}
	}
	if err := os.MkdirAll(filepath.Dir(target), 0755); err != nil {
		return err
	}
	tmp, err := os.CreateTemp(filepath.Dir(target), ".pi-web-*.json")
	if err != nil {
		return err
	}
	defer os.Remove(tmp.Name())
	if _, err := tmp.Write(out.Bytes()); err != nil {
		tmp.Close()
		return err
	}
	if err := tmp.Close(); err != nil {
		return err
	}
	if err := os.Chmod(tmp.Name(), mode); err != nil {
		return err
	}
	return fileinuse.Retry(func() error { return os.Rename(tmp.Name(), target) })
}

// mcpServerView is one server as the settings form shows it. Env and Headers
// are JSON objects in file order with literal values masked.
type mcpServerView struct {
	Name        string          `json:"name"`
	Transport   string          `json:"transport"` // "stdio", "http", or "" when the entry has neither command nor url
	Command     string          `json:"command"`
	Args        []string        `json:"args"`
	Env         json.RawMessage `json:"env"`
	Cwd         string          `json:"cwd"`
	URL         string          `json:"url"`
	Headers     json.RawMessage `json:"headers"`
	Description string          `json:"description"`
	Exposure    string          `json:"exposure"`
	Enabled     bool            `json:"enabled"`
	// KeptFields names entry keys the form does not edit (oauth, timeout, ...).
	KeptFields []string `json:"keptFields"`
}

// maskMcpSecret hides literal values. References such as "${TOKEN}" and
// "!command" values name where a secret comes from without containing it, and
// are what a user needs to see to edit the entry.
func maskMcpSecret(value string) string {
	if value == "" || strings.Contains(value, "${") || strings.HasPrefix(value, "!") {
		return value
	}
	return mcpSecretMask
}

func maskedMcpPairs(raw json.RawMessage) json.RawMessage {
	masked := newOrderedJSON()
	if pairs, err := parseOrderedJSON(raw); err == nil {
		for _, key := range pairs.keys {
			masked.setValue(key, maskMcpSecret(pairs.str(key)))
		}
	}
	return masked.encode()
}

func (c *mcpConfigFile) views() []mcpServerView {
	views := make([]mcpServerView, 0, len(c.servers.keys))
	for _, name := range c.servers.keys {
		entry := c.entry(name)
		view := mcpServerView{
			Name:        name,
			Command:     entry.str("command"),
			Args:        []string{},
			Env:         maskedMcpPairs(entry.values["env"]),
			Cwd:         entry.str("cwd"),
			URL:         entry.str("url"),
			Headers:     maskedMcpPairs(entry.values["headers"]),
			Description: entry.str("description"),
			Exposure:    entry.str("exposure"),
			Enabled:     string(entry.values["enabled"]) != "false",
			KeptFields:  []string{},
		}
		_ = json.Unmarshal(entry.values["args"], &view.Args)
		// pi connects an entry with both over HTTP.
		if view.URL != "" {
			view.Transport = "http"
		} else if view.Command != "" {
			view.Transport = "stdio"
		}
		for _, key := range entry.keys {
			if !mcpEditedFields[key] {
				view.KeptFields = append(view.KeptFields, key)
			}
		}
		views = append(views, view)
	}
	return views
}

type mcpServerInput struct {
	Name        string          `json:"name"`
	Transport   string          `json:"transport"`
	Command     string          `json:"command"`
	Args        []string        `json:"args"`
	Env         json.RawMessage `json:"env"`
	Cwd         string          `json:"cwd"`
	URL         string          `json:"url"`
	Headers     json.RawMessage `json:"headers"`
	Description string          `json:"description"`
	Exposure    string          `json:"exposure"`
	Enabled     *bool           `json:"enabled"`
}

// mergeMcpPairs validates submitted env or header pairs and restores the
// stored value of every pair that still carries the mask.
func mergeMcpPairs(label string, submitted, stored json.RawMessage) (*orderedJSON, error) {
	merged := newOrderedJSON()
	if len(submitted) == 0 || string(submitted) == "null" {
		return merged, nil
	}
	pairs, err := parseOrderedJSON(submitted)
	if err != nil {
		return nil, fmt.Errorf("%s must be an object of strings", label)
	}
	previous, err := parseOrderedJSON(stored)
	if err != nil {
		previous = newOrderedJSON()
	}
	for _, key := range pairs.keys {
		var value string
		if strings.TrimSpace(key) == "" || json.Unmarshal(pairs.values[key], &value) != nil {
			return nil, fmt.Errorf("%s must be an object of strings", label)
		}
		if value == mcpSecretMask {
			raw, ok := previous.values[key]
			if !ok {
				return nil, fmt.Errorf("%s %q needs a value", label, key)
			}
			merged.set(key, raw)
			continue
		}
		merged.setValue(key, value)
	}
	return merged, nil
}

func setOrDelete(entry *orderedJSON, key string, value any, keep bool) {
	if keep {
		entry.setValue(key, value)
	} else {
		entry.delete(key)
	}
}

// apply writes the form fields onto entry and leaves every other key alone.
// Switching transport drops the fields of the old one, including its
// HTTP-only authentication settings, which pi rejects on a stdio server.
func (in mcpServerInput) apply(entry *orderedJSON) error {
	if in.Exposure != "" && !mcpExposures[in.Exposure] {
		return errors.New("exposure must be one of codemode, deferred, direct, hidden")
	}
	entryType := entry.str("type")
	switch in.Transport {
	case "stdio":
		command := strings.TrimSpace(in.Command)
		if command == "" {
			return errors.New("command is required")
		}
		env, err := mergeMcpPairs("environment variable", in.Env, entry.values["env"])
		if err != nil {
			return err
		}
		if entryType != "" && entryType != "stdio" {
			entry.delete("type")
		}
		for _, key := range []string{"url", "headers", "oauth", "auth"} {
			entry.delete(key)
		}
		entry.setValue("command", command)
		setOrDelete(entry, "args", in.Args, len(in.Args) > 0)
		setOrDelete(entry, "env", env.encode(), len(env.keys) > 0)
		setOrDelete(entry, "cwd", strings.TrimSpace(in.Cwd), strings.TrimSpace(in.Cwd) != "")
	case "http":
		rawURL := strings.TrimSpace(in.URL)
		parsed, err := url.Parse(rawURL)
		if err != nil || (parsed.Scheme != "http" && parsed.Scheme != "https") || parsed.Host == "" {
			return errors.New("url must be an http or https URL")
		}
		headers, err := mergeMcpPairs("header", in.Headers, entry.values["headers"])
		if err != nil {
			return err
		}
		if entryType != "" && entryType != "http" && entryType != "streamable-http" {
			entry.delete("type")
		}
		for _, key := range []string{"command", "args", "env", "cwd"} {
			entry.delete(key)
		}
		entry.setValue("url", rawURL)
		setOrDelete(entry, "headers", headers.encode(), len(headers.keys) > 0)
	default:
		return errors.New("transport must be stdio or http")
	}
	description := strings.TrimSpace(in.Description)
	setOrDelete(entry, "description", description, description != "")
	setOrDelete(entry, "exposure", in.Exposure, in.Exposure != "")
	if in.Enabled != nil {
		setOrDelete(entry, "enabled", false, !*in.Enabled)
	}
	return nil
}

// mcpNamespace mirrors pi: server names that differ only in "-" and "_" share
// a tool namespace, so pi rejects the second one.
func mcpNamespace(name string) string {
	return strings.ReplaceAll(name, "-", "_")
}

func (s *Server) mcpConfigPath() string {
	return filepath.Join(s.agentDir, "mcp.json")
}

func (s *Server) handleGetMcpServers(w http.ResponseWriter, r *http.Request) {
	path := s.mcpConfigPath()
	cfg, err := loadMcpConfigFile(path)
	if err != nil {
		// Still a 200: the page shows the path and why the file cannot be edited.
		writeJSON(w, 0, map[string]any{"servers": []mcpServerView{}, "path": path, "configError": err.Error()})
		return
	}
	writeJSON(w, 0, map[string]any{"servers": cfg.views(), "path": path})
}

func (s *Server) handleUpdateMcpServers(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Action string         `json:"action"`
		Name   string         `json:"name"`
		Create bool           `json:"create"`
		Server mcpServerInput `json:"server"`
	}
	if !decodeJSONBody(w, r, &body) {
		return
	}

	s.mcpConfigMu.Lock()
	defer s.mcpConfigMu.Unlock()

	// A file that does not parse is never rewritten: that would discard
	// whatever the user has in it.
	cfg, err := loadMcpConfigFile(s.mcpConfigPath())
	if err != nil {
		writeJSONError(w, http.StatusConflict, err.Error())
		return
	}

	switch body.Action {
	case "save":
		name := body.Server.Name
		if !mcpServerNamePattern.MatchString(name) {
			writeJSONError(w, http.StatusBadRequest, "name may contain only letters, digits, _ and -")
			return
		}
		_, exists := cfg.servers.values[name]
		if body.Create {
			for _, other := range cfg.servers.keys {
				if mcpNamespace(other) == mcpNamespace(name) {
					writeJSONError(w, http.StatusConflict, fmt.Sprintf("a server named %q already exists", other))
					return
				}
			}
		} else if !exists {
			writeJSONError(w, http.StatusNotFound, fmt.Sprintf("no server named %q", name))
			return
		}
		entry := cfg.entry(name)
		if err := body.Server.apply(entry); err != nil {
			writeJSONError(w, http.StatusBadRequest, err.Error())
			return
		}
		cfg.servers.set(name, entry.encode())
	case "remove", "set-enabled":
		if _, exists := cfg.servers.values[body.Name]; !exists {
			writeJSONError(w, http.StatusNotFound, fmt.Sprintf("no server named %q", body.Name))
			return
		}
		if body.Action == "remove" {
			cfg.servers.delete(body.Name)
			break
		}
		if body.Server.Enabled == nil {
			writeJSONError(w, http.StatusBadRequest, "server.enabled is required")
			return
		}
		entry := cfg.entry(body.Name)
		setOrDelete(entry, "enabled", false, !*body.Server.Enabled)
		cfg.servers.set(body.Name, entry.encode())
	default:
		writeJSONError(w, http.StatusBadRequest, "action must be save, remove or set-enabled")
		return
	}

	if err := cfg.save(); err != nil {
		writeJSONError(w, http.StatusInternalServerError, "failed to write "+cfg.path+": "+err.Error())
		return
	}
	writeJSON(w, 0, map[string]any{"servers": cfg.views(), "path": cfg.path})
}
