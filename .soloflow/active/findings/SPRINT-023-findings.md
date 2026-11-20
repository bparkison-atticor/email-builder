---
sprint: SPRINT-023
pending_count: 11
last_updated: "2026-11-20T16:06:50.891Z"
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
