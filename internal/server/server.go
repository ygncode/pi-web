// Package server hosts the HTTP layer for pi-web: handlers, SSE plumbing,
// the file watcher that drives reload events, and the per-session chat worker
// orchestration. main.go wires concrete dependencies (renderers, model list,
// auth) and registers the routes.
package server

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"sync"
	"sync/atomic"
	"time"

	"pi-web/internal/agentdir"
	"pi-web/internal/auth"
	"pi-web/internal/chatqueue"
	"pi-web/internal/control"
	"pi-web/internal/insights"
	"pi-web/internal/machines"
	"pi-web/internal/ownerlock"
	"pi-web/internal/preview"
	"pi-web/internal/render"
	"pi-web/internal/rpc"
	"pi-web/internal/schedules"
	"pi-web/internal/sessions"
	"pi-web/internal/swarms"
	"pi-web/internal/terminal"
	"pi-web/internal/updater"

	_ "modernc.org/sqlite"
)

// globalSessID is the sentinel SSE topic for events that are not tied to a
// specific session — e.g. a new session file appearing on disk. The index
// page subscribes to this so it can refresh when new sessions show up.
const globalSessID = "__all__"

// Deps groups everything the server needs that lives outside this package:
// rendering (which depends on embedded templates in package main), the model
// list (which depends on a process-wide cache), and the chat sender (which
// owns rpc workers).
type Deps struct {
	AgentDir       string
	SessionsDir    string
	Auth           *auth.Middleware
	ChatSender     ChatSender
	Cache          *sessions.Cache
	RenderAppShell func(w io.Writer, bootstrap string) error
	// Models returns pi's get_available_models payload; refresh asks pi again
	// instead of serving the cached list.
	Models func(ctx context.Context, refresh bool) (json.RawMessage, error)
	Now    func() time.Time
	// TailscaleDNS returns this machine's MagicDNS name. Optional; without it
	// the machine is named after its OS hostname.
	TailscaleDNS func(ctx context.Context) (string, error)
	// Updater reports current/latest version + changelog. Optional; when nil
	// the version endpoints are not registered.
	Updater *updater.Checker
	// RunInstall installs the latest pi-web package (e.g. `pi install ...`).
	// Optional; when nil /api/update responds 503.
	RunInstall func(ctx context.Context) error
	// InstallWatched installs an update of this pi-web and restarts into it. The old
	// version comes back when the new one does not answer. agreed is asked right
	// before the restart. It returns nil only when this process is about to end. With
	// only it installs this version, or ErrOtherRelease.
	InstallWatched func(ctx context.Context, only SettledRelease, agreed func(version string) error) error
	// CanInstallWatched is false where that does not work.
	CanInstallWatched func() bool
	// WatchedUpdateProblem is why the website can start no update here, or empty.
	WatchedUpdateProblem func() string
	// RunRestart restarts the pi-web service (detached) so the new binary
	// takes over. Optional; when nil /api/restart responds 503.
	RunRestart func() error
	// CanRestart reports whether a service starts pi-web again after RunRestart.
	// Optional; nil or an error means that is unknown.
	CanRestart func() (bool, error)
	// DisableBackgroundJobs keeps the development server from duplicating the
	// installed server's scheduler, queue drainer, auto-titles, and pushes.
	DisableBackgroundJobs bool
	// Headless serves only the API, for a machine used through a hub.
	Headless bool
}

