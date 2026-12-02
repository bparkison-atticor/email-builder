---
pending_count: 19
buckets:
  decisions: 0
  actions: 1
  testing: 18
  deferred_visual: 0
items: []
---
# Human Review Queue

## Decisions

_No items._

## Actions

- task: TASK-105
  type: action_required
  bucket: actions
  plan_ref: .soloflow/active/plans/TASK-105-plan.md
  action: "After the uncommitted js/templates.js work (new SJ turn-down / WK ESP v2 templates) is committed and its snapshots captured, run `node scripts/golden/golden.mjs check` (needs Edge + internet) and confirm it reports no drift. It could not be run cleanly for TASK-105 because the dirty templates.js changes the picker form.html and adds untracked snapshot dirs; the committed TASK-105 snapshot diff was independently verified to be token-only."
  blocked_checks:
    - "Golden snapshots change only by the new style tokens: golden.mjs check passes after re-capture"
  level: requirements
  severity: low

## Testing

- task: TASK-018
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/gmail-promo-annotations/TASK-018-plan.md
  action: "In the running app (the Ctrl+Shift+T harness covers serializePromoCard in isolation, but NOT the live mjml2html compile). Toggle the Gmail Promo Tab on, fill a valid headline + https image URL + https destination URL, Copy HTML / open the raw-HTML modal, and confirm the <head> contains exactly one <script type=application/ld+json> PromotionCard block that JSON.parse succeeds on — i.e. MJML passed the mj-raw content through verbatim without re-indenting or HTML-escaping the u003c sequence."
  blocked_checks:
    - "AC#1 end-to-end: JSON-LD mj-raw survives mjml2html compile intact and parseable in compiled <head>"
  level: goal_backward
  severity: medium

- task: TASK-020
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/TASK-020-plan.md
  action: "Open index.html in a browser; confirm a template renders in the preview and the Gmail Promo Tab toggle is interactive, then run the in-browser harness (Ctrl+Shift+T) and confirm Section 7 (script-not-truncated guard) shows three PASS rows."
  blocked_checks:
    - AC1 user-visible render + interactive toggle
    - Section 7 guard live execution
  level: requirements
  severity: low

- task: TASK-034
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/harness-hygiene/TASK-034-plan.md
  action: "Serve over http:// (python -m http.server 8080 --bind 127.0.0.1). (a) Click into the page body, press Ctrl+Shift+T, run document.activeElement.id in the console -- expect testHarnessClose; then press the letter a and confirm the preview iframe is unchanged and #ctaMicrocopyCount still reads 0. (b) Before opening the harness, open the link dialog from a body editor, pick the URL link type, type 9995551234, press Escape; then Ctrl+Shift+T; then reopen the link dialog and confirm linkDestination.value is still 9995551234 and the url [data-link-type] button is still active (not phone/empty). (c) Open the link dialog and press Escape within 50ms -- focus must NOT jump into #linkDestination. (d) Confirm every row in every harness section reads PASS."
  blocked_checks:
    - "AC1 live focus lands on #testHarnessClose after Ctrl+Shift+T"
    - AC2 live round-trip of linkDestination.value and the active link-type button
    - AC3 live Escape-within-50ms focus-timer cancellation
    - "AC5 every harness row PASS over http://"
  level: requirements
  severity: high

- task: TASK-034
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/harness-hygiene/TASK-034-plan.md
  action: "Red/green sensitivity check for the reworked guard (plan step 5). Temporarily edit the toolbar-override loop (grep `Toolbar override`, index.html line 1375) to [bodyAboveQuill, bodyBelowQuill].forEach(...), reload, press Ctrl+Shift+T, and confirm the MICROCOPY_DOM_GUARDS row labelled \"Toolbar-handler loop wires the link button to ctaMicrocopyQuill...\" reads FAIL (note: the plan calls this the 4th row; it is the 5th/last entry in the MICROCOPY_DOM_GUARDS array). Revert the edit and confirm it reads PASS again. Verifier proved the FAIL side statically -- Quill 2 ships a default handlers.link that dereferences this.quill, which throws when called bare, and renderPredicateFixtures catches the throw and renders FAIL -- but the live green-after-revert half was not observed."
  blocked_checks:
    - "AC4 guard still reddens when ctaMicrocopyQuill is dropped from the toolbar-override loop, and greens again after revert"
  level: requirements
  severity: medium

