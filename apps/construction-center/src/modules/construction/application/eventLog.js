import { createEvent } from "../domain/models.js";

export function createId(prefix) {
  const cryptoId = globalThis.crypto?.randomUUID?.();
  if (cryptoId) return `${prefix}-${cryptoId}`;

  const time = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${time}-${random}`;
}

export function appendEvent(draft, input = {}) {
  const occurredAt = input.occurredAt || new Date().toISOString();
  const event = createEvent({
    id: input.id || createId("event"),
    type: input.type || "EVENT_RECORDED",
    targetType: input.targetType || "",
    targetId: input.targetId || "",
    previousState: input.previousState || "",
    newState: input.newState || "",
    occurredAt,
    note: input.note || "",
    createdAt: occurredAt,
    updatedAt: occurredAt,
  });

  draft.events.push(event);
  return event;
}
