---
id: TASK-065
sprint: SPRINT-018
status: done
summary: "L&R turn-down panel field values (Case type, Injured party, Relationship) scaled from 19px to 17px bold to match body text"
executor_loops: 2
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-065 — Done

## Verdict
APPROVED (shadow-verifier, loop 2).

## Changes
- `index.html` `buildTurndownPanel`: non-status `valSize` is `font-size:17px;font-weight:700;line-height:1.5;` (was 19px / 1.4). Status row, labels, scope, padding and the 480px rules are unchanged.
- `index.html` harness: one new row in the "Turn-down layout" section. It pins 2 (A) / 3 (B) bold 17px field values, exactly one regular-weight status cell per panel, and no 19px in the panel.
- `CHANGELOG.md`: dated 2026-10-28 "Changed" entry; the harness total is 521.

## Verification
- Headless Edge Ctrl+Shift+T harness run independently by the verifier: 521/521 pass.
- Loop 1 NEEDS_CHANGES: the new harness row counted 3/4 field values (Status included) instead of 2/3; fixed in 4f107a2.

## Commits
- 980e9b1 fix(TASK-065): scale turn-down panel field values to 17px body size
- 4f107a2 test(TASK-065): fix field-value row counts in turn-down panel size harness row

## Findings
- FIND-SPRINT-018-12: there is no documented headless harness recipe.
- FIND-SPRINT-018-13: CDP page-target selection and PID-based teardown pitfalls.

## Test-writer
Skipped. The task itself added the harness row covering the change, and the verifier confirmed it passes.
