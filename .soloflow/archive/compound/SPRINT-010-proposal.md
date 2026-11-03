---
sprints: [SPRINT-010]
span_label: SPRINT-010
created: 2026-11-03T00:00:00Z
counters_start:
  ideas: 16
summary:
  cleanups: 8
  backlog_tasks: 7
  claude_md: 5
  soloflow_improvements: 0
---

# Compound Proposal — SPRINT-010

Staleness note: SPRINT-010 is nine sprints old. Every item below was re-checked against the current tree (`js/`, `index.html`, `css/styles.css`, the four docs). File references use current paths. Findings already fixed or no longer applicable are listed under "Superseded" at the end. The human-review-queue Testing items (TASK-018, 020, 034, 041, 048, 052) are manual-verification tasks, not triage candidates, and are untouched. The one Decision item (TASK-040) is folded into B3 and B4.

## A. Clean-up items (execute now)

### A1. Fix three stale or self-contradicting comments in `js/helpers.js`
- **Summary:** Three comments in `js/helpers.js` (the `hasRichHtml` empty-state list, the typed-bullet summary glyph list, and the `\s+` clause above `BULLET_PREFIX`) are incomplete or read as contradicting themselves; point them at the deciding construct.
- **Source-Sprint:** SPRINT-010
- **Rationale:** CODE-PATTERNS.md "Behavioral claims must cite the deciding construct" exists because prose-only enumerations drift. All three comments still read as the findings described after the SPRINT-019 move.
- **Blast radius:** `js/helpers.js` comments only; trivial. No fixture impact.
- **Source:** FIND-SPRINT-010-17 (TASK-038 verifier), FIND-SPRINT-010-18 (TASK-038 code-reviewer), FIND-SPRINT-010-20 (TASK-039 verifier). Current locations: `js/helpers.js` lines 174-175, 236-238, 254-258.
- **Proposed change:**
  ```diff
  # js/helpers.js ~174
  -// Pure: does this Quill innerHTML carry any real content? Quill's "empty"
  -// states are '', '<p><br></p>', and '<p></p>'.
  +// Pure: does this Quill innerHTML carry any real content? Quill's "empty"
  +// states are enumerated in stripQuillEmptyParagraphs; this function
  +// additionally treats a cleaned result of exactly '<p></p>' as empty.

  # js/helpers.js ~236-238
  -  // Typed bullet paragraphs: convert <p> elements whose visible text begins with
  -  // •, -, –, or * (followed by whitespace) into real <ul><li> elements so they
  +  // Typed bullet paragraphs: convert <p> elements whose visible text begins with
  +  // a bullet glyph in BULLET_PREFIX (followed by whitespace) into real <ul><li> elements so they

  # js/helpers.js ~254-258 (replace the "\s+ itself excludes nothing ..." sentence)
  -    // \s+ itself excludes nothing; its job is only to require a separator
  -    // after the glyph, so "*bold*" or "-5 degrees" is not mistaken for a
  -    // bullet — it is required for a match, so on its own it cannot be the
  -    // reason U+2014 fails to match ("— when, where..." would match this
  -    // regex just fine if U+2014 were added to the class).
  +    // \s+ excludes no glyph from the class; it only requires a separator
  +    // after the glyph, so "*bold*" or "-5 degrees" is not mistaken for a
  +    // bullet. It is not why U+2014 fails to match ("— when, where..." would
  +    // match this regex just fine if U+2014 were added to the class).
  ```

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** medium
- **Reasoning:** All three comments are still as described: `js/helpers.js:174-175` omits the `ql-cursor`/U+FEFF empty states that `stripQuillEmptyParagraphs` now strips, `:236-237` lists four glyphs against a `BULLET_PREFIX` class of 17, and `:254-258` contradicts itself; the change touches comments only in one file.

### A2. Re-point README's `TEMPLATE CONFIGS` anchor at a code anchor
- **Summary:** README line 175 anchors on `TEMPLATE CONFIGS`, whose only production occurrence is the section-banner comment at `js/templates.js:2`, so the drift guard can stay green after the real `templates` map is renamed.
- **Source-Sprint:** SPRINT-010
- **Rationale:** It is the one doc anchor with no non-comment home. `const templates` is already an anchor in the same sentence and in two other docs, so dropping the banner anchor loses no coverage and adds no needle.
- **Blast radius:** `README.md` line 175; trivial. README anchor floor is 2 and README has many more anchors, so no `ANCHOR_FLOORS` edit.
- **Source:** FIND-SPRINT-010-34 (TASK-042 verifier); verified `README.md:175` and `js/templates.js:2`.
- **Proposed change:**
  ```diff
  # README.md:175
  -Open `js/templates.js` and find the `TEMPLATE CONFIGS` block (grep `TEMPLATE CONFIGS`) to edit them.
  +Open `js/templates.js` and find the `templates` map (grep `const templates`) to edit them.
  ```

### Skeptic Verdict
- **Verdict:** DONT_IMPLEMENT
- **Confidence:** medium
- **Reasoning:** The claimed harm can't happen: `README.md:175` already anchors on `const templates` in the sentence before, so renaming the map fails the drift guard no matter what the `TEMPLATE CONFIGS` needle does, and the proposed replacement just repeats that earlier sentence word for word.
- **Counterfactual:** If the earlier `grep \`const templates\`` sentence were removed, the banner needle would become the only anchor and re-pointing it would matter.

### A3. Name the link-scheme allowlist in ARCHITECTURE's preview-iframe threat-model paragraph
- **Summary:** ARCHITECTURE.md's un-sandboxed-preview threat-model paragraph never mentions `LINK_SCHEME_ALLOWLIST`, the editor-side boundary that keeps a `javascript:` href away from `PREVIEW_LINK_HANDLER`'s `window.open`.
- **Source-Sprint:** SPRINT-010
- **Rationale:** The Quill-editors bullet (line 34) documents the allowlist, but the paragraph a reader consults for the threat model (line 43) points only at `injectPreviewStyle`. Still true at HEAD.
- **Blast radius:** `ARCHITECTURE.md` line 43, one sentence; trivial. Do this together with, or before, B1 so the sentence can state the residual gap once it is closed.
- **Source:** FIND-SPRINT-010-43 (sprint-code-reviewer, suspected TASK-036); related FIND-SPRINT-010-12.
- **Proposed change:** After "Any code writing into its HTML must assume that threat model — see `injectPreviewStyle` in CODE-PATTERNS.md.", append:
  ```diff
  +The editor-side boundary is the link-scheme allowlist (grep `LINK_SCHEME_ALLOWLIST`), which keeps a non-allowlisted href out of the link-click handler's `window.open`; it covers editor links only, so anything else written into the iframe still has to assume the un-sandboxed model.
  ```

