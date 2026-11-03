---
id: TASK-077
idea: SPRINT-010-proposal (B3)
status: approved
created: 2026-11-03T00:00:00Z
files_owned:
  - js/helpers.js
  - js/dev/harness.js
  - CODE-PATTERNS.md
  - README.md
  - CHANGELOG.md
files_readonly:
  - CLAUDE.md
  - ARCHITECTURE.md
  - index.html
  - js/editor.js
  - js/preview.js
  - scripts/golden/golden.mjs
  - scripts/golden/snapshots/kellerPostman--default/compiled.html
  - .soloflow/active/findings/SPRINT-010-findings.md
  - .soloflow/human-review-queue.md
acceptance_criteria:
  - criterion: "The dead CLOSE_BLOCK test is gone from humanizeTemplateError and its header comment"
    verification: "grep -n 'CLOSE_BLOCK' js/helpers.js returns 0 matches"
  - criterion: "Real unclosed-block messages are matched (OPEN_ENDBLOCK in the Expecting list, got EOF)"
    verification: "grep -n \"OPEN_ENDBLOCK\" js/helpers.js returns at least 1 match inside humanizeTemplateError; the 'unclosed block (named)' and 'field threading' harness rows pass on live-captured inputs"
  - criterion: "Lexical errors are humanized without the line number"
    verification: "grep -n 'Lexical error' js/helpers.js returns at least 1 match; the new 'lexical error' harness row passes with expected_pattern 'Template: template syntax error — check your {{…}} and {{{{…}}}} tags for stray or unmatched braces.'"
  - criterion: "The hand-written CLOSE_BLOCK fixture inputs are replaced with live captures, and the capture method is named"
    verification: "grep -n 'Parse error on line 3: ...' js/dev/harness.js returns 0 matches; grep -c 'captured live from Handlebars 4.7.8' js/dev/harness.js returns at least 1"
  - criterion: "Each other Handlebars-shaped HUMANIZE_FIXTURES input is either a live capture or explicitly marked as contract-only"
    verification: "In HUMANIZE_FIXTURES, every row whose input is Handlebars-shaped (mismatched tags, unclosed raw block, unclosed mustache, generic parse error, no-field default) has a preceding comment containing either 'captured live' or 'function-contract only'"
  - criterion: "The mismatched-tags message names the opening tag after {{# and the closing tag after {{/ as written in the captured input"
    verification: "The 'mismatched tags' harness row's expected_pattern is the full '{{#<open>}} closed with {{/<close>}}' fragment for its captured input (e.g. '{{#if}} closed with {{/equals}}' for '{{#if a}}x{{/equals}}') and passes"
  - criterion: "Harness green with exactly one new row"
    verification: "node scripts/golden/golden.mjs harness reports fail 0, skip 0 and total = T0 + 1, where T0 is recorded in Implementation Step 1"
  - criterion: "No compiled-output change"
    verification: "node scripts/golden/golden.mjs check exits 0 and prints 'Golden check clean.'"
  - criterion: "Present-tense known-defect caveats are removed from the three doc sites"
    verification: "grep -c 'pending FIND-SPRINT-010-24' CODE-PATTERNS.md returns 0; grep -c 'currently surfaces' README.md returns 0; grep -c 'not fixed here' CHANGELOG.md returns 0"
  - criterion: "The README's quoted unclosed-block banner is what the code produces for the app-shaped capture"
    verification: "The done report shows a node one-off printing humanizeTemplateError(<A1 capture>) and that exact string appears in README.md's 'Template syntax errors' paragraph"
  - criterion: "A new dated CHANGELOG entry describes the fix"
    verification: "The first '## ' heading in CHANGELOG.md is dated with the execution date and its body contains 'TASK-077' and 'humanizeTemplateError'"
  - criterion: "The capture sweep table is reported"
    verification: "The TASK-077 done report contains a table of every Step 2 input with its JSON.stringify(e.message) (or 'no error') and the humanized output before and after the change"
