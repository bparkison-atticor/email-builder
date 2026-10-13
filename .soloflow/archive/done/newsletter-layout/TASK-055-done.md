---
id: TASK-055
sprint: SPRINT-016
epic: newsletter-layout
status: done
summary: "Newsletter Article block (top/left/right/compact image layouts, button or text link) and Intro letter block; nlImage/nlSlot/nlButton/nlTextLink/nlTextStack helpers; buildCtaBlock optional opts.align; 'N blocks have no image' warning; harness Section 20f (13 rows)"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-055 — Newsletter blocks: Article (four layouts) and Intro letter

## Commits
- 5504275 feat(TASK-055): newsletter article and intro letter blocks
- 6c827c4 docs(TASK-055): correct harness total in changelog to 429

## What shipped
- `index.html`: `article` (layouts top 598×336 / left and right 268×179 / compact no image) and `introLetter` (hero 600×338) registry entries with pure builders `buildNlArticle` / `buildNlIntroLetter`; helpers `nlImage` (real image via `referralImage` or dashed placeholder), `nlSlot`, `nlButton` (yellow `buildCtaBlock` with `align="left"`), `nlTextLink`, `nlTextStack`; `buildCtaBlock(cta, tpl, opts = {})` gains optional `opts.align` (emitted only when set; existing callers byte-identical); `newsletterWarnings` "N blocks have no image —" line (skips compact); `.nl-pad` 480px media query; focus-after-add selector `.field > input, .field > select, .ql-editor` (resolves FIND-8); select change refocuses `nl-<id>-<key>` (resolves FIND-14); harness Section 20f (13 rows) + 2 Section 16 doc-anchor rows (total 429).
- `EmailBuilder-Mac/index.html`: byte-identical snapshot refresh.
- `CHANGELOG.md` (2026-10-13), `ARCHITECTURE.md`, `README.md`, `CODE-PATTERNS.md` (buildCtaBlock signature, nlImage/nlButton section, "no showWhen on rich" note).

## Verification
- Harness 429/429 over HTTP (executor and verifier). All 16 non-newsletter templates byte-identical in View HTML + preview srcdoc across default / filled CTA / phone CTA states.
- Verifier APPROVED first try; code review CLEAN first try; test-writer NO_TESTS_NEEDED.
- Probed: escaping of every text prop; `nlHref` on every href; image `src` escaped and never reaches href/style; Quill lifecycle across duplicate/move/remove; link modal closes on card removal; mobile stacking at 375px; Moosend output has 0 `{{` and the two Moosend tags once each.
- Plan typo: "5 blocks have no image" should be 4 (the plan's own rule skips compact); code and harness produce 4.

## Findings
Resolved: FIND-SPRINT-016-8, -14. New: FIND-16 (article with only link label renders empty-looking card), FIND-17 (select change remounts every editor, dropping undo history; TASK-057 `imageMode` select inherits), FIND-18 (duplicated side-column scaffolding; hard-coded placeholder colors in `nlImage`).