// Server holds runtime state — connected SSE clients and last-seen modtimes
// per session file. Construct via New; register HTTP routes via Register.
type Server struct {
	settingChanges        settingChanges
	agentDir              string
	sessionsDir           string
	clients               []*sseClient
	clientsMu             sync.RWMutex
	fileMod               map[string]time.Time
	fileSize              map[string]int64        // last-seen size, guarded by fileModMu
	ownWrite              map[string][2]fileStamp // the last two, see noteOwnWrite
	fileModMu             sync.RWMutex
	chatSender            ChatSender
	cache                 *sessions.Cache
	archiveCache          *sessions.Cache
	insights              *insights.Store
	auth                  *auth.Middleware
	now                   func() time.Time
	renderAppShell        func(w io.Writer, bootstrap string) error
	models                func(ctx context.Context, refresh bool) (json.RawMessage, error)
	lastKnown             map[string]struct{} // session ids currently broadcast as running
	lastKnownMu           sync.Mutex
	withoutResponse       map[string]bool              // busy periods with only a manual compaction or a shell command; guarded by lastKnownMu
	compactTimeout        time.Duration                // 0 = defaultCompactTimeout
	lastStatusRead        map[string]sessionStatusFile // last complete session-status file per session
	statusReadMu          sync.Mutex
	copiesMu              sync.Mutex // see settleCopiesOf
	stoppedSends          stoppedSends
	owner                 *ownerlock.Owner
	push                  *PushManager
	runEnds               *runEnds
	machinePushChange     chan struct{} // buffered by one, see machinePushesChanged
	stopCh                chan struct{}
	stopOnce              sync.Once
	wg                    sync.WaitGroup
	taskMu                sync.Mutex
	taskCtx               context.Context
	taskCancel            context.CancelFunc
	stopping              bool
	streamCtx             context.Context // done once endStreams is called
	endStreams            context.CancelFunc
	db                    *sql.DB
	schedules             *schedules.Store
	chatQueue             *chatqueue.Store
	queueDrainer          *queueDrainer
	swarms                *swarms.Store
	control               *control.Store
	controlOut            controlNewsOut
	controlIn             *controlNewsIn
	controlCallers        controlCallers
	leftMu                sync.Mutex // see startFrom
	sessionEnds           sessionEnds
	awayOff               sync.Map // machine id → when it did not answer, see awaySessions
	awayEnds              sync.Map // awayKey → awayEnd
	awaySigns             sync.Map // machine id → chan struct{}, see lookAtMachine
	websiteNames          sync.Map // id of a computer at the website → its name
	websiteAsks           sync.Map // key of such a computer → chan struct{}, see askThroughWebsite
	websiteSeen           websiteSeen
	orderLocks            sync.Map   // machine id → *sync.Mutex, see orderLock
	ordersHereMu          sync.Mutex // one order at a time, see followOrder
	allowancesMu          sync.Mutex
	allowances            map[string]machineAllowance // by machine id, see mayTell
	swarmTold             swarmTold
	room                  swarmRoom
	machines              *machines.Registry
	tailscaleDNS          func(ctx context.Context) (string, error)
	tailscaleName         atomic.Pointer[string] // first label of tailscaleDNS, once known
	previews              *preview.Manager
	piReady               atomic.Bool // last answer of hasUsableModel
	updater               *updater.Checker
	runInstall            func(ctx context.Context) error
	installWatched        func(ctx context.Context, only SettledRelease, agreed func(version string) error) error
	canInstallWatched     func() bool
	watchedUpdateProblem  func() string
	runRestart            func() error
	canRestart            func() (bool, error)
	updateMu              sync.Mutex // serializes installs
	machineUpdate         machineUpdateState
	websiteUpdates        websiteUpdates
	autoUpdates           autoUpdates
	scratchpadWritersMu   sync.Mutex
	scratchpadWriters     map[string]scratchpadWriter // by project path
	mcpConfigMu           sync.Mutex                  // serializes read-modify-write of <agentDir>/mcp.json
	disableBackgroundJobs bool
	jobsStarted           bool // guarded by taskMu
	headless              bool
	pagePreviews          pagePreviews
	localCLIKey           string

	// fileWalk caches bounded directory listings per cwd for the @mention
	// autocomplete so rapid keystrokes reuse a single filesystem walk.
	fileWalk     *fileWalkCache
	fileWalkOnce sync.Once

	// Metrics dashboard (see metrics.go) and auto-title bookkeeping (see
	// auto_title.go), grouped so each subsystem owns its own fields + lock.
	metrics     metricsState
	systemUsage systemUsageMeter
	autoTitle   autoTitleState
	nameLocks   sync.Map // session ID to *sync.Mutex, see lockName

	terminals *terminal.Manager

	// index numbers live session-list changes (see session_index.go).
	index sessionIndex
}

// metricsState backs the metrics dashboard. startedAt drives process uptime;
// sampler is swappable for tests; cpuLast holds per-PID CPU baselines for
// delta-based %CPU (guarded by cpuMu).
type metricsState struct {
	startedAt time.Time
	sampler   processSampler
	cpuMu     sync.Mutex
	cpuLast   map[int]cpuMark
}

// autoTitleState guards auto-titling against re-titling loops and clobbering
// user-set names.
type autoTitleState struct {
	mu        sync.Mutex
	inFlight  map[string]bool
	name      map[string]string // sessID -> the title pi-web last set
	count     map[string]int    // sessID -> user-msg count at last titling
	userOwned map[string]bool   // sessID -> user named it; never auto-title
}

