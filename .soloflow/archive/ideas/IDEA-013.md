---
id: IDEA-013
type: FEATURE
status: answered
created: 2026-10-13T00:00:00Z
epics: []
slices:
  - title: "SM-only footer branch in the letterhead builder"
    description: "Add an SM-specific footer path, selected by a new layout value with its own builder (per open question 1) that duplicates the shared head/header code of buildLetterheadMjml (index.html ~3835-3910). The card's last mj-section drops bottom padding (28px 32px 36px -> 28px 32px 0), the mj-wrapper gains border-bottom:5px solid ink, and the two canvas sections (tpl.unsubscribeHtml, tpl.disclosureHtml) are not emitted. lernerRoweV2 takes the unchanged path and must stay byte-for-byte identical."
    value_statement: "Delivers the new card structure (bottom bar, no cream-canvas footer) without touching LR v2, and gives the later slices somewhere to attach."
  - title: "Legal block inside the card (disclosure, sent-to/by, unsubscribe last)"
    description: "Inside the card, after the signature lines, emit the 28px red dash and then a left-aligned 11px muted sans legal block: lead-stage {{CaseType.FriendlyName}} disclosure, combined 'sent to {{Client.Email}} / sent by Sweeney Merrigan Law, LLP, 268 Summer Street, LL, Boston, MA 02210' paragraph, and {{{unsubscribe}}} as an ink-colored underlined link. The legal block supplies the 28px bottom padding. Content stays in the SM template config."
    value_statement: "Delivers the compliance content in its new location. This is the minimum viable footer: the email is complete and legally sound even without the badges or proof line."
  - title: "Rule, proof line and 'See case results' link"
    description: "Add the 1px #E6E2DC rule (with the MSO conditional table fallback from the snippet), the fixed serif proof line, and the fixed 'See case results' link (ink, no underline, 1px #EB150D bottom border) to https://www.sweeneymerrigan.com/about-our-law-firm/case-results/. Fixed in the SM config, with no form fields or toggle."
    value_statement: "Adds the firm's credibility copy and a conversion link as fixed brand content, independent of the badge images."
  - title: "'Recognized by' badge row"
    description: "Add a two-cell row: an 11px uppercase letter-spaced muted label on the left, and three 30px-tall right-aligned badge images (Best Lawyers, Super Lawyers, BBB A+ Accredited) on the right. Image URLs are hotlinked from sweeneymerrigan.com and held in the SM config so a later CDN swap is a config-only edit. Likely implemented as a raw nested table in mj-table or mj-raw, following the buildLetterheadHeaderTable pattern at ~3801."
    value_statement: "Delivers the visual social proof. It is the riskiest slice (images, Outlook rendering, hotlinks), so it is isolated and can ship or be deferred independently."
  - title: "Harness, docs and Mac snapshot"
    description: "Update Section 20b harness rows: the footer row at ~7088 currently asserts 'below the card on the canvas', and the row at ~7045 asserts the header logo is the only <img>. Add rows for the new structure, the badge images, and LR v2 byte-identity. Add a dated CHANGELOG.md entry, correct the ARCHITECTURE.md Major Components letterhead bullet (lines 25, 27), update README.md lines ~181-197. The EmailBuilder-Mac/index.html snapshot is refreshed at zip/release time, not in this change (per open question 6); note that in CHANGELOG."
    value_statement: "Required by project conventions (behavior changes ship with docs in the same commit). Keeps the anchor-drift guard and the harness green."
