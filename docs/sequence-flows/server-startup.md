# Sequence Flow: Server Startup

This document traces the execution from `go run ./cmd/pi-web` to the first HTTP request.

## Sequence Diagram

```
┌──────┐   ┌────────┐   ┌──────────┐   ┌──────────┐   ┌─────────┐   ┌────────┐
│  OS  │   │  main  │   │  network │   │  server  │   │ workers │   │  auth  │
└──┬───┘   └───┬────┘   └────┬─────┘   └────┬─────┘   └────┬────┘   └───┬────┘
   │           │             │              │              │            │
   │  exec     │             │              │              │            │
   │──────────▶│             │              │              │            │
   │           │             │              │              │            │
   │           │─── flag.Parse() ──────────▶│              │            │
   │           │             │              │              │            │
   │           │─── os.Stat(sessionsDir) ──▶│              │            │
   │           │             │              │              │            │
   │           │─── chooseBindHost() ──────▶│              │            │
   │           │             │              │              │            │
   │           │◀─────────── host ──────────│              │            │
   │           │             │              │              │            │
   │           │─── os.Getenv(PI_WEB_TOKEN) │              │            │
   │           │             │              │              │            │
   │           │─── auth.New(token) ────────────────────────────────────▶│
   │           │             │              │              │            │
   │           │◀─────────── Middleware ────│              │            │
   │           │             │              │              │            │
   │           │─── server.New(deps) ──────▶│              │            │
   │           │             │              │              │            │
   │           │             │              ├─── go watchFiles() ───────▶│
   │           │             │              │              │            │
   │           │             │              ├─── go startSessionStatusWatcher()│
   │           │             │              │              │            │
   │           │             │              ├─── go runStatusSweeper() ─▶│
   │           │             │              │              │            │
   │           │◀────────── Server ─────────│              │            │
   │           │             │              │              │            │
   │           │─── srv.Register(mux) ─────▶│              │            │
   │           │             │              │              │            │
   │           │─── loadIndexScript() ─────▶│              │            │
   │           │             │              │              │            │
   │           │                                                          │
   │           │             │              │              │            │
   │           │─── mux.HandleFunc(/static/assets/…) ───────────────────▶│
   │           │             │              │              │            │
   │           │─── writeStateFile() ────────▶│              │            │
   │           │             │              │              │            │
   │           │─── warmModelsCache() ─────▶│              │            │
   │           │             │              │              │            │
   │           │─── openBrowser(url) ──────▶│              │            │
   │           │   (if -o flag)             │              │            │
   │           │             │              │              │            │
   │           │─── http.ListenAndServe() ─▶│              │            │
   │           │             │              │              │            │
   │           │◀──────────── Blocks ───────│              │            │
```

## Step-by-Step

### 0. Environment file

A pi-web that runs as a service gets every variable in `~/.config/pi-web/env`, and passes them on to the pi processes it starts:

| OS | Who reads the file |
|---|---|
| Linux | systemd, `EnvironmentFile=` in `init/pi-web.service` |
| macOS | pi-web itself, first thing in `Main` (`internal/app/env_file.go`), when launchd is its parent process |
| Windows | the launcher that `install.ps1` writes; it takes values literally, without quoting |

The macOS parser follows systemd's syntax: quotes and backslashes work, a `#` after a value belongs to the value, `$NAME` is not expanded, and a line with `export` is ignored. The file wins over variables that are already set. Ignored lines are logged by number, never with their content. The launchd plist holds no copies of the values; `/pi-web restart` and the restart in `internal/app/update.go` remove those that older versions made.

A pi-web started by hand does not read the file on macOS or Linux.

Then `addProgramFolders` puts `~/.local/bin`, and on Windows `%APPDATA%\npm`, at the end of `PATH` if they are not in it. Programs that an extension needs are often there, such as `claude`. The installers save these folders too, but an update in place does not save `PATH` again.

Package-level variables are initialized before `Main`, so a setting read there (`PI_WEB_LARGE_SESSION_*`) does not see the file on macOS.

### 1. CLI Flag Parsing

