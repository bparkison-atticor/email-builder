---
id: TASK-092
sprint: SPRINT-021
epic: template-pickers
status: done
summary: "12 Ctrl+Shift+T harness rows for the Tenant and Template pickers with full state restore; PRODUCTION_SOURCE_FLOOR raised to 16"
executor_loops: 1
code_review_rounds: 1
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-092 — Harness rows for the Tenant and Template pickers

## Commits
- 6eca780 test(TASK-092): harness rows for Tenant and Template pickers; raise PRODUCTION_SOURCE_FLOOR to 16 (Resolves FIND-SPRINT-021-10)
- e991cbc test(TASK-092): set LR baseline before tenant-switch row (verifier retry 1: row failed from a live WK session)
- 66339c2 test(TASK-092): restore sign-off and fix template-pick baseline (code-review round 1)

## Verification
- Verifier: initial NEEDS_CHANGES (tenant-switch row start-state dependent) -> fixed. 7-way mutation check: each mutation fails exactly its intended row. harnessPreloaded false (computed in runner.js, not printed by golden.mjs).
- Code review: IMPROVEMENTS_NEEDED (withPickerRestore leaked "Sincerely," into #signoff; row 3 vacuous from a live LR session) -> fixed and re-verified APPROVED with before/after controls from wettermarkKeith, lernerRowe, lernerRoweV2 and ndcWkReferral starts.
- Harness 619/619; node --test 72/72; golden check clean.
- Test-writer step: not spawned (orchestrator judgment) — the task's deliverable is the harness rows themselves, mutation-verified twice.

## Open findings left for compound
- FIND-SPRINT-021-12 (older sections flip the selected tenant from null to KLG), -13 (IDEA-016 row fails from ndcWkReferral), -14 (golden.mjs doesn't print harnessPreloaded), -15 (template restore re-runs seeders; only sign-off now restored).
- Infra note: Playwright MCP was reported missing for AC2; the project's own Edge-driven harness ran the rows, so nothing was skipped.
