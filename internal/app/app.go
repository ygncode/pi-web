package app

import (
	"context"
	"encoding/json"
	"flag"
	"fmt"
	"io/fs"
	"net"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"runtime"
	"syscall"
	"time"

	"pi-web/internal/agentdir"
	"pi-web/internal/auth"
	"pi-web/internal/frontend"
	"pi-web/internal/pikeeper"
	"pi-web/internal/preview"
	"pi-web/internal/remote"
	"pi-web/internal/rpc"
	"pi-web/internal/server"
	"pi-web/internal/sessions"
	"pi-web/internal/ui"
	"pi-web/internal/updater"
	"pi-web/internal/workers"
	"pi-web/web"
)

const defaultPort = "31415"
const tokenEnvVar = "PI_WEB_TOKEN"
const developmentEnvVar = "PI_WEB_DEV"
const headlessEnvVar = "PI_WEB_HEADLESS"

// Main runs the pi-web application. version is supplied by cmd/pi-web so
// release builds can set it with -ldflags "-X main.version=...".
func Main(version string) {
	if len(os.Args) > 1 && os.Args[1] == "remote" {
		os.Exit(remote.Command(os.Args[2:], remoteAgentDirs(runtime.GOOS), os.Stdin, os.Stdout, os.Stderr))
	}
	if len(os.Args) > 1 && os.Args[1] == packageCommand {
		os.Exit(runPackageCommand(os.Args[2:], version, os.Stdout, os.Stderr))
	}
	if len(os.Args) > 1 && os.Args[1] == watchCommand {
		os.Exit(watchUpdate(os.Args[2:]))
	}
	if len(os.Args) > 1 && os.Args[1] == keepCommand {
		os.Exit(runKeeper(os.Args[2:]))
	}
	if startedByLaunchd(runtime.GOOS, os.Getppid()) {
		if home, err := os.UserHomeDir(); err == nil {
			loadEnvFile(home, os.Stderr)
		}
	}
	addProgramFolders()
	port := flag.String("p", defaultPort, "port to listen on")
	hostOverride := flag.String("host", "", "host/IP to bind; defaults to 127.0.0.1")
	open := flag.Bool("o", false, "auto-open browser")
	insecure := flag.Bool("insecure", false, "allow non-loopback bind without "+tokenEnvVar+" (DANGEROUS)")
	headless := flag.Bool("headless", os.Getenv(headlessEnvVar) == "1", "serve no web pages, only what another pi-web needs to use this machine (also "+headlessEnvVar+"=1)")
	showVersion := flag.Bool("version", false, "print version and exit")
	// Asked by the website's setup script before it runs "pi-web remote". A
	// pi-web without remote control refuses the unknown flag and exits, rather
	// than starting a server as it would for "pi-web remote".
	remoteProtocol := flag.Bool("remote-protocol", false, "print the protocol version of 'pi-web remote' and exit")
	// Asked before "pi-web package", for the same reason.
	packageAsked := flag.Bool("package-protocol", false, "print the protocol version of 'pi-web package' and exit")
	flag.Parse()

	if *packageAsked {
		fmt.Println(packageProtocol)
		os.Exit(0)
	}
	if *remoteProtocol {
		fmt.Println(remote.ProtocolVersion)
		os.Exit(0)
	}
	if *showVersion {
		fmt.Println(version)
		os.Exit(0)
	}
	token := os.Getenv(tokenEnvVar)
	if *headless {
		if err := checkHeadless(token, *open); err != nil {
			fmt.Fprintln(os.Stderr, err)
			os.Exit(1)
		}
	}
	developmentMode := os.Getenv(developmentEnvVar) == "1"

	agentDir := agentdir.Path()
	// Before anything else is written there: that would make a wrong folder.
	sessionsDir, err := prepareSessionsDir(agentDir, os.Getenv("PI_CODING_AGENT_DIR"))
	if err != nil {
		fmt.Fprintf(os.Stderr, "pi-web cannot start: %v\n", err)
		os.Exit(1)
	}
	if !*headless {
		if err := seedSoundsDir(agentDir); err != nil {
			fmt.Fprintf(os.Stderr, "failed to seed sounds directory: %v\n", err)
		}
	}
	bindHost := chooseBindHost(*hostOverride)
	tokenRequired := token == "" && !isLoopbackHost(bindHost) && !*insecure
	if tokenRequired {
		fmt.Fprintf(os.Stderr,
			"refusing to bind %s without %s set: anyone reachable on this address could view sessions and drive pi.\n"+
				"  set %s=$(openssl rand -hex 16) to require a token, or pass --insecure to override.\n",
			bindHost, tokenEnvVar, tokenEnvVar)
		os.Exit(1)
	}
	authMiddleware := auth.New(token)
	authMiddleware.AllowHost(bindHost)
	if *insecure {
		authMiddleware.AllowOtherDevices()
		if token == "" {
			go allowTailscaleName(authMiddleware)
		}
	}
	if authMiddleware.Enabled() && !*headless {
		keyPath := filepath.Join(agentdir.WebDir(agentDir), "session-key")
		if err := authMiddleware.LoadSessionKey(keyPath); err != nil {
			fmt.Fprintf(os.Stderr, "browsers have to sign in again after every restart: %v\n", err)
		}
	}

	versionChecker := updater.New(version, installedPackageName)

	var srv *server.Server
	var pis *pikeeper.Client // before the first request, see keepPis
	sinksOf := func(sessionID string) rpc.WorkerSinks {
		return rpc.WorkerSinks{
			SessionID:  sessionID,
			OwnerFile:  srv.OwnerFile(),
			Stream:     func(preview rpc.StreamPreview) { srv.BroadcastChatPreview(sessionID, preview) },
			Run:        func(event rpc.RunEvent) { srv.BroadcastRunEvent(sessionID, event) },
			Compaction: func(compaction workers.Compaction) { srv.BroadcastCompaction(sessionID, compaction) },
			Bash:       func(commands []workers.BashCommand) { srv.BroadcastBash(sessionID, commands) },
			Copies: func(owner string, outcome workers.CopyOutcome, ids []int64, settled func()) {
				srv.SettleCopies(sessionID, owner, outcome, ids, settled)
			},
			Keeper:    pis,
			GiveCopy:  func(owner string, id int64) error { return srv.GiveCopy(sessionID, owner, id) },
			OwnerGone: srv.ReleaseOwner,
		}
	}
	manager := workers.NewManager(func(sessionID, sessionPath string) (workers.ChatWorker, error) {
		return rpc.NewPiWorkerWithStream(sessionPath, sinksOf(sessionID))
	})
	var srvErr error
	srv, srvErr = server.New(server.Deps{
		AgentDir:       agentDir,
		SessionsDir:    sessionsDir,
		Auth:           authMiddleware,
		ChatSender:     manager,
		Cache:          sessions.NewCache(),
		RenderAppShell: ui.RenderAppShell,
		Models: func(ctx context.Context, refresh bool) (json.RawMessage, error) {
			return defaultModelsCache.get(ctx, refresh)
		},
		TailscaleDNS:          tailscaleSelfDNS,
		Updater:               versionChecker,
		RunInstall:            runInstall,
		InstallWatched:        installWatched,
		CanInstallWatched:     canInstallWatched,
		WatchedUpdateProblem:  watchedUpdateProblem,
		RunRestart:            runRestart,
		CanRestart:            runsAsService,
		DisableBackgroundJobs: developmentMode,
		TelegramAPI:           os.Getenv("PI_WEB_TELEGRAM_API"),
		Headless:              *headless,
	})
	if srvErr != nil {
		fmt.Fprintf(os.Stderr, "failed to initialize server: %v\n", srvErr)
		os.Exit(1)
	}

	mux := http.NewServeMux()
	srv.Register(mux)
	if !*headless {
		registerWebAssets(mux, srv, authMiddleware)
	}

	addr := net.JoinHostPort(bindHost, *port)
	url := fmt.Sprintf("http://%s", net.JoinHostPort(bindHost, *port))
	var tailscaleURL string
	var tailscaleServe bool
	if *hostOverride == "" && !authMiddleware.Enabled() {
		// Tailscale Serve proxies the tailnet to this loopback server, and its
		// hostname would be allowlisted for tokenless access below. Without a
		// token that turns a loopback-only deployment into unauthenticated
		// tailnet-wide access to the agent, so stay loopback-only instead.
		fmt.Fprintf(os.Stderr,
			"Tailscale Serve not configured: set %s to publish an HTTPS tailnet endpoint.\n"+
				"  Without a token, pi-web stays loopback-only so tailnet peers cannot reach the agent unauthenticated.\n",
			tokenEnvVar)
	} else if *hostOverride == "" {
		tsCtx, tsCancel := context.WithTimeout(context.Background(), tailscaleConfigureTimeout)
		tsURL, tsOk, tsErr := configureTailscaleServe(tsCtx, *port)
		tsCancel()
		if tsErr == nil && tsOk {
			tailscaleURL = tsURL
			tailscaleServe = true
			authMiddleware.AllowHost(tsURL)
		} else if tsErr != nil {
			if tsCtx.Err() == context.DeadlineExceeded {
				fmt.Fprintf(os.Stderr, "Tailscale Serve timed out after %s; continuing without it\n", tailscaleConfigureTimeout)
			} else {
				fmt.Fprintf(os.Stderr, "Tailscale Serve unavailable: %v\n", tsErr)
			}
		}
	}
	pages := ownAddresses(bindHost, *port, tailscaleURL)
	ui.SetOwnAddresses(pages)
	// Before anything is announced: the address may belong to another program.
	listener, err := net.Listen("tcp", addr)
	if err != nil {
		fmt.Fprintf(os.Stderr, "server error: %v\n", err)
		os.Exit(1)
	}
	fmt.Printf("Pi Web -> %s\n", url)
	if tailscaleURL != "" {
		fmt.Printf("Tailscale HTTPS -> %s\n", tailscaleURL)
	}
	fmt.Printf("Serving from: %s\n", sessionsDir)
	if *headless {
		fmt.Println(headlessNotice(tailscaleURL))
	}
	if developmentMode {
		fmt.Println("Development mode: autonomous jobs disabled")
	}
	if authMiddleware.Enabled() {
		fmt.Println("Auth: enabled (set PI_WEB_TOKEN to require token)")
	} else {
		fmt.Printf("Auth: disabled — set %s to require a token for access.\n", tokenEnvVar)
		if ip := net.ParseIP(bindHost); isLoopbackHost(bindHost) || (ip != nil && ip.IsUnspecified()) {
			go func() {
				ctx, cancel := context.WithTimeout(context.Background(), tailscaleConfigureTimeout)
				defer cancel()
				fmt.Fprint(os.Stderr, tailscaleWithoutToken(ctx, *port, *insecure))
			}()
		}
	}

	stateFilePath, stateFile, err := writeStateFile(agentDir, version, developmentMode, *headless, bindHost, *port, tailscaleServe, tailscaleURL)
	if err != nil {
		fmt.Fprintf(os.Stderr, "%v\n", err)
		os.Exit(1)
	}
	// Shared with the signal path below, which exits via os.Exit and so does not
	// run deferred functions.
	releaseStateFile := func() {
		// Unlink while this process still owns the lock so an exiting instance
		// cannot remove a successor's newly written state file.
		_ = os.Remove(stateFilePath)
		_ = stateFile.Close()
	}
	defer releaseStateFile()
	// Before any work: the queue and the schedules would start pi with an extension
	// that may not belong to this program.
	var updateProblem error
	if !developmentMode {
		restart, err := recoverExchanges(version, recoverClaimWait)
		if restart {
			fmt.Fprintln(os.Stderr, "update: went back to the version from before, starting it")
			releaseStateFile()
			_ = listener.Close()
			err := startAgain(startedFrom)
			fmt.Fprintf(os.Stderr, "update: %v\n", err)
			os.Exit(1)
		}
		updateProblem = err
	}
	if !developmentMode {
		if err := srv.EnableLocalCLI(); err != nil {
			fmt.Fprintf(os.Stderr, "local pi-web-ctl access unavailable: %v\n", err)
		}
	}
	if !developmentMode && !*headless {
		if err := keepTerminals(srv, agentDir); err != nil {
			fmt.Fprintf(os.Stderr, "terminals end with this pi-web: %v\n", err)
		}
	}
	if !developmentMode {
		var err error
		if pis, err = keepPis(agentDir); err != nil {
			fmt.Fprintf(os.Stderr, "running sessions end with this pi-web: %v\n", err)
		}
	}
	final := func(bool) {}
	if pis != nil {
		final = holdUntilFinal(version, manager.HoldStarts)
		takeOverPis(pis, manager.HoldStarts, func(running []pikeeper.Pi) { srv.TakeOverPis(running, piAdopter{pis, sinksOf}) })
	}
	if updateProblem == nil {
		srv.StartBackgroundJobs()
	} else {
		fmt.Fprintf(os.Stderr, "update: %v. Schedules and waiting messages are paused until then.\n", updateProblem)
	}
	srv.ResumeMachineUpdate(updateProblem, func(ctx context.Context) { waitUntilFinal(ctx, version) })
	previews := newPreviews(agentDir, *port, developmentMode, tailscaleServe, authMiddleware, pages)
	if err := previews.Restore(); err != nil {
		fmt.Fprintf(os.Stderr, "previews: %v\n", err)
	}
	if !*headless {
		srv.SetPreviews(previews)
	} else if previews.IsOn() {
		// There is no page to open or close one, but an earlier run with pages
		// may have left addresses.
		if err := previews.Switch(false); err != nil {
			fmt.Fprintf(os.Stderr, "previews: %v\n", err)
		}
	}

	if *open {
		go func() {
			time.Sleep(300 * time.Millisecond)
			openBrowser(url)
		}()
	}

	warmModelsCache()

	handler := server.CompressResponses(mux)
	check := newSelfCheck(handler)
	httpServer := newHTTPServer(addr, check, srv.EndStreams)

	// signal.NotifyContext would hide which signal arrived, and returning
	// normally afterwards made a SIGTERM kill indistinguishable from a clean
	// quit in launchd's "last exit code = 0" (#119). Name the signal and exit
	// 128+signum so a supervisor can tell the two apart.
	signals := make(chan os.Signal, 1)
	signal.Notify(signals, os.Interrupt, syscall.SIGTERM)
	defer signal.Stop(signals)

	ctx, cancelCtx := context.WithCancel(context.Background())
	defer cancelCtx()

	go versionChecker.Start(ctx)
	go remote.NewClient(remote.ConfigPath(agentDir), remoteMachine{srv, handler}, version).Run(ctx)

	shutdownCode := make(chan int, 1)
	go func() {
		sig := <-signals
		fmt.Fprintf(os.Stderr, "shutting down: received %s\n", sig)
		manager.Leave()
		cancelCtx()
		shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		previewsClosed := make(chan struct{})
		go func() {
			defer close(previewsClosed)
			if err := previews.Shutdown(shutdownCtx); err != nil {
				fmt.Fprintf(os.Stderr, "previews: %v\n", err)
			}
		}()
		_ = httpServer.Shutdown(shutdownCtx)
		<-previewsClosed
		srv.Shutdown()
		_ = manager.Close()
		releaseStateFile()
		code := 0
		if num, ok := sig.(syscall.Signal); ok {
			code = 128 + int(num)
		}
		shutdownCode <- code
	}()

	if !developmentMode {
		go func() { final(finishCommitted(check, listener.Addr(), version)) }()
	}
	serveErr := httpServer.Serve(listener)
	if serveErr != nil && serveErr != http.ErrServerClosed {
		fmt.Fprintf(os.Stderr, "server error: %v\n", serveErr)
		os.Exit(1)
	}
	// ErrServerClosed only reaches here via the signal handler above, which is
	// the sole Shutdown caller; wait so cleanup is not cut short by exiting.
	os.Exit(<-shutdownCode)
}

