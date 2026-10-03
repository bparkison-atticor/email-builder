---
epic: partner-newsletter
created: 2026-10-02T00:00:00Z
status: complete
originating_ideas: [IDEA-010]
---

# KP + Partner Newsletter Mode

## Objective

A marketer can load a partner firm's exported newsletter (Sweet James first) and copy a SendGrid-ready version that is clearly sent by Keller Postman. That version carries KP's header, footer, address and a working `{{{unsubscribe}}}`. It has no Mailchimp leftovers, and it credits KP traffic in the partner's analytics through UTM tags. The partner HTML is spliced at string level and never rebuilt, so Outlook conditional comments and VML survive byte-for-byte.

## Scope

- In scope:
  - Partner newsletter mode: paste/upload input, outer-wrapper unwrap, sandboxed preview, Copy/View HTML wiring.
  - KP header, compiled standalone at 660px, spliced in before `<center>`.
  - Mailchimp artifact removal (view-in-browser, forward-to-friend, tracking-pixel comment, list-manage links, mceFooterSection).
  - KP footer, with the SJ attorney-advertising disclaimer carried verbatim.
  - UTM rewriting on sweetjames.com links, including Outlook-only (mso) and VML copies and `&amp;` handling.
  - Link report that gates Copy HTML.
  - Non-blocking source lint.
  - Harness rows against `fixtures/SJ-Newsletter-100126.html`.
  - Same-commit docs in every task.
- Out of scope:
  - Generic partner config or a second partner. Sweet James is hardcoded by decision.
  - Converting partner HTML to MJML.
  - Swapping tel: numbers.
  - Manual per-link utm_content editing.
  - Persisting partner HTML or mode.
  - SendGrid API sync.
  - Moving the Sweet James logo to the SendGrid CDN (FIND-SPRINT-012-7).

## Success Signal

The October 2026 Sweet James export, uploaded unchanged, produces HTML that pastes into SendGrid's Code Editor and sends from KP's account with these properties:
- The KP header and footer render in Gmail and Outlook desktop.
- `{{{unsubscribe}}}` resolves.
- Every sweetjames.com link carries `utm_source=kellerpostman_newsletter` and `utm_medium=email` exactly once, keeps its other params, and has a `utm_campaign`.
- No campaign-archive, forward-to-friend or list-manage link and no MCE tracking comment remains.
- The marketer reviewed the link report and the source warnings before copying.

Intermediate commits (after TASK-047 to TASK-049) produce partner output that is not yet safe to send. Ship the epic as one sprint.
