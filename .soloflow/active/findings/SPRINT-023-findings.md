---
sprint: SPRINT-023
pending_count: 30
last_updated: "2026-11-20T17:02:08.929Z"
---
# Findings Queue

SPRINT-SPRINT-023 started with missing infra: playwright; tests deferred.

## FIND-SPRINT-023-1
- **source:** TASK-093 (verifier)
- **type:** bug
- **severity:** medium
- **status:** resolved
- **location:** js/helpers.js:449 (and js/helpers.js:478)
- **description:** The mismatch rule `/(\S+) doesn't match (\S+)/` is unanchored and is tested before the Expecting-set rules, so it also matches marketer prose inside a Parse error's source excerpt. Reproduced against live Handlebars 4.7.8: `<p>Sizes doesn't match {{</p>` yields `Parse error ... "...zes doesn't match {{</p></td></tr></tabl" ... got 'INVALID'`, which classifies as `mismatch` and humanizes to `Body copy: mismatched template tags — {{#...zes}} is closed with {{/{{</p></td></tr></tabl}}.`. That echoes raw compiled-HTML excerpt text to the marketer, against the CLAUDE.md humanize convention. Needs literal "doesn't match" within about 20 characters before a broken tag, so rare, but the real Handlebars mismatch message always starts with the opener name (`if doesn't match equals - 12:60`).
- **suggested_action:** Anchor both regexes as `/^(\S+) doesn't match (\S+)/` (or `^(\S+) doesn't match (\S+) - \d+:\d+`), and add a corpus or unit case with "doesn't match" prose before a broken tag asserting kind `unclosed-tag`/`parse`.
- **resolved_by:** TASK-093

## FIND-SPRINT-023-2
- **source:** TASK-093 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/helpers.js:451
- **description:** `/requires exactly one argument/` also matches Handlebars' `#with requires exactly one argument` (verified live: `{{#with}}x{{/with}}` in render mode), but the if-args sentence names only `{{#if}}` and `{{#unless}}`, so a broken `{{#with}}` tag gets advice about a helper the marketer did not use.
- **suggested_action:** Capture the helper name from `^#(\w+) requires exactly one argument` and name it in the sentence, or make the sentence helper-neutral.
- **resolved_by:** 

## FIND-SPRINT-023-3
- **source:** TASK-093 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/editor.js:585
- **description:** The content-scan path of attributeTemplateError checks each field in isolation. A block opened in one field and closed in another (e.g. `{{#if Client.Spanish}}` in body above CTA, `{{/if}}` in body below) is a valid document but leaves that field reporting an unclosed opener. If a real unclosed block then sits in a field outside TEMPLATE_ERROR_SOURCES (letterhead headline, referral callout, newsletter blocks), the scan finds exactly one hit and names the wrong field, which breaks the "biased toward giving up" contract. If the real fault is in a listed field it correctly declines to 'Template' (2 hits).
- **suggested_action:** Either document cross-field blocks as unsupported, or decline when the concatenation of all source texts is itself balanced (the fault must then be elsewhere).
- **resolved_by:** 

## FIND-SPRINT-023-4
- **source:** TASK-093 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** CODE-PATTERNS.md:119
- **description:** The humanizeTemplateError Attribution bullet still says `TEMPLATE_ERROR_SOURCES` is "defined immediately above `humanizeTemplateError`". Since the module split, TEMPLATE_ERROR_SOURCES lives in js/editor.js (line 542) and humanizeTemplateError lives in js/helpers.js. The sentence predates TASK-093 (present at base 9ea9d6e), but TASK-093 rewrote the surrounding bullet and kept it.
- **suggested_action:** Replace with "defined in js/editor.js immediately above attributeTemplateError".
- **resolved_by:** 

## FIND-SPRINT-023-5
- **source:** TASK-093 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/helpers.js:442
- **description:** With the anchored `MISMATCH_RE = /^(\S+) doesn't match (\S+)/`, a mismatch between bracket-literal block names that contain whitespace (live Handlebars 4.7.8: `{{#[a b]}}x{{/[c d]}}` throws `a b doesn't match c d - 6:64`) no longer classifies as `mismatch`; it falls to `unknown` and gets the generic "a {{…}} tag could not be processed" line. Before the anchor it matched mid-string and produced a wrong sentence (`{{#b}} is closed with {{/c}}`), so the new output is safer, but the marketer loses the specific mismatch hint. Not covered by the corpus or unit tests. Bracket-literal names with spaces are very unlikely in marketer copy.
- **suggested_action:** Optional: match `^(.+?) doesn't match (.+?)(?: - \d+:\d+)?$` (still anchored at both ends so excerpt prose cannot match, since Parse-error messages start with "Parse error"), or leave as is and note the limitation.
- **resolved_by:** 

## FIND-SPRINT-023-6
- **source:** TASK-094 (verifier)
- **type:** bug
- **severity:** low
- **status:** open
- **location:** js/editor.js:955
- **description:** loadTestData's catch arm still shows the raw JSON.parse exception text to the marketer: `setTestDataHint(\`Invalid JSON: ${e.message}\`, 'error')` (e.g. V8's "Unexpected token } in JSON at position 42"). Position offsets and parser tokens are the kind of library text the CLAUDE.md "library errors must be humanized" rule forbids. This predates TASK-094 and is outside its MJML scope (no mjml2html involvement); found while sweeping editor.js for remaining raw `e.message` displays. The other mjml2html call site, compilePartnerFragment in js/partner.js:167, already routes all failures through humanizePartnerError and needs nothing.
- **suggested_action:** Add a small humanizer (or a fixed sentence such as "Test data is not valid JSON. Check for a missing comma, quote or brace.") and send the raw message to console.warn, following the humanizeMjmlError pattern.
- **resolved_by:** 

## FIND-SPRINT-023-7
- **source:** TASK-094 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/helpers.js:546
- **description:** The invalid-value sentence ("a size or colour in this template is in the wrong format") is pinned for every `^Attribute \S+ has invalid value:` message, but mjml's validator emits the same shape for non-unit types too (e.g. Enum values such as `align="middle"`, booleans, integers). For those the sentence names the wrong kind of setting. Only the Unit shape is in the captured corpus. The wording came from the plan's suggested sentence; low impact because the action ("tell the template maintainer") is still correct.
- **suggested_action:** Capture an Enum invalid-value message into scripts/golden/inputs/mjml-errors.json and either make the sentence type-neutral ("a setting in this template has a value the email builder does not accept") or branch on `for type Unit|Color`.
- **resolved_by:** 

## FIND-SPRINT-023-8
- **source:** TASK-094 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/editor.js:1059
- **description:** `mjmlWarningLine` de-duplicates by sentence and joins the distinct sentences with a space, and every soft-mode sentence starts with "Layout notice:". When a template produces two or more kinds of warning (for example illegal attribute plus wrong nesting), #warn shows "Layout notice: ... tell the template maintainer. Layout notice: ... Tell the template maintainer." The prefix and the call to action repeat. Shipped templates compile with zero warnings, so only a broken template config shows this. Related nit in the same function's caller: the render() catch arm does not reset `lastMjmlConsoleKey`, so after a build failure an unchanged warning set that recompiles cleanly is not logged to the console again (console-only, harmless).
- **suggested_action:** Have humanizeMjmlError return the bare sentence body (or export the prefix as a constant), and let mjmlWarningLine emit "Layout notice: " once, followed by the de-duplicated bodies and a single "Tell the template maintainer." Update the pinned `expected` strings in scripts/golden/inputs/mjml-errors.json and the harness row in the same change. Optionally set `lastMjmlConsoleKey = ''` in the catch arm.
- **resolved_by:** 

## FIND-SPRINT-023-9
- **source:** TASK-095 (verifier)
- **type:** improvement
- **severity:** low
- **status:** resolved
- **location:** js/editor.js:629
- **description:** `copySyntaxError` catches every exception from `Handlebars.parse`, including a `ReferenceError: Handlebars is not defined` when the Handlebars CDN script (index.html:12) fails to load while Quill/MJML load. In that case every SendGrid Copy is refused for 8 s with `Template: a {{…}} tag could not be processed — check its spelling and braces.` (verified via humanizeTemplateError('Handlebars is not defined','Template')), sending the marketer hunting for a tag problem that does not exist. Partial CDN failure is rare and the preview's test-data scan also depends on Handlebars, so impact is low.
- **suggested_action:** In copySyntaxError, skip (return '') or return a distinct "The template checker did not load — reload the page" message when `typeof Handlebars === 'undefined'` or the caught error is not a Handlebars parse/compile error.
- **resolved_by:** not-reproducible: js/preview.js:33 calls Handlebars.registerHelper at module load, so a missing Handlebars global prevents editor.js from running (TASK-095 review)

## FIND-SPRINT-023-10
- **source:** TASK-095 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** js/dev/harness.js:3341
- **description:** `withCopyGateFixture` (and the earlier "runCopyAction turn-down gating" row it copies) calls `clearCopyErrorTimer()` in finally, which cancels the only code path that removes `els.copyBtn`'s `error` class set by `showCopyError`. After a harness run the main Copy HTML button keeps the `error` (shake/red) class until the next real copy error times out. Restoring `#copyError` text/visibility does not cover it. Harness-only state leak; the test assertions are unaffected.
- **suggested_action:** In both fixtures' finally blocks, save `els.copyBtn.classList.contains('error')` up front and restore it with `classList.toggle('error', saved)`.
- **resolved_by:** 

## FIND-SPRINT-023-11
- **source:** TASK-096 (verifier)
- **type:** improvement
- **severity:** medium
- **status:** resolved
- **location:** js/helpers.js:134
- **description:** In `normalizeLinkTarget`, the braced branch checks the inner path only against `LINK_PATH`. The `www.` / `LINK_WEB_SUFFIXES` refusal applies only to bare values. As a result `{{www.example.com}}`, `{{ www.example.com }}`, `{{example.com}}` and `{{{example.org}}}` are accepted as variables (measured: `buildLinkHref('url','{{example.com}}') === '{{example.com}}'`). IDEA-018 names `href="{{www.example.com}}"` as the silently-empty href it set out to remove (it renders `href=""` with real data and no warning). A marketer who wraps an address in braces, which the old copy invited, still gets that result. The plan wording ("validate the inner path as below") is ambiguous, and link-href.test.mjs pins the current acceptance in its table.
- **suggested_action:** Decide whether braced inner values should get the same web-address refusal as bare values. If so, apply the `www.` / suffix check to the braced `p` too, and move `{{www.example.com}}` into the refused rows of the TABLE (it is already in EXPECTED_CHANGED, so the differential set stays the same).
- **resolved_by:** TASK-096

## FIND-SPRINT-023-12
- **source:** TASK-096 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/helpers.js:133
- **description:** `/^(mailto|tel|sms):/i` accepts a scheme with nothing after it. `normalizeLinkTarget('tel:')`, `('mailto:')` and `('sms:')` all return `ok: true`, so the link dialog's URL type and the URL-variable CTA accept a link with no target, and the CTA passes the Copy gate. The dialog's Phone type already refuses an empty `tel:` (applyLink closes without applying when href === 'tel:').
- **suggested_action:** Require at least one character after the colon, e.g. `/^(mailto|tel|sms):\S/i`, and add `tel:` / `mailto:` to the link-href corpus.
- **resolved_by:** 

## FIND-SPRINT-023-13
- **source:** TASK-096 (verifier)
- **type:** claude-md
- **severity:** low
- **status:** open
- **location:** .soloflow/active/plans/safe-template-output/TASK-096-plan.md (Implementation Step 1)
- **description:** The plan's step-1 sweep, which is also its completion gate ("no hits may remain in js/"), includes the pattern `or {{eligibilityLink}}`. Step 4 then prescribes the new hint text `A full https://… address, or a variable name (eligibilityLink or {{eligibilityLink}}).`, which matches that pattern (js/editor.js:185 and :380). Following the plan exactly therefore fails its own gate. The AC-level grep is correct; only the step-1 sweep is self-contradictory. A planner writing copy-sweep gates should check the gate against the replacement copy the plan itself prescribes.
- **suggested_action:** Planner guidance: when a plan prescribes both a removal sweep and replacement copy, run the sweep regex against the new strings before finalizing the plan.
- **resolved_by:** 

## FIND-SPRINT-023-14
- **source:** TASK-096 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** js/dev/harness.js:3421 (`withCtaVariableFixture`) and :3527 ("CTA URL variable keeps braced token")
- **description:** Two gaps in the TASK-096 harness fixture. (1) The braced-token row checks only `href` and `!invalid`, so it never shows that a valid URL-variable destination gets past the new Copy gate. The fixture also runs `runCopyAction()` against a stale `state.lastHtml` without calling `render()` first, so `calls.length` depends on whatever was rendered before. `renderPredicateFixtures` is synchronous: a Promise returned from `check` is truthy and always passes. The stubbed `hooks.copyTextToClipboard` is called synchronously inside `runCopyAction()`, so `calls.length` is the right synchronous signal. (2) The fixture repeats the FIND-SPRINT-023-10 leak: `clearCopyErrorTimer()` in `finally` leaves the `error` class on `els.copyBtn` after the two blocking rows run.
- **suggested_action:** In `withCtaVariableFixture`, save `els.copyBtn.classList.contains('error')` and restore it in `finally` (the FIND-10 fix). Call `render()` after setting the destination and before `runCopyAction()`. In the braced-token row, also assert `r.calls.length === 1`. Keep the checks synchronous.
- **resolved_by:** 

## FIND-SPRINT-023-15
- **source:** TASK-097 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/url-variables.js:46
- **description:** `validateVariableName` maps every `!r.ok` from `normalizeLinkTarget` to code `'invalid'` (the plan prescribes this mapping, and the AC table expects `www.example.com` -> `'invalid'`). `normalizeLinkTarget` already returns a distinct `reason: 'web-address'`, though, so `www.example.com` and `example.com` get the message "Use a variable name made of letters, numbers, _ and dots...", when the user typed a web address. The message also leaves out characters that `LINK_PATH` accepts (`-`, `$`, a leading `@`). TASK-099 shows this message in `#urlVarAddHint`; no later plan branches on the code.
- **suggested_action:** When the Add form lands (TASK-099), consider keeping code `'invalid'` but using the "not a web address" sentence when `r.reason === 'web-address'`. If that changes, update the AC table in url-variables.test.mjs.
- **resolved_by:** 

## FIND-SPRINT-023-16
- **source:** TASK-097 (verifier)
- **type:** bug
- **severity:** low
- **status:** open
- **location:** js/helpers.js:120 (LINK_PATH), reached through js/url-variables.js validateVariableName
- **description:** `validateVariableName` accepts `else`, `this` and `@index` (measured: each returns `{ ok: true }`). They pass because `LINK_PATH` allows any identifier and an optional leading `@`. When a library entry is inserted as `{{else}}` outside a block, Handlebars reads it as the inverse token, not a variable, which is expected to be a parse error. `{{this}}` / `{{@index}}` resolve to context values, not data fields. This was not checked against Handlebars here, because the library is CDN-only and Node has no copy. The issue is pre-existing in TASK-096's predicate, but the library makes it more likely, because a name is stored once and inserted many times.
- **suggested_action:** In the browser, check whether `Handlebars.compile('<a href="{{else}}">')` throws. If it does, refuse Handlebars keywords (`else`, `this`) and `@`-data names in `validateVariableName`, or in `LINK_PATH` if link targets should refuse them too. Run the old and new forms side by side per the CLAUDE.md predicate rule.
- **resolved_by:** 

## FIND-SPRINT-023-17
- **source:** TASK-097 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** js/url-variables.js:169-192 (parseLibraryFile)
- **description:** Three leniencies in import-file parsing. (1) An entry with no `name` gives `name-invalid` with `detail.name: ''`, which humanizes to `URL variables file: "" is not a valid variable name.` and names no entry; `detail.index` exists but the message does not use it. (2) A missing `label` / `brands` is accepted (label defaults to the name, brands to `[]`). The plan lists "a non-string label, or a non-array brands" under `entry-invalid`, and `undefined` is non-string, so this is a judgment call that departs from the plan's literal text. (3) `version: 0` or a negative integer is accepted as current (only `> 1` is refused).
- **suggested_action:** In TASK-100 (import UI), fall back to "entry {n}" wording when `detail.name` is empty. Either document the missing-label/brands default in CODE-PATTERNS "URL variable library" or make it `entry-invalid`. Consider `version < 1` -> `version-missing`.
- **resolved_by:** 

## FIND-SPRINT-023-18
- **source:** TASK-097 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** resolved
- **location:** js/url-variables.js:228-242 (createUrlVariableStore: notify, set)
- **description:** Two store-hardening gaps. They are harmless now and become reachable once TASK-099 and TASK-100 wire the store. (1) `notify` calls subscribers inline with no isolation. TASK-100 adds `urlVariableStore.subscribe(renderCtaVariableOptions)`. If that callback throws (for example, a missing `#ctaVariable` during a harness swap), the exception escapes `set()` after the write has already persisted. TASK-099's Add/Edit/Import handlers then abort partway: inputs are not cleared, the list is not re-rendered, and no status sentence is shown, even though the data was saved. Any later subscriber is also skipped. (2) `set(next)` does `sanitizeOverrides(next) || emptyOverrides()`, so a malformed argument (wrong `version`, missing `hidden` array, `null`) silently persists empty overrides. That wipes every custom entry and edit with no error. All planned callers pass `upsertEntry` / `removeEntry` / `overridesFromList` / `emptyOverrides()` output, so this is a footgun, not a live bug.
- **suggested_action:** (1) In `notify`, wrap each `fn()` in try/catch with `console.warn('URL variable subscriber failed:', e)`, so one subscriber cannot break `set()` or the other subscribers. (2) In `set`, when `sanitizeOverrides(next)` returns null, return false without writing (or throw a developer-facing Error), and keep `reset()` as the only path to empty overrides. Add a unit test for each in url-variables.test.mjs. Fold this into TASK-099 or TASK-100, since both touch store call sites.
- **resolved_by:** TASK-100

## FIND-SPRINT-023-19
- **source:** TASK-098 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** resolved
- **location:** css/styles.css:775-786
- **description:** The new footer and settings-drawer rules were inserted between the existing `/* Developer test harness — overrides on the shared modal shell */` comment and the `#testHarness` rules it introduces. The harness comment now sits directly above `/* Footer + settings drawer */`, so it no longer heads its own block and reads as if it describes the settings rules.
- **suggested_action:** Move the `/* Footer + settings drawer */` block (10 lines) above the harness comment so the harness comment is again directly followed by `#testHarness .modal-body`.
- **resolved_by:** TASK-098

## FIND-SPRINT-023-20
- **source:** TASK-098 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** resolved
- **location:** ARCHITECTURE.md:40
- **description:** Plan step 8 asked for a new Major Components bullet "Settings drawer". The executor appended the settings-drawer prose as a run-on "Settings drawer: ..." sentence group inside the existing **UI controls** bullet, which was already the longest paragraph in the file (pickers, newsletter cards, localStorage helpers). The content is accurate (footer link, `#settingsModal`, `createSettingsPanel`, re-render on open, empty text, focus, Escape order, no localStorage), but it is hard to find, and TASK-099/TASK-100 will append the URL-variable section there too.
- **suggested_action:** Split it out into its own `- **Settings drawer** (...)` bullet under Major Components / Layers when TASK-099 updates the docs.
- **resolved_by:** TASK-098

## FIND-SPRINT-023-21
- **source:** TASK-098 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** resolved
- **location:** js/editor.js:2272 (also 315, 2233, 2245)
- **description:** Every modal closes on `click` when `e.target` is the overlay. A click whose mousedown and mouseup land on different elements is dispatched to their common ancestor, so a drag-select that starts in a text field inside the dialog and is released over the backdrop closes it. For the settings drawer the backdrop is the whole area left of a 520px right-hand panel, and TASK-099 puts name and URL text inputs in it, so a marketer selecting text in a field can lose unsaved typed input. The link modal has the same exposure today.
- **suggested_action:** Record the `mousedown` target on each overlay and close on `click` only when both mousedown and click targets are the overlay itself (one small shared helper, e.g. `closeOnBackdrop(overlay, close)`, used by all four modals). Add a harness row that dispatches mousedown on an inner input and click on the overlay and expects the drawer to stay open.
- **resolved_by:** TASK-099

## FIND-SPRINT-023-22
- **source:** TASK-099 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/editor.js:315, 2233, 2245 (link, link report and HTML modal backdrop click handlers)
- **description:** FIND-SPRINT-023-21 was marked resolved by TASK-099, but TASK-099 applied the mousedown-origin guard only to `#settingsModal` (js/editor.js:2278-2289). The link modal still closes when a drag-select that starts in its URL/text input is released over the backdrop, which FIND-21 named as having "the same exposure today". The suggested shared `closeOnBackdrop(overlay, close)` helper was not introduced, so the settings drawer's guard is a one-off.
- **suggested_action:** Extract the settings guard (mousedown flag + `e.detail === 0` fallback) into a small helper and use it for the link, link report and HTML modals; add one harness row for the link modal mirroring "Settings: a press that starts in the drawer and ends on the backdrop keeps it open".
- **resolved_by:** 

## FIND-SPRINT-023-23
- **source:** TASK-099 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** js/dev/harness.js (row "URL variables: export and import buttons", ~line 5675)
- **description:** The row's final clause `parseLibraryFile(JSON.stringify({ format, version: 1, entries: urlVariableStore.entries() })).ok` parses a string the row builds itself, not the exported Blob, so it is tautological. The row actually proves only that a non-empty `application/json` Blob was created; the Blob's content is covered indirectly (the handler passes `exportUrlVariablesText(store).text`, which the Node seam test round-trips). The plan AC said the click "produces text accepted by parseLibraryFile".
- **suggested_action:** Capture the content synchronously by stubbing `window.Blob` (record `parts[0]`, restore in finally) and run `parseLibraryFile` on the captured text; drop the self-built JSON clause.
- **resolved_by:** 

## FIND-SPRINT-023-24
- **source:** TASK-099 (verifier)
- **type:** claude-md
- **severity:** low
- **status:** open
- **location:** .soloflow/active/plans/url-variable-library/TASK-099-plan.md (AC "Exactly one settings section is registered")
- **description:** The AC verification `grep -c "registerSection(" js/editor.js` prints 1 cannot pass: TASK-098 left the comment `// Settings drawer. Sections are registered with settingsPanel.registerSection({ id, title, render }).` at js/editor.js:2264, so the grep prints 2 with exactly one real call. The harness row likewise counts only `URL_VARIABLES_SECTION_ID` occurrences in `sectionIds()`, not that the total is 1. Planners writing grep-count ACs should anchor on code (e.g. `^settingsPanel\.registerSection\(`) rather than a bare substring that comments can match.
- **suggested_action:** Plan-authoring guidance: grep-count acceptance checks must anchor to a line start or exclude comment lines; when a criterion says "exactly one X", the runtime check should assert the total count.
- **resolved_by:** 

## FIND-SPRINT-023-25
- **source:** TASK-099 (verifier)
- **type:** claude-md
- **severity:** medium
- **status:** resolved
- **location:** .soloflow/active/plans/url-variable-library/TASK-100-plan.md (files_readonly: js/url-variables.js)
- **description:** FIND-SPRINT-023-18 (store `notify` has no subscriber isolation; `set()` with malformed input persists empty overrides) suggests folding the fix into TASK-099 or TASK-100, but both plans list js/url-variables.js as files_readonly. TASK-100 step adds `urlVariableStore.subscribe(renderCtaVariableOptions)`, which is exactly the trigger for part (1): if that subscriber throws, `set()` throws after persisting and TASK-099's Add/Edit/Hide/Reset/Import handlers abort before redraw and status. Part (2) is unreachable from TASK-099 (every set() caller passes upsertEntry/removeEntry/overridesFromList output, which always has version 1 and both arrays). No task in the epic owns the file.
- **suggested_action:** Add js/url-variables.js (and scripts/golden/url-variables.test.mjs) to TASK-100's files_owned, or schedule a small follow-up task before TASK-100 lands its subscriber.
- **resolved_by:** TASK-100

## FIND-SPRINT-023-26
- **source:** TASK-099 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** js/url-variables-section.js:177
- **description:** `removeRow` falls back to `doc.getElementById('urlVarAddName').focus()` instead of the section's own `nameIn` reference (declared at line 181, in closure scope). Every other handler in the section uses its local element references. With a document-level lookup, a second rendered instance (the harness "blocked storage" row already renders a scratch section into its own host) focuses the wrong input, and a section rendered into a detached container gets `null` and throws a TypeError after the store write succeeds, skipping nothing visible but surfacing a console error.
- **suggested_action:** Replace `(target || doc.getElementById('urlVarAddName')).focus()` with `(target || nameIn).focus()`.
- **resolved_by:** 

## FIND-SPRINT-023-27
- **source:** TASK-099 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/url-variables-section.js:167-169
- **description:** Hide on a "Shipped, edited" entry calls `removeEntry`, which drops the override and hides the name, so the marketer's label/brand edit is discarded. The confirm text ("Hide {{name}}? Reset to shipped list brings it back.") implies the entry comes back as it was; Reset (or re-adding the name) restores the shipped label and brands, not the edit.
- **suggested_action:** When `entry.origin === 'edited'`, use a confirm such as "Hide {{name}}? Your edits to it are discarded; Reset to shipped list brings back the shipped version." (and mirror the wording in README's Hide / Remove bullet if changed).
- **resolved_by:** 

## FIND-SPRINT-023-28
- **source:** TASK-100 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/dev/harness.js (section "CTA destination — Phone, URL variable, Web address (IDEA-020)", ~line 5706)
- **description:** Three harness coverage gaps in TASK-100's CTA rows. (1) TASK-096's review-round row "CTA URL variable: {{www.example.com}} blocks Copy" was deleted and not re-homed; no row now types `{{www.example.com}}` into Web address (or crafts it in URL variable) and asserts Copy is blocked. The plan's split list named only three TASK-096 rows, so this one fell through. (2) No row types a braced `{{eligibilityLink}}` / `{{{eligibilityLink}}}` into Web address; only the bare name is asserted to redirect. (3) No row dispatches a `change` event on `#ctaVariable`; every URL-variable row drives `setCtaVariableValue()`, so the real user path (the select's change listener that updates the value, drops the orphan option and clears `.invalid`) is uncovered, although the plan AC says "choosing another option removes the orphan option". The verifier ran all three as scratch rows against a copy of HEAD and they pass, so behaviour is correct; only the regression guard is missing. Separately, `withCtaFixture` still does not restore `els.copyBtn`'s `error` class (FIND-SPRINT-023-14 part 2 / FIND-10 leak).
- **suggested_action:** Add three rows to the CTA destination section: Web address `{{www.example.com}}` -> href '#', copyError === normalizeLinkTarget('{{www.example.com}}').message, calls 0; Web address `{{eligibilityLink}}` and `{{{eligibilityLink}}}` -> the "That is a variable name" message; with an orphan selected, set `els.ctaVariable.value = ''` (or another name) and dispatch `change`, then assert getCtaVariableValue(), no `data-orphan` option and no `.invalid`.
- **resolved_by:** 

## FIND-SPRINT-023-29
- **source:** TASK-100 (verifier)
- **type:** claude-md
- **severity:** low
- **status:** resolved
- **location:** ARCHITECTURE.md:64 (Data Model, `localStorage` bullet ending "and `emailBuilder.module.urlVariableLibrary`, which is not a toggle ...")
- **description:** The second Data Model bullet still says of `emailBuilder.module.urlVariableLibrary` "no UI writes it yet", which contradicts the bullet directly above it (line 63: written by `urlVariableStore.set()` / `reset()` from the URL variables settings section). The phrase predates TASK-099 (introduced in fd55810) and was not corrected when TASK-099 wired the settings section, nor by TASK-100. The anchor-drift guard cannot catch stale prose like this.
- **suggested_action:** Drop the duplicated urlVariableLibrary clause from line 64 (line 63 already describes the key fully), or replace "no UI writes it yet" with a pointer to the line-63 bullet.
- **resolved_by:** TASK-100

## FIND-SPRINT-023-30
- **source:** TASK-100 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/editor.js buildCtaHref web branch (~line 498) and runCopyAction web gate (~line 2165)
- **description:** The Web address CTA accepts any value `normalizeLinkTarget` returns as `kind: 'scheme'`, which includes `tel:`. A `tel:5551234567` typed into Web address passes Copy and renders with `target="_blank"` (compile.js:67 keys target on `isPhone`, i.e. the Phone type), the iOS Mail failure mode README documents for tel: links. README step 7 and the CHANGELOG list only https/http/mailto/sms for Web address, so `tel:` is an undocumented accepted input. Behaviour is inherited from TASK-096's combined URL mode, not new breakage.
- **suggested_action:** In the Web address gate, refuse `/^tel:/i` with a redirect message ("That is a phone link. Choose Phone.") mirroring the variable-name redirect, and make buildCtaHref return '#' for it; or derive isPhone from the href scheme. Add a harness row.
- **resolved_by:** 

## FIND-SPRINT-023-31
- **source:** TASK-101 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** js/editor.js:415 (`ctaVariableEntries`), called from js/editor.js:207 (`renderLinkVariableOptions`)
- **description:** `ctaVariableEntries()` (brand-filtered URL variable library for the current template) is now shared by the CTA select and the link dialog datalist, but its name still says CTA. A reader of `renderLinkVariableOptions` has to open the function to see it is not CTA-specific state.
- **suggested_action:** Rename to `brandVariableEntries()` (or `libraryEntriesForTemplate()`) and update the four call sites in js/editor.js; no doc references the old name.
- **resolved_by:** 

## FIND-SPRINT-023-32
- **source:** TASK-101 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/editor.js:194 (`updateLinkFields`, URL branch hint)
- **description:** The URL / variable hint always ends with "Saved variables appear as you type.", even when the brand-filtered library is empty (every entry hidden, or none tagged for the brand and no all-brand entries). The datalist then has no options and the sentence promises suggestions that never appear.
- **suggested_action:** Append the suffix only when `linkVariableOptions.options.length > 0` (renderLinkVariableOptions already runs before updateLinkFields in openLinkModal). Add a harness row that hides all entries and asserts the suffix is absent.
- **resolved_by:** 

## FIND-SPRINT-023-33
- **source:** SPRINT-023 end-of-sprint verification (TASK-101 x Moosend)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/editor.js renderLinkVariableOptions / openLinkModal
- **description:** The link dialog datalist suggests SendGrid library variables (shipped eligibilityLink is untagged, so it shows for all brands) in the Moosend newsletter (lernerRoweNewsletter), whose rich-text blocks share openLinkModal. Picking one inserts {{eligibilityLink}}, which sanitizeLinkUrl passes and Copy does not syntax-check for Moosend. Typing the bare name already produced the same href before the sprint, but the suggestion now steers marketers to SendGrid syntax in a template whose config forbids {{...}}.
- **suggested_action:** In renderLinkVariableOptions (or updateLinkFields), leave the datalist empty / detach list when templateDestination(...) === "moosend"; add a harness row on lernerRoweNewsletter.
- **resolved_by:** 

## FIND-SPRINT-023-34
- **source:** SPRINT-023 (sprint-code-reviewer)
- **type:** improvement
- **severity:** medium
- **status:** open
- **location:** js/editor.js:501 (buildCtaHref) and js/editor.js:2151-2193 (runCopyAction CTA gates)
- **description:** CTA destination resolution is implemented twice and has already drifted — TASK-096 added normalizeLinkTarget calls to both the render path and the Copy gate, and TASK-100 split both into three per-type branches again. buildCtaHref: `if (type === 'variable') { ... return buildLinkHref('variable', v) ?? '#'; } ... const r = normalizeLinkTarget(v); return r.ok && r.kind !== 'variable' ? r.href : '#';` runCopyAction: `} else if (getCtaType() === 'variable') { ... const r = normalizeLinkTarget(v); if (!r.ok) ctaLinkFormatMessage = r.message; ... } else { ... else if (r.kind === 'variable') ctaLinkFormatMessage = 'That is a variable name. ...'` The two copies must agree on which values are emitted vs blocked, and neither is reachable from Node tests because both read els/ctaVariableValue. FIND-SPRINT-023-30 (tel: accepted as Web address) is a symptom: any per-type rule has to be added in two places. js/editor.js grew by 317 lines this sprint, most of it this CTA/URL-variable consumer logic, while the epic otherwise moved logic into pure modules (url-variables.js, settings-panel.js, url-variables-section.js).
- **suggested_action:** Add a pure `resolveCtaDestination(type, raw)` (js/helpers.js or js/compile.js) returning `{ href, missing: 'phone number'|'CTA variable'|'CTA web address'|'', message, field: 'destination'|'variable' }`, with the phone validity check, the variable/web normalizeLinkTarget calls and the web-branch variable/scheme redirects in one place. buildCtaHref returns `r.href || '#'`; runCopyAction maps `missing`/`message`/`field` onto missing.push / markInvalid. Cover every type x input row in a new scripts/golden test (reuse the link-href corpus) so the FIND-30 tel: rule and future rules land once.
- **resolved_by:** 






Suspected tasks: TASK-096, TASK-100

## FIND-SPRINT-023-35
- **source:** SPRINT-023 (sprint-code-reviewer)
- **type:** improvement
- **severity:** medium
- **status:** open
- **location:** js/dev/harness.js:3320 (withCopyGateFixture), :3394 (withLinkDialogFixture), :3427 (withCtaFixture), :5514 (withUv)
- **description:** Four sprint tasks each wrote their own save/restore fixture over the same shared state, and the copies diverge. withCopyGateFixture (TASK-095) and withCtaFixture (TASK-096/100) both hand-roll the same list — template, #copyError text/visibility, hooks.copyTextToClipboard stub + calls[], ctaToggle, bodyAboveQuill + snapshotEditorHistory, state.lastHtml, clearCopyErrorTimer/clearAllInvalid — and both omit els.copyBtn's `error` class, which is why the same leak was reported three times (FIND-SPRINT-023-10, -14, -28). The library storage key is hard-coded twice as a literal: `const CTA_UV_KEY = 'emailBuilder.module.urlVariableLibrary';` (:3426, TASK-100) and `const uvKey = 'emailBuilder.module.urlVariableLibrary';` (:5509, TASK-099), although the harness already imports from ../url-variables.js and other sections import TENANT_STORAGE_KEY / TEST_DATA_STORAGE_KEY. withUv and withCtaFixture both save the key, reload the store and close the drawer. TASK-101's link-dialog rows wrap themselves in `withCtaFixture({ type: 'phone' }, ...)` only to get template + library restore. withLinkDialogFixture's setType re-implements the seg-control active/aria-pressed loop already in openLinkModal and wireSegControl. The harness grew by 974 lines this sprint.
- **suggested_action:** In js/dev/harness.js extract (1) `withCopyHarness(fn)` that stubs the copy hook and saves/restores #copyError, els.copyBtn's error class, state.lastHtml and invalid marks (fixing FIND-10/14/28 once); (2) `withUrlLibrary(fn)` that saves/restores URL_VARIABLE_STORAGE_KEY (imported, not a literal), reloads urlVariableStore and closes settingsPanel; (3) a `withTemplate(key, fn)` restore. Rebuild withCopyGateFixture, withCtaFixture and withUv on these, and switch the TASK-101 link-dialog rows to withUrlLibrary + withTemplate instead of withCtaFixture({ type: 'phone' }). Replace withLinkDialogFixture's setType loop with a click on the matching linkTypeButtons entry.
- **resolved_by:** 





Suspected tasks: TASK-095, TASK-096, TASK-099, TASK-100, TASK-101

## FIND-SPRINT-023-36
- **source:** SPRINT-023 (sprint-code-reviewer)
- **type:** improvement
- **severity:** medium
- **status:** open
- **location:** js/url-variables-section.js:17-24, 218-250 vs js/editor.js:1914-1966 (nlLocalDateStamp, nlDraftSave / nlDraftFile handlers)
- **description:** The URL variables Export/Import (TASK-099) clones the newsletter-draft Save/Load plumbing instead of sharing it. Date stamp: `function localDateStamp(d) { const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + ...` vs `export function nlLocalDateStamp() { const d = new Date(); const p = n => String(n).padStart(2, '0'); ...`. Download: both do `URL.createObjectURL(new Blob([text], { type: 'application/json' }))`, append an <a download>, click, remove, `setTimeout(() => URL.revokeObjectURL(url), 0)`. Load: both pre-check `file.size > MAX_BYTES`, clear the input, use FileReader with onerror -> 'file-read-failed' and onload -> parse -> confirm-on-replace. The error-code vocabularies also overlap (not-json, not-object, version-missing, version-newer, too-large, file-read-failed) in humanizeDraftError and humanizeLibraryFileError, and CODE-PATTERNS documents the two as separate patterns. A third versioned JSON file (e.g. test data export) would copy it again.
- **suggested_action:** Add DOM-light helpers to js/helpers.js: `localDateStamp(d = new Date())`, `downloadTextFile(doc, name, text, type = 'application/json')` and `readTextFile(file, maxBytes, { onTooLarge, onError, onText })` (or a Promise form). Use them from both the newsletter draft handlers in js/editor.js and the URL variables section (which can still keep its Node-testable importUrlVariablesText seam). Add one CODE-PATTERNS entry, 'Versioned JSON file export/import', that both parseNewsletterDraft and the URL variable library point to, listing the shared error codes.
- **resolved_by:** 




Suspected tasks: TASK-099

## FIND-SPRINT-023-37
- **source:** SPRINT-023 (sprint-code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** CODE-PATTERNS.md:130-134 (normalizeLinkTarget), js/helpers.js:155 (buildLinkHref), js/editor.js:511
- **description:** The link-target docs and buildLinkHref's contract fell out of date over TASK-096, TASK-097, TASK-100 and TASK-101 (TASK-100 and TASK-101 did not touch CODE-PATTERNS). The entry still says `Use it for: any typed link destination (link dialog, URL-variable CTA)` and `buildLinkHref('url', v) wraps it`. Today the URL-variable CTA is a select and types nothing; the typed consumers are the link dialog's URL mode, the Web address CTA and validateVariableName (js/url-variables.js). The only non-phone buildLinkHref call is `buildLinkHref('variable', v) ?? '#'` (editor.js:511), which passes an undocumented type value and works only because every non-'phone' type falls through. applyLink and the Copy gates call normalizeLinkTarget directly. The URL variable library entry also does not say how a UI consumer should get the brand-filtered list (ctaVariableEntries -> filterLibraryForBrand + tenantOfTemplate, shared by the CTA select and the link datalist).
- **suggested_action:** Make buildLinkHref phone-only, or document its non-phone branch as 'any non-phone type'. Change editor.js:511 to use normalizeLinkTarget directly (or the resolver from the CTA-resolution finding). In CODE-PATTERNS, update the normalizeLinkTarget 'Use it for' list to name the link dialog URL mode, the Web address CTA and validateVariableName, and fix the buildLinkHref sentence. Add a 'Consumers' line to the URL variable library entry naming the brand-filter helper (after the FIND-SPRINT-023-31 rename) and the two refresh strategies: the CTA select subscribes to the store, the link datalist rebuilds on open.
- **resolved_by:** 



Suspected tasks: TASK-096, TASK-097, TASK-100, TASK-101

## FIND-SPRINT-023-38
- **source:** SPRINT-023 (sprint-code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/url-variables-section.js:5, 127, 152, 173, 196, 254 and js/url-variables.js:226 (createUrlVariableStore defaults)
- **description:** The store and the section disagree about who owns the shipped list. TASK-097 made the store's defaults injectable (`createUrlVariableStore({ read, write, defaults = URL_VARIABLE_DEFAULTS })`) but exposed only `set(overrides)` for writes. So TASK-099's section computes every mutation itself against the module constant: `store.set(upsertEntry(store.overrides(), URL_VARIABLE_DEFAULTS, {...}))`, `removeEntry(..., URL_VARIABLE_DEFAULTS, ...)`, `overridesFromList(r.entries, URL_VARIABLE_DEFAULTS)`, and counts hidden/custom with `new Set(URL_VARIABLE_DEFAULTS.map(d => d.name))`. TASK-101's harness rows repeat the same `upsertEntry(urlVariableStore.overrides(), URL_VARIABLE_DEFAULTS, ...)` call. A store built with other defaults would show merged entries from one list while edits are diffed against another. No caller passes custom defaults today, so this is latent, but the store's injection point is effectively unused.
- **suggested_action:** Add store methods that close over the store's own defaults, e.g. `upsert(entry)`, `remove(name)`, `replaceAll(list)` and `defaults()`, built on the existing pure functions. Switch url-variables-section.js and the harness rows to them so URL_VARIABLE_DEFAULTS is referenced only inside js/url-variables.js. Alternatively drop the `defaults` parameter if per-store defaults are not wanted.
- **resolved_by:** 


Suspected tasks: TASK-097, TASK-099, TASK-101

## FIND-SPRINT-023-39
- **source:** SPRINT-023 (sprint-code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/editor.js:683 (TEMPLATE_ERROR_SOURCES 'CTA destination')
- **description:** Field attribution for the CTA destination stopped working after TASK-100. TASK-100 changed the entry to `{ label: 'CTA destination', text: () => getCtaType() === 'variable' ? ctaVariableValue : els.ctaDestination.value }`. For URL variable, ctaVariableValue is the bare name (`else`), but the compiled href is `{{else}}`, and attributeTemplateError's needle always begins with the two opening braces (the tokenMatch regex at js/editor.js:743), so the CTA can never be the single hit. For Phone and Web address, any braced text is turned into '#' by buildCtaHref before compile, so it never reaches Handlebars either. A library name that Handlebars rejects in an href (FIND-SPRINT-023-16: `else`, `this`, `@index` pass validateVariableName) is therefore always reported as 'Template: ...' rather than 'CTA destination: ...'. The fallback is safe, but the entry only looks like it works.

Suspected tasks: TASK-093, TASK-100
- **suggested_action:** Make the source text match what is actually compiled: for the variable type return the braced form (`'{{' + ctaVariableValue + '}}'` when set, '' otherwise), or use `buildCtaHref()` for every type. Add a harness row that seeds a name Handlebars rejects into the CTA (setCtaVariableValue) and asserts the Copy gate message starts with 'CTA destination:'.
- **resolved_by:** 
