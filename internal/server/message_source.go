package server

import (
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/shirou/gopsutil/v4/process"

	"pi-web/internal/auth"
	"pi-web/internal/machines"
	"pi-web/internal/workers"
)

// Where a message came from: the way it arrived, never what it says. Besides these it
// is remote.Config.Enrollment for the piremotecontrol website, and "" when it is not
// known: from the terminal, a schedule, an older hub or another program.
const (
	sourceThisPage = "this"
	sourceHub      = "hub"
	// sourceHubAgent is a session of the hub, not its user. An older hub does not say so.
	sourceHubAgent = "hub-agent"
	// sourceOtherComputer is another computer of the website account. Whether its user or
	// pi sent something is not known, so it never counts as the user.
	// A space and its auth.OtherComputer.ID follow.
	sourceOtherComputer = "other-computer"

	// localPIDHeader names the process of pi-web-ctl. It is a hint: a program here can
	// name any. It decides where a change goes, never whether it is allowed.
	localPIDHeader = "X-Pi-Local-Pid"
)

func (s *Server) messageSource(r *http.Request) string {
	if computer, ok := auth.FromOtherComputer(r.Context()); ok {
		return sourceOtherComputer + " " + computer.ID
	}
	switch {
	case auth.FromRemoteLine(r.Context()):
		return auth.RemoteEnrollment(r.Context())
	case r.Header.Get(machines.HubHeader) != "" && r.Header.Get(machines.AgentHeader) != "":
		return sourceHubAgent
	case r.Header.Get(machines.HubHeader) != "":
		return sourceHub
	case s.auth.FromOwnPage(r):
		return sourceThisPage
	}
	return ""
}

// isPerson is whether a message with this source was written by the user.
func isPerson(source string) bool {
	return source != "" && source != sourceHubAgent && !strings.HasPrefix(source, sourceOtherComputer)
}

// fromBrowser is for a press on a page of this pi-web, or of the website. A program of the
// user on this computer can pretend to be a page; it can run commands here anyway.
func (s *Server) fromBrowser(r *http.Request) bool {
	if _, ok := auth.FromOtherComputer(r.Context()); ok {
		return false
	}
	return r.Header.Get(machines.HubHeader) == "" && (auth.FromRemoteLine(r.Context()) || s.auth.FromOwnPage(r))
}

// callerSource is the source of the run that pi-web-ctl was started in.
func (s *Server) callerSource(r *http.Request) string {
	pid, err := strconv.ParseInt(r.Header.Get(localPIDHeader), 10, 32)
	if err != nil || pid <= 1 {
		return ""
	}
	sender, ok := s.chatSender.(interface{ RunSources() []workers.RunSource })
	if !ok {
		return ""
	}
	return sourceOfProcess(int32(pid), sender.RunSources())
}

// loadedAt is a moment right after this process was started.
var loadedAt = time.Now()

// startedSince compares with the start of this process, because the system's own times
// of processes can be off by a second (on Linux the boot time has no fractions).
func startedSince(p *process.Process, since time.Time) bool {
	started, err := p.CreateTime()
	if err != nil {
		return false
	}
	self, err := process.NewProcess(int32(os.Getpid()))
	if err != nil {
		return false
	}
	own, err := self.CreateTime()
	if err != nil {
		return false
	}
	// Without the monotonic clock, which stands still while the computer sleeps.
	return time.Duration(started-own)*time.Millisecond >= since.Round(0).Sub(loadedAt.Round(0))
}

// sourceOfProcess finds the pi above the process. The program that pi started must be
// from the current run: one that was left running since an earlier message is not.
func sourceOfProcess(pid int32, runs []workers.RunSource) string {
	for range 64 {
		p, err := process.NewProcess(pid)
		if err != nil {
			return ""
		}
		parent, err := p.Ppid()
		if err != nil || parent <= 1 {
			return ""
		}
		for _, run := range runs {
			if int(parent) != run.PID {
				continue
			}
			if !startedSince(p, run.Since) {
				return ""
			}
			return run.Source
		}
		pid = parent
	}
	return ""
}