depends_on: [TASK-076]
estimated_complexity: medium
epic: null
test_strategy:
  needed: true
  justification: "humanizeTemplateError's return value changes for real Handlebars messages; the existing fixtures pin hand-written shapes that never occur, so they must be replaced with live captures."
  targets:
    - behavior: "Named unclosed block from a short live-captured template returns 'unclosed {{#equals}} block'"
      test_file: "js/dev/harness.js"
      type: integration
    - behavior: "App-shaped unclosed block (block name truncated out of the excerpt) with field 'CTA microcopy' returns 'CTA microcopy: unclosed {{#…}} block'"
      test_file: "js/dev/harness.js"
      type: integration
    - behavior: "App-shaped lexical error ({{{{raw}}}}x) returns the humanized lexical sentence with the 'Template' prefix and no line number"
      test_file: "js/dev/harness.js"
      type: integration
    - behavior: "Live-captured mismatch returns '{{#<open>}} closed with {{/<close>}}' in the correct order"
      test_file: "js/dev/harness.js"
      type: integration
---

# Make `humanizeTemplateError` handle the message shapes Handlebars actually throws

## Objective

`humanizeTemplateError` (`js/helpers.js`, grep `function humanizeTemplateError`) has three faults:
- Its unclosed-block branch tests `/Expecting 'CLOSE_BLOCK'/`, which Handlebars 4.7.8 (the build `index.html` loads from jsDelivr) never throws for an unclosed block. The real message ends with `Expecting 'OPEN_INVERSE_CHAIN', 'INVERSE', 'OPEN_ENDBLOCK', got 'EOF'` (FIND-SPRINT-010-24).
- A `Lexical error on line N. Unrecognized text.` falls through to the raw fallback, which breaks CLAUDE.md's humanize rule (FIND-SPRINT-010-25).
- Its mismatched-tags branch builds the message with the two tag names swapped (to be confirmed live).

The fixtures pinning these paths are hand-written (FIND-SPRINT-010-26). This task matches the real shapes, re-captures the fixtures from live Handlebars output, and reconciles the three doc sites that describe the defect in the present tense (FIND-SPRINT-010-39). The TASK-040 decision item in `.soloflow/human-review-queue.md` stays with the user; do not edit it.

## Implementation Steps

1. **Baseline.** Run `node scripts/golden/golden.mjs harness` and record the total as T0, which must show fail 0 and skip 0. Record the task base commit SHA. Find code by grep anchor, not line number: line numbers in `js/helpers.js` differ between tools.

2. **Live capture sweep (scratch, not committed).**
   - Make a new empty directory in your session scratchpad, e.g. `<scratchpad>/hbs`. Download `https://cdn.jsdelivr.net/npm/handlebars@4.7.8/dist/handlebars.min.js` (the exact URL in `index.html`) into it.
   - In a different scratch directory, write `capture.mjs`. It reads that file and runs it with `vm.runInNewContext(src, sandbox)`, where `sandbox = {}` (the UMD sets `sandbox.Handlebars`; if it does not, pass `{ module: { exports: {} }, exports: {} }` and read `module.exports`).
   - For each input, run `try { H.compile(input)({}) } catch (e) { out = e.message }`. `compile` is lazy, so the template must be called. Print `JSON.stringify(input)`, `JSON.stringify(e.message)` or `'no error'`, plus `humanizeTemplateError(e.message)` from both the old code (pasted verbatim) and the new code (imported from `<absolute repo path>/js/helpers.js`).

   Short inputs:
   - U1 `{{#if foo}}`
   - U2 `{{#each items}}`
   - U3 `{{#equals a "b"}}`
   - U4 `{{#with foo}}`
   - U5 `{{#notEquals a "b"}}`
   - U6 `{{#if foo}}bar`
   - U7 `{{#if foo}}x{{else}}y`
   - U8 `{{#equals foo "bar"}}` (21 characters; expect the name to be cut from the excerpt)
   - M1 `{{#if a}}x{{/equals}}`
   - L1 `{{{{raw}}}}x`
   - R1 `{{{{raw}}}x`
   - R2 `{{{{raw}}}}x{{{{/raw}}}`
   - C1 `{{foo`
   - C2 `{{#if foo`
   - C3 `{{foo}`
   - P1 `{{/if}}`
   - P2 `{{foo bar=}}`

   App-shaped inputs: read `scripts/golden/snapshots/kellerPostman--default/compiled.html` and insert a string immediately after the first `>` that closes the opening `<body` tag:
   - A1 `{{#if foo}}`
   - A2 `{{{{raw}}}}x`
   - A3 `{{Client.FirstName`

   Paste the full table into the done report. The app compiles exactly this kind of document in `applyTestData()` (after `safeAttrHtml`, which does not touch text content). If you prefer, reproduce A1 and A2 in Edge DevTools on the running app instead (`Handlebars.compile(doc)()`); name whichever method you used.

