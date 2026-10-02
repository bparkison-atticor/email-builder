---
id: TASK-043
sprint: SPRINT-011
epic: null
status: done
summary: "Body-copy URL links default to #0000ee instead of tpl.ctaBackgroundColor; linkColor override, signature, and Mac snapshot parity preserved"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-043 — Done

**Commit:** 905095c feat(TASK-043): body-copy links default to #0000ee instead of brand accent

## Changes
- `index.html`: `const urlLinkColor = linkColor || '#0000ee';` (was `tpl.ctaBackgroundColor`). Stale comments corrected and a "tpl is retained but unread" note added. Parity literal updated, a default-blue lock fixture added, and both URL-link override fixtures now assert `!includes('#0000ee')`.
- `EmailBuilder-Mac/index.html`: byte-identical refresh.
- `README.md`, `CODE-PATTERNS.md`: link-color wording corrected; the `const urlLinkColor` anchor was added.
- `CHANGELOG.md`: 2026-10-02 entry.

## Verification
- Shadow-verifier: APPROVED. Harness ran in headless Chrome over HTTP: 211/211 PASS, 0 SKIP.
- Manual render-path checks:
  - PDV body links render `#0000ee`, and `#ED1C24` appears only on the CTA button.
  - NDC WK Referral body links render `#0000ee`.
  - The PDV microcopy link and the referral callout phone stay muted.
- Code review: CLEAN, 0 findings.
- Test-writer: NO_TESTS_NEEDED, because the executor's fixtures cover all five test_strategy targets.

## Deviations
- The wording "brand-colored" / "brand color" replaced the plan's "brand-accent" in the new comment and fixture description, so that the `brand[- ]accent` 0-match grep is satisfied.
