import { createEvidence as createEvidenceModel } from "../domain/models.js?v=20260601b";
import { appendEvent, createId } from "./eventLog.js?v=20260601b";

export function createEvidenceMutations(store) {
  function createEvidence(input = {}) {
    return store.update((draft) => {
      const now = new Date().toISOString();
      const evidence = createEvidenceModel({
        id: input.id || createId("evidence"),
        title: textOrDefault(input.title, "Untitled Evidence"),
        status: "RECORDED",
        kind: textOrDefault(input.kind, "text"),
        projectId: textOrDefault(input.projectId, ""),
        taskId: textOrDefault(input.taskId, ""),
        linkedActionId: textOrDefault(input.linkedActionId, ""),
        time: toIsoTime(input.time, now),
        note: textOrDefault(input.note, ""),
        createdAt: now,
        updatedAt: now,
      });

      draft.evidence = Array.isArray(draft.evidence) ? draft.evidence : [];
      draft.evidence.push(evidence);
      appendEvent(draft, {
        type: "EVIDENCE_CREATED",
        targetType: "EVIDENCE",
        targetId: evidence.id,
        newState: evidence.status,
        note: traceNote("Recorded evidence", evidence),
        occurredAt: now,
      });
    });
  }

  return {
    createEvidence,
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

function traceNote(prefix, evidence) {
  const links = [];
  if (evidence.projectId) links.push(`project:${evidence.projectId}`);
  if (evidence.taskId) links.push(`task:${evidence.taskId}`);
  if (evidence.linkedActionId) links.push(`action:${evidence.linkedActionId}`);
  return links.length ? `${prefix}: ${evidence.title} (${links.join(", ")})` : `${prefix}: ${evidence.title}`;
}