```go
port := flag.String("p", "31415", "port to listen on")
hostOverride := flag.String("host", "", "host/IP to bind; defaults to 127.0.0.1")
open := flag.Bool("o", false, "auto-open browser")
insecure := flag.Bool("insecure", false, "allow non-loopback bind without PI_WEB_TOKEN")
developmentMode := os.Getenv("PI_WEB_DEV") == "1"
```

### 2. Agent & Sessions Directory

`agentdir.Path()` checks `PI_CODING_AGENT_DIR` first, then falls back to `~/.pi/agent`. The sessions are in `sessions` below it.

pi makes that folder only with the first message, so on a new computer it can be missing. `prepareSessionsDir` (`internal/app/sessions_dir.go`) then makes it, with the rights that pi uses: `~/.pi/agent` for the user only, `sessions` by the umask. The file watcher sees the sessions that appear there later, without a restart.

**pi-web still ends, with a message that names the path,** when `PI_CODING_AGENT_DIR` names a folder that does not exist (making it would hide a typing error), when the user has no home folder, or when the folder cannot be made. This check comes before anything is written to the agent folder.

### 3. Host Selection

Priority:
1. `--host` flag (explicit override)
2. `127.0.0.1` (default)

If no `--host` override is supplied, Tailscale is available, and `PI_WEB_TOKEN` is set, startup also runs:

```bash
tailscale serve --bg --https=<port> http://127.0.0.1:<port>
```

This gives the user a Tailscale HTTPS endpoint without making pi-web bind to a Tailscale interface or manage TLS certificates itself. Without a token, pi-web stays loopback-only and skips Tailscale Serve — the Serve hostname would otherwise be allowlisted as a tokenless host, exposing the agent to the whole tailnet.

