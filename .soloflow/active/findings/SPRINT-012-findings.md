---
sprint: SPRINT-012
pending_count: 7
last_updated: "2026-10-02T16:20:00.000Z"
---
# Findings Queue

SPRINT-012 started with missing infra: playwright; tests deferred.

## FIND-SPRINT-012-1
- **source:** TASK-045 (verifier)
- **type:** claude-md
- **severity:** low
- **status:** open
- **location:** .soloflow/active/plans/referral-templates/TASK-045-plan.md:19
- **description:** Two parts of the TASK-045 plan contradict each other. One AC requires `grep -n 'referralSeg' index.html` to return 0 matches. Step 10c prescribes a harness row containing the literal `document.getElementById('referralSeg') === null`. The executor met both by writing `'referral' + 'Seg'` in the harness (index.html, Section 19 DOM row). That is a legitimate negative assertion, but anyone reading the code later will not know why the string is split. The planner wrote a whole-file "removed identifier" grep without excluding the harness that has to assert the identifier is gone.
- **suggested_action:** Add a planner rule (CODE-PATTERNS.md or planner guidance) for this case. When a removed id must also be asserted absent in the harness, scope the grep to live uses (e.g. `id="referralSeg"`, `els.referralSeg`) instead of the bare identifier. Separately, add a one-line comment next to the `'referral' + 'Seg'` concatenation explaining it.
- **resolved_by:** 

## FIND-SPRINT-012-2
- **source:** TASK-045 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** ARCHITECTURE.md:46
- **description:** In the Data Model section, the Quill bullet still reads "`bodyAboveQuill` / `bodyBelowQuill` (body above / below CTA)". It does not mention the referral-layout meaning (above callout/steps, above sign-off) or that the second editor is hidden when neither section renders. The *Major Components* Quill bullet was updated in TASK-045; this bullet was not. The plan did not require the change, so this does not block the task.
- **suggested_action:** Next time ARCHITECTURE.md is touched, change the Data Model Quill bullet to refer to the Major Components Quill bullet, or mirror its wording.
- **resolved_by:** 

## FIND-SPRINT-012-3
- **source:** TASK-045 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** ARCHITECTURE.md:47
- **description:** TASK-045 rewrote the Data Model `localStorage` bullet as an explicit list of persisting toggle keys (`emailBuilder.module.cta`, `.promo`, `.callout`, `.steps`). The list leaves out `emailBuilder.module.testData`, which the Test data toggle persists (`createModuleToggle('testData', …)`, and the one-time migration that writes it). The trailing "plus test data" reads as the test-data JSON (`TEST_DATA_STORAGE_KEY`), not the toggle key. The two levels of nested parentheses also make the bullet hard to parse.
- **suggested_action:** Add `emailBuilder.module.testData` to the list. Split the bullet into one bullet for the test data JSON (name `TEST_DATA_STORAGE_KEY`) and one for the toggle keys, with the "default on, global, not per template" note after the callout/steps keys.
- **resolved_by:** 

## FIND-SPRINT-012-4
- **source:** TASK-045 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:5551
- **description:** `let calloutEnabled` / `let stepsEnabled` are declared next to the toggles (around line 5551). The comment cites `testDataEnabled` / `darkModeEnabled` as the precedent, but those mirrors live in the module state block (around lines 2442/2452), ahead of every reader. Here, `readReferralContent()` (around 2199), `render()` (around 5254), `runCopyAction()` and `syncTemplateFormLayout()` all read the new mirrors, and their declaration comes after those functions in source order. This is safe today only because every startup path before line 5551 reaches `render()` through the async `scheduleRender()`. A future synchronous `render()` / `buildMjml()` / `readReferralContent()` call during module evaluation would throw a TDZ ReferenceError, and only when a referral template is selected.
- **suggested_action:** Move the two `let` declarations into the state block next to `testDataEnabled` / `darkModeEnabled`, and keep a pointer comment near the toggles. This needs no behavior or factory change.
- **resolved_by:** 

## FIND-SPRINT-012-5
- **source:** TASK-045 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** resolved
- **location:** index.html:5257
- **description:** The hidden-second-body warning always says "the callout and steps are off" and suggests turning them back on. The predicate also fires for a body-only referral config (no callout or steps keys), where both segments are hidden and no toggle exists. That will happen as soon as the TASK-046 KP template lands: a marketer who switches to it with copy left in the second body editor (e.g. "below CTA" copy from a standard template) gets a message describing state that does not exist. The parenthetical "(or switch to a template that has them)" only partly covers this.
- **suggested_action:** Branch the message on `referralModuleAvailability(tpl.referral)`. If neither section is available, say "This template uses one Body field — the second Body field's copy is not included. Move it into Body." Otherwise keep the current toggle wording. Consider doing this in TASK-046.
- **resolved_by:** TASK-046

