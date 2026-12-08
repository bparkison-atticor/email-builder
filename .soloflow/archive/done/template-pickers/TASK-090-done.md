---
id: TASK-090
sprint: SPRINT-021
epic: template-pickers
status: done
summary: "Reusable searchable listbox picker factory (js/listbox-picker.js) with .lb-* styles, pure-helper and fake-DOM lifecycle tests; closes on window blur"
executor_loops: 1
code_review_rounds: 1
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-090 — Reusable searchable listbox picker (factory + styles)

## Commits
- 31534de feat(TASK-090): reusable searchable listbox picker factory and styles
- fdeb1db test(TASK-090): listbox picker pure-helper tests
- b56091c fix(TASK-090): close listbox picker on window blur; correct [hidden] CSS comment (code-review round 1, FIND-SPRINT-021-6)
- 2670d75 fix(TASK-090): correct [hidden] pair comment (verifier retry 1, FIND-SPRINT-021-4)
- 183490a test(TASK-090): fake-DOM lifecycle tests (Escape, listener cleanup on every close path, blur, rows only while open)

## Verification
- Verifier: APPROVED initially (all 6 ACs; fake-DOM contract run). Re-verify after the blur fix: blur path fully verified, comment still wrong -> NEEDS_CHANGES -> fixed in 2670d75 (orchestrator-checked: diff matches the verifier's prescribed text, golden check exit 0).
- Code review: CLEAN with FIND-SPRINT-021-6 (iframe/alt-tab dismissal) fixed in-task; FIND-SPRINT-021-7 (filter row not keyboard-reachable, per plan) and -8 (hard-coded "Language" label, double applyActive) queued.
- Offline tests 72/72; golden check clean; harness 601/601.

## Notes
- Not wired into the page until TASK-091.
- Reviewer suggests one manual screen-reader pass after TASK-091 (aria-activedescendant on a plain textbox, not role=combobox — a deliberate plan choice).
