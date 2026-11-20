---
id: TASK-099
sprint: SPRINT-023
epic: url-variable-library
status: done
summary: "URL variables settings section (list, add, edit, hide/remove, reset, export, import, corrupt/unsaved status) in the Settings drawer; settings backdrop no longer closes on a drag from inside the drawer"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web:    not_applicable
---

# TASK-099 — Done

## Commits
- a1e44a9 (feature)
- cdc43f0 (docs)

## Changes
- **`js/url-variables-section.js`** (new; its only import is `./url-variables.js`):
  - Exports `URL_VARIABLES_SECTION_ID`, `renderUrlVariablesSection`, `importUrlVariablesText` and `exportUrlVariablesText`.
  - Builds all DOM with `createElement`/`textContent` only.
  - Import errors are humanized. File size is capped at 256 KB and checked twice.
  - Destructive actions ask for confirmation first.
- **`js/editor.js`**:
  - Registers the section once.
  - The settings backdrop closes only when the mousedown also started on the backdrop (FIND-SPRINT-023-21 resolved).
- **CSS** for the section.
- **Harness**: 10 rows, all through `withUv`, which saves and restores the real `emailBuilder.module.urlVariableLibrary` value (it removes the key if it was absent), plus `confirm` and the stubs.
- **Tests**: 8 seam tests in `scripts/golden/url-variables-section.test.mjs`.
- **Docs**: README `### Settings`, ARCHITECTURE (Settings drawer bullet, module lists, and the Data Model entry naming the writer of the key), CODE-PATTERNS and CHANGELOG.

## Verification
- **Verifier: APPROVED_WITH_DEFERRED.** Three things were queued for manual testing: the real file picker / FileReader, layout at 520 px, and a real-mouse drag.
- **Code review: CLEAN.**
- **Test-writer: NO_TESTS_NEEDED.**
- **Final results**: `node --test` 167/167, golden check clean, harness 689/689.

## Open findings (queued)
- **FIND-22**: the link modal still closes when a drag ends on its backdrop.
- **FIND-23**: the export harness row checks a string it builds itself, not the exported text.
- **FIND-24**: the plan's `registerSection(` grep counts a comment as a match.
- **FIND-25** and **FIND-18**: the store does not isolate subscriber errors. This is routed to TASK-100, which adds the first subscriber.
- **FIND-26**: `removeRow` focuses the add field through a global id lookup.
- **FIND-27**: Hide on an edited shipped entry discards the edit, and the confirm text implies Reset will restore it.
