// The one client-side copy of a machine's session list (see
// machine-sessions.svelte.js). The sidebar tabs and the Cmd+K palette all read it,
// so none of them fetches sessions itself.
//
// It is loaded once from /api/session-index and then kept current by the
// `session-index` SSE events. Every change carries the server's (epoch, seq):
// the next number is applied in place, anything else means changes were missed
// (reconnect, server restart, dropped event) and the snapshot is loaded again.
/* eslint-disable svelte/prefer-svelte-reactivity -- these Maps are replaced, never mutated, and held in $state.raw */
import { activityMs, normalizeSession } from './sessions.js';

const RETRY_MS = 1000;
// The server allows two levels. Another computer's list may say anything, also a circle.
const MAX_LEVELS = 10;

function byActivity(a, b) {
  return b.activityMs - a.activityMs || (a.id < b.id ? 1 : -1);
}

function toRow(raw) {
  const session = normalizeSession(raw);
  return { ...session, activityMs: activityMs(session) };
}

// Same fields as the server's filterSummariesByQuery.
export function matchesSessionQuery(session, query) {
  const model = session.modelProvider ? `${session.modelProvider}/${session.model}` : session.model;
  return [session.name, session.project, model, session.sessionUUID]
    .join(' ')
    .toLowerCase()
    .includes(query.trim().toLowerCase());
}

export class SessionIndex {
  #sessions = $state.raw(new Map());
  #projects = $state.raw(new Map());
  #filterEnabled = $state(false);
  loaded = $state(false);
  error = $state('');
  // Bumps when the archive may have changed; its list is fetched on demand.
  archiveRevision = $state(0);

  #fetchSnapshot;
  #epoch = '';
  #seq = 0;
  #loading = null;
  #loadAgain = false;
  #arrivedWhileLoading = [];
  #retried = false;

