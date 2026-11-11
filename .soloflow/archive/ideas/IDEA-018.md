---
id: IDEA-018
type: BUGFIX
status: answered
created: 2026-11-10T00:00:00Z
epics: []
slices:
  - title: "Link and CTA hrefs: accept braced variables, refuse bare web addresses"
    description: "In the rich-text link dialog URL field and the CTA variable-type destination, a value typed with braces ({{eligibilityLink}} or {{{unsubscribe}}}) comes out as that same valid token rather than being wrapped a second time. A value that is neither a full https:// address nor a variable name (for example www.example.com) is refused with a message asking for a full https://... address or a variable name; the link is not applied and https:// is never added automatically."
    value_statement: "Removes the main way a marketer produces a syntactically broken href ({{{{x}}}}) or a silently empty one ({{www.example.com}} renders as href=\"\"), using the input the dialog itself invites."
  - title: "Block Copy HTML on an empty variable-type CTA destination"
    description: "With the CTA module on and the variable type selected, an empty destination blocks Copy HTML with a message, the way an empty phone number already does, instead of copying a button with href=\"#\"."
    value_statement: "Prevents shipping a dead CTA button to SendGrid with no warning."
  - title: "Block Copy HTML when the template has a Handlebars syntax error (Template mode)"
    description: "Copy HTML refuses when the compiled email contains a Handlebars syntax error and names what to fix. It applies whether or not the Test data toggle is on. Partner newsletter mode is unchanged and keeps its non-blocking source warning."
    value_statement: "Today a syntax error surfaces only as a Test data card hint and Copy still succeeds, so broken Handlebars can reach SendGrid."
  - title: "Humanize remaining Handlebars and MJML library messages"
    description: "Route Handlebars errors that currently fall through (Lexical error ... Unrecognized text, a real unclosed {{#if}} block that yields Expecting 'OPEN_INVERSE_CHAIN', 'INVERSE', 'OPEN_ENDBLOCK', got 'EOF') and MJML compiler errors and warnings through named humanizing functions. Output must be plain English and action-oriented, with no compiler tokens and no compiled-HTML line numbers."
    value_statement: "Satisfies the project's 'Library errors must be humanized before display' convention at the places where raw library text still reaches the marketer, and gives the new Copy block (slice 3) a message worth showing."
open_questions:
  - question: "Under 'refuse and explain', exactly which typed values count as neither a full https:// address nor a variable name?"
    context: "www.example.com is settled as refused. But a bare example.com has the same shape as a valid dotted Handlebars path like Client.Link, so a rule that accepts dotted paths accepts example.com and a rule that rejects it also rejects Client.Link. This is a matching-predicate change that must be verified differentially."
    candidates:
      - "Refuse anything starting with www., or containing a TLD-like suffix; accept other dotted paths"
      - "Accept only identifiers and dotted paths whose segments are known data fields; refuse everything else"
      - "Accept any syntactically valid Handlebars path; refuse only values with a leading www., a slash, a colon, or other characters invalid in a path"
    answer: "Hybrid: accept any syntactically valid Handlebars path, but refuse a leading www., anything containing a slash, colon or other path-invalid character, and values ending in a short list of lowercase web suffixes (.com .org .net .gov .edu .us). Client.Link still passes."
  - question: "What should happen to other schemes such as mailto:, tel: and relative paths typed into the link dialog or CTA?"
    context: "Today mailto:a@b.com becomes {{mailto:a@b.com}}. The link dialog may already have separate handling for email and phone link types, so this depends on which link types the dialog offers and what sanitizeLinkUrl allows."
    candidates:
      - "Refuse them in the URL/variable field with the same message"
      - "Allow mailto: and tel: through unchanged, refuse the rest"
    answer: "Allow the LINK_SCHEME_ALLOWLIST schemes mailto:, tel: and sms: through unchanged; refuse relative paths and any other scheme with the same message."
  - question: "Should the braced-value normalization accept only a single well-formed token, or also strip braces from partial input such as {{name or {{name}}}?"
    context: "The synthesis says {{x}} and {{{x}}} must come out as that same token. Malformed brace input has no stated behavior; refusing it is consistent with 'refuse and explain'."
    candidates:
      - "Accept {{x}} and {{{x}}} only; refuse any other brace input with a message"
      - "Strip all surrounding braces and re-wrap, preserving triple braces if the user typed them"
    answer: "Accept {{x}} and {{{x}}} only; refuse any other brace input with a message"
  - question: "How is a Handlebars syntax error communicated when Copy HTML is blocked, and where should the check read it from?"
    context: "runCopyAction() never reads state.templateError, and applyTestData() clears it and returns early when Test data is off. The block must work with Test data off, so the check may need its own compile/parse step rather than relying on cached state. The existing missing-body and missing-phone blocks set the pattern for the message surface."
    candidates:
      - "Run a dedicated Handlebars parse inside runCopyAction() and show the humanized message the way the existing blocks do"
      - "Make state.templateError always populated by render() and read it in runCopyAction()"
    answer: "Run a dedicated Handlebars parse inside runCopyAction() (Template mode, non-Moosend only) and show the humanized message the way the existing blocks do"
  - question: "How should part (4) relate to the undecided TASK-040 item in .soloflow/human-review-queue.md?"
    context: "That Decisions item concerns attributeTemplateError never attributing unclosed-block errors at realistic token lengths, with related findings FIND-SPRINT-010-24 and FIND-SPRINT-010-26 about a dead CLOSE_BLOCK branch and synthetic fixtures masking real message shapes. Part (4) overlaps it, and the item is undecided."
    candidates:
      - "Fold TASK-040 into this idea and resolve it here"
      - "Keep part (4) limited to message text and leave the attribution decision in the queue"
    answer: "Fold TASK-040 into this idea and resolve it here: make attribution fire on real EOF-shaped unclosed-block messages, rebuild fixtures from real Handlebars output, and resolve the queue item as option (b) delivered by this idea."
  - question: "Should MJML warnings be humanized by pattern-matching known shapes with a generic fallback, and what should the fallback say for unknown MJML messages?"
    context: "MJML messages come from e.formattedMessage || e.message and are shown unprocessed in the #warn bar and in the preview error pane. The set of shapes the app's templates can actually trigger is not enumerated, and compiled-HTML line numbers mean nothing to the marketer."
    candidates:
      - "Pattern-match a short list of known shapes, generic plain-English fallback with no raw text"
      - "Generic message only, raw text available in the console"
    answer: "Pattern-match a short list of known shapes, generic plain-English fallback with no raw text; raw text goes to console.warn"