An address from an earlier start may still be published then. Requests that arrive there are refused, and a message in the log says how to remove it (`internal/app/tailscale_leftover.go`, in the background, read-only). See [Auth Flow](../architecture/backend.md#auth-flow).

### 4. Auth Enforcement

```go
if token == "" && !isLoopbackHost(bindHost) && !*insecure {
    fmt.Fprintf(os.Stderr, "refusing to bind %s without PI_WEB_TOKEN set…\n")
    os.Exit(1)
}
```

Non-loopback binds **require** `PI_WEB_TOKEN` to prevent unauthorized access over the network.

### 5. Server Construction

```go
srv, err := server.New(server.Deps{
    AgentDir:      agentDir,
    SessionsDir:   sessionsDir,
    Auth:          authMiddleware,
    ChatSender:    workers.NewManager(func(sessionID, sessionPath string) (workers.ChatWorker, error) {
        return rpc.NewPiWorkerWithStream(sessionPath, func(preview rpc.StreamPreview) {
            if srv != nil {
                srv.BroadcastChatPreview(sessionID, preview)
            }
        })
    }),
    Cache:               sessions.NewCache(),
    RenderAppShell:      ui.RenderAppShell,
    Models:                func(ctx context.Context) (json.RawMessage, error) { … },
    DisableBackgroundJobs: developmentMode,
})
if err != nil { os.Exit(1) } // agent-dir / SQLite schema init failed
```

`server.New` returns an error and aborts startup if the agent directory or
SQLite schema (`initDB`) can't be initialized, rather than running with a
half-initialized database that fails opaquely on first use.

On success, server creation immediately spawns three watcher goroutines:

1. **`watchFiles()`** — watches `sessionsDir` for changes (fsnotify + polling fallback)
2. **`startSessionStatusWatcher()`** — watches `session-status/` for terminal activity
3. **`runStatusSweeper()`** — revalidates running status every second

The autonomous work starts later, in `StartBackgroundJobs()`, once this pi-web has the
port and the lock on the state file: the 30-second schedule loop (`runScheduler`), the
chat-queue drainer, and messages left by a pi-web that has ended (`settleCopiesOfOthers`).
It also reads all session files once, so that the first page finds the session list ready.
A second pi-web on the same folder ends before that; it would take the messages of the
running one. Development mode (`DisableBackgroundJobs`) skips all of it, so `make dev`
cannot duplicate the installed server's side effects.

### 6. Route Registration

All routes are wrapped with `auth.Wrap`:

```go
mux.HandleFunc("/", s.auth.Wrap(s.handleIndex))
mux.HandleFunc("/session", s.auth.Wrap(s.handleSession))
mux.HandleFunc("/api/chat", s.auth.Wrap(s.handleChat))
// … etc
```

### 7. Static Asset Loading

```go
if scripts, err := frontend.LoadScripts(web.DistFS(), frontend.AppEntry); err == nil {
    for _, script := range scripts {
        ui.SetAppScriptPath(script.Path)
        mux.HandleFunc(script.Path, frontend.ServeJS(script.JS, true))
    }
    mux.HandleFunc("/static/assets/", frontend.ServeStaticAssets(web.DistFS()))
}
```

Reads Vite manifest to discover the hashed filename of the SPA bundle.

### 8. State File

```go
writeStateFile(agentDir, developmentMode, bindHost, port, tailscaleServe, tailscaleURL)
// regular → ~/.pi/agent/pi-web/pi-web-state.json
// PI_WEB_DEV=1 → ~/.pi/agent/pi-web/pi-web-state-dev.json
```

The regular state file remains the discovery target for the pi extension.
`make dev` sets the internal `PI_WEB_DEV=1` environment and uses its own state
file and lock, allowing the source checkout to share sessions and SQLite data
with the installed server on another port. Development mode disables
autonomous scheduling, queue draining, auto-titling, and push delivery to avoid
duplicate side effects. State files contain the development marker, PID, port,
host, Tailscale Serve flag/URL, and start time, and are cleaned up on graceful
shutdown. The regular path still migrates the old
`~/.pi/agent/pi-web-state.json` location on first run.

### 9. Model Cache Warming

```go
warmModelsCache() // async goroutine
```

Spawns `pi --mode rpc` once to fetch the model list, so the first session page load doesn't wait.

### 10. Serve

The address was bound with `net.Listen` before step 8, so a port in use stops the
start before `Pi Web -> <url>` is printed and before the state file is written.
The E2E suite relies on that line to know that the server owns its port.

```go
httpServer := &http.Server{
    Addr:              addr,
    Handler:           mux,
    ReadHeaderTimeout: 10 * time.Second,
    IdleTimeout:       120 * time.Second,
}
httpServer.Serve(listener)
```

Blocks until interrupted. On `SIGINT`/`SIGTERM` the server logs `shutting down: received <signal>`, performs a graceful shutdown (5s timeout), and calls `srv.Shutdown()` to stop background goroutines. Only ordinary requests are waited for: `newHTTPServer` ends the event streams at once (`srv.EndStreams`) and closes connections that never carried a request.

It then exits `128+signum` (`130` for `SIGINT`, `143` for `SIGTERM`) rather than `0`, so a supervisor can tell a kill from a voluntary quit — exiting `0` on `SIGTERM` is what made the restart storm in #112 read as a clean exit in launchd's `last exit code`. `init/pi-web.service` sets `SuccessExitStatus=130 143` so systemd still treats those as a clean stop.

## Install and update

The pi package holds the extension and an installer for the program (`install.sh`, `install.ps1`). npm 12 blocks install scripts that the user has not approved, and exits 0. `pi install` then says "Installed" without a program, or with the old one. pi-web does not change npm's settings; it runs its own installer when the user asks for pi-web:

| Where | What happens |
|---|---|
| `pi install`, `pi update` | The extension compares the program with its package at the start of pi (`.pi/extensions/lib/program.ts`). It says when the program is missing or older. In a browser session this is an extension status |
| `/pi-web install` | Runs the installer. It asks first when that restarts a running pi-web |
| `/pi-web update` | Runs the installer if `pi install` did not leave the program of the package's version, checks it again, and fails otherwise |
| `/api/update` | The checked update below. On Windows, and when the user set another `npmCommand` in pi's settings: as `/pi-web update` |

**Two packages have the same extension, skill and installer:** `@ygncode/pi-web`, and `@ygncode/pi-remote` for a computer that is used through the piremotecontrol website. `/pi-web update` and `/pi-web uninstall` use the one the extension was loaded from (`packageSource`, `packageRemoveArgs`). **pi does not start when two extensions have the same tool,** so the extension of pi-remote registers nothing while pi loads. Once all extensions are there, it looks for the command `/pi-web` and the question tool. If pi-web has them, it only shows a notice with the command that removes pi-remote (`registerOnce`). That covers every way in which pi can load a pi-web, also from a project or this repository. It is pi-remote that waits because older pi-webs do not know it. **It has no `--no-pi-web-live`,** because pi wants flags earlier; `PI_WEB_TERMINAL_LIVE=0` and the setting do the same. Its installer leaves the program alone beside pi-web, and `/pi-web uninstall` removes both packages. An entry for pi-remote in `.pi/settings.json` here, like the one for pi-web, would make pi install it for everybody who works on pi-web.

**On a new computer one line installs everything,** `curl … install.sh | bash` or `irm … install.ps1 | iex`. There is no line that works on all systems: a new Windows has no `sh`, a new Mac or Linux no PowerShell, and `npx` needs Node.js first. Run that way, and not by npm, the installers do more:

- **pi is missing:** they ask, and run pi's own installer, which can bring Node.js and on Windows Git Bash. Without a terminal nothing is asked, and pi-web is installed without pi. `install.ps1` offers Git for Windows when pi is there but no bash.
- **The program goes to `~/.pi/agent/bin`,** without sudo, as with the pi package. One that is in `/usr/local/bin` from before stays there.
- **The pi package is added at the end:** with `pi-web package add`, which checks where it was built, or on Windows, where that check does not exist, with `pi install`. That runs in a folder that is no project, because pi otherwise asks whether to trust it.
- **No second pi-web:** pi does not start with two packages that have the same tools. So nothing is added when `pi list` shows a pi-web from a folder or from git, also a fork (`other_pi_web`, `Get-PiWebSources`). `pi-web package add` refuses then too (`OtherPiWeb`). `install.ps1` also leaves an entry with a version or a filter, and one for pi-remote. A pi-web that is only under `extensions` in pi's settings is not seen.
- **Version and checksum come from npm when GitHub's API refuses,** which it does after 60 questions an hour from one network address.

`.github/workflows/install.yml` runs both lines on new runners: Linux, macOS, Windows Server and Windows 11 on ARM. It types them into a real terminal and answers the questions (`tests/install/fresh/`). Not tried there: Windows 10, an account without administrator rights, a real login after a log out (the Run entry is started by hand), Smart App Control, and a proxy.

**In a git checkout the postinstall does nothing** (`scripts/run-lifecycle.mjs`): `npm ci` there would replace and restart the pi-web of whoever works on it. A checkout is a package folder with `.git`. The only exception is a clone that `pi install git:...` makes, and all of this must be true for it:

- `.git` is a folder, not the file of a worktree.
- npm runs with the settings that pi gives it: `npm install --omit=dev --legacy-peer-deps`. `npm ci` never installs the program.
- It is where pi clones to: `git/HOST/OWNER/REPO` or `tmp/extensions/git-HOST/HASH/OWNER/REPO` in the agent folder, or `.pi/git/HOST/OWNER/REPO` in a project.

In doubt nothing is installed. So `pi install git:...` brings no program when pi's `npmCommand` is pnpm, bun or another tool, when `PI_CODING_AGENT_DIR` is a relative path, or when a project's `.pi` is a link to a folder with another name. **A plain `npm install` in pi's clone can still install:** the script sees npm's settings, not who set them. `legacy-peer-deps=true` in an `.npmrc` together with `omit=dev` there, or with `NODE_ENV=production`, looks the same as pi. To work in such a clone, use `npm install --ignore-scripts`. A copy of the source without `.git` still runs the installer.

The installer first copies the new program beside the old one, and only then stops pi-web and exchanges them. So with a full disk, or without write access, the old program stays and goes on running. Every error ends the installer with a status other than 0 and with the version that is installed. `install.ps1` stops pi-web first, but puts the old program back and starts it again.

**The installers say "Done" only when the new pi-web answers.** They wait up to 30 seconds for `pi-web-state.json` (on Windows readable since the lock is on a byte behind its end) with the new version and for an answer on its port; a request for a token counts. Otherwise they say that it is installed but does not answer, and show its last lines on Linux or name the log. That is no error for npm, which would take the package away again. An update from inside pi-web does not wait: it restarts afterwards.

**Two services can run pi-web:** `pi-web.service` or `com.pi-web`, from its own installer, and `pi-remote-control.service` or `com.piremotecontrol.pi-web`, which the setup command of the [piremotecontrol website](../architecture/remote-control.md) makes when there is no pi-web yet. pi-web restarts the one whose main process it is (`serviceOf` in `internal/app/service_status.go`), and `/pi-web start`, `stop` and `restart` use the one that runs this agent folder's pi-web, else the one there is (`piWebService` in the extension). `install.sh` keeps the website's service if it starts the same program, and makes no second one (`choose_service`). A service that runs another pi-web is left alone.

On macOS the installer unloads the service `com.pi-web` before it replaces the program. launchd then no longer knows it, so the installer waits until the service is gone, for up to 30 seconds, and loads it again when it ends, also after an error. If pi-web ran before and cannot be loaded, the installer fails and names the command that starts it.

**The installers check the program before they stop or replace anything** (`check_download`, `Assert-Download`). On a wrong or missing checksum they fail and the old program stays.

| Installer from | Checksum from | Notices |
|---|---|---|
| The npm package | `checksums.txt` in the package, written by the release workflow from the build | A bad download, and a program exchanged on the GitHub release afterwards |
| `curl \| bash`, `irm \| iex`, a git checkout | GitHub's own digest of the file, which every release has | A bad download only: GitHub counts it again for an exchanged file |

Neither helps when the workflow, the tag or the npm package itself is taken over, and nothing checks an installer that is piped from GitHub. Packages up to beta.52 bring their own older installer, which checks nothing.

### The checked update

`/api/update` (`internal/app/checked_update.go`) serves Settings and a hub. It prepares the update in a folder `.pi-web-update-…` in pi's `npm` folder, where neither pi nor npm looks:

**An update keeps the npm package it came from** (`installedPackageName`): the entry in pi's settings decides, without one the package folder that is there, and pi-web when there are both or none. The version check asks npm about the same package. If the settings name the other package by the time of the exchange, nothing is exchanged. From then on only the name in the record counts, also at the next start; a record without a name is of a version that knew only pi-web, and one with an unknown name is left for a person. `package add` follows the same rule.

1. npm plans the update there. The plan names the version and SHA-512 of the package, and of everything it needs. An older version than the installed program is refused.
2. `internal/provenance` checks npm's proof for exactly this SHA-512, name and version: built by `.github/workflows/release.yml` of `ygncode/pi-web`, from the tag of this version. It asks npm and Sigstore; without an answer nothing is installed. GitHub's numbers of the repository and its owner count too, so somebody who takes over an old name is refused.
3. npm installs the plan there, without running scripts, and refuses other bytes than planned. All that pi-web needs goes inside its own package folder (`--install-strategy=nested`). A package without `checksums.txt` is refused.
4. The package's installer puts the program there and checks it with that list.

Then `exchange()` puts it in place. **npm does not run in pi's folder: the checked package folder itself is moved there.**

- A pi that starts at that moment installs a package that its settings name and that is missing, without any check. So the old and the new folder are swapped in one step (`renameat2`, `renamex_np`), and pi's own lock of `settings.json` is held from before the first change until the end, also while going back. That takes milliseconds; pi waits up to 200.
- Under that lock pi's npm files and package folder must still be as they were when the update began, also if they were missing. The entries of other packages in `package.json` and `package-lock.json` stay as they are. Dependencies that only an older pi-web needed stay until npm cleans up.
- If a step fails, the ones before are undone, each by itself. What somebody else changed meanwhile is left alone. If going back fails, or something wrote into the new package meanwhile (`treeSum`), the files stay in `npm/.pi-web-recovery-…` and the message names the folder. No later update deletes it. The program from before then stays beside the installed one as `.pi-web.pi-web-…`, also named in the message, because it can be a link and the folder has only a copy of what it leads to.
- A link to nothing in place of `settings.json`, `package.json` or `package-lock.json` is refused, because going back could not restore it.
- **An entry with a version or range in pi's settings is refused,** before anything is downloaded; the message names `/pi-web update`. The lock does not help there: pi reads its settings, gives the lock back, and looks at the packages later. A pi that read the old version before the swap would install it again after it. `@beta`, `@latest` and no version are fine.
- A computer that had only the program, as the website's setup command leaves it, gets the package and an entry with `@beta`.

**A record comes first** (`internal/app/exchange.go`). `exchange.json` in the recovery folder names every part with its old copy, and the phase: `prepared`, `changing`, `committed`, `undoing`, `undone`, `final`. Each phase is on disk before what it allows begins, and so are the old copies and the new files. The exchange itself is only renames.

- Going back looks at what is there, so it does not matter where an exchange or an earlier way back stopped. The inodes of program and package tell which side is where, also when an update only repairs the package and both programs have the same bytes. A file system that does not keep them is refused before the download.
- Whoever changes something holds the lock `claim` in that folder: pi-web, then the watcher, or a pi-web that starts.
- A pi-web that starts looks at these folders before schedules, waiting messages or requests (`recoverExchanges` in `recover.go`). An exchange that was cut off goes back. If this process is the new program then, it starts the old one in its place. A complete one becomes final once this version serves.
- If program and package do not belong together and that cannot be repaired, pi-web runs without schedules and waiting messages, and shows the reason at its last update.
- A folder without a record that can be read, or with a file `kept`, is never deleted.

#### Watched updates

An update of this pi-web through `/api/machines/update`, so from Settings → Machines or `pi-web-ctl server update`, also comes back when the new version does not start (`watch.go`). `/api/update` and `/api/restart` alone do not, and neither does an update that another pi-web runs with them.

```
pi-web ── prepares, checks
  ├── starts the watcher: the old program, as `pi-web update-watch FOLDER`
  ├── exchanges, looks once more what runs, gives the claim to the watcher
watcher ── restarts the service; 2 minutes for all of it
  ├── the new version says that it runs: deletes the old files
  └── it does not: stops the service, goes back, starts the old version
```

- The watcher runs before anything is exchanged. If it cannot start, nothing is changed. If pi-web ends before it gave the claim away, the watcher goes back and starts it again. If the watcher ends before it began with the restart, pi-web goes back. If it ends after that, nothing changes under the restart: the new version makes the update final when it starts.
- systemd ends every process of a service with it, so on Linux the watcher is a unit of its own, `pi-web-update-watch`, from `systemd-run --user`. On macOS it is a detached process.
- The new version says that it runs in `ready.json` in the recovery folder, which only this user can write. It first asks itself on its own port for a path that only it knows. The watcher also wants it to be the main process of the service, before and after, and to hold the lock of the state file with its version in it.
- Nothing is changed under a pi-web that cannot be stopped, and nothing is started unless program and package are both the old ones.
- What somebody else wrote into pi's `settings.json` or npm's `package.json` meanwhile stays; only what the update added goes. An entry without its package would make pi install the newest one, unchecked.
- If program and package cannot both be put back, pi-web stays off, and a hub or the website shows it only as offline. The reason is in the watcher's log: `journalctl --user -u pi-web-update-watch` on Linux, `/tmp/pi-web.error.log` on macOS (the service of the website's setup command has no log there). Mostly it is also in the file `kept` of the recovery folder. If pi's settings were locked or the disk was full, nothing was put back yet, and starting pi-web by hand tries again.
- `update-refused.json` lists the versions that did not start. The next start reads it, and the update's result is `rolled_back`.
- Without a service, on Windows, and with an `npmCommand` of the user's own, updates are not watched, as before.