func New(deps Deps) (*Server, error) {
	now := deps.Now
	if now == nil {
		now = time.Now
	}
	agentDir := deps.AgentDir
	if agentDir == "" {
		agentDir = agentdir.Path()
	}

	if err := os.MkdirAll(agentDir, 0755); err != nil {
		return nil, fmt.Errorf("create agent directory %s: %w", agentDir, err)
	}

	owner, err := ownerlock.New(filepath.Join(agentdir.WebDir(agentDir), "owners"))
	if err != nil {
		return nil, fmt.Errorf("lock for messages on their way to pi: %w", err)
	}
	db, err := initDB(agentDir)
	if err != nil {
		owner.Close()
		return nil, err
	}

	taskCtx, taskCancel := context.WithCancel(context.Background())
	streamCtx, endStreams := context.WithCancel(context.Background())
	s := &Server{
		agentDir:              agentDir,
		sessionsDir:           deps.SessionsDir,
		clients:               make([]*sseClient, 0),
		fileMod:               make(map[string]time.Time),
		fileSize:              make(map[string]int64),
		chatSender:            deps.ChatSender,
		cache:                 deps.Cache,
		archiveCache:          sessions.NewCache(),
		auth:                  deps.Auth,
		now:                   now,
		renderAppShell:        deps.RenderAppShell,
		models:                deps.Models,
		lastKnown:             make(map[string]struct{}),
		runEnds:               newRunEnds(now),
		machinePushChange:     make(chan struct{}, 1),
		stopCh:                make(chan struct{}),
		taskCtx:               taskCtx,
		taskCancel:            taskCancel,
		streamCtx:             streamCtx,
		endStreams:            endStreams,
		db:                    db,
		schedules:             schedules.NewStore(db),
		chatQueue:             chatqueue.NewStore(db),
		swarms:                swarms.NewStore(db, now),
		control:               control.NewStore(db, now),
		insights:              insights.NewStore(db),
		controlOut:            controlNewsOut{added: make(chan struct{})},
		controlIn:             newControlNewsIn(),
		machines:              machines.NewRegistry(filepath.Join(agentdir.WebDir(agentDir), "machines.json")),
		tailscaleDNS:          deps.TailscaleDNS,
		updater:               deps.Updater,
		runInstall:            deps.RunInstall,
		installWatched:        deps.InstallWatched,
		canInstallWatched:     deps.CanInstallWatched,
		watchedUpdateProblem:  deps.WatchedUpdateProblem,
		websiteUpdates:        websiteUpdates{poll: 2 * time.Second, settle: 10 * time.Second},
		autoUpdates:           autoUpdates{path: filepath.Join(agentdir.WebDir(agentDir), "auto-update.json"), busyAt: now()},
		runRestart:            deps.RunRestart,
		canRestart:            deps.CanRestart,
		machineUpdate:         machineUpdateState{returnLimit: defaultMachineReturnLimit, returnPoll: defaultMachineReturnPoll},
		disableBackgroundJobs: deps.DisableBackgroundJobs,
		headless:              deps.Headless,
		index:                 sessionIndex{epoch: newSessionIndexEpoch()},
		metrics: metricsState{
			startedAt: now(),
			cpuLast:   make(map[int]cpuMark),
		},
		autoTitle: autoTitleState{
			inFlight:  make(map[string]bool),
			name:      make(map[string]string),
			count:     make(map[string]int),
			userOwned: make(map[string]bool),
		},
	}
	// The development server shares the installed one's files and must not take
	// over its update.
	if !s.disableBackgroundJobs {
		s.machineUpdate.path = filepath.Join(agentdir.WebDir(agentDir), "machine-update.json")
	}
	s.terminals = terminal.NewManager(s.notifyTerminalsChanged)
	s.schedules.Now = now
	s.swarms.NewRules = s.swarmRules
	s.chatQueue.Now = now
	s.owner = owner
	s.chatQueue.Owner = owner.ID
	if s.headless {
		// No push either: browsers subscribed before the switch would get
		// links to pages that are gone.
		s.auth.RequireHeaderToken()
	} else if pm, err := NewPushManager(agentDir); err != nil {
		fmt.Fprintf(os.Stderr, "push notifications unavailable: %v\n", err)
	} else {
		s.push = pm
		pm.onChange = s.machinePushesChanged
	}
	s.watchFiles()
	if err := s.startSessionStatusWatcher(); err != nil {
		fmt.Fprintf(os.Stderr, "session-status watcher unavailable: %v\n", err)
	}
	s.wg.Add(1)
	go func() {
		defer s.wg.Done()
		s.runStatusSweeper(s.stopCh, time.Second)
	}()
	if !s.disableBackgroundJobs {
		s.queueDrainer = newQueueDrainer(s)
	}
	return s, nil
}

// OwnerFile is for the pis of this pi-web, which hold it open until they end.
func (s *Server) OwnerFile() *os.File { return s.owner.File() }

