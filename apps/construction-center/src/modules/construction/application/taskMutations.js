import { createTask as createTaskModel } from "../domain/models.js?v=20260601b";
import { appendEvent, createId } from "./eventLog.js?v=20260601b";
import { appendStateRecord } from "./stateLog.js?v=20260601b";

const TASK_STATUSES = ["TODO", "READY", "ACTIVE", "WAITING", "BLOCKED", "PAUSED", "DONE"];
const TASK_PRIORITIES = ["LOW", "MEDIUM", "HIGH"];

export function createTaskMutations(store) {
  function createTask(input = {}) {
    return store.update((draft) => {
      const now = new Date().toISOString();
      const task = createTaskModel({
        id: input.id || createId("task"),
        title: textOrDefault(input.title, "Untitled Task"),
        status: taskStatus(input.status),
        priority: taskPriority(input.priority),
        projectId: textOrDefault(input.projectId, ""),
        stateId: textOrDefault(input.stateId, ""),
        createdAt: now,
        updatedAt: now,
      });

      draft.tasks.push(task);
      const stateRecord = appendStateRecord(draft, {
        subjectType: "TASK",
        subjectId: task.id,
        value: task.status,
        status: "ACTIVE",
        changedAt: now,
      });
      task.stateId = stateRecord.id;
      appendEvent(draft, {
        type: "TASK_CREATED",
        targetType: "TASK",
        targetId: task.id,
        newState: task.status,
        note: `Created task ${task.title}`,
        occurredAt: now,
      });
    });
  }

  function updateTask(input = {}) {
    return store.update((draft) => {
      const task = draft.tasks.find((item) => item.id === input.id);
      if (!task) return draft;

      const now = new Date().toISOString();
      const before = { ...task };
      const nextStatus = taskStatus(input.status, task.status);
      const nextTitle = textOrDefault(input.title, task.title);
      const nextPriority = taskPriority(input.priority, task.priority);
      const nextProjectId = textOrDefault(input.projectId, task.projectId);
      const nextStateId = textOrDefault(input.stateId, task.stateId);

      Object.assign(task, {
        title: nextTitle,
        status: nextStatus,
        priority: nextPriority,
        projectId: nextProjectId,
        stateId: nextStateId,
        updatedAt: now,
      });

      const changedFields = diffFields(before, task, ["title", "status", "priority", "projectId", "stateId"]);
      appendEvent(draft, {
        type: changedFields.includes("status") ? "TASK_STATE_CHANGED" : "TASK_UPDATED",
        targetType: "TASK",
        targetId: task.id,
        previousState: before.status,
        newState: task.status,
        note: changedFields.length ? `Updated task: ${changedFields.join(", ")}` : `Updated task ${task.title}`,
        occurredAt: now,
      });

      if (before.status !== task.status) {
        const stateRecord = appendStateRecord(draft, {
          subjectType: "TASK",
          subjectId: task.id,
          value: task.status,
          status: "ACTIVE",
          changedAt: now,
        });
        task.stateId = stateRecord.id;
      }
    });
  }

  function changeTaskState(taskId, nextStatus, note = "") {
    return store.update((draft) => {
      const task = draft.tasks.find((item) => item.id === taskId);
      if (!task) return draft;

      const now = new Date().toISOString();
      const previousStatus = task.status;
      const normalizedStatus = taskStatus(nextStatus, previousStatus);
      if (normalizedStatus === previousStatus) return draft;

      task.status = normalizedStatus;
      task.updatedAt = now;

      const stateRecord = appendStateRecord(draft, {
        subjectType: "TASK",
        subjectId: task.id,
        value: task.status,
        status: "ACTIVE",
        changedAt: now,
      });
      task.stateId = stateRecord.id;
      appendEvent(draft, {
        type: "TASK_STATE_CHANGED",
        targetType: "TASK",
        targetId: task.id,
        previousState: previousStatus,
        newState: task.status,
        note: note || `Task state changed to ${task.status}`,
        occurredAt: now,
      });
    });
  }

  return {
    createTask,
    updateTask,
    changeTaskState,
  };
}

function taskStatus(inputStatus, fallback = "TODO") {
  const candidate = String(inputStatus || "").trim().toUpperCase();
  return TASK_STATUSES.includes(candidate) ? candidate : fallback;
}

function taskPriority(inputPriority, fallback = "MEDIUM") {
  const candidate = String(inputPriority || "").trim().toUpperCase();
  return TASK_PRIORITIES.includes(candidate) ? candidate : fallback;
}

function textOrDefault(value, fallback) {
  const text = String(value ?? "").trim();
  return text || fallback;
}

function diffFields(before, after, fields) {
  return fields.filter((field) => before[field] !== after[field]);
}
