const DEFAULT_STORAGE_KEY = "life_os_construction_center_state_v2";

export function createLocalConstructionRepository(options = {}) {
  const storageKey = options.storageKey || DEFAULT_STORAGE_KEY;
  const storage = options.storage || globalThis.localStorage || null;

  return {
    storageKey,
    load(fallbackSnapshot = null) {
      if (!storage) {
        return clone(fallbackSnapshot);
      }

      try {
        const raw = storage.getItem(storageKey);
        return raw ? JSON.parse(raw) : clone(fallbackSnapshot);
      } catch {
        return clone(fallbackSnapshot);
      }
    },
    saveSnapshot(snapshot) {
      if (!storage) {
        return clone(snapshot);
      }

      try {
        storage.setItem(storageKey, JSON.stringify(snapshot));
      } catch {
        // Keep local runtime usable even if persistence is unavailable.
      }

      return clone(snapshot);
    },
  };
}

function clone(value) {
  return value == null ? value : JSON.parse(JSON.stringify(value));
}
