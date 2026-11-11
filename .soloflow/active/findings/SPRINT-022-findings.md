---
sprint: SPRINT-022
pending_count: 5
last_updated: 2026-11-11T18:00:00Z
---

# Findings Queue
SPRINT-022 started with missing infra: playwright; tests deferred.

## FIND-SPRINT-022-1
- **source:** TASK-076 (verifier)
- **type:** claude-md
- **severity:** medium
- **status:** open
- **location:** CLAUDE.md (Conventions: "Matching-predicate changes are verified differentially")
- **description:** The differential rule compares old against new predicate only. For TASK-076 that check passed (7 of 43 changed, as planned), but it could not show that the new token strip still misses shapes Handlebars renders to `javascript:`. The plan's Handlebars regexes were "checked against a reading of the 4.7.8 lexer rules, not a live build". Loading `https://cdn.jsdelivr.net/npm/handlebars@4.7.8/dist/handlebars.js` with `createRequire` in Node takes about 10 lines, and compiling each corpus input with an empty context found five bypasses at once (`{{! } }}javascript:`, `{{!{}}javascript:`, `{{~!{}}javascript:`, `{{[a}]}}javascript:`, `{{#equals a "}"}}{{/equals}}javascript:`).
- **suggested_action:** Extend the CLAUDE.md differential convention: when a predicate models a third-party grammar (Handlebars, MJML, a URL parser), also run the corpus through the real library (CDN copy loaded in Node, in a scratch dir) and compare its actual output with the predicate's verdict, not just old against new.
- **resolved_by:**

## FIND-SPRINT-022-2
- **source:** TASK-076 (verifier)
- **type:** anti-pattern
- **severity:** medium
- **status:** open
- **location:** js/helpers.js (HANDLEBARS_TOKEN_PATTERNS)
- **description:** Emulating a lexer with a list of regexes applied as sequential global `replace` passes is unsound even when every pass "only removes text". An early pass (here the short-comment pattern) can match inside a quoted string of a later token, consume that token's real `}}`, and let a later pass re-pair the leftover opener with a `}}` further along, hiding rendered content: `{{log '{{!' }}javascript:alert(1)//'}}` passes the round-3 sanitizer and Handlebars 4.7.8 renders `javascript:alert(1)//'}}`. The plan's "Hardest Decision" argument ("over-stripping can only make the probe stricter") assumed this could not happen. Fuzz corpora built from whole tokens concatenated never put a token opener inside another token's string, so a 378k-input fuzz missed it. Also, the alternation `'(?:\\'|[^'])*'` inside a `(...)*` body backtracks exponentially when the closing delimiter is missing: 71 chars took 72 ms, and 1,000 repetitions did not finish in 300 s.
- **suggested_action:** Add a CODE-PATTERNS.md note: model a tokenizer as ONE alternation regex scanned left to right (leftmost match wins, alternatives in the lexer's priority order), make string/segment sub-matches atomic (`(?=(...))\N`) so they cannot backtrack, and seed grammar fuzzers with token openers nested inside strings, segments and comments.
- **resolved_by:**

## FIND-SPRINT-022-3
- **source:** TASK-076 (verifier)
- **type:** bug
- **severity:** high
- **status:** open
- **location:** js/helpers.js:72 (sanitizeLinkUrl, token-strip design)
- **description:** Stripping tokens and checking the concatenated remainder cannot model block helpers. Their content is rendered conditionally, so a literal prefix that only some branches render hides a payload that the probe sees as part of a path. Under Handlebars 4.7.8 with an empty context, each of these passes the final sanitizer unchanged and renders `javascript:alert(1)`: `{{#if false}}/{{/if}}javascript:alert(1)` and `{{#unless true}}/{{/unless}}javascript:alert(1)` (neither depends on data), `{{#*inline "q"}}/{{/inline}}javascript:alert(1)` (inline partial definitions never render), `{{#if a}}/{{/if}}javascript:alert(1)`, `{{#each e}}/{{/each}}javascript:alert(1)`, `{{#with e}}#{{/with}}javascript:alert(1)`, and `{{#if a}}https://{{else}}javascript:alert(1)//{{/if}}` (the probe reads `https://javascript:...`). The base code returned all of these raw too, so this is not a regression. It is a gap in the plan's model: its Hardest Decision claims "over-stripping can only make the probe stricter", and that does not hold once branch content can be dropped. The CHANGELOG/ARCHITECTURE wording "text around a token is checked like any other href" overstates the guarantee.
- **suggested_action:** Pick a rule (a design decision for a human): (a) fail closed when a block-control token (`{{#`, `{{^`, `{{else`, `{{/`, `{{#>`, `{{#*`) appears before the first `:` in the stripped probe, or before the end of a scheme-less value; (b) check the scheme of each branch's leading text separately; or (c) document this as an accepted risk in the same class as `{{x}}:alert(1)`. Option (a) keeps the plan's `{{#if a}}https://a.com{{else}}https://b.com{{/if}}` allow row only if the rule is scoped carefully, so add both shapes to the unit tests.
- **resolved_by:**

## FIND-SPRINT-022-4
- **source:** TASK-076 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/helpers.js (HANDLEBARS_TOKEN_RE)
- **description:** Some inputs still take quadratic time, though none blow up exponentially. Measured on the final code with N repetitions followed by `javascript:` (N = 2000 / 8000 / 32000): `{{x [` took 16 / 285 / 4334 ms, `{{x '["` took 23 / 355 / 6457 ms, `{{!-- ` took 4 / 77 / 1139 ms, `{{!--` took 3 / 48 / 910 ms and `{{!` took 1 / 12 / 192 ms. Each unmatched opener rescans to the end of the input. Realistic hrefs are under 2 KB and stay well under 1 ms, and the input is the marketer's own, so the worst case is self-DoS. `nlHref` runs on every newsletter render, though, so pasting a 100 KB+ junk href would freeze the editor for seconds on each keystroke.
- **suggested_action:** Add a length guard: return '#' when `raw.length` is over a cap such as 8192 (no legitimate email href comes close). Add a unit test that pins it.
- **resolved_by:**

## FIND-SPRINT-022-5
- **source:** TASK-076 (verifier)
- **type:** claude-md
- **severity:** medium
- **status:** open
- **location:** js/helpers.js:20 (long-comment alternative)
- **description:** Four rounds of fuzzing (more than 1.1M inputs in total) never found the `{{!--}}` early-close bypass. The fuzz token lists were written by hand from "typical" token shapes, and none of them held the minimal lexer-legal form in which the closing `--}}` overlaps the opening `!--`. The executor checked the regex against what the lexer rule means, not against its literal text. Handlebars' com rule is `/^(?:[\s\S]*?--(~)?\}\})/`, applied from the `{{` after `unput`, so `{{!--}}` and `{{!---}}` are complete comments.
- **suggested_action:** In CODE-PATTERNS.md, when emulating a lexer, derive each alternative mechanically from the library's compiled `lexer.rules` array (quote the rule next to the emulation). Seed fuzzers with the shortest string each rule accepts, as well as typical shapes.
- **resolved_by:**
