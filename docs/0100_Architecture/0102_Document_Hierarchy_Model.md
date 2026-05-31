[ 0102_Document_Hierarchy_Model.md ]

% root\docs\0000_Life_OS_Readme.md %
% root\docs\0001_Document_Constitution.md %
% root\docs\0002_Naming_Convention.md %
% root\docs\0003_System_Principles.md %

<< documentation hierarchy model >>
<< print-review-first, traceable, independently reviewable >>

# Purpose

< Purpose >

Define how life_os organizes documents into stable layers.
The hierarchy preserves intention, design, execution, review, and improvement without collapsing them into one ambiguous document mass.

# Scope

< Scope >

This document covers document layering and the meaning of each layer.
It does not define implementation detail.
It does not define database structure, application behavior, or automation.

# 1 Document Hierarchy Philosophy

< Philosophy >

Successful systems do not rely on memory alone.
They rely on documented intention, repeatable process, verification, and improvement.

The hierarchy exists so that each document answers one level of meaning and does not try to answer all levels at once.

# 2 Hierarchy Levels

< Levels >

## Level 0

Constitution

Purpose:

- Why does this exist?

Example:

- System Integrity First

## Level 1

Architecture / Master Plan

Purpose:

- What should exist?

Defines:

- domain
- boundary
- relationship

## Level 2

Process Design

Purpose:

- How should it flow?

Defines:

- sequence
- dependency
- responsibility

## Level 3

SOP

Purpose:

- How to execute repeatedly?

Defines:

- step
- checklist
- exception handling

## Level 4

Execution Record

Purpose:

- What actually happened?

Stores:

- result
- event
- decision
- change

## Level 5

Review / Improvement

Purpose:

- How should we improve?

Creates:

- lessons learned
- next revision

# 3 Layer Boundaries

< Boundaries >

Each layer should remain readable on its own.

The lower layer must not overwrite the purpose of the higher layer.
The higher layer must not hide the evidence needed by the lower layer.

The hierarchy protects meaning by keeping purpose, design, execution, and review distinct.

# 4 Hierarchy Examples

< Examples >

Construction management often moves from project idea to process design to SOP to record to review.

HACCP often moves from hazard understanding to control design to checklist execution to record keeping to improvement.

Quality management often moves from policy to process to work instruction to record to corrective action.

life_os uses the same logic of layered meaning.

# 5 Hierarchy Summary

< Summary >

The document hierarchy is a navigation system for human thinking.

It keeps:

- constitution at the top
- architecture and master plans above process
- process above SOP
- execution records below process
- review above repetition

The hierarchy protects traceability and reviewability.`r`n