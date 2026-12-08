---
id: TASK-087
sprint: SPRINT-020
epic: test-data-editor
status: done
summary: "Test data card now opens in a token-driven Fields view (one row per {{path}} the compiled email reads) with a synced, non-persisted Raw JSON switch; row edits write strings into the nested test data, clearing removes the key"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-087 — Test data Fields view with a synced Raw JSON switch

## Outcome

`render()` (and the partner-newsletter branch) now scans the compiled HTML with
`scanTemplateDataPaths` and `refreshTestDataFields` renders one labelled input per
root data path. Edits go through `setTestDataPath` / `removeTestDataPath`, re-serialize
the stored `emailBuilder.testData` JSON (2-space indent) and schedule a render. The
original textarea lives behind a Fields / Raw JSON `wireSegControl` pair (not
persisted). Invalid JSON disables the rows; a parse failure keeps the last good list and
shows a humanized hint in `#testDataFieldsHint`. Object / array / conflict rows offer
"Edit in Raw JSON". Moosend templates still hide the card. Copied HTML and preview are
unchanged.

## Commits

- 30f0a85 feat(TASK-087): Test data Fields view with synced Raw JSON switch
- 5efbdf5 test(TASK-087): harness rows for Test data fields, recapture form snapshots
- 9a5d519 docs(TASK-087): document the Test data Fields view and Raw JSON switch
- e68f9bf test(TASK-087): harness rows for focus rebuild, partner refresh, autosize no-op

## Files changed

- index.html, css/styles.css, js/editor.js
- js/dev/harness.js (PRODUCTION_SOURCE_FLOOR 13 -> 14; section "Test data fields (IDEA-016)", 12 rows)
- scripts/golden/snapshots/ (68 files; only form.html / form-values.json)
- CHANGELOG.md (dated 2026-11-09 entry), ARCHITECTURE.md, CODE-PATTERNS.md, README.md

## Verification

- `node --test scripts/golden/*.test.mjs`: 50 pass / 0 fail
- `node scripts/golden/golden.mjs check`: Golden check clean (91 cases)
- `node scripts/golden/golden.mjs harness`: 584 pass / 0 fail (final, after test-writer rows)
- `git diff --name-only 0363cd3 HEAD -- scripts/golden/snapshots` filtered to non-form files: empty
- No form.html contains "Field list not updated"
- files_readonly untouched; no new localStorage key; rows built with createElement/textContent only

## Loop history

- Verifier: APPROVED first pass (all 11 ACs met).
- Code review: CLEAN (3 minor findings queued).
- Test-writer: 3 rows added (focus preservation across rebuild, partner-mode refresh, autoSizeTestData no-op while raw hidden); applied the harness-only FIND-SPRINT-020-8 cleanup (import TEST_DATA_STORAGE_KEY).

## Open findings (queued for /sf:compound)

- FIND-SPRINT-020-4 (low): when one path is a prefix of another, editing one row does not refresh the other row's shape until the next rebuild.
- FIND-SPRINT-020-5 (low): `humanizeTemplateError` fallback passes `Invalid path: … - 1:5` through raw (pre-existing, js/helpers.js).
- FIND-SPRINT-020-6 (low): "Edit in Raw JSON" drops focus to body.
- FIND-SPRINT-020-7 (low): clearing an array-index row (`Items.0`) leaves data unchanged but marks the row missing.
- FIND-SPRINT-020-8 (low): `.td-raw-link[hidden]` rule is dead; success-hint text duplicated in editor.js (harness part already fixed).
