export function createSupabaseConstructionRepository(options = {}) {
  const runtimeEnv = readRuntimeEnv();
  const config = {
    url: options.url || runtimeEnv.VITE_SUPABASE_URL || "",
    anonKey: options.anonKey || runtimeEnv.VITE_SUPABASE_ANON_KEY || "",
  };
  const enableRemoteHydrationTest =
    Boolean(options.enableRemoteHydrationTest) || runtimeEnv.VITE_ENABLE_REMOTE_HYDRATION_TEST === "true";

  return {
    config,
    async load() {
      if (!config.url || !config.anonKey) {
        return null;
      }

      try {
        const snapshot = await loadRemoteSnapshot(config);
        return snapshot && isSnapshotComplete(snapshot) ? snapshot : null;
      } catch {
        return null;
      }
    },
    async hydrateRemoteTest() {
      if (!enableRemoteHydrationTest) {
        return null;
      }

      return this.load();
    },
    saveSnapshot(snapshot) {
      return snapshot;
    },
  };
}

const REMOTE_TABLES = [
  { schema: "life_construction", table: "projects", key: "projects" },
  { schema: "life_construction", table: "tasks", key: "tasks" },
  { schema: "life_construction", table: "relationships", key: "relationships" },
  { schema: "life_construction", table: "actions", key: "actions" },
  { schema: "life_construction", table: "evidence", key: "evidence" },
  { schema: "life_construction", table: "reviews", key: "reviews" },
  { schema: "life_construction", table: "lessons", key: "lessons" },
  { schema: "life_construction", table: "recoveries", key: "recoveries" },
  { schema: "life_construction", table: "decisions", key: "decisions" },
  { schema: "life_audit", table: "states", key: "states" },
  { schema: "life_audit", table: "events", key: "events" },
];

function readRuntimeEnv() {
  try {
    return import.meta?.env || {};
  } catch {
    return {};
  }
}

async function loadRemoteSnapshot(config) {
  const snapshot = {
    meta: {
      remoteSource: "supabase",
      remoteLoadedAt: new Date().toISOString(),
    },
  };

  for (const entry of REMOTE_TABLES) {
    const rows = await loadRemoteTable(config, entry.schema, entry.table);
    if (!rows) {
      return null;
    }

    snapshot[entry.key] = rows.map((row) => normalizeRow(entry.key, row));
  }

  return normalizeSnapshotCollections(snapshot);
}

async function loadRemoteTable(config, schema, table) {
  const response = await fetch(`${config.url}/rest/v1/${table}?select=*`, {
    headers: {
      apikey: config.anonKey,
      Authorization: `Bearer ${config.anonKey}`,
      Accept: "application/json",
      "Accept-Profile": schema,
    },
  });

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  return Array.isArray(data) ? data : null;
}

function isSnapshotComplete(snapshot) {
  return REMOTE_TABLES.every((entry) => Array.isArray(snapshot?.[entry.key]));
}

function normalizeSnapshotCollections(snapshot) {
  return {
    ...snapshot,
    projects: snapshot.projects || [],
    tasks: snapshot.tasks || [],
    relationships: snapshot.relationships || [],
    actions: snapshot.actions || [],
    evidence: snapshot.evidence || [],
    reviews: snapshot.reviews || [],
    lessons: snapshot.lessons || [],
    recoveries: snapshot.recoveries || [],
    decisions: snapshot.decisions || [],
    states: snapshot.states || [],
    events: snapshot.events || [],
  };
}