assumptions:
  - assumption: "buildLinkHref(type, value) returns the value unchanged when it matches /^https?:\\/\\//i and otherwise returns {{value}}, which produces {{{{eligibilityLink}}}} for braced input and {{www.example.com}} for bare addresses."
    confidence: high
    validation: "Re-run buildLinkHref over a shared input corpus; the session reproduced these outputs in Node. Read js/helpers.js line 68."
  - assumption: "The link dialog and the CTA both build hrefs through buildLinkHref (applyLink() directly, buildCtaHref() for the CTA), so one fix covers both."
    confidence: high
    validation: "Read applyLink() (js/editor.js:307) and buildCtaHref() (js/editor.js:373)."
  - assumption: "The bugs were reproduced with Handlebars 4.7.8 (the version index.html loads) in Node against the app's own modules, and were not tested inside SendGrid."
    confidence: medium
    validation: "Confirm in the browser with the Ctrl+Shift+T harness and, if possible, a real SendGrid test."
  - assumption: "humanizeTemplateError falls through to returning the raw first line of the message for Lexical errors and for the real unclosed-block message shape."
    confidence: high
    validation: "Read js/helpers.js:390 and feed it real Handlebars error strings, not synthetic fixture strings."
  - assumption: "helperMissing / blockHelperMissing shims in js/preview.js mean Missing helper errors cannot occur in the app, so they need no humanizing."
    confidence: medium
    validation: "Grep js/preview.js for the shims and run a template with an unknown helper."
  - assumption: "Moosend-destination templates skip the Handlebars pass, so they are unaffected and the new Copy block must not fire for them."
    confidence: medium
    validation: "Check how the compile path branches on destination and add a test case for a Moosend template."
  - assumption: "Existing Copy blocks (missing body, empty phone number) share one message surface the new blocks can reuse."
    confidence: medium
    validation: "Read runCopyAction() at js/editor.js:1901."
  - assumption: "Behavior changes require a dated CHANGELOG.md entry and a corrected ARCHITECTURE.md bullet, and any change to a matching predicate must be verified differentially (old versus new over one corpus)."
    confidence: high
    validation: "CLAUDE.md Conventions section."
research_recommendation: not_needed
research_rationale: "Every question is answerable from the codebase and a Handlebars/MJML message corpus; no external library or ecosystem choice is involved."
---

# Link and CTA input fixes: valid hrefs only, no broken Handlebars copied

This is a bug-class idea. Routing note: BUGFIX work normally goes to /sf:bugfix, but this spans four related fixes with UI behavior decisions (refusal rules, Copy blocks), so the full pipeline is the more suitable path. If it is split, parts 2 and 4 are the most mechanical.

## Raw Input

(empty: the command was invoked with no idea text; the idea was chosen from a code assessment given earlier in the same session. Synthesis from the clarification:)

