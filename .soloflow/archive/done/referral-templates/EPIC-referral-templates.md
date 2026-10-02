---
epic: referral-templates
created: 2026-10-02T00:00:00Z
status: complete
originating_ideas: [IDEA-009]
---

# Referral templates

## Objective

Turn the referral layout from a single hard-wired NDC x Wettermark Keith letter into a reusable co-branded layout. Its callout and steps are optional modules with display toggles, so new partner referrals, starting with the body-only Keller Postman x Sweet James template, ship as config entries rather than new builder code.

## Scope

- In scope: optional callout/steps in `buildReferralMjml` (availability from config plus display toggles via `createModuleToggle`); splitting the referral form segment; single-body-field behavior; config-driven placeholder labels; the `kpSweetJamesReferral` template; harness coverage, docs and Mac snapshot for each step.
- Out of scope: changes to the standard (banner/CTA) layout; new layouts or builders; SendGrid sync; hosting the logo assets (a human step); per-template persisted toggle state.

## Success Signal

A marketer picks Keller Postman (KP) - ENG - Referral, sees only a Body field, and copies HTML that compiles with zero MJML warnings, has no CTA, callout, steps or `{{CaseType.*}}`, and shows the KP / Sweet James header and KP footer. NDC WK - ENG - Referral, with both toggles on, still produces byte-identical HTML to before the epic.