**Limits.** The first time that the new version runs counts: one that stops a minute later does not come back. If the computer goes off after the restart, nobody watches any more, and a version that never starts stays. npm knows nothing of pi's lock: an `npm install` or `pi install` that runs in pi's folder during these milliseconds can still mix with it. **A new version must be able to go back:** what it writes to the database has to stay readable for the version before. A file system that cannot swap folders in one step is refused before the download. The packages that pi-web's extension depends on have a SHA-512 but no proof of where they were built. A takeover of the GitHub repository or its workflow is not noticed.

Both updates respect `npm install-scripts deny`. `/api/update` (`runInstall` in `internal/app/update.go`) also refuses when this process does not run from the place the installer writes to: a standalone install would stay old. The extension leaves source builds and standalone installs alone.

### Adding the package: `pi-web package add`

The website's setup command installs only the program. `pi-web package add` (`internal/app/package_add.go`) adds the pi package to it, with the skill, `pi-web-ctl` and the extension. The entry in pi's settings follows `@beta`. pi-web is not restarted.

- It is the checked update above for **exactly the version of the program that was started**, with the same exchange. There is no argument for another version or source, and no fallback to `pi install`.
- The program is not downloaded. Its SHA-256 must be the one in the package's `checksums.txt`; the package's installer does not run.
- It uses the program and `PI_CODING_AGENT_DIR` it is started with, so it also works in an agent folder other than `~/.pi/agent`. Updates from Settings do not: they are only for the program in `~/.pi/agent/bin` or `PI_WEB_INSTALL_DIR`.
- It is another process than the running pi-web. It stops while an update can still go back, which only pi-web or its watcher may do. If both prepare at the same time, the second exchange notices the first and changes nothing.
- **What a killed `package add` left is put in order before anything newer begins:** every update and every `package add` first finishes or undoes it (`settleUpdates` in `recover.go`), and looks again right before its exchange. Else the next start would go back behind the newer version. Going back also leaves pi's entry and npm's files alone when another package is in place by then.
- An entry for exactly this version becomes `@beta`, and the command says so: the package keeps that version, so a pi that read the old entry has nothing to install. Going back restores it. An entry for any other version is refused, and updates refuse every version.

