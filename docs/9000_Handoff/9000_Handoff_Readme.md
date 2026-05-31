[ 9000_Handoff_Readme.md ]

% root\docs\0000_Life_OS_Readme.md %
% root\docs\0001_Document_Constitution.md %
% root\docs\0002_Naming_Convention.md %
% root\docs\0003_System_Principles.md %
% root\docs\6000_Audit\6000_Audit_Readme.md %

<< handoff namespace readme >>
<< propaedia layer >>

This namespace preserves temporal continuity for a returning human.
It helps the user answer:

- where the system currently is
- what happened
- why decisions were made
- what should happen next

Handoff is navigation, not history storage.
Audit stores history.
Handoff points to the current continuation entry.

## Handoff Namespace Index

- `9001 Current State`
- `9002 Next Action`
- `9003 Decision Snapshot`

## Relationship With Audit

The audit domain preserves action history, change history, and decision history.
The handoff namespace uses that history to summarize where the user should restart.

Audit keeps the record.
Handoff keeps the route back in.
