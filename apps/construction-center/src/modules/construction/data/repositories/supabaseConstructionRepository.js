export function createSupabaseConstructionRepository(options = {}) {
  const config = {
    url: options.url || "",
    anonKey: options.anonKey || "",
  };

  return {
    config,
    load() {
      return null;
    },
    saveSnapshot(snapshot) {
      return snapshot;
    },
  };
}