open_questions:
  - question: "How should the SM branch be selected inside buildLetterheadMjml?"
    context: "The user chose an SM-only hard fork, but the builder is shared. The selection mechanism determines how cleanly LR v2 stays byte-identical, and where the fixed footer content (proof line, link, badge URLs) lives."
    candidates:
      - "A new optional config object on templates.sweeneyMerrigan.letterhead (e.g. footer: {...}) whose presence switches the builder to the new footer path"
      - "A separate function buildSweeneyMerriganFooterMjml called from the builder when tpl.layout key matches"
      - "A new layout value (e.g. 'letterheadSM') with its own builder, duplicating the shared head/header code"
    answer: "New layout value with own builder — a new layout value (e.g. 'letterheadSM') with its own builder, duplicating the shared head/header code"
  - question: "Should the old tpl.unsubscribeHtml and tpl.disclosureHtml fields on the SM entry be kept, removed, or repurposed?"
    context: "The new footer no longer renders them as canvas sections. Leaving them in place may be dead config that misleads. Other code (e.g. the Unsubscribe/disclosure editing UI or harness) may still read them. Combined sent-to/by text and the ink-colored unsubscribe differ from DEFAULT_UNSUBSCRIBE."
    candidates:
      - "Remove them from the SM entry and put the new legal copy under the letterhead footer config"
      - "Keep disclosureHtml as the source for the lead-stage paragraph and add the new sent-to/by paragraph separately"
      - "Keep both fields untouched and unused, to minimize the diff"
    answer: "Remove them from the SM entry and put the new legal copy under the letterhead footer config"
  - question: "How should the badge images and the row behave in Outlook and with images blocked?"
    context: "The snippet gives width:auto with only height=30, which Outlook desktop may render at natural size when width is unspecified. The URLs are hotlinks and may fail or be blocked, leaving only alt text."
    candidates:
      - "Follow the snippet exactly (height only, width:auto) and accept the risk"
      - "Add explicit width attributes per badge computed from known aspect ratios"
      - "Add explicit widths plus alt-text styling so blocked images degrade gracefully"
    answer: "Explicit widths plus alt-text styling so blocked images degrade gracefully"
  - question: "Should the badge URLs flow through the existing placeholder/asset helpers (isPlaceholderAsset, referralImage)?"
    context: "The letterhead header uses REPLACE_-prefixed placeholder handling. The user said hotlink now and swap later, so real URLs are fixed, but a placeholder check would warn if someone sets a REPLACE_ value later."
    candidates:
      - "Treat the URLs as plain config strings with no placeholder handling"
      - "Run them through isPlaceholderAsset so a REPLACE_ value renders a visible placeholder like the header logo"
    answer: "Plain config strings with no placeholder handling"
  - question: "How is 'LR v2 byte-for-byte unchanged' verified?"
    context: "The existing harness row (~7196) asserts LR v2's footer matches the standard LR disclosure, but does not assert full-output identity."
    candidates:
      - "Add a harness row asserting key LR v2 footer markers are unchanged (cheap)"
      - "Add a harness row comparing LR v2 compiled MJML against a stored golden string"
      - "Manually diff LR v2 output before and after, with no new harness row"
    answer: "Manual before/after diff only, with no new harness row"
  - question: "Is the Mac bundle snapshot refreshed in this same change?"
    context: "CLAUDE.md says EmailBuilder-Mac/index.html is manually refreshed before zipping. The synthesis lists it, but timing relative to the commit is unconfirmed."
    candidates:
      - "Refresh it in the same commit"
      - "Refresh it only at zip/release time, and note this in CHANGELOG"
    answer: "Only at zip/release time; note this in CHANGELOG"