3. **Decide from the sweep, then edit `humanizeTemplateError` in `js/helpers.js`.**
   - **Unclosed block.** Replace `if (/Expecting 'CLOSE_BLOCK'/.test(message))` with `if (/Expecting .*'OPEN_ENDBLOCK'.*got 'EOF'/.test(message))`. Keep both return strings exactly as they are. Every unclosed-block capture (U1–U8, A1) must hit this branch. If any capture lacks `OPEN_ENDBLOCK` or `got 'EOF'`, widen the pattern to the observed shape and say so in the done report. Any capture listing `CLOSE_BLOCK` (likely C2) now falls through to the existing `/Expecting 'CLOSE/` branch ("unclosed {{ tag — check for a missing }}"), which is the correct advice for an unterminated `{{#if foo`.
   - **Lexical error.** Add a branch immediately before `/^Parse error/i`:
     ```js
     if (/^Lexical error/i.test(message)) {
       return `${field}: template syntax error — check your {{…}} and {{{{…}}}} tags for stray or unmatched braces.`;
     }
     ```
     Use the same Unicode ellipsis `…` and em dash `—` the existing returns use.
   - **Mismatched tags.** Handlebars' `validateClose` builds `"<open> doesn't match <close>"`. If M1's capture reads `if doesn't match equals…`, swap the indices so the return is `` `${field}: mismatched template tags — {{#${mismatch[1]}}} closed with {{/${mismatch[2]}}}.` ``. If the capture shows the opposite order, leave the code and record why.
   - **Header comment.** Replace the `Expecting 'CLOSE_BLOCK', got 'EOF'` example in the comment above the function with the real shape (`Expecting 'OPEN_INVERSE_CHAIN', 'INVERSE', 'OPEN_ENDBLOCK', got 'EOF'`). Add one sentence saying the block name comes from the source excerpt, which Handlebars cuts to about 20 characters, so in the app it is usually absent and the `{{#…}}` wording is used. Do not write the literal `function humanizeTemplateError` in a comment (anchor-drift guard).