// StartBackgroundJobs starts what works on the shared files without a request: schedules,
// the queue, and messages left by a pi-web that has ended. Only for the one pi-web that
// has the port and the lock: a second one would take the running one's messages. Call it
// before serving requests.
func (s *Server) StartBackgroundJobs() {
	if s.disableBackgroundJobs {
		return
	}
	s.taskMu.Lock()
	defer s.taskMu.Unlock()
	if s.stopping || s.jobsStarted {
		return
	}
	s.jobsStarted = true
	if s.cache != nil {
		// Reading all session files takes a while, and the first page waits for it. A stop
		// does not wait for this: it only fills the memory.
		go func() { _, _ = s.loadSummaries() }()
	}
	// The requests that reserved them ended with the pi-web before.
	if err := s.swarms.GiveBackAll(); err != nil {
		fmt.Fprintf(os.Stderr, "places in swarms: %v\n", err)
	}
	if err := s.swarms.CloseOpenStarts(); err != nil {
		fmt.Fprintf(os.Stderr, "starts for other computers: %v\n", err)
	}
	if err := s.swarms.NoteAllUnsureStarts(); err != nil {
		fmt.Fprintf(os.Stderr, "starts on other machines: %v\n", err)
	}
	if err := s.swarms.NoteAllRunsOver(); err != nil {
		fmt.Fprintf(os.Stderr, "pauses in swarms: %v\n", err)
	}
	s.wg.Add(4)
	go func() {
		defer s.wg.Done()
		s.followControlLeft(s.stopCh)
	}()
	go func() {
		defer s.wg.Done()
		s.followAutoUpdates(s.stopCh)
	}()
	go func() {
		defer s.wg.Done()
		others, err := s.chatQueue.OtherOwners()
		if err == nil {
			s.owner.RemoveEnded(func(id string) bool { return others[id] != nil })
		}
		s.settleCopiesOfOthers(s.stopCh)
	}()
	go func() {
		defer s.wg.Done()
		s.runScheduler(s.stopCh, scheduleTickInterval)
	}()
	// Autonomous queue drainer: drains chat_queue items into the worker even
	// when nobody has the session open in a browser. Stop in Shutdown.
	s.queueDrainer.start()
	s.wg.Add(1)
	go func() {
		defer s.wg.Done()
		s.followMachineRuns(s.taskCtx)
	}()
}

// initDB opens the SQLite database and creates the schema. Any failure is
// returned so the server refuses to start rather than running with a
// half-initialized database that fails opaquely on first use.
func initDB(agentDir string) (*sql.DB, error) {
	dbPath := filepath.Join(agentDir, "pi-web.sqlite")
	db, err := sql.Open("sqlite", dbPath)
	if err != nil {
		return nil, fmt.Errorf("open sqlite database: %w", err)
	}
	// SQLite allows only one writer at a time; multiple pooled connections
	// racing to write surface as "database is locked" errors (e.g. concurrent
	// annotation writes). Serialize on a single connection so writes queue
	// instead of failing.
	db.SetMaxOpenConns(1)
	// WAL mode lets readers and the (single) writer make progress concurrently,
	// which keeps GET /api/chat/queue snappy when the autonomous drainer is
	// holding the write half. busy_timeout is the small safety net for the rare
	// schema/migration-time write contention.
	if _, err := db.Exec(`PRAGMA journal_mode=WAL`); err != nil {
		db.Close()
		return nil, fmt.Errorf("enable WAL: %w", err)
	}
	if _, err := db.Exec(`PRAGMA busy_timeout=5000`); err != nil {
		db.Close()
		return nil, fmt.Errorf("set busy_timeout: %w", err)
	}
	// Deleted text, such as a request of another computer, is also gone from the file.
	if _, err := db.Exec(`PRAGMA secure_delete=ON`); err != nil {
		db.Close()
		return nil, fmt.Errorf("set secure_delete: %w", err)
	}

	schema := []struct {
		name string
		stmt string
	}{
		{"scratchpads table", scratchpadsSchema},
		{"scratchpads_replaced table", replacedScratchpadsSchema},
		{"settings table", `CREATE TABLE IF NOT EXISTS settings (
			key        TEXT PRIMARY KEY,
			value      TEXT,
			updated_at DATETIME
		)`},
		{"project_prefs table", projectPrefsSchema},
		{"app_settings table", appSettingsSchema},
		{"btw_sessions table", btwSessionsSchema},
		{"auto_titles table", autoTitlesSchema},
		{"annotations table", annotationsSchema},
		{"annotations index", annotationsIndex},
		{"schedules table", schedules.SchedulesTableDDL},
		{"schedule_runs table", schedules.RunsTableDDL},
		{"schedule_runs schedule index", schedules.RunsScheduleIndexDDL},
		{"schedule_runs session index", schedules.RunsSessionIndexDDL},
		{"review_comments table", reviewCommentsSchema},
		{"review_comments index", reviewCommentsIndex},
		{"chat_queue_items table", chatqueue.ItemsTableDDL},
		{"chat_queue_items index", chatqueue.ItemsSessionIndexDDL},
		{"chat_queue_images table", chatqueue.ImagesTableDDL},
		{"chat_queue_stopped table", chatqueue.StoppedTableDDL},
		{"chat_queue_unsure table", chatqueue.UnsureTableDDL},
		{"chat_queue_sent table", chatqueue.SentTableDDL},
		{"chat_queue_source table", chatqueue.SourceTableDDL},
		{"chat_queue_state table", chatqueue.StateTableDDL},
		{"control_log table", control.LogTableDDL},
		{"insights_sessions table", insights.TableDDL},
		{"control_users table", control.UsersTableDDL},
		{"control_left table", control.LeftTableDDL},
		// From the form that asked for each piece of work, which nobody could switch on.
		{"old control tables", "DROP TABLE IF EXISTS control_jobs; DROP TABLE IF EXISTS control_sessions"},
		{"swarms table", swarms.SwarmsTableDDL},
		{"swarm_nodes table", swarms.NodesTableDDL},
		{"swarm_away table", swarms.AwayTableDDL},
		{"swarm_options table", swarms.OptionsTableDDL},
		{"swarm_rules table", swarms.RulesTableDDL},
		{"swarm_rules_due table", swarms.RulesDueTableDDL},
		{"swarm_reported table", swarms.ReportedTableDDL},
		{"swarm_holds table", swarms.HoldsTableDDL},
		{"swarm_held_reports table", swarms.HeldReportsTableDDL},
		{"swarm_report_runs table", swarms.ReportRunsTableDDL},
		{"swarm_waiting table", swarms.WaitingTableDDL},
		{"swarm_paused table", swarms.PausedTableDDL},
		{"swarm_interrupted table", swarms.InterruptedTableDDL},
		{"swarm_paused_here table", swarms.PausedHereTableDDL},
		{"swarm_guests table", swarms.GuestsTableDDL},
		{"swarm_guest_computers table", swarms.GuestComputersTableDDL},
		{"swarm_guest_levels table", swarms.GuestLevelsTableDDL},
		{"swarm_away_below table", swarms.AwayBelowTableDDL},
		{"swarm_ends_over table", swarms.EndsOverTableDDL},
		{"swarm_starts table", swarms.StartsTableDDL},
		{"swarm_unsure_starts table", swarms.UnsureStartsTableDDL},
		{"swarm_away_orders table", swarms.OrdersTableDDL},
		{"swarm_pressed_orders table", swarms.PressedOrdersTableDDL},
		{"swarm_order_numbers table", swarms.OrderNumbersTableDDL},
		{"swarm_orders_here table", swarms.OrdersHereTableDDL},
		{"swarm_nodes session index", swarms.NodesSessionIndexDDL},
	}
	// One transaction, because every commit waits for the disk. IMMEDIATE, so that
	// busy_timeout applies when another pi-web is writing. The pool has a single
	// connection, so all of these run on it.
	if _, err := db.Exec(`BEGIN IMMEDIATE`); err != nil {
		db.Close()
		return nil, fmt.Errorf("begin schema: %w", err)
	}
	for _, s := range schema {
		if _, err := db.Exec(s.stmt); err != nil {
			db.Close()
			return nil, fmt.Errorf("create %s: %w", s.name, err)
		}
	}
	if _, err := db.Exec(`COMMIT`); err != nil {
		db.Close()
		return nil, fmt.Errorf("commit schema: %w", err)
	}
	migrateLegacyBtwSession(db)
	return db, nil
}

