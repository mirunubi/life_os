export function getRecentGraphChanges(state, limit = 8) {
  return sortByTime([
    ...objectEvents(state, "project").slice(0),
    ...objectEvents(state, "task").slice(0),
    ...relationshipEvents(state).slice(0),
    ...actionHistory(state).slice(0),
    ...evidenceHistory(state).slice(0),
  ]).slice(0, limit);
}

export function getProjectHistory(state, projectId, limit = 8) {
  const linkedTaskIds = relatedTaskIdsForProject(state, projectId);
  return sortByTime([
    ...objectEvents(state, "project", projectId),
    ...objectStates(state, "project", projectId),
    ...relationshipEventsForObject(state, "project", projectId),
    ...projectRelationships(state, projectId),
    ...actionHistory(state, projectId),
    ...evidenceHistory(state, projectId),
    ...linkedTaskIds.flatMap((taskId) => objectEvents(state, "task", taskId)),
    ...linkedTaskIds.flatMap((taskId) => objectStates(state, "task", taskId)),
    ...linkedTaskIds.flatMap((taskId) => relationshipEventsForObject(state, "task", taskId)),
    ...linkedTaskIds.flatMap((taskId) => projectTaskRelationships(state, taskId)),
    ...linkedTaskIds.flatMap((taskId) => actionHistory(state, undefined, taskId)),
    ...linkedTaskIds.flatMap((taskId) => evidenceHistory(state, undefined, taskId)),
  ]).slice(0, limit);
}

export function getTaskHistory(state, taskId, limit = 8) {
  return sortByTime([
    ...objectEvents(state, "task", taskId),
    ...objectStates(state, "task", taskId),
    ...projectTaskRelationships(state, taskId),
    ...actionHistory(state, undefined, taskId),
    ...evidenceHistory(state, undefined, taskId),
    ...relationshipEventsForObject(state, "task", taskId),
  ]).slice(0, limit);
}

export function getRecentActionEvidenceTraces(state, limit = 8) {
  return sortByTime([
    ...actionHistory(state),
    ...evidenceHistory(state),
  ]).slice(0, limit);
}

function objectEvents(state, objectType, objectId) {
  return (state.events || [])
    .filter((event) => sameType(event.targetType, objectType) && (!objectId || event.targetId === objectId))
    .map((event) => ({
      kind: "event",
      title: event.type,
      detail: event.note || formatStateTransition(event.previousState, event.newState),
      time: event.occurredAt || event.createdAt || event.updatedAt,
      objectType: normalizeType(event.targetType),
      objectId: event.targetId,
      tone: event.type.includes("DELETED") ? "danger" : "neutral",
    }));
}

function objectStates(state, objectType, objectId) {
  return (state.states || [])
    .filter((record) => sameType(record.subjectType, objectType) && (!objectId || record.subjectId === objectId))
    .map((record) => ({
      kind: "state",
      title: record.value || "State",
      detail: `${record.subjectType}:${record.subjectId}`,
      time: record.changedAt || record.createdAt || record.updatedAt,
      objectType: normalizeType(record.subjectType),
      objectId: record.subjectId,
      tone: "neutral",
    }));
}

function relationshipEvents(state) {
  return (state.events || [])
    .filter((event) => sameType(event.targetType, "relationship"))
    .map((event) => {
      const relationship = (state.relationships || []).find((item) => item.id === event.targetId);
      return {
        kind: "relationship",
        title: event.type,
        detail: relationship
          ? `${relationship.sourceType}:${relationship.sourceId} ${relationship.relationType} ${relationship.targetType}:${relationship.targetId}`
          : event.note || "",
        time: event.occurredAt || event.createdAt || event.updatedAt,
        objectType: "relationship",
        objectId: event.targetId,
        tone: event.type.includes("DELETED") ? "danger" : "neutral",
      };
    });
}

