import { createLesson as createLessonModel } from "../domain/models.js?v=20260601b";
import { appendEvent, createId } from "./eventLog.js?v=20260601b";

export function createLessonMutations(store) {
  function createLesson(input = {}) {
    return store.update((draft) => {
      const now = new Date().toISOString();
      const lesson = createLessonModel({
        id: input.id || createId("lesson"),
        title: textOrDefault(input.title, "Untitled Lesson"),
        status: "VALIDATED",
        source: textOrDefault(input.source, ""),
        projectId: textOrDefault(input.projectId, ""),
        taskId: textOrDefault(input.taskId, ""),
        actionId: textOrDefault(input.actionId, ""),
        evidenceId: textOrDefault(input.evidenceId, ""),
        reviewId: textOrDefault(input.reviewId, ""),
        learnedAt: toIsoTime(input.learnedAt, now),
        createdAt: now,
        updatedAt: now,
      });

      draft.lessons = Array.isArray(draft.lessons) ? draft.lessons : [];
      draft.lessons.push(lesson);
      appendEvent(draft, {
        type: "lesson.created",
        targetType: "LESSON",
        targetId: lesson.id,
        newState: lesson.status,
        note: traceNote("Created lesson", lesson),
        occurredAt: now,
      });
    });
  }

  return {
    createLesson,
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

function traceNote(prefix, lesson) {
  const links = [];
  if (lesson.projectId) links.push(`project:${lesson.projectId}`);
  if (lesson.taskId) links.push(`task:${lesson.taskId}`);
  if (lesson.actionId) links.push(`action:${lesson.actionId}`);
  if (lesson.evidenceId) links.push(`evidence:${lesson.evidenceId}`);
  if (lesson.reviewId) links.push(`review:${lesson.reviewId}`);
  return links.length ? `${prefix}: ${lesson.title} (${links.join(", ")})` : `${prefix}: ${lesson.title}`;
}