assumptions:
  - assumption: "The builder reads the SM footer content purely from the template config (no DOM input), so buildLetterheadMjml remains pure and only readLetterheadContent touches the DOM."
    confidence: high
    validation: "Read buildLetterheadMjml and readLetterheadContent (index.html ~3784-3910) to confirm no new form fields are needed."
  - assumption: "{{CaseType.FriendlyName}}, {{Client.Email}} and {{{unsubscribe}}} merge tags pass through MJML compilation and Handlebars as they do in the current SM disclosure."
    confidence: high
    validation: "Existing harness row at ~7088 already asserts these tags in the current footer; reuse that assertion style."
  - assumption: "The snippet's raw table markup can be reproduced with mj-table / mj-raw / mj-text inside the single mj-section without MJML warnings and without breaking the 480px .lh-pad media rule."
    confidence: medium
    validation: "Compile in the harness (zero-warning check like the LR v2 row at ~7170) and view the output in the browser at 600px and under 480px."
  - assumption: "The snippet's HTML is a rendering of MJML output, so the design can be matched by MJML components (padding, border-top/border-bottom on mj-wrapper) rather than needing a post-compile string transform."
    confidence: medium
    validation: "Check how mj-wrapper border-bottom compiles and compare against the snippet's outer td style."
  - assumption: "Changing mj-wrapper to add border-bottom only for SM does not affect LR v2 output, because the SM path is conditional."
    confidence: high
    validation: "Harness byte-identity check on LR v2 compiled output before and after."
  - assumption: "Other harness rows and code (e.g. the Section 20b rows, any footer editing UI, README claims) are the only consumers of SM's unsubscribeHtml/disclosureHtml."
    confidence: medium
    validation: "Grep for unsubscribeHtml and disclosureHtml across index.html and the docs before removing or ignoring them."
  - assumption: "The sweeneymerrigan.com image URLs are publicly reachable and render in email clients. They are only a temporary solution."
    confidence: low
    validation: "User confirmation, plus a manual send test. The snippet itself says to move them to the SendGrid CDN before sending."
  - assumption: "The 'Recognized by' row with a right-aligned nested table (align=right) renders acceptably in Outlook desktop and Gmail on narrow viewports."
    confidence: low
    validation: "Cannot be checked from the codebase. Needs a test send or Litmus-style check, and ideally a mobile-width check, since three 30px badges plus the label may be tight at 360px."
research_recommendation: not_needed
research_rationale: "The spec is a complete HTML snippet and the work follows existing letterhead builder patterns; remaining questions are design choices answerable by the user or codebase, with Outlook rendering verified by test send rather than research."
---

# Sweeney Merrigan "2c" Footer (SM-only)

## Raw Input

> I want to change the Sweeney Merrigan footer to resemble this code block
>
> (The user attached `footer-2c-snippet.html`, which is the reference snippet kept verbatim below and treated as the spec.)

Clarifications: (1) SM-only hard fork, LR v2 keeps the current builder path untouched. (2) Badge images hotlinked from sweeneymerrigan.com now, CDN swap later as a config edit. (3) Proof line and case-results link are fixed in the Sweeney Merrigan template config, like the signature block.

Canonical ask: replace the footer of the "Sweeney Merrigan (SM) - ENG - Promotional" template (`sweeneyMerrigan`, `layout: 'letterhead'`) so the compiled email matches the 2c snippet. The new footer continues inside the white card, below the unchanged sign-off and signature block, with the following parts.
- 1px `#E6E2DC` rule.
- "Recognized by" label with three 30px badges.
- Serif proof line.
- "See case results" link with a red underline border.
- 28px red dash.
- Left-aligned legal block, with the unsubscribe link last.
- 5px `#1A1818` bottom border on the card.
- No last-section bottom padding.
- No cream-canvas unsubscribe/disclosure sections.

## Reference snippet (`footer-2c-snippet.html`, verbatim)

