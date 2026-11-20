---
id: TASK-078
sprint: SPRINT-022
epic: null
status: done
summary: "Partner pipeline fixes: comment-aware layout anchors (pnFindLayoutAnchors), whitespace-tolerant disclaimer matcher, footer-unsafe error, parts merge; inline-run disclaimer carry reverted to whole-cell carry at sprint close"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web:    not_applicable
---

# TASK-078 — Done (scope reduced at sprint close)

## Shipped

Commits 7fc71cd, 9477c36, 84b5f5c, e6acf15 and 0284785, plus 20d67b5 at sprint close.

- FIND-SPRINT-014-25: the header and footer splices read their anchors from one comment-aware helper, `pnFindLayoutAnchors`.
- FIND-SPRINT-014-11a: `disclaimerMatcher` tolerates `&nbsp;`, `&#160;`, `&#xa0;`, `<br>` and runs of whitespace between the two words.
- FIND-SPRINT-014-14: a footer removal that would cut an Outlook comment reports `footer-unsafe`.
- FIND-SPRINT-014-26: `buildPartnerNewsletter` fills missing `parts` keys from the memoized header and footer.

## Dropped: FIND-SPRINT-014-10

The verifier returned HUMAN_NEEDED. The inline-run carry rule (an inline element in a shared `td` carried alone) cut `<td><strong>Attorney Advertising.</strong> Prior results do not guarantee a similar outcome. SweetJames.com</td>` down to the `<strong>` lead-in with no error, dropping most of the legally required disclaimer. At sprint close (2026-11-20) the user chose to revert to whole-cell carry.

- 20d67b5 removes the inline-carry block from `pnCollectDisclaimerHits`.
- The harness row for the inline carry is replaced by "Partner footer: a disclaimer with a styled lead-in carries its whole sentence", which passes.
- CHANGELOG, ARCHITECTURE and CODE-PATTERNS were updated in the same commit.
- The dropped finding is re-queued as FIND-SPRINT-022-16 for `/sf:compound`.

## Verification (after the revert, 2026-11-20)

- `node --test scripts/golden/*.test.mjs`: 91 of 91 pass.
- `node scripts/golden/golden.mjs check`: "Golden check clean." (121 cases).
- `node scripts/golden/golden.mjs harness`: total 641, pass 641, fail 0, skip 0.
