---
id: TASK-059
sprint: SPRINT-016
epic: newsletter-layout
status: done
summary: "Newsletter draft save/load as a versioned JSON file: serializeNewsletterDraft, pure parseNewsletterDraft with full validation (version, template key, block types incl. prototype keys, prop shapes, select ranges, 2 MB cap), humanizeDraftError, applyNewsletterDraft (regenerated ids, confirm-on-replace, Quill-mount sanitization before render), nlResolveBlock; Save/Load controls; harness Section 20j (10 rows); total 473"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-059 — Newsletter draft save/load as a JSON file

## Commits
- 9662088 feat(TASK-059): newsletter draft save and load as JSON

## What shipped
- `index.html`: `NEWSLETTER_DRAFT_VERSION`; `serializeNewsletterDraft` (keys `version, templateKey, preheader, wrapper, blocks`; blocks `{type, props}`, no ids); pure `parseNewsletterDraft` (rejects non-JSON, non-object top level, wrong/missing version, bad templateKey, non-array blocks, non-object entries, unknown or prototype-key block types, non-string props, out-of-range select values, array props; drops unknown props; fills registry defaults; 2 MB cap; own-key checks throughout, props built over `def.defaults()` keys); `humanizeDraftError` (named humanizer, "Newsletter draft: …" sentences, generic fallback; status written via `textContent`); `applyNewsletterDraft` (regenerates ids, `confirm` only when blocks exist, `renderNewsletterBlockForms` mounts editors before any render so rich `*Html` props are sanitized by the Quill mount; input value reset on every path; object URL revoked after save); `nlResolveBlock(block)` → `{def, props, empty}` used by `buildNewsletterBlock` (pure refactor); `#nlDraftSave`, `#nlDraftFile` (display:none, label-triggered), `#nlDraftStatus`; `.nl-draft` CSS with `[hidden]` override; Section 20j (10 rows) + 2 Section 16 doc-anchor rows (total 473). No `localStorage`.
- `EmailBuilder-Mac/index.html`: byte-identical snapshot refresh.
- `CHANGELOG.md` (2026-10-13), `ARCHITECTURE.md` (Newsletter layout + Data Model draft-file bullets), `CODE-PATTERNS.md` (`### parseNewsletterDraft`, sanitization contract), `README.md` (Save/Load steps, Scope Out).

## Verification
- Harness 473/473 over HTTP (executor and verifier). 48/48 captures of the 16 other templates byte-identical; newsletter output byte-identical before/after the `nlResolveBlock` refactor.
- Verifier APPROVED first try; code review CLEAN first try; test-writer NO_TESTS_NEEDED.
- Probed: 22 malformed files (each a humanized sentence, no state change, no raw parser text, no prototype pollution); hostile draft (onerror/javascript:/script/iframe across rich, text, URL, preheader, issue label, Spanish URL) fully neutralized in editors, View HTML and srcdoc; 500-block draft loads in ~564 ms; full 13-block save→reload→load round trip byte-identical; confirm-on-replace Cancel/OK. OS file picker/save dialog SKIPPED — playwright not available.

## Findings
Resolved: FIND-SPRINT-016-10 (load-boundary validation; renderer guard noted as optional follow-up), FIND-13 (CODE-PATTERNS rule + registry guard row + mount-before-render ordering). Partly addressed, left open: FIND-30. New: FIND-31 (medium a11y: Load draft label tabIndex -1, not keyboard-reachable; fix with a real button calling `nlDraftFile.click()` — first follow-up), FIND-32 (`"undefined" section` wording), FIND-33 (CHANGELOG/CODE-PATTERNS claim loader uses `nlResolveBlock`; it doesn't), FIND-34 (loaded preheader bypasses maxlength 150), FIND-35 (messages show internal keys), FIND-36 (no block-count cap), FIND-37 (harness row 8 uses `__proto__x`, not a real prototype key via JSON text). FIND-24 annotated.