In Template mode, make the link and CTA inputs produce only valid hrefs and stop broken Handlebars from being copied. Four parts are in scope. (1) Link hrefs: in the rich-text link dialog's URL field and the CTA destination's variable type, a value typed with braces (`{{eligibilityLink}}`, or triple braces such as `{{{unsubscribe}}}`) must come out as that same valid token instead of being wrapped a second time, and a web address typed without `https://` (for example `www.example.com`) must be refused with a message asking for a full `https://...` address or a variable name; the app must not guess and must not add `https://` itself. (2) CTA empty destination: with the CTA module on and the variable type selected, an empty destination must block Copy HTML the way an empty phone number already does, instead of copying a button with `href="#"`. (3) Copy with a syntax error: Copy HTML must refuse when the compiled email contains a Handlebars syntax error, say what to fix, and do so whether or not the Test data toggle is on. (4) Raw library messages: Handlebars errors that currently fall through unprocessed, a real unclosed `{{#if}}` block, and MJML compiler errors and warnings must reach the marketer as plain-English, action-oriented messages with no compiler tokens and no line numbers of compiled HTML, per the project's "Library errors must be humanized before display" convention. Out of scope: Partner newsletter mode (its `{{`/`}}` source lint stays non-blocking), Moosend-destination templates (they skip the Handlebars pass), vendoring the CDN libraries, autosave, and template-config deduplication.

Clarification decisions: a typed address without https:// is refused with an explanation (not auto-prefixed, no separate URL/Variable choice); Copy HTML is blocked on a Handlebars syntax error with no "Copy anyway" override and regardless of the Test data toggle; the block is Template mode only.

## Grounding

Reproduced in Node against the app's own modules with Handlebars 4.7.8; not tested inside SendGrid.

- `js/helpers.js:68` `buildLinkHref(type, value)`: returns the value unchanged for `/^https?:\/\//i`, otherwise `{{value}}`. Measured: `{{eligibilityLink}}` -> `{{{{eligibilityLink}}}}`; `{{{unsubscribe}}}` -> `{{{{{unsubscribe}}}}}`; `www.example.com` -> `{{www.example.com}}`; `example.com/path` -> `{{example.com/path}}`; `mailto:a@b.com` -> `{{mailto:a@b.com}}`; `eligibilityLink` -> `{{eligibilityLink}}` (correct); `https://x.com` unchanged (correct). `sanitizeLinkUrl` passes anything starting with `{{` through untouched.
- `js/editor.js:173` `updateLinkFields()` labels the field `URL or {{variable}}`, placeholder `https://example.com or {{eligibilityLink}}`, hint `Enter https://... or {{variable}}.`, which invites braces. `openLinkModal()` strips braces when re-opening a variable link, so the round trip expects un-braced input. `applyLink()` (js/editor.js:307) calls `buildLinkHref` directly. The CTA uses the same builder via `buildCtaHref()` (js/editor.js:373); its variable type is `data-cta-type="variable"` in `index.html` with label `Variable name`.
- Effect of `href="{{{{eligibilityLink}}}}"`: Handlebars throws `Lexical error on line N. Unrecognized text.`. The preview shows nothing in the `#warn` bar (`safeAttrHtml` in `js/preview.js` rewrites the preview-only href to `{#}`); the Test data card's `#testDataFieldsHint` shows `Field list not updated - Template: Lexical error on line 212. Unrecognized text.`; Copy HTML still copies.
- Effect of `href="{{www.example.com}}"`: parses, renders `href=""` with real data, raises no warning, and adds a stray `www.example.com` row to the Test data Fields view.
- `js/editor.js:1901` `runCopyAction()` validates the CTA destination only inside `if (getCtaType() === 'phone')`; `buildCtaHref()` returns `'#'` for an empty value. It never reads `state.templateError`. `applyTestData()` clears `state.templateError` and returns early when the Test data toggle is off, so with Test data off a syntax error is surfaced only by `refreshTestDataFields()` in the Test data card hint. `js/state.js` (around line 29) documents `templateError` being folded into the `#warn` banner.
- `js/helpers.js:390` `humanizeTemplateError(message, field = 'Template')` ends with `return \`${field}: \` + message.split('\n')[0];`, which is how raw `Lexical error on line 212. Unrecognized text.` reaches the marketer. A real unclosed block (`{{#if Client.FirstName}}...` with no close, realistic length) yields `Expecting 'OPEN_INVERSE_CHAIN', 'INVERSE', 'OPEN_ENDBLOCK', got 'EOF'`, so the `Expecting 'CLOSE_BLOCK'` branch does not fire and the marketer gets the generic `template syntax error - check your {{...}} tags for typos or missing braces.` message. `js/preview.js` registers `helperMissing` / `blockHelperMissing` shims, so "Missing helper" errors do not occur.
- `js/editor.js:1002` pushes `MJML warning: ${msgs.join('; ')}${suffix}` built from `e.formattedMessage || e.message`; `js/editor.js:1016` writes `MJML error:\n${escapeHtml(e.message)}` into the preview pane. Both show library text unprocessed.
- Related existing state: `.soloflow/human-review-queue.md` holds an undecided Decisions item for TASK-040 (attributeTemplateError never attributes unclosed-block errors for realistic token lengths; related findings FIND-SPRINT-010-24 and FIND-SPRINT-010-26: the CLOSE_BLOCK branch is dead on real messages and synthetic fixture strings mask real message shapes). Part (4) overlaps it.
- Tests: offline unit tests in `scripts/golden/` (`helpers.test.mjs`, `testdata.test.mjs`, etc.) run with `node --test scripts/golden/*.test.mjs`; `scripts/golden/golden.mjs check` and the Ctrl+Shift+T harness (`js/dev/harness.js`) cover compiled output and the form DOM.
- Conventions (CLAUDE.md): humanize library errors via a named function following the `humanizeTemplateError` pattern; behavior changes ship with a dated CHANGELOG.md entry and a corrected ARCHITECTURE.md bullet; matching-predicate changes are verified differentially over one shared corpus.
- Working tree already has uncommitted edits to `js/templates.js`, `js/layouts/letterhead.js`, and docs; none are expected to overlap, but the refiner should check for conflicts.

