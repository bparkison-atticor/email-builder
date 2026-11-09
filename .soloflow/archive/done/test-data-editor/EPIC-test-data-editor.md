---
epic: test-data-editor
created: 2026-11-09T00:00:00Z
status: complete
originating_ideas: [IDEA-016]
---

# Token-driven Test Data editor

## Objective

Marketers fill preview test data through one labelled field per `{{token}}` the current email reads, instead of hand-writing JSON. The raw JSON stays available as a power-user view and remains the stored source of truth.

## Scope

- In scope: a pure Handlebars-AST token scanner and dotted-key data helpers (`js/testdata.js`); the Fields view (one row per scanned token, string writes, missing styling, object/array and conflict rows); a Fields / Raw JSON switch synced both ways; an "Other saved values" group and an "Add field" control; harness rows, offline tests, golden form snapshots and docs for each step.
- Out of scope: typed (number/boolean) row editing, a missing-count badge, persisted view state, any change to copied HTML, test data for Moosend templates, sending test emails.

## Success Signal

A marketer picks a template, sees every token the email uses as a labelled field, fills them without typing braces, quotes or commas, and the preview substitutes them live. The list follows copy edits, saved values survive template switches, and Copy HTML output is byte-identical to before (golden `compiled.html` unchanged).
