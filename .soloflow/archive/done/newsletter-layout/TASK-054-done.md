---
id: TASK-054
sprint: SPRINT-016
epic: newsletter-layout
status: done
summary: "Newsletter block engine: pure list ops (create/move/remove/duplicate), array-driven card form with add/move/duplicate/remove, shared createRichEditor Quill factory, first block type (section header), harness Section 20e (10 rows)"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-054 — Newsletter block engine (add, remove, reorder, duplicate) with the section header block

## Commits
- ef863ea feat(TASK-054): newsletter block engine with section header

## What shipped
- `index.html`: `createRichEditor(host, opts)` factory (the three original Quill editors untouched); `NEWSLETTER_BLOCK_TYPES.sectionHeader` + `buildNlSectionHeader`; pure ops `nlCreateBlock`, `nlMoveBlock`, `nlRemoveBlock`, `nlDuplicateBlock` (non-mutating, verified against frozen input); engine UI `nlEditors` Map, `nlIdSeq`/`nlNextId`, `teardownNewsletterEditors`, `renderNewsletterBlockForms`, `buildNewsletterBlockCard`, add/move/duplicate/remove functions, `populateNewsletterAddPicker`, one delegated `data-nl-action` click handler on `#nlBlocks`; markup `#nlBlocksEmpty`, `#nlBlocks`, `#nlAddType`, `#nlAddBtn`; CSS `.nl-block-card`, `.nl-block-head`, `.nl-block-actions`, `.nl-add`, `.hint[hidden]`; harness Section 20e (10 rows) + 4 new Section 16 doc-anchor rows (total 414).
- `EmailBuilder-Mac/index.html`: byte-identical snapshot refresh.
- `CHANGELOG.md` (2026-10-13), `ARCHITECTURE.md`, `README.md`, `CODE-PATTERNS.md` updated.

## Verification
- Harness 414/414 over HTTP (executor and verifier). All 16 non-newsletter templates and the empty newsletter byte-identical versus previous commit.
- Verifier APPROVED first try; code review CLEAN first try; test-writer NO_TESTS_NEEDED.
- Probed: XSS escaping of labels (fully escaped, no execution); Quill lifecycle on an instrumented copy (editor count always matched DOM); focus after move; template switch and Partner-mode round trips preserve cards; `localStorage` untouched.
- Playwright not available; UI checks via harness + CDP scripts.

## Findings for compounder / downstream tasks
FIND-SPRINT-016-8..15. Downstream-relevant: FIND-8 (medium) `addNewsletterBlock` focuses Quill's hidden tooltip input on rich-first block types — TASK-055 introduces the first rich block; FIND-10 `buildNewsletterBlockCard` throws on unknown block type and FIND-13 rich-field sanitization only on mount — both matter for TASK-059 draft load; FIND-14 select change drops focus — TASK-055/057 add the first select fields.
