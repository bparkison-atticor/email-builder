---
id: IDEA-010
type: FEATURE
status: answered
created: 2026-10-02T00:00:00Z
epics: [partner-newsletter]
slices:
  - title: "Ingest and unwrap partner HTML"
    description: "Add a Partner Newsletter mode with a paste/upload input for a full partner HTML file. Detect and unwrap an outer wrapper document (the sample is a full HTML doc nested in the <body> of a Dreamweaver 'Untitled Document' wrapper). Keep the partner HTML as a string and never convert it to MJML. All later transforms are string-level so Outlook conditional comments and VML are not re-serialized. Show the unwrapped result in the existing preview iframe."
    value_statement: "A marketer can load the partner file and see it render correctly, with no manual cleanup of the wrapper. Every later slice builds on this."
  - title: "KP header injection"
    description: "Compile the kpSweetJamesReferral header (KP logo | divider | 'In partnership with' + Sweet James logo, KP colors) as a standalone MJML fragment at 660px. The header is currently built inside buildReferralMjml (index.html:2278). Add one plain sentence saying KP is sharing the partner firm's newsletter. Splice it in after the hidden preheader divs and before <center>. If the anchor is not found, show a humanized error following the humanizeTemplateError convention (index.html:2691)."
    value_statement: "The email is clearly identified as coming from KP, which the partner's own file never does. This is the minimum for sending it from KP's account."
  - title: "Mailchimp artifact removal and KP footer swap"
    description: "Remove the 'View this email in your browser' us21.campaign-archive.com link, the 'Refer a Friend' us21.forward-to-friend.com link (it contains [UNIQID]), and the <!--MCE_TRACKING_PIXEL--> comment. Strip the mceFooterSection (copyright, opt-in text, SJ address, list-manage unsubscribe/preferences links). Insert the KP footer: Keller Postman LLC, 150 North Riverside Plaza, Suite 4100, Chicago, IL 60606; 'Our partner firm: Sweet James Accident Attorneys'; and {{{unsubscribe}}} via DEFAULT_UNSUBSCRIBE (index.html:1054). Keep the SJ attorney-advertising disclaimer paragraph verbatim."
    value_statement: "The output no longer contains broken Mailchimp merge tags or links to another firm's list. It carries a working SendGrid unsubscribe and KP's physical address, so it can be sent from KP's SendGrid account."
  - title: "UTM rewriting for allowlisted partner links"
    description: "For hrefs on allowlisted partner domains (sweetjames.com), set utm_source=kellerpostman_newsletter (overwrite any existing value and never duplicate the param) and utm_medium=email. Keep the partner's utm_campaign, filling it only if missing. Add an optional per-link utm_content label. Add tags to untagged allowlisted links (e.g. the 'Apply Today!' scholarship button). Leave other params untouched (e.g. cpc=y). Skip social/third-party domains (instagram, facebook, youtube, x, linkedin, tiktok), tel:, and mailto:. Rewrite hrefs inside <!--[if mso]> comments and VML v:roundrect href attributes as well, since each button or linked image appears twice. Handle & vs &amp; in hrefs."
    value_statement: "Sweet James's analytics credit KP-sourced traffic, which is the commercial reason for the partnership. KP's own click data comes from SendGrid click tracking."
  - title: "Link report before copy"
    description: "Show a table of every link before the marketer copies. Each row has the before and after URL and a status or skip reason (rewritten, social, phone, mailto, removed: Mailchimp). Wire it into the existing Copy HTML flow (copyBtn, index.html:5847)."
    value_statement: "The marketer can verify the rewrite and the artifact removal at a glance instead of trusting it. This is the main safeguard on a send-to-list workflow."
  - title: "Source-file lint flags"
    description: "Non-blocking warnings on the partner source: image hosted on a dev storage bucket (sawa-dev-2-storage-bucket.storage.googleapis.com, the footer logo), generic https://tiktok.com link, UTM campaign month mismatch (Sep26 in an October issue), and double slash in a URL path (sweet-james-scholarship-2026//?utm...)."
    value_statement: "Catches partner-side mistakes before they reach KP's list, so the marketer can ask the partner to fix them."
  - title: "Docs and fixtures"
    description: "Save the Sweet James sample as a fixture. It is not in the repo, so a planner must obtain SJ-Newsletter-100126.html from the user. Add self-tests (the app has a Ctrl+Shift+T self-test area around index.html:4600) covering unwrap, anchor failure, footer swap, and UTM edge cases. Add a dated CHANGELOG.md entry and update the ARCHITECTURE.md Major Components bullets in the same commit, per CLAUDE.md."
    value_statement: "Meets the repo's same-commit documentation rule and guards the fragile string splicing against regressions."
