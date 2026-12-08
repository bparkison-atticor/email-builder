---
epic: url-variable-library
created: 2026-11-13T00:00:00Z
status: complete
originating_ideas: [IDEA-020]
---

# URL variable library and settings shell

## Objective

Marketers pick SendGrid URL variables from a maintained, brand-filtered library instead of typing them. The library is managed in a minimal settings drawer that later settings can extend.

## Scope

- In scope:
  - The pure library data layer (shipped `eligibilityLink`, local overrides with hidden shipped entries, brand filter, name validation, JSON export/import format).
  - The reserved `emailBuilder.module.urlVariableLibrary` key.
  - The settings shell (footer link, drawer, section registry).
  - The URL variables settings section.
  - The three-type CTA destination (Phone, URL variable as a strict dropdown, Web address as free text).
  - Library suggestions in the link dialog's URL / variable mode.
  - Docs, offline tests, harness rows and golden recaptures for these.
- Out of scope:
  - Any other settings section (module toggles, brand defaults, snippets, preview prefs).
  - Syncing across browsers beyond manual JSON export/import.
  - Newsletter block links (`nlHref`), Moosend templates and Partner newsletter mode.
  - Mac bundle refreshes.

## Success Signal

In the running app:
- The CTA's URL variable type offers only the active brand's library entries and shows a flagged "not in the library for this brand" option for a stale choice.
- The Web address type still accepts `https://…` exactly as before.
- The link dialog suggests the same variables while still accepting typed addresses.
- A marketer adds, edits, hides, resets, exports and imports variables from Settings without a code change, and the choices survive a reload.
- All offline tests, golden snapshots and the Ctrl+Shift+T harness are green.
