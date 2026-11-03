---
epic: es-module-split
created: 2026-11-02T12:00:00Z
status: complete
originating_ideas: [IDEA-015]
---

# ES Module Split

## Objective

Turn the about 12,900-line single-file app into `index.html` markup plus `css/styles.css` and native ES modules under `js/` (templates, helpers, compile core, one module per layout, partner pipeline, preview transforms, shared state, editor, and a lazily loaded dev harness), with no bundler and no behavior change.

## Scope

- In scope: CSS and brand-config extraction; pure-module split; `js/state.js` and `js/editor.js`; the lazy `js/dev/harness.js` and the anchor-drift guard redesign (static-import closure = production); launchers and the Mac bundle as a folder copy; docs updated in the same commit as each structural change.
- Out of scope: a build step, npm dependencies or bundlers; further splitting of `js/editor.js`; rewording marketer-facing strings that mention `index.html` (logged as a finding); any output or UI change.

## Success Signal

`index.html` contains no inline application script, marketers' page loads never fetch `js/dev/harness.js`, the Section 16 guard is green against the static-import closure, the golden check and harness are green at the repo root, the harness runs green from `EmailBuilder-Mac/` (apart from the two by-design skips), and no doc describes a single-file app.
