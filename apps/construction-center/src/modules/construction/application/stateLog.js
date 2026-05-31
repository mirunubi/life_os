import { createState } from "../domain/models.js";
import { createId } from "./eventLog.js";

export function appendStateRecord(draft, input = {}) {
  const changedAt = input.changedAt || new Date().toISOString();
  const record = createState({
    id: input.id || createId("state"),
    subjectType: input.subjectType || "",
    subjectId: input.subjectId || "",
    value: input.value || "",
    status: input.status || "ACTIVE",
    changedAt,
    createdAt: changedAt,
    updatedAt: changedAt,
  });

  draft.states.push(record);
  return record;
}