function normalizeRow(collectionKey, row) {
  switch (collectionKey) {
    case "projects":
      return {
        id: text(row.id),
        name: text(row.name),
        status: text(row.status),
        currentPhase: text(row.current_phase),
        startDate: text(row.start_date),
        targetDate: text(row.target_date),
        createdAt: text(row.created_at),
        updatedAt: text(row.updated_at || row.created_at),
      };
    case "tasks":
      return {
        id: text(row.id),
        title: text(row.title),
        status: text(row.status),
        priority: text(row.priority),
        projectId: text(row.project_id),
        stateId: text(row.state_id),
        createdAt: text(row.created_at),
        updatedAt: text(row.updated_at || row.created_at),
      };
    case "relationships":
      return {
        id: text(row.id),
        sourceType: text(row.source_type),
        sourceId: text(row.source_id),
        targetType: text(row.target_type),
        targetId: text(row.target_id),
        relationType: text(row.relation_type),
        status: text(row.status),
        createdAt: text(row.created_at),
        updatedAt: text(row.updated_at || row.created_at),
      };
    case "actions":
      return {
        id: text(row.id),
        title: text(row.title),
        status: text(row.status),
        projectId: text(row.project_id),
        taskId: text(row.task_id),
        expectedOutcome: text(row.expected_outcome),
        actualResult: text(row.actual_result),
        actionTime: text(row.action_time),
        createdAt: text(row.created_at),
        updatedAt: text(row.updated_at || row.created_at),
      };
    case "evidence":
      return {
        id: text(row.id),
        title: text(row.title),
        status: text(row.status),
        kind: text(row.kind),
        projectId: text(row.project_id),
        taskId: text(row.task_id),
        linkedActionId: text(row.linked_action_id),
        time: text(row.evidence_time),
        note: text(row.note),
        createdAt: text(row.created_at),
        updatedAt: text(row.updated_at || row.created_at),
      };
    case "reviews":
      return {
        id: text(row.id),
        title: text(row.title),
        status: text(row.status),
        summary: text(row.summary),
        result: text(row.result),
        projectId: text(row.project_id),
        taskId: text(row.task_id),
        actionId: text(row.action_id),
        evidenceId: text(row.evidence_id),
        reviewedAt: text(row.reviewed_at),
        createdAt: text(row.created_at),
        updatedAt: text(row.updated_at || row.created_at),
      };
    case "lessons":
      return {
        id: text(row.id),
        title: text(row.title),
        status: text(row.status),
        source: text(row.source),
        projectId: text(row.project_id),
        taskId: text(row.task_id),
        actionId: text(row.action_id),
        evidenceId: text(row.evidence_id),
        reviewId: text(row.review_id),
        learnedAt: text(row.learned_at),
        createdAt: text(row.created_at),
        updatedAt: text(row.updated_at || row.created_at),
      };
    case "recoveries":
      return {
        id: text(row.id),
        title: text(row.title),
        status: text(row.status),
        interruption: text(row.interruption),
        lastValidState: text(row.last_valid_state),
        nextSafeAction: text(row.next_safe_action),
        notes: text(row.notes),
        projectId: text(row.project_id),
        taskId: text(row.task_id),
        actionId: text(row.action_id),
        evidenceId: text(row.evidence_id),
        reviewId: text(row.review_id),
        recordedAt: text(row.recorded_at),
        createdAt: text(row.created_at),
        updatedAt: text(row.updated_at || row.created_at),
      };
    case "decisions":
      return {
        id: text(row.id),
        title: text(row.title),
        status: text(row.status),
        reason: text(row.reason),
        outcome: text(row.outcome),
        decidedAt: text(row.decided_at),
        createdAt: text(row.created_at),
        updatedAt: text(row.updated_at || row.created_at),
      };
    case "states":
      return {
        id: text(row.id),
        subjectType: text(row.subject_type),
        subjectId: text(row.subject_id),
        value: text(row.value),
        status: text(row.status),
        changedAt: text(row.changed_at),
        createdAt: text(row.created_at),
      };
    case "events":
      return {
        id: text(row.id),
        type: text(row.type),
        targetType: text(row.target_type),
        targetId: text(row.target_id),
        previousState: text(row.previous_state),
        newState: text(row.new_state),
        occurredAt: text(row.occurred_at),
        note: text(row.note),
        createdAt: text(row.created_at),
      };
    default:
      return row;
  }
}

function text(value) {
  return value == null ? "" : String(value);
}
