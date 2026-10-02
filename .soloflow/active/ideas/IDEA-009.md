---
id: IDEA-009
type: FEATURE
status: answered
created: 2026-10-02T00:00:00Z
epics: [referral-templates]
slices:
  - title: "Optional callout and steps in the referral layout"
    description: "Split #referralSeg into a Callout segment and a Steps segment, each with its own display toggle built with the shared createModuleToggle() factory, wired the same way as ctaToggle/promoToggle (onChange collapses the segment body + scheduleRender; persisted under emailBuilder.module.callout / emailBuilder.module.steps; default on). buildReferralMjml omits the callout section / steps section when the corresponding toggle is off (state passed in via readReferralContent so the builder stays pure); referralAssetUrls skips step icons when steps are off or absent. With both toggles on, ndcWkReferral renders exactly as today. Raise PROD_NEEDLE_FLOORS[\"createModuleToggle('\"] from 4 to 6."
    value_statement: "The referral layout currently renders callout and steps unconditionally and assumes r.stepIcons exists. Without this change, a body-only referral template cannot exist. It also unblocks other body-only co-branded emails."
  - title: "KP x Sweet James body-only referral template"
    description: "Add a new templates entry cloned from ndcWkReferral, with Keller Postman as the sender brand and Sweet James as the partner. The header is co-branded (KP logo, 'In partnership with' label, Sweet James logo). The body is text copy only. The footer is KP-specific. The callout and steps are switched off. The entry is registered in the template picker, with REPLACE_ placeholder assets until real ones are supplied."
    value_statement: "Delivers the marketer-facing result the user asked for: a KP/Sweet James email where they only write body copy."
  - title: "Test coverage, docs and Mac snapshot"
    description: "Extend test harness Section 18 with cases for the callout/steps-off path and the new template: zero MJML warnings, no CTA button, no CaseType merge field, no callout or steps markup, and the REPLACE_ placeholder warning. Add a dated CHANGELOG.md entry, correct the ARCHITECTURE.md bullet for the referral layout, and refresh the EmailBuilder-Mac/index.html snapshot."
    value_statement: "Follows project conventions (behavior changes ship with docs in the same commit) and guards the existing NDC referral output against regression."
open_questions:
  - question: "How should the layout make the callout and steps optional?"
    context: "buildReferralMjml, readReferralContent, referralAssetUrls and applyTemplateLayout all assume callout and steps exist. The choice decides whether the existing NDC output is touched and how much shared code changes."
    candidates:
      - "Per-template flags inside the referral config (e.g. showCallout / showSteps, default true) on the existing 'referral' layout"
      - "A single flag such as bodyOnly: true that turns off both sections together"
      - "A new separate layout (e.g. 'referralBody') with its own builder function"
    answer: "Same way the Gmail Promo Tab and CTA have a display toggle — give the callout and the steps module a toggle using the same code (createModuleToggle)."
  - question: "Should the two body fields (above and below the callout) collapse into one?"
    context: "The referral form has 'body above callout' and 'body below / above sign-off' fields. With the callout gone, two fields are redundant. A single field changes the form, the content model and the saved-state shape in localStorage."
    candidates:
      - "One body field only; hide the second when the callout is off"
      - "Keep both fields as they are (above/below), relabelled for the body-only case"
      - "One body field, with the sign-off and signature as separate editable fields"
    answer: "One body field."
  - question: "Which logo assets and brand palette should the KP x Sweet James template use?"
    context: "No Sweet James asset exists in the repo. The existing kellerPostman asset is a 1875x469 wide banner, not a tight-cropped logo, so it may not suit the co-branded header. Colors could follow KP brand (#00b18b / #00183e / #20ce9c) or keep the NDC navy/gold."
    candidates:
      - "Use REPLACE_ placeholder URLs for both logos for now, and KP brand colors"
      - "User supplies both logo files or URLs now, and KP brand colors"
      - "Reuse the existing kellerPostman banner for the KP side, a Sweet James placeholder, and KP brand colors"
    answer: "User supplies both logos; KP brand colors."
  - question: "What footer/disclosure content, signature and display name should the template use?"
    context: "The ndcWkReferral disclosureHtml is an NDC-specific referral footer. A KP version needs a legal entity, address and possibly a partner-firm line. The template display name also affects picker ordering and naming."
    candidates:
      - "KP address (150 North Riverside Plaza, Suite 4100, Chicago, IL 60606) plus an 'Our partner firm: Sweet James' line; name 'Keller Postman (KP) - ENG - Referral'"
      - "KP address only, no partner line in the footer; name 'KP Sweet James - ENG - Referral'"
      - "User supplies exact footer and signature text"
    answer: "KP address (150 North Riverside Plaza, Suite 4100, Chicago, IL 60606) plus an 'Our partner firm: Sweet James' line; name 'Keller Postman (KP) - ENG - Referral'."
