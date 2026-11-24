---
id: TASK-104
sprint: SPRINT-024
epic: null
status: done
summary: "Copy proof image button: captures the preview iframe to a PNG on the clipboard via click-time import() of modern-screenshot 4.7.0, with humanized errors"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-104 — Copy proof image button

## What shipped

- `js/proof-image.js` (new, pure, no imports): capture box/scale clamps, image-URL collection, background pick, clipboard-support probe, pinned library URL with retry suffix, `ProofImageError` + `humanizeProofImageError`.
- `js/editor.js`: `#proofImageBtn` wiring; non-async `copyProofImage` that calls `navigator.clipboard.write` with a Promise-valued `ClipboardItem` before any await; CORS pre-check of preview images; library loaded only by `import()` on click with retry after a failed load; `showCopyError(msg, holdMs, btn = els.copyBtn)`; partner mode hides the button.
- `index.html` button between View HTML and Copy HTML; `css/styles.css` `.btn-toolbar` states.
- Tests: `scripts/golden/proof-image.test.mjs` (15 tests); 5 harness rows; `PRODUCTION_SOURCE_FLOOR` 16 → 17.
- Docs: CHANGELOG (2026-11-24), ARCHITECTURE, README, CODE-PATTERNS.

Commits: 362021a, 2437ebb, b67a3a3.

## Verification

- Verifier: APPROVED_WITH_DEFERRED. Unit 190/190, golden check clean (126 cases, no snapshot changes), Edge harness 726/726.
- Deferred (testing bucket, high): paste fidelity in Teams/Outlook across Desktop, Mobile, dark Gmail/Outlook, test data, long lernerRoweNewsletter, referral template (Google Fonts); non-CORS host message; offline-then-retry. Fallback if the long newsletter crops: capture `doc.documentElement`.
- Code review: CLEAN (2 minor, not actioned).
- Test-writer: NO_TESTS_NEEDED.

## Findings

- FIND-SPRINT-024-1 (low): `flashCopyButton` can leave "Copy failed" as the label after two fast synchronous refusals; shared-helper root cause.
- FIND-SPRINT-024-2: no SRI / integrity on any CDN dependency (Quill, Handlebars, MJML, now modern-screenshot).
