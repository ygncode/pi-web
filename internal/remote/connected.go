package remote

import (
	"errors"
	"net/url"
	"os"
	"path/filepath"
)

// Connected is what the page of this pi-web shows about remote.json: neither the
// key, nor the machine's id there, nor why a file cannot be used. It does not say
// whether the line is up.
type Connected struct {
	Host       string `json:"host"` // Empty for a file that cannot be used.
	Status     string `json:"status"`
	Disconnect string `json:"disconnect"`
}

// ConnectedWebsite is nil without a remote.json. Status and Disconnect are the
// commands to run on this computer.
func ConnectedWebsite(configPath string) *Connected {
	config, err := LoadConfig(configPath)
	if errors.Is(err, os.ErrNotExist) {
		return nil
	}
	agentDir := filepath.Dir(filepath.Dir(configPath))
	connected := &Connected{
		Status:     ownCommand(agentDir, "status"),
		Disconnect: ownCommand(agentDir, "disconnect"),
	}
	if err != nil {
		return connected
	}
	if address, err := url.Parse(config.URL); err == nil {
		connected.Host = address.Host
	}
	return connected
}
