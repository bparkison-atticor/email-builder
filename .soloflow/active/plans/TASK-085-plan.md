---
id: TASK-085
idea: inline
status: approved
created: 2026-11-09T00:00:00Z
files_owned:
  - js/templates.js
  - js/layouts/letterhead.js
  - js/dev/harness.js
  - scripts/golden/snapshots/sweetJames--default/
  - scripts/golden/snapshots/sweetJamesEs--default/
  - CHANGELOG.md
  - ARCHITECTURE.md
  - README.md
files_readonly:
  - js/editor.js
  - js/compile.js
  - js/layouts/turndown.js
  - scripts/golden/golden.mjs
  - scripts/golden/cases.js
  - CODE-PATTERNS.md
acceptance_criteria:
  - criterion: "templates.sweetJames and templates.sweetJamesEs exist with layout 'letterheadSM' and the exact config values listed in the plan, placed directly after sweeneyMerriganTurnDownEs in the templates map"
    verification: "Read js/templates.js; node import check of keys, names, layout, colors, phone, logoUrl, footer.badges length 0"
  - criterion: "buildLetterheadTopSections / buildLetterheadHeaderTable render a navy header band (section background, white label, yellow phone) and a single 4px accent bar instead of the 2px ink + 1px accent double rule ONLY when letterhead.headerBand is set"
    verification: "node script importing js/layouts/letterhead.js: buildLetterheadSMMjml(templates.sweetJames, content) contains background-color=\"#0A1254\" on the header section, color:#FFFFFF label, color:#F9E800 phone, border-width=\"4px\" border-color=\"#F9E800\", and no border-width=\"2px\" divider"
  - criterion: "Every existing template renders byte-identical (headerBand absent => old output)"
    verification: "node scripts/golden/golden.mjs check reports no diffs for any pre-existing case; only the two new sweetJames*--default snapshot dirs are added"
  - criterion: "Both new entries compile through MJML without errors and the badge row is absent"
    verification: "Golden capture produces compiled.html for sweetJames--default and sweetJamesEs--default; compiled HTML contains no 'Recognized by' / 'Reconocidos por' and no lh-recog-label cell"
  - criterion: "Harness rows cover the two new entries and the headerBand branch; harness is green"
    verification: "node scripts/golden/golden.mjs harness reports fail 0"
  - criterion: "Offline unit tests still pass"
    verification: "node --test scripts/golden/*.test.mjs"
  - criterion: "Docs updated in the same task: dated CHANGELOG entry (2026-11-09), ARCHITECTURE.md Template configs bullet lists sweetJames/sweetJamesEs among letterheadSM entries and documents the optional letterhead.headerBand token; README template list updated if it enumerates templates"
    verification: "grep sweetJames and headerBand in CHANGELOG.md and ARCHITECTURE.md"
depends_on: []
estimated_complexity: medium
---

# Sweet James (SJ) ENG + ESP promotional templates (letterheadSM + navy header band)

## Objective

