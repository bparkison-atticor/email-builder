---
id: TASK-035
sprint: SPRINT-010
epic: harness-hygiene
status: done
summary: "Consolidated the test harness's 16 header blocks and 12 row loops into harnessSection + renderHarnessRows with throw containment, unified escaping/labels, and folded-in Section 13/15 hygiene fixes"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-035 — Done Report

## What shipped

- **`harnessSection(body, title)`** — single h3 builder (one `document.createElement('h3')`, one style literal); first-vs-rest margin derived from `body.children.length`. All 16 section headers migrated; titles byte-identical.
- **`renderHarnessRows(body, fixtures, run, opts)`** — owns a try/catch around the `run()` call (a throwing fixture renders one FAIL row with exception text + `Threw` field instead of blanking the harness), one escaping rule (`fmt`: escapeHtml for strings, escapeHtml(JSON.stringify) otherwise; `opts.json` forces JSON display for the four byte-parity sections), one label vocabulary (Input / Expected / Expected pattern / Check / fields / Actual / Result), `opts.failText`. All 12 row loops migrated; `fields` used by PROMO_VALIDATION_FIXTURES (missing/formatErrors) and RICHTEXT_OVERRIDE_FIXTURES (opts).
- **`renderPredicateFixtures`** co-located with the new helpers; header comment corrected. Section 3 (clearPromoFields) left bespoke with an explanatory comment.
- **Hygiene fold-ins:** Section 13 header comment corrected (parity literal lives in `check()`, not `expected`); Section 13 + 15 config fixtures moved to renderPredicateFixtures with no-arg `check()`; `[0]` dropped so the whole `richToolbar` is asserted; dead `(none — config assertion)` fallback deleted; styled-emission fixture tightened to a single `startsWith` against the full four-attribute opening tag (byte-verified against richTextToMjText's assembly).
- **CODE-PATTERNS.md** — new "Harness section renderers" entry under Shared Utilities (anchor count 20 → 21 against floor 18).
- **Test-writer addition:** new harness Section 17 "Harness renderer self-check — throw containment": two permanent predicate fixtures exercising renderHarnessRows against a detached div (single FAIL row with exception text; siblings still render).

## Commits

- `ea6afd0` refactor(TASK-035): add harnessSection + renderHarnessRows, co-locate renderPredicateFixtures
- `d121ccc` refactor(TASK-035): migrate Sections 4-6 onto shared harness renderers
- `bd28700` refactor(TASK-035): migrate Sections 8-12 headers onto harnessSection
- `0a13672` fix(TASK-035): fix Section 13 hygiene defects and migrate onto shared renderers
- `c26cba8` refactor(TASK-035): migrate Section 14 onto shared harness renderers
- `7c4716a` fix(TASK-035): fix Section 15 hygiene defects and migrate onto shared renderers
- `991da13` refactor(TASK-035): migrate Section 16 header onto harnessSection
- `79eb29c` docs(TASK-035): document the harness section renderers in CODE-PATTERNS.md
- `f558310` test(TASK-035): add permanent throw-containment self-check for renderHarnessRows

## Verification

- Verifier: APPROVED_WITH_DEFERRED — independent vm-sandbox byte-comparison of all 19 fixture arrays (17 identical; the 2 touched sections regain their row at the same ordinal position; per-section totals unchanged), title byte-parity, anchor guard reproduced in Node (all floors met), startsWith literal byte-matches richTextToMjText's assembly, throw containment executed against extracted helper source, TASK-034 not regressed (MICROCOPY_DOM_GUARDS byte-identical).
- Code review: CLEAN first pass (4 minor accepted findings queued: FIND-SPRINT-010-8..11).
- Test-writer: TESTS_WRITTEN — Section 17 self-check; live headless-Chromium validation (playwright installed to OS scratchpad only): 17 headers, 155 rows, 0 FAIL, 0 console errors; red/green proven by temporarily stripping the try/catch (both fixtures flipped to FAIL, rest of harness stayed green) then reverting.
- Executor's flagged discrepancy: AC1's `harness-row-label` count is 4, not 3 — the extra is the pre-existing CSS selector rule; the 3 JS-side construction sites the criterion intended are exactly present. Verifier concurred (logged FIND-SPRINT-010-6).

## Deferred

- Live full-panel PASS sweep over http:// — covered by TASK-034's existing [high] testing-bucket queue entry (no duplicate queued). Note: the test-writer's headless probe already observed 0 FAIL rows post-change.

## Findings

- Logged this task: FIND-SPRINT-010-4 (CODE-PATTERNS entry has only 1 of 3 named functions as guarded anchor), -5 (Check: vs Description: label divergence), -6 (count-based acceptance criteria need scoped patterns), -7 (ARCHITECTURE.md never mentions the harness), -8 (fmt() outside try/catch — circular actual would blank harness, latent), -9 (CODE-PATTERNS misstates fixture shape re check()), -10 (Section 4 duplicates missing/formatErrors; Section 2 hides fixture.data), -11 (catch blocks discard stack traces).
- Resolved: none in active file (plan's cited FIND-SPRINT-008-3/-15/-28 live in the archived SPRINT-008 findings file; referenced in commit messages).
- CHANGELOG.md: no entry — none of the convention's three triggers fire (verifier and reviewer both concurred).
