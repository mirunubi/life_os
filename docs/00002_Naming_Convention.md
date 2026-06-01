[ 0002_Naming_Convention.md ]

% root\docs\0000_Life_OS_Readme.md %
% root\docs\0001_Document_Constitution.md %
% root\docs\0003_System_Principles.md %

<< naming governance >>
<< predictable, searchable, durable >>

# 1 Markdown Naming

< Markdown >

Markdown documents use:

`NNNN_Pascal_Snake_Name.md`

# 2 Directory Naming

< Directory >

Directories use:

`NNNN_Domain_Name`

# 3 Future Database Naming Reservation

< Reservation >

Reserved schema names:

- `life_core`
- `life_construction`
- `life_investment`
- `life_health`
- `life_routine`
- `life_audit`

Reserved table style:

- snake_case

This reservation is naming guidance only.
It is not an implementation instruction.

# 4 Micropaedia Future Rule

< Future Rule >

Life OS currently uses global documents with the shared rule:

`NNNN_Pascal_Snake_Name.md`

Micropaedia local serial v2 is future-only and must not be created until the activation gate exists.

Future Micropaedia v2 pattern:

`{TYPE}-{DOMAIN}-{ZONE}-{SERIAL}_{Title}.md`

Activation gate requirements:

- Domain Registry
- Zone Registry
- Local Serial Index
- Lifecycle owner
- Review policy
- Archive / lifecycle rule

Namespace integrity rules:

- Document ID != Physical Path
- Physical Path != Knowledge Tier
- Physical Path != Authority Class
- Physical Path != Lifecycle State

Lifecycle is metadata:

Draft -> Review -> Approved -> Superseded -> Archived

Archived does not mean move file by default.
