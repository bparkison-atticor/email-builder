---
id: TASK-094
idea: IDEA-018
status: approved
created: 2026-11-10T12:00:00Z
files_owned:
  - js/helpers.js
  - js/editor.js
  - js/dev/harness.js
  - scripts/golden/mjml-errors.test.mjs
  - scripts/golden/inputs/mjml-errors.json
  - CODE-PATTERNS.md
  - CHANGELOG.md
  - ARCHITECTURE.md
files_readonly:
  - js/partner.js
  - js/state.js
  - scripts/golden/snapshots/kellerPostman--default/warn.txt
  - "Claude Design Handoff - UI ENH-001/reference_current_index.html"  # reference only, holds the old 'MJML warning:' strings; intentionally not edited
acceptance_criteria:
  - criterion: "A named humanizer `humanizeMjmlError(message, { fatal = false } = {})` is exported from js/helpers.js"
    verification: "`grep -n \"export function humanizeMjmlError\" js/helpers.js` prints 1 line"
  - criterion: "scripts/golden/inputs/mjml-errors.json holds at least 4 verbatim mjml-browser 4.15.3 soft-mode messages (illegal attribute, invalid value, wrong nesting, unknown element) plus any fatal message reproducible, with a `captured` note naming the version and capture method"
    verification: "node -e \"const j=require('./scripts/golden/inputs/mjml-errors.json'); if(!/4\\.15\\.3/.test(j.captured)||j.cases.length<4||!j.cases.every(c=>c.name&&c.mjml&&c.message&&c.kind&&c.expected)) process.exit(1)\" exits 0"
  - criterion: "Each captured message maps to its pinned plain-English sentence; no output contains an `mj-` tag name, a line number, the words 'illegal', 'invalid value', 'for type', 'only accepts', 'not registered', or any 12+ character substring of the raw message"
    verification: "node --test scripts/golden/mjml-errors.test.mjs exits 0"
  - criterion: "Unknown messages (warning and fatal) get a generic plain-English line with no raw text"
    verification: "mjml-errors.test.mjs contract cases: humanizeMjmlError('Qx7 unknown') and humanizeMjmlError('Qx7 unknown', { fatal: true }) do not contain 'Qx7'; node --test passes"
  - criterion: "render() no longer shows raw MJML text in #warn or the preview error pane; the raw text goes to console.warn"
    verification: "`grep -c \"MJML warning:\\|MJML error:\\|MJML compilation failed\" js/editor.js` prints 0; `grep -n \"humanizeMjmlError(\" js/editor.js` shows the warnings path and the catch path; `grep -n \"console.warn\" js/editor.js` shows the raw-text logging in both paths"
  - criterion: "Soft-mode warnings: humanized sentences are de-duplicated before joining into #warn, and the raw-text console.warn fires only when the raw set changes"
    verification: "Harness row 'MJML warnings: humanized, de-duplicated, raw only in console' PASSES: it compiles a captured illegal-attribute snippet twice through the same path render() uses, asserts the #warn text has no raw substring, and asserts a stubbed console.warn ran once"
  - criterion: "Docs ship with the change: dated CHANGELOG.md entry; ARCHITECTURE.md MJML build pipeline bullet and helpers.js list mention humanizeMjmlError; CODE-PATTERNS.md gains a humanizeMjmlError entry"
    verification: "`grep -n \"humanizeMjmlError\" ARCHITECTURE.md CODE-PATTERNS.md` matches in both files; top CHANGELOG.md entry is dated and mentions MJML messages"
  - criterion: "All offline tests, golden snapshots and the harness stay green"
    verification: "`node --test scripts/golden/*.test.mjs` exits 0; `node scripts/golden/golden.mjs check` shows no snapshot change (no warn.txt contains MJML text today); `node scripts/golden/golden.mjs harness` reports fail 0 (if Edge cannot start, record the error and route to human testing)"
