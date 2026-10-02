---
id: TASK-044
sprint: SPRINT-012
epic: referral-templates
status: done
summary: "Referral builder renders the callout and steps sections only when their config is present and the content flag is on (undefined = on); header placeholder labels move to config; NDC output byte-identical"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-044 — Referral builder: optional callout and steps sections (pure layer)

## What shipped (88db4fa)
- `referralModuleAvailability(r)` and `referralSectionsShown(r, showCallout, showSteps)`, both pure.
- `referralAssetUrls(r, showSteps = true)` counts step icons only when the steps section renders.
- `buildReferralMjml` moves the callout and steps `<mj-section>` blocks verbatim into conditional consts. `bodyBelowHtml` is ignored when neither section renders.
- `logoPlaceholder` / `partnerLogoPlaceholder` config keys, with `Logo` / `Partner logo` fallbacks.
- 8 new Section 18 harness rows. README, ARCHITECTURE and CHANGELOG updated in the same commit. Mac snapshot refreshed.

## Verification
- Headless Chrome via CDP, because the Playwright MCP is not registered. Ctrl+Shift+T over HTTP: 220/220 PASS, 19 sections, Section 16 ran, 0 console errors. The verifier re-ran it independently.
- NDC View HTML before (base 0bde92f) vs after: byte-identical (23,907 bytes). The orchestrator and the verifier each confirmed this.
- Verifier: APPROVED. Code review: CLEAN (2 minor, not filed). Test-writer: NO_TESTS_NEEDED.

## Notes
- Known gap, closed by TASK-045: `seedReferralDefaults(tpl.referral.defaults)` still throws for a config with no `defaults`.
