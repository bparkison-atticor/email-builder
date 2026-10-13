---
epic: sm-footer-2c
created: 2026-10-13T12:00:00Z
status: complete
originating_ideas: [IDEA-013]
---

# Sweeney Merrigan "2c" in-card footer

## Objective

The Sweeney Merrigan promotional template's compiled email matches the "2c" reference footer. The rule, "Recognized by" badges, proof line, "See case results" link, red dash and legal block with Unsubscribe last all sit inside the white card, which closes with a 5px ink bar. Lerner & Rowe v2 output does not change by a single byte.

## Scope

- In scope:
  - the new `'letterheadSM'` layout value and its own builder `buildLetterheadSMMjml`
  - `isLetterheadLayout` covering both letterhead values
  - SM `letterhead.footer` config (legal copy, proof line, link, badges)
  - removal of SM's `unsubscribeHtml` / `disclosureHtml`
  - the badge row with explicit widths, alt-text styling and a 480px stack rule
  - Section 20b harness updates
  - CHANGELOG / ARCHITECTURE / README / CODE-PATTERNS updates
- Out of scope:
  - any change to `buildLetterheadMjml` or `lernerRoweV2`
  - form fields or a module toggle for the proof line or link
  - moving badge images to the SendGrid CDN (later config-only edit)
  - refreshing `EmailBuilder-Mac/index.html` (done at zip/release time)
  - a golden-string LR v2 harness row

## Success Signal

A Sweeney Merrigan email pasted into SendGrid and test-sent renders the 2c footer inside the card in Gmail (web and app) and Outlook desktop, with working `{{CaseType.FriendlyName}}`, `{{Client.Email}}` and unsubscribe merge tags and no horizontal scroll on a phone. The full Ctrl+Shift+T harness is green, and LR v2 View HTML is byte-identical to its pre-epic capture.
