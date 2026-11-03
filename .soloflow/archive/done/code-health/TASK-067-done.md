---
id: TASK-067
sprint: SPRINT-019
epic: code-health
status: done
summary: "Letterhead-family chrome extracted into shared helpers (LETTERHEAD_PAD_RULE, buildLetterheadTopSections, buildLetterheadSignature); pure buildStandardMjml + readStandardContent; readTurndownContent dead param dropped; no output change"
executor_loops: 2
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-067 — Share letterhead chrome, pure standard-layout builder

## Commits
- 4bff26f refactor(TASK-067): share letterhead chrome, pure standard-layout builder
- 180afae docs(TASK-067): update turn-down chrome comment to shared helpers
- 9ab0b08 docs(TASK-067): correct remaining chrome-sharing prose

## Outcome
- buildLetterheadMjml / buildLetterheadSMMjml / buildTurndownMjml call the shared helpers; chrome exists once.
- buildMjml ends `return buildStandardMjml(tpl, readStandardContent());`; buildPromoJsonLd runs once per standard compile.
- Golden check clean (87 cases, byte-identical); harness 532/532/0/0 (+4 auto Section 16 doc-anchor rows).
- Footers, bodyOpts, mj-attributes and media rules intentionally remain per-builder.

## Verification
- Verifier NEEDS_CHANGES x2 (prose only: stale "duplicated on purpose" comments, harness-row description, footer wrongly listed as shared) → APPROVED on round 3.
- Code review: CLEAN. Test-writer: NO_TESTS_NEEDED (golden snapshots pin output; mutation probe confirmed coverage).

## Findings
- Resolved: FIND-SPRINT-018-2, FIND-SPRINT-018-10, FIND-SPRINT-017-3, FIND-SPRINT-019-6
- Logged: FIND-SPRINT-019-7 (ARCHITECTURE.md:28 CTA-block wording), FIND-SPRINT-019-8 (CODE-PATTERNS.md:84 stale ctaToggle wording; buildLetterheadSignature trailing-newline contract edge)
