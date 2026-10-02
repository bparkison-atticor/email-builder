---
sprint: SPRINT-012
findings_count:
  critical: 0
  important: 1
  minor: 3
---

# Sprint Code Review: SPRINT-012

## Scope
- Base: 0bde92f290c3ead3698a70bbb6c6faa7f8dc6599
- Tasks reviewed: [TASK-044, TASK-045, TASK-046]
- Files changed: 12 (6 product/doc files plus .soloflow state)
- Cross-task hotspots: [index.html, EmailBuilder-Mac/index.html, README.md, CHANGELOG.md, ARCHITECTURE.md]

## Findings queued
4 findings appended to `.soloflow/active/findings/SPRINT-012-findings.md` for the next `/sf:compound` run. Severity breakdown: critical=0, important=1, minor=3.

### Important
- FIND-SPRINT-012-9: The body-only referral warning asks the marketer to move copy out of a Body field that is hidden on that template.

### Minor
- FIND-SPRINT-012-10: Steps availability accepts any number of step icons, but the form, seeding and validation hardcode four steps.
- FIND-SPRINT-012-11: Referral builder comments and the placeholder warning still use NDC-specific wording ("gold", "step icon").
- FIND-SPRINT-012-12: The KP harness row repeats the `refBodyOnlyOk` body-only assertion inline.
