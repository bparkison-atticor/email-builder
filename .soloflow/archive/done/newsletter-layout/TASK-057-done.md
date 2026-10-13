---
id: TASK-057
sprint: SPRINT-016
epic: newsletter-layout
status: done
summary: "Newsletter Stat strip block (1–3 stat cards in mj-group so columns stay side by side on mobile, 480px font step-down) and Promo band block (headline/line/button, imageMode select, optional 600×200 image); contract fixture extended; harness Section 20h (9 rows); total 451"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-057 — Newsletter blocks: Stat strip (mj-group) and Promo band

## Commits
- 8b57940 feat(TASK-057): newsletter stat strip and promo band blocks

## What shipped
- `index.html`: registry entries `statStrip` (1–3 number/label pairs; `<mj-group>` columns at 33.33%/50%/100% with empty pairs dropped; `inner-border-*` cards with 4px yellow top border and 7/3/7 column padding for 10px gaps; 480px rules step `.nl-stat-num div` to 20px and `.nl-stat-label div` to 9px inside the newsletter's own `mj-style`) and `promoBand` (headline, line, button via `nlButton`/`nlHref`, `imageMode` select with `showWhen` on `imageUrl`/`imageAlt`, 600×200 `nlImage` placeholder); pure builders `buildNlStatStrip` / `buildNlPromoBand`; Section 20g fixture extended with `k1`/`k2` and placeholder counts bumped (4 dashed, '4 blocks have no image', two 600-wide, two 268-wide); Section 20h (9 rows) + 1 Section 16 doc-anchor row (total 451).
- `EmailBuilder-Mac/index.html`: byte-identical snapshot refresh.
- `CHANGELOG.md` (2026-10-13), `ARCHITECTURE.md`, `README.md`, `CODE-PATTERNS.md` (mj-group bullet; `buildNlPromoBand` in nlImage list).

## Verification
- Harness 451/451 over HTTP (executor and verifier). All 16 non-newsletter templates byte-identical; only the newsletter differs (+131 chars, the media rule).
- Verifier APPROVED first try; code review CLEAN first try; test-writer NO_TESTS_NEEDED.
- Measured: three stat columns side by side at 375px (125px each) and 320px, number font 20px, no overflow; 640px columns 200px each at 30px. Outlook conditional comments balanced (strip alone and full document). 2-stat → `mj-column-per-50`, 1-stat → full width with border kept. `imageMode` none removes image fields, drops placeholder count and warning, focus returns to the select. Escaping and `nlHref` confirmed; `*|ARCHIVE|*`/`*|UNSUB|*` once each, 0 `{{`.
- `inner-border-*` compiles cleanly in mjml-browser 4.15.3; the plan's `mj-divider` fallback was not needed.

## Findings
New: FIND-22 (CODE-PATTERNS `nlImage` sizes list lacks 600×200), FIND-23 (promo band emptiness follows `textFields`: image-only band dropped as empty; button-label-only band renders placeholder-only), FIND-24 (image URL scheme not checked, predates task), FIND-25 (medium: 600-wide image inside 1px-bordered wrapper pushes Outlook right border 2px; use 598 like the article — also affects intro letter), FIND-26 (3×199px MSO cells = 597px), FIND-27 (`buildNlPromoBand` duplicates `nlTextStack` headline markup). FIND-17 annotated for `imageMode`.
