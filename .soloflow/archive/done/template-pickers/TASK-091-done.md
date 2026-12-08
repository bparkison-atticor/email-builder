---
id: TASK-091
sprint: SPRINT-021
epic: template-pickers
status: done
summary: "Tenant and Template pickers replace the visible Template select; hidden #template kept; emailBuilder.lastTenant restore/write; docs and --default form snapshots updated"
executor_loops: 0
code_review_rounds: 1
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-091 — Wire the Tenant and Template pickers

## Commits
- 373e457 feat(TASK-091): Tenant and Template pickers replace the Template select
- 52278e5 test(TASK-091): recapture --default form snapshots for pickers (68 files = 34 x form.html/form-values.json; no compiled/preview/warn/linkreport moved)
- 8af6320 docs(TASK-091): document Tenant and Template pickers and emailBuilder.lastTenant
- 952295e docs(TASK-091): correct Data Model bullets for pickers and lastTenant (code-review round 1, FIND-SPRINT-021-9)

## Verification
- Verifier: APPROVED_WITH_DEFERRED. All 12 ACs met; DevTools-style ACs 3-9 driven for real in headless Edge (no/unknown/throwing stored tenant, restore for all 10 tenants, tenant and template picks, programmatic re-sync without storage write, partner mode, keyboard). Deferred: visual look of AC8 (monogram, two-line trigger, pills, tint, check) -> human-review-queue testing entry.
- Executor deviation accepted: restoreStoredTenant() calls refreshPickers() on the no-tenant path so the template trigger starts disabled.
- Harness 601 -> 607: six new doc grep anchors picked up by the anchor-drift guard.
- Code review: IMPROVEMENTS_NEEDED (ARCHITECTURE Data Model appended, not corrected) -> fixed in 952295e. FIND-SPRINT-021-11 (inline duplication of tenantOfTemplate/resolveStoredTenant) queued.
- Tests: offline 72/72, golden clean, harness 607/607. Test-writer: NO_TESTS_NEEDED (TASK-092 owns harness rows).
