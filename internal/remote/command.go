package remote

import (
	"bufio"
	"bytes"
	"cmp"
	"context"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"runtime"
	"slices"
	"strings"
	"time"
)

const commandUsage = `Usage:
  pi-web remote connect --code-stdin [--url URL]  connect with a one-time code read from standard input
  pi-web remote connect --key-stdin [--url URL]   connect with a key read from standard input
  pi-web remote connect --code CODE [--url URL]   as --code-stdin, but other users can see the code while it runs
  pi-web remote disconnect                        forget the website on this machine
  pi-web remote terminal on|off                   let the website open a terminal here; on unless you turn it off
  pi-web remote control on|off                    let the other computers of your account use this one; on unless you turn it off
  pi-web remote status                            show which website may use this machine

  --agent-dir FOLDER   the pi-web that uses this folder, for all of them. Needed only when
                       PI_CODING_AGENT_DIR differs between your shell and ~/.config/pi-web/env

A connected website can use chat, shell commands, schedules, files and a terminal on
this computer, with your rights. It is not a sandbox.

The running pi-web notices the change within a few seconds; no restart is needed.
`

// connectNotice is printed before anything is sent to the website.
const connectNotice = `Once connected, %s can use pi on this computer: chat, shell commands,
schedules and files, all with the rights of your user. This is not a sandbox: whoever
can use your account there can do the same.
Files in the folder of a session can be edited, created, renamed and deleted there. To
turn that off for its Files tab: "Allow editing in Files" in the settings of the pi-web here.
The other computers in that account can do the same here, and pi here can do it on them,
without asking you: read sessions, start work, run commands, and change files and
settings. To turn that off for this computer: pi-web remote control off
After you confirmed a notice there, pi here can also change how
the website looks: theme, language, fonts and what the chat shows. You can turn that off
there for each computer, in Settings → Machines.
The website can also start an update of pi-web here. This computer then gets the newest
release itself and checks who built it; the website cannot choose a version or a source.
An update restarts pi-web, which can end running responses and every open terminal.
%s
To stop it: %s

`

// terminalNotice says what a terminal adds to chat.
const terminalNotice = `It can also open a terminal here: a real shell with the rights of your user. No session
records it, limits set inside pi do not apply, and passwords you type into it, such as
for sudo, pass through the website.
To turn the terminal off, now or later: %s`

const terminalOffNotice = `It cannot open a terminal here: you turned that off.
To allow it: %s`

const terminalTurnedOff = `Terminals through the website are off here, also when you connect again. Those that were
open end within a few seconds.
This prevents accidents. It does not stop somebody who has your account or controls the
website: chat can run commands here, also the one that turns it on again. To give the
website no access at all: %s
`

const disconnectNotice = `Disconnected here. The website still lists this machine until you remove it there, in Settings → Machines.
What was started from the website goes on: answers of pi, shell commands and schedules. Stop them in pi-web.
Terminals that were opened there end.
`

// ownCommand is `pi-web remote …` as it can be pasted into a terminal. It has the
// path of this program: the folder of pi-web is often not in PATH, and an older
// pi-web there would start a server instead.
func ownCommand(agentDir string, args ...string) string {
	program, err := os.Executable()
	if err != nil {
		program = "pi-web"
	}
	words := append([]string{program, "remote"}, args...)
	if agentDir != "" {
		words = append(words, "--agent-dir", agentDir)
	}
	quoted := make([]string, len(words))
	for i, word := range words {
		quoted[i] = quoteWord(runtime.GOOS, word)
	}
	command := strings.Join(quoted, " ")
	if runtime.GOOS == "windows" && strings.HasPrefix(command, "'") {
		command = "& " + command // PowerShell only prints a quoted word.
	}
	return command
}

var plainWord = regexp.MustCompile(`^[A-Za-z0-9_@%+=:,./\\-]+$`)

