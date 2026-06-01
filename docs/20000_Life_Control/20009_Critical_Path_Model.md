[ 2009_Critical_Path_Model.md ]

% root\docs\\2000_Construction\2000_Construction_Readme.md %
% root\docs\\2000_Construction\2003_Timeline_Model.md %
% root\docs\\2000_Construction\2006_Whiteboard_Model.md %
% root\docs\\2000_Construction\2007_Dependency_Model.md %
% root\docs\\2000_Construction\2008_Resource_Model.md %

< Purpose >

Define the critical path model for the Construction Board.

This is a Micropaedia-level knowledge unit.

Layer:

Micropaedia

< Scope >

Critical path modeling only.
No UI.
No database.
No algorithm implementation.
No graph library.

# 1 Critical Path Philosophy

< Philosophy >

Life projects are not independent todo items.

Many actions require previous actions.
The system must be able to answer:

- "What must happen before this?"
- "What is blocked if this delays?"

Busy work is not progress.
Progress means removing blockers.

# 2 Task Relationship Model

< Relationship Model >

Task relationships follow a predecessor-to-successor shape:

PREDECESSOR

??
CURRENT TASK

??
SUCCESSOR

Example:

Store Contract

??
Business Registration Process

??
Store Opening

# 3 Dependency Types

< Dependency Types >

## 3.1 Hard Dependency

Cannot start before the previous task.

Example:

Store lease contract required before business registration.

## 3.2 Soft Dependency

Can start, but quality improves after the previous task.

Example:

Menu research before menu finalization.

## 3.3 Parallel Dependency

Can progress together.

Example:

OS development and health improvement.

## 3.4 Gate Dependency

Requires approval or check before movement.

Example:

Open store only after:

- funding ready
- menu prototype ready
- body condition ready

# 4 Visual Model

< Visual Model >

The critical path supports graph-style reading of progress:

[Health Recovery]

??
[Restaurant Work Experience]

??
[Menu Prototype]

[OS v1]

??
[Store Operation Support]

Both connect to:

??
[Store Opening]

The visual model helps the human see sequence, overlap, and downstream consequence.

# 5 Node Model

< Node Model >

Each node has:

- id
- title
- domain
- status
- start_date
- target_date
- dependencies[]
- blocked_by[]
- blocks[]
- risk_level

The node model exists to preserve reviewable dependency meaning.

# 6 Delay Impact

< Delay Impact >

When one task delays, the system must show affected downstream items.

Example:

Store Contract delay 30 days

??
Interior delayed

??
Opening delayed

Delay impact should remain visible so downstream risk is not hidden.

# 7 Critical Path Principle

< Principle >

Critical path is the sequence that most directly governs when a goal can really happen.

The critical path is not the same thing as the longest list of tasks.
It is the chain that matters most for execution readiness.

# 8 Integration

< Integration >

The construction model family has three different questions:

- Whiteboard shows attention.
- Dependency shows prerequisites.
- Resource shows feasibility.
- Timeline shows when.
- Critical Path shows why and in what order.

These views support each other without replacing each other.

# 9 Critical Path Boundaries

< Boundaries >

Critical path modeling is not:

- a todo system
- a hidden execution engine
- a database design
- an algorithm implementation
- a graph library specification

It exists to make ordering, blockers, and downstream effects reviewable.

# 10 Critical Path Summary

< Summary >

Critical path shows what must happen before something else can proceed.

It protects:

- dependency clarity
- downstream awareness
- blocker visibility
- execution honesty
- reviewable sequencing
