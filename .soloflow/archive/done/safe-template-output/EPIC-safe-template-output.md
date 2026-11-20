---
epic: safe-template-output
created: 2026-11-10T12:00:00Z
status: complete
originating_ideas: [IDEA-018]
---

# Safe template output: valid hrefs, no broken Handlebars copied

## Objective

Marketers cannot copy broken Handlebars to SendGrid from Template mode. Link and CTA inputs produce only valid hrefs, and every Handlebars or MJML library message they see is plain English that says what to fix.

## Scope

- In scope: the Handlebars error humanizer and field attribution (TASK-040 fold-in), the MJML message humanizer, the Copy HTML block on Handlebars syntax errors (Template mode, non-Moosend), link-dialog and CTA URL-variable normalization and refusal, and the empty and invalid URL-variable CTA Copy blocks.
- Out of scope: Partner newsletter mode (its `{{`/`}}` source lint stays non-blocking), Moosend-destination templates, vendoring CDN libraries, autosave, template-config de-duplication, and newsletter block links (`nlHref`).

## Success Signal

In the running app, typing `{{eligibilityLink}}`, `{{{unsubscribe}}}`, `www.example.com` or an unclosed `{{#if}}` never produces copied HTML that SendGrid rejects or renders with an empty href. Each case is either normalized or refused with a plain-English message naming the field. No marketer-facing message contains "Parse error", "Lexical error", "Expecting", MJML tag names or compiled-HTML line numbers.
