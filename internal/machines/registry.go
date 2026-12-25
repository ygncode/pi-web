package machines

import (
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"os"
)

// Registry is the hub's list of machines, stored as a JSON array in one file.
type Registry struct {
	path string
}

func NewRegistry(path string) *Registry {
	return &Registry{path: path}
}

func (r *Registry) List() ([]Machine, error) {
	data, err := os.ReadFile(r.path)
	if errors.Is(err, fs.ErrNotExist) {
		return []Machine{}, nil
	}
	if err != nil {
		return nil, err
	}
	list := []Machine{}
	if err := json.Unmarshal(data, &list); err != nil {
		return nil, fmt.Errorf("parse %s: %w", r.path, err)
	}
	return list, nil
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
