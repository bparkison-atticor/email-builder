---
sprint: SPRINT-014
pending_count: 12
last_updated: "2026-10-03T23:15:00.000Z"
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
