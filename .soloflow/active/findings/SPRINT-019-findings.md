---
sprint: SPRINT-019
pending_count: 2
last_updated: 2026-11-09
---

# Findings Queue

## FIND-SPRINT-019-1
- **source:** TASK-085 (verifier)
- **type:** claude-md
- **severity:** low
- **status:** open
- **location:** scripts/golden/cases.js
- **description:** The TASK-085 plan assumed adding a template creates only one new `--default` snapshot dir and leaves existing snapshots untouched. In fact the golden capture makes both `--default` and `--full` cases for every template, and every existing `--default/form.html` changes because it records the `<select id="template">` option list. The executor had to step outside `files_owned` (32 form.html files plus 2 `--full` dirs), and AC3 ("only the two new sweetJames*--default snapshot dirs are added") could not be met as written. The plan was wrong here, not the work.
- **suggested_action:** Add a note to CODE-PATTERNS.md (golden snapshot section): adding or renaming a template adds `<key>--default/` and `<key>--full/` and rewrites the picker line in every existing `*--default/form.html`. Plans that add a template should list `scripts/golden/snapshots/` in files_owned and describe the expected diff instead of "no existing snapshot changed".
- **resolved_by:**

## FIND-SPRINT-019-2
- **source:** TASK-085 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/templates.js (sweetJames / sweetJamesEs letterhead.colors.accent)
- **description:** On the white card, the accent `#F9E800` is used for the case-results link underline, the 28px dash above the legal block and the CTA fill. Yellow on white has a contrast ratio of about 1.2:1, so the underline and dash are nearly invisible and the CTA button's edge fades into the card. The CTA text stays readable because it is black on yellow. The plan prescribed these values, and on sweetjames.com the yellow sits on navy, not white.
- **suggested_action:** When the marketer or legal reviews the templates, ask whether the in-card accent pieces (link underline, dash, optionally the CTA) should use navy, or whether the CTA should sit on a navy strip.
- **resolved_by:**
