// Construction objects stay graph-friendly: views may look list-like, but the domain is node-and-edge based.
// Projects, tasks, relationships, events, evidence, review, and recovery are operational objects, not spreadsheet rows.

const timestamps = (overrides = {}) => ({
  createdAt: "",
  updatedAt: "",
  ...overrides,
});

export const createProject = (overrides = {}) => ({
  id: "",
  name: "",
  status: "PLANNED",
  currentPhase: "",
  startDate: "",
  targetDate: "",
  ...timestamps(),
  ...overrides,
});

export const createTask = (overrides = {}) => ({
  id: "",
  title: "",
  status: "TODO",
  priority: "MEDIUM",
  projectId: "",
  stateId: "",
  ...timestamps(),
  ...overrides,
});

export const createRelationship = (overrides = {}) => ({
  id: "",
  sourceType: "",
  sourceId: "",
  targetType: "",
  targetId: "",
  relationType: "",
  status: "ACTIVE",
  ...timestamps(),
  ...overrides,
});

export const createState = (overrides = {}) => ({
  id: "",
  subjectType: "",
  subjectId: "",
  value: "",
  status: "ACTIVE",
  changedAt: "",
  ...timestamps(),
  ...overrides,
});

export const createEvent = (overrides = {}) => ({
  id: "",
  type: "",
  targetType: "",
  targetId: "",
  previousState: "",
  newState: "",
  occurredAt: "",
  note: "",
  ...timestamps(),
  ...overrides,
});

export const createAction = (overrides = {}) => ({
  id: "",
  title: "",
  status: "RECORDED",
  projectId: "",
  taskId: "",
  expectedOutcome: "",
  actualResult: "",
  actionTime: "",
  ...timestamps(),
  ...overrides,
});

export const createEvidence = (overrides = {}) => ({
  id: "",
  title: "",
  status: "RECORDED",
  kind: "",
  projectId: "",
  taskId: "",
  linkedActionId: "",
  time: "",
  note: "",
  ...timestamps(),
  ...overrides,
});

export const createReview = (overrides = {}) => ({
  id: "",
  title: "",
  status: "DRAFT",
  summary: "",
  result: "",
  projectId: "",
  taskId: "",
  actionId: "",
  evidenceId: "",
  reviewedAt: "",
  ...timestamps(),
  ...overrides,
});

export const createDecision = (overrides = {}) => ({
  id: "",
  title: "",
  status: "RECORDED",
  reason: "",
  outcome: "",
  decidedAt: "",
  ...timestamps(),
  ...overrides,
});

export const createLesson = (overrides = {}) => ({
  id: "",
  title: "",
  status: "VALIDATED",
  source: "",
  projectId: "",
  taskId: "",
  actionId: "",
  evidenceId: "",
  reviewId: "",
  learnedAt: "",
  ...timestamps(),
  ...overrides,
});

export const createRecovery = (overrides = {}) => ({
  id: "",
  title: "",
  status: "READY",
  interruption: "",
  lastValidState: "",
  nextSafeAction: "",
  notes: "",
  projectId: "",
  taskId: "",
  actionId: "",
  evidenceId: "",
  reviewId: "",
  recordedAt: "",
  ...timestamps(),
  ...overrides,
});
