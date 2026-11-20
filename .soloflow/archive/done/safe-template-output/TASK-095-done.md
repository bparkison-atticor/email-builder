---
id: TASK-095
sprint: SPRINT-023
epic: safe-template-output
status: done
summary: "Copy HTML refuses a template Handlebars cannot parse (copySyntaxError gate in runCopyAction; humanized, attributed message held 8s; Moosend skipped, partner unaffected, independent of Test data)"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web:    not_applicable
---

# TASK-095: Done

## Commits
- 74b9679: the change in `js/editor.js` and `js/dev/harness.js`.
- f9f435c: docs.

## Changes
- **`js/editor.js`**
  - Added an exported `copySyntaxError(html)`. It parses `state.lastHtml` with Handlebars and humanizes the error through `humanizeTemplateError(m, attributeTemplateError(m))`.
  - `showCopyError(msg, holdMs = 4000)` now takes a hold time.
  - `runCopyAction` is fully synchronous. It runs the gate after the no-html check and before the clipboard hook. On a parse error it shows the message for 8 s and returns `'validation-failed'`.
  - The gate is skipped for Moosend templates. Partner mode returns before the gate runs.
- **`js/dev/harness.js`**: 4 rows in the "Copy HTML Handlebars syntax gate" section.
- **Docs**: README, ARCHITECTURE and CHANGELOG.

## Verification
- **Verifier: APPROVED_WITH_DEFERRED.**
  - `node --test`: 136/136 pass. Golden check: clean. Harness: 662/662 pass (+5 rows: 4 new rows, plus the anchor-drift guard picking up the new ARCHITECTURE anchor).
  - Mutation run: with the gate disabled, exactly the two blocked rows fail.
  - All 121 golden compiled snapshots parse cleanly, so no false blocks.
  - Every caller honours `'validation-failed'`.
  - Deferred to the testing queue: a manual click-path check, and whether the message stays readable in the 220px slot.
- **Code review: CLEAN.** FIND-SPRINT-023-9 is closed as not reproducible. `js/preview.js` registers its Handlebars helpers when the module loads, so if the CDN fails the whole app fails to start, and Copy is never reachable.
- **Test-writer: NO_TESTS_NEEDED.**

## Open findings (queued for compound)
- FIND-SPRINT-023-10: the harness copy fixtures leave the `error` class on the Copy button.
