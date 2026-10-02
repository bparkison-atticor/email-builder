---
id: TASK-046
idea: IDEA-009
status: approved
created: 2026-10-02T00:00:00Z
files_owned:
  - index.html
  - EmailBuilder-Mac/index.html
  - README.md
  - CHANGELOG.md
  - ARCHITECTURE.md
files_readonly:
  - CODE-PATTERNS.md
  - CLAUDE.md
  - .soloflow/active/ideas/IDEA-009.md
  - .soloflow/active/plans/TASK-044-plan.md
  - .soloflow/active/plans/TASK-045-plan.md
acceptance_criteria:
  - criterion: "New body-only referral template entry exists and is registered in the picker"
    verification: "grep -n 'kpSweetJamesReferral: {' index.html returns 1; grep -n 'name: \"Keller Postman (KP) - ENG - Referral\"' index.html returns 1; Ctrl+Shift+T row 'kpSweetJamesReferral is in the template picker as Keller Postman (KP) - ENG - Referral' PASSes"
  - criterion: "The entry omits callout and steps config"
    verification: "Read the kpSweetJamesReferral.referral object: it has no calloutEyebrow, stepsHeading, stepIcons or defaults keys; Ctrl+Shift+T row 'KP x Sweet James: no callout or steps markup, second body field ignored, even with both flags on' PASSes"
  - criterion: "KP brand palette and co-branded header with the user-supplied logos at aspect-correct heights"
    verification: "grep -n 'logoUrl: \"https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/81677f52-aaa5-4147-b219-7b3cdee9a029/307x56.png\"' index.html returns 1; grep -n 'partnerLogoUrl: \"https://sweetjames.com/sjcoms/sj-logo-aa-blue.png\"' index.html returns 1; grep -n 'logoHeight: 47' index.html returns 1; grep -n 'partnerLogoHeight: 61' index.html returns 1; grep -n 'REPLACE_KP_LOGO_URL' index.html and grep -n 'REPLACE_SWEET_JAMES_LOGO_URL' index.html each return 0; Ctrl+Shift+T rows 'KP x Sweet James uses the KP palette (ink #0A1D40, accent #20CE9C, muted #49545F)', 'KP x Sweet James: header has exactly 2 image slots; forced REPLACE_ slots render the KP / Sweet James labels' and 'KP x Sweet James header images carry aspect-correct height attributes (260x47, 198x61); NDC keeps 260x83 / 198x49' PASS; manually selecting the template shows no placeholder warning in #warn and both logos render undistorted in the preview"
  - criterion: "KP footer: entity, address, partner line, no CaseType merge field; KP signature"
    verification: "Ctrl+Shift+T rows 'KP x Sweet James uses no {{CaseType.*}} merge field' and 'KP x Sweet James footer: Keller Postman LLC, Chicago address, Our partner firm: Sweet James Accident Attorneys; signed John Taylor, Chief Operating Officer, Client Services, Keller Postman LLC, (833) 633-0118' PASS"
  - criterion: "Compiles cleanly with no CTA"
    verification: "Ctrl+Shift+T row 'KP x Sweet James compiles with zero MJML warnings and emits no CTA button' PASSes"
  - criterion: "Form is body-only for this template"
    verification: "Ctrl+Shift+T row 'templateFormLayout(KP): callout, steps and second body segments hidden at any toggle state' PASSes; manually selecting Keller Postman (KP) - ENG - Referral shows no CTA, Callout or Steps segment and one Body field tagged 'above sign-off'; Copy HTML with body copy filled copies successfully; switching back to NDC WK - ENG - Referral restores its Callout/Steps segments with their prior toggle states"
  - criterion: "Full harness is green over HTTP, including the README templates-key row"
    verification: "Served via python -m http.server 8080 --bind 127.0.0.1, Ctrl+Shift+T shows every row PASS (no FAIL, no SKIPPED), including 'README documents every key used by the templates map'"
  - criterion: "Docs updated: README and ARCHITECTURE describe two referral entries"
    verification: "grep -n 'kpSweetJamesReferral' README.md returns >=1; grep -n 'is the one `layout: .referral.` entry' README.md returns 0; grep -n 'currently only `ndcWkReferral`' ARCHITECTURE.md returns 0; grep -n 'kpSweetJamesReferral' ARCHITECTURE.md returns >=1"
  - criterion: "Dated CHANGELOG entry with the logo sources and editable assumptions"
    verification: "CHANGELOG.md's first '## ' heading is dated with the commit date and titled with 'Keller Postman (KP) - ENG - Referral'; its body names the KP palette and its source (kellerpostman.com theme stylesheet), the footer lines, the John Taylor signature block and the signatureLines key, the two logo URLs (noting the Sweet James logo is hotlinked from sweetjames.com, not the SendGrid CDN), the logoHeight / partnerLogoHeight keys, 'Dropdown is now fourteen entries', and the Mac snapshot refresh"
  - criterion: "Mac bundle snapshot is byte-identical to root"
    verification: "PowerShell `(Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash` returns True"
