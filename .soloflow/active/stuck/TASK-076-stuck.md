---
id: TASK-076
sprint: SPRINT-022
epic: null
status: stuck
reason: executor_retry_max (3) exhausted; round-4 verifier NEEDS_CHANGES (security bypass)
executor_loops: 3
code_review_rounds: 0
last_commit: 6eea39f
---

# TASK-076 stuck: `{{`-prefix bypass in `sanitizeLinkUrl`

## State on the run branch

Eight TASK-076 commits are on `soloflow/run-20261111-093215-SPRINT-022`:
1850816, 72c0f76, 0cb4a4b, a13b76f, 606e7ea, 0eb22b0, 5b1cce5, 6eea39f.

- **Compared with the task base `a0ea06a`,** every behavior change takes a value that came back unchanged and makes it return `'#'`. Nothing went from `'#'` back to passing.
- **Snapshot hrefs:** 1,162 hrefs in 217 snapshot files, 69 distinct values. Old and new code return the same result for all of them.
- **Offline tests:** `node --test scripts/golden/*.test.mjs` passes 80 of 80.
- **Not run (Edge unavailable in the session):** `golden.mjs check` and `golden.mjs harness`.

The code is safer than the base, but not complete. Decide whether to keep these commits, finish them, or revert before merge.

## What was tried

| Round | Approach | Verifier result |
|---|---|---|
| 1 | Plan as written: 4 ordered token-strip regexes | 5 bypasses: brace inside a short comment, string or `[...]` segment |
| 2 | + short-comment pattern; reject leftover `{{`; strip whitespace after tokens | 7 bypasses: `}}` inside strings or segments; Unicode whitespace stripped by `~` |
| 3 | String/segment-aware bodies; strip all of `\s`; reject on any leftover brace | 6 bypasses (`{{!` inside a string re-paired by sequential passes) + exponential ReDoS |
| 4 | One global alternation with atomic string/segment matching | 7 bypasses: a long comment whose closing `--}}` overlaps its opening `!--` |

Fuzz of rounds 3–4 against real Handlebars 4.7.8 (about 1.18M inputs) found 0 bypasses. The round-4 bypass was found by reading the lexer rule, not by fuzzing.

## Open defect 1: long-comment overlap (one-line fix, tested by the verifier)

- **Bypass:** `{{!--}}javascript:alert(1)//--}}`, plus `{{!---}}`, `{{~!--}}` and `{{!--~}}` variants. The sanitizer returns these unchanged, and Handlebars renders them as `javascript:alert(1)//--}}`.
- **Cause:** the lexer rule `[\s\S]*?--(~)?\}\}` lets the closing `--` overlap the opening `!--`. The probe alternative requires a second `--`.
- **Fix:** in `js/helpers.js`, around line 20, change ``String.raw`\{\{~?!--[\s\S]*?--~?\}\}` `` to ``String.raw`\{\{~?!(?=--)[\s\S]*?--~?\}\}` ``. The verifier tested this on a scratch copy. All 7 bypasses return `'#'`, and adv.mjs, fuzz.mjs and fuzz2.mjs report 0 bypasses.
- **Tests:** add deny assertions for `{{!--}}javascript:alert(1)//--}}`, `{{!---}}javascript:alert(1)//--}}` and `{{~!--}}javascript:alert(1)//--}}`.
- **Docs:** in the CHANGELOG, change "two new `node:test` cases" to three and add the `{{!--}}` shape to the list of inputs whose result changes. In the helpers.js comment, note that the closing `--` can overlap the opener.

## Open defect 2: block helpers hide a prefix (design decision needed, FIND-SPRINT-022-3)

Each of these passes unchanged and renders `javascript:alert(1)`. Some do so with no data at all:
- `{{#if false}}/{{/if}}javascript:alert(1)`
- `{{#unless true}}/{{/unless}}javascript:alert(1)`
- `{{#*inline "q"}}/{{/inline}}javascript:alert(1)`
- `{{#if a}}https://{{else}}javascript:alert(1)//{{/if}}`

The base also passed all of these, so this is not a regression. Stripping tokens cannot tell what a block will render.

**Needs a rule.** Three options:
- (a) Reject any value containing block or inline tokens (`{{#`, `{{^`, `{{else`, `{{/`) unless the text left after stripping already starts with an allowlisted scheme.
- (b) Render the value with Handlebars against test data, or against empty and truthy contexts, and check every rendering.
- (c) Accept the risk and document it. The CHANGELOG/ARCHITECTURE line "text around a token is checked like any other href" currently claims more than the code does.

Option (a) needs a check against real hrefs: `{{#if a}}https://a.com{{else}}https://b.com{{/if}}` must keep passing.

## Other residuals

- **Quadratic regex time (FIND-SPRINT-022-4, low):** repeated unclosed openers such as `{{x [`, `{{x '["` and `{{!-- ` take about 4–6 s at 32,000 repetitions. Hrefs under 2 KB take under 1 ms. A length cap, such as any href over 8 KB becoming `'#'`, would bound it.
- **Plan AC2 grep:** the plan greps for `HANDLEBARS_TOKEN_PATTERNS`. The final code uses `HANDLEBARS_TOKEN_RE` because of the round-3 single-alternation requirement. Update the plan if it is re-run.
- **Deferred checks:** run `node scripts/golden/golden.mjs check`, which should print "Golden check clean.", and `node scripts/golden/golden.mjs harness`, which should report fail 0, skip 0 and total = previous + 6, on a machine where headless Edge works.

## Evidence scripts (session scratchpad, not committed)

C:\Users\brand\AppData\Local\Temp\claude\1ff9da8a692dd8c8\fcd8f2f3-e30b-4e82-8deb-72809e8c702e\scratchpad\
- `hbdl\handlebars.js`: a copy of Handlebars 4.7.8
- `diff-sanitize.mjs`, `diff-r2.mjs`: differentials
- `fuzz.mjs`, `ver3\fuzz2.mjs`, `adv.mjs`: fuzzers
- `redos-final.mjs`: ReDoS timing
- `ver4\b1.mjs`: long-comment bypass
- `ver4\b2.mjs`: block-helper bypass
- `ver4\fix\js\helpers.js`: patched copy with the one-line fix

This folder is session-temporary, so copy anything worth keeping.

## Lesson (FIND-SPRINT-022-1, -2, -5)

A regex modelling a third-party template grammar has to be checked against the real library, not only old-vs-new. Sequential passes are not a lexer. Each round of hand-derived patterns missed a shape the lexer accepts.