Add Sweet James Accident Attorneys promotional templates (English and Spanish) based on the Sweeney Merrigan `letterheadSM` format, with a navy header band (matching sweetjames.com's header) because the supplied logo is white-on-transparent and would be invisible on the white card.

## Background facts (verified from sweetjames.com / abogado.sweetjames.com on 2026-11-09)

- Site header: background `#0A1254`, white logo, white label "Get Help Now. Open 24/7", phone "(800) 900-0000" in yellow `#F9E800` bold, yellow "CALL NOW!" button with black (`#000000`) text.
- Site palette: navy `#0A1254`, yellow `#F9E800`, light page bg `#F0F2FA`, border grey `#D0D5E8`.
- Results page headline: "Over $1 Billion Recovered for Clients"; largest result $22,750,000 jury verdict, wrongful death, San Bernardino County, CA. No awards/badges shown.
- Results disclaimer (EN): "Attorney Advertising — Past Results Do Not Guarantee Future Outcomes ... Each case is unique; results depend on the specific facts and legal claims ... Not all cases result in a recovery."
- Results disclaimer (ES, abogado.sweetjames.com/resultados/): "Publicidad de abogados — Los resultados anteriores no garantizan resultados futuros ... Cada caso es único; los resultados dependen de los hechos específicos y las reclamaciones legales ... No todos los casos resultan en una compensación."
- Spanish header label: "Obtenga ayuda ahora. Abierto las 24 horas". Spanish site root: https://abogado.sweetjames.com/ ; Spanish results: https://abogado.sweetjames.com/resultados/
- Mailing address (fixtures/SJ-Newsletter-100126.html): Sweet James, 4220 Von Karman Ave, Suite 200, Newport Beach, CA 92660. Newsletter disclaimer offices line: "Offices throughout the country including Los Angeles (B. Taghavi); Las Vegas (N. Hagen); Phoenix (D. Catanese); Atlanta (A. McCumber)."
- Logo file: https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/ee4d7253-14a0-4f62-9c80-dbf64da0cede/238x74.png (238x74, white artwork, transparent bg). Render 200x62 (own aspect ratio).

## Implementation Steps

### 1. Builder: optional `letterhead.headerBand` (js/layouts/letterhead.js)

Token shape: `headerBand: { background, labelColor, phoneColor }`. When `tpl.letterhead.headerBand` is absent, output MUST be byte-identical to today (all letterhead, letterheadSM and turndown entries share these helpers; the golden check guards this).

- `buildLetterheadHeaderTable(tpl)`: when `l.headerBand` is set, the contact label uses `color:${band.labelColor}` (instead of `c.muted`) and the phone link uses `color:${band.phoneColor}` (instead of `c.ink`). Nothing else changes.
- `buildLetterheadTopSections(tpl, sidePad)`: when `headerBand` is set:
  - the header section becomes `<mj-section padding="24px ${sidePad} 24px ${sidePad}" background-color="${band.background}" css-class="lh-pad">` (same inner column/table);
  - the double-rule section is replaced by a single full-width accent bar: `<mj-section padding="0"><mj-column><mj-divider padding="0" border-width="4px" border-color="${c.accent}" /></mj-column></mj-section>`.
  - Keep the same indentation contract described in the function comment.
- Update the comments at the top of the file / above these functions to mention the optional band (production comments must not contain a doc-anchor needle — see CODE-PATTERNS.md).

### 2. Template entries (js/templates.js)

Insert directly after `sweeneyMerriganTurnDownEs`, with a short comment explaining: based on sweeneyMerrigan's letterheadSM format; navy headerBand because the logo is white; no badge row (no awards on the results page); proof line and disclaimer from sweetjames.com/results (confirm with legal).

`sweetJames`:

```
name: "Sweet James (SJ) - ENG - Promotional",
layout: 'letterheadSM',
ctaBackgroundColor: "#F9E800",
ctaTextColor: "#000000",
ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
letterhead: {
  colors: { ink: "#0A1254", accent: "#F9E800", muted: "#6b6b6b", canvas: "#F0F2FA" },
  headerBand: { background: "#0A1254", labelColor: "#FFFFFF", phoneColor: "#F9E800" },
  logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/ee4d7253-14a0-4f62-9c80-dbf64da0cede/238x74.png",
  logoAlt: "Sweet James Accident Attorneys",
  logoWidth: 200, logoHeight: 62,
  logoPlaceholder: "SJ logo",
  logoHref: "https://sweetjames.com",
  contactLabel: "Get Help Now. Open 24/7",
  phone: "(800) 900-0000",
  signoff: "Sincerely,",
  signature: "The Sweet James Team",
  signatureLines: ["Sweet James Accident Attorneys", "(800) 900-0000"],
  footer: {
    ruleColor: "#D0D5E8",
    badges: [],
    proofLine: "Over $1 billion recovered for clients, including a $22.75 million jury verdict in a wrongful death case.",
    linkLabel: "See case results",
    linkUrl: "https://sweetjames.com/results/",
    legalHtml: three <p> plus the unsubscribe <p>, same style attributes as sweeneyMerrigan's legalHtml
  }
}
```

legalHtml paragraphs (EN):
1. "You have received this email because you contacted Sweet James to represent you in a potential {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately."
2. "Attorney Advertising. Past results do not guarantee future outcomes; each case is unique and results depend on the specific facts and legal claims. Not all cases result in a recovery. Offices throughout the country including Los Angeles (B. Taghavi); Las Vegas (N. Hagen); Phoenix (D. Catanese); Atlanta (A. McCumber)."
3. "This message was sent to: {{Client.Email}}<br>This message was sent by: Sweet James Accident Attorneys, 4220 Von Karman Ave, Suite 200, Newport Beach, CA 92660"
4. `<p style="margin:0;"><a href="{{{unsubscribe}}}" style="color:#0A1254;text-decoration:underline;">Unsubscribe</a></p>`

No `unsubscribeHtml` / `disclosureHtml` (letterheadSM contract). No `recognizedLabel`.

`sweetJamesEs`: identical to `sweetJames` except:
- `name: "Sweet James (SJ) - ESP - Promotional"`
- `logoHref: "https://abogado.sweetjames.com/"`
- `contactLabel: "Obtenga ayuda ahora. Abierto las 24 horas"`
- phone unchanged "(800) 900-0000" (user: same number as English) in `phone` and `signatureLines`
- `signoff: "Atentamente,"`, `signature: "El equipo de Sweet James"` (signatureLines unchanged: firm name stays English)
- footer: `proofLine: "Más de $1 mil millones recuperados para nuestros clientes, incluido un veredicto del jurado de $22.75 millones en un caso de muerte por negligencia."` (literal UTF-8; the builder escapes it), `linkLabel: "Ver resultados de casos"`, `linkUrl: "https://abogado.sweetjames.com/resultados/"`
- legalHtml (trusted HTML, entities like sweeneyMerriganEs; NO {{CaseType.FriendlyName}}, same reason as sweeneyMerriganEs):
  1. "Ud. ha recibido este correo electr&oacute;nico porque se puso en contacto con Sweet James para que le represente en una posible reclamaci&oacute;n. Si ya no desea recibir estos mensajes, comun&iacute;quese con nosotros de inmediato."
  2. "Publicidad de abogados. Los resultados anteriores no garantizan resultados futuros; cada caso es &uacute;nico y los resultados dependen de los hechos espec&iacute;ficos y las reclamaciones legales. No todos los casos resultan en una compensaci&oacute;n. Oficinas en todo el pa&iacute;s, incluidas Los &Aacute;ngeles (B. Taghavi); Las Vegas (N. Hagen); Phoenix (D. Catanese); Atlanta (A. McCumber)."
  3. "Este mensaje fue enviado a: {{Client.Email}}<br>Este mensaje fue enviado por: Sweet James Accident Attorneys, 4220 Von Karman Ave, Suite 200, Newport Beach, CA 92660"
  4. unsubscribe link text "Cancelar suscripci&oacute;n", color #0A1254.

### 3. Harness (js/dev/harness.js)

Add a section after the Sweeney Merrigan ESP section (follow the existing 20c2 / SM ESP section style) with rows asserting:
- both entries are in the picker with exact names, layout letterheadSM, no unsubscribeHtml/disclosureHtml, phone "(800) 900-0000" in both, empty badges;
- buildLetterheadSMMjml(sweetJames) has the band section background `#0A1254`, label `#FFFFFF`, phone `#F9E800`, a 4px `#F9E800` divider, no 2px ink divider, and no lh-recog-label;
- sweeneyMerrigan's output still has the 2px/1px double rule and no header background (headerBand-absent path).
Rows must not write to live editors (or must restore Quill history — see CODE-PATTERNS.md).

### 4. Golden snapshots

Run `node scripts/golden/golden.mjs capture` (needs Edge + internet), then confirm only `scripts/golden/snapshots/sweetJames--default/` and `sweetJamesEs--default/` are new and no existing snapshot changed (`node scripts/golden/golden.mjs check`, `git status scripts/golden/snapshots`). Commit the two new snapshot dirs. If a harness assertion on template counts or PRODUCTION_SOURCE_FLOOR breaks, update it with justification.

### 5. Docs

- CHANGELOG.md: new top entry `## 2026-11-09 — Added: Sweet James (SJ) promotional templates (ENG + ESP)` describing the entries, the optional `letterhead.headerBand` token (absent = unchanged output), the claims source (sweetjames.com/results, 2026-11-09) and that the proof line and disclaimer need legal confirmation.
- ARCHITECTURE.md Template configs bullet: add `sweetJames`, `sweetJamesEs` to the letterheadSM list and document `letterhead.headerBand` (optional; header section background, label/phone colors, 4px accent bar replaces the double rule).
- README.md: if it enumerates templates, add the two entries.

### 6. Verify and commit

Run `node --test scripts/golden/*.test.mjs`, the golden check and the harness. Atomic commits (feat for builder + templates, test for harness + snapshots, docs).

## Acceptance Criteria

1. Both entries exist with the exact values above (pass: values match; fail: any drift).
2. Header band renders only when `headerBand` is set (pass: SJ output has band markup; SM output unchanged).
3. Golden check: zero diffs on pre-existing cases; only two new snapshot dirs.
4. New templates compile; no badge row.
5. Harness fail 0.
6. `node --test` passes.
7. CHANGELOG + ARCHITECTURE (+ README if applicable) updated.
