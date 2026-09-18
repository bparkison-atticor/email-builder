---
id: TASK-042
idea: inline
status: approved
created: 2026-09-18T00:00:00Z
files_owned:
  - index.html
  - EmailBuilder-Mac/index.html
  - CHANGELOG.md
  - CODE-PATTERNS.md
files_readonly: []
acceptance_criteria:
  - criterion: "Reproduction steps no longer trigger the bug"
    verification: "Pure-function probe: PHONE_REGEX.exec('Call (555) 123-4567 now.') returns match '(555) 123-4567' starting at index 5 (was '555) 123-4567' at index 6). Exported HTML for that input wraps the full '(555) 123-4567' inside the <a> with no orphaned '(' before the tag."
  - criterion: "Leading + is no longer orphaned on E.164-style numbers"
    verification: "PHONE_REGEX.exec('Call +1 (555) 123-4567 now.') returns match '+1 (555) 123-4567' starting at index 5; resulting href is tel:+15551234567."
  - criterion: "Regression test exists and passes"
    verification: "New RICHTEXT_PARITY_FIXTURES entries in index.html (~line 3436-3449) covering the parenthesized and +1 forms; Ctrl+Shift+T self-test panel reports all fixtures PASS."
  - criterion: "No false-positive auto-linking regression"
    verification: "PHONE_REGEX still produces no match for a bare 10-digit run '4567890123' and does not start a match mid-token in 'x555-123-4567'. Existing dash fixture 'Call 555-123-4567 now.' still passes byte-identically."
  - criterion: "Mac bundle snapshot stays in sync"
    verification: "EmailBuilder-Mac/index.html contains the identical corrected PHONE_REGEX line; diff of the two files shows no divergence in autoLinkPhones/PHONE_REGEX."
  - criterion: "Word-abutting numbers are not regressed (AMENDED round 2)"
    verification: "PHONE_REGEX.exec('Phone(555) 123-4567') returns '(555) 123-4567' at index 5, and PHONE_REGEX.exec('Tel+1-555-123-4567') returns '+1-555-123-4567' at index 3. Both were handled correctly by the ORIGINAL \\b pattern and must not regress."
  - criterion: "Docs ship with the behavior change"
    verification: "Dated CHANGELOG.md entry noting the fix AND the intentional href change for +-prefixed numbers; CODE-PATTERNS.md autoLinkPhones entry records the leading-\\b trap."
depends_on: []
estimated_complexity: low
---

# Bugfix: Auto-linked parenthesized phone numbers leave the opening `(` outside the anchor

## Bug Summary

When body copy contains a phone number written in the common US parenthesized form `(555) 123-4567`, the auto-linker wraps only `555) 123-4567` in the `<a href="tel:...">` anchor. The opening `(` is left behind as a bare text node immediately before the anchor, so the exported MJML/HTML renders as `Call (<a href="tel:5551234567" ...>555) 123-4567</a> now.` — a visually orphaned, unclickable, unstyled paren. The `href` itself is correct (`tel:5551234567`), because `phoneDigits()` strips non-digits; only the anchor's visible text is truncated.

## Root Cause

`PHONE_REGEX` at `index.html:1559` is:

```js
const PHONE_REGEX = /\b(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g;
```

The leading `\b` is the fault. In JavaScript, `\b` at the start of a match asserts a word/non-word transition, which means the match must begin on a word character. `(` is not a word character, so the engine cannot start a match at the `(`; it advances one position and starts at the `5`, and `\(?` (which is optional) simply matches nothing. The `\)?` later in the pattern still consumes the closing `)`, producing the asymmetric match `555) 123-4567`.

`autoLinkPhones()` (`index.html:1561-1601`) then does exactly what it is told: at lines 1584-1585 it emits `text.slice(lastIdx, m.index)` as a plain text node — that slice is what contains the stray `(` — and at line 1592 sets `a.textContent = m[0]`, which is the truncated match. The fragment replaces the original text node at line 1599, and `richTextToMjText()` serializes it at `index.html:1767`.

Probe results against the current regex:

