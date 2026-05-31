import { createConstructionStore } from "./modules/construction/application/store.js?v=20260601b";
import { createActionMutations } from "./modules/construction/application/actionMutations.js?v=20260601b";
import { createEvidenceMutations } from "./modules/construction/application/evidenceMutations.js?v=20260601b";
import { createLessonMutations } from "./modules/construction/application/lessonMutations.js?v=20260601b";
import { createProjectMutations } from "./modules/construction/application/projectMutations.js?v=20260601b";
import { createRecoveryMutations } from "./modules/construction/application/recoveryMutations.js?v=20260601b";
import { createRelationshipMutations } from "./modules/construction/application/relationshipMutations.js?v=20260601b";
import { createReviewMutations } from "./modules/construction/application/reviewMutations.js?v=20260601b";
import { createTaskMutations } from "./modules/construction/application/taskMutations.js?v=20260601b";
import { createConstructionSeed } from "./modules/construction/data/seed.js?v=20260601b";
import {
  getScreenMeta,
  renderFocusStrip,
  renderMeta,
  renderNavigation,
  renderScreen,
  renderSummary,
} from "./modules/construction/presentation/screens.js?v=20260601b";

const stateStore = createConstructionStore(createConstructionSeed());
const actionMutations = createActionMutations(stateStore);
const evidenceMutations = createEvidenceMutations(stateStore);
const lessonMutations = createLessonMutations(stateStore);
const projectMutations = createProjectMutations(stateStore);
const recoveryMutations = createRecoveryMutations(stateStore);
const relationshipMutations = createRelationshipMutations(stateStore);
const reviewMutations = createReviewMutations(stateStore);
const taskMutations = createTaskMutations(stateStore);
let pendingTrailFocus = false;
const runtimeEnv = getRuntimeEnv();

const nodes = {
  nav: document.getElementById("nav"),
  meta: document.getElementById("meta"),
  focus: document.getElementById("focus-strip"),
  title: document.getElementById("screen-title"),
  description: document.getElementById("screen-description"),
  summary: document.getElementById("summary"),
  board: document.getElementById("board"),
};

function resolveSelectedObject(state) {
  if (state.selectedObjectType === "project") {
    return state.projects.find((project) => project.id === state.selectedObjectId) || null;
  }

  if (state.selectedObjectType === "task") {
    return state.tasks.find((task) => task.id === state.selectedObjectId) || null;
  }

  return null;
}