// Shutdown stops background goroutines and waits for them to exit.
// Idempotent and safe to call from any goroutine.
func (s *Server) Shutdown() {
	s.stopOnce.Do(func() {
		s.taskMu.Lock()
		s.stopping = true
		if s.taskCancel != nil {
			s.taskCancel()
		}
		if s.stopCh != nil {
			close(s.stopCh)
		}
		jobsStarted := s.jobsStarted
		s.taskMu.Unlock()
		if jobsStarted {
			s.queueDrainer.stop()
		}
		if s.terminals != nil {
			s.terminals.Close()
		}
		s.wg.Wait()
		if s.db != nil {
			s.db.Close()
		}
		if s.owner != nil {
			s.owner.Close()
		}
	})
}

// EndStreams ends every open event stream, and any opened later. A stream has no
// end of its own, so http.Server.Shutdown would wait for it until its deadline.
func (s *Server) EndStreams() { s.endStreams() }

// endingStream makes EndStreams end the requests of handler.
func (s *Server) endingStream(handler http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithCancel(r.Context())
		defer cancel()
		defer context.AfterFunc(s.streamCtx, cancel)()
		handler(w, r.WithContext(ctx))
	}
}

// startTask starts side-effecting background work owned by the server. Shutdown
// prevents new tasks, cancels the shared context, and waits for accepted tasks
// before closing SQLite.
func (s *Server) startTask(task func(context.Context)) bool {
	s.taskMu.Lock()
	if s.stopping {
		s.taskMu.Unlock()
		return false
	}
	if s.taskCtx == nil {
		s.taskCtx, s.taskCancel = context.WithCancel(context.Background())
	}
	ctx := s.taskCtx
	s.wg.Add(1)
	s.taskMu.Unlock()

	go func() {
		defer s.wg.Done()
		task(ctx)
	}()
	return true
}

