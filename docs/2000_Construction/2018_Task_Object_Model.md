[ 2018_Task_Object_Model.md ]

% root\docs\\2000_Construction\2000_Construction_Readme.md %
% root\docs\0003_System_Principles.md %

< Purpose >

Define Task as an executable work unit.

This is a Micropaedia-level knowledge unit.

Layer:

Micropaedia

< Scope >

Task object modeling only.

No UI.
No database.
No implementation detail.

# 1 Task Philosophy

< Philosophy >

Task answers:

"What action moves the project?"

Task belongs inside a project, phase, or milestone context.

# 2 Task Concept Fields

< Fields >

Each task may include:

- task_id
- title
- purpose
- status
- priority
- energy_cost
- expected_duration
- dependency_state

# 3 Task Status

< Status >

Status may be:

- TODO
- READY
- ACTIVE
- WAITING
- BLOCKED
- DONE

# 4 Task Principle

< Principle >

Task completion does not always mean project progress.

The system must keep task success separate from overall direction success.

# 5 Task Boundaries

< Boundaries >

Task is not:

- project direction
- milestone convergence
- phase completion by itself

It is the smallest reviewable unit of action inside construction work.

# 6 Task Summary

< Summary >

Task is the executable unit that moves project work forward when the timing and dependencies are ready.
