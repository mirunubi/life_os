import { createAction as createActionModel } from "../domain/models.js?v=20260601b";
import { appendEvent, createId } from "./eventLog.js?v=20260601b";

export function createActionMutations(store) {
  function createAction(input = {}) {
    return store.update((draft) => {
      const now = new Date().toISOString();
      const action = createActionModel({
        id: input.id || createId("action"),
        title: textOrDefault(input.title, "Untitled Action"),
        status: "RECORDED",
        projectId: textOrDefault(input.projectId, ""),
        taskId: textOrDefault(input.taskId, ""),
        expectedOutcome: textOrDefault(input.expectedOutcome, ""),
        actualResult: textOrDefault(input.actualResult, ""),
        actionTime: toIsoTime(input.actionTime, now),
        createdAt: now,
        updatedAt: now,
      });

      draft.actions = Array.isArray(draft.actions) ? draft.actions : [];
      draft.actions.push(action);
      appendEvent(draft, {
        type: "ACTION_CREATED",
        targetType: "ACTION",
        targetId: action.id,
        newState: action.status,
        note: traceNote("Recorded action", action),
        occurredAt: now,
      });
    });
  }

  return {
    createAction,
  };
}

function textOrDefault(value, fallback) {
  const text = String(value ?? "").trim();
  return text || fallback;
}

function toIsoTime(value, fallback) {
  const text = String(value ?? "").trim();
  if (!text) return fallback;
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? fallback : date.toISOString();
}

function traceNote(prefix, action) {
  const links = [];
  if (action.projectId) links.push(`project:${action.projectId}`);
  if (action.taskId) links.push(`task:${action.taskId}`);
  return links.length ? `${prefix}: ${action.title} (${links.join(", ")})` : `${prefix}: ${action.title}`;
}