func quoteWord(goos, word string) string {
	if plainWord.MatchString(word) && (goos == "windows" || !strings.Contains(word, `\`)) {
		return word
	}
	if goos == "windows" {
		return "'" + strings.ReplaceAll(word, "'", "''") + "'"
	}
	return "'" + strings.ReplaceAll(word, "'", `'\''`) + "'"
}

// commandFor is ownCommand for the pi-web that uses agentDir. It names the folder
// unless it is the one that is looked in from every shell.
func (d AgentDirs) commandFor(agentDir string, args ...string) string {
	if d.Default != "" && sameDir(agentDir, d.Default) {
		agentDir = ""
	}
	return ownCommand(agentDir, args...)
}

// AgentDirs are the agent dirs in which a pi-web of this user may keep its key.
type AgentDirs struct {
	Shell   string // PI_CODING_AGENT_DIR of the shell, empty when it is not set
	Service string // the same of the env file, which a pi-web service reads
	Default string
}

// all returns each folder once.
func (d AgentDirs) all() []string {
	var dirs []string
	for _, dir := range []string{d.Shell, d.Service, d.Default} {
		if dir != "" && !slices.ContainsFunc(dirs, func(known string) bool { return sameDir(known, dir) }) {
			dirs = append(dirs, dir)
		}
	}
	return dirs
}

func sameDir(a, b string) bool {
	infoA, errA := os.Stat(a)
	infoB, errB := os.Stat(b)
	return filepath.Clean(a) == filepath.Clean(b) || errA == nil && errB == nil && os.SameFile(infoA, infoB)
}

// withKey returns the folders that have a remote.json, also one that cannot be used.
func (d AgentDirs) withKey() []string {
	return slices.DeleteFunc(d.all(), func(dir string) bool {
		_, err := os.Lstat(ConfigPath(dir))
		return errors.Is(err, os.ErrNotExist)
	})
}

// differ reports whether the shell and the service name two folders, so that it
// is not clear which pi-web is meant.
func (d AgentDirs) differ() bool {
	return d.Shell != "" && d.Service != "" && !sameDir(d.Shell, d.Service)
}

// toConnect is the folder of the pi-web that connect is for.
func (d AgentDirs) toConnect() string { return cmp.Or(d.Shell, d.Service, d.Default) }

func list(dirs []string) string { return "  " + strings.Join(dirs, "\n  ") + "\n" }

// Command runs `pi-web remote …` and returns the exit code.
func Command(args []string, dirs AgentDirs, stdin io.Reader, stdout, stderr io.Writer) int {
	if len(args) == 0 {
		fmt.Fprint(stderr, commandUsage)
		return 2
	}
	flags := flag.NewFlagSet(args[0], flag.ContinueOnError)
	flags.SetOutput(stderr)
	flags.Func("agent-dir", "the agent folder of the pi-web that is meant", func(dir string) error {
		if info, err := os.Stat(dir); err != nil || !info.IsDir() {
			return errors.New("there is no such folder")
		}
		dir, err := filepath.Abs(dir)
		dirs = AgentDirs{Shell: dir}
		return err
	})
	switch args[0] {
	case "connect":
		return connectCommand(flags, args[1:], &dirs, stdin, stdout, stderr)
	case "disconnect":
		if flags.Parse(args[1:]) != nil {
			return 2
		}
		return disconnectCommand(dirs, stdout, stderr)
	case "terminal":
		return terminalCommand(flags, args[1:], &dirs, stdout, stderr)
	case "control":
		return controlCommand(flags, args[1:], &dirs, stdout, stderr)
	case "status":
		if flags.Parse(args[1:]) != nil {
			return 2
		}
		return statusCommand(dirs, stdout, stderr)
	case "-h", "--help", "help":
		fmt.Fprint(stdout, commandUsage)
		return 0
	}
	fmt.Fprint(stderr, commandUsage)
	return 2
}

func disconnectCommand(dirs AgentDirs, stdout, stderr io.Writer) int {
	found := dirs.withKey()
	switch len(found) {
	case 0:
		fmt.Fprintf(stderr, "Nothing was disconnected: there is no key for a website in\n%s"+
			"If pi-web uses another folder, add --agent-dir FOLDER.\n", list(dirs.all()))
		return 1
	case 1:
	default:
		fmt.Fprintf(stderr, "Nothing was disconnected: there is a key in each of these folders\n%s"+
			"Say which one with --agent-dir FOLDER, or run it once for each.\n", list(found))
		return 1
	}
	path := ConfigPath(found[0])
	if err := RemoveConfig(path); err != nil {
		fmt.Fprintf(stderr, "Nothing was disconnected: %v\n", err)
		return 1
	}
	fmt.Fprintf(stdout, "Removed %s.\n%s", path, disconnectNotice)
	return 0
}

// terminalCommand saves the choice for the pi-web that is meant, found as for
// disconnect. Without a key it is the one that connect would use, so that it can
// be turned off before connecting. The flags may stand before or after on and off.
func terminalCommand(flags *flag.FlagSet, args []string, dirs *AgentDirs, stdout, stderr io.Writer) int {
	choice, ok := onOrOff(flags, args, stderr)
	if !ok {
		return 2
	}
	found := dirs.withKey()
	if len(found) == 0 {
		found = []string{dirs.toConnect()}
		if dirs.differ() {
			found = []string{dirs.Shell, dirs.Service}
		}
	}
	if len(found) > 1 {
		fmt.Fprintf(stderr, "Nothing was changed: each of these folders can be meant\n%s"+
			"Say which one with --agent-dir FOLDER.\n", list(found))
		return 1
	}
	if err := allowTerminal(ConfigPath(found[0]), choice == "on"); err != nil {
		fmt.Fprintf(stderr, "Could not turn the website terminal %s: %v\n", choice, err)
		return 1
	}
	if choice == "on" {
		fmt.Fprintf(stdout, "A connected website can use this computer.\n"+terminalNotice+"\n", dirs.commandFor(found[0], "terminal", "off"))
	} else {
		fmt.Fprintf(stdout, terminalTurnedOff, dirs.commandFor(found[0], "disconnect"))
	}
	fmt.Fprintf(stdout, "This is for the pi-web that uses %s.\n", found[0])
	return 0
}

// onOrOff reads the one word of a switch and prints the usage when it is neither.
func onOrOff(flags *flag.FlagSet, args []string, stderr io.Writer) (choice string, ok bool) {
	var words []string
	for rest := args; ; rest = flags.Args()[1:] {
		if flags.Parse(rest) != nil {
			return "", false
		}
		if flags.NArg() == 0 {
			break
		}
		words = append(words, flags.Arg(0))
	}
	if len(words) != 1 || words[0] != "on" && words[0] != "off" {
		fmt.Fprint(stderr, commandUsage)
		return "", false
	}
	return words[0], true
}

const controlTurnedOn = `The other computers of your account can use this one: read sessions, start work, run
commands, and change files and settings, with the rights of your user. This is not a sandbox.
Settings → Machines on the website has a switch for it too.
To turn it off: %s
`

const controlTurnedOff = `The other computers of your account can do nothing here, also when you connect again. What
is open ends within a few seconds, and so does what they started: answers of pi, commands,
waiting messages and schedules.
`

// controlCommand switches it, also before the first connection.
func controlCommand(flags *flag.FlagSet, args []string, dirs *AgentDirs, stdout, stderr io.Writer) int {
	choice, ok := onOrOff(flags, args, stderr)
	if !ok {
		return 2
	}
	found := dirs.withKey()
	if len(found) == 0 {
		found = []string{dirs.toConnect()}
		if dirs.differ() {
			found = []string{dirs.Shell, dirs.Service}
		}
	}
	if len(found) > 1 {
		fmt.Fprintf(stderr, "Nothing was changed: each of these folders can be meant\n%s"+
			"Say which one with --agent-dir FOLDER.\n", list(found))
		return 1
	}
	if err := allowControl(ConfigPath(found[0]), choice == "on"); err != nil {
		fmt.Fprintf(stderr, "Could not turn it %s: %v\n", choice, err)
		return 1
	}
	if choice == "on" {
		fmt.Fprintf(stdout, controlTurnedOn, dirs.commandFor(found[0], "control", "off"))
	} else {
		fmt.Fprint(stdout, controlTurnedOff)
	}
	fmt.Fprintf(stdout, "This is for the pi-web that uses %s.\n", found[0])
	return 0
}

func statusCommand(dirs AgentDirs, stdout, stderr io.Writer) int {
	found := dirs.withKey()
	if len(found) == 0 {
		fmt.Fprintf(stdout, "Not connected. There is no key for a website in\n%s", list(dirs.all()))
		return 0
	}
	exit := 0
	for _, dir := range found {
		config, err := LoadConfig(ConfigPath(dir))
		if err != nil {
			fmt.Fprintf(stderr, "%s: %v\n", ConfigPath(dir), err)
			exit = 1
			continue
		}
		fmt.Fprintf(stdout, "This machine is set up for %s as machine %s. The pi-web that uses %s keeps the connection open while it runs.\n",
			config.URL, config.MachineID, dir)
		terminal := "off"
		if TerminalAllowed(ConfigPath(dir)) {
			terminal = "on, if it is on in Settings → Terminal of this pi-web"
		}
		fmt.Fprintf(stdout, "Terminal through the website: %s.\n", terminal)
		if ControlAllowed(ConfigPath(dir)) {
			fmt.Fprintln(stdout, "Use by the other computers of the account: on, unless it is off on the website.")
		} else {
			fmt.Fprintln(stdout, "Use by the other computers of the account: off.")
		}
	}
	return exit
}

func connectCommand(flags *flag.FlagSet, args []string, dirs *AgentDirs, stdin io.Reader, stdout, stderr io.Writer) int {
	code := flags.String("code", "", "the one-time code shown on the website")
	keyStdin := flags.Bool("key-stdin", false, "read the machine key from standard input")
	// Not in the process list, where other users of the computer could read it.
	codeStdin := flags.Bool("code-stdin", false, "read the one-time code from standard input")
	website := flags.String("url", DefaultURL, "the website")
	if err := flags.Parse(args); err != nil {
		return 2
	}
	base, err := websiteURL(*website)
	if err != nil {
		fmt.Fprintln(stderr, err)
		return 2
	}
	if dirs.differ() {
		fmt.Fprintf(stderr, "Not connected, and the code was not used. Two agent folders are set:\n"+
			"  %s (PI_CODING_AGENT_DIR in this shell)\n  %s (in ~/.config/pi-web/env, for the pi-web service)\n"+
			"Say which pi-web to connect with --agent-dir FOLDER.\n", dirs.Shell, dirs.Service)
		return 1
	}
	agentDir := dirs.toConnect()
	path := ConfigPath(agentDir)
	terminal := fmt.Sprintf(terminalNotice, dirs.commandFor(agentDir, "terminal", "off"))
	if !TerminalAllowed(path) {
		terminal = fmt.Sprintf(terminalOffNotice, dirs.commandFor(agentDir, "terminal", "on"))
	}
	fmt.Fprintf(stdout, connectNotice, base, terminal, dirs.commandFor(agentDir, "disconnect"))
	if *codeStdin {
		if file, ok := stdin.(*os.File); ok {
			if info, err := file.Stat(); err == nil && info.Mode()&os.ModeCharDevice != 0 {
				fmt.Fprint(stdout, "Code from the website: ")
			}
		}
		line, _ := bufio.NewReader(stdin).ReadString('\n')
		*code = strings.TrimSpace(line)
		if *code == "" {
			fmt.Fprintln(stderr, "no code on standard input")
			return 2
		}
	}
	var config Config
	switch {
	case *keyStdin:
		line, _ := bufio.NewReader(stdin).ReadString('\n')
		key := strings.TrimSpace(line)
		id, _, _ := strings.Cut(strings.TrimPrefix(key, "prc_"), "_")
		config = Config{URL: base.String(), MachineID: id, Key: key}
	case *code != "":
		config, err = register(base.String(), *code)
		if err != nil {
			fmt.Fprintln(stderr, err)
			return 1
		}
	default:
		fmt.Fprint(stderr, commandUsage)
		return 2
	}
	if err := SaveConfig(path, config); err != nil {
		fmt.Fprintln(stderr, err)
		return 1
	}
	// Some file systems have no private files. pi-web would not use this one.
	if _, err := LoadConfig(path); err != nil {
		fmt.Fprintln(stderr, err)
		return 1
	}
	fmt.Fprintf(stdout, "Connected to %s. The machine appears there within a few seconds while the pi-web that uses %s runs.\n", config.URL, agentDir)
	for _, dir := range dirs.withKey() {
		if !sameDir(dir, agentDir) {
			fmt.Fprintf(stdout, "There is another key in %s: a pi-web that uses that folder connects with it.\n", ConfigPath(dir))
		}
	}
	return 0
}

// register trades a one-time code for this machine's id and key.
func register(website, code string) (Config, error) {
	hostname, _ := os.Hostname()
	body, _ := json.Marshal(map[string]string{
		"code": strings.TrimSpace(code), "hostname": hostname, "os": runtime.GOOS,
	})
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, website+"/line/register", bytes.NewReader(body))
	if err != nil {
		return Config{}, err
	}
	req.Header.Set("Content-Type", "application/json")
	client := &http.Client{CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	res, err := client.Do(req)
	if err != nil {
		return Config{}, fmt.Errorf("could not reach %s", website)
	}
	defer res.Body.Close()
	var answer struct {
		MachineID string `json:"machineId"`
		Key       string `json:"key"`
		Error     string `json:"error"`
	}
	_ = json.NewDecoder(io.LimitReader(res.Body, 64<<10)).Decode(&answer)
	if res.StatusCode != http.StatusOK {
		if answer.Error != "" {
			return Config{}, errors.New(answer.Error)
		}
		return Config{}, fmt.Errorf("the website answered %d", res.StatusCode)
	}
	return Config{URL: website, MachineID: answer.MachineID, Key: answer.Key}, nil
}
