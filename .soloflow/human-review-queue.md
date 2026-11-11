---
pending_count: 12
buckets:
  decisions: 3
  actions: 0
  testing: 9
  deferred_visual: 0
items: []
---
# Human Review Queue

## Decisions

- task: TASK-040
  type: integration_finding
  bucket: decisions
  level: goal_backward
  severity: medium
  sprint: SPRINT-010
  source: sprint-verifier (SPRINT-010 integration seam probe b)
  action: "Scope call: decide whether TASK-040 counts as delivered. attributeTemplateError never attributes unclosed-block errors for realistic token lengths, so the shipped banner still reads the neutral 'Template: ...' for the most common real error shape. Choose one: (a) accept as-is (the fallback is correct, just unhelpful), (b) queue a follow-up task to make attribution fire on real messages, or (c) reopen TASK-040."
  evidence: "Handlebars truncates its parse-error source excerpt to roughly 20-23 chars ending at the error position. Any source longer than that loses its leading '{{'. '{{#if Client.FirstName}}' is 24 chars, as is essentially every token in the shipped brand templates. attributeTemplateError's needle regex at index.html:2183 requires a literal '{{', so it returns null and falls through to the neutral 'Template' at index.html:2184. Short synthetic tokens ({{#if x}}) fit inside the excerpt and attribute correctly, which is why TASK-040's harness fixture and its live probes stayed green all sprint."
  not_a_regression: "Confirmed non-regression. Pre-sprint, humanizeTemplateError took no field argument and every banner read 'Template: ...'. Post-TASK-040 an unclosed-block error on a realistic token reads 'Template: ...' too, byte-identical to base behavior. The change is a strict superset: some error shapes now attribute correctly, none got worse. The failure mode is a neutral decline, never a wrong-field pointer, which matches the function's documented deliberately-biased-toward-giving-up contract. The shipped docs, corrected during TASK-040's verify round, do not overpromise."
  suggested_action: "Parse the truncated excerpt tail: match a partial token suffix and search the fields by suffix rather than requiring the leading '{{'. Alternatively, extract the block name from the 'Expecting' line, which names the unclosed block. Whichever is chosen, build the fixtures from messages a real Handlebars compile actually emits rather than hand-written strings."
  related_findings: "FIND-SPRINT-010-24 (real unclosed blocks are EOF-shaped; the CLOSE_BLOCK branch is dead, high), FIND-SPRINT-010-26 (synthetic fixture strings mask real message shapes). All three share the root cause and should be weighed together."
  verification_ref: .soloflow/active/sprint-verification.md

- task: TASK-076
  type: HUMAN_NEEDED
  bucket: decisions
  plan_ref: .soloflow/active/plans/TASK-076-plan.md
  severity: high
  verdict_notes: "STUCK after 3 executor retries (4 verifier rounds). Committed code on the run branch is strictly safer than base (every change raw -> '#'; 0 of 1,162 snapshot hrefs change) but two gaps remain: (1) long-comment overlap bypass {{!--}}javascript:alert(1)//--}} with a verifier-tested one-line fix; (2) block helpers hide a prefix ({{#if false}}/{{/if}}javascript:alert(1)) - pre-existing, design decision needed. Full history: .soloflow/active/stuck/TASK-076-stuck.md"
  action: "Decide TASK-076's fate before merging the SPRINT-022 run branch: (a) keep the commits and queue a follow-up with the one-line long-comment fix plus a rule for block helpers (reject block tokens unless the stripped remainder starts with an allowlisted scheme / render-and-check / accept and document), (b) revert TASK-076's eight commits (1850816..6eea39f) before merge. TASK-077 depends on TASK-076 and stays blocked until it ships."

- task: TASK-078
  type: HUMAN_NEEDED
  bucket: decisions
  plan_ref: .soloflow/active/plans/TASK-078-plan.md
  severity: high
  verdict_notes: "All acceptance criteria met (Node stand-ins for Edge gates: fixture output identical base vs HEAD; 7 new harness rows pass, existing rows unchanged). But the plan's inline-run carry rule (js/partner.js:571-576) can silently truncate the legally required disclaimer: <td><strong>Attorney Advertising.</strong> Prior results do not guarantee a similar outcome. SweetJames.com</td> now carries only the <strong> lead-in with error ''; base carried the whole sentence. Same for <span>Attorney Advertising.</span><br><span>rest...</span>. Current Sweet James fixture unaffected (disclaimer is in <p><span>). Verifier repro: scratchpad v078/beh.mjs."
  action: "Choose: (a) accept the inline-carry risk as-is; (b) amend the plan to narrow the rule and re-execute - carry the element alone only when cell content outside it up to the nearest <br> or cell edge is visually empty, OR only when the element's own visible text extends beyond the matched phrase plus punctuation (both keep the new harness row passing); (c) revert to whole-cell carry and drop FIND-SPRINT-014-10 from this task. After deciding (if code unchanged), run locally: node scripts/golden/golden.mjs check (expect 'Golden check clean.', partner--sj-fixture byte-identical) and node scripts/golden/golden.mjs harness (expect fail 0, skip 0, total = previous + 7). TASK-078 commits on the run branch: 7fc71cd, 9477c36, 84b5f5c, e6acf15, 0284785."

## Actions

_No items._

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

## Deferred Visual

_No items._
