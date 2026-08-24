---
sprint: SPRINT-010
visual_mobile: not_applicable
visual_web:    not_applicable
regressions_count: 0
flows_tested: 0
flows_deferred: 0
---

# SPRINT-010 Sprint Verification

- **Verdict:** PASS — no cross-task regressions. Safe to proceed to human review.
- **Run branch:** `soloflow/run-20260824-111552-SPRINT-010`
- **HEAD:** `a8f218911bb56076fc15f1d813e7cde90d4cc396`
- **Base SHA:** `2aa019bcd330ac61c403a8e63b33a95413906f23`
- **Tasks in scope (8):** TASK-034, TASK-035, TASK-036, TASK-037, TASK-038, TASK-039, TASK-040, TASK-042
- **Sprint diff vs base:** `index.html` +1072/-408, plus all four docs (`ARCHITECTURE.md`, `CHANGELOG.md`, `CODE-PATTERNS.md`, `README.md`)

## Integration Tests

Delegated to the integration-tester agent (real-browser Playwright driver, app served over
`http://127.0.0.1:8080` via `python -m http.server`; Playwright resident in the OS temp
scratchpad, never the repo).

| Area | Result | Evidence |
| --- | --- | --- |
| Syntax check | PASS | `node --check` clean on the extracted module script body |
| Live harness sweep at HEAD | PASS | **196 rows / 18 sections / 0 fail** — matches the expected baseline exactly |
| Full-app E2E smoke (single session) | PASS | All payload assertions passed (below) |
| Console / page errors | PASS | Zero console errors, zero warnings, zero page errors across both the harness run and the E2E smoke |
| Section inventory vs base | PASS | No harness section lost; additions only |
| Working tree cleanliness | PASS | `git status --porcelain` empty — no repo file modified by verification |

### E2E smoke coverage

One continuous browser session exercising the sprint's whole interaction surface: pick a brand
template, type body copy with bold, italic, typed bullets, a URL link and a phone link created
through the link dialog, set CTA text, destination and microcopy containing italic, enable
Test data with `{{Client.FirstName}}` in both the preheader and the body, open and close the
link dialog inside the 50ms window (pending-focus-timer cancel path), open Ctrl+Shift+T
mid-session and let it complete then close it, then Copy HTML.

Payload assertions, all PASS:

- No `ql-cursor` substring and no U+FEFF characters in the compiled output.
- The body `tel:` anchor carries **no** `target=` and **no** `rel=` attribute.
- The CTA button anchor retains `target="_self"`.
- `{{Client.FirstName}}` tokens behave correctly in both the preheader and the body.
- No legitimate href was rewritten to `#` — the http URL link and the `tel:` link both survived
  with their original hrefs.

### Cross-task seam probes

- **(a) TASK-039 cleaner vs TASK-037 phone fixtures — PASS.** The wrapper-collapse regex requires
  the close tag to immediately follow the open tag, so a populated anchor with attributes
  (`<a href="tel:5551234567" target="_blank" rel="noopener">call</a>`) can never match. Confirmed
  statically and live.
- **(b) TASK-040 attribution vs TASK-039 cleaner — PASS on the seam, but surfaced a TASK-040
  scope gap.** The two never interfere: the `TEMPLATE_ERROR_SOURCES` getters read
  `root.innerHTML` concatenated with `getText()` raw, and never route through
  `stripQuillEmptyParagraphs`. The banner renders exactly once. See the non-regression finding
  below for the scope gap.
- **(c) TASK-042 prodSrc split vs every anchor added by TASK-035..040 — PASS.** The anchor-drift
  guard section is green in the live sweep, which means all 30 doc needles resolve against
  production-only source, both split-proof sentinels hold, the bounds self-check passes, and the
  `createModuleToggle('` floor of 4 is met.
