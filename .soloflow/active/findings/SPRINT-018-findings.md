---
sprint: SPRINT-018
pending_count: 2
last_updated: 2026-10-28T19:00:00Z
---

# Findings Queue
SPRINT-018 started with missing infra: maestro; tests deferred.

## FIND-SPRINT-018-1
- **source:** TASK-062 (verifier)
- **type:** claude-md
- **severity:** medium
- **status:** open
- **location:** CHANGELOG.md:11
- **description:** There is no documented, canonical way to count Ctrl+Shift+T harness rows, yet every CHANGELOG entry quotes a running total. The TASK-062 executor counted `.harness-badge` elements immediately after dispatching the keydown, before the asynchronously fetched sections (doc-source reads, Section 16 anchor-drift guard, README key guard, fixture rows) had rendered, and got 397 (was 385). Counting `#testHarness .harness-row` after those sections finish gives 486 at base 04c73ee (matching the 2026-10-19 entry) and 502 at 2806a1b (486 + 12 new section rows + 4 new Section 16 doc-anchor rows). An early count also misses FAIL rows in the async sections, so "zero FAIL rows" claims made that way are unreliable.
- **suggested_action:** Add a short "Running the harness headlessly / counting rows" note to CODE-PATTERNS.md (or CLAUDE.md Conventions): count `#testHarness .harness-row` only after the doc-anchor rows are present (e.g. wait until a row labelled "... -> function ..." exists, or for a fixed settle delay of several seconds), treat any row without the `pass` class as a failure, and report totals as "N rows (M + k new + j Section 16 doc-anchor rows)" like the earlier entries.
- **resolved_by:**

## FIND-SPRINT-018-2
- **source:** TASK-062 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:4011 (buildLetterheadMjml), index.html:4092 (buildLetterheadSMMjml), index.html:4284 (buildTurndownMjml)
- **description:** The letterhead chrome now exists in three hand-copied places: sign-off line / signature / signatureLines block (byte-identical), the header + 2px/1px divider sections, the `mj-attributes` serif defaults and the `.lh-pad` 480px rule. buildLetterheadMjml and buildTurndownMjml also share an identical canvas unsubscribe + disclosure footer. TASK-062 duplicated on purpose (plan decision 8: protect L&R v2 bytes), which was reasonable for one more copy. With three copies, a chrome fix (e.g. signature-line padding, divider colours, the lh-pad breakpoint rule) must be applied by hand in three places, and nothing catches drift between the copies.
- **suggested_action:** After TASK-063/064 land, extract pure string helpers (e.g. `buildLetterheadSignoffBlock(tpl, signoff)`, `buildLetterheadRuleSection(c, sidePad)`, `buildLetterheadCanvasFooter(tpl)`) and call them from all three builders. Before refactoring, add Ctrl+Shift+T rows that pin full-string equality of buildLetterheadMjml(lernerRoweV2, lhContent) and buildLetterheadSMMjml(sweeneyMerrigan, ...) to snapshots taken before the change, so L&R v2 / SM bytes provably do not change. If the decision is to keep the copies, add a harness row asserting the three sign-off blocks emit identical strings for the same inputs.
- **resolved_by:**
