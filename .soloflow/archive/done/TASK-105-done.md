---
id: TASK-105
status: done
summary: "Header logo cells in letterhead/turndown/referral (and partner newsletter) headers set line-height:100%; mso-line-height-rule:at-least so classic Outlook no longer crops the logo to the mj-table's default 22px line"
executor_loops: 1
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
investigation_confidence: medium
---

# TASK-105 — done

- Fix commit: 4baf6a2 (js/layouts/letterhead.js, js/layouts/referral.js, scripts/golden/outlook-logo-line-height.test.mjs, 126 snapshot files).
- Verifier: APPROVED_WITH_DEFERRED. Regression test mutation-tested (removing any token fails 3–27 cases). Test-writer step skipped: the executor's regression test already covers every call site.
- CHANGELOG.md entry left uncommitted in the working tree (file carried the user's pre-existing edits).
- Deferred (human-review-queue): real classic-Outlook send for SM transactional, one turndown, kpSweetJamesReferral; `golden.mjs check` once the user's uncommitted templates.js work is captured.
- Findings: FIND-SPRINT-024-4 (commit trailer model name), FIND-SPRINT-024-5 (no documented way to run golden check against HEAD with a dirty templates.js).
