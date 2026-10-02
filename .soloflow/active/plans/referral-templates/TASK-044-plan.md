---
id: TASK-044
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
  - CODE-PATTERNS.md   # Documentation Conventions + harness renderer rules; no entry describes the referral builder, nothing to correct
  - CLAUDE.md
  - .soloflow/active/ideas/IDEA-009.md
acceptance_criteria:
  - criterion: "Availability and shown-section helpers exist and are pure"
    verification: "grep -n 'function referralModuleAvailability(r)' index.html returns exactly 1 match; grep -n 'function referralSectionsShown(r, showCallout, showSteps)' index.html returns exactly 1 match; neither function body references els., document. or a Quill instance (read the two function bodies)"
  - criterion: "referralAssetUrls skips step icons when steps are off or unavailable"
    verification: "grep -n 'function referralAssetUrls(r, showSteps = true)' index.html returns exactly 1 match; Ctrl+Shift+T row 'referralAssetUrls: 6 slots for NDC, 2 with steps off, 2 for a config without steps' PASSes"
  - criterion: "buildReferralMjml omits the callout section and/or steps section per content.showCallout / content.showSteps, and ignores bodyBelowHtml when neither renders"
    verification: "Ctrl+Shift+T rows 'showCallout false: callout omitted, steps and second body field kept', 'showSteps false: steps and step icons omitted, callout kept', 'Both off: single body field — no callout, no steps, second body ignored, sign-off kept, zero MJML warnings' and 'Config without callout/steps keys renders body-only even with both flags on' all PASS"
  - criterion: "NDC output is unchanged when the flags are omitted or both true"
    verification: "Ctrl+Shift+T row 'Flags omitted render exactly like showCallout/showSteps true (NDC parity)' PASSes, and the pre/post View HTML capture from Implementation Steps 0 and 10 is byte-identical: `cmp -s <scratch>/ndc-before.html <scratch>/ndc-after.html` exits 0 (or PowerShell `(Get-FileHash <scratch>\\ndc-before.html).Hash -eq (Get-FileHash <scratch>\\ndc-after.html).Hash` returns True)"
  - criterion: "Header placeholder labels come from config, not hard-coded strings"
    verification: "grep -n \"referralPlaceholder('DBC logo'\" index.html returns 0 matches; grep -n \"referralPlaceholder('WK logo'\" index.html returns 0 matches; grep -n 'logoPlaceholder: \"DBC logo\"' index.html returns 1 match; grep -n 'partnerLogoPlaceholder: \"WK logo\"' index.html returns 1 match; Ctrl+Shift+T rows 'REPLACE_ image slots render placeholders; a real URL renders an <img>' and 'Header placeholder labels come from config, with Logo / Partner logo fallbacks' PASS"
  - criterion: "Full harness is green over HTTP, including the Section 16 anchor-drift guard"
    verification: "Served via `python -m http.server 8080 --bind 127.0.0.1`, Ctrl+Shift+T at http://127.0.0.1:8080/ shows every row PASS (no FAIL, no SKIPPED), including every Section 16 row and the 'README documents every key used by the templates map' row"
  - criterion: "README documents the optional callout/steps config and the new placeholder-label keys"
    verification: "grep -n 'logoPlaceholder' README.md returns >=1 match; grep -n 'partnerLogoPlaceholder' README.md returns >=1 match; grep -n 'grep `function referralModuleAvailability`' README.md returns 1 match"
  - criterion: "ARCHITECTURE.md Template configs bullet states that callout and steps config is optional"
    verification: "grep -n 'referralModuleAvailability' ARCHITECTURE.md returns >=1 match, and that match is inside the bullet beginning '- **Template configs**'"
  - criterion: "Dated CHANGELOG entry ships in the same commit"
    verification: "CHANGELOG.md's first '## ' heading is dated with the commit date and its body names referralModuleAvailability, referralSectionsShown, the referralAssetUrls(r, showSteps = true) signature change, the content.showCallout / content.showSteps fields, the logoPlaceholder / partnerLogoPlaceholder keys, NDC output unchanged, and the Mac snapshot refresh"
  - criterion: "Mac bundle snapshot is byte-identical to root"
    verification: "PowerShell `(Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash` returns True (or `cmp -s index.html EmailBuilder-Mac/index.html` exits 0)"
