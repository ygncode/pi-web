// Reactive session model (Svelte 5 runes).
//
// This is the single source of truth for a session page. It is intentionally a
// data-shape-compatible replacement for the plain model produced by
// createSessionDataModel() (session-data.js): it exposes the same fields
// (entries, header, byId, toolCallMap, labelMap, leafId, urlTargetId,
// systemPrompt, tools, renderedTools, total/from/truncated, outline) so components
// can share session render helpers without field changes,
// while also being reactive so Svelte views update automatically.
//
// Key reactivity rules:
//   • `entries` is raw: it and what is in it are only ever replaced, never changed in
//     place. Tracking every field of thousands of entries took most of the time of each
//     live update.
//   • byId / toolCallMap / labelMap are STABLE SvelteMaps, refilled IN PLACE
//     (clear+set). Stable identity matters because the entry renderer / chat
//     composer capture these Map references once; mutating-in-place keeps that
//     capture live. SvelteMap (not a plain `$state(new Map())`) is required so
//     that .set/.clear are themselves reactive — a derived that reads byId must
//     recompute when entries are prepended without the active leaf changing
//     (e.g. the load-earlier path), where no other reactive field changes.
//   • view state (currentLeafId/currentTargetId/filterMode/searchQuery) is
//     $state, so the tree highlight/filter follow navigation reactively.
//
// Outline (long sessions): the server sends only a tail of full `entries` plus
// an `outline` of stubs (same shape as entries, `stub: true`) for EVERY entry.
// The outline can arrive after the entries (`isOutlineMissing` until then).
// `mergedEntries` is the outline with each loaded full entry substituted for its
// stub; the tree, filters, search, outline count and stats run on it (and fall
// back to `entries` when there is no outline). The content pane, `byId`,
// `activePath`, artifacts and context usage stay on full `entries` only, so a
// stub never reaches the message pane. toolCallMap/labelMap are filled from the
// merged list (the tree needs labels and tool calls of unloaded entries too).
//
// It deliberately holds no rendering/DOM/SSE/fetch logic.

import { SvelteMap } from 'svelte/reactivity';
import { buildSessionLookups } from './session-data.js';
import {
  buildTree,
  buildTreeNodeMap,
  flattenTree,
  buildActivePathIds,
  findNewestLeaf,
  isTreeMetadata,
  getPath,
  stitchOrphanRoots,
} from '../tree/session-tree.js';
import { filterNodes } from '../tree/session-filter.js';

const lastConversationEntry = (entries) =>
  entries.findLast((entry) => entry?.id && !isTreeMetadata(entry) && entry.type !== 'session');

function refillMap(target, source) {
  target.clear();
  if (source) source.forEach((value, key) => target.set(key, value));
}

function mergeOutline(outline, entries) {
  if (!outline) return entries;
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- local lookup, not reactive state
  const fullById = new Map(entries.map((entry) => [entry.id, entry]));
  const merged = outline.map((stub) => {
    const full = fullById.get(stub.id);
    fullById.delete(stub.id);
    return full || stub;
  });
  // Full entries the outline doesn't know yet (it is refreshed with each live
  // update, so normally none) still belong in the tree.
  merged.push(...fullById.values());
  return stitchOrphanRoots(merged);
}

function isShownMessage(entry) {
  if (entry?.type === 'message') return entry.message?.role !== 'system';
  if (entry?.type === 'custom_message') return Boolean(entry.display);
  return entry?.type === 'compaction' || entry?.type === 'branch_summary';
}

export class SessionDataModel {
  // ── raw data (compatible fields for the plain model shape) ──────────────
  entries = $state.raw([]);
  header = $state(null);
  systemPrompt = $state(null);
  tools = $state(null);
  renderedTools = $state(null);
  leafId = $state('');
  urlLeafId = $state(null);
  urlTargetId = $state(null);
  total = $state(0);
  from = $state(0);
  truncated = $state(false);
  // Raw: it is only ever replaced as a whole, and tracking every field of thousands of
  // stubs took most of the time the outline needs.
  outline = $state.raw(null);
  // Where the tail begins that a long session loads by itself after opening.
  tailFrom = $state(0);
  // The entry in front of the loaded ones, for as long as no outline tells.
  precedingId = $state('');
  // Server fingerprint of file entries [0, total): lets a live update fetch
  // only what was appended after them (see session/live/live-incremental.js).
  hash = $state('');