depends_on: [TASK-093]
estimated_complexity: medium
epic: safe-template-output
test_strategy:
  needed: true
  justification: "New pattern-matching humanizer over library output; the convention requires captured, not hand-written, inputs."
  targets:
    - behavior: "Captured MJML 4.15.3 messages map to pinned sentences with no tags, line numbers or raw text; unknown and fatal fallbacks"
      test_file: "scripts/golden/mjml-errors.test.mjs"
      type: unit
    - behavior: "Live mjml2html warnings routed through the render() path produce humanized, de-duplicated #warn text and one console.warn"
      test_file: "js/dev/harness.js"
      type: integration
---

# Humanize MJML compiler warnings and failures

## Objective

Stop raw MJML library text from reaching the marketer. Today `render()` pushes `MJML warning: <formattedMessage>` into `#warn` (js/editor.js ~1000-1002), and the catch arm writes `MJML error:\n<e.message>` into the preview pane (~1016) with `MJML compilation failed. See preview.` in `#warn`. A named humanizer will pattern-match the known shapes into plain English, use a generic line for anything else, and send the raw text to `console.warn`. This completes slice 4 before the Copy syntax block (TASK-095) lands.

**Working-tree note:** CHANGELOG.md and ARCHITECTURE.md carry unrelated uncommitted edits. Preserve them, and stage only this task's hunks if they are still uncommitted.

## Implementation Steps

1. **Sweep for the old strings.**
   - Run `grep -rn "MJML warning:\|MJML error:\|MJML compilation failed" js index.html scripts README.md CODE-PATTERNS.md ARCHITECTURE.md`.
   - Today the only production hits are js/editor.js:1002, 1016 and 1017. `Claude Design Handoff - UI ENH-001/reference_current_index.html` also matches but is a design reference only, and stays untouched.
   - Re-run this as the completion gate: it must report no hits in js/, index.html or scripts/.
2. **Capture real messages (new file `scripts/golden/inputs/mjml-errors.json`).**
   - In the scratchpad, write a script that loads mjml-browser 4.15.3. Try Node first: download `https://esm.sh/mjml-browser@4.15.3?bundle` (a single-file ESM bundle) or the jsdelivr `mjml-browser@4.15.3` UMD build, save it in its own directory, and `import()` it by path from the script.
   - If neither loads in Node, capture in the served app's browser console, or in a scratch harness row that prints `JSON.stringify(result.errors)`.
   - Name the method used in the `captured` note.
   - Capture `mjml2html(src, { validationLevel: 'soft' }).errors` for:
     - an illegal attribute (`<mj-text foo="1">`)
     - an invalid value (`<mj-text font-size="big">`)
     - wrong nesting (`<mj-text>` directly in `<mj-body>`)
     - an unknown element (`<mj-foo>`)
   - Also capture the thrown message for at least one input that makes `mjml2html` throw, if one exists (try `''` and `'<p>not mjml</p>'`).
   - Store `{ name, mjml, message, formattedMessage, tagName, kind, expected }` per case.
3. **Add `export function humanizeMjmlError(message, { fatal = false } = {})` to `js/helpers.js`** next to `humanizeTemplateError`. Pattern-match the captured shapes. Suggested sentences (pin the final ones in the test):
   - Illegal attribute: `"Layout notice: this template uses a setting the email builder ignores. The email still works; tell the template maintainer."`
   - Invalid value: `"Layout notice: a size or colour in this template is in the wrong format and was ignored. Tell the template maintainer."`
   - Wrong nesting: `"Layout notice: part of this template is placed where the email builder does not allow it. Tell the template maintainer."`
   - Unknown element: `"Layout notice: this template uses a building block the email builder does not know. Tell the template maintainer."`
   - Warning fallback: `"Layout notice: the email builder reported a problem with this template. The email still compiled; tell the template maintainer."`
   - Fatal: `"The email could not be built from the current content. Undo your last change; if it keeps happening, reload the page and tell the template maintainer."`
   - No output may include tag names, attribute names, values or line numbers.
   - Write a header comment in the `humanizeTemplateError` style, with no anchor needles.
4. **In `render()` in `js/editor.js`, replace the soft-error block.**
   - `const raw = result.errors.map(e => e.formattedMessage || e.message);`
   - Build humanized lines with `result.errors.map(e => humanizeMjmlError(e.message))`, de-duplicate them, and `warnings.push(unique.join(' '))`.
   - Add a module-private `let lastMjmlConsoleKey = ''`. Call `console.warn('MJML compiler output:', raw)` only when `raw.join('\n') !== lastMjmlConsoleKey`, then update the key.
   - Reset the key to `''` when a compile has no errors.
