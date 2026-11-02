---
id: TASK-070
sprint: SPRINT-019
epic: code-health
status: done
summary: "Dev harness regrouped at end of module script; CTA/Promo copy gates from templateFormLayout; single sanitizing mount setRichEditorHtml(q, html, source); quillSearchText; dead NL_DRAFT_STATUS_DEFAULT removed; harness markers 20c4/20c5; no output change"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-070 — Dead code, layout-derived gates, harness block regrouped

## Commits
- 7cf4597 refactor(TASK-070): move dev harness block to end of module script
- 2045363 refactor(TASK-070): layout-derived CTA/Promo gates, setRichEditorHtml source, quillSearchText, marker rename
- e5c4e2f refactor(TASK-070): remove dead NL_DRAFT_STATUS_DEFAULT, docs and changelog

## Outcome
- Golden check clean (87); harness 547/547/0/0 (+1 quillSearchText doc anchor); normalize 5/5; CSS byte-identical; moved harness block byte-identical.

## Verification
- Verifier APPROVED first try (independent dead-code scan; layout-gate equivalence proven from templateFormLayout; TDZ checked). Code review CLEAN. Test-writer NO_TESTS_NEEDED (copy gates would need heavy stubbing; suggests extracting a pure validation helper later).

## Findings
- Resolved: FIND-SPRINT-018-4, -5 (production code; harness rows still inline clipboard.convert by design), -11, FIND-SPRINT-010-29
- Logged: FIND-SPRINT-019-16 (dead findNearestHeading; CHANGELOG overstatement), -17 (CODE-PATTERNS createRichEditor wording), -18 (runCopyAction repeated template lookups)
