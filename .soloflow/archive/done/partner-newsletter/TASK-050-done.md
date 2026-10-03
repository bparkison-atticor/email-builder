---
id: TASK-050
sprint: SPRINT-014
epic: partner-newsletter
status: done
summary: "Partner UTM rewriting on sweetjames.com hrefs (slice-only, separator-preserving, email/Outlook/VML copies in sync, utm_content from nearest heading) and a link report modal that gates Copy in partner mode"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-050 done

- **Commits:** 2931f0b (feat) and b789417 (test).
- **Verifier: APPROVED_WITH_DEFERRED.**
  - Harness: 335/335.
  - 18 sweetjames hrefs were rewritten. Only href values changed: with the hrefs blanked, before and after are identical.
  - Rewriting is idempotent.
  - The email, Outlook and VML copies of each link match.
  - Template-mode copy, referral output and the Mac snapshot are unchanged.
  - Deferred to the TASK-048 testing entry, items (g) and (h):
    - Check that the UTM tags survive SendGrid click tracking.
    - Check partner analytics attribution.
    - Decide whether one send can carry two campaign values: `Sep26` on links the partner already tagged, and the provisional `kellerpostman_newsletter` fallback on the rest.
- **Code review: CLEAN.** Cleanup items logged as FIND-SPRINT-014-18, -19 and -20.
- **Tests: TESTS_WRITTEN** (b789417). Two new rows cover host edge cases and idempotency. Harness: 337/337.
- **Open findings:**
  - FIND-15: a whitespace-padded href breaks.
  - FIND-16: an `&#38;` separator is not handled.
  - FIND-17: an image link above its heading gets the wrong `utm_content`.

## Facts for TASK-051
- **Link report:** 39 rows, summarized as "39 links · 18 rewritten · 15 skipped · 6 removed".
- **Statuses:** `rewritten`, `unchanged (already tagged)`, `skipped: …`, `skipped: inside comment`, `removed: Mailchimp`.
- **`classifyPartnerHref(value)`** returns `'rewrite'` or `'skipped: <reason>'`.
- **Other signatures:**
  - `rewritePartnerUtm(href, label)` returns a string.
  - `rewritePartnerLinks(html)` returns `{ html, links }`.
  - `buildLinkReportHtml(links)` returns `{ html, summary }`.
- **Double slash:** fixture links like `…/sweet-james-scholarship-2026//?…` keep the `//` so it can be linted.
- **Harness constants:** `UT_*` stay in scope for later sections.
- **Pipeline:** unwrap → body check → header splice → removeMailchimpArtifacts → swapPartnerFooter → rewritePartnerLinks → leftover guards and merge-tag notice. The guards and notice run on the rewritten HTML.
