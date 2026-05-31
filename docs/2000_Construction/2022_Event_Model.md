[ 2022_Event_Model.md ]

% root\docs\\2000_Construction\2000_Construction_Readme.md %
% root\docs\0003_System_Principles.md %

< Purpose >

Define recordable events for the Construction Board.

This is a Micropaedia-level knowledge unit.

Layer:

Micropaedia

< Scope >

Event modeling only.

No UI.
No database.
No implementation detail.

# 1 Event Philosophy

< Philosophy >

Events preserve execution memory.

Action creates record.

# 2 Event Types

< Types >

Example events:

- PROJECT_CREATED
- PROJECT_PHASE_CHANGED
- TASK_BLOCKED
- TASK_COMPLETED
- DEPENDENCY_READY
- MILESTONE_AT_RISK
- MILESTONE_ACHIEVED
- READINESS_REVIEWED
- PUNCH_ITEM_ADDED
- RISK_ESCALATED

# 3 Event Fields

< Fields >

Each event may include:

- event_id
- event_type
- target_object
- previous_state
- new_state
- reason
- occurred_at
- note

# 4 Event Principle

< Principle >

Action creates record.

# 5 Event Boundaries

< Boundaries >

Events are not UI interactions.

They are durable history entries for important construction changes.

# 6 Event Summary

< Summary >

Event modeling preserves what happened so construction memory remains reviewable.
