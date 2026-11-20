---
id: TASK-101
sprint: SPRINT-023
epic: url-variable-library
status: done
summary: "Link dialog suggests the brand-filtered URL variable library (#linkVariableOptions datalist, rebuilt on each open, URL mode only); picking a name applies {{name}}, typed addresses still work"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web:    not_applicable
---

# TASK-101 — Done

## Commits
eec1d71

## Changes
- **`index.html`:** adds a `#linkVariableOptions` datalist after `#linkDestination`.
- **`js/editor.js`:**
  - `renderLinkVariableOptions()` rebuilds the options each time the dialog opens. It uses `createElement` only and gets the brand-filtered library from `ctaVariableEntries()`.
  - The `list` attribute is set in URL mode and removed in Phone mode.
  - The URL-mode hint gains the suffix "Saved variables appear as you type."
- **Harness:** 3 rows.
- **Docs:** README, ARCHITECTURE and CHANGELOG.

## Verification
- **Verifier: APPROVED_WITH_DEFERRED.** A high-severity manual walkthrough in Edge is queued. It covers whether the datalist popup shows despite `autocomplete="off"`, picking with Enter or a click, Escape while the popup is open, Phone mode, the brand filter, and optionally Safari.
  - A picked library name always normalizes to `{{name}}`, because `validateVariableName` guarantees library names are bare and valid.
- **Code review: CLEAN.**
- **Test-writer: NO_TESTS_NEEDED.**
- **Final results:** `node --test` 169/169, golden check clean, harness 709/709.

## Open findings (queued)
- **FIND-SPRINT-023-31:** rename `ctaVariableEntries` now that the link dialog shares it.
- **FIND-SPRINT-023-32:** the hint suffix shows even when the brand's library is empty.