4. **Re-capture `HUMANIZE_FIXTURES` in `js/dev/harness.js`** (grep `const HUMANIZE_FIXTURES`).

   Paste each capture as a JS string literal from its `JSON.stringify` output; JSON strings are valid JS. Add a comment block above the table containing the literal phrase `captured live from Handlebars 4.7.8`. It must name the method (the Node `vm` one-off against the jsDelivr build named in `index.html`, or Edge DevTools), the date, the task (TASK-077), and the A-inputs' source (`kellerPostman--default/compiled.html` with the token inserted after `<body>`).

   Rows:
   - **`unclosed block (named)`.** Input = U3 capture; `expected_pattern: "unclosed {{#equals}} block"`. If U3's excerpt lost `{{#`, use U1 with `"unclosed {{#if}} block"`.
   - **`field threading — CTA microcopy attribution`.** Input = A1 capture; `field: 'CTA microcopy'`; `expected_pattern: "CTA microcopy: unclosed {{#…}} block"`. Relabel it `field threading — CTA microcopy attribution (unclosed block, name cut from excerpt)`.
   - **`mismatched tags`.** Input = M1 capture; `expected_pattern` = the full `{{#<open>}} closed with {{/<close>}}` fragment.
   - **`unclosed raw block`, `unclosed mustache`, `generic parse error (no token)`, `no field supplied — neutral default prefix`.** Use the first sweep capture that reaches each branch: R1/R2 for raw, C1/C3 for mustache, P1/P2 for generic parse. Mark each with `// captured live` and the input. If no sweep input reaches a branch, keep the current input and add `// function-contract only: no live input in the TASK-077 sweep (<inputs tried>) produces this shape`.
   - **`empty message (guard)` and `fallback / render-time error`.** Leave unchanged; they are not Handlebars-shaped.
   - **New row `lexical error ({{{{raw}}}}x, line number stripped)`.** Input = A2 capture; no field; `expected_pattern: "Template: template syntax error — check your {{…}} and {{{{…}}}} tags for stray or unmatched braces."`.

   Net row change: +1.