  #byProject = $derived.by(() => {
    const groups = new Map();
    for (const session of [...this.#sessions.values()].sort(byActivity)) {
      const group = groups.get(session.project);
      if (group) group.push(session);
      else groups.set(session.project, [session]);
    }
    return groups;
  });

  // The session that started this one, if it is listed and the way up from it ends.
  #parentOf(session) {
    const parent = this.#sessions.get(session.startedBy);
    let up = parent;
    for (let level = 1; up && level < MAX_LEVELS; level += 1) {
      up = this.#sessions.get(up.startedBy);
    }
    return up ? undefined : parent;
  }

  // Session id → the sessions it started, most recently active first.
  #started = $derived.by(() => {
    const groups = new Map();
    for (const session of [...this.#sessions.values()].sort(byActivity)) {
      if (!this.#parentOf(session)) continue;
      const group = groups.get(session.startedBy);
      if (group) group.push(session);
      else groups.set(session.startedBy, [session]);
    }
    return groups;
  });

  constructor({ fetchSnapshot }) {
    this.#fetchSnapshot = fetchSnapshot;
  }

  session(id) {
    return this.#sessions.get(id);
  }

  // Sessions of one project, most recently active first.
  sessionsIn(project) {
    return this.#byProject.get(project) || [];
  }

  // The same with each swarm in one place: below its lead, which moves up with them. A
  // session of another project stays in that project too.
  swarmsIn(project) {
    const inSwarmOf = (session) => {
      for (let up = session; (up = this.#parentOf(up)); ) {
        if (up.project === project) return true;
      }
      return false;
    };
    const withStarted = (session) => {
      const started = (this.#started.get(session.id) || []).map(withStarted);
      return {
        session,
        started,
        activityMs: Math.max(session.activityMs, ...started.map((node) => node.activityMs)),
      };
    };
    return this.sessionsIn(project)
      .filter((session) => !inSwarmOf(session))
      .map(withStarted)
      .sort((a, b) => b.activityMs - a.activityMs);
  }

  isInSwarm(id) {
    const session = this.#sessions.get(id);
    return !!session && (this.#started.has(id) || !!this.#parentOf(session));
  }

  // Ids of everything a session started, also through others.
  startedFrom(id) {
    return (this.#started.get(id) || []).flatMap((session) => [
      session.id,
      ...this.startedFrom(session.id),
    ]);
  }

  // Those it started on other machines are not in the list, but make it a lead.
  leadsSwarm(id) {
    return !!this.#sessions.get(id)?.lead || this.#started.has(id);
  }

  // Sessions of every project the Manage Projects filter lets through.
  allSessions() {
    return this.projects()
      .flatMap((project) => this.sessionsIn(project.path))
      .sort(byActivity);
  }

  // The session "/" opens, by the same rules as the server's /api/sessions.
  newestSession() {
    const newest = this.allSessions()[0];
    const withoutProject = this.sessionsIn('')[0];
    if (!newest || !withoutProject) return newest || withoutProject;
    return byActivity(newest, withoutProject) < 0 ? newest : withoutProject;
  }

  isHidden(path) {
    return this.#filterEnabled && this.#projects.get(path)?.enabled === false;
  }

  hiddenCount() {
    return [...this.#projects.keys()].filter((path) => this.isHidden(path)).length;
  }

  // Projects the Manage Projects filter lets through. `current` is always kept
  // and comes first; then the ones with the most sessions.
  projects(current = '') {
    return [...this.#projects.values()]
      .filter((project) => !this.isHidden(project.path) || project.path === current)
      .map((project) => ({
        ...project,
        sessionCount: this.sessionsIn(project.path).length,
        isHidden: this.isHidden(project.path),
      }))
      .sort(
        (a, b) =>
          Number(b.path === current) - Number(a.path === current) ||
          b.sessionCount - a.sessionCount ||
          (a.path < b.path ? -1 : 1),
      );
  }

  // The load under way, including one queued behind it, or null.
  get loading() {
    return this.#loading;
  }

  // For whoever only needs the list to be there: joins a load under way.
  load() {
    return this.#loading || this.refresh();
  }

  // Loads the snapshot. A call made during a load queues one more, so the
  // result always reflects changes made before the call.
  refresh() {
    if (this.#loading) {
      this.#loadAgain = true;
      return this.#loading;
    }
    this.#loading = this.#load().finally(() => {
      this.#loading = null;
      const arrived = this.#arrivedWhileLoading;
      this.#arrivedWhileLoading = [];
      for (const change of arrived) this.applyChange(change);
    });
    return this.#loading;
  }

  async #load() {
    do {
      this.#loadAgain = false;
      try {
        this.#applySnapshot(await this.#fetchSnapshot());
      } catch (err) {
        this.error = err?.message || String(err);
        // Retry once soon; after that the server's periodic hello triggers the
        // next attempt.
        if (!this.#retried) {
          this.#retried = true;
          setTimeout(() => this.refresh(), RETRY_MS);
        }
      }
    } while (this.#loadAgain);
  }

  #applySnapshot(snapshot) {
    this.#epoch = snapshot.epoch;
    this.#seq = snapshot.seq;
    this.#sessions = new Map((snapshot.sessions || []).map((raw) => [raw.id, toRow(raw)]));
    this.#projects = new Map((snapshot.projects || []).map((project) => [project.path, project]));
    this.#filterEnabled = !!snapshot.filterEnabled;
    this.loaded = true;
    this.#retried = false;
    this.error = '';
    this.archiveRevision += 1;
  }

  // Applies one `session-index` SSE event.
  applyChange(change) {
    if (this.#loading) {
      this.#arrivedWhileLoading.push(change);
      return;
    }
    if (change.epoch === this.#epoch && change.seq <= this.#seq) return;
    if (
      change.epoch !== this.#epoch ||
      change.seq !== this.#seq + 1 ||
      change.type === 'hello' ||
      change.type === 'reset'
    ) {
      this.refresh();
      return;
    }
    this.#seq = change.seq;
    if (change.type === 'archive') this.archiveRevision += 1;
    if (change.type === 'removed') {
      const sessions = new Map(this.#sessions);
      sessions.delete(change.id);
      this.#sessions = sessions;
    }
    if (change.type === 'upsert') {
      const session = toRow(change.session);
      this.#sessions = new Map(this.#sessions).set(session.id, session);
      if (session.project && !this.#projects.has(session.project)) {
        this.#projects = new Map(this.#projects).set(session.project, {
          path: session.project,
          enabled: !!change.projectEnabled,
        });
      }
    }
  }
}
