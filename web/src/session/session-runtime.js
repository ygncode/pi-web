// Imperative-handle registry for the live session viewer. Replaces the
// window.__pi* bridges by which child components published their imperative
// control surfaces for other components and plain-JS runtime modules to call.
// Each component assigns its slot on mount and clears it (null) on destroy;
// consumers read `sessionRuntime.<slot>?.method()`. Reads are all imperative
// (event handlers / onMount), so a plain object is enough — no reactivity needed.
//
// There is one session viewer at a time, so a module singleton suffices;
// resetSessionRuntime() clears it when <SessionPage> unmounts so SPA re-entry
// never sees a stale handle.
export const sessionRuntime = {
  annotations: null, // { setAnnotations, reapply, refresh }
  artifacts: null, // { setArtifacts, selectArtifact, openFile, getArtifact, getCount, ... }
  rightSidebar: null, // { toggle, open, collapse, activateTab, showSteps, hideSteps, undoShowSteps }
  // Owned by the persistent <SessionLayout> for the whole /session visit (the
  // sidebar outlives each session), so resetSessionRuntime() leaves it alone.
  layout: null, // { isMobileLayout, closeSidebar }
  // Owned by <SessionTree>, which lives as long as the layout.
  sidebar: null, // { showOutline }
  showArtifact: null, // (...paths) => opens the first file that is there in the Artifacts tab
  showPreview: null, // ({ appPort, path }) => shows a running app
  activity: null, // ActivityView { lineOf, reveal, ... }
  commands: null, // LiveCommands { apply, add, settle }
  toggleState: null, // toggle controller { applyToNode, toggleThinking, ... }
};

export function resetSessionRuntime() {
  sessionRuntime.annotations = null;
  sessionRuntime.artifacts = null;
  sessionRuntime.rightSidebar = null;
  sessionRuntime.activity = null;
  sessionRuntime.showPreview = null;
  sessionRuntime.showArtifact = null;
  sessionRuntime.commands = null;
  sessionRuntime.toggleState = null;
}