depends_on: [TASK-045]
estimated_complexity: low
epic: referral-templates
test_strategy:
  needed: true
  justification: "New brand entry on the referral layout. The harness must prove it is body-only regardless of toggle state, compiles cleanly, and carries the agreed footer, with no CaseType merge field."
  targets:
    - behavior: "KP template: zero MJML warnings, no mj-button, no CaseType"
      test_file: "index.html"
      type: unit
    - behavior: "KP template: no callout/steps markup and second body ignored with both flags on"
      test_file: "index.html"
      type: unit
    - behavior: "KP template: 2 asset slots; forced REPLACE_ slots render config labels; KP palette; aspect-correct logo height attributes, NDC heights unchanged"
      test_file: "index.html"
      type: unit
    - behavior: "KP template: footer/signature content; picker registration; templateFormLayout hides callout/steps/second body"
      test_file: "index.html"
      type: unit
---

# KP x Sweet James body-only referral template

## Objective

Add **Keller Postman (KP) - ENG - Referral** (`kpSweetJamesReferral`), a new `templates` entry on the existing `'referral'` layout, cloned from `ndcWkReferral` with Keller Postman as sender and Sweet James Accident Attorneys as partner firm. It has:
- a co-branded header (KP logo | "In partnership with" | Sweet James logo);
- a text-only body (one Body field);
- KP brand colors;
- a KP footer (Keller Postman LLC, the Chicago address, "Our partner firm: Sweet James Accident Attorneys", no `{{CaseType.*}}`).

