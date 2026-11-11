---
id: TASK-093
idea: IDEA-018
status: approved
created: 2026-11-10T12:00:00Z
files_owned:
  - js/helpers.js
  - js/editor.js
  - js/dev/harness.js
  - scripts/golden/template-errors.test.mjs
  - scripts/golden/inputs/handlebars-errors.json
  - CODE-PATTERNS.md
  - README.md
  - CHANGELOG.md
  - ARCHITECTURE.md
  - .soloflow/human-review-queue.md
files_readonly:
  - js/preview.js
  - js/testdata.js
  - js/state.js
  - scripts/golden/testdata.test.mjs
  - scripts/golden/inputs/testdata-asts.json
  - scripts/golden/snapshots/kellerPostman--default/compiled.html
  - CLAUDE.md
acceptance_criteria:
  - criterion: "scripts/golden/inputs/handlebars-errors.json exists, has a top-level `captured` note naming Handlebars 4.7.8, the jsdelivr dist file and the capture date, and holds at least 11 cases each with name, mode (parse|render), source, message (verbatim library output), kind and expected"
    verification: "node -e \"const j=require('./scripts/golden/inputs/handlebars-errors.json'); if(!/4\\.7\\.8/.test(j.captured)||j.cases.length<11||!j.cases.every(c=>c.name&&c.mode&&c.source&&c.message&&c.kind&&c.expected)) process.exit(1)\" exits 0"
  - criterion: "Every captured message humanizes to exactly its pinned `expected` string, and no humanized output contains compiler tokens, 'Parse error', 'Lexical error', 'Expecting', a 'got ...' token, 'on line N' or a ' - N:N' location"
    verification: "node --test scripts/golden/template-errors.test.mjs exits 0 (the test asserts equality per case plus the no-jargon regex over every output)"
  - criterion: "A real EOF-shaped unclosed block (Expecting 'OPEN_INVERSE_CHAIN', 'INVERSE', 'OPEN_ENDBLOCK', got 'EOF') is classified as 'unclosed-block' and humanized as an unclosed-block instruction, not the generic syntax message"
    verification: "template-errors.test.mjs asserts classifyTemplateError(msg) === 'unclosed-block' and humanizeTemplateError(msg, 'Body copy') === the pinned unclosed-block string for the unclosed-if and unclosed-equals corpus cases; node --test passes"
  - criterion: "A real `Lexical error ... Unrecognized text.` message (four-brace href) no longer reaches the marketer raw"
    verification: "template-errors.test.mjs four-brace-href case: output does not contain 'Lexical' or 'Unrecognized' and equals the pinned stray-braces string; node --test passes"
  - criterion: "The mismatch branch names the opening block as opened and the closing block as the closer, as in the real message 'if doesn't match equals'"
    verification: "template-errors.test.mjs mismatch case pins output containing '{{#if}}' before '{{/equals}}'; node --test passes"
  - criterion: "Unknown messages produce a generic plain-English line that contains none of the raw input"
    verification: "template-errors.test.mjs contract case: humanizeTemplateError('Zq9 totally unknown library text', 'Preheader') starts with 'Preheader: ' and does not contain 'Zq9'; node --test passes"
  - criterion: "The `Expecting 'CLOSE_BLOCK'` branch is removed if Handlebars 4.7.8 has no CLOSE_BLOCK terminal (the captured note records the count)"
    verification: "If the `captured` note records 0 CLOSE_BLOCK occurrences in dist/handlebars.js, `grep -c \"CLOSE_BLOCK\" js/helpers.js` prints 0; otherwise a corpus case reproduces the branch"
  - criterion: "attributeTemplateError attributes an EOF-shaped unclosed-block error to the single field holding an unclosed opener, and a four-brace token to the single field holding it, while still declining to 'Template' when two fields match"
    verification: "Ctrl+Shift+T harness: the new attribution rows in the humanizeTemplateError section (Preheader unclosed {{#if Client.FirstName}} -> 'Preheader'; four-brace link in body above CTA -> 'Body copy (above CTA)'; same unclosed opener in two fields -> 'Template') all PASS via `node scripts/golden/golden.mjs harness`"
  - criterion: "HUMANIZE_FIXTURES in js/dev/harness.js are driven by live Handlebars output, not hand-written message strings"
    verification: "`grep -n \"Expecting 'CLOSE_BLOCK'\" js/dev/harness.js` prints nothing, and every HUMANIZE_FIXTURES entry except the empty-message and unknown-message contract rows carries a `source` field (read the array)"
  - criterion: "Pure helpers classifyTemplateError and textHasTemplateFault are exported from js/helpers.js and unit-tested for stack-balanced scanning"
    verification: "`grep -n \"export function classifyTemplateError\\|export function textHasTemplateFault\" js/helpers.js` prints 2 lines; template-errors.test.mjs covers balanced, nested, stray-closer, {{^x}} inverse and innerHTML+getText duplicate inputs; node --test passes"
  - criterion: "The TASK-040 Decisions item in .soloflow/human-review-queue.md is resolved as option (b), delivered by this task"
    verification: "`grep -c \"task: TASK-040\" .soloflow/human-review-queue.md` prints 0; frontmatter `buckets.decisions` and `pending_count` are each one lower than before the edit; the Decisions section reads `_No items._` if no other decision exists; the new CHANGELOG.md entry contains 'TASK-040' and 'option (b)'"
  - criterion: "Docs ship with the behavior change: dated CHANGELOG.md entry, corrected ARCHITECTURE.md helpers.js list, CODE-PATTERNS.md humanizeTemplateError entry no longer says 'pending FIND-SPRINT-010-24', README 'Template syntax errors' paragraph no longer says an unclosed block 'currently surfaces as the same generic message'"
    verification: "`grep -c \"pending FIND-SPRINT-010-24\" CODE-PATTERNS.md` prints 0; `grep -c \"currently surfaces as the same generic message\" README.md` prints 0; `grep -n \"classifyTemplateError\" ARCHITECTURE.md CODE-PATTERNS.md` matches in both; top CHANGELOG.md heading is dated and names this fix"
  - criterion: "All offline tests and the existing golden snapshots stay green"
    verification: "`node --test scripts/golden/*.test.mjs` exits 0; `node scripts/golden/golden.mjs check` exits 0 with no snapshot changes (if Edge cannot start, record the exact error in the done report and route this check to human testing)"
