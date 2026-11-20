---
id: TASK-097
sprint: SPRINT-023
epic: url-variable-library
status: done
summary: "URL variable library data layer (js/url-variables.js: shipped list, overrides merge, brand filter, validateVariableName, file round trip with humanized errors, createUrlVariableStore); reserved module id emailBuilder.module.urlVariableLibrary; one urlVariableStore in editor.js"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web:    not_applicable
---

# TASK-097: Done

## Commits
- 8de1125 (feature)
- fd55810 (docs)

## Changes
- **`js/url-variables.js`** (new): pure, node-testable, and imports only `./helpers.js`.
  - Contents: the shipped `eligibilityLink`, override sanitise/merge, the brand filter, `validateVariableName` (built on TASK-096's `normalizeLinkTarget`), library file parse/serialize, and `humanizeLibraryFileError`.
  - The store is created with `createUrlVariableStore` using injected read and write. It reads once, writes through, keeps changes in memory if a write fails, and supports subscribers.
- **`js/helpers.js`**: adds `URL_VARIABLE_LIBRARY_MODULE_ID` and `RESERVED_MODULE_IDS`. `createModuleToggle` throws if given a reserved id.
- **`js/editor.js`**: creates `export const urlVariableStore`. Nothing uses it yet.
- **New localStorage key**: `emailBuilder.module.urlVariableLibrary`, shaped `{ version, entries, hidden }`. Nothing writes to it yet.
- **Tests**: `scripts/golden/url-variables.test.mjs` adds 11 tests.
- **Docs**: ARCHITECTURE (module map, Data Model, Decisions), CODE-PATTERNS, CHANGELOG.

## Verification
- **Verifier: APPROVED.** All acceptance criteria are met. `node --test` 152/152, golden check clean, harness 672/672.
- **Code review: CLEAN.**
- **Test-writer: NO_TESTS_NEEDED.**

## Open findings (queued)
- **FIND-SPRINT-023-15**: `validateVariableName` reports a web address as just "invalid". The plan prescribes this.
- **FIND-SPRINT-023-16**: `else`, `this` and `@index` are accepted as variable names, because TASK-096's `LINK_PATH` allows them.
- **FIND-SPRINT-023-17**: lenient `parseLibraryFile` edge cases.
- **FIND-SPRINT-023-18**: the store's notify doesn't isolate a throwing subscriber, and `set()` with malformed input saves empty overrides. To be fixed in TASK-099 or TASK-100.