| input | current match | start idx |
|---|---|---|
| `Call (555) 123-4567 now.` | `555) 123-4567` | 6 (the `(` at 5 is orphaned) |
| `Call 555-123-4567 now.` | `555-123-4567` | 5 (correct) |
| `Call +1 (555) 123-4567 now.` | `1 (555) 123-4567` | 6 (the `+` at 5 is orphaned) |
| `Call +1-555-123-4567 now.` | `1-555-123-4567` | 6 (the `+` is orphaned) |

The same `\b` defect therefore also drops a leading `+` from E.164-style numbers — same root cause, second visible manifestation, and it additionally degrades the `href` (`tel:15551234567` instead of `tel:+15551234567`).

## Reproduction

Pure-function repro (fastest, read-only):

```
node -e "const R=/\b(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g; console.log(R.exec('Call (555) 123-4567 now.'))"
```

→ match `555) 123-4567` at index 6. After the fix it must return `(555) 123-4567` at index 5.

Manual UI repro:
1. Serve the app (`python -m http.server 8080 --bind 127.0.0.1`) and open `index.html`.
2. In either body-copy Quill editor, type: `Call (555) 123-4567 now.`
3. Copy/inspect the generated HTML.
4. Observed: `Call (<a href="tel:5551234567" style="color:#0000ee;text-decoration:underline;" data-autolinked="phone">555) 123-4567</a> now.`
   Expected: the whole `(555) 123-4567` inside the anchor.

Harness repro: press Ctrl+Shift+T (`index.html:5106`) to run the self-test panel after adding a `RICHTEXT_PARITY_FIXTURES` entry with `html: '<p>Call (555) 123-4567 now.</p>'`. It FAILS against the current regex.

## Implementation Steps

The user has already made two scope decisions at the confirmation gate — follow them exactly:
- **Use the negative-lookbehind form**, not the relocated-`\b` fallback.
- **Refresh the Mac bundle snapshot** in the same commit.
- **Do NOT** add balanced-paren alternation (explicitly declined; out of scope).

1. **Fix the regex** in `index.html` at line 1559. Replace the leading `\b` with a negative lookbehind for a word character, leaving every other part of the pattern — including the trailing `\b` and the mandatory `[\s.-]` separators — byte-identical:

   ```js
   const PHONE_REGEX = /(?<!\w)(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g;
   ```

2. **Update the comment block** immediately above (lines 1555-1558) to record why the assertion is a lookbehind rather than `\b` — one added sentence, e.g. that a leading `\b` would force the match to start on a word character and so would exclude a leading `(` or `+`. Keep the existing separator-rationale sentences intact.

3. **Verify the pure-function behavior** with a `node -e` probe covering all six cases before touching anything else. Required results:

   | input | expected match | expected start idx |
   |---|---|---|
   | `Call (555) 123-4567 now.` | `(555) 123-4567` | 5 |
   | `Call +1 (555) 123-4567 now.` | `+1 (555) 123-4567` | 5 |
   | `Call +1-555-123-4567 now.` | `+1-555-123-4567` | 5 |
   | `Call 555-123-4567 now.` | `555-123-4567` | 5 (unchanged) |
   | `Order 4567890123 shipped.` | `null` (no match) | — |
   | `Ref x555-123-4567 here.` | `null` (no match) | — |

   If any row disagrees, stop and re-derive the pattern before proceeding.

4. **Add regression fixtures** to `RICHTEXT_PARITY_FIXTURES` in `index.html` (~lines 3436-3449), immediately after the existing `'Byte-parity: plaintext phone auto-link'` entry. Two new entries:
   - `label: 'Byte-parity: parenthesized phone auto-link keeps leading ( inside anchor (TASK-042)'`, `html: '<p>Call (555) 123-4567 now.</p>'`
   - `label: 'Byte-parity: +1 phone auto-link keeps leading + inside anchor (TASK-042)'`, `html: '<p>Call +1 (555) 123-4567 now.</p>'`

   **Do not hand-write the `expected` literals.** Derive them by actually running the transform (extract the relevant pure functions into a scratch probe under the scratchpad directory, or run the Ctrl+Shift+T harness and copy the actual output). `SPRINT-010-findings.md:155` records that hand-edited parity literals drift. The expected shapes, for sanity-checking only, are `...>Call <a href="tel:5551234567" style="color:#0000ee;text-decoration:underline;" data-autolinked="phone">(555) 123-4567</a> now.</p>...` and `...href="tel:+15551234567"...>+1 (555) 123-4567</a>...` — matching the existing dash fixture's `mj-text padding="0 0 14px 0"` wrapper and indentation exactly.

