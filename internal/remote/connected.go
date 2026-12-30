package remote

import (
	"errors"
	"net/url"
	"os"
	"path/filepath"
)

// Connected is the website that remote.json names, for the page of this pi-web.
// It holds neither the key nor the machine's id there.
type Connected struct {
	Host       string `json:"host"`
	Disconnect string `json:"disconnect"` // The command that ends it.
	Error      string `json:"error,omitempty"`
}

// ConnectedWebsite is nil without a remote.json. It does not say whether the line
// is up at this moment.
func ConnectedWebsite(configPath string) *Connected {
	config, err := LoadConfig(configPath)
	if errors.Is(err, os.ErrNotExist) {
		return nil
	}
	connected := &Connected{Disconnect: ownCommand(filepath.Dir(filepath.Dir(configPath)), "disconnect")}
	if err != nil {
		connected.Error = err.Error()
	} else if address, err := url.Parse(config.URL); err == nil {
		connected.Host = address.Host
	}
	return connected
}
