package app

import (
	"context"
	"os"
	"os/exec"
	"regexp"
	"runtime"
	"strconv"
	"strings"
	"time"
)

const serviceQueryTimeout = 3 * time.Second

var launchdPID = regexp.MustCompile(`"PID" = (\d+);`)

// runsAsService reports whether the service that runRestart restarts is what
// runs this process. If not, a restart ends pi-web and nothing starts it again.
// It fails when the service manager does not answer in time.
func runsAsService() (bool, error) {
	ctx, cancel := context.WithTimeout(context.Background(), serviceQueryTimeout)
	defer cancel()
	var isService bool
	switch runtime.GOOS {
	case "linux":
		out, err := exec.CommandContext(ctx, "systemctl", "--user", "show", "pi-web.service", "--property=MainPID", "--value").Output()
		isService = err == nil && strings.TrimSpace(string(out)) == strconv.Itoa(os.Getpid())
	case "darwin":
		out, err := exec.CommandContext(ctx, "launchctl", "list", "com.pi-web").Output()
		isService = err == nil && launchdListHasPID(string(out), os.Getpid())
	case "windows":
		// The restart helper starts the program itself.
		isService = true
	}
	if !isService && ctx.Err() != nil {
		return false, ctx.Err()
	}
	return isService, nil
}

func launchdListHasPID(list string, pid int) bool {
	match := launchdPID.FindStringSubmatch(list)
	return match != nil && match[1] == strconv.Itoa(pid)
}
