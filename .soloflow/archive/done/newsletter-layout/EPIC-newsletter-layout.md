---
epic: newsletter-layout
created: 2026-10-12T00:00:00Z
status: complete
originating_ideas: [IDEA-012]
---

# Lerner & Rowe monthly newsletter layout (block-based, Moosend)

## Objective

Marketers can build Lerner & Rowe's monthly newsletter in Email Builder and paste it into Moosend. The issue is a fixed Direction C card-system wrapper plus a different, reorderable set of content blocks each month. Work in progress can be saved and restored as a JSON draft file. The existing SendGrid templates are unchanged.

## Scope

- In scope:
  - a generic `layout: 'newsletter'` template kind (first entry `lernerRoweNewsletter`);
  - the fixed wrapper: utility row with `*|ARCHIVE|*`, masthead, issue label, state nav, legal footer with `*|UNSUB|*`;
  - per-template `destination` (sendgrid | moosend) hints, with test data hidden for Moosend;
  - the block engine (add, move, duplicate, remove) and the Quill factory;
  - block types: section header, intro letter, article (four layouts), stat strip, promo band, CTA band, social row, trust band;
  - placeholders and non-blocking warnings;
  - harness contract tests;
  - draft save/load JSON;
  - docs and Mac snapshot refresh in every task.
- Out of scope:
  - SendGrid tokens in newsletter output;
  - image upload;
  - any backend or Moosend API sync;
  - changes to the existing LR promo templates;
  - collapse, undo or drag on block cards;
  - autosave or localStorage for content.

## Success Signal

A marketer builds a full monthly issue in the app (intro letter, section headers, mixed articles, stat strip, promo, CTA, social and trust bands), saves the draft, and reloads it the next month to edit. Copy HTML pasted into Moosend sends with working View in browser and Unsubscribe links, renders the card layout in Gmail, Apple Mail and Outlook desktop (stat strip on one row on phones), and the full Ctrl+Shift+T harness stays green.