assumptions:
  - assumption: "The template is a new templates entry that reuses layout 'referral'. It does not replace or modify ndcWkReferral."
    confidence: high
    validation: "Confirm with user. The brief says 'cloning'."
  - assumption: "No CTA button is needed. The referral layout already hides the CTA segment."
    confidence: high
    validation: "Check applyTemplateLayout (index.html ~5259) and test Section 18 (~4275-4296)."
  - assumption: "The footer should not contain a {{CaseType.*}} merge field, matching the existing referral test."
    confidence: medium
    validation: "Section 18 asserts this for ndcWkReferral. Confirm the same applies to KP."
  - assumption: "Language is English only, per the '- ENG -' naming pattern of existing templates."
    confidence: medium
    validation: "Check template naming in the templates object and confirm with user."
  - assumption: "Signoff and signature text default to a KP-appropriate value, to be confirmed or edited by the user."
    confidence: low
    validation: "User confirmation."
  - assumption: "Existing ndcWkReferral output must stay byte-identical after the layout change."
    confidence: medium
    validation: "Compare compiled MJML before and after. Run the Ctrl+Shift+T harness."
  - assumption: "The EmailBuilder-Mac/index.html snapshot is refreshed manually as part of this work, per CLAUDE.md."
    confidence: high
    validation: "CLAUDE.md Layout section."
  - assumption: "The callout/steps toggles are marketer-controlled and persisted globally (like CTA/Promo), not per template. The KP template carries no callout/steps defaults; whether picking it should force both toggles off is for the planner to settle."
    confidence: low
    validation: "Confirm during /sf:planner."
  - assumption: "'One body field' means: when callout and steps are both off, the second body editor is hidden and the email renders a single body block before the sign-off. With either module on, both body fields remain (needed for NDC)."
    confidence: medium
    validation: "Confirm during /sf:planner."
  - assumption: "Adding two persisted toggles adds localStorage keys, so CHANGELOG.md and ARCHITECTURE.md Data Model must be updated in the same commit."
    confidence: high
    validation: "CLAUDE.md Conventions."
  - assumption: "Execution of slice 2 is blocked until the user supplies hosted KP and Sweet James logo URLs (tight-cropped for the 260x83 / 198x49 header slots)."
    confidence: high
    validation: "User supplies assets."
research_recommendation: not_needed
research_rationale: "All open questions are answerable from the codebase or by the user. The work follows an existing in-repo pattern, with no external library or API knowledge needed."
---

# KP x Sweet James body-only referral template

## Raw Input

"cloning the NDC WK Referral template. I want Keller Postman in partnership with Sweet James. We're reducing it to only be the body text copy. can remove the callout and steps section."

## Grounding

Verified by search in `index.html`:
- `templates.ndcWkReferral` at line 1089, `layout: 'referral'`. It carries the `referral` config: colors, logo and partner logo URLs and alt text, partnerLabel, calloutEyebrow, stepsHeading, stepIcons, signoff, signature and defaults. The disclosureHtml is a referral footer with no CaseType merge field.
- `referralAssetUrls(r)` at line 2139. It assumes `r.stepIcons` exists.
- `readReferralContent()` at line 2145. It reads the callout and steps DOM fields.
- `buildReferralMjml(tpl, content)` at line 2179. It is pure and renders the header, body above, callout, steps, body below with signoff and signature, and the footer, unconditionally.
- `#referralSeg` form segment at line 689 (hidden by default).
- `applyTemplateLayout()` at line 5259 and `seedReferralDefaults()` at line 5271.
- Test harness Section 18 at ~line 4275, which uses `templates.ndcWkReferral` (lines 4279-4296).
- A search for "Sweet James" across the repo returned 0 matches. No Sweet James asset or entry exists.
- Existing KP entries are `kellerPostman` (transactional, wide banner image) and `kellerPostmanLead` (promotional, HTML text banner).

Project conventions from CLAUDE.md: a dated CHANGELOG.md entry and a corrected ARCHITECTURE.md bullet ship in the same commit. The EmailBuilder-Mac/ snapshot is refreshed manually.

## Slices

1. **Optional callout and steps in the referral layout.** Split `#referralSeg` into Callout and Steps segments, each with a `createModuleToggle()` display toggle wired like `ctaToggle` / `promoToggle` (index.html ~5281-5296). The builder omits each section when its toggle is off. NDC output is unchanged with both on.
2. **KP x Sweet James body-only referral template.** New templates entry with a co-branded header, text-only body, KP footer, and callout and steps off. Placeholder assets until real ones are supplied.
3. **Tests, docs and Mac snapshot.** Extend Section 18, add a CHANGELOG entry, fix the ARCHITECTURE bullet, and refresh EmailBuilder-Mac/index.html.

## Open Questions

1. How should the layout make the callout and steps optional?
   **Answer:** Same way the Gmail Promo Tab and CTA have a display toggle — give the callout and the steps module a toggle using the same code (createModuleToggle).
2. Should the two body fields (above and below the callout) collapse into one?
   **Answer:** One body field.
3. Which logo assets and brand palette should the KP x Sweet James template use?
   **Answer:** User supplies both logos; KP brand colors.
4. What footer/disclosure content, signature and display name should the template use?
   **Answer:** KP address plus an 'Our partner firm: Sweet James' line; name 'Keller Postman (KP) - ENG - Referral'.

## Assumptions

- New entry reusing layout `referral`, with ndcWkReferral left alone (high). Confirm with user.
- No CTA needed (high). Check applyTemplateLayout and Section 18.
- No `{{CaseType.*}}` merge field in the footer (medium). Section 18 asserts this for NDC.
- English only (medium). Check naming and confirm with user.
- Signoff and signature default to KP-appropriate text, to be edited by the user (low). Needs user confirmation.
- NDC output unchanged after the refactor (medium). Compare compiled MJML and run the Ctrl+Shift+T harness.
- Mac snapshot refreshed manually (high). See CLAUDE.md.