depends_on: []
estimated_complexity: high
epic: safe-template-output
test_strategy:
  needed: true
  justification: "Rewrites an error classifier and humanizer whose previous fixtures were synthetic and masked real message shapes (FIND-SPRINT-010-24/26); adds a field-fault scanner used for attribution."
  targets:
    - behavior: "Each captured Handlebars 4.7.8 message maps to the right kind and pinned plain-English output with no compiler jargon"
      test_file: "scripts/golden/template-errors.test.mjs"
      type: unit
    - behavior: "textHasTemplateFault stack scan: unclosed opener, balanced, nested, stray closer ignored, {{^x}} inverse, duplicated innerHTML+getText text, four-brace detection"
      test_file: "scripts/golden/template-errors.test.mjs"
      type: unit
    - behavior: "Live-captured HUMANIZE_FIXTURES and attributeTemplateError attribution against real fields (Preheader, body editor, two-field ambiguity)"
      test_file: "js/dev/harness.js"
      type: integration
---

# Humanize real Handlebars errors and attribute unclosed blocks (TASK-040 fold-in)

## Objective

Make every Handlebars error the app shows to the marketer plain English, based on the messages Handlebars 4.7.8 actually throws: Lexical errors, EOF-shaped unclosed blocks, mismatched closers, incomplete mustaches, `#if` argument errors and an unknown-message fallback. Make `attributeTemplateError` name the field for real unclosed-block and stray-brace errors by scanning field contents instead of the truncated source excerpt. Rebuild the fixtures from captured library output, and close the TASK-040 review item as option (b). This must land before the Copy syntax-error block (TASK-095), which shows this text.