open_questions:
  - question: "Are both firms' attorney-advertising disclaimers required in the KP-sent version, or only the SJ one that is kept verbatim?"
    context: "KP is the sender, but the content is SJ's advertising. This is an external compliance question, not a code decision. The footer slice keeps the SJ disclaimer and adds KP's address and partner line, but a KP disclaimer may also be required. The answer determines the footer template."
    candidates:
      - "SJ disclaimer only (verbatim), plus the KP address/partner line"
      - "Both SJ and KP disclaimers"
      - "Blocked on compliance sign-off; make the KP disclaimer an editable footer field defaulting to empty"
    answer: "SJ disclaimer only (verbatim), plus the KP address/partner line"
  - question: "What utm_campaign value should be filled when an allowlisted link has none?"
    context: "The brief keeps the partner's existing utm_campaign and fills it only if missing. The fill value is undecided, and it affects how the partner's analytics group KP traffic."
    candidates:
      - "A fixed string such as kp_partner_newsletter"
      - "Derived from the partner and issue date (e.g. sweetjames_newsletter_oct26)"
      - "Reuse the most common utm_campaign found in the file's other links"
      - "A marketer-entered field in the UI, required when any link is missing one"
    answer: "kellerpostman_newsletter (fixed string; same value as utm_source). User answered tentatively (\"I think\")."
  - question: "Should the partner allowlist and header/footer config be generic (a partner config object) or hardcoded for Sweet James?"
    context: "Sweet James is the first case, but a second partner would otherwise need code changes. The existing templates map holds brand entries with layout and unsubscribeHtml. A generic config adds structure now, and a hardcoded version is simpler but needs a refactor later."
    candidates:
      - "Hardcode Sweet James now; refactor when a second partner appears"
      - "A small partner config object (name, domains, logo, disclaimer, address) with Sweet James as the first entry"
      - "Partner config entries live alongside templates and appear in the template picker"
    answer: "Hardcode Sweet James now; refactor when a second partner appears"
  - question: "What labeling scheme should utm_content use per link?"
    context: "utm_content is optional per the brief. A scheme is needed to tell links apart in the partner's analytics (e.g. the header link vs the scholarship button vs inline text links)."
    candidates:
      - "Omit utm_content entirely"
      - "Positional (link_01, link_02, ...)"
      - "Derived from link text or image alt (e.g. apply_today)"
      - "Derived from the nearest section heading in the newsletter"
    answer: "Derived from the nearest section heading in the newsletter"
assumptions:
  - assumption: "The sample file's structure (wrapper doc, hidden preheader divs, <center> anchor, mceFooterSection class) is representative of future monthly Sweet James exports."
    confidence: medium
    validation: "Only one sample exists and it is not in the repo. Obtain it and ideally one or two prior months to check that the anchors are stable."
  - assumption: "MJML compiled standalone for the header fragment (mjml-browser 4.15.3, imported at index.html:925) produces table-based HTML that can be spliced into the partner document without CSS conflicts. The header fragment's own head/styles must be reduced or inlined."
    confidence: medium
    validation: "Prototype: compile the header and inspect the output for a full <html> document that needs body-fragment extraction. Check rendering in the preview iframe."
  - assumption: "The header can be reused by refactoring buildReferralMjml (index.html:2278) or extracting its header section, without changing output for the existing kpSweetJamesReferral template."
    confidence: medium
    validation: "Read buildReferralMjml and compare output before and after extraction. The existing self-tests around index.html:4604 cover the template."
  - assumption: "Copy flow can be reused: the app has a lastHtml/copyBtn flow (index.html:5847) built around the MJML pipeline, and Partner Newsletter mode will need its own state and mode switch that bypasses buildMjml()."
    confidence: medium
    validation: "Read render() and the copy handler to see how much is coupled to the form-driven path."
  - assumption: "{{{unsubscribe}}} is resolved by SendGrid at send time and is treated as a valid resolving token by the app's existing Handlebars preview and validation logic."
    confidence: high
    validation: "index.html:2944 and ~4799 already treat the triple-brace token as resolving."
  - assumption: "Partner HTML is trusted enough to preview in a sandboxed iframe, and string-level regex or DOMParser-based href discovery is sufficient. DOMParser must not be used to re-serialize the output, since that would rewrite conditional comments."
    confidence: medium
    validation: "Use DOMParser or regex only to locate hrefs, and apply edits by offset or targeted replace on the original string. Test with the fixture's mso and VML blocks."
  - assumption: "No existing code deals with partner or third-party HTML ingestion, so this is a new mode rather than an extension of the template/form flow."
    confidence: high
    validation: "Grep showed only brand templates in the templates map (index.html ~1054-1400) and the referral builder."
research_recommendation: not_needed
research_rationale: "Work is string manipulation and reuse of the existing MJML and referral header code, and the open questions are compliance and business decisions that research can't settle."
---

# IDEA-010: KP + Partner Newsletter Mode (Sweet James First)

## Raw Input

