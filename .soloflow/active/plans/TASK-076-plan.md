---
id: TASK-076
idea: SPRINT-010-proposal (B1)
status: approved
created: 2026-11-03T00:00:00Z
files_owned:
  - js/helpers.js
  - js/dev/harness.js
  - scripts/golden/helpers.test.mjs
  - ARCHITECTURE.md
  - CHANGELOG.md
files_readonly:
  - CLAUDE.md
  - CODE-PATTERNS.md
  - README.md
  - js/preview.js
  - js/editor.js
  - js/layouts/newsletter.js
  - scripts/golden/golden.mjs
  - .soloflow/active/findings/SPRINT-010-findings.md
acceptance_criteria:
  - criterion: "The {{-prefix early return is gone from sanitizeLinkUrl"
    verification: "grep -n \"probe.startsWith('{{')\" js/helpers.js returns 0 matches"
  - criterion: "Handlebars tokens are stripped from the probe before the scheme is resolved, using the four ordered patterns in HANDLEBARS_TOKEN_PATTERNS (raw-block delimiters, long comments, triple-stash, double-stash)"
    verification: "grep -n 'const HANDLEBARS_TOKEN_PATTERNS' js/helpers.js returns exactly 1 match; grep -n 'export const HANDLEBARS_TOKEN_PATTERNS' js/helpers.js returns 0 matches (not exported)"
  - criterion: "scripts/golden/helpers.test.mjs has a new test covering the token-strip deny and allow inputs, and the whole file passes"
    verification: "node --test scripts/golden/helpers.test.mjs exits 0; grep -n 'text around Handlebars tokens' scripts/golden/helpers.test.mjs returns 1 match"
  - criterion: "LINK_SANITIZE_FIXTURES gains exactly 6 rows (4 deny, 2 allow) and every harness row passes"
    verification: "node scripts/golden/golden.mjs harness reports fail 0, skip 0 and total = T0 + 6, where T0 is the total recorded in Implementation Step 1 before any edit"
  - criterion: "No existing LINK_SANITIZE_FIXTURES row's input or expected value was edited"
    verification: "git diff <task base commit> -- js/dev/harness.js | grep -E '^-\\s*(input|expected):' returns 0 lines"
  - criterion: "Compiled output, preview and form DOM are byte-identical to the committed snapshots"
    verification: "node scripts/golden/golden.mjs check exits 0 and prints 'Golden check clean.'"
  - criterion: "Differential check (CLAUDE.md 'Matching-predicate changes are verified differentially'): old and new sanitizeLinkUrl were run side by side over the shared corpus in Step 2, and the only rows whose result changed are the seven listed as EXPECTED CHANGE, each going from the raw value to '#'"
    verification: "The TASK-076 done report contains the corpus table (input JSON, old result, new result, changed?) with exactly the seven EXPECTED CHANGE rows marked changed and no other changed row"
  - criterion: "ARCHITECTURE.md's Quill editors bullet describes token stripping"
    verification: "grep -c 'text around a token is checked like any other href' ARCHITECTURE.md returns 1"
  - criterion: "A dated CHANGELOG entry describes the change"
    verification: "The first '## ' heading in CHANGELOG.md is dated with the execution date, and that entry's body contains 'TASK-076' and 'sanitizeLinkUrl'"
depends_on: []
estimated_complexity: low
epic: null
test_strategy:
  needed: true
  justification: "Security sanitizer behaviour change (what it rejects for the same inputs); both the browser harness and the Node unit test pin sanitizeLinkUrl."
  targets:
    - behavior: "Deny: '{{x}}javascript:alert(1)', 'java{{!}}script:alert(1)', '{{!-- }} --}}javascript:alert(1)', '{{{{raw}}}}javascript:alert(1){{{{/raw}}}}' all return '#'"
      test_file: "js/dev/harness.js"
      type: integration
    - behavior: "Allow: '{{a}}/{{b}}' and 'https://example.com/{{slug}}' pass through verbatim"
      test_file: "js/dev/harness.js"
      type: integration
    - behavior: "Same deny/allow inputs as plain node:test assertions against the pure function (Edge-free gate)"
      test_file: "scripts/golden/helpers.test.mjs"
      type: unit