depends_on: []
estimated_complexity: medium
epic: referral-templates
test_strategy:
  needed: true
  justification: "Adds conditional branches to the pure referral builder and changes a shared helper's signature; NDC byte-parity must be guarded. The in-app Ctrl+Shift+T harness (renderTestHarness) is the project's only test surface."
  targets:
    - behavior: "Flags omitted produce byte-identical MJML to showCallout:true/showSteps:true (NDC parity)"
      test_file: "index.html"
      type: unit
    - behavior: "Each flag off independently omits its section; both off also ignores bodyBelowHtml and still compiles with zero MJML warnings and no mj-button"
      test_file: "index.html"
      type: unit
    - behavior: "A referral config without calloutEyebrow/stepsHeading/stepIcons/defaults renders body-only with no throw"
      test_file: "index.html"
      type: unit
    - behavior: "referralAssetUrls slot counts (6 / 2 / 2)"
      test_file: "index.html"
      type: unit
    - behavior: "Placeholder labels read from config, with 'Logo' / 'Partner logo' fallbacks"
      test_file: "index.html"
      type: unit
---

# Referral builder: optional callout and steps sections (pure layer)

## Objective

Make the referral layout's callout and steps sections optional inside the pure builder, without changing any form UI yet. A section renders only when the template's config provides it (availability) AND the caller's content says it is on (`content.showCallout` / `content.showSteps`, where an omitted flag means on). When neither renders, the layout collapses to a single body field: `bodyBelowHtml` is ignored and the first body block sits directly above the sign-off. Header placeholder labels move from hard-coded `'DBC logo'` / `'WK logo'` into config. This is the foundation for TASK-045 (form toggles) and TASK-046 (the body-only KP x Sweet James template). The NDC WK Referral output must stay byte-identical.

## Implementation Steps

0. **Pre-flight.**
   - Run `git status --porcelain -- index.html EmailBuilder-Mac/index.html README.md CHANGELOG.md ARCHITECTURE.md`. If any line prints, STOP and report BLOCKED. Do not stash or commit someone else's work.
   - Run `(Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash` and record the result for step 11.
   - **Capture the NDC baseline before editing anything:**
     1. Serve with `python -m http.server 8080 --bind 127.0.0.1` and open http://127.0.0.1:8080/ in a fresh tab.
     2. Pick **NDC WK - ENG - Referral** so the defaults are seeded.
     3. Type `Probe above` in the first body editor and `Probe below` in the second.
     4. Leave everything else as it is. Note the Gmail Promo Tab toggle state and keep it identical for step 10.
     5. Open **View HTML**, select all of the textarea, and save it verbatim to `<scratchpad>/ndc-before.html`.

1. **Add two pure helpers** in `index.html`, directly below `function isPlaceholderAsset` (inside the "Referral layout" block):
   ```js
   // Which optional referral sections a config can render at all. A section is
   // available only when its config is present — a body-only referral template
   // simply omits the callout keys and/or the steps keys.
   function referralModuleAvailability(r) {
     return {
       callout: typeof r.calloutEyebrow === 'string',
       steps: Array.isArray(r.stepIcons) && r.stepIcons.length > 0,
     };
   }

   // Which optional sections actually render: available AND switched on.
   // An omitted (undefined) flag counts as on, so pre-toggle callers and
   // fixtures keep rendering every available section.
   function referralSectionsShown(r, showCallout, showSteps) {
     const avail = referralModuleAvailability(r);
     return {
       callout: avail.callout && showCallout !== false,
       steps: avail.steps && showSteps !== false,
     };
   }
   ```
   Do not mention either function name in any other production comment. The Section 16 guard forbids needle literals in production comments.

2. **Change `referralAssetUrls`.** Replace it with:
   ```js
   // Every image slot a referral render will actually use, in render order.
   // Step icons count only when the steps section renders.
   function referralAssetUrls(r, showSteps = true) {
     const shown = referralSectionsShown(r, true, showSteps);
     return [r.logoUrl, r.partnerLogoUrl, ...(shown.steps ? r.stepIcons.map(icon => icon.url) : [])];
   }
   ```
   Leave the single caller in `render()` (`referralAssetUrls(tpl.referral)`) unchanged in this task. TASK-045 passes the toggle state.

