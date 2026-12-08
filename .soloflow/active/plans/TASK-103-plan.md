---
id: TASK-103
idea: inline
status: approved
created: 2026-11-23T12:00:00-05:00
files_owned:
  - js/templates.js
  - js/dev/harness.js
  - scripts/golden/template-groups.test.mjs
  - scripts/golden/snapshots/
  - README.md
  - CHANGELOG.md
  - ARCHITECTURE.md
files_readonly:
  - js/layouts/letterhead.js
  - js/compile.js
  - js/template-groups.js
  - scripts/golden/golden.mjs
  - CODE-PATTERNS.md
acceptance_criteria:
  - criterion: "templates.nationalDisabilityCenterV2 exists, named 'National Disability (ND) - ENG - Promotional v2', tenant ND / lang ENG / type Promotional, layout 'letterheadSM', no unsubscribeHtml / disclosureHtml, no letterhead.headerBand, and the nationalDisabilityCenter banner entry is byte-for-byte unchanged"
    verification: "Read js/templates.js; git diff shows no change inside the nationalDisabilityCenter entry"
  - criterion: "The entry compiles with zero MJML errors via buildLetterheadSMMjml, renders the 2px navy #1B2A47 + 1px gold #E3B437 double rule, the DBC logo linked to https://nationdisability.com, the Steven signature block, the proof line, a link to https://nationdisability.com/contact/results/, the {{Case.CaseType}} disclosure, and a navy Unsubscribe link last"
    verification: "New harness section rows (Section 20c2e) assert these; run `node scripts/golden/golden.mjs harness` and confirm the new rows PASS"
  - criterion: "Offline unit tests pass, including template-groups.test.mjs with nationalDisabilityCenterV2 in MAP and an ND Promotional ordering assertion ['nationalDisabilityCenter', 'nationalDisabilityCenterV2']"
    verification: "node --test scripts/golden/*.test.mjs exits 0"
  - criterion: "Golden snapshots are recaptured for the new entry (default + full) and any form.html snapshots whose picker markup changed; `golden.mjs check` passes afterwards"
    verification: "node scripts/golden/golden.mjs capture, then node scripts/golden/golden.mjs check exits 0; diff of existing compiled snapshots shows only picker/form changes, no compiled-email changes for other entries"
  - criterion: "Docs updated in the same task: dated CHANGELOG entry, README template paragraph and letterheadSM list, ARCHITECTURE Template configs bullet's letterheadSM list"
    verification: "grep nationalDisabilityCenterV2 in README.md, CHANGELOG.md, ARCHITECTURE.md"
depends_on: []
estimated_complexity: medium
---

# Add National Disability (ND) - ENG - Promotional v2 (letterheadSM)

## Objective

Give National Disability a Promotional v2 template in the letterheadSM ("v2") format, as was done for Wettermark Keith (`wettermarkKeithV2`) and Lerner & Rowe (`lernerRoweV2`), placed beside the untouched `nationalDisabilityCenter` banner entry.

## Decisions already made by the user (do not re-ask)

- New entry beside the existing one (do not modify `nationalDisabilityCenter`).
- White header with the 2px / 1px double rule (LR v2 / Sweeney Merrigan style), NO `headerBand`.
- Signer is Steven. Website is https://nationdisability.com.

## Content (sourced from nationdisability.com on 2026-11-23)

