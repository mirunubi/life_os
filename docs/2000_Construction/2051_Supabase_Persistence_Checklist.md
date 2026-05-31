# 2051 Supabase Persistence Checklist

Layer:

Micropaedia

Purpose:

Prepare the 2000 Construction System for Supabase persistence without changing the current local-first runtime yet.

## Current Local Persistence

- LocalStorage key: `life_os_construction_center_state_v2`
- Current behavior:
  - full snapshot read on startup
  - normalized collections in memory
  - full snapshot write after each mutation
  - event append and state append already happen inside mutation flow

## Target Schemas

- `life_construction`
- `life_audit`

## Table Checklist

| Table | Schema | Purpose | Minimum fields | Mutability | Links | Priority |
| --- | --- | --- | --- | --- | --- | --- |
| `projects` | `life_construction` | Preserve long-running construction units and their current state. | `id`, `name`, `status`, `current_phase`, `start_date`, `target_date`, timestamps | Mutable current record | `tasks`, `relationships`, `actions`, `evidence`, `reviews`, `lessons`, `recoveries` | P1 |
| `tasks` | `life_construction` | Preserve executable work units attached to projects. | `id`, `title`, `status`, `priority`, `project_id`, `state_id`, timestamps | Mutable current record | `projects`, `states`, `relationships`, `actions`, `evidence`, `reviews`, `lessons`, `recoveries` | P1 |
| `relationships` | `life_construction` | Preserve graph links between objects. | `id`, `source_type`, `source_id`, `target_type`, `target_id`, `relation_type`, `status`, timestamps | Mutable current record | `projects`, `tasks` and future object types | P1 |
| `actions` | `life_construction` | Preserve actual work performed. | `id`, `title`, `status`, `project_id`, `task_id`, `expected_outcome`, `actual_result`, `action_time`, timestamps | Mutable current record | `projects`, `tasks`, `events` | P2 |
| `evidence` | `life_construction` | Preserve proof/output created by action. | `id`, `title`, `status`, `kind`, `project_id`, `task_id`, `linked_action_id`, `time`, `note`, timestamps | Mutable current record | `projects`, `tasks`, `actions`, `events` | P2 |
| `reviews` | `life_construction` | Preserve review records that turn action into evaluation. | `id`, `title`, `status`, `summary`, `result`, `project_id`, `task_id`, `action_id`, `evidence_id`, `reviewed_at`, timestamps | Mutable current record | `projects`, `tasks`, `actions`, `evidence`, `lessons`, `recoveries`, `events` | P2 |
| `lessons` | `life_construction` | Preserve validated lessons learned from review. | `id`, `title`, `status`, `source`, `project_id`, `task_id`, `action_id`, `evidence_id`, `review_id`, `learned_at`, timestamps | Mutable current record | `reviews`, `projects`, `tasks`, `actions`, `evidence`, `events` | P3 |
| `recoveries` | `life_construction` | Preserve restart points after interruption. | `id`, `title`, `status`, `interruption`, `last_valid_state`, `next_safe_action`, `notes`, `project_id`, `task_id`, `action_id`, `evidence_id`, `review_id`, `recorded_at`, timestamps | Mutable current record | `tasks`, `reviews`, `actions`, `evidence`, `events` | P3 |
| `decisions` | `life_construction` | Preserve important operator decisions and outcomes. | `id`, `title`, `status`, `reason`, `outcome`, `decided_at`, timestamps | Mutable current record | `projects`, `tasks`, `reviews`, `lessons` | P3 |
| `states` | `life_audit` | Preserve state transition history for projects and tasks. | `id`, `subject_type`, `subject_id`, `value`, `status`, `changed_at`, timestamps | Append-only history | `projects`, `tasks` | P1 |
| `events` | `life_audit` | Preserve append-only operational history. | `id`, `type`, `target_type`, `target_id`, `previous_state`, `new_state`, `occurred_at`, `note`, timestamps | Append-only history | `projects`, `tasks`, `relationships`, `actions`, `evidence`, `reviews`, `lessons`, `recoveries`, `decisions` | P1 |

## Migration Order

1. `life_construction.projects`
2. `life_construction.tasks`
3. `life_construction.relationships`
4. `life_audit.states`
5. `life_audit.events`
6. `life_construction.actions`
7. `life_construction.evidence`
8. `life_construction.reviews`
9. `life_construction.lessons`
10. `life_construction.recoveries`
11. `life_construction.decisions`

## Adapter Boundary

- `LocalConstructionRepository`
  - keeps the current localStorage snapshot behavior
  - acts as the offline fallback
- `SupabaseConstructionRepository`
  - handles remote read/write against `life_construction` and `life_audit`
  - stays behind the repository boundary
- `HybridConstructionRepository`
  - hydrates from remote when available
  - preserves local fallback
  - mirrors mutation flow without changing UI code

## Risks

- Polymorphic relationships are flexible but harder to constrain with foreign keys.
- Append-only sync order matters for `states` and `events`.
- Offline/local fallback must keep working if remote persistence fails.
- Legacy Supabase deletion is deferred until the new path is stable.

