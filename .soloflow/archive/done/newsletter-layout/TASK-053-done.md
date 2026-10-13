---
id: TASK-053
sprint: SPRINT-016
epic: newsletter-layout
status: done
summary: "Newsletter layout shell: lernerRoweNewsletter template (layout 'newsletter', destination 'moosend'), pure buildNewsletterMjml builder with fixed Moosend wrapper, destination-aware UI (hints, hidden SendGrid-only controls), Moosend tag preview mapping, harness Section 20d (17 rows)"
executor_loops: 1
code_review_rounds: 1
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-053 — Newsletter layout shell, fixed Moosend wrapper and destination-aware UI

## Commits
- a3c92b2 feat(TASK-053): newsletter layout shell, fixed Moosend wrapper and destination-aware UI
- 3baf219 fix(TASK-053): hide Test data toggle for Moosend templates; harden harness row 17
- 96289b1 fix(TASK-053): nlHref rejects Handlebars tokens for Moosend output

## What shipped
- `index.html`: `lernerRoweNewsletter` template entry (layout `'newsletter'`, destination `'moosend'`, newsletter config with colors, `REPLACE_LR_NEWSLETTER_LOGO`, 11 states, 5 offices). Newsletter core block before `let lastHtml`: `isNewsletterLayout`, `templateDestination`, `DESTINATION_UI`, `MOOSEND_ARCHIVE_TAG` / `MOOSEND_UNSUB_TAG`, `moosendPreviewLinks`, `nlHref`, `nlLinkList`, `NEWSLETTER_BLOCK_TYPES`, `newsletterBlocks`, `nlBlockIsEmpty`, `buildNewsletterBlock`, `readNewsletterContent`, `buildNewsletterMjml`, `newsletterWarnings`. `buildMjml()` dispatch. `referralPlaceholder` gains `fill` / `fontFamily`. New markup `#newsletterSeg`, `#nlIssueLabel`, `#nlSpanishUrl`, `#bodyAboveSeg`, `#testDataSeg`, `#preheaderDestHint`. `templateFormLayout` flags `newsletterSegHidden` / `bodyAboveSegHidden`. `syncDestinationUi()` from `applyTemplateLayout` and `setPartnerMode`. `render()` Moosend fork (skip test data, map tags only in preview, `lastHtml` stays raw). `runCopyAction` skips body/CTA checks for newsletter. `.module-toggle[hidden] { display: none; }`. Harness Section 20d with 17 rows (400 total).
- `EmailBuilder-Mac/index.html`: byte-identical snapshot refresh.
- `CHANGELOG.md` (2026-10-13 entry), `ARCHITECTURE.md`, `README.md`, `CODE-PATTERNS.md` updated with required anchors.

## Verification
- Harness 400/400 over HTTP (headless Chrome), run by executor, verifier (twice) and re-verifier.
- All 16 pre-existing templates byte-identical in View HTML and preview srcdoc versus base 7028a6f; all 17 templates byte-identical between 3baf219 and 96289b1.
- Verifier round 1 NEEDS_CHANGES: `.module-toggle { display: inline-flex }` overrode `[hidden]` so the Test data toggle stayed visible; CHANGELOG dated a day early. Fixed in 3baf219.
- Code review round 1 IMPROVEMENTS_NEEDED: `nlHref` let `{{...}}` tokens through to Moosend output. Fixed in 96289b1. Second pass CLEAN.
- Test-writer: NO_TESTS_NEEDED (no unit runner; harness rows already cover the task).
- Playwright not available; all UI checks were done via the in-page harness and CDP scripts.

## Findings for compounder
FIND-SPRINT-016-1..7 in `.soloflow/active/findings/SPRINT-016-findings.md` ( `[hidden]` CSS trap → CODE-PATTERNS rule; stray blank line; row 17 branch only reached for Moosend; mid-URL `{{` tokens pass nlHref; double `readNewsletterContent()` in render; duplicated subject hint string; literal tab + stale description in row 8).

## Notes
- Legal disclaimer and state/office URLs are placeholders pending business/legal sign-off (flagged in CHANGELOG/README).
- Outlook centering of the masthead logo needs a hands-on look.
