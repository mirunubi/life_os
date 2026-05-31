import { createReview as createReviewModel } from "../domain/models.js?v=20260601b";
import { appendEvent, createId } from "./eventLog.js?v=20260601b";

export function createReviewMutations(store) {
  function createReview(input = {}) {
    return store.update((draft) => {
      const now = new Date().toISOString();
      const review = createReviewModel({
        id: input.id || createId("review"),
        title: textOrDefault(input.title, "Untitled Review"),
        status: "DRAFT",
        summary: textOrDefault(input.summary, ""),
        result: textOrDefault(input.result, ""),
        projectId: textOrDefault(input.projectId, ""),
        taskId: textOrDefault(input.taskId, ""),
        actionId: textOrDefault(input.actionId, ""),
        evidenceId: textOrDefault(input.evidenceId, ""),
        reviewedAt: toIsoTime(input.reviewedAt, now),
        createdAt: now,
        updatedAt: now,
      });

      draft.reviews = Array.isArray(draft.reviews) ? draft.reviews : [];
      draft.reviews.push(review);
      appendEvent(draft, {
        type: "review.created",
        targetType: "REVIEW",
        targetId: review.id,
        newState: review.status,
        note: traceNote("Created review", review),
        occurredAt: now,
      });
    });
  }

  return {
    createReview,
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

function traceNote(prefix, review) {
  const links = [];
  if (review.projectId) links.push(`project:${review.projectId}`);
  if (review.taskId) links.push(`task:${review.taskId}`);
  if (review.actionId) links.push(`action:${review.actionId}`);
  if (review.evidenceId) links.push(`evidence:${review.evidenceId}`);
  return links.length ? `${prefix}: ${review.title} (${links.join(", ")})` : `${prefix}: ${review.title}`;
}
