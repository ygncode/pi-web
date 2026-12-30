package remote

import (
	"bufio"
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"net/http"
	"os"
	"runtime"
	"strings"
	"time"
)

const commandUsage = `Usage:
  pi-web remote connect --code-stdin [--url URL]  connect with a one-time code read from standard input
  pi-web remote connect --key-stdin [--url URL]   connect with a key read from standard input
  pi-web remote connect --code CODE [--url URL]   as --code-stdin, but other users can see the code while it runs
  pi-web remote disconnect                        forget the website on this machine
  pi-web remote status                            show which website may use this machine

A connected website can use chat, shell commands, schedules and files on this
computer, with your rights. It is not a sandbox.

The running pi-web notices the change within a few seconds; no restart is needed.
`

// connectNotice is printed before anything is sent to the website.
const connectNotice = `Once connected, %s can use pi on this computer: chat, shell commands,
schedules and files, all with the rights of your user. This is not a sandbox: whoever
can use your account there can do the same.
To stop it: pi-web remote disconnect

`

const disconnectNotice = `Disconnected here. The website still lists this machine until you remove it there, in Settings → Machines.
What was started from the website goes on: answers of pi, shell commands and schedules. Stop them in pi-web.
`

// Command runs `pi-web remote …` and returns the exit code.
func Command(args []string, agentDir string, stdin io.Reader, stdout, stderr io.Writer) int {
	if len(args) == 0 {
		fmt.Fprint(stderr, commandUsage)
		return 2
	}
	path := ConfigPath(agentDir)
	switch args[0] {
	case "connect":
		return connectCommand(args[1:], path, stdin, stdout, stderr)
	case "disconnect":
		if err := RemoveConfig(path); err != nil {
			fmt.Fprintf(stderr, "could not remove %s: %v\n", path, err)
			return 1
		}
		fmt.Fprint(stdout, disconnectNotice)
		return 0
	case "status":
		config, err := LoadConfig(path)
		if errors.Is(err, os.ErrNotExist) {
			fmt.Fprintln(stdout, "Not connected.")
			return 0
		}
		if err != nil {
			fmt.Fprintln(stderr, err)
			return 1
		}
		fmt.Fprintf(stdout, "This machine is set up for %s as machine %s. pi-web keeps the connection open while it runs.\n", config.URL, config.MachineID)
		return 0
	case "-h", "--help", "help":
		fmt.Fprint(stdout, commandUsage)
		return 0
	}
	fmt.Fprint(stderr, commandUsage)
	return 2
}

func connectCommand(args []string, path string, stdin io.Reader, stdout, stderr io.Writer) int {
	flags := flag.NewFlagSet("connect", flag.ContinueOnError)
	flags.SetOutput(stderr)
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
	fmt.Fprintf(stdout, connectNotice, base)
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
	fmt.Fprintf(stdout, "Connected to %s. The machine appears there within a few seconds while pi-web runs.\n", config.URL)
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
