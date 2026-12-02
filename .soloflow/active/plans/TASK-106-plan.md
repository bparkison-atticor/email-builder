---
id: TASK-106
idea: inline
status: approved
created: 2026-12-02T16:00:00.000Z
files_owned:
  - js/compile.js
  - js/layouts/newsletter.js
  - scripts/golden/outlook-fluid-image-width.test.mjs
  - scripts/golden/snapshots/**
  - CHANGELOG.md
  - ARCHITECTURE.md
  - CODE-PATTERNS.md
files_readonly:
  - js/layouts/letterhead.js
  - js/layouts/referral.js
  - js/partner.js
  - js/templates.js
acceptance_criteria:
  - criterion: "Fluid referralImage output sizes to its designed width in classic Outlook without changing browser rendering"
    verification: "referralImage(url, alt, W, H, true) emits style `display:block;width:{W}px;max-width:100%;height:auto;border:0;` (no `width:100%`), keeps width/height attributes; non-fluid branch unchanged"
  - criterion: "No fluid image is wider than its Outlook container"
    verification: "For every fluid referralImage call site present in compiled snapshots, the designed width W <= the fixed px width of its containing column/cell as Outlook sees it (MJML's mso table width minus padding). Executor reports a table of call site, W, container width."
  - criterion: "Snapshots change only by the style swap"
    verification: "git diff of tracked snapshots: every changed line differs only by `width:100%;max-width:{W}px;` -> `width:{W}px;max-width:100%;` on fluid <img> tags"
  - criterion: "Regression test exists and passes"
    verification: "scripts/golden/outlook-fluid-image-width.test.mjs passes under `node --test scripts/golden/*.test.mjs` and fails if the fluid branch reverts to width:100%"
  - criterion: "Docs updated per CLAUDE.md conventions"
    verification: "Dated 2026-12-02 CHANGELOG entry; ARCHITECTURE.md / CODE-PATTERNS.md text describing fluid referralImage CSS corrected if any exists; helper comment in js/compile.js corrected. Doc files with pre-existing user edits left uncommitted."
depends_on: []
estimated_complexity: low
---

# Classic Outlook renders fluid images (header logos) ~40% too large

## Objective

Make fluid `referralImage` output render at its designed width in classic Outlook (Word engine), which ignores `max-width` and lets CSS `width:100%` override the `width` attribute, stretching e.g. the 200px SM letterhead logo to its ~279px cell.

## Background

`referralImage(url, alt, width, height, fluid=true)` in `js/compile.js` (~line 168) emits `style="display:block;width:100%;max-width:{W}px;height:auto;border:0;"` plus `width="{W}" height="{H}"`. Browsers render min(cell, W). Outlook renders the full cell width. Swapping to `width:{W}px;max-width:100%;height:auto` gives browsers the same min(W, cell) and Outlook W.

Callers using fluid=true: `js/layouts/letterhead.js:46` (letterhead/turndown logo), `js/layouts/referral.js:61` and `:64` (referral header logos; also reached by the partner newsletter header via buildPartnerHeaderMjml), `js/layouts/newsletter.js:85` (`nlImage` — card images 598x336, 268x179, 600x338 hero, 600x200 promo band) and `:463` (newsletter logo).

## Implementation Steps

**Dirty working tree.** The user has unrelated uncommitted changes in ARCHITECTURE.md, CHANGELOG.md, README.md, js/dev/harness.js, js/templates.js, scripts/golden/letterhead.test.mjs, scripts/golden/template-groups.test.mjs. Capture `git status --porcelain` to a scratch file before starting. Never stage or commit those files; never `git add -A`/`.`.

1. `js/compile.js`, `referralImage`: change the fluid branch to `` `width:${width}px;max-width:100%;height:auto;` ``. Leave the non-fluid branch untouched.
2. Rewrite the comment above `referralImage`: classic Outlook ignores `max-width` and lets CSS `width` override the `width` attribute, so the px width goes in CSS `width` (Outlook uses it) and `max-width:100%` lets other clients shrink the image with the column on phones.
3. `referralPlaceholder` fluid branch (`width:100%;max-width:{W}px` on a table): it is an in-app/preview stand-in for a not-yet-supplied asset. Leave it unchanged and state that decision in your report (changing it would add snapshot churn for no shipped-email benefit).
4. **Newsletter full-bleed images (user decision, 2026-12-02: fix all fluid images).** A first attempt's audit found the `nlImage` intro-letter hero (600x338) and promo band (600x200) sit in a 598px mj-column, so a 600px CSS width would overflow by 2px in Outlook. In `js/layouts/newsletter.js` (around lines 191 and 234 — grep the `nlImage(` calls), change those two slots to 598 wide with heights scaled to keep the aspect ratio: hero 598x337, promo band 598x199. Update their trusted placeholder labels to match (e.g. `Photo 598&times;337`) the same way the existing 598x336 card label is written. Update the "Sizes in use" list in `CODE-PATTERNS.md` (the `nlImage` bullet, ~line 205) to 598x337 / 598x199. Search README.md for user-facing mentions of the 600x338 / 600x200 sizes; if any exist, list them in your report but do NOT edit README.md (it carries the user's uncommitted work).
   **Container-width audit (before re-capturing).** Re-run the audit (prior script: C:\Users\brand\AppData\Local\Temp\claude\1ff9da8a692dd8c8\5ac50f9e-4379-4dc8-b97a-2dce3234e416\scratchpad\audit2.mjs) with the newsletter change applied. Every fluid call site must have W <= its Outlook container width, with one accepted exception: the referral partner logo (198px in a 197.88px cell — sub-pixel, waived by the user). Any other overflow: STOP and report BLOCKED with the table.
5. Run `node scripts/golden/golden.mjs capture`. Then:
   - Delete any untracked snapshot paths not present in the pre-run status (they come from the user's uncommitted templates).
   - `git checkout --` any `form.html` snapshot whose only diff is template-picker drift from the user's uncommitted `js/templates.js`.
   - Confirm every remaining hunk in tracked snapshots is only `width:100%;max-width:{W}px;` → `width:{W}px;max-width:100%;` on fluid `<img>` tags (compiled.html and preview.html), plus the newsletter hero/promo 600→598 width/height/label changes from step 4 (including their placeholder tables). Anything else: stop and report. form.html changes caused by step 4 (if a size appears in the form) are expected; distinguish them from the user's template-picker drift.
6. New test file `scripts/golden/outlook-fluid-image-width.test.mjs` (follow import conventions of existing tests such as `scripts/golden/outlook-logo-line-height.test.mjs`):
   - `referralImage(u, a, 200, 71, true)` style contains `width:200px` and `max-width:100%`, and does not contain `width:100%` (careful: `max-width:100%` contains that substring — match with a boundary such as `/(^|[;"\s])width:100%/`).
   - Non-fluid output still `width:{W}px;height:{H}px;`.
   - Keeps `width="{W}"` and `height="{H}"` attributes.
   - Across all templates whose header goes through `buildLetterheadHeaderTable` / `buildReferralHeaderTable`, the built header contains no `<img` with a standalone `width:100%`.
7. Docs (edit, do not commit any file that had pre-existing user edits):
   - `CHANGELOG.md`: dated 2026-12-02 "Fixed" entry at the top: classic Outlook rendered fluid images (header logos, referral logos, newsletter images) at the full width of their cell (~40% too large for the SM letterhead logo); fluid images now carry their px width in CSS with `max-width:100%`.
   - `ARCHITECTURE.md` and `CODE-PATTERNS.md`: grep for `referralImage`, `fluid`, `max-width`; correct any sentence describing the old fluid CSS or claiming Outlook honours the width attribute. CODE-PATTERNS.md has no pre-existing user edits, so it may be committed if changed; ARCHITECTURE.md stays uncommitted.
8. Run `node --test scripts/golden/*.test.mjs` — all pass.
   - Add to the CHANGELOG entry: the newsletter intro hero and promo band slots are now 598px wide (598x337, 598x199) to fit their 598px column.
9. Commit with explicit paths only: js/compile.js, js/layouts/newsletter.js, the new test file, changed tracked snapshot files, CODE-PATTERNS.md. Message: `fix(TASK-106): size fluid images by CSS px width so classic Outlook stops stretching them` with trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Acceptance Criteria

- Fluid branch emits `width:{W}px;max-width:100%;height:auto` with width/height attributes kept; non-fluid unchanged.
- Container audit table shows W <= Outlook container width for every fluid call site (else BLOCKED).
- Snapshot diff is only the style swap.
- New regression test passes and fails on revert.
- CHANGELOG entry present (uncommitted); ARCHITECTURE.md/CODE-PATTERNS.md/helper comment accurate.
- None of the user's pre-existing dirty files staged or committed.