```html
<!-- 2c footer: replaces everything from the sign-off block's closing through the end of the legal/unsubscribe sections.
     Table-based, inline styles, 600px, Outlook-safe. Badge images are hotlinked from sweeneymerrigan.com — upload them to the SendGrid CDN before sending. -->

<!-- Sign-off (unchanged; kept here so the footer attaches directly below it inside the white card) -->
<tr>
  <td align="left" style="font-size:0px;padding:8px 0 4px 0;word-break:break-word;">
    <div style="font-family:Georgia, 'Times New Roman', Times, serif;font-size:17px;line-height:1.55;text-align:left;color:#1A1818;">We look forward to helping you.</div>
  </td>
</tr>
<tr>
  <td align="left" style="font-size:0px;padding:0 0 4px 0;word-break:break-word;">
    <div style="font-family:Georgia, 'Times New Roman', Times, serif;font-size:20px;font-weight:700;line-height:1.3;text-align:left;color:#1A1818;">The Sweeney Merrigan Team</div>
  </td>
</tr>
<tr>
  <td align="left" style="font-size:0px;padding:0 0 2px 0;word-break:break-word;">
    <div style="font-family:Arial, Helvetica, sans-serif;font-size:14px;line-height:1.55;text-align:left;color:#6b6b6b;"><p style="margin:0;">Sweeney Merrigan Law, LLP</p></div>
  </td>
</tr>
<tr>
  <td align="left" style="font-size:0px;padding:0;word-break:break-word;">
    <div style="font-family:Arial, Helvetica, sans-serif;font-size:14px;line-height:1.55;text-align:left;color:#6b6b6b;"><p style="margin:0;"><a href="tel:6173919001" style="color:#6b6b6b;text-decoration:underline;">617-391-9001</a></p></div>
  </td>
</tr>

<!-- Rule -->
<tr>
  <td style="font-size:0px;padding:32px 0 20px 0;word-break:break-word;">
    <p style="border-top:solid 1px #E6E2DC;font-size:1px;margin:0px auto;width:100%;"></p>
    <!--[if mso | IE]><table align="center" border="0" cellpadding="0" cellspacing="0" style="border-top:solid 1px #E6E2DC;font-size:1px;margin:0px auto;width:536px;" role="presentation" width="536px"><tr><td style="height:0;line-height:0;">&nbsp;</td></tr></table><![endif]-->
  </td>
</tr>

<!-- Recognized by + badges -->
<tr>
  <td style="font-size:0px;padding:0;word-break:break-word;">
    <table border="0" cellpadding="0" cellspacing="0" role="presentation" width="100%" style="width:100%;">
      <tr>
        <td align="left" valign="middle" style="font-family:Arial, Helvetica, sans-serif;font-size:11px;line-height:1.4;letter-spacing:0.1em;text-transform:uppercase;color:#6b6b6b;white-space:nowrap;padding:0 16px 0 0;">Recognized by</td>
        <td align="right" valign="middle" style="padding:0;">
          <table border="0" cellpadding="0" cellspacing="0" role="presentation" align="right">
            <tr>
              <td valign="middle" style="padding:0 0 0 20px;"><img src="https://www.sweeneymerrigan.com/wp-content/uploads/2025/09/Best-Lawyers-Firm-Logos-300x91.jpg" alt="Best Lawyers" height="30" style="display:block;height:30px;width:auto;border:0;"></td>
              <td valign="middle" style="padding:0 0 0 20px;"><img src="https://www.sweeneymerrigan.com/wp-content/uploads/2025/09/big-Super-Lawyers-Mobile_1588086942-300x119.gif" alt="Super Lawyers" height="30" style="display:block;height:30px;width:auto;border:0;"></td>
              <td valign="middle" style="padding:0 0 0 20px;"><img src="https://www.sweeneymerrigan.com/wp-content/uploads/2025/09/BBB-A-Accreditted-Logo-copy-scaleds-300x92.jpg" alt="BBB A+ Accredited" height="30" style="display:block;height:30px;width:auto;border:0;"></td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </td>
</tr>

<!-- Proof line + link -->
<tr>
  <td align="left" style="font-size:0px;padding:18px 0 0 0;word-break:break-word;">
    <div style="font-family:Georgia, 'Times New Roman', Times, serif;font-size:15px;line-height:1.5;text-align:left;color:#1A1818;">Over $84 million recovered in a single case. 100+ years of combined experience. 250+ Google reviews.</div>
  </td>
</tr>
<tr>
  <td align="left" style="font-size:0px;padding:8px 0 0 0;word-break:break-word;">
    <div style="font-family:Arial, Helvetica, sans-serif;font-size:12px;line-height:1.4;text-align:left;"><a href="https://www.sweeneymerrigan.com/about-our-law-firm/case-results/" target="_blank" rel="noopener noreferrer" style="color:#1A1818;text-decoration:none;border-bottom:1px solid #EB150D;padding-bottom:1px;">See case results</a></div>
  </td>
</tr>

<!-- Red dash -->
<tr>
  <td align="left" style="font-size:0px;padding:28px 0 12px 0;word-break:break-word;">
    <table border="0" cellpadding="0" cellspacing="0" role="presentation" style="width:28px;" width="28">
      <tr><td style="border-top:2px solid #EB150D;height:0;line-height:0;font-size:0;">&nbsp;</td></tr>
    </table>
  </td>
</tr>

<!-- Legal -->
<tr>
  <td align="left" style="font-size:0px;padding:0 0 28px 0;word-break:break-word;">
    <div style="font-family:Arial, Helvetica, sans-serif;font-size:11px;line-height:1.6;text-align:left;color:#6b6b6b;">
      <p style="margin:0 0 6px 0;">You have received this email because you contacted Sweeney Merrigan to represent you in a potential {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
      <p style="margin:0 0 6px 0;">This message was sent to: {{Client.Email}}<br>This message was sent by: Sweeney Merrigan Law, LLP, 268 Summer Street, LL, Boston, MA 02210</p>
      <p style="margin:0;"><a href="{{{unsubscribe}}}" style="color:#1A1818;text-decoration:underline;">Unsubscribe</a></p>
    </div>
  </td>
</tr>

<!-- Bottom bar: add to the white card's outer <td> (the one with border-top:5px solid #1A1818) -->
<!-- style="border-top:5px solid #1A1818;border-bottom:5px solid #1A1818;..." -->
<!-- and change the card's last section padding from "28px 32px 36px 32px" to "28px 32px 0 32px" -->
<!-- then delete the two cream-background sections (Unsubscribe + legal) that followed the card. -->
```