5. **In the `render()` catch arm**, call `console.warn('Email build failed:', e)`. Then set the preview `srcdoc` to the same red `<pre>` box containing `escapeHtml(humanizeMjmlError(e && e.message, { fatal: true }))`, and `showWarn('The email could not be built — see the preview for what to do.')`.
6. **Create `scripts/golden/mjml-errors.test.mjs` (new file).** It loads the JSON and asserts for each case:
   - `humanizeMjmlError(c.message) === c.expected` (fatal cases pass `{ fatal: true }`)
   - the jargon regex `/\bmj-[a-z-]+|\b[Ll]ine \d+|illegal|invalid value|for type|only accepts|not registered/` does not match
   - no 12-character substring of `c.message` appears in the output
   It also runs the two unknown-input contract cases.
7. **Add a harness section "MJML messages — humanizeMjmlError" in `js/dev/harness.js`.**
   - `renderHarnessRows` over live captures: compile each corpus snippet with the harness's `mjml2html` and humanize `errors[0].message`.
   - One `renderPredicateFixtures` row runs the de-duplicated warnings assembly. Factor step 4's assembly into an exported `mjmlWarningLine(errors)` in js/editor.js so the harness can call it. Stub `console.warn` in try/finally and assert it was called once across two identical calls.
8. **Docs.**
   - ARCHITECTURE.md MJML build pipeline bullet: soft-mode warnings and build failures are shown through `humanizeMjmlError` (grep `function humanizeMjmlError`), with raw text in the console. Add it to the `js/helpers.js` list in the Major Components intro.
   - CODE-PATTERNS.md: new `### humanizeMjmlError` entry (Location, Use it for, captured-fixture gotcha) after the humanizeTemplateError entry.
   - CHANGELOG.md: dated `Fixed:` entry at the top.
9. **Run** `node --test scripts/golden/*.test.mjs`, `node scripts/golden/golden.mjs check` and `node scripts/golden/golden.mjs harness`, then re-run the step 1 sweep.

## Acceptance Criteria

- `humanizeMjmlError` is exported.
- At least 4 captured 4.15.3 messages are in the JSON with a `captured` note.
- Each maps to a pinned plain-English sentence with no tags, line numbers or raw substrings. Unknown and fatal inputs get generic lines.
- `render()` has no "MJML warning:", "MJML error:" or "MJML compilation failed" strings. Raw text goes to `console.warn`, only when it changes.
- Docs are updated, and tests, golden snapshots and the harness are green.

## Test Strategy

- Unit: `scripts/golden/mjml-errors.test.mjs` over the captured `inputs/mjml-errors.json`, plus the fallback contract cases.
- Integration: harness section with live `mjml2html` captures and a de-duplication and console row.
- Regression: golden `check` stays clean. No snapshot `warn.txt` contains MJML text, and harness rows assert zero MJML warnings for every template.

## Hardest Decision

What the marketer can do about an MJML warning. Nearly every shape comes from template config, not marketer copy: every shipped template compiles with zero warnings according to the harness rows. So the action-oriented sentence is "tell the template maintainer", and the email-still-works reassurance comes first. The fatal line tells them to undo their last change, because only a recent edit can make a previously good template fail.

## Rejected Alternatives

- **Echo the attribute or tag name in the sentence** ("the foo attribute on mj-text"). Rejected because those are compiler tokens under the convention. Revisit if maintainers want marketer screenshots to be self-diagnosing; the console already has the raw text.
- **A generic-only message.** Rejected by the user's decision (known shapes plus a fallback).

## Lowest Confidence Area

- Loading mjml-browser in Node for capture. esm.sh `?bundle` and the UMD build may expect browser globals. The plan allows a browser-console capture route, but the Edge-based golden runner failed to start in a previous session (see the 2026-11-10 CHANGELOG entry).
- The render() catch arm also catches non-MJML exceptions from the rest of the try block. The generic fatal line is correct for those too, but the "undo your last change" advice may not always apply.