function resolveView() {
  const hash = location.hash.replace(/^#/, "").trim();
  return hash || stateStore.getState().currentView || "command";
}

function render() {
  const state = {
    ...stateStore.getState(),
    currentView: resolveView(),
  };

  if (state.currentView !== stateStore.getState().currentView) {
    stateStore.setView(state.currentView);
    return;
  }

  if (state.selectedObjectType && state.selectedObjectId && !resolveSelectedObject(state)) {
    stateStore.clearSelection();
    return;
  }

  const meta = getScreenMeta(state.currentView);

  nodes.nav.innerHTML = renderNavigation(state.currentView);
  nodes.meta.innerHTML = renderMeta(state);
  nodes.focus.innerHTML = renderFocusStrip(state, meta.title);
  ensureFocusOpenButton(state);
  nodes.title.textContent = meta.title;
  nodes.description.textContent = meta.description;
  nodes.summary.innerHTML = renderSummary(state);
  nodes.board.innerHTML = renderScreen(state, state.currentView);

  if (pendingTrailFocus) {
    pendingTrailFocus = false;
    const selectedTrail = document.getElementById("selected-object-trail");
    selectedTrail?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function setView(view) {
  if (view === resolveView()) return;
  location.hash = view;
}

function selectObject(objectType, objectId) {
  stateStore.setSelection(objectType, objectId);
}

function handleSubmit(event) {
  const form = event.target.closest("form[data-mutation]");
  if (!form) return;

  event.preventDefault();
  const payload = Object.fromEntries(new FormData(form).entries());

  switch (form.dataset.mutation) {
    case "project-create":
      projectMutations.createProject(payload);
      break;
    case "project-update":
      projectMutations.updateProject(payload);
      break;
    case "task-create":
      taskMutations.createTask(payload);
      break;
    case "task-update":
      taskMutations.updateTask(payload);
      break;
    case "action-create":
      actionMutations.createAction(payload);
      break;
    case "evidence-create":
      evidenceMutations.createEvidence(payload);
      break;
    case "review-create":
      reviewMutations.createReview(payload);
      break;
    case "lesson-create":
      lessonMutations.createLesson(payload);
      break;
    case "recovery-create":
      recoveryMutations.createRecovery(payload);
      break;
    case "relationship-create":
      relationshipMutations.createRelationship(payload);
      break;
    default:
      return;
  }

  form.reset();
}

function handleClick(event) {
  const navButton = event.target.closest("[data-view]");
  if (navButton) {
    setView(navButton.dataset.view);
    return;
  }

  const projectStateButton = event.target.closest("[data-project-state]");
  if (projectStateButton) {
    projectMutations.changeProjectState(
      projectStateButton.dataset.projectId,
      projectStateButton.dataset.projectState,
      `Changed project state to ${projectStateButton.dataset.projectState}`
    );
    return;
  }

  const taskStateButton = event.target.closest("[data-task-state]");
  if (taskStateButton) {
    taskMutations.changeTaskState(
      taskStateButton.dataset.taskId,
      taskStateButton.dataset.taskState,
      `Changed task state to ${taskStateButton.dataset.taskState}`
    );
    return;
  }

  const relationshipDeleteButton = event.target.closest("[data-relationship-delete]");
  if (relationshipDeleteButton) {
    relationshipMutations.deleteRelationship(relationshipDeleteButton.dataset.relationshipId);
    return;
  }

  if (event.target.closest('[data-action="export"]')) {
    const snapshot = {
      currentView: resolveView(),
      ...stateStore.getState(),
    };
    navigator.clipboard?.writeText(JSON.stringify(snapshot, null, 2));
    return;
  }

  if (event.target.closest("[data-selection-clear]")) {
    stateStore.clearSelection();
    return;
  }

  if (event.target.closest("[data-focus-open]")) {
    openSelectedTrail();
    return;
  }

  if (event.target.closest("#focus-strip")) {
    openSelectedTrail();
    return;
  }

  const objectButton = event.target.closest("[data-object-type][data-object-id]");
  if (objectButton) {
    selectObject(objectButton.dataset.objectType, objectButton.dataset.objectId);
  }
}

function ensureFocusOpenButton(state) {
  const selected = resolveSelectedObject(state);
  if (!selected) {
    return;
  }

  const focusActions = nodes.focus.querySelector(".focus-actions");
  if (!focusActions || focusActions.querySelector("[data-focus-open]")) {
    return;
  }

  const button = document.createElement("button");
  button.type = "button";
  button.dataset.focusOpen = "true";
  button.textContent = "Open trail";
  focusActions.insertBefore(button, focusActions.firstChild);
}

function openSelectedTrail() {
  const state = stateStore.getState();
  if (!resolveSelectedObject(state)) {
    stateStore.clearSelection();
    return;
  }

  const currentView = resolveView();
  const hasVisibleTrail = currentView === "command" || currentView === "project" || currentView === "execution";
  if (hasVisibleTrail) {
    document.getElementById("selected-object-trail")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  pendingTrailFocus = true;
  setView("command");
}

function getRuntimeEnv() {
  try {
    return import.meta?.env || {};
  } catch {
    return {};
  }
}

if (runtimeEnv.VITE_ENABLE_REMOTE_HYDRATION_TEST === "true") {
  globalThis.__life_os_construction_hydrate_remote = async () => {
    return stateStore.repository?.hydrateRemoteTest?.() || null;
  };
}

window.addEventListener("hashchange", render);
document.addEventListener("submit", handleSubmit);
document.addEventListener("click", handleClick);
stateStore.subscribe(render);

if (!location.hash) {
  location.hash = "command";
}

render();
