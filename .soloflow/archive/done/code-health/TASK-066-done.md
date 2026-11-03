---
id: TASK-066
sprint: SPRINT-019
epic: code-health
status: done
summary: "Golden snapshot CLI (scripts/golden/golden.mjs capture/check/harness) with 87-case form-derived matrix and headless Ctrl+Shift+T harness runner; no npm deps"
executor_loops: 0
code_review_rounds: 1
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-066 — Golden snapshots and headless harness

## Commits
- 04f4105 test(TASK-066): golden snapshot check and headless harness runner
- 098dda8 docs(TASK-066): document golden snapshots and headless harness
- 1e215ae fix(TASK-066): fail harness/capture on unsettled app instead of reporting green
- 2bcc077 test: normalize.mjs copyrightYear unit tests (node:test)

## Outcome
- `node scripts/golden/golden.mjs capture|check` — 87 cases (32 --default, 32 --full, 13 --onbehalf, 3 ndcWkReferral variants, 6 kellerPostman specials, partner--sj-fixture); byte-stable across runs; three mutation probes (compiled, form DOM, partner) each detected.
- `node scripts/golden/golden.mjs harness` — 528/528/0/0; exits 1 when the panel never settles, 2 when the app never becomes ready.
- `node --test scripts/golden/normalize.test.mjs` — 5/5.
- index.html, fixtures, EmailBuilder-Mac untouched.

## Verification
- Verifier APPROVED (initial), re-verify APPROVED after review fix (both new failure paths induced in scratch copies via --root).
- Code review round 1: IMPROVEMENTS_NEEDED (silent timeouts → false green) → fixed in 1e215ae.

## Findings logged
- FIND-SPRINT-019-1 (low) post-close killTree on exited PID
- FIND-SPRINT-019-2 (low) harness labels include badge text
- FIND-SPRINT-019-3 (low) failed capture leaves snapshot dir half-emptied, no restore hint
- FIND-SPRINT-019-4 (resolved, numeric half) parseArgs validation
- FIND-SPRINT-019-5 (low) `--root` with no value throws uncaught TypeError

## Deviations
- CTA type selector is `data-cta-type="variable"` (plan said `url`).
- Infra check flagged Playwright missing; not needed (headless Edge used).