5. **Confirm the existing dash fixture still passes byte-identically.** `'Byte-parity: plaintext phone auto-link'` (`Call 555-123-4567 now.`) must not change at all. Also confirm the manual-link fixture (`data-link-type="phone"`, TASK-037) is untouched — `applyLink` does not consult `PHONE_REGEX`.

6. **Refresh the Mac bundle snapshot.** Copy the corrected root `index.html` over `EmailBuilder-Mac/index.html` per the CLAUDE.md manual-refresh convention, then diff the two to confirm they are byte-identical (or, if they were already divergent before this change, confirm the only newly-introduced difference is none — i.e. the regex line and fixture block now match). Report any pre-existing divergence rather than silently masking it.

7. **Add a dated CHANGELOG.md entry** (today's date, 2026-09-18) under the appropriate heading. It must state both the fix and the intentional side effect: `+`-prefixed numbers now produce `tel:+15551234567` instead of `tel:15551234567`. That is correct E.164 and `LINK_SCHEME_ALLOWLIST` already permits `tel:` (`index.html:2477-2480`), but it is a user-visible output change.

8. **Update the `autoLinkPhones` / `PHONE_REGEX` entry in CODE-PATTERNS.md** (~lines 45-50) with a one-line gotcha: a leading `\b` blocks matches from starting at `(` or `+`; use a `(?<!\w)` lookbehind. Keep it terse and do not disturb the existing `/g` `lastIndex` note.

9. **Do not break the doc-anchor guard.** `index.html:3814-3827` greps for the literal `` function autoLinkPhones ``. That function declaration must survive verbatim. Run Ctrl+Shift+T (or reason through the guard) to confirm no anchor drift.

### Invariants — do not violate

- **Do not relax the separator requirement.** The mandatory `[\s.-]` between the 3-3-4 groups is deliberate (comment at `index.html:1556-1558`): it is what stops order IDs and account numbers from being auto-linked.
- **`href` construction stays routed through `phoneDigits()`** (`index.html:1540-1542`, used at line 1589). Do not hand-roll stripping at the call site.
- **Anchor attribute order and values are byte-significant.** `data-autolinked="phone"` and `style="color:#0000ee;text-decoration:underline;"` are asserted verbatim by the parity fixtures; do not reorder or restyle.
- **Stateful-regex discipline unchanged.** `PHONE_REGEX.lastIndex = 0` must still be reset before every `.test()` and `.exec()` loop (lines 1567, 1581).
- **`autoLinkPhones()` splice loop needs no change.** It is correct; the fault is entirely in the match boundary the regex reports.
- **Out of scope:** balanced-paren alternation (user declined) and the pre-existing `(555)123-4567`-with-no-separator gap. Do not fix either. If either seems tempting, log it as a finding instead.

## Acceptance Criteria

1. **Reproduction no longer triggers.** `PHONE_REGEX.exec('Call (555) 123-4567 now.')` returns `(555) 123-4567` at index 5. PASS = the full parenthesized number is inside the `<a>`; FAIL = any orphaned `(` remains before the anchor tag.
2. **Leading `+` no longer orphaned.** `PHONE_REGEX.exec('Call +1 (555) 123-4567 now.')` returns `+1 (555) 123-4567` at index 5 and the emitted `href` is `tel:+15551234567`. PASS = both; FAIL = either the `+` sits outside the anchor or the href drops it.
3. **Regression test exists and passes.** Two new `RICHTEXT_PARITY_FIXTURES` entries in `index.html` covering the parenthesized and `+1` forms, with `expected` literals derived from actual output. PASS = Ctrl+Shift+T reports every fixture PASS; FAIL = any fixture fails or the literals were hand-written.
4. **No false-positive regression.** `4567890123` and `x555-123-4567` still produce no match; the existing dash fixture passes byte-identically. PASS = all three hold; FAIL = any new match appears or the dash fixture's expected literal had to change.
5. **Mac bundle in sync.** `EmailBuilder-Mac/index.html` carries the identical corrected regex and fixtures. PASS = diff shows no divergence in the touched regions; FAIL = the snapshot still carries the defective `\b`.
6. **Docs shipped in the same commit.** Dated CHANGELOG.md entry covering the fix and the `tel:+1...` href change, plus the CODE-PATTERNS.md gotcha line. PASS = both present; FAIL = either missing.

---

## Amendment — Round 2 (regression correction)

Round 1 shipped `(?<!\w)` as commit `2601e79`. The shadow-verifier caught, and the orchestrator independently confirmed, that this **regressed two inputs the original `\b` pattern handled correctly**. The plan's round-1 premise — that `\b` "requires the match to begin on a word character" — was only half of `\b`'s contract: `\b` asserts a word/non-word transition in *either* direction, so it already succeeded at a `(` or `+` that directly abuts a word character. `(?<!\w)` is strictly narrower in exactly that shape.

Measured regression introduced by `2601e79`:

| input | original `\b` | shipped `(?<!\w)` | required (union) |
|---|---|---|---|
| `Phone(555) 123-4567` | `(555) 123-4567` @5 ✅ | `555) 123-4567` @6 ❌ | `(555) 123-4567` @5 |
| `Tel+1-555-123-4567` | `+1-555-123-4567` @3 ✅ | `1-555-123-4567` @4 ❌ | `+1-555-123-4567` @3 |

This reintroduces the reported bug for copy with no separator before the paren, so the user chose to correct it now rather than queue it.

### Amended implementation steps

A1. **Union the two assertions** in `index.html` (line ~1562) and in `EmailBuilder-Mac/index.html`. Everything after the opening assertion stays byte-identical:

```js
const PHONE_REGEX = /(?:\b|(?<!\w))(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g;
```

A2. **Correct the comment block** above it. The round-1 comment states the `\b`-blocks-`(` rationale as if `\b` were purely a start-on-word-character assertion. Rewrite that sentence to be accurate: `\b` alone fails only when the `(`/`+` is preceded by whitespace or start-of-string (non-word to non-word is no transition), and the lookbehind alone fails only when it abuts a word character — so the alternation is needed to cover both. Keep the existing separator-rationale sentences intact.

A3. **Verify the full probe matrix.** All six original rows from step 3 must still hold, PLUS the two amended rows above, PLUS the three false-positive rejections must remain `null`: `Order 4567890123 shipped.`, `Ref x555-123-4567 here.`, and `Call (555)123-4567 now.` (the deliberately out-of-scope no-separator gap — it must stay unmatched).

A4. **Add two more regression fixtures** to `RICHTEXT_PARITY_FIXTURES`, alongside the two added in round 1, covering the word-abutting forms:
   - `label: 'Byte-parity: phone auto-link keeps ( inside anchor when abutting a word (TASK-042)'`, `html: '<p>Phone(555) 123-4567</p>'`
   - `label: 'Byte-parity: phone auto-link keeps + inside anchor when abutting a word (TASK-042)'`, `html: '<p>Tel+1-555-123-4567</p>'`

   Same rule as round 1: derive the `expected` literals from actual output, do not hand-write them.

A5. **Re-run the full Ctrl+Shift+T harness.** All rows must pass, including the four TASK-042 fixtures and the untouched dash fixture.

A6. **Refresh the Mac bundle snapshot again** so it stays byte-identical to the root `index.html`.

A7. **Amend the CHANGELOG entry** from round 1 rather than adding a second dated entry — the two commits are one user-visible change. It should describe the final union behavior, not the intermediate lookbehind.

A8. **Correct the CODE-PATTERNS.md gotcha line** from round 1. As written it records the half-truth that a leading `\b` blocks `(`/`+`. It must instead record the accurate trap: `\b` alone misses a `(`/`+` preceded by whitespace, `(?<!\w)` alone misses one abutting a word character, so the assertion is the alternation of both.

A9. **Commit as a follow-up** (`fix(TASK-042): ...`), touching only the four owned files.

### Amended acceptance criterion

7. **No word-abutting regression.** `Phone(555) 123-4567` → `(555) 123-4567` at index 5; `Tel+1-555-123-4567` → `+1-555-123-4567` at index 3. PASS = both, with all six original rows and all three false-positive rejections still holding; FAIL = any row disagrees.