- task: TASK-041
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/TASK-041-plan.md
  action: "Serve the app over http:// (python -m http.server 8080 --bind 127.0.0.1), open it, press Ctrl+Shift+T, and confirm every row in every section reads PASS. In particular check: the three new STORAGE_HARDENING_FIXTURES rows under \"Module toggle factory - persistence opt-out\" (labels starting readStoredValue: / writeStoredValue:), probes A/B/C, the Section 3 clearPromoFields localStorage snapshot row, and the Documentation anchor drift guard section (including the new CODE-PATTERNS.md -> function readStoredValue and readStoredValue( rows). After closing the harness, confirm the #testDataHint text and test-data textarea look unchanged (fixture 3 restores them). Verifier ran all six Section 11 rows in a node vm with a stub DOM/Storage (all PASS, unguarded-helper mutation turns all three new rows red) and simulated the anchor guard (0 missing anchors), but a real browser run was not possible."
  blocked_checks:
    - A browser that throws on localStorage.getItem still boots the app fully (three new rows PASS live)
    - Every other harness row still reads PASS
    - Anchor drift guard section is green
  level: requirements
  severity: high

- task: TASK-041
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/TASK-041-plan.md
  action: "Check that persistence still works normally (plan Verification steps 4-5). With the app served over http://: (a) turn the CTA toggle off and reload; it should stay off. (b) Turn Dark mode on and reload; it should come back off (persist: false). (c) Type into the test-data JSON textarea and reload; the edit should survive. This shows that routing through readStoredValue/writeStoredValue did not break normal persistence."
  blocked_checks:
    - "Happy path intact: toggle states and test-data edits survive a reload"
  level: goal_backward
  severity: medium

- task: TASK-048
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/partner-newsletter/TASK-048-plan.md
  action: "Send the partner output (Partner newsletter mode, upload fixtures/SJ-Newsletter-100126.html, Copy HTML) as a SendGrid test to an Outlook desktop (Windows) inbox and an iPhone (390px-wide) mail app. Confirm (a) no visible seam or gap between the white KP header and the Sweet James layout in Outlook, and (b) how the In partnership with label wraps on the phone (after the 11px/1px fix, headless Chrome wraps cleanly at 360-414px; only 320px still splits mid-word, FIND-SPRINT-014-7). Extended by TASK-049 (plan_ref .soloflow/active/plans/partner-newsletter/TASK-049-plan.md), in the same test send: (c) the KP footer sits after the last </center>, outside the Sweet James wrapper, so it renders as a white full-width band. Confirm in both clients that the change from SJ's gray gutters to the white footer reads as intended and leaves no stray gap or colored band between them. (d) The SJ attorney-advertising disclaimer is carried verbatim at its original 8px size. Confirm it is legible on the iPhone and in Outlook, or flag it for a compliance or legal decision on size. (e) In Outlook, confirm the Refer-a-Friend removal (the HTML link and its VML roundrect copy) and the Mailchimp footer removal leave no empty bordered box, orphan button outline, or black padding bar. (f) Confirm the footer's Unsubscribe link is a working SendGrid unsubscribe. Extended by TASK-050 (plan_ref .soloflow/active/plans/partner-newsletter/TASK-050-plan.md), in the same test send: Copy HTML now opens the \"Check links before copying\" report first; copy with the report's own Copy HTML button. (g) In Outlook desktop click the Outlook-only and VML button copies, and on the iPhone click the plain HTML copies, of several sweetjames.com links (header logo, Free Case Review, the scholarship Apply Today! button, Careers). Confirm that after SendGrid click tracking the landing URL still carries exactly one utm_source=kellerpostman_newsletter, utm_medium=email, a utm_campaign (Sep26, or kellerpostman_newsletter on Apply Today!) and a utm_content, and that cpc=y survives. (h) Confirm with Sweet James (or in their analytics) that these visits land under source kellerpostman_newsletter / medium email, and that mixing campaign values (Sep26 from the partner vs the provisional kellerpostman_newsletter fallback) in one send is acceptable for KP attribution. Extended by TASK-051 (plan_ref .soloflow/active/plans/partner-newsletter/TASK-051-plan.md), in the same test send: (i) the Sweet James logo near the bottom of the newsletter (image block b17, linked to sweetjames.com) is hosted on a development bucket (sawa-dev-2-storage-bucket.storage.googleapis.com). It is NOT removed with the Mailchimp footer, so it ships to KP subscribers; source lint flags it in the link report but does not block. Confirm it loads in both clients, and decide whether to send before Sweet James re-hosts it (FIND-SPRINT-014-21)."
  blocked_checks:
    - "Plan Lowest Confidence: Outlook desktop seam between the 660px header and the partner layout"
    - Real-client rendering of the KP header label on phones
    - "TASK-049: KP footer placement after </center> (white full-width vs SJ gray gutters) in Outlook and iPhone"
    - "TASK-049: legibility of the verbatim 8px SJ disclaimer in real clients"
    - "TASK-049: Outlook render of the Refer-a-Friend (HTML + VML) and mceFooterSection removals"
    - "TASK-050: UTM-tagged hrefs survive SendGrid click tracking in real clients (HTML, Outlook-only and VML copies)"
    - "TASK-050: KP-sourced visits are attributed in partner analytics (utm_source=kellerpostman_newsletter)"
    - "TASK-051: dev-bucket-hosted SJ logo (flagged by source lint, survives into the KP version) loads in real clients"
  level: goal_backward
  severity: medium

