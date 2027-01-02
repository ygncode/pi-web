package remote

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"strings"
)

// When a computer is removed from the account, the website asks the others for a new key:
// the removed one could have read theirs. This computer makes it, and only its hash leaves
// it. The old one counts until the website has taken the new one.

// keyHash is what the website keeps of a key.
func keyHash(key, machineID string) string {
	sum := sha256.Sum256([]byte(strings.TrimPrefix(key, "prc_"+machineID+"_")))
	return base64.RawURLEncoding.EncodeToString(sum[:])
}

// renewKey answers the website's renew-key. Asked again for the same renewal, also on a
// later line, it is the same key: the website may have taken it, or still take it. It is in
// the file before it is sent.
func (l *line) renewKey(due int64) {
	next := ""
	if err := l.changeKeys(func(config *Config) bool {
		if config.NextKey != "" && config.NextKeyDue == due {
			next = config.NextKey
			return false
		}
		next = "prc_" + config.MachineID + "_" + rand.Text() + rand.Text()
		config.NextKey, config.NextKeyDue = next, due
		return true
	}); err != nil {
		l.logf("the key could not be renewed: %v", err)
		return
	}
	l.nextKey = next
	l.queue(frame{T: "new-key", Hash: keyHash(next, l.machineID), Due: due})
}

// keyRenewed: the website takes only the new key from now on.
func (l *line) keyRenewed(hash string) {
	if l.nextKey == "" || keyHash(l.nextKey, l.machineID) != hash {
		return
	}
	if err := l.useKey(l.nextKey); err != nil {
		l.logf("saving the new key: %v", err) // the next connection tries it
		return
	}
	l.nextKey = ""
}

func (l *line) useKey(key string) error {
	return l.changeKeys(func(config *Config) bool {
		if config.NextKey != key {
			return false
		}
		config.Key, config.NextKey, config.NextKeyDue = key, "", 0
		return true
	})
}

// changeKeys changes remote.json while it is still of this line's connection.
func (l *line) changeKeys(change func(*Config) bool) error {
	if !l.enrolled() {
		return errConfigChanged
	}
	config, err := LoadConfig(l.configPath)
	if err != nil {
		return err
	}
	config.FirstEnrollment = config.Enrollment()
	if !change(&config) {
		return nil
	}
	return saveConfigIf(l.configPath, config, l.enrolled)
}
