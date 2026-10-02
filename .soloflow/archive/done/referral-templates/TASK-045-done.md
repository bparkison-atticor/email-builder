---
id: TASK-045
sprint: SPRINT-012
epic: referral-templates
status: done
summary: "Split #referralSeg into Callout and Steps segments with persisted createModuleToggle display toggles; single-body-field mode with hidden-copy warning; per-section copy validation; NDC output unchanged with both on"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-045 — Callout and Steps display toggles in the referral form

## What shipped (c9a2289)
- `#calloutSeg` / `#stepsSeg`, each with a `.seg-body` (`#calloutSegBody` / `#stepsSegBody`), replace `#referralSeg`. `#bodyBelowSeg` id added.
- `createModuleToggle('callout', …)` and `createModuleToggle('steps', …)`, persisted under `emailBuilder.module.callout` / `.steps` (default on, global). The `calloutEnabled` / `stepsEnabled` mirrors feed `readReferralContent`.
- Pure `templateFormLayout(tpl, calloutOn, stepsOn)` plus `syncTemplateFormLayout()`. `applyTemplateLayout` / `seedReferralDefaults` tolerate a missing `defaults` / `steps`.
- When neither section renders, the second body editor is hidden and the first is relabelled "above sign-off". Hidden second-body copy raises a `#warn` notice and is left out of the output.
- `runCopyAction` requires callout and steps fields only when their section renders. `referralAssetUrls(tpl.referral, stepsEnabled)`.
- `PROD_NEEDLE_FLOORS` goes from 4 to 6. New harness section with 8 rows. README, ARCHITECTURE, CODE-PATTERNS and CHANGELOG updated. Mac snapshot refreshed.

## Verification
- Headless Chrome harness: 229/229 PASS. The verifier re-ran it independently.
- NDC View HTML with both toggles on is byte-identical to the pre-task output. The verifier built an independent baseline from 5d5f110.
- Manual ACs driven live over CDP, with the observed values recorded by the verifier: labels and collapse for all four combos, reload persistence, the HiddenProbe warning / exclusion / restore, and copy-validation gating.
- Verifier: APPROVED. Code review: CLEAN (3 minor). Test-writer: NO_TESTS_NEEDED.

## Findings
FIND-SPRINT-012-1..5 (all low/minor, queued for compound). FIND-SPRINT-012-5 says the hidden-copy warning text is wrong for body-only configs; it was handed to TASK-046.
