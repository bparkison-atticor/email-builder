---
id: TASK-065
idea: inline
status: approved
created: 2026-10-28T22:00:00Z
files_owned:
  - index.html
  - CHANGELOG.md
files_readonly:
  - ARCHITECTURE.md
  - CODE-PATTERNS.md
acceptance_criteria:
  - criterion: "Turn-down panel field-row values (Case type, Injured party, Relationship) render at 17px, matching the 17px turn-down body text, instead of 19px"
    verification: "In index.html buildTurndownPanel (grep `function buildTurndownPanel`), the non-status valSize string is `font-size:17px;font-weight:700;line-height:1.5;`; `grep -n 'font-size:19px;font-weight:700;line-height:1.4' index.html` returns nothing"
  - criterion: "Status row, labels (13px), scope paragraph (17px/1.55), padding, colours and the 480px stack rules are unchanged"
    verification: "git diff index.html touches only the valSize line in buildTurndownPanel (plus any harness row added for this change)"
  - criterion: "Field values stay bold so they still read as values next to the 13px labels"
    verification: "The non-status valSize still contains font-weight:700"
  - criterion: "Ctrl+Shift+T harness rows still pass; a harness row pins the 17px field-value size"
    verification: "Add a row to the 'Turn-down layout — buildTurndownMjml (Lerner & Rowe)' section asserting the compiled MJML contains `font-size:17px;font-weight:700;line-height:1.5;` on lh-val field rows and no `font-size:19px` inside the panel; update the harness total row count in CHANGELOG accordingly. If a headless run is not possible, statically confirm no existing row asserts 19px on lh-val"
  - criterion: "CHANGELOG.md has a dated 2026-10-28 entry describing the change"
    verification: "CHANGELOG.md top section contains a line noting panel field values go from 19px to 17px bold"
depends_on: []
estimated_complexity: low
---

# Shrink the L&R turn-down panel field values to body size

## Objective

The Case type / Injured party / Relationship values in the Lerner & Rowe turn-down summary panel render at 19px bold, larger than the 17px body copy around them. This change brings them down to body size.

## Implementation Steps

1. In `index.html`, `buildTurndownPanel` (grep `function buildTurndownPanel`, around line 4285), change the non-status branch of `valSize` from `'font-size:19px;font-weight:700;line-height:1.4;'` to `'font-size:17px;font-weight:700;line-height:1.5;'`. Leave the status branch (`font-size:17px;line-height:1.5;`) and everything else alone.
2. Add one harness row to the "Turn-down layout — buildTurndownMjml (Lerner & Rowe)" section in the Ctrl+Shift+T harness, following the style of the neighbouring rows (e.g. the row labelled 'turn-down panel hooks: ...'). It should assert that the field-value cells use the 17px bold style and that no `font-size:19px` appears in the panel markup. If the harness has a total-row-count assertion or a doc-anchor count, update it.
3. Add a dated entry at the top of `CHANGELOG.md`, either a new `## 2026-10-28 — Changed: ...` section or a `### Changed` bullet under the existing 2026-10-28 L&R Turn Down section. Say that the panel field values (Case type, Injured party, Relationship) go from Georgia 19px bold to 17px bold (line-height 1.4 → 1.5) to match the body text, and give the new harness row total. ARCHITECTURE.md has no font-size prose for the panel, so it needs no change.
4. Do NOT touch `EmailBuilder-Mac/index.html` (refreshed at release time).
5. Commit atomically: `fix(TASK-065): scale turn-down panel field values to 17px body size`.

## Acceptance Criteria

- PASS when the field-row values in `buildTurndownPanel` use `font-size:17px;font-weight:700;line-height:1.5;` and no 19px remains in the panel; FAIL otherwise.
- PASS when the status row, labels, scope paragraph, padding and media rules are byte-identical to before; FAIL if anything else in the panel changed.
- PASS when the field values remain bold.
- PASS when a harness row pins the new size and no existing harness row is broken by the change.
- PASS when CHANGELOG.md has a dated entry describing the change.
