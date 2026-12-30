package git

import (
	"context"
	"errors"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"pi-web/internal/process"
)

// Command is the only way pi-web runs git. A project's own settings can name
// programs for git to start, and looking at a project must not start them.
// dir is any folder of the project, and args start with the subcommand.
//
// Settings outside the project, such as those of Git LFS in ~/.gitconfig, are
// the user's own and stay in force. When the project's settings cannot be read,
// the command does not start and returns that error.
func Command(ctx context.Context, dir string, args ...string) *exec.Cmd {
	settings := []setting{{"core.quotepath", "false"}}
	switch args[0] {
	case "branch", "check-ignore", "ls-files", "remote", "rev-list", "rev-parse", "symbolic-ref":
		// These read no content of files, so they use no filters.
	default:
		found, err := findPrograms(ctx, dir)
		if err != nil {
			cmd := command(ctx, dir, settings, args...)
			cmd.Err = err
			return cmd
		}
		settings = append(settings, found.replacements()...)
		if args[0] == "diff" {
			options := []string{"diff", "--no-ext-diff", "--submodule=short",
				// The user's settings can change these, and withoutPrivate reads them.
				"--no-color", "--src-prefix=a/", "--dst-prefix=b/"}
			if found.projectTextconv {
				options = append(options, "--no-textconv")
			}
			args = append(options, args[1:]...)
		}
	}
	return command(ctx, dir, settings, args...)
}

type setting struct{ key, value string }

// noFolder is a path that cannot hold hooks, nor become a folder: git-lfs creates
// the one it is told, and /dev/null is an ordinary name on Windows.
func noFolder() string {
	program, err := os.Executable()
	if err != nil {
		return os.DevNull
	}
	return filepath.ToSlash(program)
}

func command(ctx context.Context, dir string, settings []setting, args ...string) *exec.Cmd {
	settings = append(settings, setting{"core.fsmonitor", "false"}, setting{"core.hooksPath", noFolder()})
	env := append(os.Environ(),
		"GIT_OPTIONAL_LOCKS=0", // do not write the index, or get in the way of pi's git
		// A partial clone would fetch what it lacks, with the project's programs.
		"GIT_NO_LAZY_FETCH=1", "GIT_ALLOW_PROTOCOL=")
	var options []string
	for i, s := range settings {
		if strings.Contains(s.key, "=") {
			// -c would end the name at the first "=".
			variable := "PI_WEB_GIT_SETTING_" + strconv.Itoa(i)
			env = append(env, variable+"="+s.value)
			options = append(options, "--config-env="+s.key+"="+variable)
			continue
		}
		options = append(options, "-c", s.key+"="+s.value)
	}
	cmd := exec.CommandContext(ctx, "git", append(options, args...)...)
	cmd.Dir = dir
	cmd.Env = env
	// git starts itself again for each submodule. Those would go on after a time limit.
	process.KillWithChildren(cmd)
	cmd.WaitDelay = 2 * time.Second
	return cmd
}

// filter is a filter.<name> of git's settings. git runs clean or process on a
// changed file before it compares it.
type filter struct{ clean, process, required string }

// What `git lfs install` writes.
var lfsFilter = filter{clean: "git-lfs clean -- %f", process: "git-lfs filter-process", required: "true"}

// programs are the ones that settings name for reading files.
type programs struct {
	own             map[string]*filter // of the user, by filter name
	project         map[string]*filter
	projectTextconv bool
	// projectLFSExtension: git-lfs starts a program that the project names.
	projectLFSExtension bool
}

// findPrograms looks at the repository of dir and its submodules, because git
// looks into those too, with their settings.
func findPrograms(ctx context.Context, dir string) (*programs, error) {
	found := &programs{own: map[string]*filter{}, project: map[string]*filter{}}
	return found, found.addRepository(ctx, dir, map[string]bool{})
}

// addRepository runs everything in dir, as git later does: core.worktree can put
// the files into another repository, whose settings are not the ones that count.
func (p *programs) addRepository(ctx context.Context, dir string, seen map[string]bool) error {
	// A submodule can lead back to its project.
	place, err := filepath.EvalSymlinks(dir)
	if err != nil {
		return err
	}
	if seen[place] {
		return nil
	}
	seen[place] = true

	out, err := command(ctx, dir, nil, "config", "--show-scope", "-z", "--get-regexp",
		`^(filter\..*\.(clean|process|required)|diff\..*\.textconv|lfs\..*\.(clean|smudge|priority))$`).Output()
	var exit *exec.ExitError
	if err != nil && !(errors.As(err, &exit) && exit.ExitCode() == 1) { // 1: there are none
		return err
	}
	fields := strings.Split(string(out), "\x00")
	for i := 0; i+1 < len(fields); i += 2 {
		key, value, _ := strings.Cut(fields[i+1], "\n")
		p.add(fields[i] == "local" || fields[i] == "worktree", key, value)
	}

	root, err := command(ctx, dir, nil, "rev-parse", "--show-toplevel").Output()
	if err != nil {
		return err
	}
	files, err := command(ctx, dir, nil, "ls-files", "--stage", "--full-name", "-z", "--", ":/").Output()
	if err != nil {
		return err
	}
	for _, entry := range strings.Split(string(files), "\x00") {
		_, path, _ := strings.Cut(entry, "\t")
		if !strings.HasPrefix(entry, "160000 ") {
			continue
		}
		submodule := filepath.Join(strings.TrimRight(string(root), "\r\n"), path)
		if _, err := os.Lstat(filepath.Join(submodule, ".git")); err != nil {
			continue // not checked out
		}
		if err := p.addRepository(ctx, submodule, seen); err != nil {
			return err
		}
	}
	return nil
}

func (p *programs) add(isProject bool, key, value string) {
	section, rest, _ := strings.Cut(key, ".")
	dot := strings.LastIndex(rest, ".")
	name, variable := rest[:max(dot, 0)], rest[dot+1:]
	switch {
	case section == "diff":
		p.projectTextconv = p.projectTextconv || isProject
	case section == "lfs":
		p.projectLFSExtension = p.projectLFSExtension || isProject
	default:
		filters := p.own
		if isProject {
			filters = p.project
		}
		if filters[name] == nil {
			filters[name] = &filter{}
		}
		switch variable {
		case "clean":
			filters[name].clean = value
		case "process":
			filters[name].process = value
		case "required":
			filters[name].required = value
		}
	}
}

// replacements puts the user's own filters, or none, in place of the project's.
func (p *programs) replacements() []setting {
	if p.projectLFSExtension {
		// process too: the user's own LFS would start the extension.
		p.project["lfs"] = &filter{process: "none"}
		delete(p.own, "lfs")
	}
	var settings []setting
	for name, project := range p.project {
		use := filter{}
		if own := p.own[name]; own != nil {
			use = *own
		} else if name == "lfs" && (project.clean == lfsFilter.clean || project.process == lfsFilter.process) {
			use = lfsFilter // from `git lfs install --local`
		}
		settings = append(settings, setting{"filter." + name + ".clean", use.clean})
		if project.process != "" || use.process != "" {
			settings = append(settings, setting{"filter." + name + ".process", use.process})
			if use.process == "" {
				// git then also ignores clean, and there is no way to unset process.
				use.required = "false"
			}
		}
		if use.required == "" {
			use.required = "false"
		}
		settings = append(settings, setting{"filter." + name + ".required", use.required})
	}
	return settings
}
