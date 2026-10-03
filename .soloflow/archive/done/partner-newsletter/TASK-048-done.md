---
id: TASK-048
sprint: SPRINT-014
epic: partner-newsletter
status: done
summary: "KP header compiled standalone at 660px and spliced before the partner <center>; buildReferralHeaderTable extracted (opts label override, 11px/1px for partner); Mac snapshot refreshed from root"
executor_loops: 1
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-048 done

- Commits:
  - 3269e48 feat: KP header injection
  - 86e3331 fix: partner header label sizing on mobile
  - f424af3 fix: refresh Mac snapshot from root
  - e0c285a test: harden harness rows
- Verifier, round 1: HUMAN_NEEDED. The mobile label broke mid-word ("PARTNERSH / IP") below about 403px.
  - User decision: add an inline 11px/1px label override through `buildReferralHeaderTable(tpl, opts)`, and refresh the Mac snapshot now.
  - This counted as one NEEDS_CHANGES rework.
- Verifier, round 2: APPROVED.
  - Harness: 277/277.
  - Referral NDC and KP output is byte-identical to 99e335c.
  - The label stays whole at 360–1280px.
  - Mac hash parity holds, which resolves FIND-SPRINT-014-1 and removes the TASK-047 actions entry from the queue.
- Code review: CLEAN. Minor items logged as FIND-SPRINT-014-8: comment placement, a stale shape comment, and a tautological harness row. The test-writer fixed the harness row.
- Tests: TESTS_WRITTEN (e0c285a). Three rows were hardened:
  - The referral default label is pinned at 13px/2px.
  - Two "after the preheader" checks now require the index to be at least 0 (addresses FIND-SPRINT-014-6).
- Still open:
  - FIND-SPRINT-014-7: the label still splits at 320px.
  - A testing-bucket entry: a real Outlook and iPhone SendGrid test.
  - Marketer sign-off on `SWEET_JAMES_PARTNER.headerSentence`.

## Facts for TASK-049..051
- `buildPartnerNewsletter(source, parts)` takes `parts = { headerHtml, headerError }`. Pass a stub header to isolate later transforms.
- Pipeline order: unwrap, then the `<body>` check, then the header splice. Later transforms run after the splice and must tolerate the `kp-partner-header` fragment, which appears twice: an mso copy and the element itself.
- `result.sourceHtml` is the unwrapped string from before the splice.
- index.html and the docs use CRLF line endings.
- Root and Mac index.html are now in sync. Keep them byte-identical by copying root over Mac after each change.
