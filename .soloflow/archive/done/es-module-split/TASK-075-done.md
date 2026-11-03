---
id: TASK-075
sprint: SPRINT-019
epic: es-module-split
status: done
summary: "Mac bundle is a folder copy of the multi-file app; launchers unchanged; docs no longer describe a single-file app; ES module split ADR; runner counts Result-cell SKIPPED rows so the bundle harness settles (user-approved scope expansion)"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-075 — Mac bundle folder copy, launchers, docs, ADR

## Commits
- 57a9ea0 chore(TASK-075): Mac bundle folder layout, launchers and docs for the module split
- db041f4 fix(TASK-075): runner counts result-text SKIPPED rows so the bundle harness settles

## Outcome
- Root: golden check clean (87); harness 549/549/0/0; node tests 12/12.
- Bundle: `harness --root EmailBuilder-Mac` 430/428/0/2 (skips: doc read, Sweet James fixture — by design).
- Email Builder.command keeps LF; Email Builder.bat one REM line only.

## Scope note
- First pass returned BLOCKED on the bundle-harness AC (runner only recognised badge-SKIPPED rows; harness puts SKIPPED in the Result cell). User approved adding scripts/golden/runner.js to scope; fixed in db041f4. Old runner confirmed to hang on the bundle.

## Verification
- Verifier APPROVED (mutation probes: real FAIL still fails; "SKIPPED" in label not a skip; exit 1/2 hardening intact). Code review CLEAN. Test-writer not spawned: plan test_strategy needed=false; runner is browser-only and mutation-probed.

## Findings
- Resolved: FIND-SPRINT-019-14, -27, -33, -37, -41, -42
- Partially addressed, left open: -20 (README fixed; file:// still silent), -35/-40 (CHANGELOG fixed; unused imports remain)
- Logged: -43 (skip rows show FAIL badge; dead badge branch), -44 (ARCHITECTURE Build & Run lacks http:// note), -45 (medium, pre-existing: launchers bind all interfaces; README says localhost-only)
