---
id: TASK-060
idea: IDEA-013
status: approved
created: 2026-10-13T12:00:00Z
files_owned:
  - index.html
  - CHANGELOG.md
  - ARCHITECTURE.md
  - README.md
  - CODE-PATTERNS.md
files_readonly:
  - CLAUDE.md
  - .soloflow/active/ideas/IDEA-013.md
  - EmailBuilder-Mac/index.html
acceptance_criteria:
  - criterion: "templates.sweeneyMerrigan has layout 'letterheadSM', has no unsubscribeHtml or disclosureHtml key, and carries letterhead.footer with non-empty string keys ruleColor, proofLine, linkLabel, linkUrl and legalHtml; templates.lernerRoweV2 still has layout 'letterhead', its own unsubscribeHtml / disclosureHtml and no letterhead.footer"
    verification: "Harness (Ctrl+Shift+T) row 'Config: sweeneyMerrigan is layout letterheadSM ...' in Section 20b PASSes"
  - criterion: "isLetterheadLayout(tpl) is true for both 'letterhead' and 'letterheadSM'; isLetterheadSMLayout(tpl) is true only for 'letterheadSM'; buildMjml() checks isLetterheadSMLayout before isLetterheadLayout and sends sweeneyMerrigan to buildLetterheadSMMjml and lernerRoweV2 to buildLetterheadMjml"
    verification: "grep -n 'if (isLetterheadSMLayout(tpl)) return buildLetterheadSMMjml(tpl, readLetterheadContent());' index.html returns exactly 1 line whose number is one less than the line returned by grep -n 'if (isLetterheadLayout(tpl)) return buildLetterheadMjml(tpl, readLetterheadContent());' index.html; harness row 'buildMjml() sends sweeneyMerrigan (letterheadSM) to buildLetterheadSMMjml ...' PASSes"
  - criterion: "buildLetterheadMjml's body is not modified and Lerner & Rowe v2 compiled output is byte-identical before and after the change"
    verification: "Manual before/after diff (Implementation Step 1 and Step 9): the two saved LR v2 View HTML captures are byte-identical (fc /b or cmp reports no differences); the done report records the inputs used and the diff result. Existing Section 20c LR v2 rows all PASS"
  - criterion: "The SM card closes with a 5px ink bottom border, its last card section has 0 bottom padding (28px 32px 0 32px), and no mj-section renders after </mj-wrapper> (no canvas unsubscribe / disclosure blocks, no #f1f1f1)"
    verification: "Harness row 'Card: 5px ink top and bottom borders ...' PASSes"
  - criterion: "Inside the card, after the last signature line and in this order: a 1px #E6E2DC rule (padding 32px 0 20px 0), the fixed 15px serif proof line, the 12px sans 'See case results' link (ink, no underline, 1px #EB150D bottom border, target _blank, rel noopener noreferrer) to https://www.sweeneymerrigan.com/about-our-law-firm/case-results/, a 28px-wide 2px #EB150D left-aligned dash (padding 28px 0 12px 0), and the 11px muted sans legal block (padding 0 0 28px 0) holding the lead-stage {{CaseType.FriendlyName}} disclosure, 'This message was sent to: {{Client.Email}}<br>This message was sent by: Sweeney Merrigan Law, LLP, 268 Summer Street, LL, Boston, MA 02210', and an ink-coloured underlined {{{unsubscribe}}} link last; {{{unsubscribe}}} occurs exactly once in the SM MJML"
    verification: "Harness rows 'Footer: 1px #E6E2DC rule after the signature ...' and 'Footer inside the card: 28px accent dash ...' PASS"
  - criterion: "SM still compiles with zero MJML warnings, and every pre-existing Section 20b / 20c row passes against the new builder"
    verification: "Harness over http://127.0.0.1:8080 (Ctrl+Shift+T): zero FAIL rows across all sections, including Section 16 doc-anchor rows"
  - criterion: "CHANGELOG.md has a new top entry dated 2026-10-13 describing the SM footer change, naming 'letterheadSM' and buildLetterheadSMMjml, stating the observed harness row count, and stating that EmailBuilder-Mac/index.html was NOT refreshed (refreshed at zip/release time)"
    verification: "First '## ' heading in CHANGELOG.md starts with '## 2026-10-13'; that entry contains 'letterheadSM', 'buildLetterheadSMMjml', 'The harness now has' and 'EmailBuilder-Mac/index.html'"
  - criterion: "ARCHITECTURE.md Major Components bullets (Template configs, MJML build pipeline, Newsletter layout dispatch sentence) and the Data Model letterhead clause describe the 'letterheadSM' layout, isLetterheadLayout covering both values, and buildLetterheadSMMjml with the grep anchor `function buildLetterheadSMMjml`"
    verification: "grep -c 'letterheadSM' ARCHITECTURE.md >= 3; grep -n 'grep `function buildLetterheadSMMjml`' ARCHITECTURE.md returns >= 1 line; grep -n 'all four share' ARCHITECTURE.md returns 0 lines"
  - criterion: "README.md describes the new layout value, the footer config, and SM's in-card footer; it no longer claims SM's footer sits on the canvas or that two entries use layout 'letterhead'"
    verification: "grep -c 'letterheadSM' README.md >= 3; grep -n 'Two entries use `layout: .letterhead.`' README.md returns 0 lines; grep -n 'grep `function buildLetterheadSMMjml`' README.md returns >= 1 line; README Templates section contains '`footer`'"
  - criterion: "CODE-PATTERNS.md lists buildLetterheadSMMjml among buildCtaBlock callers and as a richTextToMjText fontFamily caller"
    verification: "grep -c 'buildLetterheadSMMjml' CODE-PATTERNS.md >= 2"
  - criterion: "EmailBuilder-Mac/index.html is not modified"
    verification: "git diff --quiet HEAD -- EmailBuilder-Mac/index.html exits 0 after the task commit is compared against its parent (git diff --quiet HEAD~1 HEAD -- EmailBuilder-Mac/index.html)"
