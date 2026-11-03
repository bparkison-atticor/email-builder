---
sprints: [SPRINT-011, SPRINT-012, SPRINT-013, SPRINT-014, SPRINT-015, SPRINT-016, SPRINT-017, SPRINT-018, SPRINT-019]
span_label: SPRINT-011-019
created: 2026-11-03T00:00:00.000Z
counters_start:
  ideas: 16
summary:
  cleanups: 6
  backlog_tasks: 16
  claude_md: 6
  soloflow_improvements: 0
---

# Compound Proposal — SPRINT-011-019

Method notes. About 330 findings were open across the nine sprints. All findings citing `index.html:NNNN` were re-located against the current tree (`js/*.js`, `css/styles.css`, `js/dev/harness.js`). Findings already resolved (status `resolved`, or fixed by TASK-064/066..075) were dropped. Open findings were spot-checked against the current code with grep before inclusion (evidence per item below). Findings that only restate an already-ready task (TASK-076/TASK-077 cover `sanitizeLinkUrl` token handling and a SPRINT-010 follow-on) were not duplicated. The `index.html` line numbers in the source findings are all stale; each item below gives the current file and a grep anchor instead. B items cite findings by ID so the refiner can open the original text for the longer repro notes. Where an item was not re-grepped beyond its module move, the item says "re-grep before planning".

## A. Clean-up items (execute now)

