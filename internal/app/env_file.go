package app

import (
	"errors"
	"fmt"
	"io"
	"io/fs"
	"os"
	"path/filepath"
	"regexp"
	"runtime"
	"slices"
	"strings"

	"pi-web/internal/agentdir"
	"pi-web/internal/remote"
)

var envName = regexp.MustCompile(`^[A-Za-z_][A-Za-z0-9_]*$`)

type envAssignment struct {
	line        int
	name, value string
}

// startedByLaunchd reports whether this process is a macOS service rather than
// started by hand: launchd is pid 1 and the parent of the services it starts.
func startedByLaunchd(goos string, parentPID int) bool {
	return goos == "darwin" && parentPID == 1
}

// loadEnvFile gives this process, and so the pi processes it starts, every
// variable in ~/.config/pi-web/env. launchd has no EnvironmentFile= as systemd
// has. As there, the file wins over variables that are already set: those can
// be older copies in the launchd plist.
//
// The file holds secrets, so problems are reported by line number only.
func loadEnvFile(home string, log io.Writer) {
	path := filepath.Join(home, ".config", "pi-web", "env")
	content, err := os.ReadFile(path)
	if err != nil {
		if !errors.Is(err, fs.ErrNotExist) {
			fmt.Fprintf(log, "environment file not loaded: %v\n", err)
		}
		return
	}
	assignments, badLines := parseEnvFile(string(content))
	for _, assignment := range assignments {
		if !envName.MatchString(assignment.name) || os.Setenv(assignment.name, assignment.value) != nil {
			badLines = append(badLines, assignment.line)
		}
	}
	for _, line := range badLines {
		fmt.Fprintf(log, "%s: line %d ignored, expected NAME=value without export\n", path, line)
	}
}

// addProgramFolders puts the folders that installers of programs such as Claude
// Code use at the end of PATH. An extension of pi can need such a program, and the
// PATH that the installer of pi-web saved can be from before it was installed. An
// update in place does not save PATH again.
func addProgramFolders() {
	var folders []string
	if home, err := os.UserHomeDir(); err == nil {
		folders = append(folders, filepath.Join(home, ".local", "bin"))
	}
	if appData := os.Getenv("APPDATA"); runtime.GOOS == "windows" && appData != "" {
		folders = append(folders, filepath.Join(appData, "npm"))
	}
	path := filepath.SplitList(os.Getenv("PATH"))
	for _, folder := range folders {
		if !slices.ContainsFunc(path, func(known string) bool { return sameFolder(known, folder) }) {
			path = append(path, folder)
		}
	}
	_ = os.Setenv("PATH", strings.Join(path, string(os.PathListSeparator)))
}

func sameFolder(a, b string) bool {
	a, b = filepath.Clean(a), filepath.Clean(b)
	return a == b || runtime.GOOS == "windows" && strings.EqualFold(a, b)
}

// remoteAgentDirs says where `pi-web remote` looks for the key: a shell need not
// have the PI_CODING_AGENT_DIR that a pi-web service gets from the env file.
func remoteAgentDirs(goos string) remote.AgentDirs {
	const name = "PI_CODING_AGENT_DIR"
	dirs := remote.AgentDirs{Shell: os.Getenv(name)}
	home, err := os.UserHomeDir()
	if err != nil {
		dirs.Default = agentdir.Path()
		return dirs
	}
	dirs.Default = filepath.Join(home, ".pi", "agent")
	content, err := os.ReadFile(filepath.Join(home, ".config", "pi-web", "env"))
	if err != nil && !errors.Is(err, fs.ErrNotExist) {
		fmt.Fprintf(os.Stderr, "cannot tell which folder a pi-web service uses: %v\n", err)
	}
	if goos == "windows" {
		// The launcher of install.ps1 takes values literally, backslashes too.
		for line := range strings.Lines(string(content)) {
			if value, ok := strings.CutPrefix(line, name+"="); ok {
				dirs.Service = strings.TrimSpace(value)
			}
		}
		return dirs
	}
	assignments, _ := parseEnvFile(string(content))
	for _, assignment := range assignments {
		if assignment.name == name {
			dirs.Service = assignment.value
		}
	}
	return dirs
}

// parseEnvFile reads the syntax of systemd's EnvironmentFile=, so that one file
// means the same on Linux and macOS. It follows parse_env_file_internal in
// systemd's src/basic/env-file.c, including that a "#" after a value is part of
// the value and that nothing is expanded. Names are not checked. badLines are
// lines without a "=".
func parseEnvFile(content string) (assignments []envAssignment, badLines []int) {
	const (
		beforeName = iota
		inName
		beforeValue
		inValue
		afterBackslash
		inSingleQuotes
		inDoubleQuotes
		afterQuotedBackslash
		inComment
	)
	state := beforeName
	line, nameLine := 1, 1
	var name, value strings.Builder
	valueEnd := 0 // length of the value without trailing unquoted whitespace

	finish := func() {
		assignments = append(assignments, envAssignment{
			line:  nameLine,
			name:  strings.TrimRight(name.String(), " \t"),
			value: value.String()[:valueEnd],
		})
		name.Reset()
		value.Reset()
		valueEnd = 0
		state = beforeName
	}
	add := func(text string) {
		value.WriteString(text)
		valueEnd = value.Len()
	}

	for i := 0; i < len(content); i++ {
		c := content[i]
		newline := c == '\n' || c == '\r'
		blank := c == ' ' || c == '\t'
		switch state {
		case beforeName:
			if c == '#' || c == ';' {
				state = inComment
			} else if !newline && !blank {
				state = inName
				nameLine = line
				name.WriteByte(c)
			}
		case inName:
			if newline {
				badLines = append(badLines, nameLine)
				name.Reset()
				state = beforeName
			} else if c == '=' {
				state = beforeValue
			} else {
				name.WriteByte(c)
			}
		case beforeValue, inValue:
			switch {
			case newline:
				finish()
			case c == '\\':
				state = afterBackslash
				valueEnd = value.Len()
			case state == beforeValue && c == '\'':
				state = inSingleQuotes
			case state == beforeValue && c == '"':
				state = inDoubleQuotes
			case !blank:
				state = inValue
				add(content[i : i+1])
			case state == inValue:
				value.WriteByte(c)
			}
		case afterBackslash:
			state = inValue
			if !newline {
				add(content[i : i+1])
			}
		case inSingleQuotes:
			if c == '\'' {
				state = beforeValue
			} else {
				add(content[i : i+1])
			}
		case inDoubleQuotes:
			if c == '"' {
				state = beforeValue
			} else if c == '\\' {
				state = afterQuotedBackslash
			} else {
				add(content[i : i+1])
			}
		case afterQuotedBackslash:
			state = inDoubleQuotes
			if strings.IndexByte("\"\\`$", c) >= 0 {
				add(content[i : i+1])
			} else if c != '\n' {
				add(content[i-1 : i+1])
			}
		case inComment:
			if newline {
				state = beforeName
			}
		}
		if c == '\n' {
			line++
		}
	}
	switch state {
	case beforeName, inComment:
	case inName:
		badLines = append(badLines, nameLine)
	default:
		finish()
	}
	return assignments, badLines
}
