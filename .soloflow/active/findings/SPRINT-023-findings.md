---
sprint: SPRINT-023
pending_count: 4
last_updated: "2026-11-20T15:40:00.000Z"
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