### Skeptic Verdict
- **Verdict:** DONT_IMPLEMENT
- **Confidence:** medium
- **Reasoning:** `LINK_SCHEME_ALLOWLIST` is already documented at `ARCHITECTURE.md:34` and in CODE-PATTERNS.md:74 (the sanitization contract), and until B1 lands the sentence would overstate the boundary, because `sanitizeLinkUrl` (`js/helpers.js:24`) still lets any `{{`-prefixed href through to `PREVIEW_LINK_HANDLER`'s `window.open`.
- **Counterfactual:** Worth adding as part of B1's doc update, once the bypass is closed and the sentence is true.

### A4. State the minimum browser in README
- **Summary:** `js/helpers.js`, `js/partner.js` and `js/preview.js` use regex lookbehind literals, which fail the whole module at parse time on Safari before 16.4, and README states no browser floor.
- **Source-Sprint:** SPRINT-010
- **Rationale:** An engine without lookbehind renders the app blank rather than degrading. Verified 5 lookbehind occurrences across 3 modules at HEAD; README has no Safari/lookbehind/minimum-browser statement. The Mac launcher opens the default browser, which is Safari for most Mac users.
- **Blast radius:** `README.md` setup section, one line; trivial. (`EmailBuilder-Mac/README.txt` could carry the same line; omitted here because the Mac bundle is maintained separately.)
- **Source:** FIND-SPRINT-010-45 (TASK-042 verifier).
- **Proposed change:** In README's "How to run" section, after the "Then open `http://127.0.0.1:8080/` in a browser." line (line 20):
  ```diff
  +Use Chrome or Edge 62+, Firefox 78+ or Safari 16.4+. The app's modules use regex lookbehind, and an older engine fails the whole script at parse time (the page renders blank) rather than disabling one feature.
  ```

### Skeptic Verdict
- **Verdict:** DONT_IMPLEMENT
- **Confidence:** medium
- **Reasoning:** The proposed line states a wrong floor, because production code already uses `??` (`js/helpers.js:22`, `js/editor.js:838` and others; Chrome/Edge 80+), so "Chrome or Edge 62+" is false; and in nine sprints no user has reported a blank page on pre-16.4 Safari, so the fix answers a hypothetical audience.
- **Counterfactual:** A real report of the app loading blank in an older Safari, or a corrected floor line (Chrome/Edge 80+, Firefox 78+, Safari 16.4+), would make this a cheap IMPLEMENT.

### A5. Record Copy HTML's body-copy validation change in the TASK-039 CHANGELOG entry
- **Summary:** The TASK-039 CHANGELOG entry covers the CTA-microcopy symptom but not that an empty body editor with an armed-but-unused format now fails Copy HTML's "body copy" check instead of exporting an email with no body.
- **Source-Sprint:** SPRINT-010
- **Rationale:** User-visible export behavior changed (`hasRichContent` shares `hasRichHtml`) and a reader tracing why an export now blocks has nothing to find. Confirmed absent at `CHANGELOG.md:692`.
- **Blast radius:** `CHANGELOG.md` line 692, one sentence; trivial.
- **Source:** FIND-SPRINT-010-21 (TASK-039 verifier).
- **Proposed change:** Append to the end of the TASK-039 bullet at `CHANGELOG.md:692`:
  ```diff
  + `hasRichContent` shares the same predicate, so an empty body editor with an armed-but-unused format now correctly fails Copy HTML's required "body copy" check instead of silently exporting an email with no body.
  ```

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** low
- **Reasoning:** Accurate and nearly free: `hasRichContent` (`js/editor.js:1433-1435`) delegates to `hasRichHtml`, and the Copy HTML body check at `js/editor.js:1518` therefore changed behavior, which the TASK-039 entry at `CHANGELOG.md:692` doesn't record; the only cost is one appended sentence in a historical entry.

### A6. Harden `renderHarnessRows` / `renderPredicateFixtures` diagnostics in `js/dev/harness.js`
- **Summary:** `fmt` in `renderHarnessRows` can throw on a circular or BigInt value and blank every later section, and both renderers' catch blocks discard the error object so a real fixture bug shows only a one-line message.
- **Source-Sprint:** SPRINT-010
- **Rationale:** CODE-PATTERNS.md (Harness section renderers) claims throw containment so a throwing fixture cannot blank later sections; `fmt` sits outside the try/catch, so that claim is not total. Not reachable with a current fixture, but it is the exact failure the renderer exists to prevent. Display-only; no assertion changes.
- **Blast radius:** `js/dev/harness.js` lines ~324 (`fmt`), ~332-336 and ~376 (catch blocks); low. Re-run `node scripts/golden/golden.mjs harness`; row count must be unchanged.
- **Source:** FIND-SPRINT-010-8 (TASK-035 code-reviewer, medium), FIND-SPRINT-010-11 (TASK-035 code-reviewer). Verified `harness.js:324`, `:332-336`, `:376` unchanged in shape.
- **Proposed change:**
  ```diff
  -    const fmt = (v) => escapeHtml((opts.json || typeof v !== 'string') ? JSON.stringify(v) : v);
  +    const fmt = (v) => {
  +      try {
  +        const s = (opts.json || typeof v !== 'string') ? JSON.stringify(v) : v;
  +        return s === undefined ? escapeHtml('(undefined)') : escapeHtml(s);
  +      } catch {
  +        return escapeHtml('(unrenderable: ' + Object.prototype.toString.call(v) + ')');
  +      }
  +    };
  ...
  -      } catch (e) {
  -        actual = String((e && e.message) || e);
  +      } catch (e) {
  +        console.error('[harness]', fixture.label, e);
  +        actual = String((e && e.message) || e);
  ...
  -      const pass = (() => { try { return fixture.check(); } catch { return false; } })();
  +      const pass = (() => { try { return fixture.check(); } catch (e) { console.error('[harness]', fixture.label, e); return false; } })();
  ```