- task: TASK-052
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/TASK-052-plan.md
  action: "In the same SendGrid test send as the TASK-048 item (Partner newsletter mode, upload fixtures/SJ-Newsletter-100126.html, copy via the link report), open the email in Outlook desktop (Windows) and on an iPhone. Confirm (a) the area left and right of the KP header and KP footer is light gray (#f1f1f1) and continuous with the Sweet James gray, with the 660px header/footer columns white; if Outlook drops the div background the gutter falls back to white (pre-TASK-052 look; switch to the plan Rejected Alternative of a 100%-width bgcolor table if that is not acceptable). (b) The sharing-sentence note panel renders with its pale blue-gray tint, the 3px green left rule and Sweet James Accident Attorneys in bold. (c) The stacked green rules (header divider plus panel left rule) read acceptably. Note: TASK-048 item part (c) (white full-width footer band) is stale after this task."
  blocked_checks:
    - "Plan Lowest Confidence: Outlook desktop rendering of the spliced wrapper-div gray gutter"
    - Real-client rendering of the note panel (bgcolor + border-left on td) in Outlook and iPhone
  level: goal_backward
  severity: medium

- task: TASK-091
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/template-pickers/TASK-091-plan.md
  action: "Serve the app (Email Builder.bat, or python -m http.server 8080 --bind 127.0.0.1), open it in Edge and look at the new Tenant and Template pickers: the monogram square (size, colours), the two-line tenant trigger (name over \"N templates · Spanish line ...\"), the ENG/ESP pills (ESP accent-tinted), the tint on the selected row in both lists and the checkmark on the current tenant row. Confirm they look acceptable or note what the design pass should change. Behaviour (grouping, filters, empty rows, reset-on-open, storage) was verified headlessly; only the look is unchecked. TASK-092 adds harness rows for the behaviour."
  blocked_checks:
    - "AC8 visual: monogram/pill styling and selected-row tint strength in the served app"
  level: requirements
  severity: low