3. **Config (`templates.ndcWkReferral.referral`).**
   - Add `logoPlaceholder: "DBC logo",` on the line after `logoAlt`.
   - Add `partnerLogoPlaceholder: "WK logo",` on the line after `partnerLogoAlt`.
   - Extend the existing `// REPLACE_ URLs render as dashed placeholders…` comment with one clause: the dashed slots are labelled by `logoPlaceholder` / `partnerLogoPlaceholder`.
   - Change no other value.

4. **`buildReferralMjml(tpl, content)`:**
   - a. After `const r = tpl.referral; const c = r.colors;`, add:
     ```js
     const shown = referralSectionsShown(r, content.showCallout, content.showSteps);
     const bodyOnly = !shown.callout && !shown.steps;
     ```
   - b. Placeholder labels:
     - In the `logo` ternary, replace `referralPlaceholder('DBC logo', …` with `referralPlaceholder(r.logoPlaceholder || 'Logo', …`.
     - In `partnerLogo`, replace `referralPlaceholder('WK logo', …` with `referralPlaceholder(r.partnerLogoPlaceholder || 'Partner logo', …`.
     - Leave all other arguments byte-identical.
   - c. Gate the step rows: `const stepRows = shown.steps ? r.stepIcons.map(…).join('\n') : '';`. The map body stays byte-identical.
   - d. Extract the two optional sections into consts:
     - Cut the callout `<mj-section padding="8px ${sidePad} 28px ${innerPad}" ${stripe}>` … `</mj-section>` block verbatim out of the return template. It runs from its leading 6 spaces through its closing tag and the newline after it.
     - Do the same for the steps `<mj-section padding="8px ${sidePad} 24px ${innerPad}" ${stripe}>` … `</mj-section>` block.
     - Define `const calloutSection = shown.callout ? \`…callout block…\n\` : '';` and `const stepsSection = shown.steps ? \`…steps block…\n\` : '';`. Each string must start with the 6-space indent of `<mj-section` and end with `</mj-section>` followed by exactly one newline.
     - In the return template, put `${calloutSection}${stepsSection}` at the start of the line that now begins `      <mj-section padding="0 ${sidePad} 40px ${innerPad}"`. The result reads `${calloutSection}${stepsSection}      <mj-section padding="0 …`.
     - index.html is CRLF, but template-literal line terminators normalize to LF. Moving lines verbatim therefore preserves the output bytes. Do not hand-type `\r`.
   - e. In the final section, replace `${richTextToMjText(content.bodyBelowHtml, tpl, bodyOpts)}` with `${bodyOnly ? '' : richTextToMjText(content.bodyBelowHtml, tpl, bodyOpts)}`.
   - f. Keep `calloutBody` / `calloutNote` as they are. They read only `content`, and only `calloutSection` uses them.
   - g. Rewrite the `// Pure. \`content\` is the shape readReferralContent() returns.` comment to also say three things: `content.showCallout` / `content.showSteps` are optional booleans where undefined means on; a section renders only if its config is present and its flag is on; when neither renders, `bodyBelowHtml` is ignored and the layout has a single body field. Also update the "Referral layout" header comment above `const REFERRAL_SERIF` so it says the callout and the step list are optional sections.

5. **Do not touch `readReferralContent`, `applyTemplateLayout`, `runCopyAction` or any form markup.** That is TASK-045. With no flags passed, the live app renders exactly as before.

