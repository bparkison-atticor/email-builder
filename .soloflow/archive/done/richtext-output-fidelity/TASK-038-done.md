---
id: TASK-038
sprint: SPRINT-010
epic: richtext-output-fidelity
status: done
summary: "Pinned the en-dash/em-dash bullet-conversion asymmetry as intentional (U+2014 stays excluded from BULLET_PREFIX), swept 5 false in-code claims, corrected the comment's backwards \\s+ reasoning"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-038 — Done Report

## What shipped

Behavior-preserving: `BULLET_PREFIX` is byte-identical (still contains U+2013 en dash, still excludes U+2014 em dash).

- Corrected 5 false "em dash converts to a bullet" claims: the microcopy toolbar comment, the convertTypedBullets gate comment, the BULLET_PREFIX reasoning comment, and two fixture descriptions (the plan named four sites; the executor's live U+2014 sweep found a fifth matching the same pattern).
- The BULLET_PREFIX comment now attributes the em-dash exclusion to class membership (not the trailing `\s+`, which is a required match component) and states `\s+`'s real job: requiring a separator so `*bold*` / `-5 degrees` aren't treated as markers.
- Two new RICHTEXT_PARITY_FIXTURES rows pin the asymmetry with real glyph bytes and intent-naming labels: `<p>– Restrictions apply.</p>` → `<ul><li>`, `<p>— when, where, and how</p>` → stays `<p>`.

## Commits

- `793fe79` fix(TASK-038): correct false em-dash-converts-bullet claims and pin the asymmetry

## Verification

- Verifier: APPROVED. Independent live harness (177 rows / 18 sections / 0 fail; pre-task baseline 175/18/0, exactly +2); BULLET_PREFIX declaration sha256-identical across the commit; independent full-file U+2014 sweep (280 candidate lines classified, no sixth false-claim site); real-byte codepoint dump of both fixture inputs; both fixtures mutation-tested — removing U+2013 reddens exactly the en-dash row, adding U+2014 reddens exactly the em-dash row with an explanatory label.
- Code review: CLEAN first pass. Claims checked against code (convertTypedBullets: false at the microcopy call site; guard wraps the whole block).
- Test-writer: NO_TESTS_NEEDED — the fixtures were the deliverable; the other 14 unpinned BULLET_PREFIX members are untouched by this diff and belong to a separate coverage task if ever wanted.

## Findings

- Logged: FIND-SPRINT-010-17 (low — comment prose uses "excludes" in two unbridged senses; orchestrator repaired its missing `status: open` field), FIND-SPRINT-010-18 (low — the typed-bullet summary comment two lines above still enumerates 4 of 16 class members in prose with no constant pointer; foldable into FIND-17's fix).
- Resolved: none.