## Slices

1. **Link and CTA hrefs: accept braced variables, refuse bare web addresses.** Normalize `{{x}}` and `{{{x}}}` input to the same valid token in the link dialog and the CTA variable type. Refuse values that are neither a full https:// address nor a variable name, with a message asking for one or the other; never auto-prefix https://. The exact refusal rule is an open question. Needs a differential test of old versus new `buildLinkHref` over one corpus (see assumptions).
2. **Block Copy HTML on an empty variable-type CTA destination.** Extend the `runCopyAction()` check beyond `getCtaType() === 'phone'` so an empty variable destination blocks with a message, mirroring the empty-phone block.
3. **Block Copy HTML on Handlebars syntax errors (Template mode only).** Refuse with a humanized message that says what to fix, independent of the Test data toggle. Partner newsletter mode and Moosend-destination templates are untouched.
4. **Humanize remaining library messages.** Add handling for Lexical errors and the real unclosed-block shape in the Handlebars humanizer, and add a named humanizer for MJML errors and warnings used at js/editor.js:1002 and 1016. Test with real library message strings rather than synthetic ones.

Slice 4 should land with or before slice 3 so the Copy block never shows raw compiler text.

## Open Questions

1. Which typed values count as neither a full https:// address nor a variable name? `www.example.com` is refused; a bare `example.com` has the same shape as a dotted path like `Client.Link`. Candidates: refuse a leading `www.` or TLD-like suffix; accept only known data fields; accept any valid Handlebars path and refuse only values with characters invalid in a path.
2. What happens to mailto:, tel: and relative paths typed into the URL/variable field? Depends on the link types the dialog offers and `sanitizeLinkUrl`.
3. Should braced-input normalization accept only a single well-formed token, or strip and re-wrap partial brace input?
4. How should the Copy block detect a syntax error with Test data off, given `state.templateError` is cleared then? Dedicated parse in `runCopyAction()` versus always populating the state.
5. Fold the undecided TASK-040 queue item into this idea, or leave attribution there?
6. How should unknown MJML messages be worded in the fallback, and is a short known-shape list enough?

## Assumptions

- `buildLinkHref` behaves as measured above (high). Validate by re-running over a corpus.
- The link dialog and CTA share `buildLinkHref`, so one fix covers both (high). Validate by reading `applyLink()` and `buildCtaHref()`.
- Results come from Node with Handlebars 4.7.8 and were not tested in SendGrid (medium). Validate in the browser harness and with a real SendGrid test if possible.
- `humanizeTemplateError` falls through to raw text for Lexical and real unclosed-block errors (high). Validate with real error strings.
- Missing-helper errors cannot occur because of the shims in `js/preview.js` (medium). Validate with an unknown-helper template.
- Moosend-destination templates skip the Handlebars pass and must not trigger the new Copy block (medium). Validate the compile branch and add a test.
- Existing Copy blocks share a message surface that can be reused (medium). Validate in `runCopyAction()`.
- Docs and differential-verification conventions apply (high). See CLAUDE.md.

Research is not needed: all open questions are answerable from the codebase and a message corpus.
