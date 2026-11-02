---
epic: turndown-templates
created: 2026-10-28T00:00:00Z
status: complete
originating_ideas: [IDEA-014]
---

# Turn-Down Template Layout

## Objective

Marketers can produce a pasteable, mobile-stacking turn-down (case declined) email from a reusable `'turndown'` layout, starting with Lerner & Rowe. One template entry covers both the self-recipient and on-behalf variants, and the next brand is a config-only entry.

## Scope

- In scope:
  - `'turndown'` layout key and `isTurndownLayout`.
  - `buildTurndownMjml`, with the letterhead chrome duplicated from LR v2.
  - Summary panel with the lh-panel / lh-lbl / lh-first / lh-val hooks and the 5 mobile rules in the single 480px block.
  - `lernerRoweTurnDown` entry with brand tokens and A/B default copy.
  - Form wiring: hidden CTA, Headline, Callout, Steps, Newsletter and Promo segments; editable opening, scope (third rich editor) and closing; Sign-off "Take care,"; seeded preheader.
  - Session-only Recipient toggle with always-overwrite copy swap.
  - InjuredParty sample test data.
  - Harness coverage and same-commit docs.
- Out of scope:
  - Spanish turn-down.
  - `mj-title` / per-variant title.
  - A raw preheader span (mj-preview is used).
  - Committing the reference HTML or screenshots.
  - Refreshing the Mac bundle snapshot.
  - Refactoring shared letterhead chrome.
  - Changes to L&R v2 output.

## Success Signal

A marketer selects "Lerner & Rowe (LR) - ENG - Turn Down", optionally flips Recipient, edits copy and copies HTML. Pasted into SendGrid, it renders with the yellow-bar panel side by side at 640px and stacked at 320px, matching the reference screenshots, with merge tokens resolving to the recipient's case data. Adding a second brand's turn-down requires only a new template entry.
