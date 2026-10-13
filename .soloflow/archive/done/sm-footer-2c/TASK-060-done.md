---
id: TASK-060
sprint: SPRINT-017
epic: sm-footer-2c
status: done
summary: "Sweeney Merrigan moves to new 'letterheadSM' layout with the 2c footer (rule, proof line, case-results link, red dash, legal block) rendered inside the white card via new pure builder buildLetterheadSMMjml; LR v2 output byte-identical"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web:    not_applicable
---

# TASK-060 — Sweeney Merrigan letterheadSM layout with in-card 2c footer

## Outcome
- `templates.sweeneyMerrigan` is now `layout: 'letterheadSM'`; its `unsubscribeHtml` / `disclosureHtml` keys are removed and replaced by `letterhead.footer` (`ruleColor`, `proofLine`, `linkLabel`, `linkUrl`, `legalHtml`).
- `isLetterheadLayout()` widened to accept `'letterhead' | 'letterheadSM'`; new `isLetterheadSMLayout()` predicate.
- `buildMjml()` dispatches `isLetterheadSMLayout` on the line directly above the existing `isLetterheadLayout` dispatch.
- New pure builder `buildLetterheadSMMjml(tpl, content)` placed after `buildLetterheadMjml` (which is unmodified). Footer lives inside the card: gray rule → proof line → "See case results" link → 28px left-aligned red `mj-divider` dash → legal block (disclosure + sent-to/by + single `{{{unsubscribe}}}`) → 5px black closing bar. No canvas-level footer sections remain; no `#f1f1f1` in output.
- Harness Section 20b retitled and extended (+4 rows: card structure, rule/proof/link order, config shape, buildMjml dispatch); Section 16 doc-anchor row added. Harness now 478 rows.
- Docs updated in the same commit: CHANGELOG.md (dated 2026-10-13 entry), ARCHITECTURE.md, README.md, CODE-PATTERNS.md. `EmailBuilder-Mac/index.html` intentionally NOT refreshed (noted in CHANGELOG).

## Commits
- `c26fe0e` feat(TASK-060): Sweeney Merrigan letterheadSM layout with in-card 2c footer

## Verification
- Verifier: APPROVED — all 11 acceptance criteria met. Harness run independently over HTTP: 478 PASS / 0 FAIL, no console errors. LR v2 byte-identity confirmed independently (MJML, compiled HTML, and live `buildMjml()` output identical between base 3459ed1 and HEAD with the plan's Step 1 inputs). 375px mobile: no horizontal overflow (verifier ran the check the executor skipped).
- Code review: CLEAN, 0 findings. Head/header/body duplication from `buildLetterheadMjml` is the deliberate IDEA-013 Q1 decision; copied region matches exactly. Widening `isLetterheadLayout` verified safe against every `tpl.layout ===` comparison and every `unsubscribeHtml` / `disclosureHtml` reader.
- Test-writer: NO_TESTS_NEEDED (no test framework; harness rows already cover the change).

## Findings logged
- FIND-SPRINT-017-1 (improvement, low): Outlook desktop rendering of the left-aligned 28px `mj-divider` dash unconfirmed. Suggested: one test send after TASK-061 lands; fall back to the plan's `mj-table` form if it misrenders.

## Notes for TASK-061
- Badge row inserts between the `#E6E2DC` rule (`padding="32px 0 20px 0"`) and the proof line (`padding="18px 0 0 0"`); harness row (b) uses `indexOf` ordering `rule < proof < link < dash` so the insertion keeps it green.
- `render()`'s logo-placeholder warning inspects only `letterhead.logoUrl`; if badge images can be `REPLACE_` placeholders, extend that path.