- task: TASK-095
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/safe-template-output/TASK-095-plan.md
  action: "In the running app (SendGrid template, e.g. Keller Postman, Test data OFF), type `Hello {{#if Client.FirstName}}there` in Body copy, click Copy HTML and then the View HTML modal Copy: confirm the message next to Copy HTML reads as plain English naming Body copy, stays about 8 s, does not wrap past ~5 lines in the 220px slot, the modal closes so the message is visible, and the clipboard is unchanged. Then add {{/if}} and confirm Copy succeeds."
  blocked_checks:
    - Copy-block message legibility at 220px and real button/modal click path (harness stubs the clipboard hook)
  level: goal_backward
  severity: low

- task: TASK-096
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/safe-template-output/TASK-096-plan.md
  action: "In the running app (Template mode, a SendGrid template): (1) select body text, open the link dialog, choose URL / variable, type www.example.com and click Apply: the modal must stay open, the field gets a red outline and the hint turns red with \"Enter a full https://… address or a variable name such as eligibilityLink.\" fully visible; typing clears it. (2) Apply {{eligibilityLink}} with a cursor-only selection: the inserted text reads eligibilityLink. (3) Turn the CTA on, pick URL variable, leave the destination empty and click Copy HTML: \"Add CTA link\" shows and the field is outlined; enter www.example.com and Copy: the normalizer message shows and fits next to the button."
  blocked_checks:
    - Visual presentation of the link-dialog refusal state and the CTA URL-variable Copy errors (class/text behaviour is harness-verified; legibility and layout of the longer messages are not)
  level: goal_backward
  severity: medium

- task: TASK-098
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/url-variable-library/TASK-098-plan.md
  action: "Serve the app (Email Builder.bat or python -m http.server 8080 --bind 127.0.0.1), scroll to the bottom of the form panel and confirm the Settings footer link sits below the Test data section with a border-top and is visible in partner mode too. Click it: the drawer should slide in as a full-height 520px panel on the right showing \"No settings yet.\" Press Escape, reopen and click the dimmed backdrop, reopen and click the x: each closes it and keyboard focus (visible outline) lands back on the Settings link. Tab once after opening to confirm focus stays sensible."
  blocked_checks:
    - Visual layout of the footer and settings drawer
    - Real keyboard focus feel on open/close (headless harness asserts document.activeElement only)
  level: goal_backward
  severity: low

- task: TASK-099
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/url-variable-library/TASK-099-plan.md
  action: "Open Settings > URL variables in the browser. (a) Click Import..., pick a file saved with Export: the list is replaced (confirm appears only if you have local changes). (b) Import a non-JSON or renamed .txt file: a plain-English \"URL variables file: ...\" message shows in red and the list is unchanged. (c) Check the drawer at its 520px width: rows, brand checkbox grid, add form and the Export/Import/Reset buttons are readable and nothing overflows. (d) Click into the Add name field, drag-select text and release the mouse over the dimmed backdrop: the drawer stays open; a plain click on the backdrop closes it."
  blocked_checks:
    - Import via real file picker + FileReader (plan Lowest Confidence Area)
    - Visual layout at 520px
    - Real-mouse drag-select from drawer input to backdrop
  level: goal_backward
  severity: medium

- task: TASK-100
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/url-variable-library/TASK-100-plan.md
  action: "Open the app at desktop width, enable the CTA module and confirm the three CTA type buttons (Phone, URL variable, Web address) fit on one row in the 420px form column without the labels wrapping or the icons clipping; then choose URL variable and confirm the #ctaVariable select matches the text-input styling, the Manage URL variables link sits under it, and after Copy with nothing chosen the select shows the red invalid border."
  blocked_checks:
    - "Plan step 2: seg-control fits three buttons in the 420px column (visual check; no CSS padding change was made)"
    - select.invalid styling renders like input.invalid
  level: requirements
  severity: low

