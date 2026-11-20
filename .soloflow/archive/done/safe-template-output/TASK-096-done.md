---
id: TASK-096
sprint: SPRINT-023
epic: safe-template-output
status: done
summary: "Link targets validated through normalizeLinkTarget (dialog refuses with inline error, CTA URL variable empty/invalid blocks Copy, braced tokens kept as typed, web addresses refused with or without braces); buildLinkHref returns null on refusal"
executor_loops: 0
code_review_rounds: 1
visual_mobile: not_applicable
visual_web:    not_applicable
---

# TASK-096: Done

## Commits
- Initial work: 0bb4e70, 72eb6f7, 313d168, 5d65b97, aded790
- Code-review round 1: 91e82c3
- Test-writer: 56913d7

## Changes
- **`js/helpers.js`**
  - Adds `LINK_WEB_SUFFIXES`, the private helpers `LINK_PATH` and `looksLikeWebAddress`, and the exported `normalizeLinkTarget`.
  - `buildLinkHref` returns `null` when it refuses a URL-type value. Phone handling is unchanged.
- **`js/editor.js`**
  - **Link dialog:** a refused value keeps the dialog open, marks the field `.invalid`, and shows an `.error` hint. Typing restores the normal hint.
  - **Braced tokens:** a braced token is kept as typed, and `{{{x}}}` still has its triple braces when the dialog is reopened.
  - **CTA:** an empty or invalid URL variable blocks Copy and marks the field. `buildCtaHref` falls back to `#`.
- **`scripts/golden/link-href.test.mjs`**: a 47-input differential against a verbatim copy of the old function. 34 URL outputs change; phone output is identical.
- **Harness**: 8 rows in "Link targets: dialog and CTA URL variable".
- **Docs**: README, CHANGELOG, ARCHITECTURE, CODE-PATTERNS.

## Verification
- **Verifier: APPROVED_WITH_DEFERRED.**
  - A wider differential over 276 real values (snapshots, templates, test data, fixtures) found no `https` value changed. No shipped template goes from working to refused, and all 91 changes fall into documented categories.
  - Both callers of `buildLinkHref` handle `null`.
  - No localStorage impact.
  - A manual walkthrough was deferred to the testing queue.
- **Code review: IMPROVEMENTS_NEEDED.**
  - Braced web addresses such as `{{www.example.com}}` were accepted and rendered as `href=""` with no warning. Before this task they failed to parse, so TASK-095's gate blocked Copy; this was a regression.
  - Fixed in 91e82c3 and re-verified (APPROVED_WITH_DEFERRED, no new deferrals). The 276-value differential is identical. FIND-SPRINT-023-11 is resolved.
- **Accepted trade-off (per the plan):**
  - Variable paths whose last segment is a lowercase `com`, `org`, `net`, `gov`, `edu` or `us` are refused.
  - `example.co` and `example.io` are still accepted.
- **Test-writer:** added a dialog row for a braced web address.
- **Final results:** `node --test` 141/141, golden check clean, harness 671/671.

## Open findings (queued for compound)
- FIND-SPRINT-023-12: an empty `tel:`/`mailto:`/`sms:` is accepted. The old output was no better.
- FIND-SPRINT-023-13: the plan's sweep pattern matches its own hint text.
- FIND-SPRINT-023-14: the CTA fixture leaks the `copyBtn` error class, and there is no positive gate row.