// Register installs every HTTP handler on mux, wrapped with the auth
// middleware from Deps.
func (s *Server) Register(mux *http.ServeMux) {
	mux.HandleFunc("/api/session", s.auth.Wrap(s.handleApiSession))
	mux.HandleFunc("/api/session/raw", s.auth.Wrap(s.handleApiSessionRaw))
	mux.HandleFunc("/api/sessions", s.auth.Wrap(s.handleApiSessions))
	mux.HandleFunc("/api/chat", s.auth.Wrap(s.handleChat))
	mux.HandleFunc("/api/chat/cancel", s.auth.Wrap(s.handleCancelChat))
	mux.HandleFunc("/api/bash", s.auth.Wrap(s.handleBash))
	mux.HandleFunc("/api/bash/stop", s.auth.Wrap(s.handleStopBash))
	mux.HandleFunc("/api/compact", s.auth.Wrap(s.handleCompact))
	mux.HandleFunc("/api/set-model", s.auth.Wrap(s.handleSetModel))
	mux.HandleFunc("/api/set-thinking-level", s.auth.Wrap(s.handleSetThinkingLevel))
	mux.HandleFunc("/api/models", s.auth.Wrap(s.handleAvailableModels))
	mux.HandleFunc("/api/worker-status", s.auth.Wrap(s.handleWorkerStatus))
	mux.HandleFunc("/api/extension-status/dismiss", s.auth.Wrap(s.handleDismissExtensionStatus))
	mux.HandleFunc("/api/commands", s.auth.Wrap(s.handleCommands))
	mux.HandleFunc("/events", s.auth.Wrap(s.endingStream(s.handleEvents)))
	mux.HandleFunc(runEndsPath, s.auth.Wrap(s.endingStream(s.handleRunEnds)))
	mux.HandleFunc("/api/new-session", s.auth.Wrap(s.handleNewSession))
	mux.HandleFunc(machines.StartPath, s.auth.Wrap(s.handleSwarmStart))
	mux.HandleFunc(machines.PausePath, s.auth.Wrap(s.handlePauseSession))
	mux.HandleFunc("/api/swarm", s.getPostHandler(s.handleSwarm, s.handleSwarm))
	mux.HandleFunc("/api/swarm-rules", s.getPostHandler(s.handleSwarmRules, s.handleSwarmRules))
	mux.HandleFunc("/api/fork-session", s.auth.Wrap(s.handleApiForkSession))
	mux.HandleFunc("/api/clone-session", s.auth.Wrap(s.handleApiCloneSession))
	mux.HandleFunc("/api/rename-session", s.auth.Wrap(s.handleRenameSession))
	mux.HandleFunc("/api/label-session", s.auth.Wrap(s.handleLabelSessionEntry))
	mux.HandleFunc("/api/recent-locations", s.auth.Wrap(s.handleRecentLocations))
	mux.HandleFunc("/api/archive", s.getPostHandler(s.handleApiArchive, s.handleUpdateArchive))
	mux.HandleFunc("/api/projects", s.getPostHandler(s.handleApiProjects, s.handleUpdateProject))
	mux.HandleFunc("/api/files", s.auth.Wrap(s.handleApiFiles))
	mux.HandleFunc("/api/project-files", s.auth.Wrap(s.handleProjectFiles))
	mux.HandleFunc("/api/project-file-actions", s.auth.Wrap(s.handleProjectFileActions))
	mux.HandleFunc("/api/shown-files", s.auth.Wrap(s.handleShownFileInfo))
	mux.HandleFunc("/api/shown-file", s.auth.Wrap(s.handleShownFile))
	mux.HandleFunc("/api/page-file", s.auth.Wrap(s.handlePageFile))
	mux.HandleFunc("/api/git/info", s.auth.Wrap(s.handleGitInfo))
	mux.HandleFunc("/api/git/rename-branch", s.auth.Wrap(s.handleGitRenameBranch))
	mux.HandleFunc("/api/git/diff", s.auth.Wrap(s.handleGitDiff))
	mux.HandleFunc("/api/diff/explain", s.auth.Wrap(s.handleDiffExplain))
	mux.HandleFunc("/api/diff/reviews", s.auth.Wrap(s.handleReviewComments))
	mux.HandleFunc("/api/scratchpad", s.getPostHandler(s.handleGetScratchpad, s.handleSaveScratchpad))
	mux.HandleFunc("/api/chat/queue", s.auth.Wrap(s.handleChatQueue))
	mux.HandleFunc("/api/chat/queue/take", s.auth.Wrap(s.handleChatQueueTake))
	mux.HandleFunc("/api/annotations", s.auth.Wrap(s.handleAnnotations))
	mux.HandleFunc("/api/settings", s.getPostHandler(s.handleGetSettings, s.handleSaveSettings))
	mux.HandleFunc("/api/mcp-servers", s.getPostHandler(s.handleGetMcpServers, s.handleUpdateMcpServers))
	mux.HandleFunc("/api/default-model", s.getPostHandler(s.handleGetDefaultModel, s.handleSaveDefaultModel))
	mux.HandleFunc("/api/machine-info", s.auth.Wrap(s.handleMachineInfo))
	mux.HandleFunc("/api/ui", s.auth.Wrap(s.handleChosenUI))
	mux.HandleFunc("/api/ui/machines", s.auth.Wrap(s.handleWebsiteMachines))
	mux.HandleFunc("/api/ui/control", s.auth.Wrap(s.handleControlOthers))
	mux.HandleFunc("/api/ui/control/wait", s.auth.Wrap(s.handleWaitForControl))
	mux.HandleFunc("/api/ui/settings", s.auth.Wrap(s.handleWebsiteSettings))
	mux.HandleFunc("/api/ui/themes", s.auth.Wrap(s.handleWebsiteThemes))
	mux.HandleFunc("/api/control", s.auth.Wrap(s.handleControl))
	mux.HandleFunc("/api/btw", s.auth.Wrap(s.handleGetBtw))
	mux.HandleFunc("/api/btw/new", s.auth.Wrap(s.handleNewBtw))
	mux.HandleFunc("/api/session-index", s.auth.Wrap(s.handleApiSessionIndex))
	mux.HandleFunc("/api/schedules", s.auth.Wrap(s.handleApiSchedules))
	mux.HandleFunc("/api/schedule", s.auth.Wrap(s.handleApiSchedule))
	mux.HandleFunc("/api/schedule/run", s.auth.Wrap(s.handleApiScheduleRun))
	mux.HandleFunc("/api/schedule/runs", s.auth.Wrap(s.handleApiScheduleRuns))
	mux.HandleFunc("/api/insights", s.auth.Wrap(s.handleInsights))
	mux.HandleFunc("/api/insights/totals", s.auth.Wrap(s.handleInsightsTotals))
	mux.HandleFunc("/api/system-usage", s.auth.Wrap(s.handleSystemUsage))
	mux.HandleFunc("/api/metrics", s.auth.Wrap(s.handleMetrics))
	if s.updater != nil {
		mux.HandleFunc("/api/version", s.auth.Wrap(s.handleVersion))
		mux.HandleFunc("/api/check-update", s.auth.Wrap(s.handleCheckUpdate))
		mux.HandleFunc("/api/update", s.auth.Wrap(s.handleUpdate))
		mux.HandleFunc("/api/restart", s.auth.Wrap(s.handleRestart))
		mux.HandleFunc("/api/self-update", s.auth.Wrap(s.handleSelfUpdate))
		mux.HandleFunc("/api/auto-update", s.getPostHandler(s.handleGetAutoUpdate, s.handleChangeAutoUpdate))
	}
	if s.headless {
		s.registerHeadless(mux)
	} else {
		s.registerWeb(mux)
	}
}

