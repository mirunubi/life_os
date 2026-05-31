[ 2017_Project_Object_Model.md ]

% root\docs\\2000_Construction\2000_Construction_Readme.md %
% root\docs\0003_System_Principles.md %

< Purpose >

Define Project as a long-running construction unit.

This is a Micropaedia-level knowledge unit.

Layer:

Micropaedia

< Scope >

Project object modeling only.

No UI.
No database.
No implementation detail.

# 1 Project Philosophy

< Philosophy >

Project is not a task.

Project preserves direction over time.
It contains multiple phases, milestones, tasks, risks, and reviews.

< Examples >

- Yoonsul OS
- Health Recovery
- Store Opening
- Investment Preparation

# 2 Project Concept Fields

< Fields >

Each project may include:

- project_id
- name
- purpose
- domain
- current_phase
- status
- start_date
- target_date
- readiness_state

# 3 Project Status

< Status >

Status may be:

- IDEA
- PLANNED
- ACTIVE
- PAUSED
- BLOCKED
- COMPLETED
- ARCHIVED

# 4 Project Principle

< Principle >

A project preserves direction.

Completion of one task does not end the meaning of the project.

# 5 Project Boundaries

< Boundaries >

Project is not:

- a task
- a whiteboard card
- a dependency edge
- a hidden database record

It is the long-running unit that holds related work together.

# 6 Project Summary

< Summary >

Project is the durable construction container for phases, milestones, tasks, risks, and reviews.
