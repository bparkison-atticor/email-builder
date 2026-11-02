---
sprint: SPRINT-014
pending_count: 26
last_updated: "2026-11-02T21:56:06.210Z"
---
# Findings Queue

SPRINT-014 started with missing infra: maestro, playwright; tests deferred.

## FIND-SPRINT-014-1
- **type:** improvement
- **source:** TASK-047 (executor)
- **severity:** medium
- **status:** resolved
- **location:** EmailBuilder-Mac/index.html
- **description:** Mac snapshot was already divergent from root index.html before TASK-047 (about 140 diff lines: root has storage-hardening harness fixtures and other later changes). Per plan step 15 it was not overwritten, so TASK-047 AC10 (byte-identical snapshot) is unmet. Refresh the snapshot from root as a deliberate step (note the Mac bundle has no fixtures/ folder, so the Sweet James fixture section SKIPs there by design).
- **suggested_action:** Copy root index.html over EmailBuilder-Mac/index.html in a dedicated task or before zipping.
- **resolved_by:** f424af3

## FIND-SPRINT-014-2
- **source:** TASK-047 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html (renderTestHarness, Sections for TASK-020 script-not-truncated guard and Dark-mode Gmail / Apple Mail drift guards)
- **description:** When Ctrl+Shift+T is opened while Partner newsletter mode is on, three existing template-path rows FAIL because they read live `lastHtml` / compiled output, which partner mode now owns. In a headless Chrome run, 261 of 264 rows passed: 'render() executed: lastHtml is non-empty after initial render', 'Preview-only purity guard: lastHtml never carries EB-DARKSIM (dark mode forced ON)' and 'Drift guard: live compiled output still authors no dark-mode CSS'. TASK-047 AC7 only requires a green harness in Template mode (it is 264 of 264 there, including after a partner round trip), so this is not a regression against the plan. But a marketer or maintainer who opens the harness mid-partner-session sees false FAILs.
- **suggested_action:** Either make those rows mode-aware (build the template output explicitly instead of reading live `lastHtml`), or have the harness show a banner or switch to Template mode before running. Decide before TASK-048 to TASK-051 add more partner-state-dependent rows.
- **resolved_by:** 