depends_on: []
estimated_complexity: medium
epic: sm-footer-2c
test_strategy:
  needed: true
  justification: "New layout value, new builder and a dispatch change; the in-app Ctrl+Shift+T harness is the only test suite, and two existing Section 20b rows assert the old footer shape."
  targets:
    - behavior: "Config shape: SM is 'letterheadSM' with no unsubscribeHtml / disclosureHtml and a complete letterhead.footer; LR v2 untouched"
      test_file: "index.html"
      type: unit
    - behavior: "buildMjml dispatch: SM -> buildLetterheadSMMjml, LR v2 -> buildLetterheadMjml (live template value restored in finally)"
      test_file: "index.html"
      type: integration
    - behavior: "Card structure: top + bottom 5px ink borders, last section 0 bottom padding, nothing after </mj-wrapper>, compiled HTML has border-bottom and no #f1f1f1"
      test_file: "index.html"
      type: integration
    - behavior: "Rule, proof line, case-results link order and exact markup"
      test_file: "index.html"
      type: unit
    - behavior: "Dash + legal block inside the card, merge tags, unsubscribe last and exactly once (replaces the old 'below the card on the canvas' row)"
      test_file: "index.html"
      type: unit
---

# Sweeney Merrigan 'letterheadSM' layout: in-card 2c footer (structure, proof line, link, legal block)

## Objective

Move the Sweeney Merrigan template onto a new layout value, `'letterheadSM'`, with its own pure builder, `buildLetterheadSMMjml(tpl, content)`. The builder duplicates `buildLetterheadMjml`'s head, header and body. Its footer is the "2c" design (minus the badge row, which TASK-061 adds) and sits inside the white card: a 1px `#E6E2DC` rule, the fixed serif proof line, the "See case results" link, a 28px red dash and the 11px legal block with the unsubscribe link last. The card closes with a 5px ink bottom border, and no canvas footer sections are rendered. SM's `unsubscribeHtml` and `disclosureHtml` are removed; the legal copy moves to `letterhead.footer`. `lernerRoweV2` stays on `layout: 'letterhead'` and `buildLetterheadMjml`, which is not edited, so its output is byte-identical. Harness rows and docs ship in the same commit.

## Implementation Steps

1. **Capture the LR v2 baseline BEFORE editing anything.**
   - Serve the repo: `python -m http.server 8080 --bind 127.0.0.1`. Open http://127.0.0.1:8080/ and select "Lerner & Rowe (LR) - ENG - Promotional v2".
   - Enter fixed inputs:
     - Preheader: `Probe preheader`
     - Headline: `Probe headline`
     - Body (above CTA): `Dear {{Client.FirstName}},` then a new paragraph `Probe above 602-555-0100`
     - CTA: on, phone type, text `Call Now`, number `844-977-1900`
     - Body (below CTA): `Probe below`
     - Sign-off: the seeded `Sincerely,`
   - Leave every other toggle exactly as it is and do not change any of them before the after-capture.
   - Click View HTML and save the full HTML to `<scratchpad>/lrv2-before.html`. Also save the SM View HTML with the same inputs to `<scratchpad>/sm-before.html` for reference.
   - If you have already edited `index.html`, use the fallback instead. Run `git worktree add <scratchpad>/base HEAD`, serve it on port 8081 and capture from there. localStorage is per origin, so set the CTA, Promo and Dark-mode toggle states to match the 8080 tab. Afterwards run `git worktree remove <scratchpad>/base`.

