---
sprint: SPRINT-023
visual_mobile: not_applicable
visual_web:    not_applicable
regressions_count: 0
flows_tested: 0
flows_deferred: 0
---

## Integration Tests (sf:integration-tester report)

Status: ALL_PASS. No regressions, no pre-existing failures.

1. `node --test scripts/golden/*.test.mjs`: 169 tests, 169 pass, 0 fail, 0 cancelled, 0 skipped.
2. `node scripts/golden/golden.mjs check`: 121/121 cases listed and captured, "Golden check clean."
3. `node scripts/golden/golden.mjs harness`, run twice back-to-back as separate processes (fresh Edge each):
   - Runner options are only --root, --batch, --budget, --timeout, --edge; no in-session double run.
   - Run 1: total 709, pass 709, fail 0, skip 0, exit 0, harnessPreloaded false.
   - Run 2: total 709, pass 709, fail 0, skip 0, exit 0, harnessPreloaded false.
4. `git diff --stat 90cc8ef..HEAD -- scripts/golden/snapshots`: 98 files changed, 1078 insertions, 0 deletions; every file is form.html or form-values.json inside a `*--default` directory. No compiled.html, preview.html, warn.txt, linkreport.html or other snapshot changed.
5. Sweet James: `scripts/golden/snapshots/partner--sj-fixture/` (compiled.html, linkreport.html, preview.html) has an empty diff vs base (byte-identical). Other Sweet James / kpSweetJamesReferral snapshots changed only in `--default/form.html` and `form-values.json`. Harness prints only a summary line; partner rows are covered by 709/709.
   - No capture run; `git status` clean.

## Cross-task review (sprint verifier, code reading)

1. Copy gate ordering in `runCopyAction()` (js/editor.js ~2111-2253): partner mode short-circuits first (unchanged); then missing fields (body, referral, CTA text, per-type CTA destination, promo) -> phone format -> CTA link format (TASK-096/100, `normalizeLinkTarget` messages) -> promo format -> render if no lastHtml -> Handlebars syntax gate (TASK-095, non-Moosend only) -> clipboard. Field-level gates run before the compiled-output gate, which is the sane order. Every message is plain English: LINK_MSG_* constants, the variable-name redirect sentence, and `copySyntaxError` returns `humanizeTemplateError(...)` with attribution. Orphan URL variables don't block Copy, as TASK-100 intended.
2. Compiled output: byte-identical across all 121 cases (see item 4 above).
3. Partner mode: `runCopyAction` returns `runPartnerCopyAction()` before any new gate; SJ fixture byte-identical.
4. Moosend: the only Moosend template (lernerRoweNewsletter) is a newsletter layout, so `ctaSegHidden` is true and the new CTA types/gates are unreachable there; the syntax gate skip is keyed on `templateDestination(...) !== 'moosend'` and has a harness row. Correct.
5. Harness state: every URL-variable harness section restores the raw `emailBuilder.module.urlVariableLibrary` value and calls `urlVariableStore.reload()` in `finally` (`withUv`, `withCtaFixture`, CTA_UV_KEY block ~3438-3473). Limitation: the runner gives each run a fresh `mkdtemp` Edge profile, so the second 709/709 run doesn't prove there's no leakage within a single session. That's covered only by this code review.
6. Escape chain (js/editor.js ~2460): link modal -> link report -> html modal -> settings drawer -> harness. The document listener is bubble-phase, so the URL-variable edit row's `stopPropagation()` keeps the drawer open as intended. The Settings drawer has a backdrop, so the rich-text link modal can't be opened over it. The plan accepted the datalist-popup Escape risk (TASK-101).

## Regressions

None.

## Advisory (not a regression, not counted)

- TASK-101 x Moosend: newsletter rich-text blocks use `createRichEditor` -> `openLinkModal`, and `renderLinkVariableOptions()` fills the datalist from `ctaVariableEntries()` regardless of destination. In the Moosend template lernerRoweNewsletter, the link dialog therefore suggests `eligibilityLink`. Picking it applies `{{eligibilityLink}}`, which `sanitizeLinkUrl` passes through into Moosend HTML, and the Copy syntax gate is skipped for Moosend. Typing a bare name produced the same href before the sprint, so the output isn't new. The suggestion is new and points users toward SendGrid syntax in a template whose config says `{{...}}` must not be used. The epic lists Moosend templates as out of scope. Suggested follow-up: hide or empty the datalist when `templateDestination(...) === 'moosend'`.
