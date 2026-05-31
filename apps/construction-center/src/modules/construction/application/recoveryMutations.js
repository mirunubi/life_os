import { createRecovery as createRecoveryModel } from "../domain/models.js?v=20260601b";
import { appendEvent, createId } from "./eventLog.js?v=20260601b";

export function createRecoveryMutations(store) {
  function createRecovery(input = {}) {
    return store.update((draft) => {
      const now = new Date().toISOString();
      const recovery = createRecoveryModel({
        id: input.id || createId("recovery"),
        title: textOrDefault(input.title, "Untitled Recovery"),
        status: "READY",
        interruption: textOrDefault(input.interruption, ""),
        lastValidState: textOrDefault(input.lastValidState, ""),
        nextSafeAction: textOrDefault(input.nextSafeAction, ""),
        notes: textOrDefault(input.notes, ""),
        projectId: textOrDefault(input.projectId, ""),
        taskId: textOrDefault(input.taskId, ""),
        actionId: textOrDefault(input.actionId, ""),
        evidenceId: textOrDefault(input.evidenceId, ""),
        reviewId: textOrDefault(input.reviewId, ""),
        recordedAt: toIsoTime(input.recordedAt, now),
        createdAt: now,
        updatedAt: now,
      });

      draft.recoveries = Array.isArray(draft.recoveries) ? draft.recoveries : [];
      draft.recoveries.push(recovery);
      appendEvent(draft, {
        type: "recovery.created",
        targetType: "RECOVERY",
        targetId: recovery.id,
        newState: recovery.status,
        note: traceNote("Created recovery", recovery),
        occurredAt: now,
      });
    });
  }

  return {
    createRecovery,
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

function traceNote(prefix, recovery) {
  const links = [];
  if (recovery.projectId) links.push(`project:${recovery.projectId}`);
  if (recovery.taskId) links.push(`task:${recovery.taskId}`);
  if (recovery.actionId) links.push(`action:${recovery.actionId}`);
  if (recovery.evidenceId) links.push(`evidence:${recovery.evidenceId}`);
  if (recovery.reviewId) links.push(`review:${recovery.reviewId}`);
  return links.length ? `${prefix}: ${recovery.title} (${links.join(", ")})` : `${prefix}: ${recovery.title}`;
}