## FIND-SPRINT-012-6
- **source:** TASK-046 (verifier)
- **type:** claude-md
- **severity:** low
- **status:** open
- **location:** index.html:2306
- **description:** TASK-046 plan step 1c contradicts itself. It asks for `line-height="1.4"` on the `signatureLines` mj-texts, but it also prescribes the exact `richTextToMjText(...)` call, and that helper has no line-height option. The executor used the prescribed call, so the KP signature lines inherit the referral `mj-attributes` line-height of 1.55. The exported HTML shows `font-size:15px;line-height:1.55` on "Chief Operating Officer, Client Services", "Keller Postman LLC" and the phone line. That is about 2px more leading per line than the plan intended. The difference is cosmetic, and no acceptance criterion or harness row checks it. The plan's own example call could never meet its stated attribute.
- **suggested_action:** Pick one. Option 1: add an optional `lineHeight` to `richTextToMjText` (a shared-helper signature change, so it needs a CHANGELOG entry and an ARCHITECTURE update) and pass `'1.4'`. Option 2: accept 1.55 and drop the 1.4 requirement. Planner guidance: when a plan prescribes both a helper call and an attribute value, check that the helper can emit that attribute.
- **resolved_by:** 

## FIND-SPRINT-012-7
- **source:** TASK-046 (code-reviewer)
- **type:** improvement
- **severity:** medium
- **status:** open
- **location:** index.html:1242
- **description:** `kpSweetJamesReferral.referral.partnerLogoUrl` (`https://sweetjames.com/sjcoms/sj-logo-aa-blue.png`) is the only image in the `templates` map not hosted on the sender's SendGrid CDN (`cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/...`). The plan specified this URL and the CHANGELOG and code comment disclose it, so it is a known choice, but it has three consequences the user should weigh. (1) Integrity: whatever sweetjames.com serves at that path appears in a Keller Postman client email. The response carries `Cache-Control: public, max-age=31536000` behind Cloudflare, so a replaced file could stay cached at the edge for a long time. (2) Privacy: every open from a client that does not proxy images (Outlook desktop, many non-Gmail/non-Apple clients) sends the recipient's IP, user agent and open time to a third-party domain. No Set-Cookie header and no per-recipient token, so the third party cannot identify the recipient. (3) Weight and availability: the file is a 2126x655 PNG of about 95 KB shown in a 198x61 slot, and the image breaks if the partner site moves or blocks the path.
- **suggested_action:** Upload a resized copy (for example 396x122, 2x the slot) to the SendGrid image CDN the other brands use, then replace `partnerLogoUrl`. Keep `partnerLogoHeight: 61` if the aspect ratio is unchanged. Remove the "hotlinked from sweetjames.com" notes from the config comment and README/CHANGELOG once it is moved. This needs the user's SendGrid account, so the executor cannot do it.
- **resolved_by:** 

## FIND-SPRINT-012-8
- **source:** TASK-046 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** index.html:2305
- **description:** `buildReferralMjml` renders each `r.signatureLines` entry as its own `richTextToMjText` call, so each line becomes a separate `<mj-text>` and compiles to a separate table row. The 32px bottom padding goes to whichever line is last, picked with `i === sigLines.length - 1`. Because `richTextToMjText` returns `''` for empty input, a config whose last entry is blank (e.g. `['A', '']`) loses the 32px gap before the divider, and the signature keeps only its 6px. That cannot happen with today's KP config. The per-line split is also heavier compiled HTML than the block needs.
- **suggested_action:** Make one call: `richTextToMjText(sigLines.map(l => `<p>${escapeHtml(l)}</p>`).join(''), tpl, { fontSize: '15px', color: c.muted, linkColor: c.muted, padding: '0 0 32px 0', blockMargin: 0, convertTypedBullets: false })`. With `blockMargin: 0` the visual result is the same, the index logic goes away, and blank entries no longer affect spacing. Base the signature `<mj-text>` padding on whether that result is non-empty rather than on `sigLines.length`. Combine this with FIND-SPRINT-012-6 if a `lineHeight` option is added.
- **resolved_by:** 