---

# Close the `{{`-prefix bypass in `sanitizeLinkUrl`

## Objective

`sanitizeLinkUrl` (`js/helpers.js`, grep `function sanitizeLinkUrl`) returns any value whose control-stripped probe starts with `{{` unchanged. So `{{x}}javascript:alert(1)` skips `LINK_SCHEME_ALLOWLIST`. When `x` resolves to an empty string in test data, the preview's `PREVIEW_LINK_HANDLER` passes `javascript:alert(1)` to `window.open`, and the copied HTML carries the same href to SendGrid (FIND-SPRINT-010-12). Separately, `java{{!}}script:alert(1)` already passes at HEAD with no `{{` prefix, because the scheme regex stops at the brace.

Replace the prefix test with a token strip. Remove every Handlebars token from the probe, then run the existing scheme resolution on what is left. A value made only of tokens leaves an empty probe and is allowed. Text around a token is judged like any other href. `PassthroughLink.sanitize` (js/editor.js) and `nlHref` (js/layouts/newsletter.js) both delegate here and pick up the fix with no edits.

## Implementation Steps

1. **Baseline.** Before any edit, run `node scripts/golden/golden.mjs harness` and record the reported total as T0, which must show fail 0 and skip 0. Run `node --test scripts/golden/helpers.test.mjs` and confirm it exits 0. Record the commit SHA as the task base.

2. **Differential harness (scratch, not committed).** Create a scratch directory outside the repo (your session scratchpad) and write `diff-sanitize.mjs` in it.
   - Paste HEAD's `sanitizeLinkUrl` body verbatim as `oldSanitize`.
   - Import the new one with `import { sanitizeLinkUrl } from '<absolute repo path>/js/helpers.js'`.
   - Build one shared corpus from:
     - every `input` in `LINK_SANITIZE_FIXTURES` (copy the 16 values from js/dev/harness.js, including `null`);
     - every literal passed to `sanitizeLinkUrl` in scripts/golden/helpers.test.mjs;
     - the probe set below.
   - For each input print `JSON.stringify(input)`, the old result, the new result and whether it changed. Run it after Step 3 and paste the table into the done report.

   Probe set, with its expected classification:
   - EXPECTED CHANGE (raw → `'#'`), seven rows: `{{x}}javascript:alert(1)`, `{{x}}JaVaScRiPt:alert(1)`, `{{x}}data:text/html,x`, `java{{!}}script:alert(1)`, `{{!-- }} --}}javascript:alert(1)`, `{{{{raw}}}}javascript:alert(1){{{{/raw}}}}`, `{{#if a}}javascript:x{{/if}}`.
   - EXPECTED SAME, raw passthrough: `{{a}}/{{b}}`, `https://example.com/{{slug}}`, `{{x}}https://a.com`, `{{x}}mailto:a@b.test`, `{{x}}tel:5551234567`, `{{x}}#top`, `#{{x}}`, `{{x`, `{{x}}}javascript:alert(1)`, `{{x}}:alert(1)`, `{{#if a}}https://a.com{{else}}https://b.com{{/if}}`.
   - EXPECTED SAME, `'#'`: `javascript:{{x}}`.

   Notes on two probes:
   - `{{x}}}javascript:alert(1)` stays raw. The remainder starts with `}`, which is not a scheme, and the browser treats the rendered `}javascript:…` as a relative URL.
   - `{{x}}:alert(1)` stays raw. It only becomes dangerous if a token value is `javascript`, which is the same accepted risk as a bare `{{x}}`, since token values come from the marketer's own data.

   Any row outside EXPECTED CHANGE that changes is a regression: stop and fix it before continuing.