**Working-tree note:** CHANGELOG.md, ARCHITECTURE.md and README.md carry unrelated uncommitted edits (Sweet James transactional templates). Preserve them byte for byte: add your edits around them and never revert or reformat them. If they are still uncommitted when you commit, stage only this task's hunks.

## Implementation Steps

1. **Capture the corpus (new file `scripts/golden/inputs/handlebars-errors.json`).**
   - In the scratchpad, not the repo, write a Node script. It fetches `https://cdn.jsdelivr.net/npm/handlebars@4.7.8/dist/handlebars.js` (the non-minified build, so its parser terminal table can be grepped), saves it, and evaluates it with `vm.runInNewContext` to get `Handlebars`. Run the script with the saved file path as an argument and with `node -I` style isolation (no interpreter launched from inside the download directory).
   - Count `CLOSE_BLOCK` occurrences in the downloaded file and record the count in the `captured` note.
   - Pad every source with at least 300 characters of real compiled HTML before and after the token. Copy the padding from `scripts/golden/snapshots/kellerPostman--default/compiled.html` so the 20-character excerpt truncation behaves as it does in the app.
   - `mode: 'parse'` cases call `Handlebars.parse(source)`. `mode: 'render'` cases call `Handlebars.compile(source)({})`. Store `e.message` verbatim.
   - Minimum cases:
     - unclosed-if: `{{#if Client.FirstName}}Hi {{Client.FirstName}},` with no close
     - unclosed-equals: `{{#equals Case.CaseType "Auto"}}`
     - unclosed-each: `{{#each Items}}`, nested inside a closed `{{#if}}`
     - four-brace-href: `<a href="{{{{eligibilityLink}}}}">`
     - five-brace-href: `<a href="{{{{{unsubscribe}}}}}">`
     - unclosed-comment: `{{!-- note`
     - mismatch: `{{#if Client.FirstName}}x{{/equals}}`
     - incomplete-mustache: `<p>Hi {{Client.FirstName</p>`
     - incomplete-triple: `{{{unsubscribe}}`
     - empty-if: `{{#if}}x{{/if}}`
     - lone-open: `<p>{{</p>`
     - if-two-args (render mode): `{{#if a b}}x{{/if}}`
   - Set each case's `kind` from the message actually observed. Do not assume it.
   - Use the same `{ captured, cases: [...] }` shape as `scripts/golden/inputs/testdata-asts.json`.
2. **Add `export function classifyTemplateError(message)` to `js/helpers.js`.**
   - It returns one of: `'empty'`, `'unclosed-block'` (got `'EOF'` and the Expecting list contains `'OPEN_ENDBLOCK'`), `'stray-braces'` (starts with `Lexical error`, plus any raw-block shape the corpus shows), `'mismatch'` (`/(\S+) doesn't match (\S+)/`), `'unclosed-tag'` (the Expecting list contains `'CLOSE'` or `'CLOSE_UNESCAPED'` and got is not EOF), `'if-args'` (`/requires exactly one argument/`), `'parse'` (other `Parse error`) and `'unknown'`.
   - Classify on the whole Expecting set and the `got` token, never on the first listed token. This fixes the `CLOSE_RAW_BLOCK`-first ordering bug.
   - Adjust the rules until every corpus case maps to its observed kind.
3. **Rewrite `humanizeTemplateError(message, field = 'Template')` in `js/helpers.js` on top of `classifyTemplateError`.** Keep the signature and the field prefix. Suggested sentences (pin the final wording in the test):
   - unclosed-block: `"{field}: a {{#…}} block is never closed — add its closing tag, e.g. {{/if}} for {{#if …}}."`
   - stray-braces: `"{field}: a tag has too many braces — write {{name}} or {{{name}}}, never four or more braces in a row."` If the corpus shows the unclosed comment is lexical, append `" and close any {{!-- comment with --}}"`.
   - mismatch: `"{field}: mismatched template tags — {{#OPEN}} is closed with {{/CLOSE}}."` OPEN is the first captured name. Strip any ` - N:N` suffix.
   - unclosed-tag: `"{field}: unclosed {{ tag — check for a missing }}."`
   - if-args: `"{field}: {{#if}} and {{#unless}} take exactly one value — remove the extra word inside the tag."`
   - parse: keep the existing generic sentence.
   - empty: keep `"{field}: template syntax error."`
   - unknown: `"{field}: a {{…}} tag could not be processed — check its spelling and braces."` This sentence contains no raw text.
   - Delete the `Expecting 'CLOSE_BLOCK'` branch and the `blockMatch` variable if the captured count is 0.
   - Update the comment above the function. Refer to functions by bare name, never as a `function X` needle.
