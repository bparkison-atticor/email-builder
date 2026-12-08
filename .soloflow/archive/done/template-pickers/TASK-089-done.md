---
id: TASK-089
sprint: SPRINT-021
epic: template-pickers
status: done
summary: "tenant/lang/type keys on all 34 templates, tenants table with Spanish lines, pure js/template-groups.js grouping module and node tests"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-089 — Tenant metadata on every template, and a pure grouping module

## Commits
- 9421419 feat(TASK-089): tenant/lang/type on every template, tenants table, pure template-groups module
- 14363f0 test(TASK-089): template-groups and tenant metadata tests
- 8a6a773 docs(TASK-089): document tenant/lang/type keys, tenants table and template-groups module
- 4b15e0d test(TASK-089): spanishLine cross-check against ESP template phones

## Verification
- Verifier: APPROVED (all 9 ACs met). Offline tests 64/64, golden check clean, harness 601/601.
- Code review: CLEAN (2 minor findings queued: FIND-SPRINT-021-2, -3).
- Verifier finding FIND-SPRINT-021-1 (CODE-PATTERNS Test colocation list omits js/templates.js).

## Notes
- ndcWkReferral filed under WK (ND is a WK subsidiary).
- parrishDevaughnEs carries no phone field.
