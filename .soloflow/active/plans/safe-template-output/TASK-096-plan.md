---
id: TASK-096
idea: IDEA-018
status: approved
created: 2026-11-10T12:00:00Z
files_owned:
  - js/helpers.js
  - js/editor.js
  - js/dev/harness.js
  - scripts/golden/link-href.test.mjs
  - CODE-PATTERNS.md
  - README.md
  - CHANGELOG.md
  - ARCHITECTURE.md
files_readonly:
  - index.html
  - css/styles.css
  - scripts/golden/helpers.test.mjs
  - scripts/golden/cases.js
  - js/layouts/newsletter.js
  - "Claude Design Handoff - UI ENH-001/reference_current_index.html"  # design reference only; holds the old 'Variable name' / 'Wrapped as {{variable}}' copy; intentionally not edited
acceptance_criteria:
  - criterion: "New pure `normalizeLinkTarget(value)` in js/helpers.js returns { ok: true, href, kind, name? } or { ok: false, reason, message } per the settled rule: https?:// unchanged; mailto:/tel:/sms: (case-insensitive) unchanged; exactly {{path}} / {{{path}}} (optional inner whitespace) -> canonical same-brace token; bare valid path -> {{path}}; refuse empty, leading www. (case-insensitive), any '/', ':' or other path-invalid character, any other brace shape, other schemes, and values ending in .com .org .net .gov .edu .us (lowercase, case-sensitive). Client.Link passes."
    verification: "node --test scripts/golden/link-href.test.mjs exits 0 (expected-output table for every corpus entry)"
  - criterion: "Differential verification: old and new buildLinkHref run side by side over one shared corpus of at least 40 inputs (not only the bug-report inputs); the set of inputs whose output changed equals exactly the documented expected-changed set, and phone-type outputs are identical for every input"
    verification: "link-href.test.mjs contains a verbatim copy of the pre-change buildLinkHref as legacyBuildLinkHref, computes the changed set over CORPUS for type 'url' and type 'phone', and asserts deepEqual against EXPECTED_CHANGED (url) and [] (phone); node --test passes"
  - criterion: "buildLinkHref(type, value) returns null for a refused url-type value and the normalized href otherwise; phone behaviour unchanged"
    verification: "link-href.test.mjs asserts buildLinkHref('url','www.example.com') === null, buildLinkHref('url','{{eligibilityLink}}') === '{{eligibilityLink}}', buildLinkHref('url','{{{unsubscribe}}}') === '{{{unsubscribe}}}', buildLinkHref('url','Client.Link') === '{{Client.Link}}', buildLinkHref('url','mailto:a@b.com') === 'mailto:a@b.com', buildLinkHref('phone','(555) 123-4567') === 'tel:5551234567'"
  - criterion: "Link dialog: a refused value is not applied; the modal stays open, #linkDestination gets .invalid and #linkDestinationHint shows the refusal message with .error; typing or switching link type restores the normal hint"
    verification: "Harness row 'Link dialog refuses www.example.com and keeps the modal open' PASSES (opens openLinkModal(bodyAboveQuill), sets url type + value, applyLink(); asserts modal visible, classes set, editor HTML unchanged; restores in finally)"
  - criterion: "Link dialog: {{eligibilityLink}} and {{{unsubscribe}}} are applied as that same token (not re-wrapped); a cursor-only insert shows the bare variable name as link text"
    verification: "Harness row 'Link dialog keeps braced tokens' PASSES: after applyLink with '{{eligibilityLink}}' the editor root contains href=\"{{eligibilityLink}}\" and no '{{{{'; after re-opening a {{{unsubscribe}}} link, linkDestination.value === '{{{unsubscribe}}}'"
  - criterion: "Link-dialog and CTA copy match the new rule (no longer invites only braces / says 'Wrapped as {{variable}}')"
    verification: "`grep -c \"Wrapped as {{variable}}\\|URL or {{variable}}\\|Enter https://… or {{variable}}\" js/editor.js` prints 0; `grep -n \"or a variable name\" js/editor.js` matches in both updateLinkFields and updateCtaFields"
  - criterion: "CTA variable type: empty destination blocks Copy HTML with 'Add CTA link' (mirroring the empty-phone block) and an invalid destination blocks with the normalizer's message; the field is marked invalid; buildCtaHref returns '#' for both"
    verification: "Harness rows 'CTA URL variable: empty blocks Copy' (copyError === 'Add CTA link') and 'CTA URL variable: www.example.com blocks Copy' (copyError equals normalizeLinkTarget('www.example.com').message) PASS; both assert result 'validation-failed', ctaDestination has .invalid, stubbed copy not called, readCtaContent().href === '#'"
  - criterion: "CTA variable type: {{eligibilityLink}} produces href {{eligibilityLink}} in compiled output"
    verification: "Harness row 'CTA URL variable keeps braced token' PASSES: readCtaContent().href === '{{eligibilityLink}}'"
  - criterion: "index.html is not modified (golden form.html snapshots depend on it)"
    verification: "`git diff --stat -- index.html` prints nothing"
  - criterion: "Docs ship with the change"
    verification: "Top CHANGELOG.md entry is dated and lists the refusal rule and both CTA Copy blocks; `grep -n \"normalizeLinkTarget\" ARCHITECTURE.md CODE-PATTERNS.md` matches in both; README.md step 7 no longer says 'variable name without braces', the Validation paragraph mentions the URL-variable CTA checks, and the Output format bullet no longer says variables always 'wrap as {{variable}}'"
  - criterion: "Tests, golden snapshots and the harness stay green"
    verification: "`node --test scripts/golden/*.test.mjs` exits 0; `node scripts/golden/golden.mjs check` clean (golden --full uses an https:// CTA value, unchanged); `node scripts/golden/golden.mjs harness` fail 0 (if Edge cannot start, record the error and route to human testing)"