4. **Add `export function textHasTemplateFault(text, kind)` to `js/helpers.js`.**
   - For `'unclosed-block'`: run a stack scan over `{{#name` / `{{^name` openers (name = `[^\s}~]+`; a bare `{{^}}` is not an opener) and `{{/name` closers. A closer pops the nearest matching name, and a closer with no match is ignored. Return true when any opener is left.
   - For `'stray-braces'`: return true when `/\{{4,}/` matches, plus an unclosed `{{!--` if step 1 showed that is lexical.
   - Any other kind returns false.
   - Treat null or undefined text as empty.
5. **Extend `attributeTemplateError(message)` in `js/editor.js`.**
   - First compute `kind = classifyTemplateError(message)`.
   - If kind is `'unclosed-block'` or `'stray-braces'`, filter `TEMPLATE_ERROR_SOURCES` with `textHasTemplateFault(source.text(), kind)`, keeping the existing try/catch around `text()`.
   - Exactly one hit returns that label. Two or more hits return `'Template'`. Zero hits fall through to the existing needle logic, which is unchanged.
   - Import the two helpers.
   - Rewrite the comment block above the function so it describes the content scan, and remove the claim that unclosed blocks cannot attribute.
6. **Create `scripts/golden/template-errors.test.mjs` (new file).**
   - Load the JSON the same way `testdata.test.mjs` does.
   - For each case assert:
     - `classifyTemplateError(c.message) === c.kind`
     - `humanizeTemplateError(c.message, 'Body copy') === c.expected`
     - the output fails the jargon regex `/Parse error|Lexical error|Unrecognized|Expecting|got '|on line \d|\b(EOF|INVALID|CLOSE[A-Z_]*|OPEN[A-Z_]*|INVERSE|SEP|ID)\b| - \d+:\d+/`
   - Add `textHasTemplateFault` unit cases and the empty and unknown-message contract cases. The unknown-message case is a contract input, not reproduced library output; say so in a comment.
7. **Rebuild `HUMANIZE_FIXTURES` in `js/dev/harness.js`.**
   - Each library row carries `{ label, source, mode, field?, expected_pattern }`. Its `run` captures the message live (`Handlebars.parse` or `Handlebars.compile(...)({})` in try/catch) and then calls `humanizeTemplateError` once.
   - Mirror the corpus sources (same text, shorter padding is fine) and add a comment saying the Node test pins the same sources against captured 4.7.8 output.
   - Keep the empty-message and unknown-message rows as labelled contract rows.
   - Update the section-runner `fields` to show `source`.
8. **Add attribution rows to the same harness section with `renderPredicateFixtures`.** Each row saves and restores every value it touches in `finally`. Wrap editor writes in `snapshotEditorHistory`.
   - (a) Put `{{#if Client.FirstName}}Hi` in `els.preheader.value`. Build a doc of padding + preheader value + padding, capture the parse message live, and assert `attributeTemplateError(msg) === 'Preheader'`.
   - (b) Put a link with href `{{{{eligibilityLink}}}}` in `bodyAboveQuill`: use `setRichEditorHtml(bodyAboveQuill, '<p><a href="{{{{eligibilityLink}}}}">x</a></p>', 'silent')`, confirm `root.innerHTML` kept the href, capture the lexical message live, and expect `'Body copy (above CTA)'`.
   - (c) Put the same unclosed opener in the preheader and CTA microcopy and expect `'Template'`.
