---
id: TASK-071
sprint: SPRINT-019
epic: es-module-split
status: done
summary: "CSS extracted verbatim to css/styles.css; brand configs to js/templates.js (6 named exports, no imports); Section 16 anchor guard builds production source from a static-import crawl (floor 3); docs describe the multi-file layout"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-071 — Extract CSS and brand configs; crawl-based anchor guard

## Commits
- 5808f9b refactor(TASK-071): extract inline stylesheet to css/styles.css
- 6f7fa6f refactor(TASK-071): extract js/templates.js and crawl-based anchor guard

## Outcome
- Golden check clean (87); harness 548/548/0/0 (+1 crawl row: "(3): index.html, css/styles.css, js/templates.js"); normalize 5/5.
- CSS byte-identical vs 34b3579; templates block identical apart from `export` and one reworded comment.

## Verification
- Verifier APPROVED first try (crawl probed: per-file relative resolution, cycles, multi-line imports, export-from, dynamic import/comments ignored, https skipped, floor failure). Code review CLEAN. Test-writer NO_TESTS_NEEDED.

## Side effects
- Opening index.html via file:// now renders a blank form (ES module fetch blocked). All documented launchers serve over http://. README:22 wording to be rewritten in TASK-075 (FIND-SPRINT-019-20, medium).

## Findings
- Logged: FIND-SPRINT-019-19 (#warn strings say "in index.html."), -20 (file:// regression), -21 (crawl-failure reporting / silent out-of-folder specifiers), -22 (intermediate commit 5808f9b has red guard), -23 (prodSrc comment stripping across file concatenation)
