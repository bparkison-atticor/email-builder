---
id: TASK-074
sprint: SPRINT-019
epic: es-module-split
status: done
summary: "Dev harness moved to lazily imported js/dev/harness.js (Ctrl+Shift+T in js/editor.js); index.html has no inline script; Section 16 guard excludes the harness by static-import closure; runner records harnessPreloaded"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-074 — Lazy dev harness, guard redesign

## Commits
- 6497920 refactor(TASK-074): lazy dev harness module, guard redesign

## Outcome
- Golden check clean (87); harness 549/549/0/0 (550 − 3 removed + 2 added guard rows); node tests 12/12.
- harnessPreloaded false on normal load (verified via patched golden.mjs copy; golden.mjs itself is readonly and doesn't print it).
- Keyboard behavior probed in headless Edge; Escape chain byte-identical to base.

## Verification
- Verifier APPROVED first try (verbatim-move diff; mutation probes: static import / <script> → harnessPreloaded true + guard rows FAIL; probe literal in production → probe row FAIL). Code review CLEAN. Test-writer NO_TESTS_NEEDED.

## Findings
- Logged: FIND-SPRINT-019-38 (medium: harnessPreloaded not printed/gated; modulepreload bypass), -39 (failed harness import console-only; FIND-34 still applies), -40 (unused imports now in js/dev/harness.js; CHANGELOG row count), -41 (ARCHITECTURE.md:10, CLAUDE.md:22 stale), -42 (CODE-PATTERNS prose)
