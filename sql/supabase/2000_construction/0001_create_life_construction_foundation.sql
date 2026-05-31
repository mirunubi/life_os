-- 1. extension prerequisites
create extension if not exists pgcrypto;

-- 2. create schemas
create schema if not exists life_construction;
create schema if not exists life_audit;

-- 3. create mutable construction tables
create table if not exists life_construction.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  status text not null,
  current_phase text,
  start_date date,
  target_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists life_construction.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  status text not null,
  priority text not null,
  project_id uuid not null,
  state_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. create graph relationship table
create table if not exists life_construction.relationships (
  id uuid primary key default gen_random_uuid(),
  source_type text not null,
  source_id uuid not null,
  target_type text not null,
  target_id uuid not null,
  relation_type text not null,
  status text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. create execution trace tables
create table if not exists life_construction.actions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  status text not null,
  project_id uuid,
  task_id uuid,
  expected_outcome text,
  actual_result text,
  action_time timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists life_construction.evidence (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  status text not null,
  kind text not null,
  project_id uuid,
  task_id uuid,
  linked_action_id uuid,
  evidence_time timestamptz not null default now(),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. create review / lesson / recovery tables
create table if not exists life_construction.reviews (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  status text not null,
  summary text,
  result text,
  project_id uuid,
  task_id uuid,
  action_id uuid,
  evidence_id uuid,
  reviewed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists life_construction.lessons (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  status text not null,
  source text not null,
  project_id uuid,
  task_id uuid,
  action_id uuid,
  evidence_id uuid,
  review_id uuid,
  learned_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists life_construction.recoveries (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  status text not null,
  interruption text not null,
  last_valid_state text not null,
  next_safe_action text not null,
  notes text,
  project_id uuid,
  task_id uuid,
  action_id uuid,
  evidence_id uuid,
  review_id uuid,
  recorded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. create decisions table
create table if not exists life_construction.decisions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  status text not null,
  reason text,
  outcome text,
  decided_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. create append-only audit tables
create table if not exists life_audit.states (
  id uuid primary key default gen_random_uuid(),
  subject_type text not null,
  subject_id uuid not null,
  value text not null,
  status text not null,
  changed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists life_audit.events (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  target_type text not null,
  target_id uuid not null,
  previous_state text,
  new_state text,
  occurred_at timestamptz not null default now(),
  note text,
  created_at timestamptz not null default now()
);

-- 9. create indexes
create index if not exists idx_projects_status on life_construction.projects (status);
create index if not exists idx_projects_current_phase on life_construction.projects (current_phase);
create index if not exists idx_projects_updated_at on life_construction.projects (updated_at);

create index if not exists idx_tasks_project_id on life_construction.tasks (project_id);
create index if not exists idx_tasks_status on life_construction.tasks (status);
create index if not exists idx_tasks_state_id on life_construction.tasks (state_id);
create index if not exists idx_tasks_updated_at on life_construction.tasks (updated_at);

create index if not exists idx_relationships_source on life_construction.relationships (source_type, source_id);
create index if not exists idx_relationships_target on life_construction.relationships (target_type, target_id);
create index if not exists idx_relationships_relation_type on life_construction.relationships (relation_type);
create index if not exists idx_relationships_status on life_construction.relationships (status);

create index if not exists idx_actions_project_id on life_construction.actions (project_id);
create index if not exists idx_actions_task_id on life_construction.actions (task_id);
create index if not exists idx_actions_action_time on life_construction.actions (action_time);

create index if not exists idx_evidence_project_id on life_construction.evidence (project_id);
create index if not exists idx_evidence_task_id on life_construction.evidence (task_id);
create index if not exists idx_evidence_linked_action_id on life_construction.evidence (linked_action_id);
create index if not exists idx_evidence_evidence_time on life_construction.evidence (evidence_time);

create index if not exists idx_reviews_project_id on life_construction.reviews (project_id);
create index if not exists idx_reviews_task_id on life_construction.reviews (task_id);
create index if not exists idx_reviews_action_id on life_construction.reviews (action_id);
create index if not exists idx_reviews_evidence_id on life_construction.reviews (evidence_id);
create index if not exists idx_reviews_reviewed_at on life_construction.reviews (reviewed_at);

create index if not exists idx_lessons_project_id on life_construction.lessons (project_id);
create index if not exists idx_lessons_task_id on life_construction.lessons (task_id);
create index if not exists idx_lessons_review_id on life_construction.lessons (review_id);
create index if not exists idx_lessons_learned_at on life_construction.lessons (learned_at);

create index if not exists idx_recoveries_project_id on life_construction.recoveries (project_id);
create index if not exists idx_recoveries_task_id on life_construction.recoveries (task_id);
create index if not exists idx_recoveries_review_id on life_construction.recoveries (review_id);
create index if not exists idx_recoveries_recorded_at on life_construction.recoveries (recorded_at);

create index if not exists idx_decisions_status on life_construction.decisions (status);
create index if not exists idx_decisions_decided_at on life_construction.decisions (decided_at);

create index if not exists idx_states_subject on life_audit.states (subject_type, subject_id);
create index if not exists idx_states_changed_at on life_audit.states (changed_at);

create index if not exists idx_events_target on life_audit.events (target_type, target_id);
create index if not exists idx_events_type on life_audit.events (type);
create index if not exists idx_events_occurred_at on life_audit.events (occurred_at);

-- 10. future deferred items
-- auth / RLS
-- triggers
-- functions
-- views
-- remote hydration behavior
-- sync conflict policy
-- archival strategy