// registerWebAssets installs what the pages load and connects them to the
// server's settings.
func registerWebAssets(mux *http.ServeMux, srv *server.Server, middleware *auth.Middleware) {
	ui.SetThemeProvider(srv.ThemeSetting)
	ui.SetUserThemesProvider(srv.UserThemes)
	ui.SetThemeCSSProvider(srv.ThemeCSS)
	ui.SetFontProvider(srv.FontStyles)
	ui.SetLocaleProvider(srv.LocaleSettings)

	ui.RegisterPWAHandlers(mux, preview.SignedInBy(middleware))
	dfs := web.DistFS()
	texts, err := fs.ReadFile(dfs, frontend.SignInTexts)
	if err == nil {
		err = ui.SetSignInTexts(texts)
	}
	if err != nil {
		fmt.Fprintf(os.Stderr, "WARNING: the sign-in page is only in English: %v\n", err)
	}
	if scripts, err := frontend.LoadScripts(dfs, frontend.AppEntry); err == nil {
		for _, script := range scripts {
			if script.Entry == frontend.AppEntry {
				ui.SetAppScriptPath(script.Path)
			}
			mux.HandleFunc(script.Path, frontend.ServeJS(script.JS, true))
		}
		// Serve all other hashed assets (lazy chunks, runtime) from the embed FS.
		mux.HandleFunc("/static/assets/", frontend.ServeStaticAssets(dfs))
	} else {
		fmt.Fprintf(os.Stderr, "WARNING: failed to load Vite frontend scripts: %v (frontend JS will be unavailable)\n", err)
	}
}

// remoteMachine is what the piremotecontrol line uses of this pi-web.
type remoteMachine struct {
	*server.Server
	handler http.Handler
}

func (m remoteMachine) Handler() http.Handler { return m.handler }