It deliberately omits callout and steps config, so TASK-044/045 render and show it as body-only regardless of the global toggles. Logos are the user-supplied files: KP `https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/81677f52-aaa5-4147-b219-7b3cdee9a029/307x56.png` (307×56, served over https — the user gave an http:// link) and Sweet James `https://sweetjames.com/sjcoms/sj-logo-aa-blue.png` (2126×655). `ndcWkReferral` is not modified.

## Implementation Steps

0. **Pre-flight.**
   - Run `git status --porcelain -- index.html EmailBuilder-Mac/index.html README.md CHANGELOG.md ARCHITECTURE.md`. Any output means STOP and report BLOCKED.
   - Record the Mac snapshot hash comparison.
   - Confirm TASK-044/045 landed: grep `function templateFormLayout` and grep `function referralModuleAvailability` each match once in index.html.

1. **Add the entry** in `index.html`'s `templates` literal, immediately after the `kellerPostmanLead` entry so the KP entries stay adjacent:
   ```js
   kpSweetJamesReferral: {
     name: "Keller Postman (KP) - ENG - Referral",
     layout: 'referral',
     // Body-only referral: no callout and no steps config, so those sections
     // and their form segments are unavailable for this template. No CTA
     // button in this layout; ctaBackgroundColor is unused and kept so every
     // brand entry carries the same keys.
     ctaBackgroundColor: "#0A1D40",
     ctaTextColor: "#ffffff",
     unsubscribeHtml: DEFAULT_UNSUBSCRIBE,
     // Retained-client referral footer: deliberately no {{CaseType.*}} merge
     // field (harness guards this).
     disclosureHtml: `
       <p style="font-size:14px;color:#0A1D40;margin:0 0 2px 0;"><strong>Keller Postman LLC</strong></p>
       <p style="margin:0 0 12px 0;">150 North Riverside Plaza, Suite 4100, Chicago, IL 60606</p>
       <p style="margin:0 0 12px 0;">Our partner firm: Sweet James Accident Attorneys</p>
       <p style="font-size:12px;margin:0;">This message was sent to: {{Client.Email}}</p>
     `,
     referral: {
       colors: {
         // From kellerpostman.com's theme stylesheet (assets/css/style.css).
         ink: "#0A1D40",     // KP site navy (heroes, section headings) — stripe, headings, body text, footer rule
         accent: "#20CE9C",  // KP site green (--bs-secondary, heading underlines) — rule beside the stripe + header divider
         muted: "#49545F"    // KP site slate — partner label, footer text
       },
       // Heights follow each file's own aspect ratio at the slot width
       // (KP 307x56 -> 260x47, Sweet James 2126x655 -> 198x61) so Outlook
       // desktop, which honours the height attribute, doesn't stretch them.
       // The Sweet James file is hotlinked from sweetjames.com, not the
       // SendGrid CDN.
       logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/81677f52-aaa5-4147-b219-7b3cdee9a029/307x56.png",
       logoHeight: 47,
       logoAlt: "Keller Postman",
       logoPlaceholder: "KP logo",
       partnerLabel: "In partnership with",
       partnerLogoUrl: "https://sweetjames.com/sjcoms/sj-logo-aa-blue.png",
       partnerLogoHeight: 61,
       partnerLogoAlt: "Sweet James Accident Attorneys",
       partnerLogoPlaceholder: "Sweet James logo",
       signoff: "Sincerely,",
       signature: "John Taylor",
       // Optional lines under the signature (new key, see step 1c).
       signatureLines: [
         "Chief Operating Officer, Client Services",
         "Keller Postman LLC",
         "(833) 633-0118"
       ]
     }
   },
   ```
   - Do not add `calloutEyebrow`, `stepsHeading`, `stepIcons`, `defaults`, `colors.alert` or `colors.calloutBackground`.
   - Do not add new top-level keys: the Section 16 README-keys row checks top-level keys, and all seven used here are already documented.
   - Do not modify `ndcWkReferral`.

1b. **Optional logo heights in the builder.** In `buildReferralMjml`, replace the fixed header-logo heights with `r.logoHeight || 83` and `r.partnerLogoHeight || 49` for both the `referralImage` call and the `referralPlaceholder` call. Widths stay 260 / 198. NDC sets neither key, so its output stays byte-identical (the TASK-044 NDC parity row must still PASS). Update the comment above the logo constants to say the heights are per-config with those defaults. Document `logoHeight` / `partnerLogoHeight` in README.md next to `logoPlaceholder` / `partnerLogoPlaceholder`.

1c. **Optional signature lines in the builder.** In `buildReferralMjml`, after the signature `mj-text`, render `r.signatureLines` when it is a non-empty array: one `mj-text` per line in `REFERRAL_SANS`, 15px, `line-height="1.4"`, color `c.muted`, padding `0` (last line `0 0 32px 0`). Run each line through `richTextToMjText(`<p>${escapeHtml(line)}</p>`, tpl, { fontSize: '15px', color: c.muted, linkColor: c.muted, padding: ..., blockMargin: 0, convertTypedBullets: false })` so the phone number auto-links the same way the NDC callout note does. When `signatureLines` is present, the signature `mj-text` takes padding `0 0 6px 0` instead of `0 0 32px 0`, so the 32px gap before the footer rule moves under the last line. When absent (NDC), output is byte-identical — the TASK-044 NDC parity row must still PASS. Document `signatureLines` in README.md next to `signoff` / `signature`.

2. **No other builder/form code changes.** TASK-044/045 already handle absent config. If any harness row in step 3 fails because of a code path that still assumes callout/steps config exists, fix that path minimally and list it in the CHANGELOG. Candidates are `seedReferralDefaults`, `referralAssetUrls` and `runCopyAction`.

3. **Harness.** Add a new section after the TASK-045 "Referral form layout — templateFormLayout" section: `harnessSection(body, 'Referral template — Keller Postman (KP) x Sweet James');` followed by `renderPredicateFixtures(body, [...])`. All lines must be indented. Setup:
   ```js
   const kpTpl = templates.kpSweetJamesReferral;
   const kpContent = {
     preheader: '', promoJsonLd: '',
     bodyAboveHtml: '<p>Dear {{Client.FirstName}},</p><p>KpAboveProbe</p>', bodyBelowHtml: '<p>KpBelowProbe</p>',
     calloutHeadline: 'KpCalloutProbe', calloutBody: 'KpCalloutBodyProbe', calloutNote: '',
     steps: ['KpStepProbe1', 'KpStepProbe2', 'KpStepProbe3', 'KpStepProbe4'],
     showCallout: true, showSteps: true,
   };
   ```
   Rows (labels exactly as in the acceptance criteria):
   - `'kpSweetJamesReferral is in the template picker as Keller Postman (KP) - ENG - Referral'`: `[...templateSelect.options].some(o => o.value === 'kpSweetJamesReferral' && o.textContent === 'Keller Postman (KP) - ENG - Referral')`.
   - `'KP x Sweet James compiles with zero MJML warnings and emits no CTA button'`.
   - `'KP x Sweet James uses no {{CaseType.*}} merge field'`: the whole MJML.
   - `'KP x Sweet James: no callout or steps markup, second body field ignored, even with both flags on'`. The MJML has:
     - no `css-class="ref-callout"`, `KpCalloutProbe` or `KpStepProbe1`;
     - no `What happens next` and no `Important` eyebrow;
     - no `KpBelowProbe`, but it does include `KpAboveProbe`.
   - `'KP x Sweet James footer: Keller Postman LLC, Chicago address, Our partner firm: Sweet James Accident Attorneys; signed John Taylor, Chief Operating Officer, Client Services, Keller Postman LLC, (833) 633-0118'`: MJML includes the entity, address and partner strings, `John Taylor`, `Chief Operating Officer, Client Services`, `(833) 633-0118` inside a `tel:` link, plus `{{Client.Email}}` and `{{{unsubscribe}}}`; and the NDC MJML contains no `tel:` link in its signature area (signatureLines absent).
   - `'KP x Sweet James uses the KP palette (ink #0A1D40, accent #20CE9C, muted #49545F)'`.
   - `'KP x Sweet James: header has exactly 2 image slots; forced REPLACE_ slots render the KP / Sweet James labels'`. Self-contained, so it survives the logo swap:
     - `referralAssetUrls(kpTpl.referral).length === 2`;
     - forcing both URLs to `'REPLACE_PROBE'`, the MJML includes `>KP logo</td>` and `>Sweet James logo</td>` and no `<img`.
   - `'KP x Sweet James header images carry aspect-correct height attributes (260x47, 198x61); NDC keeps 260x83 / 198x49'`: the KP MJML includes `width="260" height="47"` and `width="198" height="61"`; the NDC MJML (built from `templates.ndcWkReferral` with the same content) includes `width="260" height="83"` and `width="198" height="49"`.
   - `'templateFormLayout(KP): callout, steps and second body segments hidden at any toggle state'`: for (true, true) and (false, false), `ctaSegHidden`, `calloutSegHidden`, `stepsSegHidden` and `bodyBelowSegHidden` are all true and `bodyAboveTag === 'above sign-off'`.

4. **README.md:**
   - Rewrite the paragraph starting `**NDC WK - ENG - Referral** (\`ndcWkReferral\`) is the one \`layout: 'referral'\` entry.` to say there are two referral entries.
   - Keep the NDC sentences (fonts, footer, no CaseType).
   - Add: **Keller Postman (KP) - ENG - Referral** (`kpSweetJamesReferral`) is body-only. It omits the callout and steps config, so those form sections never appear and the marketer writes one Body field. It uses the KP palette, signs "John Taylor, Chief Operating Officer, Client Services, Keller Postman LLC, (833) 633-0118" via the new optional `signatureLines` key, and its footer reads Keller Postman LLC / Chicago address / "Our partner firm: Sweet James Accident Attorneys" with no `{{CaseType.*}}`. Its logos use per-config `logoHeight` / `partnerLogoHeight` so each renders at its own aspect ratio.

5. **ARCHITECTURE.md**, `- **Template configs**` bullet: replace "(currently only `ndcWkReferral`)" with "(`ndcWkReferral`, and the body-only `kpSweetJamesReferral`, which omits callout and steps config)".

6. **Run the harness** over HTTP; every row PASS, Section 16 included. Do the manual form checks from the acceptance criteria.

7. **Mac snapshot:** copy root over `EmailBuilder-Mac/index.html` if step 0's hashes matched, otherwise hand-apply and report the divergence. Verify the hashes match.

8. **CHANGELOG.md:** new top entry `## <date> — New template: Keller Postman (KP) - ENG - Referral`, `### Added`, covering:
   - the entry and its body-only nature (no callout/steps config, single Body field, no CTA);
   - the palette;
   - the two logo URLs and the new optional `logoHeight` / `partnerLogoHeight` referral keys (defaults 83 / 49, NDC unchanged), with a note that the Sweet James logo is hotlinked from sweetjames.com and should move to the SendGrid CDN if that site changes the file;
   - the footer lines, and that there is no CaseType;
   - the signature block (John Taylor / Chief Operating Officer, Client Services / Keller Postman LLC / (833) 633-0118) and the new optional `signatureLines` referral key (absent → NDC unchanged);
   - the palette source (kellerpostman.com theme stylesheet);
   - English only;
   - "Dropdown is now fourteen entries; it sorts between Keller Postman (KP) - ENG - Promotional and Keller Postman (KP) - ENG - Transactional.";
   - the new harness section;
   - "Applied to the `EmailBuilder-Mac/` snapshot copy as well."

9. Commit `feat(TASK-046): Keller Postman x Sweet James body-only referral template`, touching only the five owned files.

**Human follow-up (optional):** upload the Sweet James logo to the SendGrid CDN and swap `partnerLogoUrl`, so the email doesn't depend on sweetjames.com keeping that path.

## Acceptance Criteria

1. The entry exists with the exact display name and appears in the picker.
2. It has no callout/steps config, and the body-only output row PASSes.
3. It uses the KP palette and the supplied logos at 260×47 / 198×61; the palette, slot and height rows PASS, and no placeholder warning shows.
4. The footer and signature rows PASS, with no CaseType.
5. It compiles with zero MJML warnings and no mj-button.
6. The form is body-only for KP, and switching back to NDC restores its segments.
7. The full harness is green over HTTP, including the README templates-key row.
8. README and ARCHITECTURE describe both referral entries.
9. The CHANGELOG entry names the logo sources, the new height keys and the editable assumptions.
10. The Mac snapshot hash equals root.

## Test Strategy

Add a new harness section ("Referral template — Keller Postman (KP) x Sweet James") of pure `renderPredicateFixtures` rows that compile `buildReferralMjml(templates.kpSweetJamesReferral, kpContent)`. `kpContent` carries callout/step probes and `showCallout`/`showSteps: true`, so the rows prove body-only output comes from the config, not from toggle state. The asset-slot row forces `REPLACE_` URLs itself, so it is independent of the real URLs. A height row checks the aspect-correct attributes for KP and unchanged ones for NDC. Plus one picker-registration row and one `templateFormLayout` row. No mocking or localStorage.

## Hardest Decision

**Footer and signature copy.** The user supplied the address, entity, partner legal name ("Sweet James Accident Attorneys") and the full sign-off block (John Taylor / Chief Operating Officer, Client Services / Keller Postman LLC / (833) 633-0118). The sign-off needed a small builder extension (`signatureLines`) because the layout's `signature` is a single serif line. The "This message was sent to: {{Client.Email}}" line is carried over from NDC and the user accepted it.

**Colors.** Taken from kellerpostman.com's theme stylesheet (`wp-content/themes/keller-postman/assets/css/style.css`), per the user. NDC's roles map onto the site palette: navy `#0A1D40` (the site's hero/section background and heading navy) takes the ink role; green `#20CE9C` (`--bs-secondary`, used for the site's heading underlines) takes the accent rule; slate `#49545F` is muted. The site's `--bs-primary` blue `#1F61DD` (buttons/links) is not used: this layout has no button, and body links keep the app-wide standard `#0000ee` (IDEA-008). The older `#00183e` / `#00b18b` values in the `kellerPostman` / `kellerPostmanLead` entries do not match the current site and are not reused.

## Rejected Alternatives

- **Reusing the `kellerPostman` 1875×469 banner as the KP logo.** It is a wide banner, not tight-cropped artwork, so it would render tiny in the 260×83 slot. The user supplied logos.
- **Keeping the fixed 260×83 / 198×49 slots.** Neither supplied file matches those ratios (KP is 5.5:1, Sweet James 3.2:1). Outlook desktop honours the height attribute, so both would stretch there.
- **Including `alert`/`calloutBackground` colors for schema symmetry.** That is dead config for a template with no callout, and the README (TASK-044) documents them as callout-only.
- **Naming the key `kellerPostmanReferral`.** Ambiguous if a second KP referral partner arrives. `kpSweetJamesReferral` names both brands.

## Lowest Confidence Area

- **Fonts:** kellerpostman.com uses Gotham, a licensed font that email clients won't have. The template keeps the layout's Merriweather / Source Sans 3 (the user accepted this).
- **Sweet James logo hotlink:** it is served from sweetjames.com, not the SendGrid CDN.
