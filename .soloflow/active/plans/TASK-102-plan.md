---
id: TASK-102
idea: SPRINT-022 close (TASK-076 follow-up)
status: approved
created: 2026-11-20T00:00:00Z
files_owned:
  - js/helpers.js
  - js/dev/harness.js
  - scripts/golden/helpers.test.mjs
  - ARCHITECTURE.md
  - CHANGELOG.md
files_readonly:
  - CLAUDE.md
  - CODE-PATTERNS.md
  - js/editor.js
  - js/preview.js
  - scripts/golden/golden.mjs
  - .soloflow/active/stuck/TASK-076-stuck.md
  - .soloflow/active/findings/SPRINT-022-findings.md
acceptance_criteria:
  - criterion: "The long-comment alternative in HANDLEBARS_TOKEN_RE requires the opening '--' as a lookahead, so the closing '--' cannot overlap it"
    verification: "grep -c '(?=--)' js/helpers.js returns at least 1; grep -c '!--\\[\\\\s\\\\S\\]' js/helpers.js returns 0"
  - criterion: "Long-comment overlap inputs are denied"
    verification: "sanitizeLinkUrl returns '#' for '{{!--}}javascript:alert(1)//--}}', '{{!---}}javascript:alert(1)//--}}', '{{~!--}}javascript:alert(1)//--}}' and '{{!--~}}javascript:alert(1)//--}}' (node:test assertions in scripts/golden/helpers.test.mjs)"
  - criterion: "Block-helper rule: a value containing any block, inverse, else or inline-partial token ('{{#', '{{^', '{{else', '{{/', each with optional '~') is allowed only when the literal text BEFORE its first Handlebars token, after whitespace/control stripping, starts with an allowlisted scheme or '#'; otherwise it returns '#'"
    verification: "sanitizeLinkUrl returns '#' for '{{#if false}}/{{/if}}javascript:alert(1)', '{{#unless true}}/{{/unless}}javascript:alert(1)', '{{#*inline \"q\"}}/{{/inline}}javascript:alert(1)', '{{#if a}}https://{{else}}javascript:alert(1)//{{/if}}' and '{{^a}}x{{/a}}javascript:alert(1)'; returns the raw value for 'https://example.com/{{#if a}}x{{else}}y{{/if}}' and '#{{#if a}}top{{/if}}'"
  - criterion: "Values without block tokens behave exactly as before"
    verification: "Differential (Step 2): old and new sanitizeLinkUrl run over every href in scripts/golden/snapshots plus LINK_SANITIZE_FIXTURES inputs plus the deny/allow inputs above; the only changed rows are the deny inputs above, each going from the raw value to '#'. Table in the done report."
  - criterion: "Real-library check (FIND-SPRINT-022 'compare against the real library'): every deny input, compiled with Handlebars 4.7.8 (CDN copy loaded in Node via createRequire in a scratch dir) against an empty context AND a context with every referenced name truthy, renders to a value whose scheme is not allowlisted; every allow input renders to an allowlisted scheme or '#'"
    verification: "The done report contains the render table (input, empty-context render, truthy-context render, sanitizer verdict)"
  - criterion: "LINK_SANITIZE_FIXTURES gains rows for every deny and allow input above and every harness row passes"
    verification: "node scripts/golden/golden.mjs harness reports fail 0, skip 0 and total = T0 + (number of added rows)"
  - criterion: "Compiled output, preview and form DOM are byte-identical to the committed snapshots"
    verification: "node scripts/golden/golden.mjs check prints 'Golden check clean.'"
  - criterion: "Docs no longer overclaim"
    verification: "ARCHITECTURE.md's Quill editors bullet and the helpers.js comment above sanitizeLinkUrl describe the block-token rule and the long-comment overlap; a new dated CHANGELOG entry names TASK-102, the long-comment fix and the block-helper rule, and corrects TASK-076's entry count of node:test cases if it is now wrong"
depends_on: []
estimated_complexity: low
epic: null
test_strategy:
  needed: true
  justification: "Security sanitizer behavior change (what it rejects for the same inputs)."
  targets:
    - behavior: "Long-comment overlap and block-helper deny inputs return '#'; prefix-scheme allow inputs pass verbatim"
      test_file: "scripts/golden/helpers.test.mjs"
      type: unit
    - behavior: "Same inputs as LINK_SANITIZE_FIXTURES rows"
      test_file: "js/dev/harness.js"
      type: integration
