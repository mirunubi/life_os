import { createLocalConstructionRepository } from "./localConstructionRepository.js";
import { createSupabaseConstructionRepository } from "./supabaseConstructionRepository.js";

export function createConstructionRepository(options = {}) {
  const localRepository = options.localRepository || createLocalConstructionRepository(options.localOptions);
  const supabaseRepository =
    options.supabaseRepository || createSupabaseConstructionRepository(options.supabaseOptions);

  return {
    localRepository,
    supabaseRepository,
    load(fallbackSnapshot = null) {
      return localRepository.load(fallbackSnapshot);
    },
    saveSnapshot(snapshot) {
      localRepository.saveSnapshot(snapshot);
      return snapshot;
    },
    hydrateRemote() {
      return supabaseRepository.load();
    },
    hydrateRemoteTest() {
      return supabaseRepository.hydrateRemoteTest();
    },
    mirrorRemote(snapshot) {
      return supabaseRepository.saveSnapshot(snapshot);
    },
  };
}