6. **Harness, Section 18** (inside `renderTestHarness`, after the existing `renderPredicateFixtures(body, [...])` call for Section 18). Add a second `renderPredicateFixtures(body, [...])` call under the same section header. Every new line must be indented: the Section 16 bounds logic relies on the harness's only column-0 line being its closing brace. Shared setup:
   ```js
   const optProbe = {
     preheader: '', promoJsonLd: '',
     bodyAboveHtml: '<p>AboveProbe</p>', bodyBelowHtml: '<p>BelowProbe</p>',
     calloutHeadline: 'CalloutProbe', calloutBody: 'CalloutBodyProbe', calloutNote: '',
     steps: ['StepProbe1', 'StepProbe2', 'StepProbe3', 'StepProbe4'],
   };
   const { calloutEyebrow: _ce, stepsHeading: _sh, stepIcons: _si, defaults: _df, ...bodyOnlyReferral } = referralTpl.referral;
   const bodyOnlyTpl = { ...referralTpl, referral: bodyOnlyReferral };
   const refHasCallout = (m) => m.includes('css-class="ref-callout"') || m.includes('CalloutProbe');
   const refHasSteps = (m) => m.includes(referralTpl.referral.stepsHeading) || m.includes('StepProbe1');
   ```
   Use `css-class="ref-callout"`, not bare `ref-callout`: the `mj-style` media query always contains `.ref-callout`. Fixtures, each with a description:
   - `'Flags omitted render exactly like showCallout/showSteps true (NDC parity)'`: `buildReferralMjml(referralTpl, optProbe) === buildReferralMjml(referralTpl, { ...optProbe, showCallout: true, showSteps: true })`.
   - `'Both on: callout, steps and both body fields render'`: `refHasCallout && refHasSteps && includes('AboveProbe') && includes('BelowProbe')`.
   - `'showCallout false: callout omitted, steps and second body field kept'`.
   - `'showSteps false: steps and step icons omitted, callout kept'`. Also assert that no `referralTpl.referral.stepIcons[i].url` appears.
   - `'Both off: single body field — no callout, no steps, second body ignored, sign-off kept, zero MJML warnings'`. Assert: `!refHasCallout && !refHasSteps && !includes('BelowProbe') && includes('AboveProbe') && includes(escapeHtml(referralTpl.referral.signature)) && compileReferral(referralTpl, content).errors.length === 0 && !includes('<mj-button')`.
   - `'Config without callout/steps keys renders body-only even with both flags on'`: `bodyOnlyTpl` with `{ ...optProbe, showCallout: true, showSteps: true }`, same assertions as both-off.
   - `'referralAssetUrls: 6 slots for NDC, 2 with steps off, 2 for a config without steps'`: lengths 6, 2 (`referralAssetUrls(referralTpl.referral, false)`) and 2 (`referralAssetUrls(bodyOnlyReferral)`).
   - `'Header placeholder labels come from config, with Logo / Partner logo fallbacks'`. Force both URLs to `'REPLACE_PROBE'`:
     - With `logoPlaceholder: 'LogoLabelProbe'` and `partnerLogoPlaceholder: 'PartnerLabelProbe'`, the MJML includes both labels.
     - With both keys deleted, it includes `>Logo</td>` and `>Partner logo</td>`.
   - Keep the existing four Section 18 rows unchanged. The `'DBC logo'` row still passes via the config key.

7. **README.md, Templates section, the `referral` bullet:**
   - Say `calloutEyebrow` and `stepsHeading`/`stepIcons`/`defaults` are optional. Leaving the callout keys or the steps keys out makes that section unavailable. Cite the deciding construct as grep `function referralModuleAvailability` (callout available when `calloutEyebrow` is a string; steps available when `stepIcons` is a non-empty array).
   - Say `colors.alert` / `colors.calloutBackground` are needed only when the callout is present.
   - Add `logoPlaceholder` / `partnerLogoPlaceholder` (the labels shown in the dashed stand-ins; default `Logo` / `Partner logo`).
   - When no optional section renders, the second body field is not used.
   - Keep every existing inline-code key name.

8. **ARCHITECTURE.md**, the `- **Template configs**` bullet: append one sentence saying the referral object's callout and steps config is optional, decided by `referralModuleAvailability()` (grep `function referralModuleAvailability`), and that `buildReferralMjml` renders a section only when it is available and its content flag is on. Leave the `#referralSeg` wording for TASK-045.

9. **Run the harness.** Serve over HTTP and press Ctrl+Shift+T. Every row must PASS. Section 16 must run (SKIPPED is not acceptable).