### A1. Move five misplaced doc comments and one constant to sit on what they describe
- **Summary:** Four doc comments in `js/partner.js` and `js/editor.js` now sit above the wrong declaration, so reading them describes the wrong thing; moving them is output-neutral.
- **Source-Sprint:** SPRINT-014, SPRINT-015, SPRINT-019
- **Rationale:** Comment-only edits, no behavior change, no golden diff. All four slips were created by later tasks inserting a constant or function between a comment and its target, and all are still present.
- **Blast radius:** `js/partner.js`, `js/editor.js`; trivial.
- **Source:** FIND-SPRINT-014-8 (items 1 and 2), FIND-SPRINT-015-3, FIND-SPRINT-019-11, FIND-SPRINT-019-15. Verified now: `js/partner.js:87` ("Pure. Standalone MJML document for the Keller Postman header...") is followed by `PARTNER_HEADER_LABEL_STYLE` at line 95 and the function only at line 122; `js/partner.js:951` still reads `buildPartnerNewsletter(source, parts) ->` (signature is `(source, parts = defaultPartnerParts(), opts = {})`); `js/partner.js:185` puts `PARTNER_MARKER_RE` between `injectPartnerHeader`'s doc comment and line 187; `js/editor.js:1637` ("Partner-mode copy: exports exactly lastHtml") sits above `validatePartnerCopy` (line 1641) instead of `runPartnerCopyAction` (line 1654).
- **Proposed change:**
  ```diff
  # js/partner.js
  - Move the const PARTNER_HEADER_LABEL_STYLE (line 95) and its two-line comment ABOVE the "Pure. Standalone MJML document ..." block at line 87, so that block sits directly on `export function buildPartnerHeaderMjml` (line 122).
  - Line 951 shape comment: `buildPartnerNewsletter(source, parts) -> {`  -> `buildPartnerNewsletter(source, parts, opts) -> {`
  - Move `export const PARTNER_MARKER_RE` (line 185) above injectPartnerHeader's doc comment (or next to PN_TAG_SRC) and add one line: "Intentionally non-global so .test() stays stateless."
  # js/editor.js
  - Move line 1637 down to sit directly above `export async function runPartnerCopyAction()` (line 1654); give validatePartnerCopy its own one-line comment if it has none.
  ```

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** high
- **Reasoning:** Confirmed in the current tree: the buildPartnerHeaderMjml doc block at `js/partner.js:87` sits above `PARTNER_HEADER_LABEL_STYLE` (:95) with the function at :122, `PARTNER_MARKER_RE` (:185) splits `injectPartnerHeader` from its comment, :951 still shows the two-argument signature, and `js/editor.js:1637` describes `runPartnerCopyAction` (:1654) but sits above `validatePartnerCopy`; comment-only, zero output risk.

### A2. Fix stale file references and delimiter literals in js/ comments
- **Summary:** Three comments in `js/templates.js`, `js/preview.js` and `js/dev/harness.js` are stale or break the repo's own "no literal HTML comment delimiters" rule, and a grep for the delimiters across `js/` should return nothing.
- **Source-Sprint:** SPRINT-019
- **Rationale:** CODE-PATTERNS.md "Gotcha: no literal comment delimiters" (Recurring Patterns) says the rule covers `index.html` and any `js/` file including the harness. Two files break it today, and one comment names the wrong file.
- **Blast radius:** `js/templates.js`, `js/preview.js`, `js/dev/harness.js`; trivial. No output change (the harness regex is rewritten to an equivalent).
- **Source:** FIND-SPRINT-019-24, FIND-SPRINT-019-26, FIND-SPRINT-019-50. Verified now: `js/templates.js:24` says DEFAULT_FONT and LETTERHEAD_SERIF are "declared in index.html"; `js/preview.js:669-670` contains the literal opener and closer inside a comment; `js/dev/harness.js:1641` is `t.replace(/<!--[\s\S]*?-->/g, '')`.
- **Proposed change:**
  ```diff
  # js/templates.js:24
  - // DEFAULT_FONT and LETTERHEAD_SERIF (declared in index.html, not in this module, so they are not named here).
  + // DEFAULT_FONT and LETTERHEAD_SERIF (declared in js/compile.js and js/layouts/letterhead.js, not in this module, so they are not named here).
  # js/preview.js:669-670
  - // Color literals inside MSO conditional comments (<!--[if mso]> ... <![endif]-->) are also rewritten ...
  + // Color literals inside MSO conditional comments ([if mso] ... [endif]) are also rewritten ...
  # js/dev/harness.js:1641
  - const stripHtmlComments = (t) => t.replace(/<!--[\s\S]*?-->/g, '');
  + const stripHtmlComments = (t) => t.replace(/<!-{2}[\s\S]*?-{2}>/g, '');
  ```

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** high
- **Reasoning:** `js/templates.js:24` says index.html though `DEFAULT_FONT` is at `js/compile.js:4` and `LETTERHEAD_SERIF` at `js/layouts/letterhead.js:14`, and a grep for the delimiters across `js/` hits only `js/preview.js:669-670` and `js/dev/harness.js:1641`, which breaks the CODE-PATTERNS.md:207 rule; the `-{2}` regex is equivalent.

### A3. Remove two unused harness imports and one dead function
- **Summary:** `js/dev/harness.js` imports two names it never uses and `js/partner.js` still exports a function nothing calls, so both can be deleted.
- **Source-Sprint:** SPRINT-019
- **Rationale:** Dead code kept alive only by a doc comment (TASK-070's dead-code scan counted the comment) and two imports that TASK-074's report claimed were dropped. The verifier already confirmed zero code references for each.
- **Blast radius:** `js/dev/harness.js` line 2, `js/partner.js` (function near line 771 plus its one-line comment); trivial. Run `node scripts/golden/golden.mjs check` and `harness` after.
- **Source:** FIND-SPRINT-019-16, FIND-SPRINT-019-35 (import half), FIND-SPRINT-019-40. Verified now: `export function findNearestHeading` still at `js/partner.js:771`.
- **Proposed change:**
  ```diff
  # js/dev/harness.js:2  (editor.js import list)
  - remove `buildNewsletterBlockCard` and `copyTextToClipboard` from the import list
  # js/partner.js ~771
  - delete `findNearestHeading(html, offset)` and its one-line doc comment (rewritePartnerLinks already calls pnCollectHeadings + pnNearestHeadingIn directly)
  ```
  Confirm with a comment-stripped grep that `findNearestHeading`, `buildNewsletterBlockCard` and `copyTextToClipboard` have no remaining code reference in `js/dev/harness.js`, `scripts/` or the docs before deleting.

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** high
- **Reasoning:** `buildNewsletterBlockCard` and `copyTextToClipboard` are in the `js/dev/harness.js:2` import list but never called in that file (the only other hits are a description string and `hooks.copyTextToClipboard`), and `findNearestHeading` (`js/partner.js:771`) has no caller in `js/`, `scripts/` or the docs.

### A4. Correct stale prose in CODE-PATTERNS.md
- **Summary:** Four CODE-PATTERNS.md bullets contain small inaccuracies introduced by SPRINT-016/019 edits, none of which the anchor-drift guard can catch.
- **Source-Sprint:** SPRINT-016, SPRINT-019
- **Rationale:** CLAUDE.md "Behavior changes ship with their docs" plus CODE-PATTERNS "Documentation Conventions" (the guard checks anchors only).
- **Blast radius:** `CODE-PATTERNS.md` only; trivial. Keep grep anchors (`function ...`) intact.
- **Source:** FIND-SPRINT-019-12, 019-8 (both halves), 019-17, 016-22, 016-33. Verified now in the file: line 47 reads "...Outlook `[if` comments) `pnElementInnerRange`" (missing comma); line 84 says "inside the same `ctaToggle.isOn()` branch"; line 33 says "no trailing newline" for `buildLetterheadSignature`; lines 129-130 state the reseed contract twice and say "this is the single place it runs"; line 158 lists sizes 598x336, 268x179 and 600x338 only (promo band 600x200 missing); line 139 ends "`nlResolveBlock` is the shared defaults-merge-plus-empty helper" next to the parser sentence.
- **Proposed change:**
  ```diff
  # line 47
  - ... Outlook `[if` comments) `pnElementInnerRange` ...
  + ... Outlook `[if` comments), `pnElementInnerRange` ...
  # line 84
  - inside the same `ctaToggle.isOn()` branch.
  + only when `cta.on` is true (buildCtaBlock returns '' otherwise).
  # line 33
  - ... returns every line fully indented with no trailing newline (interpolate at column 0, then add the newline yourself).
  + ... returns every line fully indented. It has no trailing newline when `signatureLines` is non-empty; with none it ends in a newline. Interpolate at column 0 and add the newline yourself.
  # lines 129-130 (createRichEditor)
  - Delete the sentence "later programmatic reseeds call it with the default `'api'` so `text-change` re-renders" from the Use-it-for bullet (the Canonical-example bullet already says it) and change "this is the single place it runs" to "this is the single production call site".
  # line 158 (nlImage)
  - Sizes in use: 598x336 (article image top), 268x179 (image left / right), 600x338 (intro letter hero).
  + Sizes in use: 598x336 (article image top), 268x179 (image left / right), 600x338 (intro letter hero), 600x200 (promo band).
  # line 139 (parseNewsletterDraft Normalize rule)
  - `nlResolveBlock` is the shared defaults-merge-plus-empty helper.
  + (delete) -- the parser builds props from `def.defaults()` itself; `nlResolveBlock` is used by `buildNewsletterBlock` only (newsletterWarnings' three merges are not yet migrated).
  ```
  If B7 later changes the promo-band image width to 598, the line-158 edit should be redone as part of that task; applying it now is still correct for the current tree.

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** medium
- **Reasoning:** All six cited CODE-PATTERNS.md lines read as quoted, but the line-139 replacement text is false: `newsletterWarnings` already calls `nlResolveBlock` three times (`js/layouts/newsletter.js:527/532/537`, and CHANGELOG.md:81 says so), so reword that hunk to "used by `buildNewsletterBlock` and `newsletterWarnings`; the parser merges `def.defaults()` itself" rather than applying it as written.

### A5. Correct stale prose in ARCHITECTURE.md and CHANGELOG.md
- **Summary:** One ARCHITECTURE.md Data Model bullet, one pipeline sentence and the Build & Run section are out of date, and one CHANGELOG count is wrong.
- **Source-Sprint:** SPRINT-016, SPRINT-019
- **Rationale:** Same convention as A4. Edits are prose only.
- **Blast radius:** `ARCHITECTURE.md`, `CHANGELOG.md`; trivial.
- **Source:** FIND-SPRINT-016-11, FIND-SPRINT-019-7, FIND-SPRINT-019-9, FIND-SPRINT-019-44, FIND-SPRINT-014-4. Verified now: `ARCHITECTURE.md:61` still reads "Three Quill editor instances: `bodyAboveQuill` / `bodyBelowQuill` ... and `ctaMicrocopyQuill`"; `CHANGELOG.md:82` still says "replace 17 copies of the trim expression" (the verifier counted 18).
- **Proposed change:**
  ```diff
  # ARCHITECTURE.md:61 (Data Model, Quill bullet)
  + append: "; plus per-block newsletter editors held in `nlEditors`, created when a card mounts and dropped on every re-render (`teardownNewsletterEditors`)."
  # ARCHITECTURE.md MJML build pipeline bullet (~line 28)
  - the standard layout and the letterhead builders share the CTA button block
  + the standard layout, buildLetterheadMjml and buildLetterheadSMMjml share the CTA button block (turn-down renders no CTA)
  # ARCHITECTURE.md Build & Run (~lines 69-78)
  + add: "The app is native ES modules, so it must be served over http://; opening index.html from disk does not work."
  # ARCHITECTURE.md Entry Points, js/templates.js importer list
  + append "(and the dev harness)" or say "production importers"
  # ARCHITECTURE.md Partner newsletter bullet (add one sentence if absent)
  + "The partner preview reuses the test-data and dark-mode chain, so Handlebars compiles partner HTML in the app origin before the sandboxed iframe sees it. Keep Handlebars at 4.7.7 or later and keep registered helpers free of side effects."
  # CHANGELOG.md:82
  - replace 17 copies of the trim expression
  + replace 18 copies of the trim expression
  ```
  The last ARCHITECTURE sentence comes from FIND-SPRINT-014-4 (the preview path now lives in `js/editor.js` / `js/preview.js`); check it is not already present before adding. The remaining items in FIND-SPRINT-016-43 and FIND-SPRINT-014-28 (restructuring the two oversized bullets) are the larger B15.

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** medium
- **Reasoning:** ARCHITECTURE.md:61 still lists only three Quill instances (`nlEditors` and `teardownNewsletterEditors` are at `js/editor.js:1120-1123`), and no Handlebars-version sentence exists yet; however, the pipeline-bullet rewrite must also name the newsletter, because `nlButton` calls `buildCtaBlock` at `js/layouts/newsletter.js:99`.

### A6. Name the link-blue default once
- **Summary:** `#0000ee` is a bare literal in three places in `js/helpers.js`, two of them identical, and should be one named constant.
- **Source-Sprint:** SPRINT-011
- **Rationale:** Link-blue is the only output color default with no name (`DEFAULT_CTA_MICROCOPY_COLOR` already exists). Output stays byte-identical, so the golden check and the Section 14 parity fixtures stay green. The Mac-snapshot step in the original finding no longer applies (the Mac bundle is a folder copy handled elsewhere).
- **Blast radius:** `js/helpers.js` only (lines 116, 308, 309); low. Run `golden.mjs check`.
- **Source:** FIND-SPRINT-011-1. Verified now: `js/helpers.js:116` (`autoLinkPhones`), `:308`, `:309` (`urlLinkColor`, `phoneLinkColor` both `linkColor || '#0000ee'`).
- **Proposed change:**
  ```diff
  + export const DEFAULT_LINK_COLOR = '#0000ee';   // next to the other exported defaults in js/helpers.js (or beside DEFAULT_CTA_MICROCOPY_COLOR in js/compile.js if helpers must not own it)
  - a.setAttribute('style', 'color:#0000ee;text-decoration:underline;');
  + a.setAttribute('style', `color:${DEFAULT_LINK_COLOR};text-decoration:underline;`);
  - const urlLinkColor = linkColor || '#0000ee';
  - const phoneLinkColor = linkColor || '#0000ee';
  + const anchorColor = linkColor || DEFAULT_LINK_COLOR;
  ```
  Replace the two uses of `urlLinkColor` / `phoneLinkColor` with `anchorColor`. Leave the harness byte-parity fixtures' literal `#0000ee` expectations alone (they are the independent pin).

### Skeptic Verdict
- **Verdict:** DONT_IMPLEMENT
- **Confidence:** medium
- **Reasoning:** This is cosmetic: the two identical literals are on adjacent lines (`js/helpers.js:308-309`), so they can't drift apart; the placement hint is wrong (helpers.js exports no `DEFAULT_*` constants, and `DEFAULT_CTA_MICROCOPY_COLOR` is in `js/templates.js:15`, which helpers.js can't import under the layering rule); and `js/helpers.js` is owned by the ready TASK-076/077 plans.
- **Counterfactual:** A second, brand-specific link-color default would make a named constant worth adding.

## B. Backlog tasks (refine into execution-ready plans)

### B1. Partner pipeline: make the header and footer anchors and the disclaimer carry safe
- **Summary:** The partner header can land inside an Outlook VML comment with no error, and the footer swap can drop or over-carry the disclaimer, because header and footer anchors use different comment rules.
- **Source-Sprint:** SPRINT-014
- **Source:** FIND-SPRINT-014-25 (medium), FIND-SPRINT-014-10 (medium), FIND-SPRINT-014-11 (medium), FIND-SPRINT-014-14, FIND-SPRINT-014-26 (parts contract). All re-verified as still open: `js/partner.js:192-194` still finds the header anchor with a plain `/<center\b/gi`, while the footer scan at `:648` is comment-aware.
- **Problem:** (1) `injectPartnerHeader` (`js/partner.js:187`) takes the first `<center` after `<body` without skipping comments. Reproduced in the SPRINT-014 verifier's node vm: with the outer layout `<center>` changed to `<div>`, `kp-partner-header` lands inside the first `[if mso]` VML button comment with `error: ''`. The `header-anchor-missing` guard never fires. `<body` matching in `unwrapPartnerHtml`, `extractMjmlBodyFragment` and `buildPartnerNewsletter` has the same split. (2) When the disclaimer is bare text in the footer `td` (no own `<p>`/`<div>`), `swapPartnerFooter` carries the whole cell, including the SJ copyright and address. (3) The disclaimer matcher (`SWEET_JAMES_PARTNER.disclaimerMatcher`) fails on `Attorney&nbsp;Advertising` / `Attorney<br>advertising` when a short "ATTORNEY ADVERTISING" heading also exists, so only the heading is carried and no error is raised. Multi-paragraph disclaimers carry only the first paragraph. (4) A removal that would cut an Outlook comment returns `footer-missing` ("re-export the newsletter"), which is false guidance. (5) `buildPartnerNewsletter` falls back to the real footer when footer keys are absent from `parts`, but not the header keys, so a caller passing only footer parts splices the string "undefined".
- **Proposed direction:** Extract one helper, for example `pnFindLayoutAnchors(s, comments)` returning `{ bodyOpenEnd, firstCenter, lastCenterClose, bodyClose }`, used by both `injectPartnerHeader` and `swapPartnerFooter`, taking the first `<center` outside comments and returning `header-anchor-missing` when there is none. Make the disclaimer matcher whitespace-tolerant (`/attorney(?:\s|&nbsp;|&#160;|<br\s*\/?>)+advertising/i`), dedupe hits on `(element, holder)`, carry only the minimal inline run when the enclosing element is a `td` that holds other blocks, and add a non-blocking `result.notices` entry when the carried disclaimer's visible text is under about 80 characters. Add a `footer-unsafe` code to `PARTNER_ERROR_MESSAGES` for the comment-overlap case. Merge `parts` over `defaultPartnerParts()` so header and footer keys behave alike. Add harness rows for each repro (the repro inputs are in the findings) and correct the ARCHITECTURE partner sentences ("first `<center` outside comments", disclaimer "exactly once when the source has it once"). Golden `partner--sj-fixture` must stay byte-identical.
- **Scope:** medium

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** medium
- **Reasoning:** `js/partner.js:27`'s `disclaimerMatcher` is a bare `/attorney advertising/i`, so the `&nbsp;` form that Mailchimp's editor often emits carries only the heading of a legally required disclaimer and raises no error, and :192-194 still find the header anchor with a comment-blind `/<center\b/gi` while the footer scan at :648 is comment-aware.
- **Counterfactual:** If real Sweet James exports always put the disclaimer in a single plain-space `<p>`, the matcher half goes away and what remains is speculative hardening (the parts-merge and `notices` sub-items are already the least grounded).

### B2. Partner href scanning: Mailchimp hosts, unquoted hrefs, whitespace, entities and tag context
- **Summary:** The Mailchimp artifact detector and the href scanner miss real-world shapes (older hosts, unquoted attributes, padded hrefs, numeric entities, text that looks like an href), so some Mailchimp links ship silently or links get corrupted.
- **Source-Sprint:** SPRINT-014, SPRINT-019
- **Source:** FIND-SPRINT-014-9, 014-12, 014-13, 014-15 (medium), 014-16, 014-20, 014-24 (items 1, 3, 4, 5), FIND-SPRINT-019-13 (a). Verified now: `MAILCHIMP_ARTIFACT_HOSTS` at `js/partner.js:368` still lists only `campaign-archive.com`, `forward-to-friend.com`, `list-manage.com`; `isMailchimpArtifactHref` (`:370`) still inlines `host === h || host.endsWith('.' + h)` instead of calling `pnHostMatches`; `lintPartnerSource` (`:885`) still has its own regex `hostOf` (`:902`).
- **Problem:** `campaign-archive1.com`, `campaign-archive2.com`, `mailchi.mp` and `eepurl.com` are kept without any guard firing; an unquoted `href=https://a.list-manage.com/p` is neither removed nor caught by the leftover guard. `rewritePartnerUtm(' https://sweetjames.com/a ', 'lbl')` appends the query after the trailing space (the link then 404s). An `&#38;` / `&#x26;` separator is split as a fragment, silently dropping query params. `findPartnerHrefs` treats the last `<` before an `href=` as the owner even when that tag already closed, so visible text like `use href="https://x.list-manage.com"` is reported (and `removeMailchimpArtifacts` would delete the paragraph). `pnIsSelfClosing` honours `<div/>`. `pnStripFooterCss` deletes an unrelated rule when a CSS comment mentions `mceFooterSection` (example: `/* mceFooterSection */ .keep{color:red}`). `hostOf` stops at `@`, so `https://cdn@dev.example.com/a.png` misses the dev-image lint.
- **Proposed direction:** One pass in `js/partner.js`: add the four hosts; make the leftover guard also substring-scan the output (outside comments) for artifact hosts so unquoted or malformed hrefs block; trim and re-attach whitespace in `rewritePartnerUtm`; treat `&#\d+;` / `&#x..;` as separators when finding the fragment (or skip with an "unusual encoding" status); skip `href=` matches whose owning tag has already closed; honour `/>` only for void and namespaced tags; blank CSS comments before `pnStripFooterCss`'s `ruleRe`; call `pnHostMatches` from `isMailchimpArtifactHref`; fold `lintPartnerSource`'s `hostOf` into `pnHrefHost` (userinfo and protocol-relative); add a `(?<!\d)` guard to the `partnerIssueDate` MMDDYY regex; hoist one `pnQueryPairs(href)` used by `pnQueryParam` and `rewritePartnerUtm`. Add a harness row per repro. No fixture output changes, so golden stays clean. Update the CODE-PATTERNS `rewritePartnerUtm` and `findElementRange` entries only where behavior is described.
- **Scope:** medium

### Skeptic Verdict
- **Verdict:** DONT_IMPLEMENT
- **Confidence:** medium
- **Reasoning:** Of the roughly 12 sub-fixes, only the missing Mailchimp hosts (`js/partner.js:368` lists three) is a shape Mailchimp actually emits; unquoted hrefs, `&#38;` separators, `<div/>`, a CSS comment naming `mceFooterSection` and userinfo image hosts don't appear in machine-generated exports, and the one fixture has none of them.
- **Counterfactual:** Scoped to adding `campaign-archive1/2.com`, `mailchi.mp` and `eepurl.com` and calling `pnHostMatches` from `isMailchimpArtifactHref` (:370), it would clear the bar.

### B3. Partner link report and lint: attribution quality and warning wording
- **Summary:** The UTM heading heuristic misattributes real fixture links, the report has no label column, and the lint warnings use wrong or misleading wording, including one that hides a dev-hosted image shipping to subscribers.
- **Source-Sprint:** SPRINT-014
- **Source:** FIND-SPRINT-014-17, 014-21 (medium), 014-22, 014-23, FIND-SPRINT-014-7. Re-grep before planning (these live in `js/partner.js` `pnNearestHeadingIn`, `buildLinkReportHtml`, `slugifyPartnerLabel`, `lintPartnerSource`, and the `#warn` line at `js/editor.js:791`). The `#warn` singular case is still present: `js/editor.js:791` builds `'thing' + (count === 1 ? '' : 's') + ' in Sweet James's file look wrong'`.
- **Problem:** The utm_content rule is the nearest preceding heading, so in `fixtures/SJ-Newsletter-100126.html` the scholarship image link is tagged `utm_content=care_after_a_crash_a_california_clients_story` and the footer home-logo link `join_our_team`; accented letters slug to underscores (`tráfico` becomes `tr_fico`). The `dev-image` lint is a non-blocking count: the Sweet James logo in block `b17` is hosted on `sawa-dev-2-storage-bucket.storage.googleapis.com`, survives into the KP output twice, and the `#warn` line reads like cosmetic warnings ("4 things ... look wrong"). `look wrong` is ungrammatical for 1. The fallback basis renders "(based on current month (no date in a file name))". The "Not in the KP version" suffix is chosen by warning code, not by what removed the URL. The double-slash message says "on Sweet James's site" for third-party hosts. `monthRe` misses `newsletterSep26` and flags `march_madness`; protocol-relative image hosts are not checked; `inOutput` prefix-matches. The 320px header label split (014-7) is accepted by default.
- **Proposed direction:** Decide the product questions first (they are in the findings): (a) name dev-hosted images that survive into the output directly in `#warn` ("an image in the KP version is hosted on a development server"), (b) prefer a heading inside the same Mailchimp block (`mceSection`/`mceLayout`) and add a Label column to the report, (c) NFD-normalise slugs. Then apply the wording fixes (look/looks by count, fallback basis wording, choose the footer-removal suffix only when the URL appears in `result.links` with status `removed: Mailchimp`, host-aware double-slash text), pin them with harness rows, and recapture the `partner--sj-fixture` golden (the link report and `warn.txt` change on purpose). Leave 014-7 (320px) unless 320px is declared a target.
- **Scope:** medium

### Skeptic Verdict
- **Verdict:** DONT_IMPLEMENT
- **Confidence:** low
- **Reasoning:** The dev-hosted logo is already flagged (it is one of the lint items counted in the `js/editor.js:791` `#warn` line and listed in the link report), and B16 carries the real fix (Sweet James re-hosting `b17`); what remains is wording polish and UTM-heuristic tuning that needs three product decisions and a deliberate `partner--sj-fixture` golden recapture.
- **Counterfactual:** Evidence that utm_content reports are used to judge partner content would justify the attribution half.

### B4. Newsletter: sandbox the preview and validate image URLs, draft size and preheader
- **Summary:** Untrusted draft-file content now reaches an unsandboxed same-origin preview and unvalidated image `src` values, with no cap on section count.
- **Source-Sprint:** SPRINT-016
- **Source:** FIND-SPRINT-016-41 (medium), FIND-SPRINT-016-24 (raised to higher priority by the TASK-059 verifier), FIND-SPRINT-016-36, FIND-SPRINT-016-34, FIND-SPRINT-016-37, FIND-SPRINT-016-4. Verified now: `js/editor.js:811-812` still sets the sandbox attribute only when `state.partnerMode`; `nlImage` at `js/layouts/newsletter.js:80-86` passes any non-placeholder URL to `referralImage` with no scheme check; `NEWSLETTER_DRAFT_MAX_BYTES` (`:578`) is the only size bound.
- **Problem:** A hostile draft file (`introLetter.heroUrl: "javascript:alert(13)"`) puts `<img src="javascript:alert(13)">` into View HTML and the preview srcdoc (no alert fired; not exploitable today, but inconsistent with `nlHref`). The Load-draft path is a second untrusted-file input (after Partner mode), but the sandbox decision keys only on `partnerMode`, so one missed `escapeHtml` in any current or future `buildNl*` builder would run script with app-origin access (`localStorage`, clipboard flow, parent DOM). Nothing in the app reads `iframe.contentDocument`. A draft can hold roughly 50k blocks (500 blocks already takes about 564 ms to render) and a 400-character preheader that the `maxlength="150"` input could never accept. `nlHref` rejects only a leading `{{`, so a mid-URL Handlebars token reaches Moosend HTML; harness row 6's description overstates this.
- **Proposed direction:** (1) Add `syncPreviewSandbox()` in `js/editor.js`, called from `setPartnerMode` and the template-layout change handler before `render()`, applying `PARTNER_SANDBOX_FLAGS` whenever the preview is fed by file-loaded content (any newsletter layout, or always after confirming no Template-mode harness row needs same-origin); update the harness row "Partner: preview iframe sandbox matches the current mode" and ARCHITECTURE.md's sandbox sentence. (2) In `nlImage`, accept only `https:` (optionally `http:`) and treat anything else as a placeholder plus a `#warn` line. (3) Add `NEWSLETTER_DRAFT_MAX_BLOCKS` (for example 200) and a `too-many-sections` code with a humanized sentence and a harness row. (4) Reject a preheader over 150 in `parseNewsletterDraft` (`field-invalid`). (5) Add a non-blocking `newsletterWarnings()` line for `{{` in any marketer-typed newsletter field and narrow harness row 6's description. (6) Extend draft harness row 8 with the raw `__proto__` / `constructor` JSON case (full text is in 016-37). Golden `newsletter` cases should not change unless the sandbox attribute is captured in `preview.html` (it is, check).
- **Scope:** medium

### Skeptic Verdict
- **Verdict:** DONT_IMPLEMENT
- **Confidence:** medium
- **Reasoning:** This is speculative: the draft is the marketer's own Save-draft file, the `javascript:` hero URL was confirmed inert (no alert) and goes through the escaping `referralImage`, and the 50k-block and 400-character-preheader cases need a hand-edited file, so no current path causes harm.
- **Counterfactual:** If drafts start being shared with or received from outside the team, or a missing `escapeHtml` is found in a `buildNl*` builder, the sandbox half (`js/editor.js:811-812`) becomes worth doing.

### B5. Newsletter form: keyboard access, focus and draft-message wording
- **Summary:** Load draft cannot be reached by keyboard, Remove/Duplicate drop focus, and several draft error sentences leak camelCase field names and the string "undefined".
- **Source-Sprint:** SPRINT-016
- **Source:** FIND-SPRINT-016-31 (medium), 016-9, 016-32, 016-35, 016-17, 016-6, 016-12, 016-5. Verified now: `index.html:128` is still `<label class="btn-secondary nl-draft-load" for="nlDraftFile">Load draft</label><input type="file" id="nlDraftFile" ... hidden />`.
- **Problem:** The Load control is a `<label>` for a hidden file input, so Tab skips it and screen readers announce a label, not a button (CDP-verified). Remove and Duplicate rebuild the cards and leave `document.activeElement` on BODY. Changing any block `select` rebuilds every card and remounts every Quill editor (undo history lost; the promo band's `imageMode` adds another select). A non-object block entry yields `Newsletter draft: section 1 is a "undefined" section`; `humanizeDraftError` prints keys such as `issueLabel`, `spanishUrl`, `bodyHtml`, `linkStyle` and ends with "Nothing was loaded." instead of an action, against the CLAUDE.md humanization rule. Minor: block-card header is cramped at default sidebar width, `#preheaderDestHint` text exists in markup and in `DESTINATION_UI`, and `render()` reads newsletter DOM twice.
- **Proposed direction:** Replace the label with a real `<button type="button" class="btn-secondary">` whose click calls `els.nlDraftFile.click()` and add a harness row asserting it is focusable. After Remove focus the same action button on the card now at that index (or `#nlAddType` when empty); after Duplicate focus the new card's first field. Re-render only the changed card when its def has a `showWhen`, otherwise nothing, keeping the refocus-by-id. In `parseNewsletterDraft`, return `block-props-invalid` with an empty key for non-object entries, put the field's display label in `detail`, and have `humanizeDraftError` end with an action ("Re-save the draft or pick a different file."); extend harness row 9 to assert no message matches `/[a-z][A-Z]/` or `undefined`. Leave the subject hint empty in markup and let `syncDestinationUi()` fill it. Put the actions on their own row in the card header. Read the newsletter content once in `render()`.
- **Scope:** medium

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** medium
- **Reasoning:** `index.html:128` still renders Load draft as a `<label>` for a hidden file input (Tab skips it), every block `select` change at `js/editor.js:1199-1201` rebuilds all cards and drops their Quill undo history, and `humanizeDraftError` (`js/layouts/newsletter.js:650-653`) still prints raw keys such as `bodyHtml`; the fixes are small.
- **Counterfactual:** If the newsletter layout isn't in active marketer use yet, this drops to DONT_IMPLEMENT.

### B6. Newsletter emptiness rules: define content once for link and image groups
- **Summary:** A button label without a URL, or an image-only promo band, is classified wrongly as content or as empty across five block types.
- **Source-Sprint:** SPRINT-016
- **Source:** FIND-SPRINT-016-16, 016-23 (and its TASK-058 note), 016-40 (medium). Verified now: `nlResolveBlock`, `nlStr` and `nlLink` exist (TASK-068), so the rendering rule is single-sourced, but `textFields` still lists `buttonLabel` / `linkLabel` for article, promoBand, ctaBand and trustBand.
- **Problem:** An article whose only filled field is Link label renders a bordered card holding only the image placeholder or nothing (and is counted in the "N blocks have no image" line); a CTA band with only a label renders an empty 80px yellow section with no notice; an image-only promo band is dropped and reported as "empty" (harness row 9 even pins that). The button and image field definitions (and their `hint` strings, repeated 3 to 4 times) are copy-pasted between block types.
- **Proposed direction:** Add two field-fragment factories next to `NEWSLETTER_BLOCK_TYPES` in `js/layouts/newsletter.js` (`nlButtonFields(...)`, `nlImageFields({ urlKey, altKey, sizeLabel, showWhen })`) and replace `textFields` with a declarative `content` list that can name groups (a button counts only when both keys are set via `nlLink`; an image counts only when its URL is https and `imageMode === 'image'`). Decide explicitly, and document in the CODE-PATTERNS "Emptiness rule" bullet, whether an image-only promo band is valid; update harness 20g "empty-block omission" and 20h row 9. Output changes for these edge cases are intentional (recapture the `newsletter` golden only if a case hits them).
- **Scope:** medium

### Skeptic Verdict
- **Verdict:** DONT_IMPLEMENT
- **Confidence:** medium
- **Reasoning:** Edge cases from one sprint (a block whose only filled field is a link label, an image-only promo band) can be fixed by adjusting the `textFields` entries at `js/layouts/newsletter.js:385-423` and `nlBlockIsEmpty` (:436), yet the proposal adds two field-fragment factories and a declarative content-group scheme to a one-brand registry.
- **Counterfactual:** A marketer actually losing an image-only promo band would justify a targeted emptiness fix, not the factories.

### B7. Newsletter builders: one card chrome helper, one token set, and the 598px image width
- **Summary:** Each newsletter builder re-derives card chrome, text sizes and colors by hand, which already produced a 2px Outlook width bug on the promo band and intro letter.
- **Source-Sprint:** SPRINT-016
- **Source:** FIND-SPRINT-016-38 (medium), 016-39 (medium), 016-25 (medium), 016-18, 016-27, 016-29, 016-26, 016-28, 016-15. Re-grep before planning; `nlImage` at `js/layouts/newsletter.js:83` still hard-codes `#9A968E`, `#DAD7D0`, `#6b6b6b`.
- **Problem:** The promo band (600x200) and intro letter (600x338) put `width="600"` images inside a wrapper whose inner box is 598px (1px borders), so Outlook desktop (which ignores `max-width`) grows the cell 2px wider than the card; the article avoids it with 598x336. Card chrome is written five ways; headline `mj-text` exists in five shapes; nine color literals sit outside `tpl.newsletter.colors`; the social row's `n.social.length * 44` depends on two unrelated literals (and `newsletterWarnings` guards `social` where the builder does not); the three-stat strip totals 597px in MSO; the social table overflows at 320px; `.nl-add .btn-secondary` and `#linkReportModal .btn-secondary` duplicate the same two colors.
- **Proposed direction:** Add a pure `nlCard(c, innerMjml, { accentTop })` and `NL_CARD_INNER = 598`; size every full-bleed `nlImage` with it (promo 598x200, intro 598x338); add `nlHeadline` / `nlLine` helpers (`nlTextStack` uses them) and a single `NL_TYPE` size scale; extend `lernerRoweNewsletter.newsletter.colors` with `onBand`, `onBandMuted`, `divider`, `nav`, `placeholderBorder`, `placeholderFill`, `iconFill` and correct the role comments; declare `ICON`/`GAP` in `buildNlSocialRow` and pick one contract for `social`; add a global `.btn-secondary` rule. Update harness width needles (20g row 8, 20h row 7), the CODE-PATTERNS `nlImage` sizes and a new `NEWSLETTER_BLOCK_TYPES` rule ("cards go through `nlCard`; full-bleed images are `NL_CARD_INNER` wide"), README, ARCHITECTURE and CHANGELOG. Add a harness row asserting no `#xxxxxx` literal appears inside `buildNl*` sources except via `c.`. The 320px social-row and 3-stat MSO issues can be accepted and noted. This is output-changing: recapture the newsletter goldens deliberately and ship it with the Outlook test send already listed in the review queue.
- **Scope:** large

### Skeptic Verdict
- **Verdict:** DONT_IMPLEMENT
- **Confidence:** medium
- **Reasoning:** The only concrete defect (600px images in a 598px card box) is two literals at `js/layouts/newsletter.js:191` and :234 and hasn't been confirmed in Outlook, while the large scope (`nlCard`, an `NL_TYPE` scale, seven new color keys, a source-scanning harness row, a golden recapture) refactors the builders for the single newsletter template in `js/templates.js`.
- **Counterfactual:** An Outlook test send showing the 2px overflow would justify the 598 change on its own; a second newsletter brand would justify the token set.

### B8. Golden and harness tooling hardening
- **Summary:** The headless runner mislabels failures, can leave `scripts/golden/snapshots/` gutted, and does not enforce its own lazy-harness rule.
- **Source-Sprint:** SPRINT-019
- **Source:** FIND-SPRINT-019-1, 019-2, 019-3, 019-5, 019-21, 019-23, 019-38 (medium), 019-39, 019-43, 019-34, 019-4 (rest). Re-grep `scripts/golden/golden.mjs`, `scripts/golden/runner.js`, `js/dev/harness.js`, `js/editor.js` (the `import('./dev/harness.js')` call) before planning.
- **Problem:** (a) `golden.mjs capture/check` empties `snapshots/` before running Edge; on an error path (CDN hiccup, timeout, missing sentinel) the restore hint is not printed and a gutted directory could be committed. (b) `runEdge` calls `killTree(child.pid)` after the child has closed (PID reuse risk on win32). (c) Failing labels print `FAIL: mismatched tagsFAIL` because the badge is nested inside `.harness-row-label`. (d) `check --root` with no value crashes with an uncaught TypeError and exit 1 instead of usage and exit 2. (e) The runner records `harnessPreloaded` but `golden.mjs harness` neither prints nor enforces it; a `<link rel="modulepreload">` to the harness passes green, and CODE-PATTERNS.md says the flag "must be `false`". (f) When the Section 16 crawl fails, its FAIL row has no ` -> ` so the runner waits 60 s and reports "did not settle" instead of the failing URL; an out-of-folder specifier is silently skipped. (g) `prodSrc` strips comments over the concatenation of all crawled files, so an unpaired opener in one module deletes content across files. (h) The two by-design SKIPPED rows render a red FAIL badge, leaving the runner's badge-SKIPPED branch dead and the Mac bundle showing two red rows. (i) A failed `import('./dev/harness.js')` (404 or an `editor.js` init error) shows nothing in the UI.
- **Proposed direction:** One task: capture into a temp dir and swap in only after every batch succeeds (or print the restore hint in `main()`'s catch); call `killTree` only on the timeout path; read the label from `.harness-row-label > span:first-child`; reject `v === undefined` for `--root` and `--edge` with `die(..., 2)`; print `harnessPreloaded` and exit 1 when true, and make the crawl treat `rel=modulepreload` as production; put ` -> <url> HTTP <status>` in the crawl-failure label and throw on out-of-folder specifiers; build `prodSrc` per file (`[...files.values()].map(stripHtmlComments).join('\n')`); add a SKIPPED variant to `renderPredicateFixtures` and simplify the runner's skip test; add a `.catch` that writes a plain-English row into `#testHarnessBody` and shows the panel. Update the CODE-PATTERNS "Golden snapshots and the headless harness" bullets for any behavior change (see C3).
- **Scope:** medium

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** medium
- **Reasoning:** `golden.mjs check` runs `capture()`, which empties `snapshots/` (`scripts/golden/golden.mjs:127/137`) and then `die()`s on a batch error through `process.exit` (:20-22), skipping both `finally` and the restore hint that only `checkAgainstGit` prints (:163); since every task runs this tool, a CDN or Edge hiccup can leave a gutted snapshots dir for an executor to commit.
- **Counterfactual:** If scoped tightly, (a), (c), (d) and (e) carry the value; the crawl and SKIPPED-badge items are polish.

### B9. Harness fixtures: de-duplicate, make rows mode-independent, remove literal pins
- **Summary:** Newsletter, partner and storage harness sections each re-declared the same scaffolding and overlap their assertions, and three partner-state rows give false FAILs mid-partner-session.
- **Source-Sprint:** SPRINT-012, SPRINT-013, SPRINT-014, SPRINT-015, SPRINT-016
- **Source:** FIND-SPRINT-016-42 (medium), 016-20, 016-21, 016-3, 016-7, FIND-SPRINT-014-2, 014-6, 014-27, 014-8 (item 3), FIND-SPRINT-013-6, 013-7, FIND-SPRINT-012-12, FIND-SPRINT-015-4. Now in `js/dev/harness.js`; re-grep for line numbers (for example `PC_DOC`, `UT_DOC`, `LT_DOC`, `nlcCount`, `compileNl`, `STORAGE_HARDENING_FIXTURES`).
- **Problem:** 82 newsletter rows across seven sections with five helper prefixes and two block factories, pinned to Lerner & Rowe (`#FFF200` 15x, `#000306` 5x, `844-977-1900` 4x); `PC_DOC`, `UT_DOC`, `LT_DOC` are byte-identical and 21e depends silently on 21c's `PC_PARTS`/`PC_FOOT`/`PC_DISC`; three template-path rows read live `lastHtml` and FAIL when Ctrl+Shift+T is opened in Partner mode (261/264 headless); the two "after the preheader" predicates pass vacuously when `indexOf` returns -1; the harness row 17 branch for Moosend only runs when a Newsletter template is selected; the escaping contract row iterates `textFields` so `imageAlt` and `heroAlt` are never probed; the storage fixtures hand-roll the same stub-and-restore three times and render under the wrong section header; `refBodyOnlyOk` is duplicated by the KP Section 20 row; the note-panel row hard-codes `#EEF2F7`, `#20CE9C`, `#0A1D40`.
- **Proposed direction:** Consolidate in one pass: a shared newsletter fixture block (`nlTpl`, `nlCount`, `nlCompile`, `nlBlock(type, props, id)`), the contract issue generated from `Object.keys(NEWSLETTER_BLOCK_TYPES)`, per-type rows already covered by the 20g contract rows deleted, and the contract rows run for every `isNewsletterLayout` template with LR literals kept in one labelled "LR Direction C visual spec" section; one partner fixture block (`PN_DOC`, `PN_PARTS`, `PN_FOOT`, `PN_DISC`, reusing `PN_COMMENT_OPEN/CLOSE`); make the three `lastHtml` rows mode-aware (build template output explicitly) or have the harness switch to Template mode and restore; assert `indexOf(...) !== -1` in the two preheader rows; add a state-mutating row that switches to `lernerRoweNewsletter` and asserts computed `display: none` for `#testDataSeg`; iterate `def.fields.filter(f => f.kind === 'text')` for escaping; add a `withThrowingStorage(method, fn)` helper and its own `harnessSection` header; hoist `refBodyOnlyOk`; build note-panel expectations from `phTpl.referral.colors`. Record the row-count change in CHANGELOG. Keep every doc anchor that CODE-PATTERNS/ARCHITECTURE cite (anchor rows must stay green).
- **Scope:** large

### Skeptic Verdict
- **Verdict:** DONT_IMPLEMENT
- **Confidence:** medium
- **Reasoning:** This is a large consolidation refactor of the 5,138-line `js/dev/harness.js` whose concrete defects (three `lastHtml` rows that FAIL only when Ctrl+Shift+T is opened in Partner mode, and two vacuous `indexOf` predicates) are a few lines each, and the headless `golden.mjs harness` run, which starts in Template mode, stays green.
- **Counterfactual:** If the partner-mode false FAILs have actually misled an executor or the user, split those and the vacuous predicates into a small task.

### B10. Referral layout: body-only warning trap, step count and builder comments
- **Summary:** The Keller Postman body-only warning tells the marketer to do something the form hides, and the four-step assumption is implicit across the form, validation and builder.
- **Source-Sprint:** SPRINT-012
- **Source:** FIND-SPRINT-012-9 (medium), 012-10, 012-11, 012-8, 012-6. Verified now: `js/editor.js:743` still emits "This template uses one Body field — the second Body field's copy is not included in this email. Move it into Body."; `js/editor.js:1542` still pushes `step ${i + 1}` in the copy gate; `js/layouts/referral.js:14` still accepts any non-empty `stepIcons`.
- **Problem:** On `kpSweetJamesReferral` the second Body editor is hidden at every toggle state, so the marketer cannot select, move or clear the copy the warning mentions; it stays up until they switch templates and back. `referralModuleAvailability` accepts any non-empty `stepIcons`, but the form seeds exactly four and Copy blocks on a "step 4" that never renders when a config has 3 icons. Referral builder comments still say "navy + gold" and "gold rule"; the placeholder warning always says "step icon image(s)" even without steps. `signatureLines` renders one `mj-text` per line and the bottom padding goes to `i === last`, so a blank last entry loses the 32px gap; the KP signature inherits line-height 1.55 where the plan asked for 1.4.
- **Proposed direction:** Prefer making `templateFormLayout` take a `bodyBelowHasCopy` argument (kept pure) so `#bodyBelowSeg` stays visible, tagged "not included", while it holds copy on a body-only layout; or at minimum reword to "switch to a template with two Body fields to move or clear it". Introduce `REFERRAL_STEP_COUNT = 4` used by availability and the copy gate (state "exactly four" in README). Replace "gold" with "accent" in the two comments and build the placeholder noun from `referralSectionsShown(...).steps`. Render signature lines in one `richTextToMjText` call (blank entries then cannot affect spacing) and, if the 1.4 line-height matters, add an optional `lineHeight` to `richTextToMjText` (shared-helper signature change: CHANGELOG entry and CODE-PATTERNS signature update required); otherwise drop the 1.4 requirement. Add a Section 19 harness row for the visible-while-nonempty segment. Re-grep each location first, they have only moved files.
- **Scope:** medium

### Skeptic Verdict
- **Verdict:** DONT_IMPLEMENT
- **Confidence:** medium
- **Reasoning:** The only live trap is one warning string (`js/editor.js:743`) that a reword fixes, while `REFERRAL_STEP_COUNT` guards against a 3-icon config that doesn't exist (`js/templates.js` has a single `stepIcons` array, at :160), and the signature line-height and comment items are cosmetic.
- **Counterfactual:** Marketers reporting the stuck body-only warning would justify the reword, or the `templateFormLayout` change, as a small standalone task.

### B11. Turn-down seeded copy leaks into other templates
- **Summary:** Selecting the turn-down template seeds the shared editors and preheader with turn-down wording, and switching to a promotional template keeps it, including an invisible preheader.
- **Source-Sprint:** SPRINT-018
- **Source:** FIND-SPRINT-018-3 (medium). The README documents the behavior ("Switching back to a promotional template does not clear the seeded copy"), so this is a product decision as much as a bug.
- **Problem:** A marketer who browsed into the turn-down template and back can ship a promotional email whose preheader reads "This applies only to this case. Any other case or consultation with us is not affected." The preheader is a hidden `mj-preview` div, so it is not visible in the preview body. The reverse direction is one-sided (`seedLetterheadDefaults` leaves "Take care," on LR v2).
- **Proposed direction:** When leaving the turn-down layout, clear any field (opening, scope, closing, preheader) that still exactly equals a turn-down seeded default (mirroring the Sign-off "still holds a known default" exception), or add a `render()` warning when a non-turn-down template's preheader equals any template's `turndown.preheader`. Add a harness row for the round trip and update the README sentence and the ARCHITECTURE "Template configs" bullet in the same task.
- **Scope:** small

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** medium
- **Reasoning:** `js/editor.js:1111-1112` seeds the turn-down preheader into the shared `#preheader` and nothing clears it on leaving, so a promotional send can show "This applies only to this case..." as its inbox preview line; the fix is small and mirrors the existing Sign-off known-default exception at :1108-1110.
- **Counterfactual:** If the user confirms that README.md:50's "does not clear" behavior is intended, only the `render()` warning half remains.

### B12. Launchers bind all interfaces and file:// shows a blank page
- **Summary:** Both launchers serve the whole checkout to the local network, contradicting the README, and opening `index.html` from disk now shows a blank page with no message.
- **Source-Sprint:** SPRINT-019
- **Source:** FIND-SPRINT-019-45 (medium), FIND-SPRINT-019-20 (medium). Pre-existing launcher behavior; the file:// breakage is from TASK-071's module split.
- **Problem:** `Email Builder.bat` and `EmailBuilder-Mac/Email Builder.command` run `python -m http.server %PORT%` with no `--bind`, and the npx fallback uses `tcp://0.0.0.0`; both print "Also accessible over LAN". Run from the repo root this exposes `.git/` and `.soloflow/`. README.md:22 says the server binds to `127.0.0.1`. Separately, under file:// Chromium blocks the module fetch, so the page shows the styled form with no brands and no preview; README now says to serve over http but the page itself says nothing.
- **Proposed direction:** Decide whether LAN access is wanted. If not, add `--bind 127.0.0.1` / `tcp://127.0.0.1` to both launchers and drop the LAN echo; if so, scope the README sentence to the manual commands. Add a tiny classic (non-module) inline script in `index.html` that shows a visible "serve over http:// (double-click Email Builder.bat)" banner when `location.protocol === 'file:'`; guard it against the Section 16 anchor/comment rules. The Mac bundle copy is refreshed by the existing snapshot step (do not mention it to the user, per saved memory).
- **Scope:** small

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** high
- **Reasoning:** `Email Builder.bat:29/43` run `python -m http.server %PORT%` with no `--bind` and `serve -l tcp://0.0.0.0` and print "Also accessible over LAN", which serves the repo root (`.git/` and `.soloflow/` included) to the network and contradicts README.md:22's `127.0.0.1` claim; the fix is one flag per command.
- **Counterfactual:** If the user wants LAN access, this becomes a README correction only.

### B13. Builder config robustness: letterhead footer contract and render() try boundary
- **Summary:** A missing `letterhead.footer` throws an uncaught TypeError inside `render()` with a stale preview and no `#warn`.
- **Source-Sprint:** SPRINT-017
- **Source:** FIND-SPRINT-017-4. Re-grep `buildLetterheadSMMjml` / `buildLetterheadBadgeRow` in `js/layouts/letterhead.js` and `buildMjml()` in `js/editor.js` before planning.
- **Problem:** `buildLetterheadBadgeRow` tolerates a missing footer (`l.footer || {}`) but `buildLetterheadSMMjml` reads `f.ruleColor`, `f.proofLine`, `f.linkUrl`, `f.legalHtml` directly, so a future `letterheadSM` entry without `footer` throws. `render()` calls `buildMjml()` outside its try, so any builder config throw becomes an uncaught exception.
- **Proposed direction:** Move `const mjml = buildMjml();` inside `render()`'s try so any builder config error becomes the existing "MJML compilation failed" notice for every layout, and pick one footer contract (drop the `|| {}` since README says footer is required, or guard both). Add a harness row with a footer-less config.
- **Scope:** small

### Skeptic Verdict
- **Verdict:** DONT_IMPLEMENT
- **Confidence:** medium
- **Reasoning:** This is speculative: all three `letterheadSM` configs (`js/templates.js:674/1061/1124`) define a `footer`, and a developer who adds one without it gets an immediate console TypeError on first select, so the harm is a one-time development-time error, not a marketer-facing failure.
- **Counterfactual:** Moving `const mjml = buildMjml()` (`js/editor.js:710`) inside the try is a one-line edit worth folding into whichever task next touches `render()`.

### B14. Module surface and layering cleanup after the ES-module split
- **Summary:** The split exported nearly every top-level binding, left mutable shared state exported, wired `hooks` in two places, and duplicated the mjml-browser pin across three modules.
- **Source-Sprint:** SPRINT-019
- **Source:** FIND-SPRINT-019-29, 019-36, 019-46 (medium), 019-49, 019-48 (optional code half). Counts from the sprint code review: `js/editor.js` 70 of 129 exports have no importer, `js/partner.js` 43 of 67, `js/layouts/newsletter.js` 24 of 42, `js/preview.js` 12 of 32. Verified now: `import mjml2html from 'https://esm.sh/mjml-browser@4.15.3'` is still at `js/editor.js:2`, `js/partner.js:1` and `js/dev/harness.js:3`.
- **Problem:** `partnerFragmentCache` (a plain object) and `LINK_SCHEME_ALLOWLIST` (the security allowlist behind `sanitizeLinkUrl`) are mutable exports, so any importer can poison the cache or widen the sanitizer. `export` no longer signals module API. A version bump that misses one of the three mjml-browser pins would load two MJML builds and compile Template and Partner mode with different versions. `js/state.js` imports `partner.js` and `preview.js` just to seed `hooks`, and `hooks.copyTextToClipboard` starts `null`. `js/preview.js` registers ten Handlebars helpers at import time, so nothing importing `state.js` or `preview.js` can run under `node --test`.
- **Proposed direction:** Add `export { default as mjml2html } from 'https://esm.sh/mjml-browser@4.15.3';` to `js/compile.js` and import it from the three sites; stop exporting `partnerFragmentCache` and `Object.freeze` the allowlist; make `js/state.js` import nothing (declare all three `hooks` keys `null` and assign them in `js/editor.js` right after its imports); optionally move the `Handlebars.registerHelper` calls in `js/preview.js` into an exported `registerHandlebarsShims()` called once from `js/editor.js` init; replace the export-everything policy with "export what another module (including `js/dev/harness.js`) imports" via an import-graph scan. Update the CODE-PATTERNS "Module layering" and "Shared mutable state" bullets and the ARCHITECTURE js/state.js and policy lines (line 14) in the same task; keep the `hooks` seam behavior (copy-gate harness rows must still fail when a hook is bypassed). Output-neutral; golden and harness must stay green.
- **Scope:** medium

### Skeptic Verdict
- **Verdict:** DONT_IMPLEMENT
- **Confidence:** medium
- **Reasoning:** Most of this is low-RoI churn in hot files (removing exports from about 150 bindings across `js/editor.js`, `partner.js`, `newsletter.js` and `preview.js`; freezing a first-party allowlist that no importer mutates; rewiring `state.js` hooks), and the one real drift risk, the `mjml-browser@4.15.3` pin repeated at `js/editor.js:2`, `js/partner.js:1` and `js/dev/harness.js:3`, is a three-line re-export.
- **Counterfactual:** Scoped to the single `mjml2html` re-export from `js/compile.js`, it would clear the bar.

### B15. Marketer-facing warnings point at the wrong file
- **Summary:** Five `#warn` strings still tell marketers to edit templates "in index.html" though brand configs live in `js/templates.js`.
- **Source-Sprint:** SPRINT-019
- **Source:** FIND-SPRINT-019-19, 019-25. Verified now: `js/editor.js:731`, `:734`, `:738` and `js/layouts/newsletter.js:524`, `:542` all end "in index.html."
- **Problem:** The executors correctly left these alone during zero-output-change moves (golden warning snapshots cover them), so they are still wrong.
- **Proposed direction:** Change to "in js/templates.js" in a task allowed to change output, recapture the affected golden `warn.txt` snapshots in the same commit, and add a CHANGELOG entry. Fold this into B7 or B14 if they are scheduled first to avoid two golden recaptures. Also include the restructure of the two oversized doc bullets (FIND-SPRINT-014-28: `ARCHITECTURE.md` partner bullet is a single ~5,200-character line; FIND-SPRINT-016-43: newsletter bullet ~3,000 characters repeating README visuals, and the "edited only through the pure list operations" claim at the Data Model line is inaccurate) as a doc-only second part, with sub-bullets per pipeline stage and the cleaned-up "adding a block type" checklist, plus the CHANGELOG sentence correction ("never rebuild an href with `URL`/`URLSearchParams`; `new URL` only reads the hostname"). Re-read both bullets in the current ARCHITECTURE.md first.
- **Scope:** small (strings) plus small (doc restructure)

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** medium
- **Reasoning:** Five marketer-facing `#warn` strings (`js/editor.js:731/734/738`, `js/layouts/newsletter.js:524/542`) still say "in index.html" though brand configs now live in `js/templates.js`, and ARCHITECTURE.md has three single-line bullets of 4,400-6,000 characters (lines 33, 39, 40); the fix is string edits plus a recapture of the affected `warn.txt` snapshots.
- **Counterfactual:** B7 and B14 are not recommended, so ship this standalone rather than waiting to fold it in.

### B16. Decisions needing the user: re-host third-party logos and badge images, small-screen gutter
- **Summary:** Three images that ship to subscribers are hosted off the sender's CDN or on a dev bucket, and the Sweet James gutter does not blend below 660px.
- **Source-Sprint:** SPRINT-012, SPRINT-014, SPRINT-015, SPRINT-017
- **Source:** FIND-SPRINT-012-7 (medium), FIND-SPRINT-017-2 (last clause), FIND-SPRINT-014-21 (item (b)), FIND-SPRINT-015-1. The first and third are already listed in the human review queue items for TASK-048; this item is the action half.
- **Problem:** `kpSweetJamesReferral.referral.partnerLogoUrl` (`https://sweetjames.com/sjcoms/sj-logo-aa-blue.png`) is the only image in the `templates` map not on the SendGrid CDN: 2126x655 PNG (~95 KB) shown in a 198x61 slot, Cloudflare-cached for a year, leaks open IP and user agent to a third party, breaks if the path moves. The three Sweeney Merrigan "Recognized by" badge URLs are hotlinked from `sweeneymerrigan.com`. The dev-bucket logo in the partner fixture is Sweet James's file (they need to re-host it). In the 375px preview the SJ content sits inset by about 17px of `#d0d0d0` (the fixture's `body, #bodyTable` background; the TASK-052 plan assumed `#ffffff`) while the KP header and footer are full-bleed white.
- **Proposed direction:** The user uploads resized copies (for example 396x122 for the KP partner logo, 2x slot) and the badges to the SendGrid image CDN; then a config-only task swaps the URLs in `js/templates.js` and removes the "hotlinked from sweetjames.com" notes from the config comment, README and CHANGELOG. Ask Sweet James to re-host block `b17`. Decide separately whether KP header/footer should get matching side padding or gray at phone widths, and if so queue a small follow-up that also corrects the "#ffffff body" assumption wherever it was copied into docs or the IDEA.
- **Scope:** small

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** medium
- **Reasoning:** `js/templates.js:340` still hotlinks a sweetjames.com PNG and the comment at :1101 says the Sweeney Merrigan badges are "Hotlinked from sweeneymerrigan.com for now", so every send leaks opens to third parties and breaks if their paths move; once the user uploads the images, the code half is a config-only URL swap.
- **Counterfactual:** If the user declines to re-host, close this instead of leaving a blocked task.

## C. CLAUDE.md / CODE-PATTERNS.md improvements (apply now)

_Pre-reviewed by claude-md-reviewer: 6 ready, 0 dropped. CLAUDE.md and CODE-PATTERNS.md use CRLF line endings; every old_string below occurs exactly once._

### C1. CODE-PATTERNS.md: the `hidden` attribute is defeated by any class that sets `display`
- **Status:** ready
- **source_item:** C1
- **Summary:** Four selectors in `css/styles.css` exist only to work around the same trap, and nothing in the docs tells the next author.
- **Source-Sprint:** SPRINT-016
- **Target file:** `CODE-PATTERNS.md` (## Recurring Patterns, after the Error surface routing block)
- **Evidence:** FIND-SPRINT-016-1. `css/styles.css` has `.seg-control[hidden]`, `.hint[hidden]`, `.nl-draft input[hidden]` and `.module-toggle[hidden]`, and no doc mentions the trap. The reviewer replaced the proposed `[hidden]` grep needle with one that resolves in production CSS.
- **Diff:**
  old_string:
  ```
  Any new error that requires marketer attention during preview must go through `#warn`.
  ```
  new_string:
  ```
  Any new error that requires marketer attention during preview must go through `#warn`.
  - **`hidden` needs a `[hidden]` rule.** A class rule that sets `display` beats the UA `[hidden] { display: none }`, so `el.hidden = true` does nothing on such an element. Add `.cls[hidden] { display: none; }` beside the class (grep `.module-toggle[hidden]`). Harness visibility rows must check `getComputedStyle(el).display`, never only `el.hidden`.
  ```

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** high
- **Reasoning:** `css/styles.css` has four separate `[hidden] { display: none }` workarounds (:231, :301, :328, :431) for the same UA-override trap, with comments re-explaining it each time, and no doc mentions it, so it is a recurring trap; old_string occurs once in CODE-PATTERNS.md.

### C2. CLAUDE.md: add the offline unit-test command to the Test line
- **Status:** ready
- **source_item:** C2
- **Summary:** Two `node:test` files cover the link-scheme sanitizer outside the browser, but CLAUDE.md's Test line does not name them, so an agent following it never runs them.
- **Source-Sprint:** SPRINT-019
- **Target file:** `CLAUDE.md`
- **Evidence:** FIND-SPRINT-019-47. The reviewer changed the command. The proposed `node --test scripts/golden/` fails on Node v24.19.0 (`MODULE_NOT_FOUND`: from Node 22, `--test` takes globs, not directories). `node --test scripts/golden/*.test.mjs` passes 12/12 in about 50 ms.
- **Diff:**
  old_string:
  ```
  - **Test:** `node scripts/golden/golden.mjs check` (compiled output + form DOM vs committed snapshots)
  ```
  new_string:
  ```
  - **Test:** `node --test scripts/golden/*.test.mjs` (offline unit tests; no Edge or network), `node scripts/golden/golden.mjs check` (compiled output + form DOM vs committed snapshots)
  ```

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** high
- **Reasoning:** `node --test scripts/golden/*.test.mjs` passes 12/12 in about 50 ms on Node v24.19.0 here, and no doc mentions `node:test`, so agents following the Test line never run the sanitizer unit tests that TASK-076 extends; old_string occurs once in CLAUDE.md.

### C3. CODE-PATTERNS.md: document the node:test files and the import rule for them
- **Status:** ready
- **source_item:** C3
- **Summary:** The "Test colocation" line still says no test runner is in use, and nothing records which modules a `node:test` file may import.
- **Source-Sprint:** SPRINT-019
- **Target file:** `CODE-PATTERNS.md` (File / Directory Conventions)
- **Evidence:** FIND-SPRINT-019-47 and 019-48. The reviewer cut this to one edit: the second hunk repeated C2's command. `helpers.test.mjs` imports `../../js/helpers.js`. `js/state.js` imports `./partner.js` and `./preview.js`.
- **Diff:**
  old_string:
  ```
  - **Test colocation:** _no test runner in use_
  ```
  new_string:
  ```
  - **Test colocation:** `node:test` files are `scripts/golden/*.test.mjs` (command on CLAUDE.md's Test line). They may import only modules that touch no browser global when evaluated: `js/helpers.js` qualifies; `js/preview.js` (registers Handlebars helpers on load), `js/state.js` and `js/partner.js` (`mjml-browser` URL import) do not. Browser behavior is covered by the golden snapshots and the Ctrl+Shift+T harness.
  ```

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** medium
- **Reasoning:** The "Test colocation: _no test runner in use_" line is now false (two `scripts/golden/*.test.mjs` files exist), and the import limit is real: `js/preview.js` calls `Handlebars.registerHelper` at top level (:33 onward) and `js/partner.js:1` imports an `https:` URL that Node can't load; old_string occurs once.
- **Counterfactual:** If B14 is later done and `state.js` stops importing `partner.js` and `preview.js`, that task must update the `state.js` clause.

### C4. CODE-PATTERNS.md: correct the Module layering bullet for js/preview.js
- **Status:** ready
- **source_item:** C4
- **Summary:** The Module layering bullet says `js/preview.js` imports only `./helpers.js`, but the file imports nothing and changes a global when it loads.
- **Source-Sprint:** SPRINT-019
- **Target file:** `CODE-PATTERNS.md` (Recurring Patterns, "Module layering")
- **Evidence:** FIND-SPRINT-019-48. `js/preview.js` has no imports and makes 10 top-level `Handlebars.registerHelper` calls. `index.html` loads `handlebars.min.js` as a classic script before the module script. The reviewer removed the ARCHITECTURE.md half: that file is outside Bucket C's targets.
- **Diff:**
  old_string:
  ```
  `js/preview.js` imports only `./helpers.js`;
  ```
  new_string:
  ```
  `js/preview.js` imports nothing local but registers the Handlebars helper shims on the global `Handlebars` when evaluated, so `index.html` loads the classic Handlebars script before `js/editor.js`;
  ```

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** high
- **Reasoning:** `js/preview.js` has no import statements and registers Handlebars helpers at top level (:33, :39, :45, ...), and `index.html:12` loads `handlebars.min.js` as a classic script before the module script at :443, so the existing "imports only `./helpers.js`" clause is wrong; old_string occurs once.

### C5. CODE-PATTERNS.md: harness rows that write to live editors must restore Quill history
- **Status:** ready
- **source_item:** C5
- **Summary:** Quill 2 records even `'silent'` writes in its undo history, so a harness row that writes to a live editor must restore that history through `snapshotEditorHistory`.
- **Source-Sprint:** SPRINT-018
- **Target file:** `CODE-PATTERNS.md` (### Harness section renderers, after the "library output is captured" Gotcha)
- **Evidence:** FIND-SPRINT-018-8. The harness already has `snapshotEditorHistory(qs)` in `js/dev/harness.js`, used at 5 sites, so the reviewer pointed the rule at it. The helper is named in prose, not as a grep needle, because the anchor guard fails harness-only needles by design.
- **Diff:**
  old_string:
  ```
  kept a `CLOSE_BLOCK` branch green on a message Handlebars 4.7.8 never throws).
  ```
  new_string:
  ```
  kept a `CLOSE_BLOCK` branch green on a message Handlebars 4.7.8 never throws).
  - **Gotcha — rows that write to a live Quill editor must restore its undo history.** Quill 2 records even `'silent'` writes, so otherwise the user's next Ctrl+Z replays fixture copy (FIND-SPRINT-018-8). Before writing, take `const restoreHistory = snapshotEditorHistory([...editors])` (defined in `js/dev/harness.js` just above `harnessSection`); in `finally`, restore the content first, then call `restoreHistory()`.
  ```

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** medium
- **Reasoning:** `snapshotEditorHistory(qs)` is defined at `js/dev/harness.js:288`, just above `harnessSection` (:296), and called at six sites, so the rule points at an established helper for a non-obvious Quill 2 behavior (silent writes enter undo history) that any new live-editor harness row can trip; old_string occurs once.
- **Counterfactual:** If new live-editor harness rows turn out to be rare, this is one incident codified as a rule.

### C6. CODE-PATTERNS.md: production comments must not contain a doc-anchor needle
- **Status:** ready
- **source_item:** C6
- **Summary:** A production comment that quotes a doc-anchor needle lets the anchor match itself and stay green forever.
- **Source-Sprint:** SPRINT-013
- **Target file:** `CODE-PATTERNS.md` (## Documentation Conventions)
- **Evidence:** FIND-SPRINT-013-4. Only a harness comment states this rule. The existing bullet says "a stale comment FAILs by design", but that holds only for HTML comments, because the guard strips nothing else. Hunk 1 corrects it so the new bullet does not contradict it.
- **Diff (hunk 1):**
  old_string:
  ```
  or a stale comment FAILs by design
  ```
  new_string:
  ```
  or a stale HTML comment FAILs by design
  ```
- **Diff (hunk 2):** insert a blank line, then the new bullet.
  old_string:
  ```
  so re-read the sentence around an anchor, not just the anchor.
  ```
  new_string:
  ```
  so re-read the sentence around an anchor, not just the anchor.

  - **Never write an anchor needle into production code.** Only HTML comments are stripped, so a JS or CSS comment quoting a needle verbatim (e.g. the text `function readStoredValue`) keeps the anchor resolving after the real definition is renamed or deleted (FIND-SPRINT-013-4). Refer to the function by bare name instead, as `js/helpers.js` does ("see the readStoredValue helper").
  ```

### Skeptic Verdict
- **Verdict:** IMPLEMENT
- **Confidence:** medium
- **Reasoning:** Hunk 1 fixes real drift: the guard at `js/dev/harness.js:1755-1760` strips only HTML comments, so CODE-PATTERNS.md:221's "a stale comment FAILs by design" is false for JS and CSS comments; hunk 2 moves a rule that today lives only in a harness comment (:1582), where planners don't read it, into the docs; each old_string occurs once.
- **Counterfactual:** If planners had never prescribed a needle in a comment beyond FIND-SPRINT-013-4, hunk 2 alone would be borderline.

## Suppressed — SoloFlow Defects

- Plan lists contradict the project docs convention (`CHANGELOG.md` / `ARCHITECTURE.md` omitted from `files_owned`, FIND-SPRINT-013-3) — this is planner behavior, not a project convention (CLAUDE.md already states the docs rule). Consider opening an issue or /sf:compound --tester against this sprint in a SoloFlow-tester setup to surface it as a maintainer recommendation.
- Planner prescribes self-contradicting whole-file removed-identifier greps and helper-call-plus-attribute combinations (FIND-SPRINT-012-1 planner half, FIND-SPRINT-012-6) — planner prompt defect. Consider opening an issue or /sf:compound --tester against this sprint in a SoloFlow-tester setup to surface it as a maintainer recommendation.
- Executor report claimed a CHANGELOG entry that the commit did not contain (FIND-SPRINT-016-19) and TASK-071's executor split a one-commit extraction in two, leaving a red intermediate commit (FIND-SPRINT-019-22) — executor behavior and pre-report checklist, not project lore. Consider opening an issue or /sf:compound --tester against this sprint in a SoloFlow-tester setup to surface it as a maintainer recommendation.
- Planner prescribed the needle literal in a production comment (FIND-SPRINT-013-4, planner half) — the project-side hazard is captured separately as C6; the "planners should stop prescribing it" half is SoloFlow-side.

## Dropped (informational, not triaged)

- Findings already resolved or fixed by a later sprint, so not carried: FIND-SPRINT-012-4 (the mirrors now live in `state`), FIND-SPRINT-013-1/2/4 (status), FIND-SPRINT-014-1/5/19, FIND-SPRINT-016-8/10/13/14/30/44/45, FIND-SPRINT-017-3, FIND-SPRINT-018-2/4..8/10/11, FIND-SPRINT-019-4/6/14/27/28/33/37/41/42, plus the README half of 019-20 and 019-9's sibling items fixed by TASK-075.
- Superseded by the golden CLI: FIND-SPRINT-018-1, 018-12 and 018-13 (headless harness recipe and row counting). `scripts/golden/golden.mjs harness` now prints `total / pass / fail / skip` after the async rows settle and selects the page target itself; CODE-PATTERNS documents it.
- Stale because no future work remains: FIND-SPRINT-012-2/3 (ARCHITECTURE Data Model bullets were rewritten by later tasks; re-read the localStorage bullet during A5 if desired), FIND-SPRINT-013-5 (cosmetic CHANGELOG subheading for a past entry; do not rewrite history), FIND-SPRINT-013-6/7 (now in B9), FIND-SPRINT-016-2, FIND-SPRINT-019-30/31/32 (scope deviations already applied), FIND-SPRINT-019-10 (output-neutral micro-optimisation of `newsletterWarnings`; fold into B6 if convenient), FIND-SPRINT-019-18 (`runCopyAction` repeated lookup; fold into B14 if convenient), FIND-SPRINT-014-3 (partner upload error not in `#warn`; optional UX, fold into B2/B3 if wanted), FIND-SPRINT-014-18 and 014-26 (partly done by TASK-069; the rest is in B1/B2), FIND-SPRINT-014-29 (single-partner seam; IDEA-010 Q3 deferred a partner map, close as won't-fix until a second partner exists, then do 015-5 first), FIND-SPRINT-016-12 (cosmetic, in B5), FIND-SPRINT-017-1/2 and FIND-SPRINT-015-2 (real-client test sends and a stale review-queue sentence: the TASK-048 entry's part (c) is superseded by the TASK-052 entry; reword it when the queue is next edited).
- Already handled elsewhere: the human-review Decision for TASK-040 (FIND-SPRINT-010-24/26) is covered by ready tasks TASK-076/077 and is out of this batch's findings.

## Reconciled Findings (informational)

_No stale-open findings were detected: none of the 34 done reports in this batch contains a `**Findings resolved:**` line, and the resolved items above were reconciled from the findings files' own `resolved_by` fields._

## Decisions (2026-11-03)

- A: accepted skeptic's recommendations — A1–A5 applied (A4 line-139 hunk reworded and A5 pipeline sentence names the newsletter, per skeptic); A6 rejected.
- B: accepted skeptic's recommendations — B1, B5, B8, B11, B12, B15, B16 planned as TASK-078..TASK-084; B2, B3, B4, B6, B7, B9, B10, B13, B14 rejected.
- C: approved all — C1–C6 applied as reviewed.
