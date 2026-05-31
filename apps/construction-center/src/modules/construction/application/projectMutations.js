import { createProject as createProjectModel } from "../domain/models.js?v=20260601b";
import { appendEvent, createId } from "./eventLog.js?v=20260601b";
import { appendStateRecord } from "./stateLog.js?v=20260601b";

const PROJECT_STATUSES = ["IDEA", "PLANNED", "ACTIVE", "PAUSED", "BLOCKED", "COMPLETED", "ARCHIVED"];

export function createProjectMutations(store) {
  function createProject(input = {}) {
    return store.update((draft) => {
      const now = new Date().toISOString();
      const project = createProjectModel({
        id: input.id || createId("project"),
        name: textOrDefault(input.name, "Untitled Project"),
        status: projectStatus(input.status),
        currentPhase: textOrDefault(input.currentPhase, ""),
        startDate: textOrDefault(input.startDate, ""),
        targetDate: textOrDefault(input.targetDate, ""),
        createdAt: now,
        updatedAt: now,
      });

      draft.projects.push(project);
      appendStateRecord(draft, {
        subjectType: "PROJECT",
        subjectId: project.id,
        value: project.status,
        status: "ACTIVE",
        changedAt: now,
      });
      appendEvent(draft, {
        type: "PROJECT_CREATED",
        targetType: "PROJECT",
        targetId: project.id,
        newState: project.status,
        note: `Created project ${project.name}`,
        occurredAt: now,
      });
    });
  }

  function updateProject(input = {}) {
    return store.update((draft) => {
      const project = draft.projects.find((item) => item.id === input.id);
      if (!project) return draft;

      const now = new Date().toISOString();
      const before = { ...project };
      const nextStatus = projectStatus(input.status, project.status);
      const nextName = textOrDefault(input.name, project.name);
      const nextPhase = textOrDefault(input.currentPhase, project.currentPhase);
      const nextStartDate = textOrDefault(input.startDate, project.startDate);
      const nextTargetDate = textOrDefault(input.targetDate, project.targetDate);

      Object.assign(project, {
        name: nextName,
        status: nextStatus,
        currentPhase: nextPhase,
        startDate: nextStartDate,
        targetDate: nextTargetDate,
        updatedAt: now,
      });

      const changedFields = diffFields(before, project, ["name", "status", "currentPhase", "startDate", "targetDate"]);
      appendEvent(draft, {
        type: changedFields.includes("status") ? "PROJECT_STATE_CHANGED" : "PROJECT_UPDATED",
        targetType: "PROJECT",
        targetId: project.id,
        previousState: before.status,
        newState: project.status,
        note: changedFields.length ? `Updated project: ${changedFields.join(", ")}` : `Updated project ${project.name}`,
        occurredAt: now,
      });

      if (before.status !== project.status) {
        appendStateRecord(draft, {
          subjectType: "PROJECT",
          subjectId: project.id,
          value: project.status,
          status: "ACTIVE",
          changedAt: now,
        });
      }
    });
  }

  function changeProjectState(projectId, nextStatus, note = "") {
    return store.update((draft) => {
      const project = draft.projects.find((item) => item.id === projectId);
      if (!project) return draft;

      const now = new Date().toISOString();
      const previousStatus = project.status;
      const normalizedStatus = projectStatus(nextStatus, previousStatus);
      if (normalizedStatus === previousStatus) return draft;

      project.status = normalizedStatus;
      project.updatedAt = now;

      appendStateRecord(draft, {
        subjectType: "PROJECT",
        subjectId: project.id,
        value: project.status,
        status: "ACTIVE",
        changedAt: now,
      });
      appendEvent(draft, {
        type: "PROJECT_STATE_CHANGED",
        targetType: "PROJECT",
        targetId: project.id,
        previousState: previousStatus,
        newState: project.status,
        note: note || `Project state changed to ${project.status}`,
        occurredAt: now,
      });
    });
  }

  return {
    createProject,
    updateProject,
    changeProjectState,
  };
}

function projectStatus(inputStatus, fallback = "PLANNED") {
  const candidate = String(inputStatus || "").trim().toUpperCase();
  return PROJECT_STATUSES.includes(candidate) ? candidate : fallback;
}

function textOrDefault(value, fallback) {
  const text = String(value ?? "").trim();
  return text || fallback;
}

function diffFields(before, after, fields) {
  return fields.filter((field) => before[field] !== after[field]);
}
