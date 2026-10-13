---
id: TASK-061
sprint: SPRINT-017
epic: sm-footer-2c
status: done
summary: "Sweeney Merrigan in-card footer gains a 'Recognized by' badge row (Best Lawyers / Super Lawyers / BBB A+) via new pure helper buildLetterheadBadgeRow, inserted between the rule and the proof line with 480px stacking; LR v2 output byte-identical"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web:    not_applicable
---

# TASK-061 — Sweeney Merrigan "Recognized by" badge row in the in-card footer

## Outcome
- `templates.sweeneyMerrigan.letterhead.footer` gains `recognizedLabel: "Recognized by"` and `badges` (Best Lawyers 99x30, Super Lawyers 76x30, BBB A+ Accredited 98x30; hotlinked `sweeneymerrigan.com/wp-content` URLs — docs note they must move to the SendGrid CDN before production sends).
- New pure helper `buildLetterheadBadgeRow(tpl)` placed after `buildLetterheadSMMjml`; returns `''` for empty/missing badges (no blank row). URL, alt and label go through `escapeHtml`. No placeholder handling by design (IDEA-013 Q4).
- Wired into `buildLetterheadSMMjml` between the `#E6E2DC` rule and the proof line. 480px stack rules (`lh-badge`, `lh-badge-first`, `.lh-recog-badges table { float:none }`) added inside the builder's existing media-query block.
- Harness Section 20b: 3 new rows (badge row markup/position, narrow-screen rule + zero MJML errors, empty/missing badges), 2 updated rows (`<img>` counts above/below the rule); Section 16 doc-anchor row added. Harness now 482 rows.
- Docs updated in the same commit: CHANGELOG.md (dated 2026-10-13 entry), README.md (`recognizedLabel` / `badges`), ARCHITECTURE.md (Template configs bullet + anchor grep). `EmailBuilder-Mac/index.html` intentionally NOT refreshed.

## Commits
- `fe85f8d` feat(TASK-061): Sweeney Merrigan Recognized by badge row in the in-card footer

## Verification
- Verifier: APPROVED — all 10 acceptance criteria met. Harness run independently over HTTP: 482 PASS / 0 FAIL. Independently ran the four checks the executor skipped: LR v2 byte-identity vs 944e2ce (MJML, compiled HTML, live `buildMjml()`, and View HTML string all `cmp`-identical); blocked-image check via CDP `Network.setBlockedURLs` (badge boxes hold 99/76/98 x 30, alt text in Arial 10px #6b6b6b); 375px check in the app's own mobile toggle (no overflow, label above badges, badges left-aligned); render() placeholder-warning extension correctly not needed.
- Code review: CLEAN, 0 findings. Table markup is standard email-safe form; media-query classes consistent with existing `lh-` / `.ref-partner-label` precedent; inline `<img>` instead of `referralImage` is the right call (alt-text styling not supported by the shared helper).
- Test-writer: NO_TESTS_NEEDED (no test framework; harness rows already cover the change).

## Findings logged
- FIND-SPRINT-017-2 (low): real-client rendering of the badge row (Outlook `align="right"` table, Gmail app / iOS stacking) and hotlink reliability through mail-client image proxies untested. Request: FIND-SPRINT-017-1's single end-of-epic SM test send should also cover this.

## Known limitation
- Clients without media-query support render the unstacked ~461px row and will overflow on a phone; accepted by the plan.
