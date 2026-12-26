package app

import (
	"errors"
	"fmt"
	"strings"
)

func checkHeadless(token string, openBrowser bool) error {
	if openBrowser {
		return errors.New("-o cannot be used with --headless or " + headlessEnvVar + "=1: a headless pi-web has no page to open")
	}
	if strings.TrimSpace(token) == "" {
		return fmt.Errorf("refusing to start headless without %s set: the pi-web that uses this machine signs in with that token.\n"+
			"  set %s=$(openssl rand -hex 16)", tokenEnvVar, tokenEnvVar)
	}
	return nil
}

func headlessNotice(tailscaleURL string) string {
	address := tailscaleURL
	if address == "" {
		address = "this machine's Tailscale HTTPS address"
	}
	return fmt.Sprintf("Headless: no web pages here. To use this machine, open Settings -> Machines on another pi-web\n"+
		"  and add %s with this machine's %s.", address, tokenEnvVar)
}