  // Stable, in-place-mutated reactive lookup Maps (see header comment).
  // SvelteMap makes .set/.clear reactive while keeping a stable object identity.
  byId = new SvelteMap();
  toolCallMap = new SvelteMap();
  labelMap = new SvelteMap();

  // ── view state ──────────────────────────────────────────────────────────
  currentLeafId = $state('');
  currentTargetId = $state('');
  filterMode = $state('default');
  searchQuery = $state('');

  isOutlineMissing = $derived(!this.outline && this.from > 0);

  // ── derived tree (recompute on entries / outline / labelMap / view changes) ──
  mergedEntries = $derived(mergeOutline(this.outline, this.entries));
  tree = $derived(buildTree(this.mergedEntries, this.labelMap));
  nodeMap = $derived(buildTreeNodeMap(this.tree));
  activePathIds = $derived(
    buildActivePathIds(
      this.currentTargetId || this.currentLeafId,
      this.outline
        ? // eslint-disable-next-line svelte/prefer-svelte-reactivity -- rebuilt per derivation, never mutated
          new Map(this.mergedEntries.map((entry) => [entry.id, entry]))
        : this.byId,
    ),
  );
  // Ordered root→leaf entries for the message pane (what the content view
  // renders). Recomputes when entries or the active leaf change.
  activePath = $derived(getPath(this.currentLeafId, this.byId));
  flatNodes = $derived(flattenTree(this.tree, this.activePathIds));
  filteredNodes = $derived(
    filterNodes(this.flatNodes, this.currentLeafId, {
      filterMode: this.filterMode,
      searchQuery: this.searchQuery,
    }),
  );

  constructor(data) {
    if (data) this.load(data);
  }

  // Build a reactive model straight from an embedded payload + URL params.
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- read-only default param for URL parsing, not reactive state
  static fromPayload(payload, params = new URLSearchParams()) {
    // Lazy import avoidance: createSessionDataModel lives in session-data.js and
    // would create a cycle if imported at top level alongside buildSessionLookups
    // there; build the shape inline instead.
    const header = payload?.header || {};
    const entries = Array.isArray(payload?.entries) ? payload.entries : [];
    const defaultLeafId = payload?.leafId || '';
    return new SessionDataModel({
      header,
      entries,
      leafId: params.get('leafId') || defaultLeafId,
      urlLeafId: params.get('leafId'),
      urlTargetId: params.get('targetId'),
      systemPrompt: payload?.systemPrompt ?? null,
      tools: payload?.tools ?? null,
      renderedTools: payload?.renderedTools ?? null,
      total: payload?.total,
      from: payload?.from,
      truncated: payload?.truncated,
      outline: payload?.outline,
      hash: payload?.hash,
      tailFrom: payload?.tailFrom,
      precedingId: payload?.precedingId,
    });
  }