function projectRelationships(state, projectId) {
  return (state.relationships || [])
    .filter((relationship) => relationship.sourceType === "project" && relationship.sourceId === projectId)
    .map((relationship) => ({
      kind: "relationship",
      title: relationship.relationType,
      detail: `${relationship.sourceType}:${relationship.sourceId} -> ${relationship.targetType}:${relationship.targetId}`,
      time: relationship.updatedAt || relationship.createdAt,
      objectType: "project",
      objectId: projectId,
      tone: relationship.status === "DELETED" ? "danger" : "neutral",
    }));
}

function projectTaskRelationships(state, taskId) {
  return (state.relationships || [])
    .filter((relationship) => relationship.sourceType === "task" && relationship.sourceId === taskId)
    .map((relationship) => ({
      kind: "relationship",
      title: relationship.relationType,
      detail: `${relationship.sourceType}:${relationship.sourceId} -> ${relationship.targetType}:${relationship.targetId}`,
      time: relationship.updatedAt || relationship.createdAt,
      objectType: "task",
      objectId: taskId,
      tone: relationship.status === "DELETED" ? "danger" : "neutral",
    }));
}

function relationshipEventsForObject(state, objectType, objectId) {
  const relatedIds = new Set(
    (state.relationships || [])
      .filter(
        (relationship) =>
          (sameType(relationship.sourceType, objectType) && relationship.sourceId === objectId) ||
          (sameType(relationship.targetType, objectType) && relationship.targetId === objectId)
      )
      .map((relationship) => relationship.id)
  );

  return (state.events || [])
    .filter((event) => sameType(event.targetType, "relationship") && relatedIds.has(event.targetId))
    .map((event) => ({
      kind: "relationship",
      title: event.type,
      detail: event.note || "",
      time: event.occurredAt || event.createdAt || event.updatedAt,
      objectType: "relationship",
      objectId: event.targetId,
      tone: event.type.includes("DELETED") ? "danger" : "neutral",
    }));
}

function actionHistory(state, projectId, taskId) {
  return (state.actions || [])
    .filter((action) => (projectId ? action.projectId === projectId : true) && (taskId ? action.taskId === taskId : true))
    .map((action) => ({
      kind: "action",
      title: action.title,
      detail: action.expectedOutcome || action.actualResult || "",
      time: action.actionTime || action.createdAt || action.updatedAt,
      objectType: "action",
      objectId: action.id,
      tone: "neutral",
    }));
}

function evidenceHistory(state, projectId, taskId) {
  return (state.evidence || [])
    .filter((evidence) => (projectId ? evidence.projectId === projectId : true) && (taskId ? evidence.taskId === taskId : true))
    .map((evidence) => ({
      kind: "evidence",
      title: evidence.title,
      detail: evidence.kind ? `${evidence.kind}${evidence.note ? ` · ${evidence.note}` : ""}` : evidence.note || "",
      time: evidence.time || evidence.createdAt || evidence.updatedAt,
      objectType: "evidence",
      objectId: evidence.id,
      tone: "neutral",
    }));
}

function relatedTaskIdsForProject(state, projectId) {
  const viaProjectField = (state.tasks || []).filter((task) => task.projectId === projectId).map((task) => task.id);
  const viaRelationships = (state.relationships || [])
    .filter((relationship) => relationship.sourceType === "project" && relationship.sourceId === projectId && relationship.targetType === "task")
    .map((relationship) => relationship.targetId);
  return [...new Set([...viaProjectField, ...viaRelationships])];
}

function sortByTime(entries) {
  return entries
    .slice()
    .sort((left, right) => timeValue(right.time) - timeValue(left.time));
}

function timeValue(value) {
  const date = new Date(value || 0);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

function sameType(value, expected) {
  return normalizeType(value) === normalizeType(expected);
}

function normalizeType(value) {
  return String(value ?? "").trim().toLowerCase();
}

function formatStateTransition(previousState, newState) {
  if (!previousState && !newState) return "State recorded";
  return `${previousState || "n/a"} -> ${newState || "n/a"}`;
}