// registerWeb installs what only a pi-web with its own pages has: the pages,
// what they load, and control of other machines.
func (s *Server) registerWeb(mux *http.ServeMux) {
	mux.HandleFunc("/", s.auth.Wrap(s.handleIndex))
	mux.HandleFunc("/session", s.auth.Wrap(s.handleSession))
	mux.HandleFunc("/settings", s.auth.Wrap(s.handleSettingsPage))
	mux.HandleFunc("/insights", s.auth.Wrap(s.handleSettingsPage))
	// Public (no auth): the login gate needs the custom palette to theme
	// correctly before the user authenticates. Contents are non-secret color
	// variables only.
	mux.HandleFunc("/custom-themes.css", s.handleCustomThemes)
	mux.HandleFunc("/themes/", s.handleUserThemeCSS)
	mux.HandleFunc("/artifact-preview", s.handleArtifactPreview)
	mux.HandleFunc("/api/page-preview", s.auth.Wrap(s.handleOpenPagePreview))
	// Without auth: the key in the address is the permission.
	mux.HandleFunc("/page/", s.handlePagePreview)
	mux.HandleFunc("/api/themes", s.getPostHandler(s.handleGetThemes, s.handleUpdateThemes))
	mux.HandleFunc("/api/workspace", s.getPostHandler(s.handleGetWorkspace, s.handleSaveWorkspace))
	mux.HandleFunc("/m/", s.auth.Wrap(s.handleMachine))
	mux.HandleFunc("/api/machines", s.auth.Wrap(s.handleMachines))
	mux.HandleFunc("/api/machines/test", s.auth.Wrap(s.handleTestMachine))
	mux.HandleFunc("/api/machines/versions", s.auth.Wrap(s.handleMachineVersions))
	mux.HandleFunc("/api/machines/update", s.auth.Wrap(s.handleMachineUpdate))
	mux.HandleFunc("/api/machines/events", s.auth.Wrap(s.endingStream(s.handleMachineEvents)))
	mux.HandleFunc("/preview-frame", s.auth.Wrap(s.handlePreviewFrame))
	mux.HandleFunc("/api/previews", s.getPostHandler(s.handleGetPreviews, s.handleUpdatePreviews))
	mux.HandleFunc("/api/terminals", s.terminalHandler(s.handleTerminals))
	mux.HandleFunc("/api/terminals/socket", s.terminalHandler(s.handleTerminalSocket))
	mux.HandleFunc("/metrics", s.auth.Wrap(s.handleMetricsPage))
	s.registerPprof(mux)
	if s.push != nil {
		s.push.Register(mux, s.auth.Wrap)
	}
	mux.HandleFunc("/api/this-pi-web", s.auth.Wrap(s.handleThisPiWeb))
	mux.HandleFunc("/api/sounds", s.auth.Wrap(s.handleApiSounds))
	mux.HandleFunc("/sounds/", s.handleSounds)
}

