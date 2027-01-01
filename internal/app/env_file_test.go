package app

import (
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"slices"
	"strings"
	"testing"

	"pi-web/internal/remote"
)

// The expected values are what systemd 255 passes on for the same lines.
func TestParseEnvFileReadsLikeSystemd(t *testing.T) {
	for _, tc := range []struct {
		name, content string
		want          []string
	}{
		{"plain", "A=b\n", []string{"A=b"}},
		{"no newline at the end", "A=b", []string{"A=b"}},
		{"equals signs in the value", "A=a=b==\n", []string{"A=a=b=="}},
		{"spaces around name and value", "  A = b c  \n", []string{"A=b c"}},
		{"comments and blank lines", "# A=1\n; B=1\n\n  # C=1\nD=1\n", []string{"D=1"}},
		{"backslash at the end of a comment", "# note \\\nA=1\n", []string{"A=1"}},
		{"empty", "A=\nB=\"\"\nC=''\n", []string{"A=", "B=", "C="}},
		{"single quotes", `A='a \ $b "q" '`, []string{`A=a \ $b "q" `}},
		{"double quotes", `A="a \"q\" \$x \n \\ ` + "\\`" + `"`, []string{`A=a "q" $x \n \ ` + "`"}},
		{"quotes inside a value", `A=a"b"`, []string{`A=a"b"`}},
		{"joined quotes", `A="a" "b"c`, []string{"A=abc"}},
		{"hash after a value", "A=abc # note\nB=\"abc\" # note\n", []string{"A=abc # note", "B=abc# note"}},
		{"backslashes", `A=a\ b\\c\$`, []string{`A=a b\c$`}},
		{"escaped space at the end", "A=a\\  \n", []string{"A=a "}},
		{"backslash at the end of the file", `A=a \`, []string{"A=a "}},
		{"continued line", "A=one\\\ntwo\nB=1\n", []string{"A=onetwo", "B=1"}},
		{"space before a continued line", "A=a \\\n\nB=1\n", []string{"A=a ", "B=1"}},
		{"quoted line break", "A=\"one\ntwo\"\nB=1\n", []string{"A=one\ntwo", "B=1"}},
		{"unclosed quote", `A="one `, []string{"A=one "}},
		{"nothing is expanded", "A=$HOME/x\nB=~/x\n", []string{"A=$HOME/x", "B=~/x"}},
		{"Windows line ends", "A=1\r\nB=2\r\n", []string{"A=1", "B=2"}},
		{"not ASCII", "A=ünï\n", []string{"A=ünï"}},
		{"line starting with an equals sign", "=\"x\nA=1\n", []string{"A=1"}},
		{"line without equals sign", "nonsense\nA=1\n", []string{"A=1"}},
	} {
		t.Run(tc.name, func(t *testing.T) {
			assignments, _ := parseEnvFile(tc.content)
			var got []string
			for _, assignment := range assignments {
				got = append(got, assignment.name+"="+assignment.value)
			}
			if !slices.Equal(got, tc.want) {
				t.Errorf("got %q, want %q", got, tc.want)
			}
		})
	}
}

func writeEnvFile(t *testing.T, content string) (home string) {
	t.Helper()
	home = t.TempDir()
	dir := filepath.Join(home, ".config", "pi-web")
	if err := os.MkdirAll(dir, 0o700); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(dir, "env"), []byte(content), 0o600); err != nil {
		t.Fatal(err)
	}
	return home
}