## FIND-SPRINT-014-3
- **source:** TASK-047 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html (els.partnerFile change handler: the `file-not-html` branch and `reader.onerror`; renderPartnerNewsletter's final `els.partnerStatus.textContent = ...` line)
- **description:** Upload errors ('file-not-html', 'file-read-failed') are written only into the `#partnerStatus` hint. They are not styled as errors and do not appear in `#warn`. The next render() overwrites them silently, for example when Test data or dark mode is toggled or the textarea is edited. After a failed read, it also shows the previous `partnerLoadNote` ("Loaded old.html") again. A marketer can miss the failure or think the new file loaded.
- **suggested_action:** Keep a `partnerFileError` state that renderPartnerNewsletter folds into the status line, and add an error class while it is set. Clear it on the next successful load or textarea input. Or route the message through showWarn the way other partner errors are shown.
- **resolved_by:** 

## FIND-SPRINT-014-4
- **source:** TASK-047 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** ARCHITECTURE.md (Major Components, "Partner newsletter mode" bullet); index.html renderPartnerNewsletter
- **description:** The partner preview is built with `withPreviewLinkHandler(applyDarkMode(applyTestData(result.html)))`. Because Test data is on by default, `Handlebars.compile` runs over the whole untrusted partner file in the unsandboxed parent (app origin), before the sandboxed iframe ever sees it. Handlebars 4.7.8 has the prototype-access and RCE fixes, so this is not exploitable today. But the ARCHITECTURE partner bullet and the sandbox paragraph do not mention it. A future Handlebars downgrade or a custom helper with side effects would widen the partner threat surface without anyone noticing.
- **suggested_action:** Add one sentence to the ARCHITECTURE partner bullet: partner preview reuses the test-data and dark-mode chain, so Handlebars compiles partner HTML in the app origin. Keep Handlebars at 4.7.7 or later, and keep helpers free of side effects. Optionally, skip applyTestData in partner mode if partner files never carry Handlebars tokens (TASK-051 lint decision).
- **resolved_by:** 

## FIND-SPRINT-014-5
- **source:** TASK-048 (verifier)
- **type:** bug
- **severity:** medium
- **status:** resolved
- **location:** index.html (buildPartnerHeaderMjml / buildReferralHeaderTable, `.ref-partner-label` div)
- **description:** In the partner header, the "IN PARTNERSHIP WITH" label renders broken mid-word ("IN / PARTNERSH / IP WITH") in the 375px Mobile preview. The label is 101.7px wide at 375px but needs 114px for "PARTNERSHIP" at 13px bold with 2px letter-spacing. MJML's column `td` carries `word-break:break-word`, so the word is split instead of overflowing. In the referral template, the `.ref-partner-label { font-size: 11px; letter-spacing: 1px }` mobile media query prevents this. The partner header drops that query by design (body fragment only), so every viewport narrower than about 403px is affected, including 375px and 390px iPhones. The plan accepted "the label stays 13px on phones" but did not anticipate the mid-word break.
- **suggested_action:** Pick one of these. (a) Give buildReferralHeaderTable an optional label-style override so the partner header uses 11px with 1px letter-spacing inline. The referral call keeps the default, so the byte-parity row and the hash check still hold. (b) Splice one scoped `<style>` that contains only the `.kp-partner-header .ref-partner-label` media query. (c) Reduce the header's side padding in the partner context.
- **resolved_by:** 86e3331

## FIND-SPRINT-014-6
- **source:** TASK-048 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html (renderTestHarness, rows 'Partner header: inserted after the hidden preheader...' and 'Fixture: KP header inserted once, after the preheader...')
- **description:** Both "after the preheader" predicates use `i > html.indexOf('display:none', ...)`. If the input ever loses its `display:none` preheader, indexOf returns -1 and the comparison passes vacuously. Today it is not vacuous: in the fixture, the first `display:none` after `<body` is at offset 10404 and the header starts later, before `<center` at 19459. But the row would not catch a future fixture or synthetic input that has no preheader.
- **suggested_action:** Also assert `indexOf('display:none', ...) !== -1` in both rows.
- **resolved_by:** 

## FIND-SPRINT-014-7
- **source:** TASK-048 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html (buildPartnerHeaderMjml: `PARTNER_HEADER_LABEL_STYLE` and the `kp-partner-header` section padding `24px 40px 8px 40px`)
- **description:** After the 11px / 1px label override, the partner header label no longer breaks mid-word at 360, 375, 390 or 414px. At 320px it still does: the label column is 84px but "PARTNERSHIP" needs 89px, so the label renders as "IN / PARTNERSHI / P WITH" (headless Chrome, exported View HTML; screenshot scratchpad v048r/shot3-320.png). Referral NDC and KP output does not break at 320px, because its column is 94px there; the referral mobile CSS presumably narrows the padding, and the body-only partner fragment drops that CSS. 320px phones (iPhone SE 1st gen, some small Androids) are rare, and the user's rework target was 375 and 390px.
- **suggested_action:** If 320px matters, reduce the partner header's side padding (for example 40px to 24px). Alternatively, add `word-break:normal` to the label's inline style so it overflows slightly instead of splitting. Otherwise accept it.
- **resolved_by:** 

## FIND-SPRINT-014-8
- **source:** TASK-048 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** index.html:1495 (comment above `PARTNER_HEADER_LABEL_STYLE`), index.html:1579 (`buildPartnerNewsletter` shape comment), index.html:5114 (harness row 'buildReferralMjml embeds buildReferralHeaderTable verbatim')
- **description:** Three small TASK-048 nits. (1) The "Pure. Standalone MJML document for the Keller Postman header..." doc comment for `buildPartnerHeaderMjml` sits above the `PARTNER_HEADER_LABEL_STYLE` constant and runs straight into that constant's own comment, so it reads as describing the constant. (2) The shape comment still opens `buildPartnerNewsletter(source) -> {` although the signature is now `(source, parts = defaultPartnerParts())`. (3) Now that `buildReferralMjml` calls `buildReferralHeaderTable(tpl)` directly, the "embeds verbatim" row is close to a tautology: changing the helper's default label style or markup changes referral output and the row still passes. The real byte-parity proof was the one-time manual hash check.
- **suggested_action:** (1) Move `PARTNER_HEADER_LABEL_STYLE` and its two-line comment above the "Pure. Standalone MJML document..." block, so the doc comment sits directly on `buildPartnerHeaderMjml`. (2) Change the shape-comment header to `buildPartnerNewsletter(source, parts) -> {`. (3) Optionally pin the default output: assert that `buildReferralHeaderTable(templates.ndcWkReferral)` contains `font-size:13px;font-weight:700;letter-spacing:2px` and that `ndcWkReferral`'s header output hash or length equals a recorded constant.
- **resolved_by:** 

## FIND-SPRINT-014-9
- **source:** TASK-049 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html (`MAILCHIMP_ARTIFACT_HOSTS`, `isMailchimpArtifactHref`, `findPartnerHrefs` href regex)
- **description:** The Mailchimp cleanup only catches what the plan listed, and the leftover guard uses the same detector, so anything outside that list gets through without a warning. The verifier ran the extracted pure functions in a node vm. (a) `https://us1.campaign-archive1.com/...` (older archive host), `campaign-archive2.com`, `mailchi.mp/...` (newer hosted campaign pages) and `eepurl.com` are not artifact hosts. Each is kept, no record is made and the `mailchimp-link-left` guard stays quiet. (b) An unquoted attribute such as `href=https://a.list-manage.com/p` is not matched by `/(?<![\w:-])href\s*=\s*(["'])...\1/gi`. That link is neither removed nor caught by the guard, so a Mailchimp unsubscribe link could ship silently. Today's Mailchimp exports quote every attribute and use `us21.campaign-archive.com`, so the fixture is unaffected.
- **suggested_action:** Add `campaign-archive1.com`, `campaign-archive2.com`, `mailchi.mp` and `eepurl.com` to `MAILCHIMP_ARTIFACT_HOSTS`. Also make the leftover guard fall back to a plain case-insensitive substring scan for the artifact hosts in the whole output, outside comments, so unquoted or oddly formed hrefs block instead of passing. TASK-050's link report reuses `findPartnerHrefs`, so decide there whether unquoted hrefs need support.
- **resolved_by:** 

## FIND-SPRINT-014-10
- **source:** TASK-049 (verifier)
- **type:** bug
- **severity:** medium
- **status:** open
- **location:** index.html (`pnFindDisclaimer` innermost p/div/td choice; `swapPartnerFooter` td inner-content carry)
- **description:** When the disclaimer text is not wrapped in its own `<p>` or `<div>` (for example a bare `<span style="font-size: 8px">Attorney Advertising...</span>` directly inside the footer's text `<td>`), the innermost p/div/td is the footer's text cell. `swapPartnerFooter` then carries that cell's entire inner content into the KP footer slot, including the Sweet James copyright, the opt-in text and the SJ address. The verifier reproduced this in a node vm on the fixture by unwrapping the disclaimer `<p>`: error is '', and the KP footer slot (1250 chars) contains "Copyright" and "opted". This contradicts the plan's objective of removing the SJ footer text from a KP send. It does not break compliance (the disclaimer is still present) and is plan-prescribed ("or a td's inner content"), so it does not block the task.
- **suggested_action:** When the enclosing element is a `td` that also holds non-disclaimer blocks, carry only the minimal run around the match: the innermost inline wrapper such as a span or font, or the text between the nearest block boundaries. Alternatively, raise a notice when the carried disclaimer is much longer than the matched sentence's block, so the marketer reviews it.
- **resolved_by:** 

## FIND-SPRINT-014-11
- **source:** TASK-049 (verifier)
- **type:** bug
- **severity:** medium
- **status:** open
- **location:** index.html (`SWEET_JAMES_PARTNER.disclaimerMatcher`, `pnCollectDisclaimerHits`, `pnFooterDisclaimerHits`, `swapPartnerFooter` slot fill)
- **description:** After round 2, every footer element that matches `/attorney advertising/i` is carried. The disclaimer can still be partly or fully dropped without any error, but only when the footer has a short matching element and the real disclaimer text does not match. The verifier reproduced each case in a node vm (`vv049/r2/t6.mjs`); in every case `error` was ''. (a) In the full disclaimer the phrase is split by `&nbsp;` or `<br>` ("Attorney&nbsp;Advertising", "Attorney<br>advertising") and the footer also has an "ATTORNEY ADVERTISING" heading `<p>`. Only the heading is carried and the full text is gone (R2, S6). Without the heading, the same input correctly blocks with `disclaimer-missing` (R2b). (b) The disclaimer runs over several paragraphs and only the first one matches, e.g. `<p>ATTORNEY ADVERTISING.</p><p>Prior results do not guarantee...</p>`. Only the first paragraph is carried, because the plan carries just the innermost p/div/td (S7). (c) Contrived: two `mceFooterSection` spans share one enclosing `<div>`. Both hits resolve to that same div, the dedup keeps only the first, and the slice is clipped to the first span's range, so the second span's full text is dropped (S3). A related point that is not a drop: when the source contains the full disclaimer twice (two copies in the footer, or one in the body and one in the footer), the output has it twice (R1, R5), while ARCHITECTURE.md says the disclaimer "appears exactly once". The fixture and the realistic variants V0–V11 and V5/V5c/V5d are all correct.
- **suggested_action:** (1) Make the matcher whitespace-tolerant, e.g. `/attorney(?:\s|&nbsp;|&#160;|<br\s*\/?>)+advertising/i`. (2) Add a non-blocking notice to `result.notices` when the carried disclaimer's visible text is short (under about 80 characters), or when the removed footer has visible text right after the last carried element in the same cell. The marketer then checks the KP footer before copying. (3) In `pnFooterDisclaimerHits`, dedup on `(element, holder)` instead of the element alone, so hits that share an element across different footer ranges each contribute their own clipped slice. (4) Change the ARCHITECTURE wording to "exactly once when the source has it once".
- **resolved_by:** 

## FIND-SPRINT-014-12
- **source:** TASK-049 (code-reviewer)
- **type:** bug
- **severity:** low
- **status:** open
- **location:** index.html:1948 (`pnStripFooterCss`, `ruleRe = /([^{}]*\bmceFooterSection\b[^{}]*)\{[^{}]*\}/g`)
- **description:** `ruleRe` reads the selector as all text between the previous `}` and the next `{`. A CSS comment that mentions the class is therefore read as part of the next selector, even when that selector is unrelated. Example: `/* mceFooterSection */ .keep{color:red}`. The whole selector list then fails the per-selector filter, and the unrelated rule is deleted. Reproduced in node: `<style>/* mceFooterSection */ .keep{color:red} .mceFooterSection .a{x:y}</style>` becomes `<style></style>`. The Sep26 fixture has no CSS comments, so it is unaffected today. Classic Mailchimp templates do put `/* @tab ... */` comments before rules.
- **suggested_action:** Before running `ruleRe`, blank out `/*...*/` spans in the CSS (or skip over them while scanning) so that only real selector text is tested. Add a harness row asserting that `.keep{color:red}` survives in the example above.
- **resolved_by:** 

## FIND-SPRINT-014-13
- **source:** TASK-049 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:1717 (`findPartnerHrefs`); index.html:1649 (`pnIsSelfClosing`)
- **description:** Two small tag-context mismatches in the scanners. (1) `findPartnerHrefs` never checks that the `href=` it found is inside a tag. It treats the last `<` before the match as the owning tag. Visible text such as `<p>use href="https://x.list-manage.com" here</p>` is therefore reported as an href owned by `p`. `removeMailchimpArtifacts` would then delete the whole paragraph, and TASK-050's link report would list it as a link. (2) `pnIsSelfClosing` treats any tag that ends in `/` as closed, including non-void elements like `<div/>`. Browsers ignore that slash and keep the div open, so `findElementRange` would return a range that is too short. Mailchimp output does neither today, so both are edge cases.
- **suggested_action:** (1) In `findPartnerHrefs`, skip a match when `s.lastIndexOf('>', m.index) > lt`, meaning the closest `<` before the match has already been closed. (2) Only honour the `/>` self-closing form for void tags and for namespaced VML/Office tags (names containing `:`), which is where Mailchimp emits it.
- **resolved_by:** 

## FIND-SPRINT-014-14
- **source:** TASK-049 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:1998 (`swapPartnerFooter`: `if (merged.some(r => pnPartialCommentOverlap(...))) return fail('footer-missing')`); index.html:1810 and index.html:2008 (duplicated td inner-content slicing)
- **description:** (1) When the footer *is* found but its removal range would cut through an Outlook comment, the user sees `footer-missing` ("couldn't find Mailchimp's footer section ... Re-export the newsletter"). That message is false, and re-exporting will not help: this is an app limitation, the same class as `mailchimp-link-left`. (2) The "inner content of a td" computation is open-coded twice: a sticky `PN_TAG_SRC` exec for the open-tag length, plus `lastIndexOf('<', end - 1)`. One copy is in `pnExpandRemovalRange` and the other in the disclaimer carry in `swapPartnerFooter`.
- **suggested_action:** (1) Add a `footer-unsafe` code to `PARTNER_ERROR_MESSAGES`, e.g. "Partner newsletter: Mailchimp's footer couldn't be removed without breaking the Outlook layout. Don't send it; tell the Email Builder maintainer.", and return it at line 1998. (2) Extract `pnElementInnerRange(s, el)` returning `{ start, end }`, and call it from both sites.
- **resolved_by:** 

## FIND-SPRINT-014-15
- **source:** TASK-050 (verifier)
- **type:** bug
- **severity:** medium
- **status:** open
- **location:** index.html (`rewritePartnerUtm` vs `classifyPartnerHref`)
- **description:** `classifyPartnerHref` trims the href before reading its host, but `rewritePartnerUtm` works on the untrimmed value. When an href has trailing whitespace, the query is therefore appended after the space. The verifier reproduced this in a node vm: `rewritePartnerUtm(' https://sweetjames.com/a ', 'lbl')` returns `' https://sweetjames.com/a ?utm_source=...'`. Browsers strip only leading and trailing whitespace from a URL, so the inner space becomes `%20` in the path (`/a%20`) and the link most likely 404s. The link report shows this as an ordinary "Rewritten" row. The Sep26 fixture has no padded hrefs, but hand-edited or code-your-own Mailchimp templates sometimes do.
- **suggested_action:** In `rewritePartnerUtm` (or in `rewritePartnerLinks`), split off leading and trailing whitespace, rewrite the trimmed core, and re-attach the whitespace unchanged. Add a harness row: `' https://sweetjames.com/a '` becomes `' https://sweetjames.com/a?utm_...'` with the trailing space after the query. TASK-051's lint could also flag padded hrefs.
- **resolved_by:** 

## FIND-SPRINT-014-16
- **source:** TASK-050 (verifier)
- **type:** bug
- **severity:** low
- **status:** open
- **location:** index.html (`rewritePartnerUtm`: the fragment split at the first `#`)
- **description:** An href that uses a numeric character reference as its separator (`&#38;` or `&#x26;`) is split at the entity's `#`. Everything after the entity is treated as the fragment. Node vm repro: `https://sweetjames.com/a?x=1&#38;y=2` becomes `...?x=1&utm_source=...&utm_content=lbl#38;y=2`, so `y=2` is silently moved into the fragment and dropped from the query. The split is exactly what the plan prescribes ("split off the fragment at the first `#`"). Mailchimp exports use raw `&` (the fixture has 0 `&amp;` and 0 `#` in any href), so this is an edge case.
- **suggested_action:** Find the fragment at the first `#` that is not part of `&#\d+;` or `&#x[0-9a-f]+;`, and treat those references as separators, like `&amp;`. Alternatively, make `classifyPartnerHref` return a new skip reason such as `'skipped: unusual encoding'` when an href contains `&#`, so the report shows the link and leaves it untouched.
- **resolved_by:** 

## FIND-SPRINT-014-17
- **source:** TASK-050 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html (`pnNearestHeadingIn` / `findNearestHeading`; `buildLinkReportHtml` columns)
- **description:** The utm_content rule is "nearest preceding heading", so a link that sits above its section's heading gets the previous section's label. This is common for Mailchimp image blocks. In the fixture, the scholarship image link (`.../sweet-james-scholarship-2026//?...`, rows 22–23 of the report) is tagged `utm_content=care_after_a_crash_a_california_clients_story` instead of `safe_roads_bright_futures_scholarship`. The footer home-logo link (rows 28–29) is tagged `join_our_team`. This is per plan, but it misattributes clicks in partner analytics, and the report has no Label column, so the marketer has to spot the slug inside the After URL. Two smaller points. (a) `slugifyPartnerLabel` drops accented letters to underscores, so 'tráfico' becomes `tr_fico`. That matters if Spanish editions are planned. (b) README says "Muted rows were not changed", but rows with status "Unchanged (already tagged)" are not muted. The summary also adds an " · N already tagged" segment that the plan's summary format does not have. This is harmless, and the executor disclosed it.
- **suggested_action:** Consider preferring a heading inside the same Mailchimp block or section (for example the same `mceSection`/`mceLayout` row) over an earlier one, or the first heading that follows within the same block when none precedes it. Add a Label column to the report. Normalize the slug with NFD and strip combining marks before applying the `[^a-z0-9]` rule. Align the README sentence with the muting rule.
- **resolved_by:** 

## FIND-SPRINT-014-18
- **source:** TASK-050 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** index.html:7907 (`openLinkReport`) and index.html:7849 (`runPartnerCopyAction`)
- **description:** `openLinkReport()` repeats the first half of `runPartnerCopyAction()` line for line: the empty-source check with `markInvalid(els.partnerSource)` and the string 'Paste or upload the partner newsletter', then `render()` and the `!lastHtml` check with 'Can’t copy yet — see the message above the preview'. That leaves two copies of the gate and its two user-facing messages, which can drift apart. It also means a report-gated copy runs the full partner pipeline twice: `render()` in `openLinkReport`, then again in `runPartnerCopyAction` when `#linkReportCopy` is clicked. That pipeline is the header splice, the Mailchimp cleanup, the footer swap, the UTM rewrite and one DOMParser call per heading.
- **suggested_action:** Extract `function validatePartnerCopy()` that returns `true` when it is OK to copy, or calls `markInvalid`/`showCopyError` and returns `false`. Have both `openLinkReport()` and `runPartnerCopyAction()` call it, so `runPartnerCopyAction` becomes `if (!validatePartnerCopy()) return 'validation-failed'; return copyTextToClipboard(lastHtml);`.
- **resolved_by:** 

## FIND-SPRINT-014-19
- **source:** TASK-050 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** resolved
- **location:** index.html:7968 (Escape keydown chain comment)
- **description:** TASK-050 put `linkReportModal` into the Escape else-chain, but the comment just below it still says `#testHarness` "never stacks with linkModal/htmlModal". The chain now handles three modals ahead of the harness, so the comment no longer gives the full justification for handling the harness last.
- **suggested_action:** Change the comment to "never stacks with linkModal/linkReportModal/htmlModal".
- **resolved_by:** TASK-069 (ab3bac6)

## FIND-SPRINT-014-20
- **source:** TASK-050 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** index.html:1775 (`isMailchimpArtifactHref`) vs index.html:2102 (`pnHostMatches`) / `classifyPartnerHref`
- **description:** Two copies of the same host-allowlist logic now exist. `isMailchimpArtifactHref` (TASK-049) inlines `host === h || host.endsWith('.' + h)` and its own `new URL(value.split('&amp;').join('&').trim())` hostname read. `pnHostMatches` plus the URL block in `classifyPartnerHref` (TASK-050) do the same thing. The two differ slightly: classify also rejects non-http(s) protocols, and isMailchimpArtifactHref does not. A future fix to host matching, such as trailing-dot hosts or the entity decoding raised in FIND-SPRINT-014-16, would have to be made in both places.
- **suggested_action:** Extract `pnHrefHost(value)`, which decodes `&amp;`, trims, parses with `new URL`, and returns the lowercase hostname, or `''` on failure or for non-http(s) URLs. Use it with `pnHostMatches` in both `isMailchimpArtifactHref` and `classifyPartnerHref`.
- **resolved_by:** 

## FIND-SPRINT-014-21
- **source:** TASK-051 (verifier)
- **type:** improvement
- **severity:** medium
- **status:** open
- **location:** fixtures/SJ-Newsletter-100126.html (block `b17`, `img.mceLogo` and its mso copy); index.html `lintPartnerSource` (`dev-image`)
- **description:** The idea and the plan both assumed the dev-bucket image (`sawa-dev-2-storage-bucket.storage.googleapis.com/profiles/81e0e86c-….png`) was "the footer logo" inside the removed Mailchimp footer. It isn't. It is the Sweet James logo in image block `b17`, linked to sweetjames.com, and it sits outside `mceFooterSection`. It survives into the KP output twice (HTML and mso copies, verified: 2 occurrences in the built html), and every KP send will load it from a development bucket. If the bucket is cleaned up, the logo breaks in subscribers' inboxes after the send. TASK-051 surfaces it as a non-blocking warning, which matches the idea's explicit "Non-blocking warnings" wording. The `#warn` line, though, reports only a count ("4 things … look wrong"), so the one warning that affects what KP subscribers see looks the same as cosmetic ones.
- **suggested_action:** Product decision: either (a) keep it warning-only but name dev-hosted images that survive into the output directly in `#warn`, for example "an image in the KP version is hosted on a development server", or (b) ask Sweet James to re-host the logo before the first send. The real-send check in the human-review queue (TASK-048 entry, item (i)) now covers confirming that the logo loads.
- **resolved_by:** 

## FIND-SPRINT-014-22
- **source:** TASK-051 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** index.html `renderPartnerNewsletter` (lint `#warn` line), `lintPartnerSource` (`add()` note and double-slash message), `partnerIssueDate` (fallback `basis`)
- **description:** Lint copy nits. (1) The singular case reads "1 thing in Sweet James's file look wrong": the noun is pluralised but the verb is not. (2) On paste, the basis renders as "(based on current month (no date in a file name))", with nested parentheses. (3) For `dev-image` and `generic-tiktok`, the "Not in the KP version — removed with the Mailchimp footer" suffix is chosen by warning code, not by what actually removed the URL. If a future cleanup step removes such a URL, the message will name the wrong cause. (4) The `double-slash` rule fires on any http(s) host, as the plan specifies, but its message always says "may break on Sweet James's site", which is wrong for third-party links such as `https://ex.com/a//b`.
- **suggested_action:** Use "look"/"looks" by count. Change the fallback basis to "the current month — no date in a file name". Choose the footer-removal suffix only when the URL appears in `result.links` with status `removed: Mailchimp`. Word the double-slash message by host, for example "on that site".
- **resolved_by:** 

## FIND-SPRINT-014-23
- **source:** TASK-051 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html `lintPartnerSource` (`monthRe`, `imgRe`, `hostOf`, `inOutput` via `baseOf`)
- **description:** Heuristic gaps found by edge probing in a Node vm harness; none affects the fixture. (a) `campaign-month`: the tightened regex, which requires a non-letter before the month, misses camelCase tokens such as `newsletterSep26` and `SJSep26`. It also flags English words such as `march_madness` and `may_promo` as months. (b) `dev-image`: protocol-relative `//dev.host/a.png` is not checked, because `hostOf` requires `https?:`. Images inside plain HTML comments are flagged, although hrefs inside plain comments are deliberately skipped. (c) `inOutput` compares the query-stripped URL with `includes()`, so `https://tiktok.com/` counts as present when the output only holds `https://tiktok.com/@sj`. That is a prefix false positive, and it only affects the "Not in the KP version" note.
- **suggested_action:** If the noise matters: also accept a month token preceded by a lowercase-to-uppercase boundary. Accept `//` hosts in `hostOf`. Skip `src` values inside plain comments, using the same `findHtmlCommentRanges` filter as hrefs. Match `inOutput` against the base followed by `"`, `'`, `?` or `#`.
- **resolved_by:** 

## FIND-SPRINT-014-24
- **source:** TASK-051 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** index.html `lintPartnerSource` (`hostOf`, tiktok `rest` / `path` lines, `iss` default), `pnQueryParam`, `partnerIssueDate`, `buildPartnerNewsletter` (`opts.issue ||` default)
- **description:** Small duplication and parsing nits in the TASK-051 lint code. (1) `hostOf` is a third host parser. It uses a regex, while `classifyPartnerHref` and `isMailchimpArtifactHref` use `new URL` (see FIND-SPRINT-014-20). Its `[^\/?#:@]+` class stops at `@`, so `https://cdn@dev.example.com/a.png` yields host `cdn` and the dev image is missed. (2) The tiktok branch computes `rest` with the same expression as the `path` line right after it. (3) `pnQueryParam` re-implements the `split(/&amp;|&/)` plus `keyOf`/`valOf` pair parsing that is local to `rewritePartnerUtm`. (4) The current-month default appears twice: `buildPartnerNewsletter` passes `opts.issue || partnerIssueDate('', new Date())`, and `lintPartnerSource` applies the same fallback internally. (5) `partnerIssueDate`'s `/(\d{2})(\d{2})(\d{2})(?!\d)/` has no leading-digit boundary, so a 7-digit run such as `SJ-Newsletter-1100126.html` is read as October 1, 2026 from its last six digits.
- **suggested_action:** Fold `hostOf` into the shared `pnHrefHost` helper proposed in FIND-SPRINT-014-20 (handle userinfo, and protocol-relative per FIND-SPRINT-014-23). Compute `path` once and reuse it for the tiktok check. Hoist a shared `pnQueryPairs(href)` used by both `pnQueryParam` and `rewritePartnerUtm`. Drop one of the two issue-date defaults. Add `(?<!\d)` to the MMDDYY regex.
- **resolved_by:** 

## FIND-SPRINT-014-25
- **source:** SPRINT-014 (sprint-code-reviewer)
- **type:** bug
- **severity:** medium
- **status:** open
- **location:** index.html:1608 (injectPartnerHeader) vs index.html:2063-2073 (swapPartnerFooter anchor scan)
- **description:** Header and footer anchors use different comment rules, so the KP header can land inside an Outlook-only VML button without any error — TASK-048's injectPartnerHeader finds its anchor with a plain regex: `const centerRe = /<center\b/gi; centerRe.lastIndex = bodyOpen.index + bodyOpen[0].length; const m = centerRe.exec(s);`. TASK-049 then added comment-aware scanners (findHtmlCommentRanges / pnCommentAt) and used them for the matching footer anchor (`if (m.index < bodyClose && pnCommentAt(cs, m.index) === -1) at = ...`), but the header splice was never moved onto them. Mailchimp VML buttons carry their own `<center>` inside an `[if mso]` conditional comment around `<v:roundrect>` (the Sep26 fixture has 7 `<center>` tags; 6 are VML button labels). Reproduced in a node vm on the fixture with only the outer layout `<center>` changed to `<div>`: error is '' and the `kp-partner-header` lands inside the first `[if mso]` VML button comment. Gmail and Apple Mail would never show the header, Outlook would get it inside a v:roundrect, and the `header-anchor-missing` guard never fires. The same split exists for `<body`: unwrapPartnerHtml, extractMjmlBodyFragment, injectPartnerHeader and buildPartnerNewsletter's `/<body\b/i` check all match it without comment awareness, while swapPartnerFooter's `</body` scan skips comments. Suspected tasks: TASK-048, TASK-049
- **suggested_action:** Make injectPartnerHeader comment-aware: compute `findHtmlCommentRanges(s)` once and take the first `<center` after `<body` where `pnCommentAt(cs, index) === -1`; when there is none, return `header-anchor-missing`. Better, extract one helper (e.g. `pnFindLayoutAnchors(s, comments)` -> { bodyOpenEnd, firstCenter, lastCenterClose, bodyClose }) that both injectPartnerHeader and swapPartnerFooter use, so the two anchors cannot diverge again. Add a harness row: a document whose only `<center>` before the content sits inside `[if mso]` must return `header-anchor-missing`. In the ARCHITECTURE partner bullet, change 'first `<center` after `<body>`' to 'first `<center` outside comments'.
- **resolved_by:** 

## FIND-SPRINT-014-26
- **source:** SPRINT-014 (sprint-code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:1585 (getPartnerHeaderHtml), index.html:1908 (getPartnerFooterHtml), index.html:1549/1889 (buildPartnerHeaderMjml / buildPartnerFooterMjml), index.html:2372-2410 (defaultPartnerParts / buildPartnerNewsletter parts handling)
- **description:** Copy-pasted compile-and-cache helpers and an asymmetric `parts` contract — TASK-049 cloned TASK-048's header machinery for the footer instead of sharing it. getPartnerHeaderHtml and getPartnerFooterHtml are the same 15 lines: return the cache if set; otherwise mjml2html the builder output for `templates[SWEET_JAMES_PARTNER.headerTemplateKey]` with soft validation, run extractMjmlBodyFragment, and cache `{ html, error }` or a humanizePartnerError code, catching the exception. They differ only in builder, success test and error code. Both MJML builders repeat the same mj-head (mj-all font-family REFERRAL_SANS) and mj-body (width, white background) shell. They are also inconsistent: the header builder takes its copy as a parameter (`sentence`), while the footer builder reads `SWEET_JAMES_PARTNER.footerLinesHtml` from the global even though it is labelled Pure. The `parts` contract drifted as well: defaultPartnerParts() returns all four keys, but buildPartnerNewsletter falls back to the real footer only when footer keys are absent (the `in parts` checks for footerError and footerHtml). Header keys have no fallback, so a caller that passes only footerHtml and footerError splices the literal string "undefined" in as the header. Separately, the `kp-partner-(header|footer)` marker regex is duplicated in injectPartnerHeader and pnExpandRemovalRange. Suspected tasks: TASK-048, TASK-049
- **suggested_action:** Extract `compilePartnerFragment(mjml, isOk, errorCode)`, which returns { html, error } and never surfaces the exception, memoized per key (e.g. a partnerFragmentCache object). Make getPartnerHeaderHtml and getPartnerFooterHtml one-line wrappers around it. Extract `wrapPartnerMjml(width, sectionsMjml)` for the shared head and body shell, and pass footerLinesHtml into buildPartnerFooterMjml as a parameter, the way the header builder takes its sentence. In buildPartnerNewsletter, merge the given parts over the defaults (spread defaultPartnerParts() first, then the caller's parts) so header and footer keys behave the same, and remove the footer-only `in parts` special case. Hoist the marker regex into a PARTNER_MARKER_RE constant.
- **resolved_by:** 

## FIND-SPRINT-014-27
- **source:** SPRINT-014 (sprint-code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:5844-5846, 6010, 6282, 6424, 6427 (renderTestHarness partner sections 21-21e)
- **description:** Harness partner sections each redefined the same fixture scaffolding — every task added its own copy instead of reusing the previous section's. `PC_DOC` (21c, TASK-049), `UT_DOC` (21d, TASK-050) and `LT_DOC` (21e, TASK-051) are byte-identical: `(inner) => '<!DOCTYPE html><html><head><title>T</title></head><body><center>' + inner + '</center></body></html>'`. The lint section's own row at 6544 calls `PC_DOC(...)` instead of `LT_DOC`, which shows they are interchangeable. Section 21 (TASK-047) declares `PN_C` / `PN_E` (built comment delimiters), which duplicate the module-scope `PN_COMMENT_OPEN` / `PN_COMMENT_CLOSE` that TASK-049 added later. `LT_OPEN = '{' + '{'` duplicates the local `OPEN` in lintPartnerSource. Later sections also depend on earlier ones implicitly (21e uses 21c's `PC_PARTS`, `PC_FOOT` and `PC_DISC`), so reordering or deleting one section would break another, and nothing in the code shows the link. Suspected tasks: TASK-047, TASK-049, TASK-050, TASK-051
- **suggested_action:** At the top of Section 21, declare one shared partner-harness block: `PN_DOC(inner)`, `PN_PARTS` (stub header and footer), `PN_FOOT` and `PN_DISC`, reusing `PN_COMMENT_OPEN` / `PN_COMMENT_CLOSE` for comment delimiters. Point 21c, 21d and 21e at it, and delete `UT_DOC`, `LT_DOC`, `PN_C` and `PN_E`. Add a one-line comment saying that 21b-21e depend on these shared fixtures.
- **resolved_by:** 

## FIND-SPRINT-014-28
- **source:** SPRINT-014 (sprint-code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** ARCHITECTURE.md:31 (Major Components, "Partner newsletter mode" bullet); CHANGELOG.md 2026-10-03 UTM entry
- **description:** The partner bullet has grown into a single 5,192-character line, built up over eight commits from all five tasks — roughly four times the next-longest line in ARCHITECTURE.md (1,318). Each task appended its own stage ('Next comes...', 'Then the footer swap...', 'After the footer swap comes...', 'The last stage is...'). As a result, pipeline order, guard list, data shapes and UI wiring are interleaved in one paragraph. That makes the stale prose the CLAUDE.md docs convention warns about hard to spot; for example, the 'appears exactly once' wording from open FIND-SPRINT-014-11 sits mid-paragraph. Smaller drift: the UTM CHANGELOG entry says `rewritePartnerLinks()` / `rewritePartnerUtm()` / `classifyPartnerHref()` work 'never `URL`/`URLSearchParams`', but classifyPartnerHref calls `new URL(...)` to read the hostname. CODE-PATTERNS has the correct wording ('`new URL` is used only to read a hostname'). Suspected tasks: TASK-047, TASK-048, TASK-049, TASK-050, TASK-051
- **suggested_action:** Restructure the bullet as a short lead (the mode switch, the string-only rule and the `render()` fork) followed by nested sub-bullets, one per pipeline stage in order: unwrap, header splice, Mailchimp cleanup, footer swap and disclaimer, UTM rewrite, guards, lint. Give each sub-bullet its grep anchor and the `result` fields it sets, and move the `result.links` / `result.lint` record shapes into one sub-bullet. Correct the CHANGELOG sentence to 'never rebuild an href with `URL`/`URLSearchParams` (`new URL` only reads the hostname)'.
- **resolved_by:** 

## FIND-SPRINT-014-29
- **source:** SPRINT-014 (sprint-code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:1497-1508 (PARTNER_ERROR_MESSAGES), index.html:2311-2368 (lintPartnerSource messages), index.html:7521/7533 (renderPartnerNewsletter); SWEET_JAMES_PARTNER readers at 1589, 1897, 1912, 1945, 2122, 2133, 2349
- **description:** The single-partner seam is spreading across stages — each task either read the `SWEET_JAMES_PARTNER` global directly inside its stage or hardcoded the partner name in user-facing copy. Outside the partner object there are 11 literal 'Sweet James' strings: 4 error messages (TASK-047 to TASK-049), 5 lint messages (TASK-051, e.g. `message: 'Sweet James file: ' + text + note`) and 2 render strings. There are also 7 direct global reads, in buildPartnerFooterMjml, getPartnerHeaderHtml, getPartnerFooterHtml, pnCollectDisclaimerHits, classifyPartnerHref, rewritePartnerUtm and lintPartnerSource, even though `SWEET_JAMES_PARTNER.name` already exists. IDEA-010 Q3 deliberately deferred a partner map, so this is not a defect. But each task raised the cost of that later refactor, and the copy is already inconsistent: 'Sweet James's file', 'Sweet James file:' and the full firm name all appear. Suspected tasks: TASK-047, TASK-048, TASK-049, TASK-050, TASK-051
- **suggested_action:** Cheap step now: add `shortName: 'Sweet James'` to SWEET_JAMES_PARTNER and build the error, lint and render strings from it. When a second partner arrives, pass a `partner` argument from buildPartnerNewsletter into the stage functions instead of having each read the global, starting with the four that read config (footer builder, disclaimer, classify, UTM). If the compounder judges this premature under the Q3 decision, close it as won't-fix.
- **resolved_by:** 