- task: TASK-101
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/url-variable-library/TASK-101-plan.md
  action: "Serve the app (python -m http.server 8080 --bind 127.0.0.1), open it in Edge, put the cursor in Body copy, click the link toolbar button and choose URL / variable. (1) With the field empty press ArrowDown (or click the field twice): the suggestion list shows eligibilityLink with its label Eligibility link. #linkDestination carries autocomplete=\"off\"; if NO list appears, that attribute is suppressing it and the plan fallback applies (remove autocomplete in URL mode, restore it in Phone mode). (2) Type elig and pick the suggestion with Enter or a click: the field fills with eligibilityLink and the dialog stays open (Enter on the popup must not apply or close it); Apply then produces a {{eligibilityLink}} link. (3) Type https:// - free text is still accepted and Apply keeps it as typed. (4) With the popup open press Escape: note whether only the popup closes or the whole link dialog closes (the plan accepts either; a guard is optional). (5) Switch to Phone: no suggestions appear. (6) In Settings > URL variables add an entry tagged for another brand, close Settings, reopen the link dialog: it is absent; switch to that brand template and reopen: it is present. Optional: repeat (1) in Safari from the Mac bundle."
  blocked_checks:
    - "AC: Human check - the suggestion list appears in Edge"
    - "Goal-backward: picking a suggestion with Enter does not trigger an early apply; Escape behaviour with the popup open"
  level: requirements
  severity: high

- task: TASK-104
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/TASK-104-plan.md
  action: "Serve the app (python -m http.server 8080 --bind 127.0.0.1) and open it in Edge. On a cold page load click Copy proof image and paste into Teams or Outlook; the picture must match the preview for (a) a standard template on Desktop, (b) the same on Mobile, (c) Dark mode with the Gmail and the Outlook simulation, (d) Test data on, (e) a long lernerRoweNewsletter with several blocks (check nothing is cropped at the bottom and the background is right), and (f) a referral template (Google Fonts render, not fallback fonts). Then (g) set a newsletter article Image URL to an image on a host that sends no CORS headers: the copy must stop with the red An image from <host> message and the button shakes; (h) reload, go offline before the first click, click: the image tool could not be downloaded message shows; reconnect and click again without reloading: the copy succeeds. If (e) crops or loses the html background, the plan fallback is capturing doc.documentElement instead of doc.body in captureProofBlob (js/editor.js)."
  blocked_checks:
    - "MANUAL AC: clipboard PNG fidelity across Desktop / Mobile / Dark Gmail+Outlook / Test data / long newsletter / referral Google Fonts"
    - "MANUAL AC: non-CORS image host produces the humanized image-from-host message"
    - "MANUAL AC: offline first click shows library-load message; retry after reconnect succeeds without reload"
  level: requirements
  severity: high

- task: TASK-105
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/TASK-105-plan.md
  action: "Send a test of a Sweeney Merrigan letterhead template (e.g. sweeneyMerriganTransactional), one turndown, and one referral template (e.g. kpSweetJamesReferral) through SendGrid and open each in classic Outlook for Windows (not new Outlook, not a forwarded copy). Confirm the full header logo renders (no top crop), the referral partner logo and label render fully, and the header row height looks the same as before in Gmail/Apple Mail."
  blocked_checks:
    - Reproduction steps no longer trigger the bug (final classic-Outlook confirmation)
  level: requirements
  severity: high

- task: TASK-106
  type: action_required
  bucket: testing
  plan_ref: .soloflow/active/plans/TASK-106-plan.md
  action: "Send a test of the Sweeney Merrigan letterhead (e.g. sweeneyMerriganTransactional), one referral template (e.g. kpSweetJamesReferral) and lernerRoweNewsletter with a real hero, promo band and article images through SendGrid. Open each in classic Outlook for Windows (not new Outlook, not a forwarded copy). Confirm the header logos render at their designed width (SM logo about 200px, not ~279px), referral logos are not stretched, and the newsletter hero/promo/article images fill their column without overflow. Also check Gmail on a phone that the logos and newsletter images still shrink to fit the column."
  blocked_checks:
    - Fluid referralImage output sizes to its designed width in classic Outlook without changing browser rendering (real-client confirmation)
  level: requirements
  severity: high

## Deferred Visual

_No items._
