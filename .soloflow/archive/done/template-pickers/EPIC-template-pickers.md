---
epic: template-pickers
created: 2026-11-09T00:00:00Z
status: complete
originating_ideas: [IDEA-017]
---

# Tenant and Template pickers

## Objective

Marketers pick a brand template in two steps, tenant first, then one of that tenant's templates grouped by type with language visible, instead of scrolling a flat 34-item select. The app reopens on the tenant they last used. Compiled email output stays byte-identical.

## Scope

- In scope: explicit tenant/lang/type keys and a tenants table in js/templates.js; the pure grouping module and its node tests; a reusable searchable listbox picker factory; wiring both pickers over a hidden #template select; one new localStorage key (emailBuilder.lastTenant); keyboard and ARIA behaviour; docs (CHANGELOG, ARCHITECTURE, README, CODE-PATTERNS); golden form snapshot refresh; harness rows.
- Out of scope: any change to compiled HTML, preview, validation or the Copy flow; template name strings; remembering the last template; partner newsletter mode behaviour; the EmailBuilder-Mac bundle.

## Success Signal

A marketer opens the app, picks a tenant from the branded list, and picks a template from that tenant's grouped and filterable list using only the keyboard if they want. On the next visit the same tenant is preselected. `node scripts/golden/golden.mjs check` shows no compiled, preview or warn snapshot changes, and the harness is green.
