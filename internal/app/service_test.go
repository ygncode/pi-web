//go:build !windows

package app

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

const testPID = 4321

// fakeServices puts a systemctl and a launchctl on PATH that know the main
// processes of the given services.
func fakeServices(t *testing.T, pids map[string]int) {
	t.Helper()
	dir := t.TempDir()
	var systemd, launchd strings.Builder
	for name, pid := range pids {
		fmt.Fprintf(&systemd, "  *' %s '*) echo %d; exit ;;\n", name, pid)
		fmt.Fprintf(&launchd, "  %s) printf '{\\n\\t\"PID\" = %d;\\n};\\n'; exit ;;\n", name, pid)
	}
	for tool, script := range map[string]string{
		"systemctl": "#!/bin/sh\ncase \" $* \" in\n" + systemd.String() + "esac\necho 0\n",
		"launchctl": "#!/bin/sh\ncase \"$2\" in\n" + launchd.String() + "esac\nexit 113\n",
	} {
		if err := os.WriteFile(filepath.Join(dir, tool), []byte(script), 0o755); err != nil {
			t.Fatal(err)
		}
	}
	t.Setenv("PATH", dir+":"+os.Getenv("PATH"))
}

func TestTheServiceThatRunsThisProcessIsFound(t *testing.T) {
	for name, tc := range map[string]struct {
		goos string
		pids map[string]int
		want string
	}{
		"Linux":                        {"linux", map[string]int{"pi-web.service": testPID}, "pi-web.service"},
		"Linux, set up by the website": {"linux", map[string]int{"pi-remote-control.service": testPID}, "pi-remote-control.service"},
		"Linux, both, the website's":   {"linux", map[string]int{"pi-web.service": 99, "pi-remote-control.service": testPID}, "pi-remote-control.service"},
		"Linux, both, its own":         {"linux", map[string]int{"pi-web.service": testPID, "pi-remote-control.service": 99}, "pi-web.service"},
		"Linux, another pi-web's":      {"linux", map[string]int{"pi-web.service": 99, "pi-remote-control.service": 98}, ""},
		"Linux, started by hand":       {"linux", nil, ""},
		"macOS":                        {"darwin", map[string]int{"com.pi-web": testPID}, "com.pi-web"},
		"macOS, set up by the website": {"darwin", map[string]int{"com.piremotecontrol.pi-web": testPID}, "com.piremotecontrol.pi-web"},
		"macOS, both, the website's":   {"darwin", map[string]int{"com.pi-web": 99, "com.piremotecontrol.pi-web": testPID}, "com.piremotecontrol.pi-web"},
		"macOS, another pi-web's":      {"darwin", map[string]int{"com.pi-web": 99, "com.piremotecontrol.pi-web": 98}, ""},
	} {
		t.Run(name, func(t *testing.T) {
			fakeServices(t, tc.pids)
			if got, err := serviceOf(tc.goos, testPID); err != nil || got != tc.want {
				t.Fatalf("service %q, %v; want %q", got, err, tc.want)
			}
		})
	}
}

func TestTheRestartIsForTheServiceThatRunsThisProcess(t *testing.T) {
	for _, tc := range []struct {
		goos string
		pids map[string]int
		want string
	}{
		{"linux", map[string]int{"pi-web.service": testPID}, "--user restart pi-web.service"},
		{"linux", map[string]int{"pi-remote-control.service": testPID}, "--user restart pi-remote-control.service"},
		{"darwin", map[string]int{"com.pi-web": testPID}, "label=com.pi-web\n"},
		{"darwin", map[string]int{"com.piremotecontrol.pi-web": testPID}, "label=com.piremotecontrol.pi-web\n"},
		// As before there was another name.
		{"linux", nil, "--user restart pi-web.service"},
		{"darwin", nil, "label=com.pi-web\n"},
	} {
		fakeServices(t, tc.pids)
		cmd, err := restartCommand(tc.goos, testPID)
		if err != nil || !strings.Contains(strings.Join(cmd.Args, " "), tc.want) {
			t.Errorf("%s, %v: %v, %v", tc.goos, tc.pids, cmd, err)
		}
	}
	for goos, service := range map[string]string{"linux": "pi-web.service", "darwin": "com.pi-web"} {
		fakeServices(t, map[string]int{service: 99})
		if cmd, err := restartCommand(goos, testPID); err == nil {
			t.Errorf("%s: would restart another pi-web: %v", goos, cmd)
		}
	}
}
