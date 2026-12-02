---
id: TASK-105
idea: inline
status: approved
created: 2026-12-02T00:00:00.000Z
files_owned:
  - js/layouts/letterhead.js
  - js/layouts/referral.js
  - scripts/golden/outlook-logo-line-height.test.mjs
  - scripts/golden/snapshots/**
  - CHANGELOG.md
files_readonly:
  - js/compile.js
  - js/layouts/newsletter.js
  - js/templates.js
  - scripts/golden/letterhead.test.mjs
  - scripts/golden/referral.test.mjs
  - ARCHITECTURE.md
acceptance_criteria:
  - criterion: "Reproduction steps no longer trigger the bug"
    verification: "The logo <td> emitted by buildLetterheadHeaderTable and both logo <td>s emitted by buildReferralHeaderTable declare their own non-px line-height (line-height:100%) plus mso-line-height-rule:at-least, so the compiled logo cell no longer inherits the mj-table's fixed line-height:22px in classic Outlook (Word engine). Final confirmation is a real classic-Outlook send (human-deferred)."
  - criterion: "Regression test exists and passes"
    verification: "scripts/golden/outlook-logo-line-height.test.mjs runs under `node --test scripts/golden/*.test.mjs` and passes; it fails if the line-height token is removed from either builder."
  - criterion: "Golden snapshots change only by the new style tokens"
    verification: "`git diff` of tracked snapshot files shows only the added `line-height:100%;mso-line-height-rule:at-least;` tokens on the header logo cells; `node scripts/golden/golden.mjs check` passes after re-capture."
  - criterion: "CHANGELOG entry added"
    verification: "CHANGELOG.md has a dated 2026-12-02 entry describing the classic-Outlook header-logo crop fix."
depends_on: []
estimated_complexity: low
---

# Bugfix: Header logo cropped to its bottom ~22px in classic Outlook desktop (letterhead/turndown/referral)

## Bug Summary

In classic Outlook for Windows (Word rendering engine), the header logo of letterhead-style emails renders only its bottom strip — for Sweeney Merrigan, roughly the bottom third of "MERRIGAN" plus the red bar. The image is not scaled; its top is cut off. Badge images in the "RECOGNIZED BY" row of the same email render fully. Other clients are fine, and a copy forwarded through Outlook renders the logo correctly. User reproduced it on both the SM transactional (signature confirmation) and SM ESP promo templates, and confirmed it is classic Outlook specifically.

## Root Cause

`buildLetterheadHeaderTable` (`js/layouts/letterhead.js:56-58`) emits the header as an `<mj-table>` with no `line-height` attribute, so MJML 4.15.3 applies its default and the compiled table carries `style="...font-size:13px;line-height:22px;..."`. The logo cell (`<td width="55%" style="width:55%;padding:0 16px 0 0;vertical-align:middle;">`) sets no line-height of its own, so it inherits 22px. It contains `<a><img width="200" height="71" style="display:block;width:100%;max-width:200px;height:auto;border:0;"></a>` from `referralImage(..., fluid=true)` (`js/compile.js:165-173`). Word ignores `display:block`, so the image is an inline picture in a paragraph with fixed 22px spacing; Word does not grow a fixed-spacing line to fit an inline picture, so it sits the picture on the baseline and clips everything above the line (22/71 ≈ 31% visible — matches the screenshot).

The badges are fine because `buildLetterheadSMFooter` nests each badge `<img>` in its own table, and Word does not carry CSS line-height across table boundaries. Forwarding fixes it because Outlook re-serializes the message as a Word document and the table-level line-height is dropped (inferred).

`buildReferralHeaderTable` (`js/layouts/referral.js:65-73`) has the same pattern (default-22px mj-table with fluid 260×N logo in a cell, and a 198×N partner logo in the second cell) and is equally at risk.

## Reproduction

1. Compile any `sweeneyMerrigan*` template (or open `scripts/golden/snapshots/sweeneyMerriganTransactional--full/compiled.html`, lines ~121-124) and observe `line-height:22px` on the header table and no line-height on the logo cell.
2. Send through SendGrid and open in classic Outlook for Windows: the logo shows only its bottom ~22px.
3. Forward within Outlook: the forwarded copy shows the whole logo.

## Implementation Steps

**IMPORTANT — dirty working tree.** The user has uncommitted, unrelated changes in: ARCHITECTURE.md, CHANGELOG.md, README.md, js/dev/harness.js, js/templates.js, scripts/golden/letterhead.test.mjs, scripts/golden/template-groups.test.mjs. Do NOT stage or commit those files' existing changes. Run `git status --porcelain > <scratch file>` before you start so you can compare afterwards.

1. `js/layouts/letterhead.js`, `buildLetterheadHeaderTable` (line 58): change the logo cell style to
   `style="width:55%;padding:0 16px 0 0;vertical-align:middle;line-height:100%;mso-line-height-rule:at-least;"`.
   Do not touch the contact (45%) cell. Do not use `line-height:0` / `font-size:0`.
2. `js/layouts/referral.js`, `buildReferralHeaderTable`: add the same `line-height:100%;mso-line-height-rule:at-least;` tokens (appended at the end of the existing style) to the 56% logo cell (line 67) and the 44% partner cell (line 68). The partner label div already sets its own font metrics; verify the partner cell's visual result in browsers is unchanged (the label has no explicit line-height — if adding line-height:100% to the cell would change the label's browser line box versus the current inherited 22px, instead add `line-height:22px` explicitly to the `.ref-partner-label` div style so browser rendering stays byte-for-byte equivalent visually; note what you did in your report).
3. Add a short comment above each changed `<td>` explaining: classic Outlook's Word engine treats the img as inline and clips it to the mj-table's fixed 22px line-height unless the cell sets its own relative line-height.
4. Re-capture golden snapshots: `node scripts/golden/golden.mjs capture` (needs Edge + internet; if unavailable, report BLOCKED for this step only and continue with the rest). Afterwards:
   - Any **untracked** snapshot paths that did not exist in the pre-run `git status` (they come from the user's uncommitted new templates in js/templates.js) — delete them so the working tree is left as found, aside from intended changes.
   - Confirm via `git diff -- scripts/golden/snapshots` that every hunk in tracked snapshots is only the new style tokens on the header logo / partner cells (and the partner-label line-height if step 2 required it). Anything else is a red flag — stop and report.
   - Run `node scripts/golden/golden.mjs check` and confirm it passes.
5. Create a NEW test file `scripts/golden/outlook-logo-line-height.test.mjs` (do not edit letterhead.test.mjs or referral.test.mjs — they carry the user's uncommitted work / are out of scope). Follow the import/setup conventions of the existing `scripts/golden/letterhead.test.mjs` and `scripts/golden/referral.test.mjs`. Tests:
   - For every template in `templates` (js/templates.js) whose layout goes through `buildLetterheadHeaderTable` (letterheadSM, turndown, and any other letterhead layouts that call it — check `isLetterheadLayout` / callers) and has a non-placeholder logo: call `buildLetterheadHeaderTable` and assert the `width="55%"` `<td>` style contains `line-height:100%` and `mso-line-height-rule:at-least`.
   - For every template whose layout uses `buildReferralHeaderTable`: assert the same on the `width="56%"` and `width="44%"` cells.
   - Assert there is at least one template in each group (so the loop can't silently test nothing).
6. `CHANGELOG.md`: add a dated `2026-12-02` entry at the top of the appropriate section, following the file's existing format: classic Outlook (Windows) cropped letterhead/turndown/referral header logos to their bottom 22px because the logo cell inherited MJML's default fixed `line-height:22px`; the logo cells now set `line-height:100%; mso-line-height-rule:at-least`. Because CHANGELOG.md already has the user's uncommitted edits, **edit it but do not commit it** — leave the entry in the working tree and say so in your report. ARCHITECTURE.md: read-only; only report whether any bullet describes the header table markup (no shared-helper signature or UI control changed, so no edit is expected).
7. Run `node --test scripts/golden/*.test.mjs` — all must pass.
8. Commit only: js/layouts/letterhead.js, js/layouts/referral.js, the new test file, and the tracked snapshot files changed in step 4. Use `git add <explicit paths>` (never `git add -A` / `.`). Commit message: `fix(TASK-105): stop classic Outlook cropping header logos to 22px line-height` with the attribution trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Acceptance Criteria

- **Reproduction no longer triggers:** compiled SM header logo cell carries `line-height:100%;mso-line-height-rule:at-least;`; same for referral header cells. Pass = tokens present in compiled snapshots for all letterhead/turndown/referral entries. Real Outlook confirmation is deferred to the user.
- **Regression test exists and passes:** new test file passes under `node --test`, and would fail if the tokens were removed.
- **Snapshots change only by the tokens:** diff of tracked snapshots contains nothing else; `golden.mjs check` passes.
- **CHANGELOG entry added:** dated entry present in the working tree (uncommitted, by design).
- **User's pre-existing uncommitted changes untouched:** none of the seven pre-dirty files were staged or committed (except CHANGELOG.md content edits left unstaged).
