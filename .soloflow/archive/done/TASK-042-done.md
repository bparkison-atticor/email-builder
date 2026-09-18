---
id: TASK-042
status: done
summary: "PHONE_REGEX leading boundary unioned (\\b | (?<!\\w)) so auto-linked phone numbers no longer orphan a leading ( or + outside the anchor"
executor_loops: 2
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
investigation_confidence: high
---

# TASK-042 — Done

## What was wrong

`PHONE_REGEX` began with `\b`. The reported symptom was that `Call (555) 123-4567 now.` auto-linked only `555) 123-4567`, leaving the opening `(` as an unstyled, unclickable text node in front of the `<a>`. The same defect dropped a leading `+` from E.164-style numbers and degraded that href to `tel:15551234567`.

## What shipped

Leading boundary changed from `\b` to the union `(?:\b|(?<!\w))`:

```js
const PHONE_REGEX = /(?:\b|(?<!\w))(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g;
```

Everything after the leading assertion is byte-identical to the original — the mandatory `[\s.-]` separators, the trailing `\b`, and the optional country-code group are untouched. `autoLinkPhones()` itself was never changed; it was correct all along and faithfully reproduced whatever boundary the regex reported.

User-visible side effect: `+`-prefixed numbers now emit `href="tel:+15551234567"` instead of `tel:15551234567`. Correct E.164; `tel:` was already in `LINK_SCHEME_ALLOWLIST`.

## Why it took two executor loops

Round 1 (`2601e79`) used `(?<!\w)` alone, per the plan. The plan's stated root cause was only half of `\b`'s contract: `\b` asserts a word/non-word transition in *either* direction, so it already succeeded at a `(`/`+` abutting a word character and failed only when one was preceded by whitespace or start-of-string. `(?<!\w)` is strictly narrower in that shape, so round 1 fixed the reported cases while regressing `Phone(555) 123-4567` and `Tel+1-555-123-4567` — reintroducing the same orphaned-paren symptom for space-less copy.

The shadow-verifier caught this and logged FIND-SPRINT-010-44. The orchestrator confirmed it by probe and took it back to the user, who chose to correct it rather than queue it. Round 2 (`882f72e`) unioned both assertions. Verified never worse than either predecessor across a 3,168-input generated differential, and inventing no matches that overlap neither.

## Commits

- `2601e79` — round 1: `\b` -> `(?<!\w)` (superseded by `882f72e`)
- `882f72e` — round 2: union both assertions; resolves FIND-SPRINT-010-44
- `196da2b` — three false-positive guard fixtures (test-writer)
- `9d37449` — CHANGELOG accuracy corrections; resolves FIND-SPRINT-010-46

## Regression coverage

Seven `RICHTEXT_PARITY_FIXTURES` entries, all proven load-bearing by counterfactual rebuild (the harness was re-run against deliberately mutated regexes; every fixture fails against the mutation it guards):

| fixture | guards | killed by |
|---|---|---|
| `Call (555) 123-4567 now.` | parenthesized, space-preceded | original `\b` |
| `Call +1 (555) 123-4567 now.` | `+1` E.164, space-preceded | original `\b` |
| `Phone(555) 123-4567` | parenthesized, word-abutting | round-1 `(?<!\w)` |
| `Tel+1-555-123-4567` | `+`, word-abutting | round-1 `(?<!\w)` |
| `Order 4567890123 shipped.` | bare 10-digit stays unlinked | separators made optional |
| `Ref x555-123-4567 here.` | mid-token stays unlinked | leading assertion removed |
| `Call (555)123-4567 now.` | out-of-scope no-separator gap stays unmatched | separators made optional |

Final verification: live Ctrl+Shift+T harness at HEAD via headless Chrome + CDP — **203 rows, 203 PASS, 0 FAIL**, 18 sections populated, no page exceptions.

## Deliberately not done

- **Balanced-paren alternation** — user declined at the confirmation gate. `(555 123-4567` still pulls the lone `(` into the anchor.
- **The `(555)123-4567` no-separator gap** — pre-existing, out of scope, and now pinned by a fixture so a future change cannot "fix" it silently without noticing it was deliberate.

## Open findings from this task

- **FIND-SPRINT-010-45** (improvement, low) — undocumented minimum-browser floor. The union still contains a lookbehind (ES2018, Safari 16.4+). Pre-existing: `index.html` already used `(?<!\{)` before this task, so this adds a second use rather than a new floor. Relevant because `EmailBuilder-Mac/Email Builder.command` hands the app to the macOS default browser.
- **FIND-SPRINT-010-47** (claude-md, medium) — process lesson: the extra loop happened because the plan asserted a language-semantics claim as root cause, and the probe matrix was built only from the bug report, so it could prove the bug fixed but not that nothing else broke. Suggests requiring differential old-vs-new verification for any matching predicate (regex, boundary assertion, sanitizer, comparator).
- **FIND-SPRINT-010-48** (anti-pattern, medium) — the Ctrl+Shift+T harness reports its own degradation as a single row rendered through the *FAIL* path with the text `SKIPPED — serve over http://`. Over `file://`, or from a serving root where the doc sources 404, the documentation-anchor-drift section collapses from 39 rows to 1 and the run silently reports 164 rows instead of 203. Both read as "all PASS" to a careless tally. This actually bit the test-writer during this task: its run never exercised the anchor-drift guards, including the one for `function autoLinkPhones`.
