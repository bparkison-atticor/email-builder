---
id: TASK-051
sprint: SPRINT-014
epic: partner-newsletter
status: done
summary: "Non-blocking source lint for partner newsletters (dev-hosted images, generic TikTok link, campaign month vs issue month from file name, double-slash URLs, Handlebars braces) shown in #warn and atop the link report"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-051 done

- **Commit:** 4649d66 (feat)
- **Verifier:** APPROVED_WITH_DEFERRED
  - The harness passes 351/351.
  - Lint never blocks and doesn't change the output. Partner, template and referral output are byte-identical to TASK-050.
  - All four fixture flags from the idea fire.
  - The issue month is taken from the file name. When there is none, the current month is used. Editing the source manually clears it.
- **Declared deviations, accepted:**
  - `inOutput` compares URLs with the query string stripped.
  - The campaign-month regex is tighter than the plan's.
- **Deferred:** item (i) was added to the TASK-048 testing entry. It covers whether the dev-bucket SJ logo loads in real clients.
- **Code review:** CLEAN. FIND-SPRINT-014-24 is a minor nit.
- **Tests:** NO_TESTS_NEEDED. The 14 lint rows cover every target in test_strategy.
- **Open findings:**
  - FIND-21 (medium, needs a product decision): the dev-bucket SJ logo ships in every KP send.
  - FIND-22: wording.
  - FIND-23: heuristic gaps.
  - FIND-24: parsing and duplication nits.
