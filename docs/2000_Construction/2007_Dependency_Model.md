[ 2007_Dependency_Model.md ]

% root\docs\\2000_Construction\2000_Construction_Readme.md %
% root\docs\\2000_Construction\2006_Whiteboard_Model.md %

< Purpose >

Define dependency relationships for the Construction Board.

This is a Micropaedia-level knowledge unit.

Layer:

Micropaedia

< Scope >

Dependency modeling only.
No implementation detail.

# 1 Dependency Philosophy

< Philosophy >

A plan does not fail only because of execution.

Plans fail when dependency is ignored, resource is ignored, or timing is mismatched.

The Construction Board must answer:

- "Can I really execute this now?"

# 2 Dependency Types

< Types >

A project or card may depend on:

## 2.1 Completion Dependency

Example:

Menu testing requires Health recovery completed.

## 2.2 Condition Dependency

Example:

Project launch requires Funding ready and Menu prototype approved.

## 2.3 Time Dependency

Example:

Kimchi fermentation test requires 14 days.

## 2.4 External Dependency

Example:

Government approval.

Contract.

Market condition.

# 3 Dependency Rules

< Rules >

Dependency does not block ideas.

It controls execution timing.

Parking is allowed.
Premature execution is prevented.

Dependency status may be:

- READY
- WAITING
- BLOCKED
- RISK

Dependency status makes readiness visible without pretending every idea is executable now.

# 4 Dependency History

< History >

When dependency changes, record:

- previous condition
- new condition
- reason
- date

Forgotten assumption creates failure.

Dependency history preserves the reason a project could or could not move.

# 5 Dependency Boundaries

< Boundaries >

Dependency is not a todo item.
Dependency is not a hidden approval system.
Dependency is not a substitute for human review.

It exists to keep execution honest about timing and preconditions.

# 6 Dependency Summary

< Summary >

Dependency shows what must be true before movement is safe.

It protects:

- execution timing
- reviewability
- reason history
- future success
