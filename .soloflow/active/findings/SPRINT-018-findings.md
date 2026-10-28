---
sprint: SPRINT-018
pending_count: 5
last_updated: 2026-10-28T20:05:00Z
---

# Findings Queue
SPRINT-018 started with missing infra: maestro; tests deferred.

## FIND-SPRINT-018-1
- **source:** TASK-062 (verifier)
- **type:** claude-md
- **severity:** medium
- **status:** open
- **location:** CHANGELOG.md:11
- **description:** There is no documented, canonical way to count Ctrl+Shift+T harness rows, yet every CHANGELOG entry quotes a running total. The TASK-062 executor counted `.harness-badge` elements immediately after dispatching the keydown, before the asynchronously fetched sections (doc-source reads, Section 16 anchor-drift guard, README key guard, fixture rows) had rendered, and got 397 (was 385). Counting `#testHarness .harness-row` after those sections finish gives 486 at base 04c73ee (matching the 2026-10-19 entry) and 502 at 2806a1b (486 + 12 new section rows + 4 new Section 16 doc-anchor rows). An early count also misses FAIL rows in the async sections, so "zero FAIL rows" claims made that way are unreliable.
- **suggested_action:** Add a short "Running the harness headlessly / counting rows" note to CODE-PATTERNS.md (or CLAUDE.md Conventions): count `#testHarness .harness-row` only after the doc-anchor rows are present (e.g. wait until a row labelled "... -> function ..." exists, or for a fixed settle delay of several seconds), treat any row without the `pass` class as a failure, and report totals as "N rows (M + k new + j Section 16 doc-anchor rows)" like the earlier entries.
- **resolved_by:**

## FIND-SPRINT-018-2
- **source:** TASK-062 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:4011 (buildLetterheadMjml), index.html:4092 (buildLetterheadSMMjml), index.html:4284 (buildTurndownMjml)
- **description:** The letterhead chrome now exists in three hand-copied places: sign-off line / signature / signatureLines block (byte-identical), the header + 2px/1px divider sections, the `mj-attributes` serif defaults and the `.lh-pad` 480px rule. buildLetterheadMjml and buildTurndownMjml also share an identical canvas unsubscribe + disclosure footer. TASK-062 duplicated on purpose (plan decision 8: protect L&R v2 bytes), which was reasonable for one more copy. With three copies, a chrome fix (e.g. signature-line padding, divider colours, the lh-pad breakpoint rule) must be applied by hand in three places, and nothing catches drift between the copies.
- **suggested_action:** After TASK-063/064 land, extract pure string helpers (e.g. `buildLetterheadSignoffBlock(tpl, signoff)`, `buildLetterheadRuleSection(c, sidePad)`, `buildLetterheadCanvasFooter(tpl)`) and call them from all three builders. Before refactoring, add Ctrl+Shift+T rows that pin full-string equality of buildLetterheadMjml(lernerRoweV2, lhContent) and buildLetterheadSMMjml(sweeneyMerrigan, ...) to snapshots taken before the change, so L&R v2 / SM bytes provably do not change. If the decision is to keep the copies, add a harness row asserting the three sign-off blocks emit identical strings for the same inputs.
- **resolved_by:**

## FIND-SPRINT-018-3
- **source:** TASK-063 (verifier)
- **type:** improvement
- **severity:** medium
- **status:** open
- **location:** index.html (function seedTurndownDefaults / function applyTemplateLayout)
- **description:** Selecting the turn-down template seeds the shared bodyAbove/bodyBelow editors and #preheader with turn-down wording ("Dear {{Client.FirstName}}, ... we are not able to take on this case", closing, and preheader "This applies only to this case. Any other case or consultation with us is not affected."). Switching to any other template keeps all of it (verified via CDP that LR v2 and KLG Promotional inherit the seeded closing and scope; nothing in applyTemplateLayout clears the opening or preheader either). The README documents this ("Switching back to a promotional template does not clear the seeded copy"), but the preheader is invisible in the preview body (hidden mj-preview div), so a marketer who browsed into the turn-down template and back could ship a promotional email with a turn-down preheader without noticing. Reverse direction is also one-sided: seedLetterheadDefaults leaves "Take care," on LR v2 (acknowledged in the plan's Lowest Confidence Area).
- **suggested_action:** Consider clearing (or offering to clear) fields that still exactly equal a turn-down seeded default when leaving the turn-down layout, mirroring the Sign-off "still holds a known default" exception; or show a render() warning when a non-turn-down template's preheader equals any template's turndown.preheader.
- **resolved_by:**

## FIND-SPRINT-018-4
- **source:** TASK-063 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:11754 (runCopyAction `promoToggle.isOn() && !turndown`), index.html:10868-10869 (render promoJsonError / UTM warning gates), index.html:11167 (templateFormLayout promoSegHidden)
- **description:** Whether the Gmail Promo module applies to the selected template is now encoded in four places: templateFormLayout's `promoSegHidden`, the runCopyAction promo-validation gate, and two separate `!isTurndownLayout(tpl)` gates in render(). The same split already exists for the CTA (`ctaSegHidden` vs. `!referral && !newsletter && !turndown` in runCopyAction). A future layout that hides Promo (or a change to which layouts carry it) must update all sites by hand; missing the render() gates shows a stale promoJsonError from the previous template, missing the runCopyAction gate blocks Copy HTML on hidden fields.
- **suggested_action:** Derive a single predicate, e.g. `const promoApplies = !templateFormLayout(tpl, calloutEnabled, stepsEnabled).promoSegHidden;` (or a small `layoutCarriesPromo(tpl)` helper that templateFormLayout also uses), and use it in runCopyAction and both render() gates. Same treatment for `ctaOn` via `ctaSegHidden`.
- **resolved_by:**

## FIND-SPRINT-018-5
- **source:** TASK-063 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** index.html:3134 (createRichEditor mount line), index.html:3140 (setRichEditorHtml), index.html:8095 / 8101 (turn-down seeding harness row)
- **description:** setRichEditorHtml(q, html) is the documented sanitizing seeding path (CODE-PATTERNS createRichEditor entry), but createRichEditor's own mount line repeats the identical `q.setContents(q.clipboard.convert({ html: String(... || '') }), ...)` expression with source 'silent', and the new harness row also inlines `clipboard.convert` twice for its 'silent' writes. Two copies of the sanitizing mount expression can drift (e.g. if the clipboard matcher setup or the String coercion changes).
- **suggested_action:** Add an optional third parameter `source = 'api'` to setRichEditorHtml, call `setRichEditorHtml(q, opts.html, 'silent')` from createRichEditor, and use it in the harness row's typed-copy setup and finally-restore. Update the CODE-PATTERNS entry if the signature changes.
- **resolved_by:**