// getPostHandler routes GET to get and POST to post, each wrapped with auth,
// and rejects any other method with 405 (and an Allow header) before auth runs.
func (s *Server) getPostHandler(get, post http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			s.auth.Wrap(get)(w, r)
		case http.MethodPost:
			s.auth.Wrap(post)(w, r)
		default:
			w.Header().Set("Allow", "GET, POST")
			writeJSONError(w, http.StatusMethodNotAllowed, "method not allowed")
		}
	}
}

func (s *Server) loadSummaries() ([]sessions.SessionSummary, error) {
	return s.cache.LoadAll(s.sessionsDir)
}

// ── SSE clients ────────────────────────────────────────────────────────────

type sseClient struct {
	ch     chan string
	sessID string
	mu     sync.Mutex
	queued map[string]bool
	missed bool // an event was dropped; handleEvents resends the snapshots
}

func (s *Server) hasClient(sessID string) bool {
	s.clientsMu.RLock()
	defer s.clientsMu.RUnlock()
	for _, c := range s.clients {
		if c.sessID == sessID {
			return true
		}
	}
	return false
}

func (s *Server) addClient(sessID string) *sseClient {
	c := &sseClient{
		ch:     make(chan string, 16),
		sessID: sessID,
		queued: make(map[string]bool),
	}
	s.clientsMu.Lock()
	s.clients = append(s.clients, c)
	s.clientsMu.Unlock()
	return c
}

// eventKey returns a coalescing key for msg. Events with the same non-empty
// key are deduplicated while pending in a client's channel; an empty key
// means "always deliver, drop on full" (__all__ subscribers get fresh
// snapshots once they catch up, see handleEvents).
func eventKey(msg string) string {
	switch msg {
	case "reload":
		return "reload"
	case "new-session":
		return "new-session"
	}
	return ""
}

func (s *Server) removeClient(target *sseClient) {
	s.clientsMu.Lock()
	filtered := s.clients[:0]
	for _, c := range s.clients {
		if c != target {
			filtered = append(filtered, c)
		}
	}
	s.clients = filtered
	s.clientsMu.Unlock()
	close(target.ch)
}

func (s *Server) BroadcastChatPreview(sessionID string, preview rpc.StreamPreview) {
	if sessionID == "" || sessionID == globalSessID {
		return
	}
	msg, err := formatSSEJSONEvent("chat-preview", preview)
	if err != nil {
		return
	}
	s.broadcast(sessionID, msg)
}

// BroadcastRunEvent tells per-session subscribers (a terminal pi with the
// pi-web extension, an open tab) that a pi-web run started, switched tool, or
// settled. It also updates the running status, so a run's end wakes the queue
// drainer at once, even for a run no file write had announced.
func (s *Server) BroadcastRunEvent(sessionID string, event rpc.RunEvent) {
	if sessionID == "" || sessionID == globalSessID {
		return
	}
	msg, err := formatSSEJSONEvent("run", event)
	if err != nil {
		return
	}
	s.broadcast(sessionID, msg)
	s.recomputeAndBroadcastStatus(sessionID)
}

func (s *Server) broadcast(sessID, msg string) {
	s.clientsMu.RLock()
	defer s.clientsMu.RUnlock()
	key := eventKey(msg)
	for _, c := range s.clients {
		if c.sessID != sessID {
			continue
		}
		c.mu.Lock()
		if key != "" && c.queued[key] {
			c.mu.Unlock()
			continue
		}
		select {
		case c.ch <- msg:
			if key != "" {
				c.queued[key] = true
			}
		default:
			// Dropped: only reachable for keyless events (e.g. status-delta).
			c.missed = true
		}
		c.mu.Unlock()
	}
}

func writeJSONError(w http.ResponseWriter, status int, message string) {
	render.WriteJSONError(w, status, message)
}

// writeJSON writes payload as JSON. Pass status=0 to leave the default 200.
// Encode errors are intentionally discarded — by then headers are sent and
// the client is the right party to detect transport failure.
func writeJSON(w http.ResponseWriter, status int, payload any) {
	render.WriteJSON(w, status, payload)
}

// resolveSummary finds a session for a request that does not need its messages.
func (s *Server) resolveSummary(id string) (sessions.ResolvedSession, error) {
	if s.cache == nil {
		return sessions.ResolveByID(s.sessionsDir, id)
	}
	return s.cache.ResolveSummary(s.sessionsDir, id)
}
