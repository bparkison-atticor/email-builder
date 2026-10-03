---
id: TASK-049
sprint: SPRINT-014
epic: partner-newsletter
status: done
summary: "Mailchimp artifact removal (view-in-browser, forward-to-friend, list-manage, tracking pixel, mceFooterSection) via comment-aware pure HTML scanners, KP footer swap carrying every footer SJ disclaimer match verbatim, leftover guards"
executor_loops: 2
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-049 done

- **Commits:**
  - a253274 feat
  - 50154d3 fix round 1
  - 142317b fix round 2
  - 4e079ec test
- **Verifier, round 1: NEEDS_CHANGES.** A body mention of "attorney advertising" displaced the footer disclaimer, so the full SJ disclaimer was silently dropped.
- **Verifier, round 2: NEEDS_CHANGES.** A second, shorter footer mention placed before the full disclaimer caused the same silent drop.
- **Verifier, round 3: APPROVED.**
  - Harness: 305/305.
  - Outlook comments and VML are preserved byte for byte outside the 5 removed ranges.
  - NDC and KP referral output is identical to before.
  - The Mac snapshot matches.
- **Code review: CLEAN.** Minor findings FIND-SPRINT-014-12/13/14 are logged.
- **Tests: TESTS_WRITTEN** (4e079ec). The new row checks that a disclaimer phrase inside a comment or an alt attribute is ignored. Harness now 306/306.
- **Open findings:**
  - FIND-9: missing Mailchimp hosts.
  - FIND-10: the whole td is carried when the disclaimer is a bare span.
  - FIND-11: narrow cases where the disclaimer is still dropped silently.
  - FIND-12/13/14: scanner edge cases.
- **Testing bucket:** the TASK-048 entry now also covers the footer and removal rendering in Outlook and on iPhone.

## Facts for TASK-050/051
- **`result.links`** holds records of removed links: `{ before, after: '', status: 'removed: Mailchimp', where }`. The fixture produces 6 of them.
- **`findPartnerHrefs(html, comments?)`** returns `{ attrStart, valueStart, valueEnd, value, tag, where }`. `where` is one of `email`, `outlook-only`, `outlook-vml`, `comment`.
- **`parts`** is `{ headerHtml, headerError, footerHtml, footerError }`. If the footer keys are absent, the real memoized footer is used. The stub footer token is `EB_SJ_DISCLAIMER_SLOT`.
- **Pipeline order:** unwrap, then body check, then header splice, then `removeMailchimpArtifacts`, then `swapPartnerFooter`, then the leftover guards.
- **Fixture output** is 97219 chars from the pure pipeline and 105735 chars in View HTML.
- **Mac snapshot:** keep it in parity by copying root over it.
