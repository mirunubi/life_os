import {
  getProjectHistory,
  getRecentActionEvidenceTraces,
  getRecentGraphChanges,
  getTaskHistory,
} from "../application/historySelectors.js?v=20260601b";

const SCREEN_META = {
  command: {
    title: "Command Board",
    description:
      "Single operational view of life. The board answers what matters now, what is blocked, what changed, what was done, what was learned, and what must survive.",
  },
  project: {
    title: "Project Board",
    description:
      "Project overview with current state, readiness, and linked tasks.",
  },
  execution: {
    title: "Execution Board",
    description:
      "Execution surface for tasks, actions, evidence, and state history.",
  },
  review: {
    title: "Review Board",
    description:
      "Cadence, decisions, lessons, and the patterns that should survive.",
  },
  recovery: {
    title: "Recovery Board",
    description:
      "Interruptions, restart points, and the next safe action.",
  },
};

const PROJECT_STATUSES = ["IDEA", "PLANNED", "ACTIVE", "PAUSED", "BLOCKED", "COMPLETED", "ARCHIVED"];
const TASK_STATUSES = ["TODO", "READY", "ACTIVE", "WAITING", "BLOCKED", "PAUSED", "DONE"];
const TASK_PRIORITIES = ["LOW", "MEDIUM", "HIGH"];
const PROJECT_STATE_BUTTONS = ["IDEA", "PLANNED", "ACTIVE", "PAUSED", "BLOCKED", "COMPLETED"];
const TASK_STATE_BUTTONS = ["TODO", "READY", "ACTIVE", "WAITING", "BLOCKED", "PAUSED", "DONE"];
const RELATIONSHIP_TYPES = ["contains", "depends_on", "blocks", "related_to"];

export function getScreenMeta(view) {
  return SCREEN_META[view] || SCREEN_META.command;
}

export function renderNavigation(currentView) {
  return Object.entries(SCREEN_META)
    .map(
      ([view, meta]) => `
        <button type="button" class="${view === currentView ? "active" : ""}" data-view="${view}">
          ${meta.title}
        </button>`
    )
    .join("");
}

export function renderMeta(state) {
  return `
    <div><strong>Saved:</strong> ${formatTime(state.meta.lastSavedAt)}</div>
    <div><strong>Projects:</strong> ${state.projects.length}</div>
    <div><strong>Tasks:</strong> ${state.tasks.length}</div>
    <div><strong>Relationships:</strong> ${state.relationships.length}</div>
    <div><strong>Actions:</strong> ${state.actions.length}</div>
    <div><strong>Evidence:</strong> ${state.evidence.length}</div>
    <div><strong>Events:</strong> ${state.events.length}</div>
    <div><strong>States:</strong> ${state.states.length}</div>
    <div><strong>Lessons:</strong> ${state.lessons.length}</div>
  `;
}

export function renderFocusStrip(state, screenTitle) {
  const selectedType = state.selectedObjectType || "";
  const selectedId = state.selectedObjectId || "";
  if (!selectedType || !selectedId) {
    return `
      <div class="focus-crumb">Life Command Center → No selection</div>
      <div class="focus-meta">Select a project or task to inspect its operational trail.</div>
    `;
  }

  const selected = resolveSelectionObject(state, selectedType, selectedId);
  if (!selected) {
    return `
      <div class="focus-crumb">Life Command Center → Selection missing</div>
      <div class="focus-meta">The selected object no longer exists.</div>
      <div class="focus-actions">
        <button type="button" data-focus-open>Open trail</button>
        <button type="button" data-selection-clear>Clear selection</button>
      </div>
    `;
  }

  const title = selectedType === "project" ? selected.name : selected.title;
  const currentState = selectedType === "project" ? selected.status : selected.status;
  return `
    <div class="focus-crumb">Life Command Center → ${escapeHtml(capitalize(selectedType))} → ${escapeHtml(title)}</div>
    <div class="focus-meta">${escapeHtml(screenTitle)} · Current state: ${escapeHtml(currentState || "n/a")}</div>
    <div class="focus-actions">
      <button type="button" data-selection-clear>Clear selection</button>
    </div>
  `;
}

export function renderSummary(state) {
  const activeTasks = state.tasks.filter((task) => task.status === "ACTIVE" || task.status === "READY");
  const blockedTasks = state.tasks.filter((task) => task.status === "BLOCKED" || task.status === "WAITING");
  const latestEvent = latestItem(state.events);
  const latestAction = latestItem(state.actions);
  const latestLesson = latestItem(state.lessons);
  const latestRecovery = latestItem(state.recoveries);

  const items = [
    {
      label: "What matters now",
      value: activeTasks.length,
      caption: activeTasks[0]
        ? `${activeTasks[0].title}`
        : "No active tasks at the moment.",
    },
    {
      label: "What is blocked",
      value: blockedTasks.length,
      caption: blockedTasks[0]
        ? `${blockedTasks[0].title}`
        : "No blockers recorded yet.",
    },
    {
      label: "What changed",
      value: state.events.length,
      caption: latestEvent ? latestEvent.note || latestEvent.type : "No change events yet.",
    },
    {
      label: "What I did",
      value: state.actions.length,
      caption: latestAction ? latestAction.title : "No actions recorded yet.",
    },
    {
      label: "What I learned",
      value: state.lessons.length,
      caption: latestLesson ? latestLesson.title : "No lessons recorded yet.",
    },
    {
      label: "What must survive",
      value: state.recoveries.length,
      caption: latestRecovery ? latestRecovery.nextSafeAction : "No recovery note yet.",
    },
  ];

  return items
    .map(
      (item) => `
        <article class="summary-item">
          <div class="label">${escapeHtml(item.label)}</div>
          <div class="value">${item.value}</div>
          <div class="caption">${escapeHtml(item.caption)}</div>
        </article>`
    )
    .join("");
}

export function renderScreen(state, view) {
  if (view === "project") return renderProjectBoard(state);
  if (view === "execution") return renderExecutionBoard(state);
  if (view === "review") return renderReviewBoard(state);
  if (view === "recovery") return renderRecoveryBoard(state);
  return renderCommandBoard(state);
}