2. **Template config (`index.html`, grep `sweeneyMerrigan: {`, ~line 1653).** In the `sweeneyMerrigan` entry:
   - Change `layout: 'letterhead'` to `layout: 'letterheadSM'`. Rewrite the comment under it to say this entry uses the letterhead form and header with its own builder (`buildLetterheadSMMjml`), whose footer sits inside the card.
   - Delete the `unsubscribeHtml: DEFAULT_UNSUBSCRIBE,` line and the whole `disclosureHtml` template literal. In their place, add a comment modelled on `lernerRoweNewsletter`'s (~line 1589): "No unsubscribeHtml / disclosureHtml on purpose: the legal copy and the {{{unsubscribe}}} link come from letterhead.footer.legalHtml, rendered inside the card by buildLetterheadSMMjml."
   - Inside `letterhead`, after `signatureLines`, add:
     ```js
     // The "2c" footer, rendered inside the card under the signature (buildLetterheadSMMjml).
     // Fixed brand copy: no form fields.
     footer: {
       ruleColor: "#E6E2DC",   // 1px rule between the signature and the footer
       proofLine: "Over $84 million recovered in a single case. 100+ years of combined experience. 250+ Google reviews.",
       linkLabel: "See case results",
       linkUrl: "https://www.sweeneymerrigan.com/about-our-law-firm/case-results/",
       // Trusted config HTML (same contract as disclosureHtml). The unsubscribe link is last and uses colors.ink.
       legalHtml: `
         <p style="margin:0 0 6px 0;">You have received this email because you contacted Sweeney Merrigan to represent you in a potential {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
         <p style="margin:0 0 6px 0;">This message was sent to: {{Client.Email}}<br>This message was sent by: Sweeney Merrigan Law, LLP, 268 Summer Street, LL, Boston, MA 02210</p>
         <p style="margin:0;"><a href="{{{unsubscribe}}}" style="color:#1A1818;text-decoration:underline;">Unsubscribe</a></p>
       `
     }
     ```
   - Update the `muted` colour comment from "footer" to "legal block".
   - Do not touch `lernerRoweV2`. Its comment "(same layout as sweeneyMerrigan)" at ~line 1538 is now inaccurate. Change it to "(same letterhead format as sweeneyMerrigan, with the canvas footer)". It is a comment only, so output is unaffected.

3. **Predicates (grep `function isLetterheadLayout`, ~line 3778).**
   - Change the body to `return !!tpl && (tpl.layout === 'letterhead' || tpl.layout === 'letterheadSM');`. Add a comment: both letterhead variants share the form (Headline, Sign-off, CTA, both body editors), the Sign-off seeding, the header and the logo-placeholder warning; only `buildMjml()`'s builder choice tells them apart.
   - Immediately after it, add:
     ```js
     // Sweeney Merrigan's letterhead variant: same form and header, own builder (buildLetterheadSMMjml).
     function isLetterheadSMLayout(tpl) {
       return !!tpl && tpl.layout === 'letterheadSM';
     }
     ```
   - Edit the section comment at ~line 3769–3775. Append that `'letterheadSM'` (built by `buildLetterheadSMMjml`) moves the legal footer inside the card and closes the card with a bottom border, while `'letterhead'` keeps it on the canvas.

4. **Dispatch (grep `function buildMjml()`, ~line 3470).** Insert `  if (isLetterheadSMLayout(tpl)) return buildLetterheadSMMjml(tpl, readLetterheadContent());` on the line directly above `  if (isLetterheadLayout(tpl)) return buildLetterheadMjml(tpl, readLetterheadContent());`. Do not change any other line of `buildMjml`.

5. **New builder.** Add it directly after the closing `}` of `buildLetterheadMjml` (before `// --- Newsletter layout`).
   - Do NOT edit any line between `function buildLetterheadMjml(` and its closing brace.
   - Give it a header comment: pure; same `content` shape as `buildLetterheadMjml`; the head, header and body are duplicated from `buildLetterheadMjml` on purpose so LR v2 output can never change (IDEA-013 Q1); the footer comes from `letterhead.footer`.
   - Write it as follows:
     ```js
     function buildLetterheadSMMjml(tpl, content) {
       const l = tpl.letterhead;
       const c = l.colors;
       const f = l.footer;
       const sidePad = '32px';
       const bodyOpts = { fontSize: '17px', color: c.ink, padding: '0 0 16px 0', blockMargin: 16 };
       // headline, signoffLine, sigLines, signaturePad, signatureLines: copy the five
       // const declarations from buildLetterheadMjml verbatim.
       return `<mjml>
       <mj-head>
         ${buildMjmlHeadPreamble(content.preheader, content.promoJsonLd)}
         <mj-style>
           @media only screen and (max-width:480px) {
             .lh-pad > table > tbody > tr > td { padding-left: 20px !important; padding-right: 20px !important; }
           }
         </mj-style>
         <mj-attributes> ...copy the three lines from buildLetterheadMjml verbatim... </mj-attributes>
       </mj-head>
       <mj-body background-color="${c.canvas}">
         <mj-wrapper padding="0" background-color="#ffffff" border-top="5px solid ${c.ink}" border-bottom="5px solid ${c.ink}">
           ...header section (buildLetterheadHeaderTable(tpl)) and double-rule section copied verbatim...
           <mj-section padding="28px ${sidePad} 0 ${sidePad}" css-class="lh-pad">
             <mj-column>
     ${headline}${richTextToMjText(content.bodyAboveHtml, tpl, bodyOpts)}
     ${buildCtaBlock(content.cta, tpl)}${richTextToMjText(content.bodyBelowHtml, tpl, bodyOpts)}
     ${signoffLine}          <mj-text padding="${signaturePad}" font-size="20px" font-weight="700" line-height="1.3" color="${c.ink}">${escapeHtml(l.signature)}</mj-text>
     ${signatureLines}
               <mj-divider padding="32px 0 20px 0" border-width="1px" border-color="${f.ruleColor}" />
               <mj-text padding="18px 0 0 0" font-size="15px" line-height="1.5" color="${c.ink}">${escapeHtml(f.proofLine)}</mj-text>
               <mj-text padding="8px 0 0 0" font-family="${DEFAULT_FONT}" font-size="12px" line-height="1.4"><a href="${escapeHtml(f.linkUrl)}" target="_blank" rel="noopener noreferrer" style="color:${c.ink};text-decoration:none;border-bottom:1px solid ${c.accent};padding-bottom:1px;">${escapeHtml(f.linkLabel)}</a></mj-text>
               <mj-divider padding="28px 0 12px 0" width="28px" align="left" border-width="2px" border-color="${c.accent}" />
               <mj-text padding="0 0 28px 0" font-family="${DEFAULT_FONT}" font-size="11px" line-height="1.6" color="${c.muted}">
                 ${f.legalHtml}
               </mj-text>
             </mj-column>
           </mj-section>
         </mj-wrapper>
       </mj-body>
     </mjml>`;
     }
     ```
   - The header row calls the existing `buildLetterheadHeaderTable(tpl)` helper (already pure and shared). Do not copy that helper.
   - The proof line inherits the serif from `mj-all`.
   - After compiling, confirm the dash renders as a 28px-wide left-aligned 2px line (`border-top:solid 2px #EB150D` with `width:28px` and a left, not `auto`, margin) with zero MJML warnings. If `align` on `mj-divider` produces a warning or centres the dash, replace that one line with an `<mj-table padding="28px 0 12px 0" cellpadding="0" cellspacing="0" width="28px">`. It should contain the snippet's single `<tr><td style="border-top:2px solid ${c.accent};height:0;line-height:0;font-size:0;">&nbsp;</td></tr>`, and the harness dash row should then be adjusted to that markup. Record which form shipped in the done report.

6. **Harness, Section 20b (grep `Section 20b: letterhead layout`, ~line 6968).**
   - Retitle the comment and `harnessSection(body, ...)` to `'Letterhead layout — buildLetterheadSMMjml (Sweeney Merrigan)'`, and change the comment's `buildLetterheadMjml` to `buildLetterheadSMMjml`.
   - Change `const lhMjml = (tpl = lhTpl, content = lhContent) => buildLetterheadMjml(tpl, content);` to call `buildLetterheadSMMjml`.
   - Picker row (label starts `sweeneyMerrigan is in the template picker`):
     - Label: change "layout letterhead" to "layout letterheadSM".
     - Check: `isLetterheadLayout(lhTpl) && isLetterheadSMLayout(lhTpl) && !isReferralLayout(lhTpl) && ...` (keep the picker assertion).
   - Replace the row labelled `Footer: lead-stage disclosure ... below the card on the canvas` with:
     - label: `Footer inside the card: 28px accent dash, then the 11px muted legal block — lead-stage {{CaseType.FriendlyName}} disclosure, sent to {{Client.Email}} / sent by Sweeney Merrigan Law, LLP, 268 Summer Street, LL, Boston, MA 02210 — with an ink {{{unsubscribe}}} link last`
     - check:
       - `card = m.slice(0, m.indexOf('</mj-wrapper>'))`
       - `dash` = index in `card` of the exact dash `<mj-divider ... />` line from Step 5
       - `legal` = index in `card` of `<mj-text padding="0 0 28px 0" font-family="${DEFAULT_FONT}" font-size="11px" line-height="1.6" color="${c.muted}">`
       - `lastSig = card.lastIndexOf('617-391-9001')`
       - assert `0 < lastSig < dash < legal`
       - `legalTxt = card.slice(legal)` includes `{{CaseType.FriendlyName}}` and `This message was sent to: {{Client.Email}}<br>This message was sent by: Sweeney Merrigan Law, LLP, 268 Summer Street, LL, Boston, MA 02210`
       - `legalTxt.indexOf('{{Client.Email}}') < legalTxt.indexOf('{{{unsubscribe}}}')`
       - `legalTxt` includes `<a href="{{{unsubscribe}}}" style="color:${c.ink};text-decoration:underline;">Unsubscribe</a>`
       - `(m.match(/\{\{\{unsubscribe\}\}\}/g) || []).length === 1`
     - description: the 2c footer sits inside the white card; SM no longer renders the canvas unsubscribe / disclosure blocks; the copy is `letterhead.footer.legalHtml`.
   - Add these new rows directly after it:
     - a. `'Card: 5px ink top and bottom borders, last card section has no bottom padding, nothing renders on the canvas after the card'` — check:
       - `m.includes(\`border-top="5px solid ${c.ink}" border-bottom="5px solid ${c.ink}"\`)`
       - `(m.match(/<mj-section padding="28px 32px 0 32px" css-class="lh-pad">/g) || []).length === 2` (header + content section)
       - `!m.includes('padding="28px 32px 36px 32px"')`
       - `m.slice(m.indexOf('</mj-wrapper>')).replace(/\s+/g, '') === '</mj-wrapper></mj-body></mjml>'`
       - with `const r = compileLh()`: `r.errors.length === 0 && r.html.includes('border-bottom:5px solid #1A1818') && !r.html.includes('#f1f1f1')`
     - b. `'Footer: 1px #E6E2DC rule after the signature, then the fixed serif proof line, then "See case results" (ink, no underline, 1px accent bottom border) to the case-results page, all before the dash'` — use `indexOf` on these exact strings and assert strictly increasing order `lastIndexOf('617-391-9001') < rule < proof < link < dash`:
       - `<mj-divider padding="32px 0 20px 0" border-width="1px" border-color="#E6E2DC" />`
       - `<mj-text padding="18px 0 0 0" font-size="15px" line-height="1.5" color="#1A1818">Over $84 million recovered in a single case. 100+ years of combined experience. 250+ Google reviews.</mj-text>`
       - `<a href="https://www.sweeneymerrigan.com/about-our-law-firm/case-results/" target="_blank" rel="noopener noreferrer" style="color:#1A1818;text-decoration:none;border-bottom:1px solid #EB150D;padding-bottom:1px;">See case results</a>`
       - the dash line
       - also assert `compileLh().html.includes('border-top:solid 1px #E6E2DC')`
     - c. `'Config: sweeneyMerrigan is layout letterheadSM with no unsubscribeHtml / disclosureHtml; its legal copy, proof line and link live in letterhead.footer; lernerRoweV2 stays layout letterhead with its own footer fields'` — check:
       - `lhTpl.layout === 'letterheadSM' && !('unsubscribeHtml' in lhTpl) && !('disclosureHtml' in lhTpl)`
       - every key of `['ruleColor','proofLine','linkLabel','linkUrl','legalHtml']` is a non-empty string on `lhTpl.letterhead.footer`
       - `templates.lernerRoweV2.layout === 'letterhead' && isLetterheadLayout(templates.lernerRoweV2) && !isLetterheadSMLayout(templates.lernerRoweV2) && typeof templates.lernerRoweV2.unsubscribeHtml === 'string' && !('footer' in templates.lernerRoweV2.letterhead)`
     - d. `'buildMjml() sends sweeneyMerrigan (letterheadSM) to buildLetterheadSMMjml and lernerRoweV2 (letterhead) to buildLetterheadMjml'` — check:
       - `const before = els.template.value; try { els.template.value = 'sweeneyMerrigan'; const sm = buildMjml(); els.template.value = 'lernerRoweV2'; const lr = buildMjml(); return sm.includes('border-bottom="5px solid #1A1818"') && sm.includes('See case results') && !lr.includes('border-bottom=') && lr.includes('11811 N. Tatum Blvd.'); } finally { els.template.value = before; }`
       - description: no change event fires, so nothing re-renders; the live selection is restored.
   - Leave the row labelled `Sign-off: ... the header logo is the only <img> in the email` and the `REPLACE_ logo` row unchanged (TASK-061 changes them when badges land). Leave Section 20c (LR v2) unchanged.

7. **Run the harness.** With the app served over http://127.0.0.1:8080, press Ctrl+Shift+T. Every row in every section must PASS, including Section 16 (doc anchors, README template-key row) once the docs from Step 10 exist. Run it again after Step 10. Record the total row count (baseline 473 per the latest CHANGELOG entry; expect +4 Section 20b rows +1 Section 16 anchor row for `function buildLetterheadSMMjml`, but report what the harness actually shows).

8. **Visual check of SM.** Use the same inputs as Step 1 (CTA number `617-391-9001`).
   - Desktop preview: the footer sits inside the white card under the signature, there is no cream/canvas legal block below the card, and a 5px black bar closes the card.
   - Mobile preview (375px): no horizontal overflow (`document.getElementById('preview').contentDocument.documentElement.scrollWidth <= 375` in DevTools).
   - Save the SM View HTML to `<scratchpad>/sm-after.html` for the done report.

9. **LR v2 after-capture and diff.** Reload, select LR v2, enter exactly the Step 1 inputs, and save View HTML to `<scratchpad>/lrv2-after.html`. Then run `cmp lrv2-before.html lrv2-after.html` (or `fc /b`). It must report no differences. If it differs, the change leaked into the shared path: fix it before continuing.

10. **Docs (same commit).**
   - **ARCHITECTURE.md line 25 (Template configs bullet).** Replace the sentence starting "An entry with `layout: 'letterhead'` (`sweeneyMerrigan`, `lernerRoweV2`)":
     - An entry with `layout: 'letterhead'` (`lernerRoweV2`) or `layout: 'letterheadSM'` (`sweeneyMerrigan`) carries a `letterhead` object.
     - `isLetterheadLayout()` is true for both values, so `templateFormLayout()` / `applyTemplateLayout()` / the logo-placeholder warning treat them alike.
     - Only the MJML builder differs (`isLetterheadSMLayout()`).
     - The `'letterheadSM'` entry's `letterhead.footer` holds its fixed in-card footer (rule colour, proof line, case-results link label and URL, `legalHtml` with the unsubscribe link), and the entry has no `unsubscribeHtml` / `disclosureHtml`.
     - Keep the rest of the bullet.
   - **ARCHITECTURE.md line 27 (MJML build pipeline).**
     - After the `buildLetterheadMjml` clause, say it serves `'letterhead'` templates. Add "to the pure `buildLetterheadSMMjml(tpl, content)` (grep `function buildLetterheadSMMjml`, same content object and header row, checked first via `isLetterheadSMLayout()`) for `'letterheadSM'` templates".
     - Change "all four share" to "all five share".
     - Change "the standard and letterhead layouts share the CTA button block" to "the standard layout and both letterhead builders share the CTA button block".
   - **ARCHITECTURE.md line 32.** Change "after the letterhead branch" to "after the two letterhead branches".
   - **ARCHITECTURE.md line 48.** After "for letterhead-layout templates" add "(`'letterhead'` and `'letterheadSM'`)". No other Data Model change: no form field or localStorage key is added.
   - **README.md line 178 (`unsubscribeHtml`) and line 179 (`disclosureHtml`).** Append to each: "Omitted by the `'letterheadSM'` and `'newsletter'` entries, whose footers come from their layout objects."
   - **README.md line 181 (`layout`).**
     - After the `'letterhead'` description, change "The unsubscribe and disclosure blocks sit below the card on the page canvas." to "The unsubscribe and disclosure blocks sit below the card on the page canvas (`'letterhead'` only)."
     - Add a `'letterheadSM'` sentence: same form, header and body as `'letterhead'`, built by `buildLetterheadSMMjml()` (grep `function buildLetterheadSMMjml`); the footer sits inside the card (1px rule, fixed proof line, "See case results" link, red dash, legal block with Unsubscribe last), the card closes with a 5px ink bottom border, and nothing renders on the canvas below it.
   - **README.md line 184 (`letterhead`).**
     - Change "required when `layout` is `'letterhead'`" to "required when `layout` is `'letterhead'` or `'letterheadSM'`".
     - Change the `muted` description "footer" to "footer / legal block".
     - Append: `footer` — required for `'letterheadSM'` only. It is fixed footer copy rendered inside the card:
       - `ruleColor` (the 1px rule)
       - `proofLine` (plain text, serif 15px)
       - `linkLabel` / `linkUrl` (the "See case results" link)
       - `legalHtml` (trusted HTML holding the lead-stage disclosure, the sent-to / sent-by lines and the `{{{unsubscribe}}}` link, last)
   - **README.md line 189.** Replace the parenthetical with: "(the `'letterhead'` layout puts the same two blocks on its own page canvas, `letterhead.colors.canvas`, below the card; `'letterheadSM'` has no separate footer blocks, and its legal copy sits inside the card)".
   - **README.md line 197.**
     - Change "Two entries use `layout: 'letterhead'`." to "`sweeneyMerrigan` uses `layout: 'letterheadSM'` and `lernerRoweV2` uses `layout: 'letterhead'`."
     - Replace the SM footer sentence with the in-card 2c footer description: rule; "Over $84 million recovered in a single case. 100+ years of combined experience. 250+ Google reviews."; "See case results" to the case-results page; red dash; lead-stage `{{CaseType.FriendlyName}}` disclosure; sent to `{{Client.Email}}` / sent by Sweeney Merrigan Law, LLP, 268 Summer Street, LL, Boston, MA 02210; ink Unsubscribe link last; 5px black bar closing the card.
   - **README.md line 199.** After "is the same letterhead format", add "(with the original canvas footer, built by `buildLetterheadMjml`)".
   - **README.md line 213.** Append "(letterhead layouts: on the page canvas, or inside the white card for `'letterheadSM'`)".
   - **CODE-PATTERNS.md line 27 (buildCtaBlock Callers).** Change "`buildLetterheadMjml` (letterhead layout)" to "`buildLetterheadMjml` and `buildLetterheadSMMjml` (letterhead layouts)".
   - **CODE-PATTERNS.md line 68 (richTextToMjText fontFamily).** Change "the letterhead layout's sans signature lines under a serif `mj-all` are the one caller" to "the letterhead builders' sans signature lines under a serif `mj-all` (`buildLetterheadMjml` and `buildLetterheadSMMjml`) are the only callers".
   - **CHANGELOG.md.** Insert a new top entry in the existing style:
     - Heading: `## 2026-10-13 — Changed: Sweeney Merrigan footer moves inside the card (2c design)`
     - One-sentence summary ending "Lerner & Rowe v2 and all other templates are unchanged."
     - `### Changed` bullets:
       - new `'letterheadSM'` layout and `buildLetterheadSMMjml` (head/header/body duplicated from `buildLetterheadMjml`, which is untouched); `isLetterheadLayout` now covers both values; `isLetterheadSMLayout` picks the builder
       - in-card footer contents
       - card bottom border and no bottom padding
       - canvas footer blocks removed for SM
       - SM `unsubscribeHtml` / `disclosureHtml` removed and the copy moved to `letterhead.footer`
       - LR v2 verified byte-identical by a manual before/after View HTML diff
       - the harness section renamed, with the old canvas-footer row replaced and N new rows
       - "The harness now has N rows (473 + ...)" with the actual count
       - docs updated (ARCHITECTURE, README, CODE-PATTERNS)
       - "The Mac bundle snapshot (`EmailBuilder-Mac/index.html`) is NOT refreshed in this change; it is refreshed at zip/release time."
     - Do not modify `EmailBuilder-Mac/index.html`.

11. **Commit.** Commit all five files in one commit (`feat(TASK-060): ...`).

## Acceptance Criteria

1. Config: SM is `'letterheadSM'`, has no `unsubscribeHtml` / `disclosureHtml`, and `letterhead.footer` has the five string keys. LR v2 is unchanged. PASS = harness Config row green.
2. Predicates and dispatch as specified. PASS = the dispatch grep line-order check and the harness dispatch row green.
3. `buildLetterheadMjml` unedited and LR v2 View HTML byte-identical before and after. PASS = empty `cmp` / `fc /b`, recorded in the done report; Section 20c rows green.
4. Card structure (bottom border, 0 bottom padding, nothing after the card, no `#f1f1f1`). PASS = Card row green.
5. Footer order and exact markup (rule, proof line, link, dash, legal block, unsubscribe last and exactly once). PASS = both footer rows green.
6. Zero MJML warnings and zero FAIL rows across the whole harness over http. PASS = the harness shows no FAIL.
7. The CHANGELOG top entry dated 2026-10-13 names `letterheadSM` and `buildLetterheadSMMjml`, gives the row count and has the Mac-snapshot note.
8. ARCHITECTURE updated: the grep counts in the frontmatter hold and "all four share" is gone.
9. README updated: the grep counts hold and "Two entries use `layout: 'letterhead'`" is gone.
10. CODE-PATTERNS names `buildLetterheadSMMjml` at least twice.
11. `EmailBuilder-Mac/index.html` is untouched by the commit.

## Test Strategy

All tests are Ctrl+Shift+T harness rows in `index.html`, Section 20b. Run them over http so Section 16 runs.
- **Rows changed:** the section title; `lhMjml` now targets `buildLetterheadSMMjml`; the picker row asserts `isLetterheadSMLayout`; the canvas-footer row is replaced by the in-card legal row.
- **Rows added:** (a) card structure, compiled with `compileLh()`; (b) rule / proof / link order; (c) config shape, including LR v2's unchanged fields; (d) `buildMjml()` dispatch, which mutates `els.template.value` inside try/finally and fires no change event, the same pattern as the `seedLetterheadDefaults` row.
- **Unchanged rows:** the existing 20b rows (headline, CTA, sign-off, seeding, `templateFormLayout`, DOM) now exercise the SM builder and must stay green unchanged. The 20c LR v2 rows exercise `buildLetterheadMjml` and must stay green.
- **No fixtures beyond `lhContent`.**
- **LR v2 byte identity:** checked by the manual diff in Steps 1 and 9, not by a harness row (IDEA-013 Q5).

## Hardest Decision

**How to select the new builder without touching the half-dozen layout-predicate call sites.** These are `templateFormLayout`, `applyTemplateLayout`/`seedLetterheadDefaults`, the `render()` logo-placeholder warning and the harness DOM row.

The chosen approach widens `isLetterheadLayout` to cover both values and adds a narrow `isLetterheadSMLayout` used only in `buildMjml()`. The form, seeding and warnings then behave identically for SM with zero changes at those sites, and the fork happens exactly where the user asked for it: the builder. LR v2's path is untouched because `buildMjml` checks the SM predicate first and `buildLetterheadMjml` is not edited.

I also merged slices 1–3 into one task. Slice 1 alone removes the canvas unsubscribe block. Shipping it without slice 2 would leave a commit (and possibly a sprint state) whose SM email has no unsubscribe link and no disclosure. Slice 3 is fixed text in the same column and adds no risk.

## Rejected Alternatives

- **Leave `isLetterheadLayout` strict and OR the new predicate in at every call site.** This is more edits and more chances to miss one; a missed site silently hides SM's Headline/Sign-off fields. I would switch if a future letterhead variant needed a different form.
- **Factor the shared head/header/signature into helpers used by both builders.** This was explicitly rejected by the user (Q1: duplicate) because it would touch `buildLetterheadMjml`. `buildLetterheadHeaderTable` is called rather than copied because it is already an independent pure helper.
- **Split `legalHtml` into a disclosure string plus a builder-generated unsubscribe link coloured from `colors.ink`.** This avoids the `#1A1818` literal in config, but the user chose "new legal copy lives under the footer config", and one trusted-HTML field mirrors the established `disclosureHtml` contract.
- **Three tasks (slice 3 separate).** No independent value; it would only add another doc/CHANGELOG pass.

## Lowest Confidence Area

- **`mj-divider` `align="left"` for the 28px dash.** I expect mjml-browser 4.15.3 to support it, but it was not compiled during refinement. Step 5 gives the raw-table fallback. Outlook's handling of a left-aligned divider's MSO fallback table is unverified without a test send.
- **Interim spacing.** Until TASK-061 inserts the badge row, the gap between the rule and the proof line is 20px + 18px. That is intended to look right only once the badges sit between them.
- **Coverage shift.** After this change the detailed Section 20b behaviour rows (headline, CTA, sign-off) exercise only the SM builder. The duplicated LR v2 path keeps only the four Section 20c rows. A future edit to one builder but not the other would not be caught.
- **Harness row count.** The +5 expectation depends on 473 being the current baseline; report the observed number.