## Grounding

Confirmed by search in `index.html`:
- `templates.lernerRoweV2` at line 1535 and `templates.sweeneyMerrigan` at line 1653 are the two letterhead-layout entries.
- `buildLetterheadMjml(tpl, content)` at line 3835. Inside it:
  - `.lh-pad` media rule at line 3862 (side padding 20px under 480px).
  - Card sections at lines 3873, 3878 and 3884. The last one has `padding="28px ${sidePad} 36px ${sidePad}"`, which becomes 0 bottom padding in the new design.
- `buildLetterheadHeaderTable(tpl)` at line 3801 is the pattern for an inline table inside the letterhead layout.
- `DEFAULT_UNSUBSCRIBE` at line 1182 is a `#6b6b6b` underlined link. The snippet uses ink `#1A1818`.
- Harness rows that will need changes:
  - Line 7045: asserts the header logo is the only `<img>` in the email. The three badge images break this.
  - Line 7088: "Footer: lead-stage disclosure ... below the card on the canvas". It asserts the old footer shape.
  - Line 7170: the LR v2 zero-warning and logo-only-`<img>` row. It must keep passing.
- The LR v2 footer-equals-LR-disclosure row at ~7196, README.md lines ~181-197, ARCHITECTURE.md lines 25 and 27, and `EmailBuilder-Mac/index.html` as a manually refreshed snapshot.
- CLAUDE.md conventions apply: the change ships with a dated CHANGELOG entry and a corrected ARCHITECTURE bullet in the same commit.

## Slices

