---
sprint: SPRINT-018
pending_count: 5
last_updated: "2026-11-02T22:05:40.338Z"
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
- **status:** resolved
- **location:** index.html:4011 (buildLetterheadMjml), index.html:4092 (buildLetterheadSMMjml), index.html:4284 (buildTurndownMjml)
- **description:** The letterhead chrome now exists in three hand-copied places: sign-off line / signature / signatureLines block (byte-identical), the header + 2px/1px divider sections, the `mj-attributes` serif defaults and the `.lh-pad` 480px rule. buildLetterheadMjml and buildTurndownMjml also share an identical canvas unsubscribe + disclosure footer. TASK-062 duplicated on purpose (plan decision 8: protect L&R v2 bytes), which was reasonable for one more copy. With three copies, a chrome fix (e.g. signature-line padding, divider colours, the lh-pad breakpoint rule) must be applied by hand in three places, and nothing catches drift between the copies.
- **suggested_action:** After TASK-063/064 land, extract pure string helpers (e.g. `buildLetterheadSignoffBlock(tpl, signoff)`, `buildLetterheadRuleSection(c, sidePad)`, `buildLetterheadCanvasFooter(tpl)`) and call them from all three builders. Before refactoring, add Ctrl+Shift+T rows that pin full-string equality of buildLetterheadMjml(lernerRoweV2, lhContent) and buildLetterheadSMMjml(sweeneyMerrigan, ...) to snapshots taken before the change, so L&R v2 / SM bytes provably do not change. If the decision is to keep the copies, add a harness row asserting the three sign-off blocks emit identical strings for the same inputs.
- **resolved_by:** TASK-067 (4bff26f)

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
- **status:** resolved
- **location:** index.html:11754 (runCopyAction `promoToggle.isOn() && !turndown`), index.html:10868-10869 (render promoJsonError / UTM warning gates), index.html:11167 (templateFormLayout promoSegHidden)
- **description:** Whether the Gmail Promo module applies to the selected template is now encoded in four places: templateFormLayout's `promoSegHidden`, the runCopyAction promo-validation gate, and two separate `!isTurndownLayout(tpl)` gates in render(). The same split already exists for the CTA (`ctaSegHidden` vs. `!referral && !newsletter && !turndown` in runCopyAction). A future layout that hides Promo (or a change to which layouts carry it) must update all sites by hand; missing the render() gates shows a stale promoJsonError from the previous template, missing the runCopyAction gate blocks Copy HTML on hidden fields.
- **suggested_action:** Derive a single predicate, e.g. `const promoApplies = !templateFormLayout(tpl, calloutEnabled, stepsEnabled).promoSegHidden;` (or a small `layoutCarriesPromo(tpl)` helper that templateFormLayout also uses), and use it in runCopyAction and both render() gates. Same treatment for `ctaOn` via `ctaSegHidden`.
- **resolved_by:** TASK-070

## FIND-SPRINT-018-5
- **source:** TASK-063 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** resolved
- **location:** index.html:3134 (createRichEditor mount line), index.html:3140 (setRichEditorHtml), index.html:8095 / 8101 (turn-down seeding harness row)
- **description:** setRichEditorHtml(q, html) is the documented sanitizing seeding path (CODE-PATTERNS createRichEditor entry), but createRichEditor's own mount line repeats the identical `q.setContents(q.clipboard.convert({ html: String(... || '') }), ...)` expression with source 'silent', and the new harness row also inlines `clipboard.convert` twice for its 'silent' writes. Two copies of the sanitizing mount expression can drift (e.g. if the clipboard matcher setup or the String coercion changes).
- **suggested_action:** Add an optional third parameter `source = 'api'` to setRichEditorHtml, call `setRichEditorHtml(q, opts.html, 'silent')` from createRichEditor, and use it in the harness row's typed-copy setup and finally-restore. Update the CODE-PATTERNS entry if the signature changes.
- **resolved_by:** TASK-070