| Exit status | |
|---|---|
| 0 | Added, or there already. Also when only the old files could not be deleted, which the next run does |
| 1 | It failed, and the package is as before; trying again can help |
| 2 | Wrong arguments |
| 3 | Not possible here: a build that was not published, a changed program, an entry with another version, a newer package, files of an earlier update that somebody has to look at, another `npmCommand`, no npm, a denied installer, Windows. The package is as before |
| 4 | It failed, and not everything could be put back. The message names the folder with the old files; a script must change nothing more |

A script asks `pi-web -package-protocol` first. A pi-web without the command refuses the unknown flag, but would start a server for `pi-web package`.

## Uninstall

`/pi-web uninstall` (`uninstallPiWeb` in `.pi/extensions/pi-web.ts`) asks first, runs `uninstall.sh` or `uninstall.ps1`, and then `pi remove`. It refuses in an rpc session, which it would end, and in a copy that `pi install` did not install.

`pi remove` alone removes the pi package and leaves pi-web running. It calls `npm uninstall`, and npm has no uninstall scripts since version 7. `package.json` must not get one either: npm 6 also runs it on every update. pi-web does not remove itself when the package folder is missing, because an update, a failed install and a standalone install look the same.

`uninstall.sh` stops and removes a service only if it starts the binary being removed, so a second pi-web keeps running. That can be pi-web's own service, that of the [website's](../architecture/remote-control.md) setup command (`pi-remote-control.service`, `com.piremotecontrol.pi-web`), or both. It keeps the database, the sessions, `~/.config/pi-web/env` and the Tailscale Serve address. Both scripts remove `remote.json`, the key for the [piremotecontrol website](../architecture/remote-control.md), unless another pi-web may use it; then they name it.
