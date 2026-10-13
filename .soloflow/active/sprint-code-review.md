---
sprint: SPRINT-016
findings_count:
  critical: 0
  important: 6
  minor: 2
---

# Sprint Code Review: SPRINT-016

## Scope
- Base: 7028a6fee0b634f0a1360e394ed5b6d5ae5da39f
- Tasks reviewed: [TASK-053, TASK-054, TASK-055, TASK-056, TASK-057, TASK-058, TASK-059]
- Files changed: 6 product files (index.html, EmailBuilder-Mac/index.html byte-identical snapshot, CHANGELOG.md, ARCHITECTURE.md, README.md, CODE-PATTERNS.md) plus .soloflow state
- Cross-task hotspots: [index.html (all 7 tasks), EmailBuilder-Mac/index.html (all 7), CHANGELOG.md (all 7), ARCHITECTURE.md (6), README.md (6), CODE-PATTERNS.md (6)]

## Findings queued
8 findings appended to .soloflow/active/findings/SPRINT-016-findings.md (FIND-SPRINT-016-38..45) for the next /sf:compound run. Severity breakdown: critical=0, important=6, minor=2.

### Important
- FIND-SPRINT-016-38: Card chrome and full-bleed image width are rebuilt in every builder (nlCard + NL_CARD_INNER); subsumes FIND-25, FIND-22
- FIND-SPRINT-016-39: Text styles and colors hard-coded per builder (headline/line helpers + complete newsletter.colors); subsumes FIND-27, FIND-18 part 2, FIND-29 part 1
- FIND-SPRINT-016-40: Registry field fragments copy-pasted; emptiness rule blind to button/image groups; subsumes FIND-16, FIND-23
- FIND-SPRINT-016-41: Security hardening - draft-file content reaches the same-origin unsandboxed preview, contrary to the ARCHITECTURE.md:35 untrusted-file rule
- FIND-SPRINT-016-42: Harness Sections 20d-20j overlap and are pinned to LR literals; subsumes FIND-21
- FIND-SPRINT-016-43: Newsletter docs stale/uneven after seven incremental edits (ARCHITECTURE bullet size, data-model claim, nlButton callers, add-a-block rule, colors roles, README scope)

### Minor
- FIND-SPRINT-016-44: Newsletter pure region ordered by task, not by reading order
- FIND-SPRINT-016-45: Repeated trim idiom and duplicated label+URL guard in nlButton/nlTextLink

### Notes
- Store-action sweep (newsletterBlocks writers, renderNewsletterBlockForms callers, template change listeners): no redundant or mid-flow resets found.
- [hidden] trap: FIND-1 (medium) stands as Important; TASK-059 added a further per-class override (.nl-draft input[hidden]) after it was logged, making four per-class [hidden] rules in the stylesheet (.seg-control, .hint, .module-toggle, .nl-draft input) plus the .dark-note warning comment. No new entry, to avoid duplication.
- FIND-30 and FIND-33 are the same fix (migrate newsletterWarnings to nlResolveBlock, then correct the docs).
