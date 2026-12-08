---
sprint: SPRINT-021
findings_count:
  critical: 0
  important: 1
  minor: 6
---

# Sprint Code Review: SPRINT-021

## Scope
- Base: 7a1a91aeb9ada82ecb08fdf8f82fa951b82bcc6c
- Tasks reviewed: [TASK-089, TASK-090, TASK-091, TASK-092]
- Files changed: 91 (13 source/test/doc files, 68 golden form snapshots, 10 .soloflow state files)
- Cross-task hotspots: [css/styles.css (TASK-090, TASK-091), CHANGELOG.md, README.md, ARCHITECTURE.md, CODE-PATTERNS.md (TASK-089, TASK-091)]

## Findings queued
7 findings appended to `.soloflow/active/findings/SPRINT-021-findings.md` (FIND-SPRINT-021-16 to -22) for the next `/sf:compound` run. Severity breakdown: critical=0, important=1, minor=6.

### Important
- FIND-SPRINT-021-16: The TASK-089 CHANGELOG entry ("nothing in the UI reads the new keys yet") is made false by TASK-091 on the same date, and neither entry mentions js/listbox-picker.js. Keep the two entries separate rather than merging them.

### Minor
- FIND-SPRINT-021-17: In the Template trigger, the ENG/ESP pill floats in the middle of the gap because two auto margins (the TASK-090 chevron and the TASK-091 pill) split the free space.
- FIND-SPRINT-021-18: js/editor.js hard-codes the language set (filters array, langPill) instead of using TEMPLATE_LANGS. This is the consumer side of FIND-3.
- FIND-SPRINT-021-19: The painter classes and ids blur the listbox factory contract. Consumer lb-* classes sit in the factory CSS section, and the Popover/Group ids are missing from the CODE-PATTERNS ids gotcha.
- FIND-SPRINT-021-20: The CLAUDE.md Layout pure-code list leaves out js/template-groups.js and js/listbox-picker.js.
- FIND-SPRINT-021-21: The sort comment on the hidden #template select still gives the reasons from when the dropdown was visible.
- FIND-SPRINT-021-22: 30 of the 34 Template picker row labels repeat their type group heading (product decision).

## Not re-raised (already queued)
- tenantOfTemplate has no production caller: covered by FIND-SPRINT-021-11.
- filterTemplateGroups lang literal: FIND-SPRINT-021-3. Hard-coded "Language" filter label: FIND-SPRINT-021-8.

## Sweeps
- Convention check: CLAUDE.md conventions (humanized errors, docs-with-behaviour, differential predicate checks). No new library error paths were added. Docs drift is recorded in FIND-16/-19/-20.
- Store-action sweep: setSelectedTenant / selectTenant / pickTemplate / syncPickersFromTemplate / restoreStoredTenant. selectTenant refreshes the pickers twice (once directly, then again through the change listener). This is harmless and was not raised. There are no redundant mid-flow resets. The emailBuilder.lastTenant writer stays single (selectTenant).
- Security: no new external surface. Painters use textContent only, the stored tenant id is validated by resolveStoredTenant (prototype keys are rejected), and monogram colours come from static config.