## FIND-SPRINT-018-6
- **source:** TASK-064 (verifier)
- **type:** improvement
- **severity:** medium
- **status:** resolved
- **location:** index.html (function applyTurndownVariantDefaults / function setRichEditorHtml)
- **description:** applyTurndownVariantDefaults writes through setRichEditorHtml with source 'api', which Quill's history module records. Verified via CDP: type into the opening, flip the Recipient toggle to B (opening, scope and closing replaced with B copy), then press Ctrl+Z in the opening editor: the opening reverts to the typed variant-A text ("...about your {{CaseType.FriendlyName}} case...") while the toggle stays on and the panel still shows the Relationship row. The preview then reads "about your personal injury case" above a B panel, the A-wording-under-B-panel mismatch that IDEA-014 Q1's always-overwrite answer was meant to prevent. Undo is per-editor, so scope and closing stay B. Upside: Ctrl+Z is the only way to recover typed copy lost to a flip.
- **suggested_action:** Decide whether flip-undo is a feature (document it in README as the way to recover typed copy after a flip, and note that it does not flip the toggle back) or a hazard (clear each editor's history after the overwrite with `q.history.clear()`, or write the defaults with source 'silent' plus an explicit scheduleRender). A render() warning when the opening contains the other variant's distinctive phrase would cover both.
- **resolved_by:** TASK-064

## FIND-SPRINT-018-7
- **source:** TASK-064 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** resolved
- **location:** ARCHITECTURE.md (Template configs bullet, "its one exception is a Sign-off")
- **description:** TASK-064 inserted the Recipient-toggle clause between "seedTurndownDefaults() ... never overwrites typed copy;" and "its one exception is a Sign-off that still equals another template's seeded letterhead.signoff, which is replaced." "Its" now reads as referring to applyTurndownVariantDefaults(), which never touches the Sign-off, while the exception belongs to seedTurndownDefaults(). The bullet is now ambiguous about which function replaces the Sign-off.
- **suggested_action:** Move the "its one exception ..." clause back directly after "never overwrites typed copy", or rewrite it as "seedTurndownDefaults()'s one exception ...".
- **resolved_by:** TASK-064

## FIND-SPRINT-018-8
- **source:** TASK-064 (verifier)
- **type:** bug
- **severity:** medium
- **status:** resolved
- **location:** index.html:8199-8202 (harness row "applyTurndownVariantDefaults overwrites all three editors", `finally`)
- **description:** Introduced by 2ea586b; it only shows up after Ctrl+Shift+T. In Quill 2, `setContents(..., 'silent')` still emits EDITOR_CHANGE, so the History module records 'silent' writes too. CDP trace: the harness's silent writes at 8128, 8134, 8188 and 8201 all call `history.record`. Before the fix, every harness write merged into one undo entry, because they all fell inside Quill's 1000 ms window, and that entry had roughly no net effect. Running the harness kept the user's own undo history: on kechesLead, typed " ONE TWO", four Ctrl+Z presses walked back to empty. Now the row's second `applyTurndownVariantDefaults()` clears history, and then the silent restore in `finally` records one new entry. Undoing that entry inserts the turn-down variant-A defaults. Reproduced on http://127.0.0.1:8080 with kechesLead (not a turn-down template): type in both body editors, run Ctrl+Shift+T and close it, press Ctrl+Z in the opening. The user's copy is replaced by "Dear {{Client.FirstName}}, Thank you for contacting Lerner & Rowe about your {{CaseType.FriendlyName}} case...", the closing likewise gets the A closing, and the user's earlier undo history is gone. Ctrl+Y recovers it. Product behavior (Recipient flip, then Ctrl+Z) is correct. The new code comment in applyTurndownVariantDefaults ("Not a 'silent' write: that would desync Quill's undo stack") is also inaccurate for Quill 2, because silent writes are recorded.
- **suggested_action:** In the row, before mutating, snapshot `qs.map(q => ({ undo: q.history.stack.undo.slice(), redo: q.history.stack.redo.slice() }))`. In `finally`, after the content restore, put back `q.history.stack = {undo, redo}` and set `q.history.lastRecorded = 0`. Consider the same snapshot and restore in the TASK-063 seed and copy-gating rows, which also write to live editors. Reword the applyTurndownVariantDefaults comment: 'api' is used so the render path sees a text-change, not because silent writes skip history.
- **resolved_by:** TASK-064

## FIND-SPRINT-018-9
- **source:** SPRINT-018 (sprint-code-reviewer)
- **type:** improvement
- **severity:** medium
- **status:** open
- **location:** README.md:214
- **description:** Stale TASK-062 prose survived TASK-064: README still says the form always renders the self variant, but the Recipient toggle now ships. README.md:214: "The on-behalf variant adds a Relationship row (`{{InjuredParty.Relationship}}`); for now the form always renders the self variant." The merged 2026-10-28 CHANGELOG entry also contradicts itself. CHANGELOG.md:7 (TASK-062 bullet) says "Until the recipient toggle lands, the builder renders the self variant." Line 17 (TASK-064 bullet) of the same dated entry then describes the toggle. README.md:48 (Turn-down templates workflow) already documents the toggle correctly, so the README now gives two answers. This breaks the CLAUDE.md convention that behavior changes ship with their docs. The Ctrl+Shift+T anchor-drift guard cannot catch stale prose.
- **suggested_action:** In README.md:214, replace "for now the form always renders the self variant" with "the form's Recipient toggle (see Turn-down templates above) switches between the self and on-behalf variants". In CHANGELOG.md:7, delete the sentence "Until the recipient toggle lands, the builder renders the self variant." because the same dated entry adds the toggle.
- **resolved_by:** 








Suspected tasks: TASK-062, TASK-064

## FIND-SPRINT-018-10
- **source:** SPRINT-018 (sprint-code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** resolved
- **location:** index.html:4313 (function readTurndownContent)
- **description:** readTurndownContent(tpl) keeps a dead `tpl` parameter. At TASK-062 (b833a6d) it read `scopeHtml: tpl.turndown.defaults.self.scopeHtml`. TASK-063 switched that to `turndownScopeQuill.root.innerHTML`, and TASK-064 made `onBehalf` read `turndownOnBehalf`, so nothing reads `tpl` anymore. Callers still pass it: buildMjml (`readTurndownContent(tpl)`, index.html:3678) and two harness rows (`readTurndownContent(templates.lernerRoweTurnDown)`, index.html:8116, 8262). The signature suggests the function reads template config when it only reads the DOM. Sibling readers (readLetterheadContent(), readNewsletterContent()) take no arguments.
- **suggested_action:** Change the signature to `readTurndownContent()`, matching readLetterheadContent(). Update the buildMjml dispatch line and the two harness rows. Update the ARCHITECTURE MJML build pipeline bullet if it quotes the parameter (it currently writes `readTurndownContent()`, so it already matches).
- **resolved_by:** TASK-067 (4bff26f)







Suspected tasks: TASK-062, TASK-063, TASK-064

## FIND-SPRINT-018-11
- **source:** SPRINT-018 (sprint-code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** resolved
- **location:** index.html:7931, 8084, 8185 (harness section comments)
- **description:** The sprint's three harness section markers collide with the existing numbering. Existing markers: `// --- Section 20c2: Keches Law Group (KLG) ESP v2 ...` (7848). Sprint markers: `// --- Section 20c3: Turn-down layout (IDEA-014) ...` (TASK-062, 7931), then `// --- Section 20c-2: Turn-down form (TASK-063) ---` (8084) and `// --- Section 20c-3: Turn-down recipient toggle (TASK-064) ---` (8185). "20c-2" and "20c-3" read as duplicates of 20c2 / 20c3, which belong to different sections. Grepping a section number now finds two unrelated blocks.
- **suggested_action:** Renumber the two later markers to follow 20c3, for example `Section 20c4: Turn-down form` and `Section 20c5: Turn-down recipient toggle`. These are comments only, so no row count or doc anchor changes.
- **resolved_by:** TASK-070






Suspected tasks: TASK-063, TASK-064

## FIND-SPRINT-018-12
- **source:** TASK-065 (verifier)
- **type:** claude-md
- **severity:** medium
- **status:** open
- **location:** CLAUDE.md (Stack & Tooling: "Test: no test command detected"), CODE-PATTERNS.md
- **description:** The Ctrl+Shift+T harness is effectively the project's test suite, and earlier CHANGELOG entries cite "a headless Edge run", but no runnable recipe is written down anywhere. CLAUDE.md says "no test command detected", so the TASK-065 executor skipped the run and shipped a harness row that fails (it expected 3/4 bold field values where the panel has 2/3; the 3/4 in the neighbouring hooks row includes the status row). The verifier ran the harness headless in about 30 seconds: `python -m http.server <port> --bind 127.0.0.1`, then `msedge --headless=new --remote-debugging-port=<p> --user-data-dir=<tmp> http://127.0.0.1:<port>/index.html`, then a Node 24 CDP script (built-in fetch + WebSocket) that dispatches a Ctrl+Shift+T `KeyboardEvent` on `document` and counts `#testHarnessBody .harness-row.pass/.fail`, listing the failing labels.
- **suggested_action:** Add a "Running the harness headless" recipe to CODE-PATTERNS.md (or a checked-in `scripts/run-harness.mjs`), and change CLAUDE.md's Test line to point at it, so executors run the harness before committing instead of falling back to static checks.
- **resolved_by:** 

## FIND-SPRINT-018-13
- **source:** TASK-065 (verifier)
- **type:** claude-md
- **severity:** low
- **status:** open
- **location:** (headless harness recipe proposed in FIND-SPRINT-018-12)
- **description:** Two pitfalls to fold into the headless-harness recipe from FIND-SPRINT-018-12. (1) Headless Edge can expose an `edge://sync-confirmation-dialog` page target; a CDP runner that takes the first `type === 'page'` target attaches to it and reports `total: 0`. The runner must pick the target whose URL contains the server port (the loop-2 copy hard-coded `8097`, so it needs a port argument). Passing `--disable-sync --no-first-run --no-default-browser-check` also helps. (2) Cleanup: matching processes by a command-line substring (for example the profile dir name) also matches the shell running the kill command, which kills that shell and returns exit 255. Stop processes by the PIDs captured at launch, or filter on `Name -eq 'msedge.exe'` / `python.exe`.
- **suggested_action:** When the recipe or `scripts/run-harness.mjs` is written, take server and debug ports as arguments, select the page target by URL, and document a PID-based teardown that leaves other msedge processes alone.
- **resolved_by:** 
