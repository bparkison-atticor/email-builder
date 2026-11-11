---
id: TASK-095
idea: IDEA-018
status: approved
created: 2026-11-10T12:00:00Z
files_owned:
  - js/editor.js
  - js/dev/harness.js
  - README.md
  - CHANGELOG.md
  - ARCHITECTURE.md
files_readonly:
  - js/helpers.js
  - js/layouts/newsletter.js
  - js/state.js
  - js/templates.js
  - css/styles.css
  - index.html
acceptance_criteria:
  - criterion: "In Template mode for a SendGrid-destination template, runCopyAction() parses exactly state.lastHtml with Handlebars.parse and, on a syntax error, shows the humanized + attributed message via showCopyError and returns 'validation-failed' without calling hooks.copyTextToClipboard"
    verification: "Harness row 'Copy blocked on Handlebars syntax error (Test data OFF)' PASSES: with an unclosed {{#if Client.FirstName}} in body copy, render(), stubbed hooks.copyTextToClipboard, result === 'validation-failed', copy stub not called, #copyError text starts with 'Body copy (above CTA): ' or 'Template: ' and fails the TASK-093 jargon regex"
  - criterion: "The block fires identically with the Test data toggle on"
    verification: "Harness row 'Copy blocked on Handlebars syntax error (Test data ON)' PASSES with the same assertions after setting state.testDataEnabled = true (restored in finally)"
  - criterion: "A valid template still copies"
    verification: "Harness row 'Copy passes with valid Handlebars' PASSES: result 'copied' from the stub, stub received state.lastHtml"
  - criterion: "Moosend-destination templates skip the check"
    verification: "Harness row 'Moosend template: no Handlebars check on Copy' PASSES: template lernerRoweNewsletter, state.lastHtml set to a string containing '{{#if x}}' with no close, stubbed copy called, result 'copied'"
  - criterion: "Partner newsletter mode is unchanged: the check sits after the partner early return"
    verification: "In js/editor.js runCopyAction, the line calling the new syntax check appears after `if (state.partnerMode) return runPartnerCopyAction();` (read the function); existing partner copy-gate harness rows still PASS"
  - criterion: "render() and applyTestData() still manage state.templateError exactly as before"
    verification: "`git diff` for js/editor.js shows no changed lines inside the bodies of applyTestData and render() referencing templateError"
  - criterion: "The syntax message stays visible long enough to read: showCopyError accepts an optional hold time and the syntax block passes 8000 ms; all other callers keep 4000 ms"
    verification: "`grep -n \"export function showCopyError(msg, holdMs = 4000)\" js/editor.js` prints 1 line; `grep -n \"showCopyError(syntaxError, 8000)\" js/editor.js` prints 1 line"
  - criterion: "Docs ship with the change"
    verification: "Top CHANGELOG.md entry is dated and describes the Copy block; ARCHITECTURE.md 'Copy / output flow' bullet mentions the Handlebars syntax check, Template mode only, Moosend skipped; README.md 'Validation and invalid-field highlighting' and 'Template syntax errors' paragraphs say Copy HTML is blocked on a syntax error regardless of the Test data toggle"
  - criterion: "Tests, golden snapshots and the harness stay green"
    verification: "`node --test scripts/golden/*.test.mjs` exits 0; `node scripts/golden/golden.mjs check` clean; `node scripts/golden/golden.mjs harness` fail 0 (if Edge cannot start, record the error and route to human testing)"
depends_on: [TASK-093, TASK-094]
estimated_complexity: medium
epic: safe-template-output
test_strategy:
  needed: true
  justification: "New blocking gate in the copy path with mode, destination and toggle conditions."
  targets:
    - behavior: "Copy blocked on syntax error with Test data off and on; valid copies; Moosend skipped; no clipboard write on block"
      test_file: "js/dev/harness.js"
      type: integration
---

# Block Copy HTML when the template has a Handlebars syntax error

## Objective

Copy HTML currently succeeds even when the compiled email cannot be parsed by Handlebars. With Test data off, the error shows only as a Test data card hint. Make `runCopyAction()` run its own `Handlebars.parse` over the exact string it is about to copy (`state.lastHtml`). This applies in Template mode, for non-Moosend templates, whatever the Test data toggle says. On failure, show the message from TASK-093's humanizer and attribution through the existing Copy-block surface. There is no override. Partner newsletter mode and `render()` / `applyTestData()` are unchanged.

**Working-tree note:** README.md, CHANGELOG.md and ARCHITECTURE.md carry unrelated uncommitted edits. Preserve them, and stage only this task's hunks if they are still uncommitted.

