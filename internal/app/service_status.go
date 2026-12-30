package app

import (
	"context"
	"errors"
	"os"
	"os/exec"
	"regexp"
	"runtime"
	"strconv"
	"strings"
	"time"
)

const serviceQueryTimeout = 3 * time.Second

// serviceNames are the services that may run pi-web. The first is from its own
// installer, the second from the setup command of the piremotecontrol website.
var serviceNames = map[string][]string{
	"linux":  {"pi-web.service", "pi-remote-control.service"},
	"darwin": {"com.pi-web", "com.piremotecontrol.pi-web"},
}

var launchdPID = regexp.MustCompile(`"PID" = (\d+);`)

// runsAsService reports whether a service of pi-web runs this process, which
// runRestart restarts. If not, a restart ends pi-web and nothing starts it again.
// It fails when the service manager does not answer in time.
func runsAsService() (bool, error) {
	if runtime.GOOS == "windows" {
		// The restart helper starts the program itself.
		return true, nil
	}
	service, err := serviceOf(runtime.GOOS, os.Getpid())
	return service != "", err
}

// serviceOf returns the service of pi-web whose main process is pid, or "".
func serviceOf(goos string, pid int) (string, error) {
	ctx, cancel := context.WithTimeout(context.Background(), serviceQueryTimeout)
	defer cancel()
	for _, service := range serviceNames[goos] {
		if servicePID(ctx, goos, service) == pid {
			return service, nil
		}
	}
	return "", ctx.Err()
}

// servicePID returns the main process of a service, or 0.
func servicePID(ctx context.Context, goos, service string) int {
	pid, _ := queryServicePID(ctx, goos, service)
	return pid
}

// queryServicePID fails when it cannot be told.
func queryServicePID(ctx context.Context, goos, service string) (int, error) {
	if goos == "darwin" {
		out, err := exec.CommandContext(ctx, "launchctl", "list", service).Output()
		var exit *exec.ExitError
		if ctx.Err() == nil && errors.As(err, &exit) {
			return 0, nil // launchd does not know the service
		}
		return launchdListPID(string(out)), err
	}
	out, err := exec.CommandContext(ctx, "systemctl", "--user", "show", service, "--property=MainPID", "--value").Output()
	if err != nil {
		return 0, err
	}
	return strconv.Atoi(strings.TrimSpace(string(out)))
}

func launchdListPID(list string) int {
	match := launchdPID.FindStringSubmatch(list)
	if match == nil {
		return 0
	}
	pid, _ := strconv.Atoi(match[1])
	return pid
}