func TestLoadEnvFileReachesChildProcesses(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("uses sh")
	}
	t.Setenv("PI_WEB_TEST_NEW", "")
	t.Setenv("PI_WEB_TEST_STALE", "from-plist")
	t.Setenv("PI_WEB_TEST_CLEARED", "from-plist")
	t.Setenv("PI_WEB_TEST_KEPT", "from-plist")
	t.Setenv("PI_WEB_TEST_TWICE", "")
	home := writeEnvFile(t, "PI_WEB_TEST_NEW='made up'\nPI_WEB_TEST_STALE=from-file\nPI_WEB_TEST_CLEARED=\n"+
		"PI_WEB_TEST_TWICE=1\nPI_WEB_TEST_TWICE=2\n")
	var log strings.Builder

	loadEnvFile(home, &log)

	out, err := exec.Command("sh", "-c",
		`echo "$PI_WEB_TEST_NEW,$PI_WEB_TEST_STALE,$PI_WEB_TEST_CLEARED,$PI_WEB_TEST_KEPT,$PI_WEB_TEST_TWICE"`).Output()
	if err != nil {
		t.Fatal(err)
	}
	if got, want := strings.TrimSpace(string(out)), "made up,from-file,,from-plist,2"; got != want {
		t.Errorf("child process got %q, want %q", got, want)
	}
	if log.Len() > 0 {
		t.Errorf("unexpected log: %s", log.String())
	}
}

func TestLoadEnvFileReportsBadLinesWithoutTheirContent(t *testing.T) {
	t.Setenv("PI_WEB_TEST_GOOD", "")
	home := writeEnvFile(t, "export HIDDEN_NAME=hidden\n\nhidden\n1BAD=hidden\nNUL=hid\x00den\nPI_WEB_TEST_GOOD=yes\n")
	var log strings.Builder

	loadEnvFile(home, &log)

	if got := os.Getenv("PI_WEB_TEST_GOOD"); got != "yes" {
		t.Errorf("good line after bad ones: got %q", got)
	}
	for _, line := range []string{"line 1 ", "line 3 ", "line 4 ", "line 5 "} {
		if !strings.Contains(log.String(), line) {
			t.Errorf("log does not name %q: %s", line, log.String())
		}
	}
	if strings.Contains(strings.ToLower(log.String()), "hid") {
		t.Errorf("log shows content of the file: %s", log.String())
	}
}

func TestLoadEnvFileWithoutFile(t *testing.T) {
	var log strings.Builder
	loadEnvFile(t.TempDir(), &log)
	if log.Len() > 0 {
		t.Errorf("a missing file is normal, got: %s", log.String())
	}
}

func TestStartedByLaunchd(t *testing.T) {
	for _, tc := range []struct {
		name, goos string
		parentPID  int
		want       bool
	}{
		{"macOS service", "darwin", 1, true},
		{"macOS by hand", "darwin", 500, false},
		{"Linux", "linux", 1, false},
		{"Windows", "windows", 1, false},
	} {
		t.Run(tc.name, func(t *testing.T) {
			if got := startedByLaunchd(tc.goos, tc.parentPID); got != tc.want {
				t.Errorf("got %v, want %v", got, tc.want)
			}
		})
	}
}

// Restarting must not copy the token anywhere: pi-web reads the file itself.
// Copies made by older versions go, because they would outlive the file's line.
func TestDarwinRestartScript(t *testing.T) {
	if runtime.GOOS == "windows" {
		t.Skip("uses sh")
	}
	extension, err := os.ReadFile(repoPath(".pi/extensions/pi-web.ts"))
	if err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(string(extension), darwinRestartScript) {
		t.Error("/pi-web restart and the web page's restart differ")
	}

	for _, tc := range []struct {
		name, content string
		removesToken  bool
	}{
		{"token in the file", "PI_WEB_TOKEN=made-up-token\n", true},
		{"no token in the file", "OTHER=1\n", false},
		{"empty token in the file", "PI_WEB_TOKEN=\n", false},
	} {
		t.Run(tc.name, func(t *testing.T) {
			home := writeEnvFile(t, tc.content)
			agents := filepath.Join(home, "Library", "LaunchAgents")
			bin := filepath.Join(home, "bin")
			calls := filepath.Join(home, "calls")
			for _, dir := range []string{agents, bin} {
				if err := os.MkdirAll(dir, 0o755); err != nil {
					t.Fatal(err)
				}
			}
			if err := os.WriteFile(filepath.Join(agents, "com.pi-web.plist"), nil, 0o600); err != nil {
				t.Fatal(err)
			}
			for _, tool := range []string{"launchctl", "PlistBuddy"} {
				stub := "#!/bin/sh\necho \"" + tool + " $*\" >> \"$CALLS\"\n"
				if err := os.WriteFile(filepath.Join(bin, tool), []byte(stub), 0o755); err != nil {
					t.Fatal(err)
				}
			}
			script := strings.ReplaceAll(darwinRestartScript, "/usr/libexec/PlistBuddy", "PlistBuddy")
			cmd := exec.Command("sh", "-c", "label=com.pi-web\n"+script)
			cmd.Env = []string{"HOME=" + home, "CALLS=" + calls, "PATH=" + bin + ":/usr/bin:/bin"}
			if out, err := cmd.CombinedOutput(); err != nil {
				t.Fatalf("%v: %s", err, out)
			}
			data, err := os.ReadFile(calls)
			if err != nil {
				t.Fatal(err)
			}
			got := string(data)
			if strings.Contains(got, "made-up-token") {
				t.Errorf("the token was passed on: %s", got)
			}
			for _, want := range []string{"Delete :EnvironmentVariables:PI_WEB_HEADLESS", "launchctl bootout", "launchctl bootstrap", "launchctl kickstart -k"} {
				if !strings.Contains(got, want) {
					t.Errorf("no %q in: %s", want, got)
				}
			}
			for _, call := range []string{"Delete :EnvironmentVariables:PI_WEB_TOKEN", "launchctl unsetenv PI_WEB_TOKEN"} {
				if strings.Contains(got, call) != tc.removesToken {
					t.Errorf("%q called: %v, want %v", call, !tc.removesToken, tc.removesToken)
				}
			}
		})
	}
}