1. **SM-only footer branch in the letterhead builder.** Switch the SM template onto a new footer path via a new layout value with its own builder (Q1). This adds the card bottom border, removes the last-section bottom padding, and drops the two canvas sections. LR v2 output is unchanged. Value: the new card structure exists without risking LR v2.
2. **Legal block inside the card.** Red dash, then the disclosure with `{{CaseType.FriendlyName}}`, the sent-to/by paragraph, and the unsubscribe link last. Value: the minimum viable and compliant footer.
3. **Rule, proof line and case-results link.** Fixed brand copy and link. Value: credibility and conversion content, independent of images.
4. **"Recognized by" badge row.** Label plus three right-aligned 30px hotlinked badges, with URLs held in config. Value: visual social proof. It is the riskiest slice (images, Outlook), so it can ship separately.
5. **Harness, docs, Mac snapshot.** Update Section 20b rows, add a CHANGELOG entry, and correct ARCHITECTURE and README. The Mac bundle snapshot is refreshed at zip/release time, not here (Q6). Value: required by project conventions, and keeps the harness green.

## Open Questions

1. **How should the SM branch be selected inside the builder?** It decides how cleanly LR v2 stays byte-identical, and where the fixed footer content lives. Candidates: a new `footer` config object on the SM `letterhead` entry; a separate SM footer function; a new layout value with its own builder.
   **Answer:** New layout value with own builder (e.g. `'letterheadSM'`), duplicating the shared head/header code.
2. **What happens to SM's `unsubscribeHtml` and `disclosureHtml`?** They are no longer rendered as canvas sections, so they risk becoming dead config. Candidates: remove them and put the legal copy under the new footer config; keep `disclosureHtml` for the lead-stage paragraph; leave them untouched and unused.
   **Answer:** Remove them from the SM entry and put the new legal copy under the letterhead footer config.
3. **How should the badges behave in Outlook and with images blocked?** The snippet specifies height only (`width:auto`). Candidates: follow the snippet exactly; add explicit widths per badge; add explicit widths plus graceful alt-text styling.
   **Answer:** Explicit widths plus alt-text styling so blocked images degrade gracefully.
4. **Should the badge URLs go through placeholder handling (`isPlaceholderAsset`, `referralImage`)?** Candidates: plain config strings; run through `isPlaceholderAsset`.
   **Answer:** Plain config strings with no placeholder handling.
5. **How is the LR v2 "byte-for-byte unchanged" requirement verified?** Candidates: marker-based harness assertions; a golden-string comparison; a manual before/after diff.
   **Answer:** Manual before/after diff only, with no new harness row.
6. **When is the Mac snapshot refreshed?** Candidates: in the same commit; only at release/zip time with a CHANGELOG note.
   **Answer:** Only at zip/release time; note this in CHANGELOG.

## Assumptions

- The SM footer content is pure config, with no new DOM inputs, so the builder stays pure. Confidence: high. Validate by reading `buildLetterheadMjml` and `readLetterheadContent`.
- Merge tags (`{{CaseType.FriendlyName}}`, `{{Client.Email}}`, `{{{unsubscribe}}}`) pass through the pipeline as they do today. Confidence: high. The existing harness row at ~7088 covers this.
- The snippet's raw table markup can be reproduced with MJML components without warnings and without breaking the `.lh-pad` narrow-screen rule. Confidence: medium. Validate by compiling in the harness and viewing at 600px and under 480px.
- The design can be matched with MJML components (including `border-bottom` on `mj-wrapper`) without a post-compile string transform. Confidence: medium. Validate by checking the compiled output against the snippet's outer td.
- A conditional SM path leaves LR v2 output unchanged. Confidence: high. Validate with a before/after comparison.
- SM's `unsubscribeHtml` and `disclosureHtml` have no consumers besides the builder and the harness. Confidence: medium. Validate by grepping both names across `index.html` and the docs.
- The sweeneymerrigan.com badge URLs stay reachable and render in clients. Confidence: low. Needs user confirmation and a test send. The snippet says to move them to the SendGrid CDN before sending.
- The right-aligned nested badge table renders acceptably in Outlook desktop and on narrow mobile widths. Confidence: low. Needs a test send or client-preview check. Three 30px badges plus the label may be tight at 360px.
