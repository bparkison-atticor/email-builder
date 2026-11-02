---
id: TASK-063
sprint: SPRINT-018
epic: turndown-templates
status: done
summary: "Turn-down form wiring: hide CTA/headline/promo, #scopeSeg rich editor, seeded variant-A defaults and preheader, copy-time gating"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-063 — Done

## What shipped
- `#scopeSeg` segment with `turndownScopeQuill` (createRichEditor, bold/italic/link, compact) feeding `readTurndownContent().scopeHtml`.
- `templateFormLayout` turn-down branch (CTA, Headline, Callout, Steps, Newsletter, Promo hidden; Sign-off, scope, both bodies shown; tags "opening"/"closing"); `scopeSegHidden` / `promoSegHidden` on every other branch; `syncTemplateFormLayout` applies them.
- `seedTurndownDefaults` (fill-only-if-empty; Sign-off replaced when it holds another template's `letterhead.signoff` default) called from `applyTemplateLayout`; new helper `setRichEditorHtml(q, html)`.
- `runCopyAction` skips CTA/promo validation for turn-down and requires "opening copy"; `render()` skips promo warnings for turn-down.
- Harness: new "Turn-down form" section (5 rows incl. test-writer's runCopyAction gating row), updated Section 20b row, 4 doc-anchor rows.
- Docs: CHANGELOG, ARCHITECTURE, README ("Turn-down templates" subsection), CODE-PATTERNS.

## Commits
- e2462da feat(TASK-063): turn-down form wiring, scope editor, seeded defaults and copy gating
- cb5b5e0 test: runCopyAction turn-down gating harness row (test-writer)

## Verification
APPROVED first round. Harness 510/510; CDP checks: `.seg-cta` hidden on turn-down and restored on LR v2 / KLG; "Add opening copy" error; Copy HTML succeeds with CTA+Promo toggles ON carried over; preheader via mj-preview; seeding edge cases (LR v2 "Sincerely," → "Take care,", typed copy preserved across round trips); visual match vs template-A-desktop.png / template-A-mobile-320.png (mobile checked at 375px preview).

## Code review
CLEAN. Minor: FIND-SPRINT-018-4 (CTA/promo applicability encoded in four places), FIND-SPRINT-018-5 (setRichEditorHtml could take a `source` param).

## Tests
TESTS_WRITTEN — 1 row ("runCopyAction turn-down gating"). Orchestrator re-run: 511/511 PASS, no console errors.

## Findings
- FIND-SPRINT-018-3 (verifier, advisory): seeded turn-down copy incl. hidden preheader persists in shared fields after switching templates.
- FIND-SPRINT-018-4, -5 (code-reviewer, minor).