## Implementation Steps

1. **Add a helper next to `attributeTemplateError` in `js/editor.js`:**
   ```js
   export function copySyntaxError(html) {
     try { Handlebars.parse(String(html || '')); return ''; }
     catch (e) { const m = (e && e.message) || ''; return humanizeTemplateError(m, attributeTemplateError(m)); }
   }
   ```
2. **Add the hold time to `showCopyError`.** Change it to `showCopyError(msg, holdMs = 4000)` and use `holdMs` in its `setTimeout`. Every existing caller keeps the default.
3. **Add the check in `runCopyAction()`.** Put it immediately after `if (!state.lastHtml) { render(); if (!state.lastHtml) return 'no-html'; }` and before `return hooks.copyTextToClipboard(state.lastHtml);`:
   ```js
   if (templateDestination(templates[els.template.value]) !== 'moosend') {
     const syntaxError = copySyntaxError(state.lastHtml);
     if (syntaxError) { showCopyError(syntaxError, 8000); return 'validation-failed'; }
   }
   ```
   The validation-failure path must stay synchronous (no await before it), so the existing harness pattern can read `#copyError` immediately. Do not touch `applyTestData`, `refreshTestDataFields` or `render()`.
4. **Add four `renderPredicateFixtures` rows in `js/dev/harness.js`** next to the existing `runCopyAction` gating rows (search "runCopyAction turn-down gating").
   - Rows: Test data OFF blocked, Test data ON blocked, valid copies, Moosend skipped.
   - Each row saves and restores everything it touches in `finally`: template value, `bodyAboveQuill` HTML plus `snapshotEditorHistory`, CTA toggle, text and destination (or switch CTA off), `state.testDataEnabled`, `state.lastHtml`, `#copyError` text and visibility (via `clearCopyErrorTimer()`), and `hooks.copyTextToClipboard`.
   - Rows that need a fresh `lastHtml` call `render()` after seeding, and again in `finally`.
   - Use template `kellerPostman`, and fill every field the earlier validation requires (body copy, CTA text plus a valid phone, or CTA off) so the syntax gate is the one that fires.
5. **Docs.**
   - ARCHITECTURE.md "Copy / output flow" bullet: add that Template-mode copy parses `lastHtml` with Handlebars (grep `function copySyntaxError`) and blocks with a humanized message. This is independent of Test data, Moosend templates skip it, and partner mode is unaffected.
   - README.md: extend "Validation and invalid-field highlighting" and "Template syntax errors" (Copy HTML is refused while the error exists, even with Test data off).
   - CHANGELOG.md: dated `Fixed:` entry at the top.
6. **Run** `node --test scripts/golden/*.test.mjs`, `node scripts/golden/golden.mjs check` and `node scripts/golden/golden.mjs harness`.

## Acceptance Criteria

- In Template mode for SendGrid templates, Copy and the View HTML modal's Copy refuse a `lastHtml` that fails to parse. They show the humanized, attributed message for 8s and never write the clipboard.
- This happens with Test data on and off.
- Valid HTML copies. Moosend templates and partner mode are unaffected. `state.templateError` handling is unchanged.
- Docs are updated, and all suites are green.

## Test Strategy

Integration rows in the Ctrl+Shift+T harness (run headless via `node scripts/golden/golden.mjs harness`) cover the four behaviours, with `hooks.copyTextToClipboard` stubbed. There is no Node unit test: `copySyntaxError` is a thin wrapper around a CDN global and the TASK-093 helpers, which already have offline coverage.

## Hardest Decision

Parse `state.lastHtml` rather than read `state.templateError` or reuse `refreshTestDataFields`' scan. The user's decision forbids changing `templateError` management, and `applyTestData` compiles a `safeAttrHtml`-rewritten string, which hides the four-brace href. Parsing the exact bytes being copied is the only check that matches what SendGrid will receive.

## Rejected Alternatives

- **Show a short "Fix the template error" copy message and rely on `#warn`.** Rejected because `#warn` does not show the error when Test data is off, which is exactly the gap being closed.
- **Widen `.copy-error` in CSS.** Rejected for now: the 8s hold is enough at 220px. Revisit if the attributed sentences wrap past about 5 lines.

## Lowest Confidence Area

- `state.lastHtml` can lag a keystroke behind the form, because render() is debounced. The gate checks what will actually be copied, so it is consistent, but a just-fixed error might still block one click. That already applies to the copied content today.
- The harness rows have to satisfy every earlier validation gate for `kellerPostman`. That fixture setup is the likeliest place for rework.
