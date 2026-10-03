---
id: TASK-047
sprint: SPRINT-014
epic: partner-newsletter
status: done
summary: "Partner newsletter mode: session-only mode switch, paste/upload ingest, byte-exact outer-wrapper unwrap, sandboxed preview, Copy/View HTML wiring, harness Sections 21-22"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-047 done

- Commit: 683df79 feat(TASK-047): partner newsletter mode — ingest, unwrap, sandboxed preview
- Verifier: APPROVED_WITH_DEFERRED. Harness 264/264 PASS in headless Chrome over HTTP. AC1–AC9 met with runtime evidence. AC10 (Mac snapshot parity) deferred: the snapshot had diverged before this task, and plan step 15 says not to overwrite it. Queued as a low-severity action.
- Code review: CLEAN. Minor findings FIND-SPRINT-014-3 (upload error status is easily overwritten) and FIND-SPRINT-014-4 (Handlebars runs over partner HTML in the parent origin; docs only).
- Tests: NO_TESTS_NEEDED. Sections 21 and 22 cover every test_strategy target.
- Findings: FIND-SPRINT-014-1 (Mac snapshot divergence) and FIND-SPRINT-014-2 (3 template rows fail when the harness is opened in Partner mode).

## Fixture survey (for TASK-048..051)
- **Wrapper.**
  - The outer `<!doctype html><html>` has `<title>Untitled Document</title>`.
  - The inner `<!DOCTYPE html><html xmlns:v=...>` starts on the same line as the outer `<body>` (line 8).
  - There are two `</html>`: line 387 (inner) and line 390 (outer).
  - The unwrapped document is 107,538 chars.
- **Preheader and center.** The inner `<body>` (line 139) is followed by `<!---->`, then an `mcnPreviewText` span wrapped in `[if !gte mso 9]`, then `<!---->`, then a display:none filler div. After that comes `<center>` on line 144. The file has 7 `<center` matches.
- **Footer.** `mceFooterSection` is on a `<table ... data-block-id="23" id="section_4d30b8fb1358ae471a25cb6b28e29259" class="mceFooterSection">` (line 378). It also appears in CSS on line 90.
- **Disclaimer.**
  - It is inside the footer (line 382), in `<span style="font-size: 8px">` within `<p class="last-child">`.
  - It begins "Attorney Advertising. SweetJames.com 1-800-900-0000. No guarantee, warranty, or prediction of any outcome. …"
  - The address (4220 Von Karman Ave, Newport Beach, CA 92660, USA) and a Mailchimp list-manage profile link are also in the footer region.
- **Headings.** 5 `<h1 ` and 6 `<h2 `, with inline styles, and no h3 or h4. The first h1 wraps the top logo link.
- **Outlook code.**
  - 33 `<!--[if mso` blocks and 12 `v:roundrect`.
  - Also present: `[if (gte mso 9)|(IE)]` and `[if !gte mso 9]`.
  - Links carry raw `&` in query strings, for example `?utm_source=newsletter&utm_medium=email&utm_campaign=Sep26&cpc=y`.