3. **Rewrite `sanitizeLinkUrl` in `js/helpers.js`.**

   Add a non-exported constant directly above the function:
   ```js
   const HANDLEBARS_TOKEN_PATTERNS = [
     /\{\{\{\{\/?[^{}]*\}\}\}\}/g, // raw-block delimiters; their CONTENT is emitted verbatim, so it stays in the probe
     /\{\{~?!--[\s\S]*?--~?\}\}/g, // long comments, which may contain "}}"
     /\{\{\{[^{}]*\}\}\}/g,        // triple-stash
     /\{\{[^{}]*\}\}/g,            // double-stash: variables, block open/close, else, short comments
   ];
   ```

   Replace the body with:
   ```js
   const raw = String(url ?? '');
   const probe = HANDLEBARS_TOKEN_PATTERNS.reduce(
     (p, re) => p.replace(re, ''),
     raw.replace(/[\u0000- ]/g, '').toLowerCase()
   );
   if (probe.startsWith('#')) return raw;
   const scheme = (probe.match(/^[a-z][a-z0-9+.\-]*:/) || [''])[0];
   if (!scheme) return raw;
   return LINK_SCHEME_ALLOWLIST.includes(scheme) ? raw : '#';
   ```
   The order matters. Raw-block delimiters must go before triple-stash, because otherwise `{{{raw}}}` is eaten out of `{{{{raw}}}}` and leaves `{}` in front of the payload. Long comments must go before double-stash, because otherwise `{{!--}}` is eaten and leaves `--}}` in front of the payload.

   Rewrite the comment block above the function (it currently says "or the value is a Handlebars token ({{...}} / {{{...}}})"). It must say that tokens are stripped from the probe before the scheme is resolved, so a value made only of tokens passes and text around a token is checked like any other href. Give the reason for the pattern order in one sentence. Keep the existing control-character paragraph. Do not write the literal string `function sanitizeLinkUrl` in any comment: the Section 16 anchor-drift guard would match it against itself.

4. **Fixtures in `js/dev/harness.js`.** Append six rows to `LINK_SANITIZE_FIXTURES` (grep `const LINK_SANITIZE_FIXTURES`), each with the existing `{ label, input, expected, description }` shape. Put the deny rows after the existing `deny: vbscript:` row and the allow rows after the existing `allow: {{{unsubscribe}}}` row.
   - `deny: {{x}}javascript: — token prefix does not exempt the rest` → `'#'`
   - `deny: java{{!}}script: — comment token inside the scheme` → `'#'`
   - `deny: {{!-- }} --}}javascript: — long comment containing }}` → `'#'`
   - `deny: {{{{raw}}}}javascript: raw-block content is checked` → `'#'`
   - `allow: {{a}}/{{b}} — only tokens and a path` → `'{{a}}/{{b}}'`
   - `allow: https://example.com/{{slug}} — token after an allowlisted scheme` → verbatim

   Extend the header comment above the table by one sentence. It should say that these rows pin the token strip, including the two shapes a naive `{{…}}`/`{{{…}}}` strip misses (raw blocks, long comments containing `}}`).

5. **Unit test.** In `scripts/golden/helpers.test.mjs`, add `test('sanitizeLinkUrl checks the text around Handlebars tokens', …)` asserting the four deny inputs return `'#'` and the two allow inputs return themselves. Leave the existing tests untouched; `'{{url}}'` and `'{{{url}}}'` must still pass.

6. **Run the gates.** Run `node --test scripts/golden/helpers.test.mjs`, then `node scripts/golden/golden.mjs check`, then `node scripts/golden/golden.mjs harness`, which must report T0 + 6, fail 0, skip 0. Then run the Step 2 differential.

7. **Docs, same task** (CLAUDE.md "Behavior changes ship with their docs").
   - **`ARCHITECTURE.md`, "Quill editors" bullet** (grep `alongside Handlebars tokens and in-page`). Replace `alongside Handlebars tokens and in-page \`#\` anchors; any other scheme` with: `alongside in-page \`#\` anchors and Handlebars tokens. Tokens are removed from the value before its scheme is resolved, so a value made only of tokens passes and text around a token is checked like any other href (\`{{x}}javascript:…\` is rejected); any other scheme`. Leave the rest of the bullet unchanged. Do not add a new grep anchor, and do not add a preview threat-model sentence (proposal item A3 was rejected).
   - **`CHANGELOG.md`.** Add a new top entry `## <execution date> — Fixed: link sanitizer checks the text around Handlebars tokens` with a `### Fixed` section. Cover:
     - The old `{{`-prefix exemption, `{{x}}javascript:alert(1)` (FIND-SPRINT-010-12), and that `java{{!}}script:` also passed before this change.
     - That tokens, comments and raw-block delimiters are now stripped before scheme resolution.
     - The inputs whose result changes (non-allowlisted scheme around a token now becomes `#`).
     - What is unchanged: values made only of tokens, every href shape the app builds, and `nlHref`/`PassthroughLink`, which delegate.
     - The six new harness rows and the new total.
     - That the golden check is clean.

   Do not edit the historical 2026-08-24 TASK-036 entry. README.md and CODE-PATTERNS.md are readonly: their "plus merge fields / Handlebars tokens" wording is still accurate.