- Key `nationalDisabilityCenterV2`; name `"National Disability (ND) - ENG - Promotional v2"`; `tenant: "ND", lang: "ENG", type: "Promotional"`; `layout: 'letterheadSM'`.
- CTA: `ctaBackgroundColor: "#1B2A47"`, `ctaTextColor: "#ffffff"`, plus `ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE`, `ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR`.
- `letterhead.colors`: `{ ink: "#1B2A47", accent: "#E3B437", muted: "#4A5872", canvas: "#EEF1F5" }` (the `nationalDisabilityCenterTurnDown` / `ndcWkReferral` palette). Check that the letterheadSM builder renders the 2px ink + 1px accent double rule when there is no headerBand (as lernerRoweV2 does).
- Logo: same DBC lockup as `nationalDisabilityCenterTurnDown` — `https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/bdc8acc3-4739-4c4d-bda8-8ab6c7f2e9d1/1907x612.png`, `logoAlt: "Disability Benefit Center"`, `logoWidth: 240`, `logoHeight: 77`, `logoPlaceholder: "DBC logo"`, `logoHref: "https://nationdisability.com"`.
- `contactLabel: "Call Now"`, `phone: "(833) 922-2799"` (the 24/7 line on nationdisability.com).
- `signoff: "Sincerely,"`, `signature: "Steven"`, `signatureLines: ["Client Care Manager", "National Disability", "(833) 922-2799"]` (same shape as wettermarkKeithV2's Steven block).
- `letterhead.footer`:
  - `ruleColor: "#DCE1E8"` (light navy-grey rule over the #EEF1F5 canvas family).
  - `badges: []` — the site's award images are placeholder data URIs, so there are no real badge files; no `recognizedLabel`.
  - `proofLine: "Over $1.5 billion recovered for clients. More than 100,000 cases won. 50+ years of combined experience."` (home page stat blocks "$1.5B+ Recovered for Clients", "100K+ Cases Won", "50+ Years Combined Experience").
  - `linkLabel: "Read client reviews"`, `linkUrl: "https://nationdisability.com/contact/results/"` (the site's "Reviews & Results" page; there is no separate case-results page).
  - `legalHtml` (trusted HTML, same paragraph style as wettermarkKeithV2):
    1. `You are receiving this email because you contacted National Disability about a potential {{Case.CaseType}} claim. If you no longer wish to receive these messages, use the unsubscribe link below.`
    2. `Attorney Advertising. Case results vary. Prior results do not guarantee a similar outcome.` (wording from the site footer; add a code comment "confirm with legal").
    3. `This message was sent to: {{Client.Email}}<br>This message was sent by: National Disability, 100 Grandview Pl, Suite 530, Birmingham, AL 35243`
    4. `<a href="{{{unsubscribe}}}" style="color:#1B2A47;text-decoration:underline;">Unsubscribe</a>` last.
- Add a short leading comment on the entry in the style of wettermarkKeithV2's (format source, why no headerBand, why no badges, where the proof line comes from).

## Implementation Steps

1. In `js/templates.js`, insert `nationalDisabilityCenterV2` immediately after `nationalDisabilityCenter` (before `nationalDisabilityCenterTransactional`) with the content above. Leave every other entry unchanged. Read `js/layouts/letterhead.js` (`buildLetterheadSMMjml`, `buildLetterheadSMFooter`, `buildLetterheadBadgeRow`) to confirm an empty `badges` array with no `recognizedLabel` renders no badge row, and that the proof line / link render.
2. In `scripts/golden/template-groups.test.mjs`, add `nationalDisabilityCenterV2 ND ENG Promotional` to `MAP` right after the `nationalDisabilityCenter` line, and add to the `ordering` test: `assert.deepEqual(rowKeys(tenantTemplateGroups(templates, tenants, 'ND'), 'Promotional'), ['nationalDisabilityCenter', 'nationalDisabilityCenterV2']);`. Add `assert.equal(label('nationalDisabilityCenterV2'), 'Promotional v2');` in the `templateLabel` test. Check whether any other test file enumerates templates/promotional entries (grep `wettermarkKeithV2` / `kechesLeadEsV2` under scripts/) and update it consistently.
3. In `js/dev/harness.js`, add a new section after Section 20c2d (WK v2), titled `Letterhead template — National Disability (ND) ENG v2 (letterheadSM)`, modelled on the WK v2 section, with two rows: (a) config/picker row (letterheadSM, no unsubscribeHtml/disclosureHtml, no headerBand, phone (833) 922-2799, empty badges, navy CTA, option text in the picker); (b) compile row (zero MJML errors via `mjml2html(..., { validationLevel: 'soft' })`, `border-width="2px" border-color="#1B2A47"` divider present and no 4px bar, no `lh-recog-label`, `href="https://nationdisability.com/contact/results/"`, `Attorney Advertising` between `{{Case.CaseType}}` and `{{{unsubscribe}}}`, navy Unsubscribe link, and no leak of `Wettermark Keith`, `Sweet James`, `Marvin`, `Lerner`). Verify exact divider markup by reading what `buildLetterheadSMMjml` emits for lernerRoweV2 rather than assuming. If the harness has a Documentation anchor drift guard or a count of letterheadSM entries / templates, update it.
4. Docs (same task, per CLAUDE.md conventions):
   - `CHANGELOG.md`: new dated entry (2026-11-23) at the top, in the style of the wettermarkKeithV2 entry, describing `nationalDisabilityCenterV2` (format, palette, logo, header, CTA, signature, footer proof line + reviews link, legal block with "confirm with legal" note, banner entry unchanged) and the harness/test/snapshot changes.
   - `README.md`: add `nationalDisabilityCenterV2` to the letterheadSM list near line 258, and add a paragraph after the WK v2 paragraph (line ~266) describing the entry in the same style.
   - `ARCHITECTURE.md`: add `nationalDisabilityCenterV2` to the `layout: 'letterheadSM'` entry list in the Template configs bullet.
5. Run `node --test scripts/golden/*.test.mjs` — must pass.
6. Run `node scripts/golden/golden.mjs capture` (needs Edge + internet) to write snapshots for `nationalDisabilityCenterV2--default` / `--full` and refresh any form.html snapshots whose template picker changed. Inspect `git diff --stat scripts/golden/snapshots/`: other entries' compiled email output must be unchanged (only form.html picker markup may differ). Then run `node scripts/golden/golden.mjs check` and `node scripts/golden/golden.mjs harness` and confirm both pass, including the new ND v2 rows. If Edge/network is unavailable, report that explicitly rather than skipping silently.
7. Commit atomically: `feat: add ND Promotional v2 (letterheadSM)` for templates + tests + harness + snapshots, and a `docs:` commit for README/CHANGELOG/ARCHITECTURE (or one combined commit). Do not touch EmailBuilder-Mac/.

## Acceptance Criteria

- PASS if `templates.nationalDisabilityCenterV2` matches the content spec, uses letterheadSM without headerBand, and `nationalDisabilityCenter` is unchanged; FAIL otherwise.
- PASS if the new harness rows PASS under `golden.mjs harness`; FAIL if any row fails or was not added.
- PASS if `node --test scripts/golden/*.test.mjs` exits 0 with the new MAP/ordering/label assertions.
- PASS if snapshots for the new entry exist and `golden.mjs check` exits 0, with no compiled-email changes for other entries.
- PASS if CHANGELOG, README and ARCHITECTURE all mention `nationalDisabilityCenterV2` accurately.
