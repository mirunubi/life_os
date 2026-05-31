[ 3002_Position_Model.md ]

% root\docs\\3000_Investment\3000_Investment_Readme.md %

<< micropaedia layer >>

< Purpose >

Define how Life OS tracks positions in a reviewable way.

< Scope >

Position visibility only.

## Position Model

The system tracks two active groups:

- holding positions, maximum 10
- watch positions, maximum 10

Position states:

- WATCH
- HOLDING
- PARTIAL_EXIT
- SOLD
- REENTRY_CANDIDATE
- ARCHIVED

Position state exists so the user can remember what is active, what is waiting,
and what can be reconsidered later.
