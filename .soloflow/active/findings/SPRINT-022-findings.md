---
sprint: SPRINT-022
pending_count: 16
last_updated: "2026-11-20T14:57:28.561Z"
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

## FIND-SPRINT-022-6
- **source:** TASK-078 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/dev/harness.js:4896 (humanizePartnerError coverage row)
- **description:** The widened 21a row adds 'footer-unsafe', 'footer-missing' and 'disclaimer-missing', but its predicate only checks the "Partner newsletter: " prefix and the absence of angle brackets. The generic fallback for unknown codes satisfies both, so the row also passes against the base commit, where 'footer-unsafe' has no entry in PARTNER_ERROR_MESSAGES (checked by running the HEAD harness rows against the base partner.js in Node). The row does not prove that each listed code has its own message.
- **suggested_action:** For every listed code except 'no-such-code', also assert `m !== humanizePartnerError('no-such-code')` (or `Object.hasOwn(PARTNER_ERROR_MESSAGES, c)`).
- **resolved_by:** 

## FIND-SPRINT-022-7
- **source:** TASK-078 (verifier)
- **type:** claude-md
- **severity:** low
- **status:** open
- **location:** .soloflow/active/plans/TASK-078-plan.md (Step 2 probe list)
- **description:** The plan's Step 2 probe list includes a literal U+00A0 (no-break space) form, which looks exactly like an ordinary space. When the executor copied it into the differential script, it became a normal space. The done report and the CHANGELOG then list only eight changed probes, and the U+00A0 row was never tested. When the verifier re-ran the probe with a real ` `, it changed from no match to a match as the plan expected, so the code is fine, but the evidence had a hole that nobody could see.
- **suggested_action:** In CLAUDE.md's "Matching-predicate changes are verified differentially" rule (or CODE-PATTERNS.md), require invisible or confusable characters in plans and probe corpora to be written as escapes (` `, `​`), never as literal characters.
- **resolved_by:** 

## FIND-SPRINT-022-8
- **source:** TASK-078 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** js/partner.js:1004 (buildPartnerNewsletter parts merge)
- **description:** When `parts` is missing any key, the merge calls `defaultPartnerParts()`. That function compiles both the header and the footer through MJML, even when only one of them is missing. It also runs before the empty-source early return. The old code compiled only the footer, and only after the header steps had passed. The results are cached in memory, so this costs time once and does not change output. Still, a caller that supplies its own header now triggers a header compile it never uses.
- **suggested_action:** Fill missing keys lazily, per side (header keys from getPartnerHeaderHtml(), footer keys from getPartnerFooterHtml()), after the empty check.
- **resolved_by:** 

## FIND-SPRINT-022-9
- **source:** TASK-079 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** .soloflow/archive/findings/SPRINT-016-findings.md (FIND-SPRINT-016-9, -17, -31, -32, -35)
- **description:** TASK-079 fixes the five defects its plan names (Load draft label, focus after Remove/Duplicate, select change remounting Quill editors, camelCase/`undefined` in draft errors). All five are still `status: open` in the archived SPRINT-016 findings file. That file is outside the executor's files_owned and outside the verifier's editable scope, so neither agent could flip them. The commits also carry no `Resolves:` trailer.
- **suggested_action:** Orchestrator or compounder: set those five entries to `status: resolved`, `resolved_by: TASK-079 (c0cddfb)`. Consider letting the plan list cross-sprint FIND IDs in a field the orchestrator resolves on merge.
- **resolved_by:** 

## FIND-SPRINT-022-10
- **source:** TASK-079 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** js/layouts/newsletter.js:592-597 (comment above `parseNewsletterDraft`)
- **description:** The comment says "No rich field has showWhen (guarded by a harness row), so every one is mounted". Since TASK-079, `buildNewsletterBlockCard` mounts every field, including `showWhen`-hidden ones (it sets `field.hidden` instead of skipping), so the rich-field mount, and therefore sanitization, no longer depends on the absence of `showWhen`. The causal "so" is now misleading. CODE-PATTERNS.md was updated in the same task with the new reasoning, but this source comment was not.
- **suggested_action:** Reword to: "Every field is mounted by renderNewsletterBlockForms (showWhen only sets `hidden`), so every rich prop is sanitized on load. A rich field still never carries showWhen (harness-guarded) so a rich editor is never hidden."
- **resolved_by:** 

## FIND-SPRINT-022-11
- **source:** TASK-080 (verifier)
- **type:** claude-md
- **severity:** low
- **status:** open
- **location:** .soloflow/archive/findings/SPRINT-019-findings.md (FIND-SPRINT-019-1, -2, -3, -5, -21, -23, -38, -39, -43)
- **description:** TASK-080 fixes all nine findings its plan names, and the verifier's scratch-copy probes confirmed each one (staged capture, valueless --root/--edge, post-close killTree only off win32, clean runner labels, crawl-failure label and settle, per-file comment strip, harnessPreloaded enforced, import-failure row, SKIPPED badge). All nine are still `status: open` in the archived SPRINT-019 findings file. That file is outside both the executor's files_owned and the verifier's editable scope, and the commits carry no `Resolves:` trailer. This is the same gap as FIND-SPRINT-022-9.
- **suggested_action:** Orchestrator or compounder: set those nine entries to `status: resolved`, `resolved_by: TASK-080 (3a9abe6, fe33c0f)`.
- **resolved_by:** 

