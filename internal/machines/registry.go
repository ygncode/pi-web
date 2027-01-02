package machines

import (
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"regexp"
	"slices"
	"strings"
	"sync"
	"unicode"
	"unicode/utf8"

	"pi-web/internal/fileinuse"
)

const maxNameLength = 64

var (
	ErrUnknownMachine = errors.New("machine not found")
	ErrDuplicateURL   = errors.New("this machine is already in the list")
)

// InputError is a problem with what the user entered. Its text never repeats
// the input, which could hold a token.
type InputError string

func (e InputError) Error() string { return string(e) }

// Registry is the hub's list of machines, stored as a JSON array in one file.
type Registry struct {
	path string
	mu   sync.RWMutex
}

func NewRegistry(path string) *Registry {
	return &Registry{path: path}
}

func (r *Registry) List() ([]Machine, error) {
	r.mu.RLock()
	defer r.mu.RUnlock()
	return r.read()
}

func (r *Registry) Lookup(id string) (Machine, bool) {
	list, err := r.List()
	if err != nil {
		return Machine{}, false
	}
	for _, m := range list {
		if m.ID == id {
			return m, true
		}
	}
	return Machine{}, false
}

// Save adds input when it has no ID, and otherwise updates that machine,
// keeping every field input leaves empty. A new URL needs the token again, so a
// saved token never reaches another address. It returns the stored machine.
func (r *Registry) Save(input Machine) (Machine, error) {
	input.Name = strings.TrimSpace(input.Name)
	input.Token = strings.TrimSpace(input.Token)
	if utf8.RuneCountInString(input.Name) > maxNameLength {
		return Machine{}, InputError(fmt.Sprintf("name must be at most %d characters", maxNameLength))
	}
	if strings.ContainsFunc(input.Name, unicode.IsControl) {
		return Machine{}, InputError("name must not contain control characters")
	}
	if strings.ContainsFunc(input.Token, unicode.IsControl) {
		return Machine{}, InputError("token must be a single line")
	}
	if input.URL != "" || input.ID == "" {
		normalized, err := NormalizeURL(input.URL)
		if err != nil {
			return Machine{}, err
		}
		input.URL = normalized
	}

	r.mu.Lock()
	defer r.mu.Unlock()
	list, err := r.read()
	if err != nil {
		return Machine{}, err
	}
	for _, m := range list {
		if m.URL == input.URL && m.ID != input.ID {
			return Machine{}, ErrDuplicateURL
		}
	}

	if input.ID == "" {
		if input.Token == "" {
			return Machine{}, InputError("token is required")
		}
		if input.Name == "" {
			input.Name = defaultName(input.URL)
		}
		input.ID = newID(input, list)
		return input, r.write(append(list, input))
	}

	i := slices.IndexFunc(list, func(m Machine) bool { return m.ID == input.ID })
	if i < 0 {
		return Machine{}, ErrUnknownMachine
	}
	if input.URL != "" && input.URL != list[i].URL && input.Token == "" {
		return Machine{}, InputError("enter the token again to change the url")
	}
	if input.Name != "" {
		list[i].Name = input.Name
	}
	if input.URL != "" {
		list[i].URL = input.URL
	}
	if input.Token != "" {
		list[i].Token = input.Token
	}
	return list[i], r.write(list)
}

func (r *Registry) Remove(id string) error {
	r.mu.Lock()
	defer r.mu.Unlock()
	list, err := r.read()
	if err != nil {
		return err
	}
	i := slices.IndexFunc(list, func(m Machine) bool { return m.ID == id })
	if i < 0 {
		return ErrUnknownMachine
	}
	return r.write(slices.Delete(list, i, i+1))
}

func (r *Registry) read() ([]Machine, error) {
	data, err := os.ReadFile(r.path)
	if errors.Is(err, fs.ErrNotExist) {
		return []Machine{}, nil
	}
	if err != nil {
		return nil, err
	}
	list := []Machine{}
	if json.Unmarshal(data, &list) != nil {
		// The decoder's error can quote the file, which holds tokens.
		return nil, fmt.Errorf("%s is not a valid machine list", r.path)
	}
	return list, nil
}

func (r *Registry) write(list []Machine) error {
	data, err := json.MarshalIndent(list, "", "  ")
	if err != nil {
		return err
	}
	if err := os.MkdirAll(filepath.Dir(r.path), 0o755); err != nil {
		return err
	}
	// CreateTemp makes the file 0600, and the rename keeps that mode.
	tmp, err := os.CreateTemp(filepath.Dir(r.path), ".machines-*.tmp")
	if err != nil {
		return err
	}
	defer os.Remove(tmp.Name())
	if _, err := tmp.Write(append(data, '\n')); err != nil {
		tmp.Close()
		return err
	}
	if err := tmp.Sync(); err != nil {
		tmp.Close()
		return err
	}
	if err := tmp.Close(); err != nil {
		return err
	}
	return fileinuse.Retry(func() error { return os.Rename(tmp.Name(), r.path) })
}

var notIDCharacters = regexp.MustCompile(`[^a-z0-9]+`)

// newID derives an unused id from the name, or from the URL when the name has
// no usable characters (for example, a Japanese name).
func newID(m Machine, existing []Machine) string {
	base := ""
	for _, source := range []string{m.Name, defaultName(m.URL)} {
		base = notIDCharacters.ReplaceAllString(strings.ToLower(source), "-")
		// Leave room for the numeric suffix within ValidID's length limit.
		base = strings.Trim(base[:min(len(base), 56)], "-")
		if base != "" {
			break
		}
	}
	id := base
	for n := 2; slices.ContainsFunc(existing, func(m Machine) bool { return m.ID == id }); n++ {
		id = fmt.Sprintf("%s-%d", base, n)
	}
	return id
}