---

# Finish the `{{`-prefix fix in `sanitizeLinkUrl` (TASK-076 follow-up)

## Objective

TASK-076 shipped a token-stripping `sanitizeLinkUrl` that is strictly safer than base but has two known gaps (full history: `.soloflow/active/stuck/TASK-076-stuck.md`):

1. **Long-comment overlap.** `{{!--}}javascript:alert(1)//--}}` passes unchanged; Handlebars renders `javascript:alert(1)//--}}`. The lexer rule `[\s\S]*?--(~)?\}\}` lets the closing `--` overlap the opening `!--`, while the probe's alternative demands a second `--`.
2. **Block helpers hide a prefix.** `{{#if false}}/{{/if}}javascript:alert(1)` and similar pass unchanged (also passed at base). Token stripping cannot know what a block renders.

## Implementation Steps

1. Record the harness total T0 (`node scripts/golden/golden.mjs harness`) and run `node --test scripts/golden/*.test.mjs` before any edit.
2. Build the differential corpus in the scratchpad: every `href="..."` value in `scripts/golden/snapshots/**`, every `LINK_SANITIZE_FIXTURES` input, and the deny/allow inputs from the acceptance criteria. Save a copy of the current `sanitizeLinkUrl` (with its regex helpers) as the "old" function.
3. In `js/helpers.js`, change the long-comment alternative from ``String.raw`\{\{~?!--[\s\S]*?--~?\}\}` `` to ``String.raw`\{\{~?!(?=--)[\s\S]*?--~?\}\}` `` (verifier-tested in SPRINT-022). Update the comment beside it: the closing `--` may overlap the opener.
4. Add the block-token rule in `sanitizeLinkUrl`, before the strip:
   - `const BLOCK_TOKEN_RE = /\{\{~?(?:[#^\/]|else\b)/i;` (not exported).
   - If `BLOCK_TOKEN_RE.test(raw)`: take the literal prefix `raw.slice(0, raw.indexOf('{{'))`, lowercase it and strip `[\s\u0000- ]`. If that prefix starts with `#` or matches `^[a-z][a-z0-9+.\-]*:` with the scheme in `LINK_SCHEME_ALLOWLIST`, continue to the existing checks; otherwise return `'#'`.
   - Rationale: a literal allowlisted scheme before any token cannot be changed by what a block renders after it. No snapshot or template href contains a block token today (checked at SPRINT-022 close), so the rule costs nothing for real content.
5. Run the differential from Step 2 and the real-library render check (Handlebars 4.7.8 from `https://cdn.jsdelivr.net/npm/handlebars@4.7.8/dist/handlebars.js` loaded via `createRequire` in a scratch dir; empty context and an all-truthy context). Any unexpected changed row or any deny input that renders to an allowlisted scheme blocks completion.
6. Add the node:test assertions and the `LINK_SANITIZE_FIXTURES` rows. Do not edit existing rows.
7. Update the helpers.js comment block above `sanitizeLinkUrl`, ARCHITECTURE.md's Quill editors bullet (the sentence "text around a token is checked like any other href" must describe the block-token rule as well), and add a dated CHANGELOG entry.
8. Run `node --test scripts/golden/*.test.mjs`, `node scripts/golden/golden.mjs check` and `node scripts/golden/golden.mjs harness`.

## Hardest Decision

Literal-prefix rule vs. render-and-check. Rendering with Handlebars inside the sanitizer would need the library at sanitize time and a choice of contexts; the literal-prefix rule is a pure string check, fails closed, and no real href uses block tokens. It does reject `{{#if a}}https://a.com{{else}}https://b.com{{/if}}` (a block token before any literal scheme); that shape appears nowhere in the snapshots, and a marketer can write `https://{{#if a}}a.com{{else}}b.com{{/if}}` instead.

## Rejected Alternatives

- Allow when the stripped probe starts with an allowlisted scheme: `{{#if a}}https://{{else}}javascript:alert(1)//{{/if}}` strips to `https://javascript:alert(1)//` and would pass while rendering `javascript:` when `a` is falsy.
- Accept and document: rejected at SPRINT-022 close by the user (kept TASK-076 and queued this follow-up).