### Skeptic Verdict
- **Verdict:** DONT_IMPLEMENT
- **Confidence:** medium
- **Reasoning:** This is defensive code for a case that cannot happen today, as the proposal itself says ("not reachable with a current fixture"): every fixture value is a string or a plain JSON-safe object, and `undefined` is already safe because `escapeHtml` maps `null`/`undefined` to `''` (`js/helpers.js:48`).
- **Counterfactual:** A fixture that actually carries a BigInt, a circular object or a DOM node, or a real debugging session lost to the swallowed error object, would justify it.

### A7. Make four harness rows display the inputs they are graded on and grade what they display
- **Summary:** Harness Section 1 hides the `field` input, Section 2 hides the `data` input, Section 4 prints `missing`/`formatErrors` twice, Section 2b calls `sanitize` twice per row, and the two renderers label the same `description` field `Check:` versus `Description:`.
- **Source-Sprint:** SPRINT-010
- **Rationale:** `fields` is the documented mechanism for surfacing inputs that are absent from `actual`; four callbacks use it inconsistently, and one row can report an `actual` it did not grade. All display-only.
- **Blast radius:** `js/dev/harness.js` lines ~384 (label), 393-396 (Section 1), 416-419 (Section 2), 426-429 (Section 2b), 530-537 (Section 4); low. Row counts and PASS/FAIL state must not change; confirm with `node scripts/golden/golden.mjs harness`.
- **Source:** FIND-SPRINT-010-5, -10, -13 (TASK-035 / TASK-036 verifier and reviewer), FIND-SPRINT-010-41 (sprint-code-reviewer). All re-verified at HEAD (`harness.js:353` vs `:384`, `:417-419`, `:426-429`, `:530-537`, `:393-396`).
- **Proposed change:**
  ```diff
  # harness.js:384 (renderPredicateFixtures)
  -'<div class="harness-field"><strong>Description:</strong> <code>'
  +'<div class="harness-field"><strong>Check:</strong> <code>'

  # Section 1 (harness.js:393-396)
  -    return { actual, pass: actual.includes(fixture.expected_pattern) };
  +    return { actual, pass: actual.includes(fixture.expected_pattern), fields: [['field', fixture.field || '(none)']] };

  # Section 2 (harness.js:416-419)
  -    return { actual, pass: fixture.check(actual) };
  +    return { actual, pass: fixture.check(actual), fields: [['data', fixture.data]] };

  # Section 2b (harness.js:426-429)
  -renderHarnessRows(body, LINK_SANITIZE_FIXTURES, (fixture) => ({
  -    actual: PassthroughLink.sanitize(fixture.input),
  -    pass: PassthroughLink.sanitize(fixture.input) === fixture.expected,
  -  }), { json: true });
  +renderHarnessRows(body, LINK_SANITIZE_FIXTURES, (fixture) => {
  +    const actual = PassthroughLink.sanitize(fixture.input);
  +    return { actual, pass: actual === fixture.expected };
  +  }, { json: true });

  # Section 4 (harness.js:530-537): drop the redundant fields array; actual already shows both keys
  -      fields: [['missing', result.missing], ['formatErrors', result.formatErrors]],
  ```

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** low
- **Reasoning:** Every cited site matches HEAD (`js/dev/harness.js:353` "Check:" vs `:384` "Description:", `:393-396`, `:416-419`, the double `sanitize` call at `:426-429`, and `:530-537`), and these are display-only edits in a dev file that ships to no one, though the value is also small because `sanitize` is pure and Section 4's `actual` already shows both keys.
- **Counterfactual:** The diff leaves the inline comment at `js/dev/harness.js:309-311`, which still names `validatePromoFields`' missing/formatErrors as the `fields` example; if the apply step won't update it in the same edit (see C5's Dependency), drop the Section 4 hunk.

### A8. Narrow the "keeps output clean" comment above the phone marker strip
- **Summary:** `js/helpers.js` says the manual phone pass strips its marker because it "keeps output clean", but auto-linked phones still ship `data-autolinked="phone"` into the copied HTML, so the comment reads as a policy only half the code follows.
- **Source-Sprint:** SPRINT-010
- **Rationale:** Changing the emitted attribute would alter byte-parity fixtures and golden snapshots; rewording the comment is the safe fix. Still true at HEAD (`helpers.js:316-317` vs `:117`, `:1292` fixture).
- **Blast radius:** one comment in `js/helpers.js:316`; trivial.
- **Source:** FIND-SPRINT-010-15 (TASK-037 verifier).
- **Proposed change:**
  ```diff
  -    // Strip the marker before emit; SendGrid doesn't care, but it keeps output clean.
  +    // Strip the marker before emit. Manual links only: auto-linked phones keep
  +    // data-autolinked="phone" in the output (inert in email clients, and pinned
  +    // by the "Byte-parity: plaintext phone auto-link" fixture).
  ```

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** high
- **Reasoning:** The comment at `js/helpers.js:316` is misleading at HEAD: `autoLinkPhones` stamps `data-autolinked="phone"` (`:117`), nothing in `js/` removes it, and five byte-parity fixtures (`js/dev/harness.js:1292-1296`) pin it in the output, so rewording one comment is the proportionate fix.

## B. Backlog tasks (refine into execution-ready plans)

### B1. Close the `{{`-prefix bypass in `sanitizeLinkUrl`
- **Summary:** `sanitizeLinkUrl` returns any value that merely starts with `{{` unchanged, so `{{x}}javascript:alert(1)` skips the scheme allowlist and can reach the preview's `window.open` once the token resolves to an empty string.
- **Source-Sprint:** SPRINT-010
- **Source:** FIND-SPRINT-010-12 (TASK-036 verifier, medium). Verified at `js/helpers.js:24` (`if (probe.startsWith('{{')) return raw;`). Note the function was renamed from `PassthroughLink.sanitize`'s original inline form; `PassthroughLink` now delegates to `sanitizeLinkUrl`.
- **Problem:** Prefix-only test on the control-stripped probe. Confirmed end to end in headless Chromium during SPRINT-010 (Chromium blocks the `javascript:` navigation, so not demonstrated code execution, but it is the unconditional passthrough the allowlist was meant to remove). `#`-prefixed values have the same shape but are inert.
- **Proposed direction:** In `sanitizeLinkUrl` (`js/helpers.js`), strip every `{{{...}}}` / `{{...}}` token from the probe first, then run the existing scheme resolution on what remains (an all-token value leaves an empty probe, no scheme, allowed; `{{x}}javascript:` leaves `javascript:`, rejected). Add a deny fixture for `{{x}}javascript:alert(1)` and an allow fixture for `{{a}}/{{b}}` to `LINK_SANITIZE_FIXTURES` in `js/dev/harness.js`. Optionally add the complementary defence at the `window.open` boundary in `PREVIEW_LINK_HANDLER` (`js/preview.js`). Update ARCHITECTURE.md's Quill bullet and the A3 sentence, and add a CHANGELOG entry per the CLAUDE.md convention.
- **Scope:** small

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** medium
- **Reasoning:** `js/helpers.js:24` (`if (probe.startsWith('{{')) return raw;`) still returns `{{x}}javascript:…` unchecked, which is a known bypass of the one security allowlist guarding the same-origin preview's `window.open` (`js/preview.js:314-326`), and the fix is a token-strip inside one existing function plus two fixtures.
- **Counterfactual:** If every path that resolves tokens before the preview (test data) were shown to reject or re-sanitize the resulting href, the bypass would be inert and this could be dropped.

### B2. Give unmarked `tel:` anchors the phone-anchor contract
- **Summary:** The no-`target` phone rule in `richTextToMjText` keys on the `data-link-type="phone"` marker, so a `tel:` link that arrives by paste (no marker, no `data-autolinked`) is emitted with brand colour and `target="_blank"`.
- **Source-Sprint:** SPRINT-010
- **Source:** FIND-SPRINT-010-16 (TASK-037 code-reviewer, medium). Verified selector at `js/helpers.js:310` and pass at `:314`.
- **Problem:** The non-phone pass `a:not([data-autolinked]):not([data-link-type="phone"])` never tests the href scheme. Reachability via paste is read from the code (`link` is an allowed format, `tel:` is in `LINK_SCHEME_ALLOWLIST`, `autoLinkPhones` skips text already inside an `<a>`), not confirmed in a browser.
- **Proposed direction:** First confirm paste reachability live. Then decide the contract on the href: add `a[href^="tel:"]` (and `sms:` if it should match) to the phone pass selector and to the non-phone pass's `:not(...)` list in `richTextToMjText`, so the three phone-anchor classes converge. Add a `RICHTEXT_PARITY_FIXTURES` row whose input is an unmarked `<a href="tel:5551234567">`, capturing the expected literal from the harness's Actual field (attribute order shifts when the style lands on an anchor that previously took the brand-accent pass). The CODE-PATTERNS.md "Anchor attribute contract" bullet names the selectors as grep anchors, so update it in the same commit. Golden snapshots should not change unless a snapshot case pastes a tel link.
- **Scope:** small

### Skeptic Verdict
- **Verdict:** DONT_IMPLEMENT
- **Confidence:** medium
- **Reasoning:** The output difference is smaller than the summary says: `urlLinkColor` and `phoneLinkColor` are the same expression (`js/helpers.js:308-309`), so an unmarked `tel:` link differs only by `target="_blank"`/`rel`; reachability is unconfirmed by the proposal's own admission, and only TASK-037's reviewer has raised it.
- **Counterfactual:** A live repro (paste, draft restore via `createRichEditor`, or Quill re-creating a blot so `data-link-type` is lost) that produces a `tel:` anchor with `target="_blank"` in the copied HTML would flip this to IMPLEMENT.

### B3. Make `humanizeTemplateError` handle the message shapes Handlebars actually throws
- **Summary:** The `Expecting 'CLOSE_BLOCK'` branch never fires for a real unclosed block (the real token is `OPEN_ENDBLOCK`/`EOF`), a `Lexical error` falls through to the raw first line with its line number, and the fixtures that pin these paths are hand-written strings.
- **Source-Sprint:** SPRINT-010
- **Source:** FIND-SPRINT-010-24 (TASK-040 executor, high), FIND-SPRINT-010-25 (TASK-040 verifier, medium), FIND-SPRINT-010-26 (fixture-capture gap), FIND-SPRINT-010-39 (doc-site drift), human-review-queue Decision for TASK-040. Verified at HEAD: `js/helpers.js:395` still tests only `/Expecting 'CLOSE_BLOCK'/`, the final fallback at `:414` forwards `message.split('\n')[0]` unmodified, and `js/dev/harness.js:31` and `:72` still use hand-written `CLOSE_BLOCK` strings.
- **Problem:** The marketer sees the generic "template syntax error" message for the most common authoring mistake (forgetting a closing tag), and `{{{{raw}}}}x` yields `Template: Lexical error on line 201. Unrecognized text.`, violating CLAUDE.md's "line numbers that refer to compiled HTML must be stripped" rule. The neighbouring `humanizePromoError` already follows the right posture. Three doc sites describe the dead branch in present tense with different phrasings: `CODE-PATTERNS.md` (humanizeTemplateError entry, Location bullet, "pending FIND-SPRINT-010-24"), `README.md:134` ("currently surfaces as the same generic message"), and the TASK-040 entry at `CHANGELOG.md:687` ("Also discovered live ... not fixed here").
- **Proposed direction:** (1) Match real unclosed-block errors: extend the first branch to `/Expecting .*OPEN_ENDBLOCK/` (re-verify live for `if`, `each`, `equals`, `with` and any custom block helper) or replace it; the block name is available from the `{{#name` in the excerpt only when not truncated, so fall back to the existing `{{#…}}` wording. (2) Add a `/^Lexical error/i` branch (for example `${field}: template syntax error — check your {{…}} and {{{{…}}}} tags for stray or unmatched braces.`) or strip any `on line N` fragment in the final fallback. (3) Re-capture both HUMANIZE_FIXTURES messages and add the lexical one from live `Handlebars.compile` output, naming the capture method in a comment (see C4). (4) When the fix lands, reconcile the three doc sites in one pass: keep the known-defect caveat only in CODE-PATTERNS.md, delete the "still broken" clause from the CHANGELOG entry, and remove the "currently" phrasing from README.md:134. Scope decision for the human-review Decision item: this task covers the "queue a follow-up" option (b); the Decision item still needs the user's accept/reopen call.
- **Scope:** small

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** high
- **Reasoning:** At HEAD, `js/helpers.js:395` still tests only `/Expecting 'CLOSE_BLOCK'/`, which FIND-24 showed live never matches a real unclosed block, and the fallback at `:414` forwards `Lexical error on line N` verbatim, directly breaking the CLAUDE.md "Library errors must be humanized" rule on the most common authoring mistake; no in-flight plan or idea mentions `OPEN_ENDBLOCK` or `Lexical error`.

### B4. Make template-error attribution work for realistic tokens and decide its field coverage
- **Summary:** `attributeTemplateError` needs a literal `{{` in the Handlebars excerpt, but Handlebars truncates the excerpt to about 20-23 characters so realistic tokens lose their leading braces, and the `CTA destination` entry can never match because the field holds a bare variable name.
- **Source-Sprint:** SPRINT-010
- **Source:** human-review-queue Decision for TASK-040 (sprint-verifier seam probe b), FIND-SPRINT-010-38 (sprint-code-reviewer, medium), FIND-SPRINT-010-28 (TASK-040 code-reviewer, medium). Verified at HEAD: `js/editor.js:529` (`text: () => els.ctaDestination.value`), `:568` (needle regex requires `{{`), `:577`. The count row `TEMPLATE_ERROR_SOURCES.length === 5` is at `js/dev/harness.js:405-408`.
- **Problem:** Attribution declines to the neutral `Template:` for every real token longer than the excerpt (`{{#if Client.FirstName}}` is 24 characters, as is essentially every token in the shipped templates), so the shipped feature is a strict superset of base behavior but rarely fires. Separately, `buildLinkHref` wraps a bare variable in braces for the compiled document while the CTA-destination entry searches the unwrapped value, so in its normal mode the entry only adds a spurious second hit that forces a decline. Button text and the promo headline/body/URL fields also reach `Handlebars.compile` but have no entry, while README.md:134 and the harness config row imply the five fields are the full set.
- **Proposed direction:** (1) Parse the truncated tail: match a partial token suffix and search fields by that suffix instead of requiring the leading `{{`, or read the block name from the `Expecting` line. Build fixtures from messages a real compile emits. (2) Make `CTA destination`'s `text()` return what the field contributes to the document (`() => buildCtaHref()`, grep `function buildCtaHref`), or drop the entry, lower the config row to 4 and edit README.md:134's list. (3) Decide whether Button text and the promo fields are attributable (add entries and bump the count) or reword the config row description and README to say these five fields are the ones attribution covers. Do B3 first or together; both edit the same README line and harness config row. Resolve the TASK-040 human-review Decision before refining.
- **Scope:** medium

### Skeptic Verdict
- **Verdict:** DONT_IMPLEMENT
- **Confidence:** medium
- **Reasoning:** By design (`js/editor.js:538-541`), `attributeTemplateError` falls back to the neutral `Template:` prefix, so the status quo causes no misattribution. The proposal's "spurious second hit" claim is contradicted at `js/editor.js:529`: a brace-less `ctaDestination.value` cannot contain a `{{`-prefixed needle. And suffix parsing can't help the EOF-shaped unclosed-block errors, whose truncated excerpt holds no token at all.
- **Counterfactual:** If the TASK-040 Decision reopens attribution as a must-have, or users report hunting for the wrong field, a narrower task (only the CTA-destination entry and the README/config-row wording) would clear the bar.

### B5. Rename `stripQuillEmptyParagraphs` and de-duplicate its contract
- **Summary:** The helper now does four things under a name that covers one, and its contract is restated near-verbatim in a 33-line comment and in CODE-PATTERNS.md with the inline-wrapper list duplicated in prose and as an anonymous regex.
- **Source-Sprint:** SPRINT-010
- **Source:** FIND-SPRINT-010-22 (TASK-039 code-reviewer), FIND-SPRINT-010-23 (TASK-039 code-reviewer). Verified: `js/helpers.js:129-172` (comment explicitly says the name is kept), `:169` anonymous wrapper regex; 7 occurrences of the name across `CHANGELOG.md`, `CODE-PATTERNS.md` (2) and `js/helpers.js` (4); no harness fixture references it by name.
- **Problem:** The identifier is the doc anchor (CODE-PATTERNS.md `grep function stripQuillEmptyParagraphs`) and mis-describes the function, pushing the contract into an unverified comment. The contract paragraphs in the comment and the CODE-PATTERNS entry must be edited together and the drift guard checks neither.
- **Proposed direction:** Rename to `cleanQuillArtifacts` in `js/helpers.js` (definition, `hasRichHtml` and `richTextToMjText` call sites, and the two comments naming it), and update the CODE-PATTERNS.md heading and `grep function` anchor in the same commit so the guard stays green. Hoist the wrapper alternation into a named constant (for example `const EMPTY_INLINE_WRAPPER = /<(em|strong|s|u|a|span)(\s[^>]*)?><\/\1>/g`) so docs can cite `grep const EMPTY_INLINE_WRAPPER` rather than restating the tag list. Collapse the duplicated contract paragraphs to one home per C3's rule (comment owns why, CODE-PATTERNS.md owns how to call it). Leave the historical CHANGELOG mention alone. If the rename is declined, still delete the name-justification sentence from the comment. Must keep zero output change: run `node scripts/golden/golden.mjs check`.
- **Scope:** small

### Skeptic Verdict
- **Verdict:** DONT_IMPLEMENT
- **Confidence:** medium
- **Reasoning:** This is a cosmetic rename that `js/helpers.js:131-134` explicitly rejected, for a helper with two call sites (`:178`, `:199`); the rename would also churn a CODE-PATTERNS.md heading and grep anchor and add a new constant, and in nine sprints no finding shows an agent misusing the function because of its name.
- **Counterfactual:** A sprint in which an agent duplicated or bypassed this cleaning logic because the name misled it would justify the rename.

### B6. Extract `setActiveSegment` next to `wireSegControl`
- **Summary:** The "activate exactly one segment button" loop is hand-rolled inside `wireSegControl` and again in `openLinkModal`, because `wireSegControl` exposes no programmatic setter.
- **Source-Sprint:** SPRINT-010
- **Source:** FIND-SPRINT-010-3 (TASK-034 code-reviewer). Re-checked at HEAD: copies at `js/helpers.js:34-38` and `js/editor.js:225-228`; the third copy (the harness guard `finally` restore) is now at `js/dev/harness.js:1560-1563`. The harness copy deliberately stays independent.
- **Problem:** Duplicated four-line block (`forEach`, `classList.toggle('active', isActive)`, `setAttribute('aria-pressed', String(isActive))`); CODE-PATTERNS.md lists `wireSegControl` as the shared utility for `.seg-control` groups but documents no setter.
- **Proposed direction:** Add `export function setActiveSegment(buttons, value)` (or accept a button) in `js/helpers.js`, have `wireSegControl`'s click handler call it, replace the `openLinkModal` copy in `js/editor.js`, and leave the harness copy as an independent re-implementation (it restores state a bug in the helper might break). Add the helper to CODE-PATTERNS.md's `wireSegControl` entry in the same commit. Zero output change.
- **Scope:** small

### Skeptic Verdict
- **Verdict:** DONT_IMPLEMENT
- **Confidence:** medium
- **Reasoning:** Only two production copies of the four-line loop exist (`js/helpers.js:34-38` and `js/editor.js:225-228`; grep `aria-pressed` finds no others), and the duplication hasn't spread in nine sprints, so a new exported helper and a doc entry cost more than the duplication they remove.
- **Counterfactual:** A third production site that has to set a `.seg-control` value programmatically would make extracting the helper worthwhile.

### B7. Tighten the anchor-drift guard in `js/dev/harness.js`
- **Summary:** The guard matches needles with plain `.includes()`, so a suffix-append rename (`autoLinkPhones` to `autoLinkPhonesV2`, `.seg-body` to `.seg-body-inner`) stays green; its first "Split proven" sentinel is self-satisfying; and `PROD_NEEDLE_FLOORS`'s description is hard-coded to its single entry.
- **Source-Sprint:** SPRINT-010
- **Source:** FIND-SPRINT-010-30 (TASK-042 executor, reproduced live), FIND-SPRINT-010-32 (TASK-042 verifier, ~73% of needles end in an identifier character; severity should read medium), FIND-SPRINT-010-35 (TASK-042 code-reviewer, first sentinel half still live), FIND-SPRINT-010-36 (TASK-042 code-reviewer). Verified at HEAD: `js/dev/harness.js:1755` (`prodSrc.includes(needle)`), `:1729` (`harnessSrc.includes('__harnessProbeA')` always true because this file contains the literal), `:1776-1782` (hard-coded "Seven production callers" text).
- **Problem:** The guard is the repo's only automated protection against doc drift, and an ordinary rename shape escapes it. The `RUNTIME-EXTENDED CONTAINER` sentinel is no longer self-satisfying (it now tests `index.html`, which contains the phrase once), so only the `__harnessProbeA` half remains.
- **Proposed direction:** (1) For identifier-shaped needles (those ending in `[A-Za-z0-9_$-]`), require a non-identifier character or end of string after the match via a small regex check; leave punctuation-terminated needles on `.includes()`. Check all current needles still resolve. (2) Replace the `harnessSrc.includes('__harnessProbeA')` conjunct with `countIn(harnessSrc, '__harnessProbeA') > 2` (the sentinel's own references plus the `MODULE_TOGGLE_FIXTURES` probes) and correct the description. (3) Turn `PROD_NEEDLE_FLOORS` values into `{ floor, why }` and interpolate `why` into the description. Do not string-splice literals to dodge self-matching. Update CODE-PATTERNS.md Documentation Conventions if the matching rule changes.
- **Scope:** small

### Skeptic Verdict
- **Verdict:** DONT_IMPLEMENT
- **Confidence:** medium
- **Reasoning:** All three parts are low-harm or speculative. The vacuous `harnessSrc.includes('__harnessProbeA')` conjunct (`js/dev/harness.js:1729`) is backstopped by the separate "Dev harness is not statically reachable" row (`:1721-1725`) and by its own `!prodSrc` half. A suffix-append rename still leaves the `grep` anchor navigable. And the `PROD_NEEDLE_FLOORS` `{ floor, why }` change generalizes a table with one entry.
- **Counterfactual:** A real doc-drift incident that slipped past the guard through a suffix rename would justify part (1) alone.

## C. CLAUDE.md / CODE-PATTERNS.md improvements (apply now)

_Pre-reviewed by claude-md-reviewer: 5 ready, 0 dropped. All targets are root files (no scoped CLAUDE.md / CODE-PATTERNS.md exists)._

### C1. Widen the "Behavior changes ship with their docs" trigger and relax "same commit"
- **Status:** ready
- **source_item:** C1
- **Summary:** CLAUDE.md's docs convention fires only on signature, UI-control and `localStorage` changes and says "in the same commit", so signature-preserving behavior fixes slip past it and no task in this repo actually commits that way.
- **Source-Sprint:** SPRINT-010
- **Source:** FIND-SPRINT-010-2 (TASK-034 verifier), FIND-SPRINT-010-14 (TASK-036 code-reviewer).
- **Target file:** `CLAUDE.md` (Conventions bullet; the trailing "The Ctrl+Shift+T anchor-drift guard..." sentence stays unchanged)
- **Reviewer note:** git log confirms TASK-064/065/066/067 each split `fix`/`test`/`docs` commits. The CODE-PATTERNS.md "update the doc in the same commit" rule for renaming an anchored identifier is a separate drift-guard rule and stays.
- **Diff:**
  OLD:
  ```
  - **Behavior changes ship with their docs, in the same commit.** If a change alters a shared helper's signature, adds or removes a UI control, or changes what reads/writes `localStorage`, it must also add a dated CHANGELOG.md entry and correct the affected ARCHITECTURE.md bullet (*Major Components / Layers* or *Data Model*).
  ```
  NEW:
  ```
  - **Behavior changes ship with their docs, in the same task.** If a change alters a shared helper's signature or what it accepts, rejects or returns for the same inputs, adds or removes a UI control, or changes what reads/writes `localStorage`, the task must also add a dated CHANGELOG.md entry and correct the affected ARCHITECTURE.md bullet (*Major Components / Layers* or *Data Model*); separate `fix`/`test`/`docs` commits are fine.
  ```

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** medium
- **Reasoning:** This fixes drift in an existing rule rather than adding a new one: `git log` shows TASK-064, 065, 066 and 067 each splitting `fix`/`test`/`docs` commits, contradicting "in the same commit", and the narrow trigger has missed docs more than once (FIND-SPRINT-010-2/-14, and stale README prose after TASK-064 in SPRINT-018), while SPRINT-013's verifier shows agents do apply this rule.

### C2. Verify matching-predicate changes differentially
- **Status:** ready
- **source_item:** C2
- **Summary:** A change to a regex, boundary assertion, sanitiser or comparator must be checked by running the old and new forms over one shared input corpus, not only over inputs drawn from the bug report.
- **Source-Sprint:** SPRINT-010
- **Source:** FIND-SPRINT-010-47 (TASK-042 verifier), FIND-SPRINT-010-44 (resolved by TASK-042 round 2).
- **Target file:** `CLAUDE.md` (Conventions; insert after the C1 bullet, before the `/sf:compound` note)
- **Reviewer note:** Cut from 3 sentences to 1. Named constructs verified: `PHONE_REGEX` js/helpers.js:85, `BULLET_PREFIX` :259, `sanitizeLinkUrl` :21.
- **Diff:**
  OLD:
  ```

  _`/sf:compound` will append sprint-derived learnings to this section over
  ```
  NEW:
  ```

  - **Matching-predicate changes are verified differentially.** When changing a regex, boundary assertion, sanitiser or comparator (e.g. `PHONE_REGEX`, `BULLET_PREFIX`, `sanitizeLinkUrl`), run the old and new forms side by side over one shared input corpus, not just the bug-report inputs, and measure (don't assume) what an assertion like `\b` or a lookbehind matches.

  _`/sf:compound` will append sprint-derived learnings to this section over
  ```

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** medium
- **Reasoning:** The trap has recurred: TASK-042's `PHONE_REGEX` boundary change lost coverage and needed a second round (FIND-SPRINT-010-44/-47), and FIND-SPRINT-014-23 records a "tightened" partner `monthRe` that newly misses camelCase tokens; this repo keeps changing matching predicates (`PHONE_REGEX`, `BULLET_PREFIX`, the partner regexes, and `sanitizeLinkUrl` again in B1), so a one-sentence rule earns its place.
- **Counterfactual:** If the apply step can only afford one CLAUDE.md addition, C1 matters more, since it corrects a rule that is already wrong.

### C3. One home per fact: inline comment owns why, CODE-PATTERNS.md entry owns how to call it
- **Status:** ready
- **source_item:** C3
- **Summary:** Three helpers (`renderHarnessRows`, `attributeTemplateError`, `stripQuillEmptyParagraphs`) state their contract twice, near-verbatim, in an inline comment and a CODE-PATTERNS.md entry that must be edited together; assign each fact one home.
- **Source-Sprint:** SPRINT-010
- **Source:** FIND-SPRINT-010-40 (sprint-code-reviewer), FIND-SPRINT-010-23, FIND-SPRINT-010-39.
- **Target file:** `CODE-PATTERNS.md` (Documentation Conventions; insert after the "Behavioral claims must cite the deciding construct" bullet)
- **Reviewer note:** Duplication confirmed at js/dev/harness.js:304-322 vs the "`renderHarnessRows` contract" bullet. Wording tightened, rule unchanged.
- **Diff:**
  OLD:
  ```
  dash and glyph variants (en vs em dash) have drifted between doc and regex before.
  ```
  NEW:
  ```
  dash and glyph variants (en vs em dash) have drifted between doc and regex before.

  - **One home per fact.** A helper's inline comment owns *why* (live-reproduction evidence, the rejected alternative, the quirk worked around); its CODE-PATTERNS.md entry owns *how to call it* (signature, option shapes, caller gotchas). Neither restates the other; point across instead. A known-defect caveat lives only in the CODE-PATTERNS.md entry (not CHANGELOG.md or README.md) and is deleted when the fix lands.
  ```

### Skeptic Verdict
- **Verdict:** DONT_IMPLEMENT
- **Confidence:** medium
- **Reasoning:** This would be rule drift on arrival: the existing CODE-PATTERNS.md entries restate their inline comments as standard practice (the `PHONE_REGEX` boundary gotcha at CODE-PATTERNS.md:93 repeats `js/helpers.js:79-84`; the `renderHarnessRows` contract at :197 repeats `js/dev/harness.js:304-322`), so the rule would contradict most entries without a cleanup pass, and its ban on known-defect notes in README.md conflicts with README being the place marketers learn user-visible behavior.
- **Counterfactual:** Paired with a sweep that actually de-duplicates the existing entries, or narrowed to the known-defect-caveat clause alone, it could pass.

### C4. Require fixtures that quote library output to be captured live
- **Status:** ready
- **source_item:** C4
- **Summary:** Any fixture input that reproduces third-party library output (Handlebars, MJML, Quill) must come from a live capture with the method noted, because hand-written approximations hide dead branches.
- **Source-Sprint:** SPRINT-010
- **Source:** FIND-SPRINT-010-26 (TASK-040 verifier), FIND-SPRINT-010-24.
- **Target file:** `CODE-PATTERNS.md` ("### Harness section renderers", after its last Gotcha bullet — moved from Documentation Conventions because the rule is about authoring harness fixtures)
- **Reviewer note:** Example written in past tense citing the FIND ID so it stays true after B3 re-captures the fixtures. `HUMANIZE_FIXTURES` is plain backticks (harness-only identifier; the drift guard would fail a needle with no production source).
- **Diff:**
  OLD:
  ```
  Route those through `renderPredicateFixtures` instead (see Sections 13 and 15's toolbar/whitelist config fixtures).
  ```
  NEW:
  ```
  Route those through `renderPredicateFixtures` instead (see Sections 13 and 15's toolbar/whitelist config fixtures).
  - **Gotcha — library output is captured, not written:** a fixture `input` that reproduces a Handlebars, MJML, Quill or browser message or markup must be copied from a live run, with a comment naming how it was captured. A hand-written guess proves only that the code handles the guess (FIND-SPRINT-010-24: hand-written `HUMANIZE_FIXTURES` rows kept a `CLOSE_BLOCK` branch green on a message Handlebars 4.7.8 never throws).
  ```

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** medium
- **Reasoning:** The incident was severe: hand-written strings at `js/dev/harness.js:31` and `:72` kept the dead `CLOSE_BLOCK` branch green on the most common user-facing error. The trap will recur, because CLAUDE.md mandates a humanizer for every library error and the harness already holds three humanizer suites (`humanizeTemplateError`, `humanizePromoError` at `:637-653`, `humanizeDraftError`) built on quoted library text. And the rule sits under the narrow "Harness section renderers" heading, so only fixture authors pay its attention cost.

### C5. Correct the "Harness section renderers" entry's fixture shape and `fields` guidance
- **Status:** ready (scope cut)
- **source_item:** C5
- **Summary:** The entry lists `check()` as part of `renderHarnessRows`' fixture shape (the caller's `run` callback calls it, the renderer never does) and doesn't say when to use `fields` or that `run` must call the function under test once.
- **Source-Sprint:** SPRINT-010
- **Source:** FIND-SPRINT-010-9 (TASK-035 code-reviewer), FIND-SPRINT-010-41 (sprint-code-reviewer), FIND-SPRINT-010-13 (single call), FIND-SPRINT-010-8 (containment scope).
- **Target file:** `CODE-PATTERNS.md` ("### Harness section renderers": the "Use it for" bullet and the "`renderHarnessRows` contract" bullet)
- **Reviewer cuts:** (1) "is rendered through `fields`" restated as a rule — HUMANIZE_FIXTURES' `field` and SAFE_ATTR_FIXTURES' `data` aren't passed through `fields` today (only A7 adds that); kept only `RICHTEXT_OVERRIDE_FIXTURES`' `opts` (harness.js:1387). (2) `validatePromoFields` example removed (A7 deletes that `fields` array). (3) "once A6 lands" sentence dropped — docs shouldn't cite proposal IDs. (4) Label-provenance gotcha dropped — 25 existing labels carry TASK/FIND IDs, so "don't retrofit" would contradict the dominant pattern.
- **Diff 1:**
  OLD:
  ```
  (`{ label, input|html|text, expected|expected_pattern|check(), description? }`)
  ```
  NEW:
  ```
  (`{ label, input|html|text, expected?, expected_pattern?, description? }` plus any keys the caller's `run` reads; the renderer never reads `check`, so pass/fail lives in `run`, conventionally `fixture.check(actual)`)
  ```
- **Diff 2:**
  OLD:
  ```
  between Check/Expected and Actual (e.g. `validatePromoFields`'s `missing`/`formatErrors`, `RICHTEXT_OVERRIDE_FIXTURES`'s `opts`).
  ```
  NEW:
  ```
  between Check/Expected and Actual; use it for any input the row is graded on that `actual` does not show (e.g. `RICHTEXT_OVERRIDE_FIXTURES`'s `opts`). `run` must call the function under test once and grade the same value it returns as `actual`.
  ```
- **Dependency:** If A7 is applied, the inline comment at js/dev/harness.js:310-311 also names `validatePromoFields`' missing/formatErrors as the `fields` example; A7 must update it too.

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** medium
- **Reasoning:** Diff 1 corrects a factual error in an existing entry: `renderHarnessRows` (`js/dev/harness.js:323-363`) never reads `fixture.check`, but CODE-PATTERNS.md:196 lists `check()` in its fixture shape. Diff 2 replaces text rather than adding a new section, so the attention cost is near zero.
- **Counterfactual:** Diff 2's "use it for any input the row is graded on" guidance is matched by HUMANIZE (`field`) and SAFE_ATTR (`data`) only once A7's `fields` additions land, so if A7 is skipped, apply Diff 1 alone.

## Suppressed — SoloFlow Defects

- Plan contradicts its own design contract (FIND-SPRINT-010-27) — this is about how the SoloFlow planner/task-refiner authors plans (implementation step 3 versus Hardest Decision), not project code; no project file should carry it. Consider opening an issue or `/sf:compound --tester` against this sprint in a SoloFlow-tester setup to surface it as a maintainer recommendation.
- Planner should add `CHANGELOG.md` to `files_owned` when a docs trigger fires (second half of FIND-SPRINT-010-2) — planner behavior, not a project convention; same follow-up as above.
- Count-based acceptance criteria should scope their grep pattern (FIND-SPRINT-010-6) — a plan-authoring rule for SoloFlow; the project-specific premise (a single-file app sharing one grep namespace) no longer holds after SPRINT-019 split `index.html`. Same follow-up as above.

## Reconciled Findings (informational)

None. No done report in `inputs` carries a `**Findings resolved:**` line naming a still-open FIND ID. Findings already marked `status: resolved` and skipped: FIND-SPRINT-010-1 (TASK-034), -19 (test-writer 5f462f8, though the "document the cursor-span regex as belt-and-braces" half remains unactioned and is low value), -29 (TASK-070, `quillSearchText` confirmed at `js/editor.js:525`), -44 and -46 (TASK-042).

## Superseded (dropped; evidence from current code)

- FIND-SPRINT-010-4 and -33 (anchor each harness helper) — `CODE-PATTERNS.md` "Harness section renderers" Location bullet now states that none of the three helpers nor `renderTestHarness` is a grep anchor and why; the finding's prescribed remedy was already foreclosed by TASK-042 and is now documented.
- FIND-SPRINT-010-7 (ARCHITECTURE never mentions the harness) — `ARCHITECTURE.md` lines 13, 20, 22-24 and 85-89 describe `js/dev/harness.js`, the lazy import and its golden-harness runner.
- FIND-SPRINT-010-31 (tautological `endsWith('}')` bounds conjunct) — `boundsOk` and the `hDecl`/`hEnd` slicing are gone; the guard now builds production source from a static-import crawl (`js/dev/harness.js:1633-1704`).
- FIND-SPRINT-010-37 (prodSrc build outside the `try`) — the crawl has its own try/catch (`:1691-1701`) and the remaining `join` and `replace` at `:1703-1704` cannot throw.
- FIND-SPRINT-010-48 (SKIPPED sentinel masquerades as pass) — `scripts/golden/golden.mjs harness` reports `total / pass / fail / skip` separately and requires the async rows (documented in CODE-PATTERNS.md "Golden snapshots and the headless harness"); the second half of FIND-35 (the `RUNTIME-EXTENDED CONTAINER` self-match) is also fixed because that sentinel now tests `index.html` alone (one occurrence).
- FIND-SPRINT-010-1 reference to `priorFocus` — already resolved; no `priorFocus` remains in `js/` or `index.html`.
