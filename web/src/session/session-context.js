// Svelte context key + thin helpers for sharing the reactive SessionDataModel
// down the component tree (see docs/dev/svelte-migration-plan.md). The page
// component (SessionPage) creates the model once and
// calls setSessionModel; descendant components read it with getSessionModel.
import { getContext, setContext } from 'svelte';

const SESSION_MODEL = Symbol('pi:session-model');

export function setSessionModel(model) {
  setContext(SESSION_MODEL, model);
  return model;
}

export function getSessionModel() {
  return getContext(SESSION_MODEL);
}
