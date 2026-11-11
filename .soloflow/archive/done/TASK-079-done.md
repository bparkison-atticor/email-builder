---
id: TASK-079
sprint: SPRINT-022
epic: null
status: done
summary: "Newsletter form: Load draft is a real button, focus survives Remove/Duplicate, select changes toggle fields in place without remounting editors, draft errors use display labels and end with an action"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web:    not_applicable
---

# TASK-079 — Done

## Baseline
- 40e4af1 (orchestrator): recaptured golden snapshots for the Sweet James transactional templates added in 5df697a, which shipped without a recapture because Edge failed to start. Golden check was clean and the harness gave 633/633 (T0) before the task.

## Commits
- c0cddfb fix(TASK-079): Load draft button, focus after Remove/Duplicate, in-place select changes, plain draft errors
- e2020f9 test(TASK-079): recapture form.html snapshots for Load draft button
- 3a7b88c docs(TASK-079): document Load draft button, focus and in-place select changes
- de1ca56 docs(TASK-079): add changelog entry
- 88cd5e6 test(TASK-079): offline unit tests for parseNewsletterDraft detail and humanizeDraftError

## Evidence
- `node scripts/golden/golden.mjs check`: "Golden check clean." The pre-recapture diff was 36 `*--default/form.html` files, each changing one line: the Load draft label became a button.
- `node scripts/golden/golden.mjs harness`: total 636, pass 636, fail 0, skip 0 (T0 + 3).
- `node --test scripts/golden/*.test.mjs`: 86/86, which includes the 6 new tests in `newsletter-draft.test.mjs`.
- Focus rows passed under headless Edge without the `contains()` fallback.

## Scope deviation (pre-approved)
- 4 Sweet James `--default/form.html` snapshots (sweetJames, sweetJamesEs, sweetJamesTransactional, sweetJamesTransactionalEs) were recaptured outside `files_owned`. 5df697a added these templates after the plan was written. Each one changes only the Load draft line.

## Verdicts
- Verifier: APPROVED. It logged FIND-SPRINT-022-9: the SPRINT-016 findings 9/17/31/32/35 are fixed but still marked open in the archive.
- Code reviewer: CLEAN. One minor finding, FIND-SPRINT-022-10: the comment above `parseNewsletterDraft` about `showWhen` is stale.
- Test writer: TESTS_WRITTEN, 6 offline node tests.