## Acceptance Criteria

1. `probe.startsWith('{{')` no longer appears in `js/helpers.js`.
2. `HANDLEBARS_TOKEN_PATTERNS` is declared once and not exported.
3. `node --test scripts/golden/helpers.test.mjs` exits 0 and contains the new test.
4. The harness reports fail 0, skip 0, total = T0 + 6.
5. No existing `LINK_SANITIZE_FIXTURES` `input`/`expected` line was removed or changed.
6. `node scripts/golden/golden.mjs check` is clean.
7. The done report carries the differential table, and the only changed rows are the seven EXPECTED CHANGE rows, all going raw → `'#'`.
8. ARCHITECTURE.md contains the phrase `text around a token is checked like any other href`.
9. The new top CHANGELOG entry names TASK-076 and `sanitizeLinkUrl`.

## Test Strategy

- **Harness.** Six new `LINK_SANITIZE_FIXTURES` rows (four deny, two allow) render through the existing Section 2b `renderHarnessRows(..., { json: true })` call. No renderer change.
- **Unit.** One new `node:test` case in `scripts/golden/helpers.test.mjs` importing the pure function, so the security behaviour has a gate that needs neither Edge nor the internet.
- **Differential.** The scratch script from Step 2 is evidence for the done report, not a committed test.

## Hardest Decision

How far to go beyond the proposal's "strip `{{…}}`/`{{{…}}}`". The plain two-pattern strip leaves two bypasses, found by tracing the Handlebars grammar by hand (not yet run against a live build):
- Raw blocks print their content verbatim, and the triple-stash pattern eats the middle of `{{{{raw}}}}` and leaves `{}` in front of the payload.
- A long comment `{{!-- }} --}}` contains `}}`, so the double-stash pattern ends it early.

Both patterns are added in a fixed order rather than iterating to a fixpoint, because each pattern only ever removes text. The probe also has whitespace stripped, so the first `--}}` or `}}` in the probe is never later than where Handlebars ends the token. Over-stripping can only make the probe stricter (reject more), never hide a scheme Handlebars would render.

## Rejected Alternatives

- **Scheme check at the `window.open` boundary in `PREVIEW_LINK_HANDLER`.** This would change all 55 committed `preview.html` snapshots that embed the handler. It would also protect only the preview: the same href still ships to SendGrid in the copied HTML. Reconsider if a non-sanitizer path for writing hrefs into the iframe appears.
- **Reject any probe that still contains `{` or `}` after the strip.** Simpler, but it changes results for junk inputs that are inert today, which widens the differential diff for no security gain.
- **Iterate the strip to a fixpoint.** No input in the corpus needs it (nested mustaches are a Handlebars parse error).

## Lowest Confidence Area

- **The four regexes, not run against a live Handlebars build.** They were checked against a reading of the 4.7.8 lexer rules, not a live build. The differential corpus confirms their behaviour against the old function, but not against what Handlebars actually renders for exotic inputs (whitespace-control `~` inside comments, partial blocks `{{#> x}}`, inline partials). Those inputs are all stricter-or-equal under the new code, so the residual risk is over-rejection of a strange but legitimate href, not a bypass.
- **The expected-change list was derived by hand.** If the executor's table disagrees with the seven-row EXPECTED CHANGE set, trust the measurement, explain each discrepancy in the done report, and only stop if a row moved away from `'#'`.
