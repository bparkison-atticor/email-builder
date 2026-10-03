---
sprint: SPRINT-014
findings_count:
  critical: 0
  important: 1
  minor: 4
---

# Sprint Code Review: SPRINT-014

## Scope
- Base: 6b993f8
- Tasks reviewed: [TASK-047, TASK-048, TASK-049, TASK-050, TASK-051]
- Files changed: 17 (6 source/docs: index.html, EmailBuilder-Mac/index.html (byte-identical to root, not reviewed separately), ARCHITECTURE.md, CHANGELOG.md, CODE-PATTERNS.md, README.md, CLAUDE.md; the rest are .soloflow state)
- Cross-task hotspots: [index.html, EmailBuilder-Mac/index.html, CHANGELOG.md, ARCHITECTURE.md, README.md, CODE-PATTERNS.md]

## Findings queued
5 findings appended to `.soloflow/active/findings/SPRINT-014-findings.md` (FIND-SPRINT-014-25 to FIND-SPRINT-014-29) for the next `/sf:compound` run. Severity breakdown: critical=0, important=1, minor=4.

### Important
- FIND-SPRINT-014-25: The header anchor ignores comments but the footer anchor skips them, so the KP header can be spliced into an Outlook-only VML button with no error (reproduced on the fixture).

### Minor
- FIND-SPRINT-014-26: Duplicated header and footer compile/cache helpers and MJML shells; the `parts` contract is asymmetric (missing header keys splice "undefined").
- FIND-SPRINT-014-27: Harness partner sections redefine identical fixture builders (PC_DOC / UT_DOC / LT_DOC, PN_C / PN_E) and depend on each other implicitly.
- FIND-SPRINT-014-28: The ARCHITECTURE partner bullet has accreted into one 5,192-character line; the CHANGELOG UTM entry misstates `classifyPartnerHref`'s `URL` use.
- FIND-SPRINT-014-29: The partner name is hardcoded in 11 user-facing strings, and 7 stages read the global SWEET_JAMES_PARTNER directly.
