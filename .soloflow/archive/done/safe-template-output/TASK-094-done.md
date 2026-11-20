---
id: TASK-094
sprint: SPRINT-023
epic: safe-template-output
status: done
summary: "MJML compiler warnings and build failures shown as fixed plain-English sentences (humanizeMjmlError, mjmlWarningLine); raw MJML text only in console.warn; captured mjml-browser 4.15.3 corpus"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web:    not_applicable
---

# TASK-094 — Done

## Commits
- 2d845d2
- 714f969
- 56323de

## Changes
- `js/helpers.js`
  - New exported function `humanizeMjmlError(message, { fatal })`. It returns fixed sentences only.
  - Its rules are `^`-anchored and cover: illegal attribute (singular and plural), invalid value, nesting, and unknown element.
  - Anything else gets a generic line, and a fatal error gets a generic build-failure line.
- `js/editor.js`
  - New `mjmlWarningLine` removes duplicate sentences. It sends raw text to `console.warn`, and only when the raw set changes.
  - The `render()` catch arm now logs the raw exception to the console, shows the fixed fatal sentence in the preview, and puts a plain line in `#warn`.
- `js/dev/harness.js`: new "MJML messages" section with 6 rows.
- `scripts/golden/inputs/mjml-errors.json`: 7 cases captured verbatim from mjml-browser 4.15.3.
- `scripts/golden/mjml-errors.test.mjs`: 9 tests.
- Docs: ARCHITECTURE, CODE-PATTERNS, CHANGELOG.

## Verification
- **Verifier:** APPROVED.
  - `node --test`: 136 of 136 pass.
  - Golden check: clean.
  - Harness: 657 of 657 pass. The executor reported 655. The 2 extra rows were not identified, and none fail.
- **Code review:** CLEAN.
- **Test-writer:** NO_TESTS_NEEDED. The `render()` catch arm is checked only by grep, because it needs a DOM-capable harness.

## Open findings (queued for compound)
- FIND-SPRINT-023-6: raw `JSON.parse` text in the test-data hint. This predates the task.
- FIND-SPRINT-023-7: the invalid-value sentence covers more than sizes and colours.
- FIND-SPRINT-023-8: when a warning line holds more than one sentence, its prefix and suffix repeat.