depends_on: [TASK-095]
estimated_complexity: high
epic: safe-template-output
test_strategy:
  needed: true
  justification: "Matching-predicate change (CLAUDE.md requires differential verification), new Copy gates, and link-dialog behaviour change."
  targets:
    - behavior: "normalizeLinkTarget expected table; legacy vs new buildLinkHref differential over one corpus with an exact expected-changed set; phone unchanged"
      test_file: "scripts/golden/link-href.test.mjs"
      type: unit
    - behavior: "Link dialog refuse/keep-open and braced-token apply/reopen; CTA empty and invalid Copy blocks; CTA braced token href"
      test_file: "js/dev/harness.js"
      type: integration
---

# Link and CTA hrefs: accept braced variables, refuse bare web addresses, block empty CTA links

## Objective

Make the link dialog's URL / variable field and the CTA's URL-variable destination produce only valid hrefs.
- `{{x}}` and `{{{x}}}` come out as that same token, instead of `{{{{x}}}}`.
- Bare web addresses and other non-variable values are refused with a message asking for a full `https://…` address or a variable name. `https://` is never added automatically.
- `mailto:`, `tel:` and `sms:` pass through.
- An empty or refused URL-variable CTA destination blocks Copy HTML, the way an empty phone number does. This covers IDEA-018 slices 1 and 2.

**Working-tree note:** README.md, CHANGELOG.md and ARCHITECTURE.md carry unrelated uncommitted edits. Preserve them, and stage only this task's hunks if they are still uncommitted.

## Implementation Steps

1. **Sweep for the old copy strings.**
   - Run `grep -rn "Wrapped as {{variable}}\|URL or {{variable}}\|Enter https://… or {{variable}}\|or {{eligibilityLink}}\|variable name without braces\|wrap as \`{{variable}}\`" js index.html scripts README.md CODE-PATTERNS.md ARCHITECTURE.md`.
   - Today's hits are js/editor.js:180-182 and 354, and README.md:32 and 273. `Claude Design Handoff - UI ENH-001/reference_current_index.html` is a design reference and is excluded.
   - Re-run this as the completion gate: no hits may remain in js/ or README.md.
2. **Add to `js/helpers.js`** (next to `buildLinkHref`):
   - `export const LINK_WEB_SUFFIXES = ['.com', '.org', '.net', '.gov', '.edu', '.us'];`
   - A module-private `LINK_PATH = /^@?[A-Za-z_$][\w$-]*(?:\.[\w$-]+)*$/`.
   - `export function normalizeLinkTarget(value)`, which checks in this order:
     - empty -> `{ ok:false, reason:'empty' }`
     - `/^https?:\/\//i` -> `{ ok:true, href:v, kind:'web' }`
     - `/^(mailto|tel|sms):/i` -> `{ ok:true, href:v, kind:'scheme' }`
     - `/^\{\{\{\s*([^{}]+?)\s*\}\}\}$/` or `/^\{\{\s*([^{}]+?)\s*\}\}$/` -> validate the inner path as below; on success `{ ok:true, href:'{{{'+p+'}}}' or '{{'+p+'}}', kind:'variable', name:p }`
     - any other value containing `{` or `}` -> `reason:'braces'`
     - a bare value -> refuse `reason:'web-address'` if it matches `/^www\./i` or ends with a `LINK_WEB_SUFFIXES` entry (case-sensitive `endsWith`); refuse `reason:'invalid'` if it fails `LINK_PATH` (this covers `/`, `:`, spaces, `#`, and the other schemes); otherwise `{ ok:true, href:'{{'+v+'}}', kind:'variable', name:v }`
   - Messages:
     - braces: `'Use {{name}} or {{{name}}} with matching braces, or type just the variable name.'`
     - all other refusals: `'Enter a full https://… address or a variable name such as eligibilityLink.'`
     - empty: `'Add a link: a full https://… address or a variable name.'`
   - Change `buildLinkHref(type, value)`: phone is unchanged; otherwise `const r = normalizeLinkTarget(v); return r.ok ? r.href : null;`. Update its comment. No anchor needles in comments.
