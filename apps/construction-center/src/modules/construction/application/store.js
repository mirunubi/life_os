import { createConstructionRepository } from "../data/repositories/constructionRepository.js";

const STORAGE_KEY = "life_os_construction_center_state_v2";

export function createConstructionStore(seedState) {
  const repository = createConstructionRepository({
    localOptions: { storageKey: STORAGE_KEY },
  });
  let state = readState(seedState, repository);
  const subscribers = new Set();

  function readState(fallbackState, repo) {
    try {
      const loaded = repo?.load?.(clone(fallbackState));
      if (!loaded) {
        return clone(fallbackState);
      }

      return normalizeCollections({
        ...clone(fallbackState),
        ...loaded,
        meta: {
          ...clone(fallbackState).meta,
          ...(loaded.meta || {}),
        },
      });
    } catch {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return clone(fallbackState);
        const parsed = JSON.parse(raw);
        return normalizeCollections({
          ...clone(fallbackState),
          ...parsed,
          meta: {
            ...clone(fallbackState).meta,
            ...(parsed.meta || {}),
          },
        });
      } catch {
        return clone(fallbackState);
      }
    }
  }

  function persist() {
    state = {
      ...state,
      meta: {
        ...state.meta,
        lastSavedAt: new Date().toISOString(),
      },
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage unavailable; keep in-memory state only.
    }
    notify();
  }

  function notify() {
    subscribers.forEach((subscriber) => subscriber(getState()));
  }

  function getState() {
    return structuredClone(state);
  }

  function setView(view) {
    state = {
      ...state,
      currentView: view,
    };
    persist();
  }

  function setSelection(selectedObjectType, selectedObjectId) {
    state = {
      ...state,
      selectedObjectType: selectedObjectType || null,
      selectedObjectId: selectedObjectId || null,
    };
    persist();
  }

  function clearSelection() {
    setSelection(null, null);
  }

  function update(mutator) {
    const draft = clone(state);
    const nextState = mutator?.(draft);
    state = nextState || draft;
    persist();
    return getState();
  }

  function subscribe(subscriber) {
    subscribers.add(subscriber);
    return () => subscribers.delete(subscriber);
  }

  return {
    repository,
    getState,
    setView,
    setSelection,
    clearSelection,
    update,
    subscribe,
    persist,
  };
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

const COLLECTION_KEYS = [
  "projects",
  "tasks",
  "relationships",
  "states",
  "events",
  "actions",
  "evidence",
  "reviews",
  "decisions",
  "lessons",
  "recoveries",
];

function normalizeCollections(state) {
  const next = { ...state };
  COLLECTION_KEYS.forEach((key) => {
    next[key] = Array.isArray(next[key]) ? next[key] : [];
  });
  return next;
}
