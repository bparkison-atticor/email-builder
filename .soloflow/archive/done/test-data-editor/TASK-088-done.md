---
id: TASK-088
sprint: SPRINT-020
epic: test-data-editor
status: done
summary: "Test data card gains a collapsed 'Other saved values' group (unused saved keys, editable, with Remove) and an 'Add field' control that writes a validated dotted key as a string; both refuse while the Raw JSON is invalid"
executor_loops: 1
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-088 — Test data: Other saved values group and Add field

## Outcome

Saved test-data keys the current email does not read now stay visible and editable in a
collapsed `<details id="testDataOther">` group (via `otherSavedKeys`), each row with a
Remove button that deletes the key and prunes empty parents. An Add field control
(`addTestDataField`) accepts a valid new dotted key with a non-empty value, writes it as a
string, and refuses invalid keys, empty values, existing values, conflicts and group/list
keys with a plain-English hint in `#testDataAddHint`. Enter in either add input triggers
Add. While the Raw JSON is invalid, Other-row inputs, Remove buttons and the Add controls
are all disabled and Add refuses, so typed-but-invalid Raw JSON is never overwritten.
TASK-087's row builder was refactored into a shared `buildTestDataRow`. No new storage
key; copied HTML and preview unchanged.

## Commits

- 3126905 feat(TASK-088): Other saved values group and Add field in Test data
- 38855f8 test(TASK-088): harness rows for Other group and Add field, recapture form snapshots
- 03584d9 test(TASK-088): use a genuinely invalid key in refusal row
- 503c817 docs(TASK-088): document Other saved values and Add field
- ab0bdaf fix(TASK-088): disable Remove and refuse Add while the Raw JSON is invalid
- 24c2dd9 test(TASK-088): template-switch row for Fields/Other; clear Add hint in refusal row

## Files changed

- index.html, css/styles.css, js/editor.js
- js/dev/harness.js (section "Test data fields (IDEA-016)": +9 rows, now 21)
- scripts/golden/snapshots/ (68 files; only form.html / form-values.json)
- CHANGELOG.md (dated 2026-11-09 entry), ARCHITECTURE.md, README.md

## Verification

- `node --test scripts/golden/*.test.mjs`: 50 pass / 0 fail
- `node scripts/golden/golden.mjs check`: Golden check clean (91 cases)
- `node scripts/golden/golden.mjs harness`: 595 pass / 0 fail (final)
- Snapshot filter (non-form files under snapshots since 2ced1c4): empty
- files_readonly untouched; no innerHTML with keys; `__proto__.x` refused and `({}).x` undefined
- Verifier's independent probe with a negative control confirmed the invalid-JSON guards

## Loop history

- Verifier round 1: NEEDS_CHANGES — Remove button stayed enabled while Raw JSON was invalid and overwrote the typed text and storage with last-valid data. Fixed in ab0bdaf (rm.disabled, click guard, addTestDataField guard + harness row).
- Verifier round 2: APPROVED.
- Code review: CLEAN (3 minor findings queued).
- Test-writer: template-switch row added; FIND-SPRINT-020-10 restore gap fixed in the harness.

## Open findings (queued for /sf:compound)

- FIND-SPRINT-020-9 (low): Add-field hint says "letters, numbers and dots" but `isValidTestDataKey` only rejects empty / whitespace-edged / forbidden segments, so `Bad Key`, `a-b`, `$x` are accepted.
- FIND-SPRINT-020-10: resolved by the test-writer (harness restore), left for the compounder to close.
- FIND-SPRINT-020-11 (low): Remove button sits inside the row `<label>` (invalid HTML, noisy accessible name); focus drops to body after Remove.
- FIND-SPRINT-020-12 (low): unreachable `!r.ok` branch in addTestDataField with a wrong conflict-prefix guess; `.td-add` has no `[hidden]` rule while `.td-other[hidden]` is redundant; CHANGELOG overstates "every Other value gets a Remove button" (array / empty-object values show a note instead).
- Code-reviewer recommends raising FIND-SPRINT-020-2 to medium: saved keys that `isValidTestDataKey` rejects now render as Other rows that look unset, drop keystrokes and have a no-op Remove.