  // The entries in front of the loaded ones, as far as stitching needs them.
  #entriesBefore() {
    if (this.outline) return this.outline.slice(0, this.from);
    return this.from > 0 && this.precedingId
      ? [{ type: 'message', id: this.precedingId, parentId: null }]
      : [];
  }

  // Initial / full load: reset data + view state from a payload-shaped object
  // (as produced by createSessionDataModel or fromPayload's argument).
  load(data) {
    this.outline = Array.isArray(data.outline) ? data.outline : null;
    this.from = Number.isInteger(data.from) ? data.from : 0;
    this.tailFrom = Number.isInteger(data.tailFrom) ? data.tailFrom : this.from;
    this.precedingId = data.precedingId || '';
    this.entries = stitchOrphanRoots(
      Array.isArray(data.entries) ? data.entries : [],
      this.#entriesBefore(),
    );
    this.header = data.header ?? null;
    this.systemPrompt = data.systemPrompt ?? null;
    this.tools = data.tools ?? null;
    this.renderedTools = data.renderedTools ?? null;
    this.total = Number.isInteger(data.total) ? data.total : this.entries.length;
    this.hash = typeof data.hash === 'string' ? data.hash : '';
    this.truncated = Boolean(data.truncated) || this.from > 0 || this.entries.length < this.total;
    this.urlLeafId = data.urlLeafId ?? null;
    this.urlTargetId = data.urlTargetId ?? null;

    this.#refillLookups();

    this.leafId = data.leafId ?? data.defaultLeafId ?? '';

    this.currentLeafId = this.leafId;
    this.currentTargetId = data.urlTargetId || this.currentLeafId;
  }

  // Refill the stable lookup maps in place, keeping their object identity for
  // any captured references: byId from the full entries (authoritative for
  // content), toolCallMap/labelMap from the merged list.
  #refillLookups() {
    refillMap(this.byId, buildSessionLookups(this.entries).byId);
    const merged = buildSessionLookups(this.mergedEntries);
    refillMap(this.toolCallMap, merged.toolCallMap);
    refillMap(this.labelMap, merged.labelMap);
  }

  /** Takes the outline of the file's first entries, up to one that is loaded. */
  addOutline(outline) {
    // Everything was loaded meanwhile, perhaps from a rewritten file.
    if (!this.isOutlineMissing) return;
    // What arrived since the request is loaded in full, and stands for itself.
    this.outline = [...outline, ...this.entries.slice(outline.length - this.from)];
    this.#refillLookups();
  }

  /** Puts the pictures of a tool result into its entry. */
  addImages(entryId, content) {
    const entry = this.byId.get(entryId);
    if (!entry) return;
    const withImages = entry.message.content.map((block, index) =>
      block.omitted && content[index]?.data ? content[index] : block,
    );
    const filled = { ...entry, message: { ...entry.message, content: withImages } };
    this.entries = this.entries.map((one) => (one === entry ? filled : one));
    this.byId.set(entryId, filled);
  }

  // Outline index (= file index) of the earliest entry on the root→target (and
  // root→leaf) path that is still only a stub, or -1 when nothing needs loading
  // (or there is no outline). Loaded entries are always a contiguous tail, so
  // loading [index, from) makes the whole path renderable from full entries.
  firstUnloadedIndex(leafId, targetId = leafId) {
    if (!this.outline) return -1;
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- local lookup, not reactive state
    const indexById = new Map(this.outline.map((entry, index) => [entry.id, index]));
    let first = -1;
    for (const startId of [targetId, leafId]) {
      let id = startId;
      for (let steps = 0; id && steps <= this.outline.length; steps += 1) {
        const index = indexById.get(id);
        if (index !== undefined && !this.byId.has(id) && (first < 0 || index < first)) {
          first = index;
        }
        const parentId = this.nodeMap.get(id)?.entry.parentId;
        id = parentId === id ? null : parentId;
      }
    }
    return first;
  }

  // Move the active leaf/target (target defaults to the leaf).
  navigateTo(leafId, targetId = leafId) {
    this.currentLeafId = leafId;
    this.currentTargetId = targetId;
  }

  // Newest leaf under a node — used for click-to-navigate.
  newestLeaf(nodeId) {
    return findNewestLeaf(nodeId, this.nodeMap);
  }

  /**
   * Whether the chat ends before the newest message of its branch, as after opening a
   * link to an older one.
   */
  endsAtOlderMessage() {
    const leafId = this.currentLeafId;
    return Boolean(leafId) && this.#hasMessageAfter(leafId, this.newestLeaf(leafId));
  }

  /** Whether the page was opened by a link to a message with newer ones below it. */
  isLinkedToOlderMessage() {
    return Boolean(this.urlTargetId) && this.#hasMessageAfter(this.urlTargetId, this.currentLeafId);
  }

  // Titles, model changes and other entries that are no message can follow the last one.
  #hasMessageAfter(entryId, leafId) {
    // Linked, and not loaded yet.
    if (!this.nodeMap.has(entryId)) return true;
    let id = leafId;
    while (id && id !== entryId) {
      const entry = this.nodeMap.get(id)?.entry;
      if (isShownMessage(entry)) return true;
      id = entry?.parentId;
    }
    return false;
  }

  /** Whether the chat ends with the newest entry of the file. */
  #isAtEnd() {
    const newest = lastConversationEntry(this.entries);
    return Boolean(newest) && this.newestLeaf(this.currentLeafId) === newest.id;
  }

  // Live-reload / load-earlier reconciliation: replace entries in place and
  // refill the stable lookup maps (all reactive, so the Svelte tree, content
  // pane, and artifact panel update automatically), then advance the active
  // leaf to the newest descendant of the current one (or the last real entry).
  // Unlike load(), this preserves view state and never resets the target unless
  // it was unset. `outline` replaces the stubs (live updates); omit it to keep
  // the current outline (load earlier / click-to-load).
  // `from` (when given) moves the loaded-window start: a full live reload
  // passes { outline: null, from: 0 } because every entry is then loaded.
  // `total` and `hash` describe the file the entries came from (live updates);
  // omit them when the file's end hasn't moved (load earlier).
  reconcile(
    entries,
    {
      outline = this.outline,
      from = this.from,
      total = this.total,
      hash = this.hash,
      precedingId = this.precedingId,
    } = {},
  ) {
    if (!Array.isArray(entries)) return;
    const wasAtEnd = this.#isAtEnd();
    this.outline = Array.isArray(outline) ? outline : null;
    this.from = from;
    this.total = Number.isInteger(total) ? total : from + entries.length;
    this.hash = typeof hash === 'string' ? hash : '';
    this.truncated = from > 0;
    this.precedingId = precedingId;
    // Stitch the loaded tail as part of the whole file.
    const stitched = stitchOrphanRoots(entries, this.#entriesBefore());
    this.entries = stitched;
    this.#refillLookups();

    const nodeMap = buildTreeNodeMap(buildTree(this.entries, this.labelMap));
    // A live update can park the active leaf on a title/label that pi-web
    // appended mid-run; the run's reply then lands as its sibling. Follow from
    // the nearest conversation entry above it so the reply is shown.
    let anchorId = this.currentLeafId;
    for (
      let hops = 0;
      anchorId && isTreeMetadata(this.byId.get(anchorId)) && hops < 64;
      hops += 1
    ) {
      anchorId = this.byId.get(anchorId)?.parentId || '';
    }
    let nextLeafId = anchorId && nodeMap.has(anchorId) ? findNewestLeaf(anchorId, nodeMap) : '';
    // The session-header line ({type:'session'}) has its own id but is metadata,
    // not a conversation entry. When a brand-new session is first opened it is the
    // only entry, so hydration parks currentLeafId on it; after the user sends a
    // message the real chain (model_change → … → assistant) lives on a separate
    // root with parentId:null, so findNewestLeaf has no children to walk and returns
    // the session id, leaving activePath rendering nothing. Fall back to the last
    // real entry in that case.
    if (!nextLeafId || this.byId.get(nextLeafId)?.type === 'session') {
      for (let i = this.entries.length - 1; i >= 0; i -= 1) {
        const entry = this.entries[i];
        if (entry?.id && !isTreeMetadata(entry) && entry.type !== 'session') {
          nextLeafId = entry.id;
          break;
        }
      }
    }
    // The conversation can go on beside the open branch: pi continues from the last line
    // of the file, and a reload would show that too.
    const newest = lastConversationEntry(this.entries);
    if (wasAtEnd && newest) nextLeafId = newest.id;
    if (nextLeafId) {
      this.leafId = nextLeafId;
      this.currentLeafId = nextLeafId;
      if (!this.currentTargetId) this.currentTargetId = nextLeafId;
    }
  }
}