## FIND-SPRINT-022-12
- **source:** TASK-080 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** js/editor.js:2178 (`.catch` on the `import('./dev/harness.js')` chain)
- **description:** The catch sits after `.then((m) => { m.renderTestHarness(); ... })`, so it also handles a synchronous throw from `renderTestHarness()` itself or from the `focus()` call. That case is reported as "Load the test harness -> js/dev/harness.js did not load" although the module loaded. The error text is appended in parentheses, so the cause is still visible, but the label misleads. The plan prescribed this placement.
- **suggested_action:** Use `import(...).then(onLoad, onImportError)` so only an import rejection gets the "did not load" label, or label the row by phase ("did not load" vs "threw while rendering").
- **resolved_by:** 

## FIND-SPRINT-022-13
- **source:** TASK-080 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** js/dev/harness.js:1672-1682 (Section 16 crawl comment); CODE-PATTERNS.md "Golden snapshots and the headless harness" (`--root` limits bullet)
- **description:** Two pieces of prose lag the TASK-080 behaviour. (1) The crawl comment still says only that absolute specifiers are skipped. It does not say that a relative specifier resolving outside the page folder now throws (`-> resolves outside the app folder`) and fails the crawl. (2) The `--root` limits bullet says that against `EmailBuilder-Mac/` the two by-design rows "render a SKIPPED badge". The bundle's `js/dev/harness.js` predates TASK-080 (grep `skip ? 'SKIPPED'` returns 0 there), so those rows still render a FAIL badge, and the runner counts them as skipped only through the Result-cell fallback.
- **suggested_action:** Add one sentence to the crawl comment about the out-of-folder throw. Reword the bullet to say that current harness copies render a SKIPPED badge, while older copies show a FAIL badge with a SKIPPED Result and are counted through the runner's fallback.
- **resolved_by:** 

## FIND-SPRINT-022-14
- **source:** SPRINT-022 (sprint-code-reviewer)
- **type:** improvement
- **severity:** medium
- **status:** open
- **location:** scripts/golden/golden.mjs:205-210 (main catch block)
- **description:** Failed-run restore hint now recommends discarding changes the run did not make. Since staged capture, a failed `capture`/`check` throws before `emptyDir(SNAP)`, so the snapshots stay untouched. The tree can be dirty in the catch block in only two cases: (a) uncommitted snapshot changes made before the run, such as an intentional recapture not yet committed, or (b) a failure inside the final `emptyDir`/`fs.cp`. In case (a) the CLI still prints the destructive command:
- **suggested_action:** In capture(), set a flag such as `ctx.snapTouched = true` right before `await emptyDir(SNAP)`. Print the restore hint in main()'s catch only when that flag is set. Otherwise print 'snapshots were not modified by this run'. Alternatively, record `git status --porcelain` for the snapshots before capture and print the hint only if it changed. Update the CODE-PATTERNS.md golden bullet and add a CHANGELOG line.
- **resolved_by:** 



    if (o.cmd !== 'harness') {
      const st = git(['status', '--porcelain', '--', 'scripts/golden/snapshots']);
      if (st.stdout && st.stdout.trim()) console.error('restore with: git checkout -- scripts/golden/snapshots && git clean -fd scripts/golden/snapshots');

`git clean -fd` also deletes untracked new case folders, such as the new sweetJamesTransactional* snapshots before 40e4af1. Agents and users act on this output. CODE-PATTERNS.md ("The same hint is printed when a failed run (exit 2) left the snapshot tree dirty") and the TASK-080 CHANGELOG line describe this as if the run had caused the dirt.

Suspected tasks: TASK-080

## FIND-SPRINT-022-15
- **source:** SPRINT-022 (sprint-code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/editor.js:2178-2197 (import('./dev/harness.js') .catch row)
- **description:** The import-failure row hand-rolls harness row markup, an undocumented exception to the row-renderer rule. CODE-PATTERNS.md (renderHarnessRows/renderPredicateFixtures bullet) says: "A new harness section must call one of these three — never hand-roll <h3> or row markup." TASK-080's catch builds `.harness-row.fail > .harness-row-label > span + .harness-badge` and `.harness-field` by hand in production code. It has to: harness.js failed to load, so its renderers cannot be imported. That row is now a third producer of the DOM contract that scripts/golden/runner.js parses, after renderHarnessRows and renderPredicateFixtures. The runner reads `.harness-row-label > span:first-child` for labels (TASK-080), `.harness-badge` and the `Result:` field for SKIPPED, and a ' -> ' label to settle. If a later change to the row shape in harness.js is not mirrored in editor.js, this row stops being counted or settled correctly, and no harness row or unit test covers its shape (it only renders when the harness itself is absent).
- **suggested_action:** In the CODE-PATTERNS.md harness-row bullet, add one sentence naming the editor.js import-failure row as the only allowed hand-rolled row, and list the DOM contract runner.js depends on: `.harness-row.{pass|fail}`, `.harness-row-label > span:first-child` label, `.harness-badge`, and a `.harness-field` with a `Result:` strong. Put a matching comment next to renderPredicateFixtures in js/dev/harness.js, so a shape change updates all three producers together.
- **resolved_by:** 


Suspected tasks: TASK-080 (row), TASK-079/TASK-080 (shared harness.js row contract)

## FIND-SPRINT-022-16
- **source:** SPRINT-022 close (TASK-078 decision)
- **type:** bug
- **severity:** low
- **status:** open
- **location:** js/partner.js pnCollectDisclaimerHits
- **description:** FIND-SPRINT-014-10 (an inline disclaimer span inside a footer td carries the whole cell, including unrelated Sweet James footer text such as copyright lines) was dropped from TASK-078 before merge. Its inline-carry rule truncated <td><strong>Attorney Advertising.</strong> Prior results...</td> to the <strong> lead-in. Whole-cell carry restored in 20d67b5; a harness row now pins the full-sentence carry.
- **suggested_action:** If revisited, carry the inline element alone only when the rest of the cell up to the nearest <br> or the cell edge is visually empty, and keep the styled-lead-in harness row passing.
- **resolved_by:** 