- **(d) TASK-034 guard finally vs TASK-036 sanitizer — PASS.** After the mid-session harness run,
  no link modal is left visible and `linkDestination.value` is restored to its pre-harness value.
  Statically confirmed: `closeLinkModal()` is the first statement in the guard's finally block, so
  `linkFocusTimer` is cleared and `ownerEditor` / `ownerRange` nulled even if `handler()` throws.
  Focus hand-off to `#testHarnessClose` correctly lives in the Ctrl+Shift+T keydown handler
  (`index.html:5092`), after `panel.classList.add('visible')` — the only point at which the
  `focus()` can take effect, since `renderTestHarness()` runs while the panel is still hidden.

## Regressions requiring attention

**None.** No cross-task regression was found. No task's changes degraded another task's behavior,
and nothing that worked at the base SHA works less well at HEAD.

### Non-regression finding (TASK-040) — scope call for the human, not a blocker

`attributeTemplateError` never attributes **unclosed-block** errors for realistic token lengths.

- **Mechanism:** Handlebars truncates its parse-error source excerpt to roughly 20-23 characters
  ending at the error position. For any source longer than that, the leading `{{` is chopped off.
  `{{#if Client.FirstName}}` is 24 characters — as is essentially every token in the shipped brand
  templates. The needle regex at `index.html:2183` requires a literal `{{`, so it returns `null`
  and the function falls through to the neutral `'Template'` at `index.html:2184`.
- **Why it stayed green all sprint:** short synthetic tokens (`{{#if x}}`) fit inside the excerpt
  and attribute correctly, and those are what TASK-040's harness fixture and live probes used.
- **Classification: not a regression — new-feature underdelivery, scoped to TASK-040.**
  Pre-sprint, `humanizeTemplateError` took no `field` argument and every banner read
  `Template: ...`. Post-TASK-040, an unclosed-block error on a realistic token still reads
  `Template: ...` — byte-identical to base behavior. The change is a strict superset: some error
  shapes now attribute correctly, none got worse.
- **Severity is bounded by design.** The failure mode is a neutral decline, never a wrong-field
  pointer. That is the documented contract — the function is deliberately biased toward giving
  up, and zero matches falls back to `'Template'` on purpose, because a wrong field name sends the
  marketer hunting in a field with no error in it. The shipped docs, corrected during TASK-040's
  verify round, do not overpromise.
- **What it does cost:** the feature's headline value — pointing the marketer at the right field —
  does not fire for the single most common real error shape. That is a "did this task meet its
  goal" question rather than a defect, which is why it is routed to the human rather than reopened
  as a regression.
- **Overlaps open findings** FIND-SPRINT-010-24 (real unclosed blocks are EOF-shaped; the
  `CLOSE_BLOCK` branch is dead — high) and FIND-SPRINT-010-26 (synthetic fixture strings mask real
  message shapes). All three share a root cause: fixtures were built from hand-written message
  strings rather than from messages a real Handlebars compile actually emits.
- **Suggested fix direction:** parse the truncated excerpt tail (match a partial token suffix and
  search the fields by suffix), or extract the block name from the `Expecting` line, which names
  the unclosed block.
- **Logged to:** `.soloflow/human-review-queue.md`, `decisions` bucket, task TASK-040, severity
  medium, level `goal_backward`.

### Non-blocking notes (pre-existing / environmental — not sprint regressions)

1. **Pre-existing.** Opening the link dialog twice in quick succession without repositioning the
   cursor re-targets the first link's range. This is the original TASK-001 selection-expansion
   logic in `openLinkModal`, untouched by this sprint.
2. **Environmental / test methodology.** A naive direct-children DOM scrape undercounts the
   anchor-guard section's rows, which are nested and rendered asynchronously. This affects how a
   driver script must count rows; it is not an app defect. Recorded so the next automation pass
   does not re-derive it.

## Recommendation

Proceed to human review. The sprint is internally consistent: the full harness is green at its
expected 196/18/0, the end-to-end interaction surface the sprint touched behaves correctly in a
real browser with a clean console, and all four explicitly probed cross-task seams hold. The one
substantive finding is a bounded scope gap in TASK-040 that never produces wrong output and never
regresses base behavior. It is queued as a decision for the human because it bears on whether
TASK-040 met its goal, and it should be weighed together with the already-open FIND-SPRINT-010-24
and -26, which share its root cause.
