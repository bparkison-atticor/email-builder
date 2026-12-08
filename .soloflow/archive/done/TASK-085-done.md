---
id: TASK-085
idea: inline
status: done
completed: 2026-11-09
verdict: APPROVED
executor_loops: 1
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
commits:
  - 26677db feat(TASK-085): add Sweet James ENG/ESP templates and optional letterhead.headerBand
  - ea68eb0 test(TASK-085): harness rows and golden snapshots for Sweet James
  - 6b8d969 docs(TASK-085): changelog, architecture and readme for Sweet James templates and headerBand
  - f0f59ee docs(TASK-085): changelog and readme for Sweet James templates
  - ff0fca0 test(TASK-085): offline tests for letterhead headerBand branch
---

# TASK-085 — Sweet James (SJ) ENG + ESP promotional templates

## Verification (shadow-verifier, APPROVED)

- `node --test scripts/golden/*.test.mjs`: 15 pass, 0 fail (12 before test-writer + 3 new letterhead headerBand tests).
- `node scripts/golden/golden.mjs check`: 91/91 captured, "Golden check clean."
- `node scripts/golden/golden.mjs harness`: total 553, pass 553, fail 0, skip 0.
- AC1 config values: all match the plan verbatim (both entries, placed after sweeneyMerriganTurnDownEs).
- AC2 headerBand branch: band background, label/phone colors and the 4px accent bar render only when `letterhead.headerBand` is set.
- AC3 byte-identity: no pre-existing compiled.html / preview.html / form-values.json changed; the 32 pre-existing form.html diffs are the identical one-line template `<select>` change.
- AC4: both compile with 0 MJML errors; no badge row.
- AC5–AC7: harness section 20c2c (3 rows), offline tests, CHANGELOG / ARCHITECTURE / README updated.
- EmailBuilder-Mac untouched.

## Scope deviations (accepted)

- 32 existing `*--default/form.html` snapshots re-captured (picker option list) and `sweetJames--full` / `sweetJamesEs--full` added; both required for the golden check to pass.

## Process notes

- Commit 6b8d969's message overstates its contents (ARCHITECTURE.md only); f0f59ee carries CHANGELOG + README.
- Findings logged: FIND-SPRINT-019-1 (template-add plans should expect --full dirs and form.html picker changes), FIND-SPRINT-019-2 (yellow #F9E800 accent on the white card is ~1.2:1 contrast for the link underline and short dash).
- Legal: proof line and disclaimer are taken from sweetjames.com/results and need legal confirmation (noted in CHANGELOG).