3. **Create `scripts/golden/link-href.test.mjs` (new file).**
   - Copy the pre-change `buildLinkHref` body verbatim as `legacyBuildLinkHref`, with a comment naming the commit it came from.
   - Build a shared `CORPUS` of at least 40 inputs, including:
     - `eligibilityLink`, `Client.Link`, `Client.Com`, `Items.0.url`, `foo-bar`, `$x`, `@root.link`, `example.co`, `unsubscribe`, `' eligibilityLink '`
     - `{{eligibilityLink}}`, `{{{unsubscribe}}}`, `{{ eligibilityLink }}`, `{{x}}}`, `{{{x}}`, `{x}`, `{{x`, `x}}`, `{{{{x}}}}`, `{{www.example.com}}`
     - `www.example.com`, `WWW.Example.com`, `example.com`, `example.org`, `example.net`, `example.gov`, `example.edu`, `example.us`, `example.com/path`, `/relative/path`, `./rel`, `#top`
     - `mailto:a@b.com`, `MAILTO:a@b.com`, `tel:+15555551212`, `sms:5555551212`, `ftp://x.com`, `javascript:alert(1)`
     - `https://x.com`, `HTTP://X.COM`, `http://x`
     - `a b`, `''`
   - Assert a full expected table for `normalizeLinkTarget`.
   - Compute `changed = CORPUS.filter(x => legacyBuildLinkHref('url', x) !== buildLinkHref('url', x))` and `deepEqual` it against a hand-written `EXPECTED_CHANGED`. Every https/http entry and every valid bare path stays unchanged.
   - Run the same comparison for `'phone'` and expect `[]`.
   - Print the old->new table with `t.diagnostic` so the measurement shows up in the test output.
4. **Link dialog in `js/editor.js`.**
   - **`updateLinkFields()`, url branch:** label `'URL or variable name'`, placeholder `'https://example.com or eligibilityLink'`, hint `'A full https://… address, or a variable name (eligibilityLink or {{eligibilityLink}}).'`. On every call, remove `.error` from the hint and `.invalid` from `linkDestination`.
   - **Input listener:** add `linkDestination.addEventListener('input', ...)` that, if the hint has `.error`, calls `updateLinkFields()`.
   - **`applyLink()`**, after the empty check and for `type !== 'phone'`: compute `const r = normalizeLinkTarget(value)`.
     - If `!r.ok`: set `linkDestinationHint.textContent = r.message`, add `.error` to the hint and `.invalid` to `linkDestination`, focus `linkDestination`, and `return` without closing the modal.
     - Otherwise use `r.href`.
     - For a cursor-only insert, use `r.kind === 'variable' ? r.name : value` as the inserted text.
     - The phone path is unchanged.
   - **`openLinkModal()` prefill:** test `/^\{\{\{(.+)\}\}\}$/` first and prefill the whole href (keeps triple braces), then `/^\{\{(.+)\}\}$/`, which prefills the bare name as today.
5. **CTA in `js/editor.js`.**
   - **`updateCtaFields()`, variable branch:** label `'URL or variable name'`, placeholder `'https://example.com or eligibilityLink'`, hint `'A full https://… address, or a variable name (eligibilityLink or {{eligibilityLink}}).'`
   - **`buildCtaHref()`:** for a non-phone type, `return buildLinkHref(type, value) ?? '#';` (empty already returns '#').
   - **`runCopyAction()`:** in the `ctaOn` block, add an `else` branch to `if (getCtaType() === 'phone')`.
     - Empty -> `missing.push('CTA link'); markInvalid(els.ctaDestination);`
     - Otherwise, if `!normalizeLinkTarget(ctaDest).ok` -> set `ctaLinkFormatMessage` to that message and `markInvalid(els.ctaDestination)`.
     - After the `phoneFormatError` return, add `if (ctaLinkFormatMessage) { showCopyError(ctaLinkFormatMessage); return 'validation-failed'; }`.
   - Import `normalizeLinkTarget`.
   - Do not edit index.html. The static "URL variable" button label stays, because golden `form.html` snapshots capture it.