function renderCommandBoard(state) {
  const recentChanges = getRecentGraphChanges(state, 6);
  const recentTraces = getRecentActionEvidenceTraces(state, 6);
  return `
    <section class="card" id="selected-object-trail">
      ${renderSelectedObjectPanel(state)}
    </section>

    <div class="grid-2">
      <section class="card">
        <h3>What matters now?</h3>
        <div class="stack">
          ${recentItems(state.tasks.filter((task) => task.status === "ACTIVE" || task.status === "READY"), 3)
            .map((task) => renderTaskItem(task, state))
            .join("") || `<div class="note">No active tasks.</div>`}
        </div>
      </section>

      <section class="card">
        <h3>What is blocked?</h3>
        <div class="stack">
          ${recentItems(state.tasks.filter((task) => task.status === "BLOCKED" || task.status === "WAITING"), 3)
            .map((task) => renderTaskItem(task, state))
            .join("") || `<div class="note">No blockers recorded.</div>`}
        </div>
      </section>
    </div>

    <div class="grid-2">
      <section class="card">
        <h3>What changed?</h3>
        <div class="stack">
          ${renderHistoryTimeline(recentChanges) || `<div class="note">No changes yet.</div>`}
        </div>
      </section>
      <section class="card">
        <h3>What did I actually do?</h3>
        <div class="stack">
          ${recentItems(state.actions, 3).map(renderActionItem).join("") || `<div class="note">No actions yet.</div>`}
        </div>
      </section>
    </div>

    <div class="grid-2">
      <section class="card">
        <h3>What did I learn?</h3>
        <div class="stack">
          ${recentItems(state.lessons, 3).map(renderLessonItem).join("") || `<div class="note">No lessons yet.</div>`}
        </div>
      </section>
      <section class="card">
        <h3>Latest action and evidence traces</h3>
        <div class="stack">
          ${renderHistoryTimeline(recentTraces) || `<div class="note">No recent activity yet.</div>`}
        </div>
      </section>
    </div>

    <section class="card">
      <h3>What must survive?</h3>
      <div class="grid-2">
        <div>
          <div class="note">Survival doctrine</div>
          <div class="stack" style="margin-top:10px">
            <div class="item">Memory will fail.</div>
            <div class="item">Plans will break.</div>
            <div class="item">Environment will change.</div>
            <div class="item">Failures will happen.</div>
            <div class="item">The system must survive.</div>
          </div>
        </div>
        <div>
          <div class="note">Recovery reminder</div>
          <div class="stack" style="margin-top:10px">
            ${latestItem(state.recoveries) ? renderRecoveryItem(latestItem(state.recoveries)) : `<div class="note">No recovery note yet.</div>`}
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderProjectBoard(state) {
  const graph = buildGraph(state);
  return `
    <section class="card" id="selected-object-trail">
      ${renderSelectedObjectPanel(state)}
    </section>

    <div class="grid-2">
      <section class="card">
        <h3>Create relationship</h3>
        ${renderRelationshipCreateForm(state)}
      </section>
      <section class="card">
        <h3>Relationship control</h3>
        <div class="note">
          Links stay explicit so the board can later become a graph or dependency map without changing the domain model.
        </div>
      </section>
    </div>

    <div class="grid-2">
      <section class="card">
        <h3>Create project</h3>
        ${renderProjectCreateForm()}
      </section>
      <section class="card">
        <h3>Project notes</h3>
        <div class="note">
          Create a project to preserve direction, then update it as reality changes. State changes always create an event.
        </div>
      </section>
    </div>

    <section class="card">
      <h3>Projects</h3>
      <div class="stack">
        ${state.projects.map((project) => renderProjectItem(project, state, graph)).join("") || `<div class="note">No projects yet.</div>`}
      </div>
    </section>

    <section class="card">
      <h3>Relationship ledger</h3>
      <div class="stack">
        ${state.relationships.filter((relationship) => relationship.status === "ACTIVE").map((relationship) => renderRelationshipItem(relationship, state)).join("") || `<div class="note">No active relationships yet.</div>`}
      </div>
    </section>
  `;
}

function renderExecutionBoard(state) {
  return `
    <div class="grid-2">
      <section class="card">
        <h3>Create action</h3>
        ${renderActionCreateForm(state.projects, state.tasks)}
      </section>
      <section class="card">
        <h3>Create evidence</h3>
        ${renderEvidenceCreateForm(state.projects, state.tasks, state.actions)}
      </section>
    </div>

    <div class="grid-2">
      <section class="card">
        <h3>Recent actions</h3>
        <div class="stack">${recentItems(state.actions, 6).map(renderActionItem).join("") || `<div class="note">No actions captured yet.</div>`}</div>
      </section>
      <section class="card">
        <h3>Recent evidence</h3>
        <div class="stack">${recentItems(state.evidence, 6).map(renderEvidenceItem).join("") || `<div class="note">No evidence captured yet.</div>`}</div>
      </section>
    </div>

    <div class="grid-2">
      <section class="card">
        <h3>Recent action and evidence traces</h3>
        <div class="stack">
          ${renderHistoryTimeline(getRecentActionEvidenceTraces(state, 6)) || `<div class="note">No action/evidence traces yet.</div>`}
        </div>
      </section>
      <section class="card">
        <h3>Recent state and relationship history</h3>
        <div class="stack">
          ${renderHistoryTimeline(getRecentGraphChanges(state, 6)) || `<div class="note">No recent changes yet.</div>`}
        </div>
      </section>
    </div>

    <div class="grid-2">
      <section class="card" id="selected-object-trail">
        <h3>Selected object trail</h3>
        ${renderSelectedObjectPanel(state)}
      </section>
      <section class="card">
        <h3>Action and evidence activity</h3>
        <div class="stack">
          ${recentItems(state.events.filter((event) => event.targetType === "ACTION" || event.targetType === "EVIDENCE"), 6).map(renderActivityItem).join("") || `<div class="note">No action/evidence events yet.</div>`}
        </div>
      </section>
    </div>

    <div class="grid-2">
      <section class="card">
        <h3>Tasks</h3>
        <div class="stack">${state.tasks.map((task) => renderTaskItem(task, state)).join("") || `<div class="note">No tasks yet.</div>`}</div>
      </section>
      <section class="card">
        <h3>Execution state and trace</h3>
        <div class="stack">
          ${state.states.map(renderStateItem).join("") || `<div class="note">No state history yet.</div>`}
          ${state.events.map(renderEventItem).join("") || `<div class="note">No events yet.</div>`}
        </div>
      </section>
    </div>
  `;
}

function renderReviewBoard(state) {
  return `
    <div class="grid-2">
      <section class="card">
        <h3>Create review</h3>
        ${renderReviewCreateForm(state.projects, state.tasks, state.actions, state.evidence)}
      </section>
      <section class="card">
        <h3>Create lesson</h3>
        ${renderLessonCreateForm(state.projects, state.tasks, state.actions, state.evidence, state.reviews)}
      </section>
    </div>

    <div class="grid-2">
      <section class="card">
        <h3>Recent reviews</h3>
        <div class="stack">${recentItems(state.reviews, 6).map(renderReviewItem).join("") || `<div class="note">No reviews yet.</div>`}</div>
      </section>
      <section class="card">
        <h3>Recent lessons</h3>
        <div class="stack">
          ${recentItems(state.lessons, 6).map(renderLessonItem).join("") || `<div class="note">No lessons yet.</div>`}
        </div>
      </section>
    </div>
  `;
}

function renderRecoveryBoard(state) {
  return `
    <div class="grid-2">
      <section class="card">
        <h3>Create recovery</h3>
        ${renderRecoveryCreateForm(state.projects, state.tasks, state.actions, state.evidence, state.reviews)}
      </section>
      <section class="card">
        <h3>Blocked and recovering</h3>
        <div class="stack">
          ${recentItems(state.tasks.filter((task) => task.status === "BLOCKED" || task.status === "WAITING"), 4).map((task) => renderTaskItem(task, state)).join("") || `<div class="note">No blocked tasks yet.</div>`}
          ${recentItems(state.recoveries, 4).map(renderRecoveryItem).join("") || `<div class="note">No recovery state yet.</div>`}
        </div>
      </section>
    </div>
  `;
}

function renderSelectedObjectPanel(state) {
  const selectedType = state.selectedObjectType || "";
  const selectedId = state.selectedObjectId || "";
  if (!selectedType || !selectedId) {
    return `
      <div class="note">
        Select a project or task to inspect its operational trail.
      </div>
    `;
  }

  const selected = resolveObjectRef(state, selectedType, selectedId);
  if (!selected) {
    return `<div class="note">Select a project or task to inspect its operational trail.</div>`;
  }

  if (selectedType === "project") {
    return renderProjectDrilldown(state, selected);
  }

  if (selectedType === "task") {
    return renderTaskDrilldown(state, selected);
  }

  return `<div class="note">Select a project or task to inspect its operational trail.</div>`;
}

function renderProjectDrilldown(state, project) {
  const history = getProjectHistory(state, project.id, 8);
  const taskIds = relatedTaskIdsForProject(state, project.id);
  const linkedRelationships = relationshipsForObject(state, "project", project.id);
  return `
    <div class="action-row">
      <div class="eyebrow">Selected object</div>
      <button type="button" data-selection-clear>Clear selection</button>
    </div>
    <h3>Selected object</h3>
    <div class="item">
      <h4>${escapeHtml(project.name)}</h4>
      <div class="tiny">Type: project</div>
      <div class="tiny">Current state: ${escapeHtml(project.status)}</div>
      <div class="tiny">Phase: ${escapeHtml(project.currentPhase || "n/a")}</div>
      <div class="tiny">Linked tasks: ${escapeHtml(taskIds.length ? taskIds.join(", ") : "none")}</div>
      <div class="tiny">Linked relationships: ${escapeHtml(linkedRelationships.length ? `${linkedRelationships.length} active` : "none")}</div>
    </div>
    <div class="grid-2">
      <section class="card">
        <h3>Linked relationships</h3>
        <div class="stack">${renderRelationshipTrail(state, linkedRelationships, "project", project.id) || `<div class="note">No active relationships yet.</div>`}</div>
      </section>
      <section class="card">
        <h3>Recent events</h3>
        <div class="stack">${renderHistoryTimeline(history.filter((entry) => entry.kind === "event")) || `<div class="note">No events yet.</div>`}</div>
      </section>
    </div>
    <div class="grid-2">
      <section class="card">
        <h3>State history</h3>
        <div class="stack">${renderHistoryTimeline(history.filter((entry) => entry.kind === "state")) || `<div class="note">No state history yet.</div>`}</div>
      </section>
      <section class="card">
        <h3>Action / evidence traces</h3>
        <div class="stack">${renderHistoryTimeline(history.filter((entry) => entry.kind === "action" || entry.kind === "evidence")) || `<div class="note">No action/evidence traces yet.</div>`}</div>
      </section>
    </div>
    <div class="grid-3">
      <section class="card">
        <h3>Linked reviews</h3>
        <div class="stack">${renderCollectionList(linkedReviewsForObject(state, "project", project.id), renderReviewItem, "No linked reviews yet.")}</div>
      </section>
      <section class="card">
        <h3>Linked lessons</h3>
        <div class="stack">${renderCollectionList(linkedLessonsForObject(state, "project", project.id), renderLessonItem, "No linked lessons yet.")}</div>
      </section>
      <section class="card">
        <h3>Linked recoveries</h3>
        <div class="stack">${renderCollectionList(linkedRecoveriesForObject(state, "project", project.id), renderRecoveryItem, "No linked recoveries yet.")}</div>
      </section>
    </div>
    <section class="card">
      <h3>Relationship history</h3>
      <div class="stack">${renderHistoryTimeline(history.filter((entry) => entry.kind === "relationship")) || `<div class="note">No relationship history yet.</div>`}</div>
    </section>
  `;
}

function renderTaskDrilldown(state, task) {
  const history = getTaskHistory(state, task.id, 8);
  const taskRelationships = relationshipsForObject(state, "task", task.id);
  return `
    <div class="action-row">
      <div class="eyebrow">Selected object</div>
      <button type="button" data-selection-clear>Clear selection</button>
    </div>
    <h3>Selected object</h3>
    <div class="item">
      <h4>${escapeHtml(task.title)}</h4>
      <div class="tiny">Type: task</div>
      <div class="tiny">Current state: ${escapeHtml(task.status)}</div>
      <div class="tiny">Priority: ${escapeHtml(task.priority)}</div>
      <div class="tiny">Project: ${escapeHtml(state.projects.find((project) => project.id === task.projectId)?.name || task.projectId || "n/a")}</div>
      <div class="tiny">Linked relationships: ${escapeHtml(taskRelationships.length ? `${taskRelationships.length} active` : "none")}</div>
    </div>
    <div class="grid-2">
      <section class="card">
        <h3>Linked relationships</h3>
        <div class="stack">${renderRelationshipTrail(state, taskRelationships, "task", task.id) || `<div class="note">No active relationships yet.</div>`}</div>
      </section>
      <section class="card">
        <h3>Recent events</h3>
        <div class="stack">${renderHistoryTimeline(history.filter((entry) => entry.kind === "event")) || `<div class="note">No events yet.</div>`}</div>
      </section>
    </div>
    <div class="grid-2">
      <section class="card">
        <h3>State history</h3>
        <div class="stack">${renderHistoryTimeline(history.filter((entry) => entry.kind === "state")) || `<div class="note">No state history yet.</div>`}</div>
      </section>
      <section class="card">
        <h3>Action / evidence traces</h3>
        <div class="stack">${renderHistoryTimeline(history.filter((entry) => entry.kind === "action" || entry.kind === "evidence")) || `<div class="note">No action/evidence traces yet.</div>`}</div>
      </section>
    </div>
    <div class="grid-3">
      <section class="card">
        <h3>Linked reviews</h3>
        <div class="stack">${renderCollectionList(linkedReviewsForObject(state, "task", task.id), renderReviewItem, "No linked reviews yet.")}</div>
      </section>
      <section class="card">
        <h3>Linked lessons</h3>
        <div class="stack">${renderCollectionList(linkedLessonsForObject(state, "task", task.id), renderLessonItem, "No linked lessons yet.")}</div>
      </section>
      <section class="card">
        <h3>Linked recoveries</h3>
        <div class="stack">${renderCollectionList(linkedRecoveriesForObject(state, "task", task.id), renderRecoveryItem, "No linked recoveries yet.")}</div>
      </section>
    </div>
    <section class="card">
      <h3>Relationship history</h3>
      <div class="stack">${renderHistoryTimeline(history.filter((entry) => entry.kind === "relationship")) || `<div class="note">No relationship history yet.</div>`}</div>
    </section>
  `;
}

function renderProjectCreateForm() {
  return `
    <form class="stack" data-mutation="project-create">
      <div class="field-grid">
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Current phase
          <input name="currentPhase" placeholder="Planning" />
        </label>
      </div>
      <div class="field-grid">
        <label>
          Start date
          <input name="startDate" type="date" />
        </label>
        <label>
          Target date
          <input name="targetDate" type="date" />
        </label>
      </div>
      <label>
        Status
        <select name="status">
          ${renderOptions(PROJECT_STATUSES, "PLANNED")}
        </select>
      </label>
      <div class="form-actions">
        <button type="submit">Create project</button>
      </div>
    </form>
  `;
}

function renderTaskCreateForm(projects) {
  const defaultProjectId = projects[0]?.id || "";
  return `
    <form class="stack" data-mutation="task-create">
      <div class="field-grid">
        <label>
          Title
          <input name="title" required />
        </label>
        <label>
          Project
          <select name="projectId">
            ${renderProjectOptions(projects, defaultProjectId)}
          </select>
        </label>
      </div>
      <div class="field-grid">
        <label>
          Priority
          <select name="priority">
            ${renderOptions(TASK_PRIORITIES, "MEDIUM")}
          </select>
        </label>
        <label>
          Status
          <select name="status">
            ${renderOptions(TASK_STATUSES, "TODO")}
          </select>
        </label>
      </div>
      <div class="form-actions">
        <button type="submit">Create task</button>
      </div>
    </form>
  `;
}

function renderProjectItem(project, state, graph) {
  const linkedTasks = state.tasks.filter((task) => task.projectId === project.id);
  const graphLinkedTasks = (state.relationships || [])
    .filter(
      (relationship) =>
        relationship.status === "ACTIVE" &&
        relationship.relationType === "contains" &&
        relationship.sourceType === "project" &&
        relationship.sourceId === project.id &&
        relationship.targetType === "task"
    )
    .map((relationship) => state.tasks.find((task) => task.id === relationship.targetId)?.title || relationship.targetId)
    .filter(Boolean);
  const graphBlockedTasks = linkedTasks
    .filter((task) => task.status === "BLOCKED" || task.status === "WAITING" || (graph.blockedByTask.get(task.id) || []).length > 0)
    .map((task) => task.title);
  const graphDependencyTasks = linkedTasks
    .filter((task) => (graph.dependenciesByTask.get(task.id) || []).length > 0)
    .map((task) => task.title);
  const selected = isSelectedObject(state, "project", project.id) ? " selected" : "";
  return `
    <div class="item${selected}" data-object-type="project" data-object-id="${escapeHtml(project.id)}">
      <h4>${escapeHtml(project.name)}</h4>
      <div class="tiny">Status: ${escapeHtml(project.status)} | Phase: ${escapeHtml(project.currentPhase || "n/a")}</div>
      <div class="tiny">Window: ${escapeHtml(project.startDate || "n/a")} -> ${escapeHtml(project.targetDate || "open")}</div>
      <div class="tiny">Linked tasks: ${escapeHtml(graphLinkedTasks.length ? graphLinkedTasks.join(", ") : "none")}</div>
      <div class="tiny">Blocked tasks: ${escapeHtml(graphBlockedTasks.length ? graphBlockedTasks.join(", ") : "none")}</div>
      <div class="tiny">Dependencies: ${escapeHtml(graphDependencyTasks.length ? graphDependencyTasks.join(", ") : "none")}</div>
      <div class="badges">
        <span class="badge">${escapeHtml(linkedTasks.length)} task(s)</span>
        <span class="badge">${escapeHtml(project.status)}</span>
      </div>
      <div class="task-actions">
        ${renderStateButtons("project", project.id, PROJECT_STATE_BUTTONS)}
      </div>
      <details>
        <summary>Edit project</summary>
        <form class="stack" data-mutation="project-update">
          <input type="hidden" name="id" value="${escapeHtml(project.id)}" />
          <div class="field-grid">
            <label>
              Name
              <input name="name" value="${escapeHtml(project.name)}" />
            </label>
            <label>
              Current phase
              <input name="currentPhase" value="${escapeHtml(project.currentPhase || "")}" />
            </label>
          </div>
          <div class="field-grid">
            <label>
              Start date
              <input name="startDate" type="date" value="${escapeHtml(project.startDate || "")}" />
            </label>
            <label>
              Target date
              <input name="targetDate" type="date" value="${escapeHtml(project.targetDate || "")}" />
            </label>
          </div>
          <label>
            Status
            <select name="status">
              ${renderOptions(PROJECT_STATUSES, project.status)}
            </select>
          </label>
          <div class="form-actions">
            <button type="submit">Save project</button>
          </div>
        </form>
      </details>

      <details>
        <summary>History</summary>
        <div class="stack">
          ${renderHistoryTimeline(getProjectHistory(state, project.id, 6))}
        </div>
      </details>
    </div>
  `;
}

function renderTaskItem(task, state) {
  const projectName = state.projects.find((project) => project.id === task.projectId)?.name || task.projectId || "n/a";
  const graph = buildGraph(state);
  const dependencyNames = graph.dependenciesByTask.get(task.id) || [];
  const blockedByNames = graph.blockedByTask.get(task.id) || [];
  const selected = isSelectedObject(state, "task", task.id) ? " selected" : "";
  return `
    <div class="item${selected}" data-object-type="task" data-object-id="${escapeHtml(task.id)}">
      <h4>${escapeHtml(task.title)}</h4>
      <div class="tiny">Status: ${escapeHtml(task.status)} | Priority: ${escapeHtml(task.priority)}</div>
      <div class="tiny">Project: ${escapeHtml(projectName)}</div>
      <div class="tiny">Depends on: ${escapeHtml(dependencyNames.length ? dependencyNames.join(", ") : "none")}</div>
      <div class="tiny">Blocked by: ${escapeHtml(blockedByNames.length ? blockedByNames.join(", ") : "none")}</div>
      <div class="badges">
        <span class="badge">${escapeHtml(task.status)}</span>
        <span class="badge">${escapeHtml(task.priority)}</span>
      </div>
      <div class="task-actions">
        ${renderStateButtons("task", task.id, TASK_STATE_BUTTONS)}
      </div>
      <details>
        <summary>Edit task</summary>
        <form class="stack" data-mutation="task-update">
          <input type="hidden" name="id" value="${escapeHtml(task.id)}" />
          <div class="field-grid">
            <label>
              Title
              <input name="title" value="${escapeHtml(task.title)}" />
            </label>
            <label>
              Project
              <select name="projectId">
                ${renderProjectOptions(state.projects, task.projectId)}
              </select>
            </label>
          </div>
          <div class="field-grid">
            <label>
              Priority
              <select name="priority">
                ${renderOptions(TASK_PRIORITIES, task.priority)}
              </select>
            </label>
            <label>
              Status
              <select name="status">
                ${renderOptions(TASK_STATUSES, task.status)}
              </select>
            </label>
          </div>
          <div class="form-actions">
            <button type="submit">Save task</button>
          </div>
        </form>
      </details>

      <details>
        <summary>History</summary>
        <div class="stack">
          ${renderHistoryTimeline(getTaskHistory(state, task.id, 6))}
        </div>
      </details>
    </div>
  `;
}

function renderRelationshipCreateForm(state) {
  return `
    <form class="stack" data-mutation="relationship-create">
      <div class="field-grid">
        <label>
          Source object
          <select name="sourceObject">
            ${renderObjectOptions(state, true)}
          </select>
        </label>
        <label>
          Relationship type
          <select name="relationType">
            ${renderOptions(RELATIONSHIP_TYPES, "contains")}
          </select>
        </label>
      </div>
      <label>
        Target object
        <select name="targetObject">
          ${renderObjectOptions(state, false)}
        </select>
      </label>
      <div class="form-actions">
        <button type="submit">Create relationship</button>
      </div>
    </form>
  `;
}

function renderRelationshipItem(relationship, state) {
  const sourceLabel = describeObject(state, relationship.sourceType, relationship.sourceId);
  const targetLabel = describeObject(state, relationship.targetType, relationship.targetId);
  return `
    <div class="item">
      <h4>${escapeHtml(relationship.relationType)}</h4>
      <div class="tiny">${escapeHtml(sourceLabel)} -> ${escapeHtml(targetLabel)}</div>
      <div class="tiny">Status: ${escapeHtml(relationship.status)}</div>
      <div class="task-actions">
        <button type="button" data-relationship-delete data-relationship-id="${escapeHtml(relationship.id)}">Delete</button>
      </div>
    </div>
  `;
}

function renderActionCreateForm(projects, tasks) {
  const defaultProjectId = projects[0]?.id || "";
  const defaultTaskId = tasks[0]?.id || "";
  return `
    <form class="stack" data-mutation="action-create">
      <div class="field-grid">
        <label>
          Title
          <input name="title" required />
        </label>
        <label>
          Project
          <select name="projectId">
            ${renderProjectOptions(projects, defaultProjectId)}
          </select>
        </label>
      </div>
      <div class="field-grid">
        <label>
          Task
          <select name="taskId">
            ${renderTaskOptions(tasks, defaultTaskId)}
          </select>
        </label>
        <label>
          Time
          <input name="actionTime" type="datetime-local" />
        </label>
      </div>
      <div class="field-grid">
        <label>
          Expected outcome
          <input name="expectedOutcome" />
        </label>
        <label>
          Actual result
          <input name="actualResult" />
        </label>
      </div>
      <div class="form-actions">
        <button type="submit">Record action</button>
      </div>
    </form>
  `;
}

function renderEvidenceCreateForm(projects, tasks, actions) {
  const defaultProjectId = projects[0]?.id || "";
  const defaultTaskId = tasks[0]?.id || "";
  const defaultActionId = actions[0]?.id || "";
  return `
    <form class="stack" data-mutation="evidence-create">
      <div class="field-grid">
        <label>
          Title
          <input name="title" required />
        </label>
        <label>
          Kind
          <select name="kind">
            ${renderOptions(["text", "link", "file", "path", "document"], "text")}
          </select>
        </label>
      </div>
      <div class="field-grid">
        <label>
          Project
          <select name="projectId">
            ${renderProjectOptions(projects, defaultProjectId)}
          </select>
        </label>
        <label>
          Task
          <select name="taskId">
            ${renderTaskOptions(tasks, defaultTaskId)}
          </select>
        </label>
      </div>
      <div class="field-grid">
        <label>
          Linked action
          <select name="linkedActionId">
            ${renderActionOptions(actions, defaultActionId)}
          </select>
        </label>
        <label>
          Time
          <input name="time" type="datetime-local" />
        </label>
      </div>
      <label>
        Note
        <textarea name="note"></textarea>
      </label>
      <div class="form-actions">
        <button type="submit">Record evidence</button>
      </div>
    </form>
  `;
}

function renderActivityItem(event) {
  return `
    <div class="item">
      <h4>${escapeHtml(event.type)}</h4>
      <div class="tiny">${escapeHtml(event.targetType || "EVENT")}:${escapeHtml(event.targetId || "n/a")}</div>
      <div class="tiny">${escapeHtml(event.previousState || "n/a")} -> ${escapeHtml(event.newState || "n/a")}</div>
      <div class="tiny">${escapeHtml(event.note || "")}</div>
      <div class="tiny">${formatTime(event.occurredAt)}</div>
    </div>
  `;
}

function renderHistoryTimeline(entries) {
  return entries
    .map(
      (entry) => `
        <div class="item">
          <h4>${escapeHtml(entry.title)}</h4>
          <div class="tiny">${escapeHtml(entry.detail || "")}</div>
          <div class="badges">
            <span class="badge">${escapeHtml(entry.kind || "history")}</span>
            ${entry.tone === "danger" ? '<span class="badge danger">changed</span>' : ""}
          </div>
          <div class="tiny">${formatTime(entry.time)}</div>
        </div>`
    )
    .join("");
}

function renderEventItem(event) {
  return `
    <div class="item">
      <h4>${escapeHtml(event.type)}</h4>
      <div class="tiny">${escapeHtml(event.targetType || "EVENT")} | ${escapeHtml(event.targetId || "n/a")}</div>
      <div class="tiny">${escapeHtml(event.previousState || "n/a")} -> ${escapeHtml(event.newState || "n/a")}</div>
      <div class="tiny">${escapeHtml(event.note || "")}</div>
      <div class="tiny">${formatTime(event.occurredAt)}</div>
    </div>
  `;
}

function renderActionItem(action) {
  return `
    <div class="item">
      <h4>${escapeHtml(action.title)}</h4>
      <div class="tiny">Expected: ${escapeHtml(action.expectedOutcome)}</div>
      <div class="tiny">Actual: ${escapeHtml(action.actualResult)}</div>
      <div class="tiny">Project: ${escapeHtml(action.projectId || "n/a")} | Task: ${escapeHtml(action.taskId || "n/a")}</div>
    </div>
  `;
}

function renderEvidenceItem(evidence) {
  return `
    <div class="item">
      <h4>${escapeHtml(evidence.title)}</h4>
      <div class="tiny">${escapeHtml(evidence.kind)} | ${escapeHtml(evidence.note)}</div>
      <div class="tiny">Project: ${escapeHtml(evidence.projectId || "n/a")} | Task: ${escapeHtml(evidence.taskId || "n/a")}</div>
      <div class="tiny">Action: ${escapeHtml(evidence.linkedActionId || "n/a")}</div>
    </div>
  `;
}

function renderReviewItem(review) {
  return `
    <div class="item">
      <h4>${escapeHtml(review.title)}</h4>
      <div class="tiny">${escapeHtml(review.summary)}</div>
      <div class="tiny">${escapeHtml(review.result)}</div>
      <div class="tiny">Project: ${escapeHtml(review.projectId || "n/a")} | Task: ${escapeHtml(review.taskId || "n/a")} | Action: ${escapeHtml(review.actionId || "n/a")} | Evidence: ${escapeHtml(review.evidenceId || "n/a")}</div>
    </div>
  `;
}

function renderDecisionItem(decision) {
  return `
    <div class="item">
      <h4>${escapeHtml(decision.title)}</h4>
      <div class="tiny">${escapeHtml(decision.reason)}</div>
      <div class="badges">
        <span class="badge">${escapeHtml(decision.outcome)}</span>
      </div>
    </div>
  `;
}

function renderLessonItem(lesson) {
  return `
    <div class="item">
      <h4>${escapeHtml(lesson.title)}</h4>
      <div class="tiny">${escapeHtml(lesson.source)}</div>
      <div class="tiny">Project: ${escapeHtml(lesson.projectId || "n/a")} | Task: ${escapeHtml(lesson.taskId || "n/a")} | Action: ${escapeHtml(lesson.actionId || "n/a")} | Evidence: ${escapeHtml(lesson.evidenceId || "n/a")}</div>
    </div>
  `;
}

function renderRecoveryItem(recovery) {
  return `
    <div class="item">
      <h4>${escapeHtml(recovery.title)}</h4>
      <div class="tiny">${escapeHtml(recovery.interruption)}</div>
      <div class="tiny">${escapeHtml(recovery.nextSafeAction)}</div>
      <div class="tiny">Project: ${escapeHtml(recovery.projectId || "n/a")} | Task: ${escapeHtml(recovery.taskId || "n/a")} | Action: ${escapeHtml(recovery.actionId || "n/a")} | Evidence: ${escapeHtml(recovery.evidenceId || "n/a")}</div>
    </div>
  `;
}

function renderReviewCreateForm(projects, tasks, actions, evidence) {
  const defaultProjectId = projects[0]?.id || "";
  const defaultTaskId = tasks[0]?.id || "";
  const defaultActionId = actions[actions.length - 1]?.id || "";
  const defaultEvidenceId = evidence[evidence.length - 1]?.id || "";
  return `
    <form class="stack" data-mutation="review-create">
      <div class="field-grid">
        <label>
          Title
          <input name="title" required />
        </label>
        <label>
          Project
          <select name="projectId">
            ${renderProjectOptions(projects, defaultProjectId)}
          </select>
        </label>
      </div>
      <div class="field-grid">
        <label>
          Task
          <select name="taskId">
            ${renderTaskOptions(tasks, defaultTaskId)}
          </select>
        </label>
        <label>
          Action
          <select name="actionId">
            ${renderReferenceOptions(actions, defaultActionId, (item) => item.title, "Not linked")}
          </select>
        </label>
      </div>
      <div class="field-grid">
        <label>
          Evidence
          <select name="evidenceId">
            ${renderReferenceOptions(evidence, defaultEvidenceId, (item) => item.title, "Not linked")}
          </select>
        </label>
        <label>
          Reviewed at
          <input name="reviewedAt" type="datetime-local" />
        </label>
      </div>
      <label>
        Summary
        <textarea name="summary"></textarea>
      </label>
      <label>
        Result
        <textarea name="result"></textarea>
      </label>
      <div class="form-actions">
        <button type="submit">Record review</button>
      </div>
    </form>
  `;
}

function renderLessonCreateForm(projects, tasks, actions, evidence, reviews) {
  const defaultProjectId = projects[0]?.id || "";
  const defaultTaskId = tasks[0]?.id || "";
  const defaultReviewId = reviews[reviews.length - 1]?.id || "";
  const defaultActionId = actions[actions.length - 1]?.id || "";
  const defaultEvidenceId = evidence[evidence.length - 1]?.id || "";
  return `
    <form class="stack" data-mutation="lesson-create">
      <div class="field-grid">
        <label>
          Title
          <input name="title" required />
        </label>
        <label>
          Source
          <input name="source" placeholder="Review, event, or pattern source" />
        </label>
      </div>
      <div class="field-grid">
        <label>
          Project
          <select name="projectId">
            ${renderProjectOptions(projects, defaultProjectId)}
          </select>
        </label>
        <label>
          Task
          <select name="taskId">
            ${renderTaskOptions(tasks, defaultTaskId)}
          </select>
        </label>
      </div>
      <div class="field-grid">
        <label>
          Review
          <select name="reviewId">
            ${renderReferenceOptions(reviews, defaultReviewId, (item) => item.title, "Not linked")}
          </select>
        </label>
        <label>
          Action
          <select name="actionId">
            ${renderReferenceOptions(actions, defaultActionId, (item) => item.title, "Not linked")}
          </select>
        </label>
      </div>
      <div class="field-grid">
        <label>
          Evidence
          <select name="evidenceId">
            ${renderReferenceOptions(evidence, defaultEvidenceId, (item) => item.title, "Not linked")}
          </select>
        </label>
        <label>
          Learned at
          <input name="learnedAt" type="datetime-local" />
        </label>
      </div>
      <div class="form-actions">
        <button type="submit">Record lesson</button>
      </div>
    </form>
  `;
}

function renderRecoveryCreateForm(projects, tasks, actions, evidence, reviews) {
  const defaultProjectId = projects[0]?.id || "";
  const defaultTaskId = tasks[0]?.id || "";
  const defaultReviewId = reviews[reviews.length - 1]?.id || "";
  const defaultActionId = actions[actions.length - 1]?.id || "";
  const defaultEvidenceId = evidence[evidence.length - 1]?.id || "";
  return `
    <form class="stack" data-mutation="recovery-create">
      <div class="field-grid">
        <label>
          Title
          <input name="title" required />
        </label>
        <label>
          Interruption
          <input name="interruption" placeholder="What stopped the work?" />
        </label>
      </div>
      <div class="field-grid">
        <label>
          Project
          <select name="projectId">
            ${renderProjectOptions(projects, defaultProjectId)}
          </select>
        </label>
        <label>
          Task
          <select name="taskId">
            ${renderTaskOptions(tasks, defaultTaskId)}
          </select>
        </label>
      </div>
      <div class="field-grid">
        <label>
          Review
          <select name="reviewId">
            ${renderReferenceOptions(reviews, defaultReviewId, (item) => item.title, "Not linked")}
          </select>
        </label>
        <label>
          Action
          <select name="actionId">
            ${renderReferenceOptions(actions, defaultActionId, (item) => item.title, "Not linked")}
          </select>
        </label>
      </div>
      <div class="field-grid">
        <label>
          Evidence
          <select name="evidenceId">
            ${renderReferenceOptions(evidence, defaultEvidenceId, (item) => item.title, "Not linked")}
          </select>
        </label>
        <label>
          Last valid state
          <input name="lastValidState" />
        </label>
      </div>
      <label>
        Next safe action
        <input name="nextSafeAction" />
      </label>
      <label>
        Notes
        <textarea name="notes"></textarea>
      </label>
      <div class="form-actions">
        <button type="submit">Record recovery</button>
      </div>
    </form>
  `;
}

function renderStateItem(state) {
  return `
    <div class="item">
      <h4>${escapeHtml(state.subjectType)}:${escapeHtml(state.subjectId)}</h4>
      <div class="tiny">${escapeHtml(state.value)}</div>
    </div>
  `;
}

function renderProjectOptions(projects, selectedId) {
  if (!projects.length) {
    return `<option value="">No project available</option>`;
  }

  return projects
    .map(
      (project) => `
        <option value="${escapeHtml(project.id)}" ${project.id === selectedId ? "selected" : ""}>
          ${escapeHtml(project.name)}
        </option>`
    )
    .join("");
}

function renderTaskOptions(tasks, selectedId) {
  if (!tasks.length) {
    return `<option value="">No task available</option>`;
  }

  return tasks
    .map(
      (task) => `
        <option value="${escapeHtml(task.id)}" ${task.id === selectedId ? "selected" : ""}>
          ${escapeHtml(task.title)}
        </option>`
    )
    .join("");
}

function renderActionOptions(actions, selectedId) {
  if (!actions.length) {
    return `<option value="">No action available</option>`;
  }

  return actions
    .map(
      (action) => `
        <option value="${escapeHtml(action.id)}" ${action.id === selectedId ? "selected" : ""}>
          ${escapeHtml(action.title)}
        </option>`
    )
    .join("");
}

function renderObjectOptions(state, sourceSide = true) {
  const projectOptions = state.projects.map((project) => ({
    value: `project:${project.id}`,
    label: `Project: ${project.name}`,
  }));
  const taskOptions = state.tasks.map((task) => ({
    value: `task:${task.id}`,
    label: `Task: ${task.title}`,
  }));
  const options = sourceSide ? [...projectOptions, ...taskOptions] : [...taskOptions, ...projectOptions];
  const selectedValue = options[0]?.value || "";

  return options
    .map(
      (option) => `
        <option value="${escapeHtml(option.value)}" ${option.value === selectedValue ? "selected" : ""}>
          ${escapeHtml(option.label)}
        </option>`
    )
    .join("");
}

function renderOptions(values, selectedValue) {
  return values
    .map(
      (value) => `
        <option value="${escapeHtml(value)}" ${value === selectedValue ? "selected" : ""}>
          ${escapeHtml(value)}
        </option>`
    )
    .join("");
}

function renderReferenceOptions(items, selectedValue, labelGetter, emptyLabel = "Not linked") {
  const baseOptions = [
    `<option value="" ${selectedValue ? "" : "selected"}>${escapeHtml(emptyLabel)}</option>`,
    ...items.map(
      (item) => `
        <option value="${escapeHtml(item.id)}" ${item.id === selectedValue ? "selected" : ""}>
          ${escapeHtml(labelGetter(item))}
        </option>`
    ),
  ];
  return baseOptions.join("");
}

function renderStateButtons(kind, id, states) {
  return states
    .map(
      (status) => `
        <button
          type="button"
          data-${kind}-state="${escapeHtml(status)}"
          data-${kind}-id="${escapeHtml(id)}"
          data-state="${escapeHtml(status)}"
        >
          ${escapeHtml(status)}
        </button>`
    )
    .join("");
}

function renderRelationshipTrail(state, relationships, objectType, objectId) {
  return relationships
    .map((relationship) => {
      const outgoing = relationship.sourceType === objectType && relationship.sourceId === objectId;
      const directionLabel = outgoing ? "outgoing" : "incoming";
      return `
        <div class="item">
          <h4>${escapeHtml(relationship.relationType)}</h4>
          <div class="tiny">Direction: ${escapeHtml(directionLabel)} (${escapeHtml(relationship.sourceType)} -> ${escapeHtml(relationship.targetType)})</div>
          <div class="action-row">
            ${renderRelationshipEndpoint(state, relationship.sourceType, relationship.sourceId)}
            <span class="tiny" aria-hidden="true">→</span>
            ${renderRelationshipEndpoint(state, relationship.targetType, relationship.targetId)}
          </div>
          <div class="tiny">Status: ${escapeHtml(relationship.status)}</div>
        </div>
      `;
    })
    .join("");
}

function renderCollectionList(items, renderer, emptyMessage) {
  if (!items.length) {
    return `<div class="note">${escapeHtml(emptyMessage)}</div>`;
  }

  return items.map(renderer).join("");
}

function linkedReviewsForObject(state, objectType, objectId) {
  return (state.reviews || []).filter((review) => {
    return [review.projectId, review.taskId, review.actionId, review.evidenceId].includes(objectId);
  });
}

function linkedLessonsForObject(state, objectType, objectId) {
  return (state.lessons || []).filter((lesson) => {
    return [lesson.projectId, lesson.taskId, lesson.actionId, lesson.evidenceId, lesson.reviewId].includes(objectId);
  });
}

function linkedRecoveriesForObject(state, objectType, objectId) {
  return (state.recoveries || []).filter((recovery) => {
    return [recovery.projectId, recovery.taskId, recovery.actionId, recovery.evidenceId, recovery.reviewId].includes(objectId);
  });
}

function renderRelationshipEndpoint(state, type, id) {
  const resolved = resolveObjectRef(state, type, id);
  if (!resolved) {
    return `<span class="note">Missing ${escapeHtml(type || "object")}:${escapeHtml(id || "n/a")}</span>`;
  }

  const label = type === "project" ? resolved.name : resolved.title;
  return `
    <button type="button" data-object-type="${escapeHtml(type)}" data-object-id="${escapeHtml(id)}">
      ${escapeHtml(type)}: ${escapeHtml(label)}
    </button>
  `;
}

function relatedTaskIdsForProject(state, projectId) {
  return (state.tasks || [])
    .filter((task) => task.projectId === projectId)
    .map((task) => task.title || task.id);
}

function relationshipsForObject(state, objectType, objectId) {
  return (state.relationships || []).filter((relationship) => {
    if (relationship.status !== "ACTIVE") {
      return false;
    }

    return (
      (relationship.sourceType === objectType && relationship.sourceId === objectId) ||
      (relationship.targetType === objectType && relationship.targetId === objectId)
    );
  });
}

function resolveObjectRef(state, type, id) {
  if (type === "project") {
    return state.projects.find((project) => project.id === id) || null;
  }

  if (type === "task") {
    return state.tasks.find((task) => task.id === id) || null;
  }

  return null;
}

function buildGraph(state) {
  const dependenciesByTask = new Map();
  const blockedByTask = new Map();

  for (const relationship of state.relationships || []) {
    if (relationship.status !== "ACTIVE") continue;
    if (relationship.sourceType !== "task" || relationship.targetType !== "task") continue;

    const sourceTask = state.tasks.find((task) => task.id === relationship.sourceId);
    const targetTask = state.tasks.find((task) => task.id === relationship.targetId);
    if (!sourceTask || !targetTask) continue;

    if (relationship.relationType === "depends_on") {
      pushUnique(dependenciesByTask, sourceTask.id, targetTask.title);
      pushUnique(blockedByTask, targetTask.id, sourceTask.title);
    }

    if (relationship.relationType === "blocks") {
      pushUnique(blockedByTask, targetTask.id, sourceTask.title);
    }
  }

  return { dependenciesByTask, blockedByTask };
}

function isSelectedObject(state, type, id) {
  return state.selectedObjectType === type && state.selectedObjectId === id;
}

function resolveSelectionObject(state, type, id) {
  if (type === "project") {
    return state.projects.find((project) => project.id === id) || null;
  }

  if (type === "task") {
    return state.tasks.find((task) => task.id === id) || null;
  }

  return null;
}

function describeObject(state, type, id) {
  if (type === "project") {
    return `Project: ${state.projects.find((project) => project.id === id)?.name || id}`;
  }

  if (type === "task") {
    return `Task: ${state.tasks.find((task) => task.id === id)?.title || id}`;
  }

  return `${type || "object"}:${id || "n/a"}`;
}

function pushUnique(map, key, value) {
  const list = map.get(key) || [];
  if (!list.includes(value)) {
    list.push(value);
    map.set(key, list);
  }
}

function latestItem(items) {
  return items[items.length - 1] || null;
}

function recentItems(items, count = 3) {
  return items.slice(Math.max(0, items.length - count)).reverse();
}

function formatTime(value) {
  if (!value) return "n/a";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function capitalize(value) {
  const text = String(value ?? "");
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "";
}