5. **Docs, same task.**
   - **`CODE-PATTERNS.md`, `### \`humanizeTemplateError\``, "Use it for" bullet** (grep `pending FIND-SPRINT-010-24`). Replace everything from `Pattern-matches known error shapes` to the end of the bullet with text saying:
     - It pattern-matches the shapes Handlebars 4.7.8 actually throws: unclosed block (`OPEN_ENDBLOCK` … `got 'EOF'`), mismatched tags, unbalanced mustache, unclosed raw block, and lexical errors such as a stray `{{{{`.
     - The block name comes from the message's source excerpt, which Handlebars cuts to the last ~20 characters before the failure point.
     - A real unclosed block in the app fails at the end of the compiled document, so the excerpt holds no name and no token, and the marketer sees `Template: unclosed {{#…}} block — check for a missing closing tag like {{/if}} or {{/equals}}.`
     - The named form (`unclosed {{#if}} block — add a matching {{/if}}.`) appears only when the excerpt still contains `{{#name`.

     Do not add a new grep anchor. Leave the `Gotcha — library output is captured, not written` bullet as is (it is past tense and stays true).
   - **`README.md`** (grep `currently surfaces`). Replace the parenthetical `(mismatched tags, unbalanced \`{{\`; an unclosed \`{{#…}}\` block currently surfaces as the same generic message below rather than a block-specific one)` with `(mismatched tags, unbalanced \`{{\`, or a \`{{#…}}\` block with no closing tag)`. After the existing example sentence, add: `A block with no closing tag reads \`<A1 humanized output>\`.` Paste the exact string the code produced for A1. Re-check that A3's humanized output still contains `template syntax error — check your {{…}} tags for typos or missing braces.`; if it does not, correct the existing README example to match A3's output.
   - **`CHANGELOG.md`, historical TASK-040 entry** (grep `not fixed here`). Replace the sentence from `Also discovered live (logged as a separate finding, not fixed here` through `correctly attributed.` with: `The "unclosed {{#…}} block" wording did not reach the marketer for a real unclosed block at the time; see the TASK-077 entry.` Edit nothing else in that entry.
   - **`CHANGELOG.md`, new top entry** (above TASK-076's). Add `## <execution date> — Fixed: unclosed blocks and stray braces in templates now read in plain English` with a `### Fixed` section. Cover:
     - The real unclosed-block shape is now matched; in the app it reads with the `{{#…}}` wording and the `Template:` prefix.
     - Lexical errors no longer show the library text or a line number.
     - The mismatched-tags order fix, if made.
     - `HUMANIZE_FIXTURES` were re-captured live, and how.
     - The one new harness row and the new total.
     - The golden check is clean.
   - **`ARCHITECTURE.md`** is not edited. Its only `humanizeTemplateError` mention is the module list, which stays accurate. Confirm with `grep -n humanizeTemplateError ARCHITECTURE.md` and state it in the done report.

6. **Gates.** Run `node scripts/golden/golden.mjs check` (expect clean, since error text never reaches compiled output) and `node scripts/golden/golden.mjs harness` (T0 + 1, fail 0, skip 0). Re-run `capture.mjs` against the edited code and attach the before/after table.

## Acceptance Criteria

1. `CLOSE_BLOCK` no longer appears in `js/helpers.js`.
2. The unclosed-block branch keys on `OPEN_ENDBLOCK` / `got 'EOF'`, and both unclosed-block fixture rows pass on live captures.
3. A `Lexical error` branch exists and the new lexical row passes with the full humanized sentence.
4. `Parse error on line 3: ...` (the hand-written shape) no longer appears in `js/dev/harness.js`, and the comment `captured live from Handlebars 4.7.8` does.
5. Every other Handlebars-shaped fixture row is marked `captured live` or `function-contract only`.
6. The mismatched-tags row pins the tag order against its captured input.
7. The harness reports fail 0, skip 0, total T0 + 1.
8. The golden check is clean.
9. `pending FIND-SPRINT-010-24`, `currently surfaces` and `not fixed here` each have 0 matches in their files.
10. The README unclosed-block quote equals the code's output for A1.
11. The new top CHANGELOG entry names TASK-077 and `humanizeTemplateError`.
12. The done report carries the sweep table.

## Test Strategy

Harness only, Section 1 (`renderHarnessRows(body, HUMANIZE_FIXTURES, …)`, substring match on `expected_pattern`). Three rows get new live-captured inputs and stricter patterns: named unclosed block, app-shaped unclosed block with field threading, and mismatch order. The library-shaped rows that are left get either a live input or an explicit contract-only marker. One new lexical row. The lexical row's `expected_pattern` is the whole fixed sentence. Since the branch never interpolates the message, a pass proves the raw `Lexical error on line N` text was not forwarded. The `TEMPLATE_ERROR_SOURCES` config row is untouched. The Node sweep script is done-report evidence, not a committed test.

## Hardest Decision

Whether to keep the block-named wording at all. In the app, the excerpt is the tail of the compiled document, so the name is effectively never present and marketers will always see the `{{#…}}` wording with the `Template:` prefix. The named form is kept, because it is correct whenever the name is present and costs nothing. But the docs and the field-threading fixture describe the unnamed form as the real in-app behaviour, instead of repeating TASK-040's mistake of documenting an output users never see.

The CLOSE_BLOCK test is replaced rather than extended, because a message listing `CLOSE_BLOCK` (an unterminated `{{#if foo`) is better served by the existing "missing }}" branch.

## Rejected Alternatives

- **Strip `on line N` in the final fallback instead of adding a Lexical branch.** That would leave "Lexical error. Unrecognized text." in front of the marketer, which is still compiler jargon.
- **Pick the last `{{#name` in the excerpt instead of the first.** Neither heuristic is sound for nested blocks, and in-app the excerpt carries no name anyway. Revisit if attribution work (proposal B4, currently rejected) is reopened.
- **Commit the capture script under `scripts/`.** It needs network access and is a one-time evidence step; the comment naming the method is enough under the CODE-PATTERNS capture rule.

## Lowest Confidence Area

- **Exact message shapes.** The OPEN_ENDBLOCK list is taken from FIND-24's live observation. The mismatch order and the ~20-character excerpt cut come from a reading of the Handlebars source and have not been run. Step 3 makes every code change conditional on the sweep for that reason.
- **Branches with no live input.** If no sweep input reaches the CLOSE_RAW_BLOCK or generic-CLOSE branches, those branches remain contract-only. That is honest, but it leaves possibly dead code in place.
- **Network.** The capture needs internet access to jsDelivr, and the harness run needs Edge plus internet.
- **Fallback branch not swept.** Render-time `Handlebars.Exception` messages that carry a ` - line:col` suffix would still pass through the final fallback verbatim. They were not part of this sweep and are out of scope.