func TestRemoteAgentDirs(t *testing.T) {
	home := t.TempDir()
	t.Setenv("HOME", home)
	t.Setenv("USERPROFILE", home)
	usual := filepath.Join(home, ".pi", "agent")
	file := filepath.Join(home, ".config", "pi-web", "env")
	if err := os.MkdirAll(filepath.Dir(file), 0o700); err != nil {
		t.Fatal(err)
	}
	for _, tc := range []struct{ shell, goos, content, service string }{
		{"", "linux", "", ""},
		{"/shell", "linux", "PI_WEB_TOKEN=t\n", ""},
		{"", "linux", "PI_CODING_AGENT_DIR=/old\nPI_CODING_AGENT_DIR=\"/with space\"\n", "/with space"},
		{"/shell", "darwin", "PI_CODING_AGENT_DIR=/env\n", "/env"},
		{"", "windows", "PI_CODING_AGENT_DIR=C:\\Users\\new\r\n", `C:\Users\new`},
	} {
		if err := os.WriteFile(file, []byte(tc.content), 0o600); err != nil {
			t.Fatal(err)
		}
		t.Setenv("PI_CODING_AGENT_DIR", tc.shell)
		if got, want := remoteAgentDirs(tc.goos), (remote.AgentDirs{Shell: tc.shell, Service: tc.service, Default: usual}); got != want {
			t.Errorf("%+v: got %+v", tc, got)
		}
	}
}

func TestAddProgramFolders(t *testing.T) {
	home, appData := t.TempDir(), t.TempDir()
	t.Setenv("HOME", home)
	t.Setenv("USERPROFILE", home)
	t.Setenv("APPDATA", appData)
	local := filepath.Join(home, ".local", "bin")
	added := []string{local}
	if runtime.GOOS == "windows" {
		added = append(added, filepath.Join(appData, "npm"))
	}
	for name, tc := range map[string]struct{ before, want []string }{
		"missing: added last":       {[]string{"first", "second"}, append([]string{"first", "second"}, added...)},
		"there: stays in its place": {append(slices.Clone(added), "last"), append(slices.Clone(added), "last")},
		"with a separator at the end": {
			append([]string{local + string(filepath.Separator)}, added[1:]...),
			append([]string{local + string(filepath.Separator)}, added[1:]...),
		},
	} {
		t.Run(name, func(t *testing.T) {
			t.Setenv("PATH", strings.Join(tc.before, string(os.PathListSeparator)))
			addProgramFolders()
			if got := filepath.SplitList(os.Getenv("PATH")); !slices.Equal(got, tc.want) {
				t.Errorf("PATH = %q, want %q", got, tc.want)
			}
		})
	}
}