6. **Harness (`js/dev/harness.js`).** Add a section "Link targets — dialog and CTA URL variable" with `renderPredicateFixtures` rows for the five harness behaviours in the ACs.
   - Follow the save/restore discipline of the "Toolbar-handler loop wires the link button" row (`linkDestination.value`, active link-type button, `closeLinkModal()`, `updateLinkFields()`) and of the "runCopyAction turn-down gating" row (template, `#copyError`, `clearCopyErrorTimer()`, `clearAllInvalid()`).
   - Restore Quill content plus `snapshotEditorHistory`, the CTA type buttons, toggle, text and destination, and `hooks.copyTextToClipboard`.
   - Keep `LINK_SANITIZE_FIXTURES` unchanged. Its `{{eligibilityLink}}` row is still a valid builder shape.
7. **Docs.**
   - CODE-PATTERNS.md: new `### normalizeLinkTarget` entry: location grep `function normalizeLinkTarget`, the rule, result shape, and gotchas (the suffix list is lowercase and case-sensitive so `Client.Com` passes; `example.co` passes as a path; `http://` passes as before; `buildLinkHref` returns null on refusal).
   - ARCHITECTURE.md: Quill editors bullet (the link dialog validates through `normalizeLinkTarget` and keeps the modal open on refusal); "Copy / output flow" bullet (URL-variable CTA empty and invalid gates); add `normalizeLinkTarget` to the `js/helpers.js` list.
   - README.md: steps 6-7 (URL variable accepts `https://…`, a bare name, `{{name}}` or `{{{name}}}`; bare addresses like www.example.com are refused); Validation paragraph (URL-variable CTA must be non-empty and valid); Output format bullet at line 273.
   - CHANGELOG.md: dated `Fixed:` entry at the top, including the differential result (the count of changed inputs and their categories).
8. **Run** `node --test scripts/golden/*.test.mjs`, `node scripts/golden/golden.mjs check` and `node scripts/golden/golden.mjs harness`, then re-run the step 1 sweep.

## Acceptance Criteria

- `normalizeLinkTarget` implements the settled rule exactly, and `Client.Link` passes.
- The differential test proves only the expected inputs changed, and phone output is identical.
- The link dialog refuses with an inline message and keeps braced tokens as-is, including triple braces on reopen.
- The CTA URL variable blocks Copy when empty ('Add CTA link') or refused (normalizer message), and keeps braced tokens.
- Field copy is updated, index.html is untouched, docs are updated, and all suites are green.

## Test Strategy

- Unit and differential: `scripts/golden/link-href.test.mjs`. Expected table, legacy-vs-new changed-set equality over one shared corpus for both types, and the measured table emitted as diagnostics.
- Integration: harness rows for the dialog (refuse and keep open, braced apply and reopen) and the CTA (empty and invalid Copy blocks, braced href), with `hooks.copyTextToClipboard` stubbed.
- Regression: golden check. The `--full` recipe uses an `https://` CTA value and `--default` has an empty phone CTA, so no snapshot should move.

## Hardest Decision

Where to surface refusal for the CTA, which has no Apply button. I chose to fail at Copy time with the normalizer's message, mark the field invalid, and use an inert `#` href in the preview. This mirrors the existing phone-format gate. The alternative, a live hint error on every keystroke, would flag half-typed values like `https:/` while the marketer is still typing.

## Rejected Alternatives

- **Strip and re-wrap partial braces.** Rejected by the user's decision.
- **Change the index.html "URL variable" button label.** Rejected because it would move every `--default` golden `form.html` snapshot for a cosmetic gain. Revisit together with a planned snapshot recapture.
- **Keep `buildLinkHref` returning a string (for example `''`) on refusal.** Rejected because an empty string is a valid-looking href. `null` forces callers to handle refusal.

## Lowest Confidence Area

- `tel:` / `sms:` typed into the dialog's URL type are now kept raw. But `richTextToMjText` adds `target="_blank"` to non-phone-tagged anchors, which can stop the dial intent in some webmail clients. The dialog's Phone type is the supported path; consider tagging scheme links in a follow-up.
- `LINK_PATH` is narrower than Handlebars' ID grammar: it refuses `../x`, `this/x` and segments with `?`. That matches the refusal decision, but rare valid paths will be refused.
