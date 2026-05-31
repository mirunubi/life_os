[ 2001_Project_Lifecycle.md ]

% root\docs\\2000_Construction\2000_Construction_Readme.md %

< Purpose >

Define how a project moves through a reviewable lifecycle in life_os.

< Scope >

Project lifecycle tracking only.
No implementation detail.

# 1 Project Lifecycle

< Lifecycle >

IDEA

??
PLANNED

??
ACTIVE

??
PAUSED

??
BLOCKED

??
COMPLETED

??
ARCHIVED

# 2 Lifecycle Principles

< Principles >

COMPLETED != ARCHIVED

PAUSED != FAILED

Each state transition must preserve:

- timestamp
- reason
- previous state
- new state

The lifecycle must remain reviewable after each change.`r`n