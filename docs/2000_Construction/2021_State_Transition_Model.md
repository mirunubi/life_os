[ 2021_State_Transition_Model.md ]

% root\docs\\2000_Construction\2000_Construction_Readme.md %
% root\docs\0003_System_Principles.md %

< Purpose >

Define how construction objects move between states.

This is a Micropaedia-level knowledge unit.

Layer:

Micropaedia

< Scope >

State transition modeling only.

No UI.
No database.
No implementation detail.

# 1 State Transition Philosophy

< Philosophy >

Construction objects change state over time.

State changes must remain reviewable.

State change without reason is silent mutation.

# 2 State Transition Objects

< Objects >

Objects include:

- Project
- Task
- Milestone
- Risk
- Punch Item

# 3 State Transition Record

< Record >

Each state transition preserves:

- before
- after
- date
- reason

# 4 State Transition Principle

< Principle >

State change without reason is silent mutation.

# 5 State Transition Boundaries

< Boundaries >

State transitions are not hidden edits.

They are reviewable changes in construction truth.

# 6 State Transition Summary

< Summary >

State transition modeling preserves how construction objects move without losing history.
