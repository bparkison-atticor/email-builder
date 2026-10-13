---
id: TASK-056
sprint: SPRINT-016
epic: newsletter-layout
status: done
summary: "Harness Section 20g 'Newsletter layout — builder contract': 12 read-only Contract rows over the pure newsletter builder (ordering, empty-block omission, escaping, Moosend tags, placeholders, purity, full issue compiles, no SendGrid tokens, registry guard); total 441; production output unchanged"
executor_loops: 1
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-056 — Harness contract tests for the pure newsletter builder

## Commits
- c939291 test(TASK-056): newsletter builder contract harness section
- e42882b docs(TASK-056): changelog entry for newsletter builder contract

## What shipped
- `index.html`: Section 20g `harnessSection(body, 'Newsletter layout — builder contract')` after 20f and before Section 21; 12 `Contract:` rows (ordering; empty-block omission ×2; escaping ×2; Moosend tags ×2; placeholders at size + warning count; purity with deep-frozen input + JSON snapshot; full issue compiles; no SendGrid tokens; registry — no rich field is conditionally shown, guarding FIND-SPRINT-016-13). `nlcIssue()` fixture with a `// TASK-057 / TASK-058: append one block of each new type here` extension comment. One 152-line hunk inside `renderTestHarness`; production code unchanged. Harness total 441.
- `EmailBuilder-Mac/index.html`: byte-identical snapshot refresh.
- `CHANGELOG.md`: 2026-10-13 "Tests: newsletter builder contract" entry (added in the retry commit).

## Verification
- Harness 441/441 over HTTP (executor and verifier). All 17 templates byte-identical in View HTML, preview srcdoc and `#warn` versus previous commit.
- Verifier mutation-tested 10 behaviours via CDP request interception (file on disk untouched); each mutation was caught by its targeted row, three only by the new rows.
- Verifier round 1 NEEDS_CHANGES: the executor's report claimed a CHANGELOG entry that was not in the commit (logged as FIND-SPRINT-016-19, anti-pattern). Fixed in e42882b; scoped re-verification APPROVED.
- Code review CLEAN; test-writer NO_TESTS_NEEDED.

## Notes for TASK-057 / TASK-058 (from code review)
- `buttonUrl`-style fields must be `kind: 'url'` or the escaping loop's button-label probe will fail (a fair catch, not a harness bug).
- The placeholders row hardcodes 3 dashed placeholders, "3 blocks have no image", one 600-wide and two 268-wide slots. TASK-057's promoBand fixture (empty image) requires bumping all three: dashed → 4, "4 blocks", 600-wide → 2. TASK-058's social icons (`2px solid #000000`, width 40) do not affect it.

## Findings
New: FIND-19 (executor over-claimed), FIND-20 (escaping row loops `textFields`, alt-text fields never probed), FIND-21 (duplicated helpers `nlcCount`/`compileNl`; redundant `{{{unsubscribe}}}` check). FIND-13 annotated: harness guard half landed; mount-only sanitization unchanged.