Take a full partner-firm newsletter HTML file (first case: Sweet James monthly newsletter, exported from Mailchimp; sample file "SJ-Newsletter-100126.html" was pasted into chat but is NOT in the repo) and produce a SendGrid-ready version sent from Keller Postman's own SendGrid account to KP's list. Settled decisions: paste/upload full HTML and unwrap the outer wrapper if present; do not convert to MJML and splice at string level; reuse the kpSweetJamesReferral header compiled standalone at 660px plus a sentence explaining KP is sharing the partner newsletter, inserted after the hidden preheader divs and before <center>, with a humanized error if the anchor is missing; strip the Mailchimp footer and insert the KP footer with {{{unsubscribe}}} while keeping the SJ attorney-advertising disclaimer verbatim; remove the Mailchimp view-in-browser link, forward-to-friend link, and tracking pixel comment; rewrite UTMs on allowlisted partner domains only (utm_source=kellerpostman_newsletter overwrite, utm_medium=email, keep partner utm_campaign, optional utm_content, add tags to untagged links, preserve other params, skip social/tel/mailto, rewrite inside mso conditionals and VML, handle &amp;); no phone-number swap; link report UI before copy; optional lint flags; ship with CHANGELOG and ARCHITECTURE updates.

## Grounding

- `index.html` is the whole app. MJML compile uses `mjml2html` from `https://esm.sh/mjml-browser@4.15.3` (line 925). Call sites include 4401 (`compileReferral`) and 5412.
- `templates.kpSweetJamesReferral` (index.html:1207): `layout: 'referral'`, KP colors, `unsubscribeHtml: DEFAULT_UNSUBSCRIBE`. It has no CTA, callout, or steps.
- `buildReferralMjml(tpl, content)` (index.html:2278) builds the referral layout, including the KP | divider | Sweet James header to extract and reuse at 660px.
- `DEFAULT_UNSUBSCRIBE` (index.html:1054) is `<a href="{{{unsubscribe}}}" ...>Unsubscribe</a>`. Triple-brace tokens are treated as resolving at ~2944 and ~4799.
- `humanizeTemplateError` (index.html:2691) is the required pattern for user-facing errors (CLAUDE.md convention).
- Copy flow: `els.copyBtn` (index.html:1442, button at 840, click handler 5847), `lastHtml`, clipboard write at ~5955. The preview render pipeline uses srcdoc with transform helpers (see IDEA-007 notes on `applyTestData`/`applyDarkMode`).
- Self-tests exist in index.html (kpSweetJamesReferral check at ~4604-4624, the Ctrl+Shift+T area), to be extended.
- Docs: CHANGELOG.md, ARCHITECTURE.md, CODE-PATTERNS.md (Documentation Conventions) must be updated in the same commit.
- Existing idea format reference: `.soloflow/active/ideas/IDEA-007.md`.
- Fixture gap: the sample SJ-Newsletter-100126.html is not in the repo and must be provided by the user.

## Slices

1. Ingest and unwrap partner HTML. Paste/upload, wrapper detection, string-only handling, preview.
2. KP header injection. Extract the referral header, compile at 660px, add the explanatory sentence, insert after the preheader divs and before <center>, with a humanized error if the anchor is missing.
3. Mailchimp artifact removal and KP footer swap. Remove the three Mailchimp artifacts and the mceFooterSection, insert the KP footer with {{{unsubscribe}}}, keep the SJ disclaimer verbatim.
4. UTM rewriting for allowlisted partner links. Rules as in the frontmatter, including mso and VML hrefs and &amp; handling.
5. Link report before copy. Before to after with status or skip reason for each link.
6. Source-file lint flags. Dev bucket image, generic tiktok link, campaign month mismatch, double slash path.
7. Docs and fixtures. Fixture, self-tests, CHANGELOG, ARCHITECTURE.

Settled and not open: no tel: number swap (phone calls untracked for now); the conversion approach (string-level, no MJML conversion); the header and footer content; the allowlisted domain for the first case (sweetjames.com).

## Open Questions

1. Are both firms' attorney-advertising disclaimers required? (External compliance question. Candidates: SJ only; both; editable KP disclaimer field defaulting to empty pending sign-off.)
   **Answer:** SJ disclaimer only (verbatim), plus the KP address/partner line.
2. What utm_campaign value should be filled when a link has none? (Fixed string; derived from partner and date; most common value in file; marketer-entered.)
   **Answer:** kellerpostman_newsletter (fixed string; same as utm_source). Tentative ("I think").
3. Should the partner allowlist and header/footer config be generic or hardcoded for Sweet James? (Hardcode now; small partner config object; config entries in the template picker.)
   **Answer:** Hardcode Sweet James now; refactor when a second partner appears.
4. What utm_content labeling scheme should be used? (None; positional; from link text or alt; from nearest section heading.)
   **Answer:** Derived from the nearest section heading in the newsletter.

## Assumptions

- Sample structure is representative of future monthly exports (medium). Validate with prior months' files.
- Standalone MJML header output can be spliced into partner HTML without style conflicts (medium). Prototype and inspect.
- The referral header can be extracted from buildReferralMjml without changing existing output (medium). Compare before and after; existing self-tests cover it.
- Partner Newsletter mode needs its own state and bypasses buildMjml() but can reuse the copy flow (medium). Read render() and the copy handler.
- {{{unsubscribe}}} resolves at send time and is recognized by app validation (high). Confirmed at index.html ~2944 and ~4799.
- Locating hrefs via regex or DOMParser is fine as long as edits are applied to the original string and nothing is re-serialized (medium). Test against the fixture's mso and VML blocks.
- No existing ingestion path for third-party HTML exists; this is a new mode (high). Confirmed by search of the templates map and builders.