9. **Docs.**
   - CODE-PATTERNS.md `humanizeTemplateError` entry: describe the classifier, the real unclosed-block sentence and the content-scan attribution, and drop "pending FIND-SPRINT-010-24". Add grep anchors `function classifyTemplateError` and `function textHasTemplateFault`.
   - README.md "Template syntax errors" paragraph: an unclosed block now gets a block-specific message, and four-brace tags get their own message.
   - ARCHITECTURE.md Major Components intro: add `classifyTemplateError` / `textHasTemplateFault` to the `js/helpers.js` list.
   - CHANGELOG.md: add a dated `## YYYY-MM-DD — Fixed: plain-English Handlebars errors and unclosed-block attribution` entry at the top. Mention FIND-SPRINT-010-24/26, the mismatch-order fix, and "Resolves the TASK-040 review decision as option (b)".
10. **Edit `.soloflow/human-review-queue.md`.** Delete the TASK-040 item from `## Decisions`. Decrement `buckets.decisions` and `pending_count` by 1 from their current values. If Decisions is now empty, write `_No items._` under it.
11. **Run checks.** Run `node --test scripts/golden/*.test.mjs`, `node scripts/golden/golden.mjs check` and `node scripts/golden/golden.mjs harness`. Fix failures before reporting COMPLETED.

## Acceptance Criteria

- The captured JSON exists with at least 11 verbatim 4.7.8 messages, a `captured` note and the CLOSE_BLOCK count.
- Every captured message maps to its pinned kind and sentence, with no compiler jargon. Unknown input yields a generic line with no raw text.
- Real EOF unclosed blocks and Lexical errors get their specific sentences. The mismatch sentence has the right order.
- The dead CLOSE_BLOCK branch is gone if the library has no such terminal.
- In the harness, attribution names the single faulty field for unclosed blocks and four-brace tokens, and declines to 'Template' on two hits.
- Harness humanize rows are live-captured.
- The TASK-040 queue item is removed, the counters are decremented, and CHANGELOG records option (b).
- The docs are corrected, and all tests and golden snapshots are green.

## Test Strategy

- Unit (Node, offline): `scripts/golden/template-errors.test.mjs` runs over the captured `inputs/handlebars-errors.json`, pinning exact outputs per case plus the jargon regex. It also tests the `textHasTemplateFault` scanner and the contract rows.
- Integration (browser harness, Ctrl+Shift+T, via `node scripts/golden/golden.mjs harness`): live-captured `HUMANIZE_FIXTURES` and three attribution rows against real fields, with full save/restore including Quill history.
- Regression: golden `check` must show zero snapshot changes. No golden case has a template error (warn.txt files contain no "Template:").

## Hardest Decision

How to attribute an EOF-shaped unclosed block. At EOF the excerpt is the last ~20 characters of the compiled document (closing HTML), and the "Expecting" line lists parser tokens, not the block name. Neither the suffix search nor the "read the block name from the error" idea suggested in the queue can work on that message. Scanning each field's own text for an unclosed opener (and for four-brace runs, for Lexical errors) does not depend on the excerpt at all. It keeps the existing exactly-one-field rule, so the bias toward giving up is preserved.

## Rejected Alternatives

- **Parse the truncated excerpt suffix.** Rejected for EOF errors, because the excerpt never contains field text. It would only help mid-document errors, and the existing needle path still handles those.
- **Add a third `blockName` parameter to `humanizeTemplateError`** so the sentence names `{{/if}}` precisely. Rejected to keep the signature stable across its callers. Revisit if marketers find the generic "e.g. {{/if}}" wording confusing.
- **Log raw Handlebars text to `console.warn`.** Rejected because `applyTestData` runs on every debounced render, so it would spam the console. The captured corpus replaces it as the diagnostic record.

## Lowest Confidence Area

- The exact message shapes and kinds for the unclosed-comment, five-brace and lone-open sources. The plan tells you to record what 4.7.8 actually emits and adapt the classifier to it.
- `textHasTemplateFault` running on Quill `innerHTML`, where a formatting run can split a token. The getText half usually covers this, but an attribution can still decline to 'Template' in edge cases.
- Fields outside `TEMPLATE_ERROR_SOURCES` (letterhead headline, referral callout, newsletter blocks) still decline to 'Template'.