10. **Compare against the baseline.** Reload, repeat step 0's capture exactly (same template, same two probe strings, same Promo toggle state), and save to `<scratchpad>/ndc-after.html`. `cmp -s` (or a Get-FileHash comparison) must report identical. If they differ, diff them, fix the builder, and repeat.

11. **Mac snapshot.**
    - If step 0's hashes matched, copy root `index.html` over `EmailBuilder-Mac/index.html` and confirm the hashes now match.
    - If they did not match, apply the same edits by hand and report the pre-existing divergence as a finding. Do not overwrite silently.

12. **CHANGELOG.md.** Add a new top entry `## <date> — Changed: referral layout callout and steps are optional (builder)` with `### Changed` bullets covering:
    - the two helpers;
    - the `referralAssetUrls(r, showSteps = true)` signature;
    - the `content.showCallout` / `content.showSteps` fields (undefined = on);
    - `bodyBelowHtml` ignored when neither section renders;
    - `logoPlaceholder` / `partnerLogoPlaceholder` replacing the hard-coded labels;
    - no form/UI change yet and NDC output byte-identical;
    - the harness rows added;
    - "Applied to the `EmailBuilder-Mac/` snapshot copy as well."

13. Commit `feat(TASK-044): optional callout and steps sections in the referral builder`, touching only the five owned files.

## Acceptance Criteria

1. Both helpers exist exactly once and are pure. FAIL if either reads DOM or Quill state.
2. `referralAssetUrls(r, showSteps = true)` exists and the slot-count row PASSes.
3. The four section-gating rows PASS.
4. The parity row PASSes and the before/after NDC View HTML captures are byte-identical.
5. No hard-coded `'DBC logo'` / `'WK logo'` `referralPlaceholder(` calls remain; the config keys exist; both placeholder rows PASS.
6. The full harness is green over HTTP, Section 16 included.
7. README documents the optional sections, the anchor and the two new keys.
8. The ARCHITECTURE Template configs bullet names `referralModuleAvailability`.
9. The top CHANGELOG entry covers the listed points.
10. The Mac snapshot hash equals root.

## Test Strategy

Add eight predicate rows to harness Section 18 (`renderTestHarness`, via `renderPredicateFixtures`, never hand-rolled rows). They exercise `buildReferralMjml` against fixed probe content (`optProbe`) and a synthetic body-only config built by destructuring the optional keys off `ndcWkReferral.referral`. No live form state, localStorage or mocking. The existing four Section 18 rows must keep passing unmodified. Byte-parity is guarded twice: in-harness (flags omitted ≡ both true) and by the pre/post View HTML capture against the pre-change build.

## Hardest Decision

How to make sections optional without touching NDC output. Moving each `<mj-section>` block verbatim into a conditional const and interpolating both at the start of the following line keeps the on/on bytes identical by construction. Treating an undefined flag as on means today's caller (`readReferralContent`, which passes no flags) and the existing fixtures need no change. Availability is inferred from the presence of existing keys (`calloutEyebrow`, `stepIcons`) rather than new `hasCallout`/`hasSteps` booleans. That avoids a second source of truth that could disagree with the content actually present.

## Rejected Alternatives

- **Explicit `showCallout`/`showSteps` booleans in the template config.** Two ways to say the same thing; a config with `showSteps: true` but no `stepIcons` would crash. I would revisit this only if a template needed a section's config present but permanently off.
- **A separate `referralBody` layout and builder.** It duplicates the header, footer and stripe markup and contradicts the user's toggle answer.
- **Rendering `bodyBelowHtml` in body-only mode (merge).** The editor is hidden in that state (TASK-045), so the preview would show copy the marketer cannot find or edit. The CTA microcopy precedent is hide-and-drop, and TASK-045 adds a warning when hidden copy exists.

## Lowest Confidence Area

- The pre/post View HTML capture needs a real browser session. If the executor has no browser automation, report it and fall back to reviewing the `git diff` of `buildReferralMjml`: the two section blocks must appear as moved lines with no character changes. Flag the parity check as unverified rather than claiming it passed.
- CRLF handling: if the executor's editor writes the extracted consts with different whitespace (tabs, trailing spaces), parity breaks silently except via step 10.
