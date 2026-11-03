---
id: TASK-069
sprint: SPRINT-019
epic: code-health
status: done
summary: "Partner pipeline dedupe: compilePartnerFragment/wrapPartnerMjml, PARTNER_MARKER_RE, pnElementInnerRange, pnHrefHost, shared validatePartnerCopy copy gate; 12 new copy-gate harness rows; no output change"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-069 — Partner pipeline dedupe

## Commits
- ab3bac6 refactor(TASK-069): partner pipeline dedupe
- b7365f8 test(TASK-069): harness rows for the partner copy gate

## Outcome
- Golden check clean (87 cases incl. partner--sj-fixture compiled/preview/warn/linkreport).
- Harness 546/546/0/0 (533 + 1 compilePartnerFragment doc anchor + 12 copy-gate rows).

## Verification
- Verifier APPROVED first try: 12 probe rows identical on old vs new code; 42-input pnHrefHost differential 0 diffs; cache-key collision probe diverged partner snapshots.
- Code review CLEAN. Test-writer made the copy-gate probe rows permanent.

## Findings
- Resolved: FIND-SPRINT-014-19
- Partially addressed, left open: FIND-SPRINT-014-14 (part 2 done), -18 (gate deduped; double render remains), -20 (host parse unified; inline suffix match remains), -24 (parts 2, 4 done), -26 (shared compile/cache/shell done; parts contract unchanged)
- Untouched by design: FIND-SPRINT-014-15, 16, 22, 23, 25
- Logged: FIND-SPRINT-019-11..15 (stale copy comment, CODE-PATTERNS comma, remaining partner duplication, golden.mjs --root pitfalls, PARTNER_MARKER_RE placement)
