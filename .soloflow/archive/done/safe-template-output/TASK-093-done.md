---
id: TASK-093
sprint: SPRINT-023
epic: safe-template-output
status: done
summary: "Handlebars 4.7.8 errors classified and humanized from live-captured messages (classifyTemplateError, textHasTemplateFault); unclosed-block/stray-brace attribution by field-text scan; anchored mismatch rule; TASK-040 decision closed as option (b)"
executor_loops: 0
code_review_rounds: 1
visual_mobile: not_applicable
visual_web:    not_applicable
---

# TASK-093 — Done

## Commits
071e6f9, 22624a4, 8a92478, b3568f2 (initial); 74d3f88, 0263cae, 43d8635 (code-review round 1).

## Changes
- `js/helpers.js`: exported `classifyTemplateError` and `textHasTemplateFault`; `humanizeTemplateError` rebuilt on the classifier (same signature); dead `CLOSE_BLOCK` branch removed; mismatch order fixed (opener, then closer); `MISMATCH_RE` anchored at message start.
- `js/editor.js`: `attributeTemplateError` scans field text for unclosed-block / stray-braces. One hit names that field, two or more name `Template`, and zero falls back to the old needle logic.
- `js/dev/harness.js`: `HUMANIZE_FIXTURES` captured live, plus 3 attribution rows.
- `scripts/golden/inputs/handlebars-errors.json`: new, 13 verbatim Handlebars 4.7.8 cases.
- `scripts/golden/template-errors.test.mjs`: new, including the prose-mismatch contract test.
- Docs: CHANGELOG, ARCHITECTURE, CODE-PATTERNS, README.
- The TASK-040 review-queue decision is closed as option (b), as the plan specifies.

## Verification
- First verifier pass: APPROVED, 13 of 13 acceptance criteria met.
- Code review: IMPROVEMENTS_NEEDED. The unanchored mismatch regex echoed marketer prose and compiled HTML (FIND-SPRINT-023-1). Fixed and re-verified: APPROVED, and the live Handlebars repro now gets the generic syntax sentence.
- Differential across 188 live messages: only the prose cases and bracket-literal names containing a space changed. The bracket-literal names now fall to `unknown` (FIND-SPRINT-023-5, low).
- Final results: `node --test` 127 of 127; golden check clean; harness 649 of 649, 0 skipped.
- Test-writer: NO_TESTS_NEEDED.

## Open findings (queued for compound)
- FIND-SPRINT-023-2: `#with` gets the if/unless sentence.
- FIND-SPRINT-023-3: blocks spanning two fields can be attributed to the wrong field.
- FIND-SPRINT-023-4: stale CODE-PATTERNS sentence.
- FIND-SPRINT-023-5: bracket-literal names that contain a space fall to `unknown`.
