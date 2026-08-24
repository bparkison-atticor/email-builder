---
id: TASK-039
sprint: SPRINT-010
epic: richtext-output-fidelity
status: done
summary: "stripQuillEmptyParagraphs now strips Quill's armed-but-unused cursor artifact (ql-cursor span + U+FEFF + emptied inline wrappers), fixing the spurious microcopy block, padding flip, and U+FEFF leak into Copy HTML"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-039 — Done Report

## What shipped

- Extended the existing shared cleaner `stripQuillEmptyParagraphs` (already routed through by both hasRichHtml and richTextToMjText): cursor-span removal (`<span class="ql-cursor">…</span>`, non-greedy, [\s\S]), stray U+FEFF strip, fixpoint do/while collapsing inline wrappers (em/strong/s/u/a/span) left empty by the removal. Deliberately keeps `<p></p>`. Header comment documents the artifact, both consumers, the fixpoint's purpose, and the under-describing name.
- 8 new fixtures: 4 HAS_RICH_HTML armed shapes (bare/em/strong/nested) → false; buildMicrocopyBlock(armed) === ''; ctaButtonPadding(armed) === '14px 0 18px 0'; content-plus-cursor parity row (no ql-cursor/U+FEFF in output); test-writer added a stray-FEFF-no-cursor-span parity row pinning the FEFF strip independently (mutation-confirmed).
- All `﻿` occurrences are 6-char escapes in source — zero raw invisible bytes (byte-verified after the Edit tool repeatedly decoded escapes into real bytes).
- Docs: CODE-PATTERNS Shared Utilities entry (both call-site anchors resolve) + dated CHANGELOG entry.

## Commits

- `d2f0e58` fix(TASK-039): strip Quill armed-cursor artifact before emptiness test
- `ec9d79c` test(TASK-039): add armed-cursor-artifact fixtures to the harness
- `4a67705` docs(TASK-039): document stripQuillEmptyParagraphs and the microcopy fix
- `5f462f8` test(TASK-039): pin U+FEFF strip independently of the cursor-span regex

## Verification

- Executor's live repro captured the actual artifact shapes pre-fix (bold: strong wrapper; italic: em; both: strong>em nesting per click order; span carries exactly class="ql-cursor").
- Verifier: APPROVED. Live harness 186/18/0 (now 187 with the test-writer row); 12 pre-existing rows proven additions-only via array line-set diff; pre-fix vs HEAD A/B on identical UI scripts — padding flip, spurious muted block, and U+FEFF leak all gone; rich-content full export byte-identical (13,818 chars); fixpoint termination proven (monotone deletion) + no catastrophic backtracking; zero invisible/bidi bytes across all changed files.
- Code review: CLEAN first pass. Regex ordering confirmed load-bearing (p-br removal last); <b>/<i> absence from the alternation confirmed a non-gap (Quill serializes STRONG/EM); delete-only regexes cannot synthesize markup.
- Test-writer: TESTS_WRITTEN — FEFF-strip independence pinned (deleting the strip now reddens exactly the new row); cursor-span-regex independent case correctly left unpinned (unreachable state). FIND-SPRINT-010-19 resolved.

## Findings

- Logged: FIND-SPRINT-010-19 (resolved by 5f462f8), -20 (stale three-empty-states comment above the helper), -21 (CHANGELOG omits the Copy HTML validation-gate side effect — armed-but-empty body now correctly fails "Add body copy"), -22 (helper name under-describes; identifier decision), -23 (wrapper tag list enumerated in prose in two files against an anonymous regex).
- Resolved: FIND-SPRINT-010-19.
