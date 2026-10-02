---
id: TASK-045
idea: IDEA-009
status: approved
created: 2026-10-02T00:00:00Z
files_owned:
  - index.html
  - EmailBuilder-Mac/index.html
  - README.md
  - CHANGELOG.md
  - ARCHITECTURE.md
  - CODE-PATTERNS.md
files_readonly:
  - CLAUDE.md
  - .soloflow/active/ideas/IDEA-009.md
  - .soloflow/active/plans/TASK-044-plan.md
acceptance_criteria:
  - criterion: "#referralSeg is split into a Callout segment and a Steps segment, each with a collapsible .seg-body"
    verification: "grep -n 'id=\"referralSeg\"' index.html returns 0 matches; grep -n 'id=\"calloutSeg\"' index.html returns 1; grep -n 'id=\"stepsSeg\"' index.html returns 1; grep -n 'class=\"seg-body\" id=\"calloutSegBody\"' index.html returns 1; grep -n 'class=\"seg-body\" id=\"stepsSegBody\"' index.html returns 1; grep -n 'id=\"bodyBelowSeg\"' index.html returns 1; grep -n 'referralSeg' index.html returns 0 matches"
  - criterion: "Two new persisted display toggles built with createModuleToggle, wired like ctaToggle/promoToggle"
    verification: "grep -n \"createModuleToggle('callout', 'Callout', true, onCalloutToggle)\" index.html returns 1; grep -n \"createModuleToggle('steps', 'Steps', true, onStepsToggle)\" index.html returns 1; grep -n \"document.querySelector('#calloutSeg .seg-head').appendChild(calloutToggle.element)\" index.html returns 1; grep -n \"document.querySelector('#stepsSeg .seg-head').appendChild(stepsToggle.element)\" index.html returns 1; manually: with NDC WK - ENG - Referral selected, flip Callout off → its fields collapse and the preview drops the callout; reload → still off and localStorage.getItem('emailBuilder.module.callout') === 'false' (DevTools console); same for Steps / emailBuilder.module.steps"
  - criterion: "Toggle state reaches the pure builder only via readReferralContent"
    verification: "grep -n 'showCallout: calloutEnabled' index.html returns 1 and grep -n 'showSteps: stepsEnabled' index.html returns 1, both inside function readReferralContent; buildReferralMjml's body contains no reference to calloutToggle, stepsToggle, calloutEnabled or stepsEnabled (read the function)"
  - criterion: "Form layout is decided by one pure helper covering every template/toggle combination"
    verification: "grep -n 'function templateFormLayout(tpl, calloutOn, stepsOn)' index.html returns 1; every row in the Ctrl+Shift+T section 'Referral form layout — templateFormLayout' PASSes"
  - criterion: "One body field: with callout and steps both off (or unavailable) the second body editor is hidden and the first is relabelled 'above sign-off'"
    verification: "Manual, NDC WK - ENG - Referral: both toggles off → the second Body segment (#bodyBelowSeg) is hidden and #bodyAboveTag reads 'above sign-off'; Callout off + Steps on → #bodyAboveTag reads 'above steps' and #bodyBelowSeg is visible; both on → 'above callout' / 'above sign-off' as before"
  - criterion: "Hidden second-body copy is never dropped silently"
    verification: "Manual, NDC: type 'HiddenProbe' in the second body editor, then turn both toggles off → the #warn banner contains 'second Body field' and View HTML contains no 'HiddenProbe'; turn Steps back on → editor reappears with 'HiddenProbe' intact and the warning clears"
  - criterion: "Copy validation only requires fields of sections that render"
    verification: "Manual, NDC with body copy filled: clear the callout headline and step 1, turn both toggles off, click Copy HTML → copies (no 'Add callout headline' / 'step 1' error); turn Callout on → Copy HTML reports 'Add callout headline' only; turn Steps on → also reports 'step 1'"
  - criterion: "Placeholder warning ignores step icons when steps are off"
    verification: "grep -n 'referralAssetUrls(tpl.referral, stepsEnabled)' index.html returns 1 (inside render())"
  - criterion: "NDC output with both toggles on is unchanged from before this task"
    verification: "Same capture procedure as TASK-044 steps 0/10 (NDC defaults, 'Probe above' / 'Probe below', same Promo toggle state), taken at the pre-task HEAD and after: `cmp -s <scratch>/ndc-before.html <scratch>/ndc-after.html` exits 0"
  - criterion: "PROD_NEEDLE_FLOORS raised to 6 with a matching description"
    verification: "grep -n \"const PROD_NEEDLE_FLOORS = { \\\"createModuleToggle('\\\": 6 };\" index.html returns 1; grep -n 'Six production callers are expected for this needle: CTA, Promo, Callout, Steps, Test data, and Dark mode.' index.html returns 1; Ctrl+Shift+T row \"createModuleToggle(': at least 6 production call sites (found 6)\" PASSes"
  - criterion: "Full harness is green over HTTP, including Section 16"
    verification: "Served via python -m http.server 8080 --bind 127.0.0.1, Ctrl+Shift+T shows every row PASS (no FAIL, no SKIPPED)"
  - criterion: "ARCHITECTURE.md bullets corrected (Template configs, Quill editors, UI controls, Data Model)"
    verification: "grep -n 'referralSeg' ARCHITECTURE.md returns 0; grep -n 'emailBuilder.module.callout' ARCHITECTURE.md returns >=1 and grep -n 'emailBuilder.module.steps' ARCHITECTURE.md returns >=1 (Data Model section); grep -n 'all four module toggles' ARCHITECTURE.md returns 0; grep -n 'six module toggles' ARCHITECTURE.md returns 1; grep -n 'grep `function templateFormLayout`' ARCHITECTURE.md returns 1"
  - criterion: "CODE-PATTERNS.md and README.md reflect the new toggles and segments"
    verification: "grep -n 'CTA, Promo, Callout, Steps, Test data' CODE-PATTERNS.md returns 1; grep -n 'Callout & steps' README.md returns 0; grep -n 'Callout & steps' ARCHITECTURE.md returns 0; README's `layout` bullet names separate **Callout** and **Steps** sections with display toggles and the hidden second body field"
  - criterion: "Dated CHANGELOG entry ships in the same commit"
    verification: "CHANGELOG.md's first '## ' heading is dated with the commit date and names: the #calloutSeg / #stepsSeg split, the Callout and Steps toggles, the new localStorage keys emailBuilder.module.callout and emailBuilder.module.steps (default on, global), the single-body-field behavior and its warning, the copy-validation change, PROD_NEEDLE_FLOORS 4 → 6, and the Mac snapshot refresh"
  - criterion: "Mac bundle snapshot is byte-identical to root"
    verification: "PowerShell `(Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash` returns True"
depends_on: [TASK-044]
estimated_complexity: high
epic: referral-templates
test_strategy:
  needed: true
  justification: "Adds two persisted UI toggles, conditional form visibility, copy-validation branches and a new warning path; the harness's production call-site floor must move with the new callers."
  targets:
    - behavior: "templateFormLayout returns the right segment visibility and body tags for: standard template; NDC on/on, off/on, on/off, off/off; body-only config"
      test_file: "index.html"
      type: unit
    - behavior: "DOM: #calloutSeg and #stepsSeg each carry a .module-toggle in their .seg-head; #referralSeg is gone; #calloutSegBody / #stepsSegBody are .seg-body"
      test_file: "index.html"
      type: component
    - behavior: "readReferralContent() reports showCallout/showSteps equal to calloutEnabled/stepsEnabled"
      test_file: "index.html"
      type: unit
    - behavior: "PROD_NEEDLE_FLOORS floor of 6 for createModuleToggle(' with updated description"
      test_file: "index.html"
      type: integration
---

# Callout and Steps display toggles in the referral form

## Objective

Give the referral layout's callout and steps their own display toggles, using the shared `createModuleToggle()` factory and wired exactly like `ctaToggle` / `promoToggle`. To do so, split the single `#referralSeg` ("Callout & steps") form segment into a Callout segment and a Steps segment. Toggle state reaches the pure builder (TASK-044) only through `readReferralContent()`.

A template whose referral config lacks a section has that whole segment hidden, toggle included. **Design decision:** absent config means the section is unavailable. Picking a template never forces or rewrites toggle state.

When neither section renders, the form shows one body field. The second editor is hidden, the first is relabelled "above sign-off", and any copy left in the hidden editor raises a `#warn` notice instead of disappearing silently. Copy validation requires only the fields of sections that render.

## Implementation Steps

0. **Pre-flight.**
   - Run `git status --porcelain -- index.html EmailBuilder-Mac/index.html README.md CHANGELOG.md ARCHITECTURE.md CODE-PATTERNS.md`. Any output means STOP and report BLOCKED.
   - Record the Mac snapshot hash comparison.
   - Capture `<scratchpad>/ndc-before.html` using the TASK-044 step 0 procedure (NDC defaults, `Probe above` / `Probe below`, note the Promo toggle state).
   - Confirm TASK-044 landed: grep `function referralSectionsShown` must match in index.html.

1. **Markup (index.html, replace the `#referralSeg` block).** Replace the `<!-- Shown only for templates with layout: 'referral' … -->` comment and the whole `<div class="seg seg-referral" id="referralSeg" hidden>…</div>` with two segments in this order.
   - Keep every field's markup (ids, labels, placeholders, hints) byte-identical.
   - Update the HTML comment to say both are shown only for referral templates whose config provides that section, and that `templateFormLayout` decides.
   ```html
   <div class="seg seg-referral seg-callout" id="calloutSeg" hidden>
     <div class="seg-head">
       <span class="seg-title">Callout</span>
       <span class="seg-tag">referral</span>
       <!-- callout toggle appended here by JS -->
     </div>
     <div class="seg-body" id="calloutSegBody">
       …calloutHeadline / calloutBody / calloutNote .field blocks, unchanged…
     </div>
   </div>
   <div class="seg seg-referral seg-steps" id="stepsSeg" hidden>
     <div class="seg-head">
       <span class="seg-title">Steps</span>
       <span class="seg-tag">referral</span>
       <!-- steps toggle appended here by JS -->
     </div>
     <div class="seg-body" id="stepsSegBody">
       …the referralStep1-4 .field block, unchanged…
     </div>
   </div>
   ```
   The `{module}Body` id convention is not usable here because `id="calloutBody"` is already the callout textarea; hence `calloutSegBody` / `stepsSegBody`. Also add `id="bodyBelowSeg"` to the `<div class="seg">` that wraps `#bodyBelow` (the segment containing `id="bodyBelowLabel"`).

2. **CSS.** Next to `.seg-promo .seg-head .module-toggle { margin-left: auto; }`, add `.seg-referral .seg-head .module-toggle { margin-left: auto; }`. Keep the existing `.seg.seg-referral` / `.seg-referral textarea` rules. Both new segments carry `seg-referral`.

3. **`els`.** Remove `referralSeg`. Add `calloutSeg`, `stepsSeg`, `calloutSegBody`, `stepsSegBody` and `bodyBelowSeg` via `document.getElementById`.

4. **Pure layout helper.** Add it next to `function applyTemplateLayout`. Its return keys must be exactly these six:
   ```js
   // Pure: which form segments show and how the body editors are labelled,
   // for a template and the two referral toggle states.
   function templateFormLayout(tpl, calloutOn, stepsOn) {
     if (!isReferralLayout(tpl)) {
       return { ctaSegHidden: false, calloutSegHidden: true, stepsSegHidden: true,
                bodyBelowSegHidden: false, bodyAboveTag: 'above CTA', bodyBelowTag: 'below CTA' };
     }
     const avail = referralModuleAvailability(tpl.referral);
     const shown = referralSectionsShown(tpl.referral, calloutOn, stepsOn);
     return {
       ctaSegHidden: true,
       calloutSegHidden: !avail.callout,
       stepsSegHidden: !avail.steps,
       bodyBelowSegHidden: !shown.callout && !shown.steps,
       bodyAboveTag: shown.callout ? 'above callout' : shown.steps ? 'above steps' : 'above sign-off',
       bodyBelowTag: 'above sign-off',
     };
   }
   ```
   A segment that is available but toggled off stays visible (collapsed), so its toggle stays reachable.

5. **Apply the layout.**
   - Add `function syncTemplateFormLayout()`. It reads `templateFormLayout(templates[els.template.value], calloutEnabled, stepsEnabled)` and assigns `els.ctaSeg.hidden`, `els.calloutSeg.hidden`, `els.stepsSeg.hidden`, `els.bodyBelowSeg.hidden`, `els.bodyAboveTag.textContent` and `els.bodyBelowTag.textContent`.
   - Rewrite `applyTemplateLayout()` to call `syncTemplateFormLayout()`, then seed defaults only when present: `if (isReferralLayout(tpl) && tpl.referral.defaults) seedReferralDefaults(tpl.referral.defaults);`.
   - In `seedReferralDefaults`, change `defaults.steps[i]` to `(defaults.steps || [])[i]`.
   - Update the comment above `applyTemplateLayout` (Callout and Steps segments, unavailable sections hidden, CTA toggle state left alone).

6. **Toggles.** Add this directly after the `promoToggle` block (after `document.querySelector('.seg-promo .seg-head').appendChild(promoToggle.element);`):
   ```js
   // Referral Callout / Steps display toggles — collapse their fields and drop
   // the section from the email when OFF (persisted under emailBuilder.module.*).
   // calloutEnabled / stepsEnabled mirror the toggle state (like testDataEnabled
   // and darkModeEnabled): createModuleToggle fires onChange during construction,
   // before the other toggle's const exists, so the shared form sync cannot read
   // calloutToggle/stepsToggle directly. Both must be declared before either toggle.
   let calloutEnabled = true;
   let stepsEnabled = true;
   function onCalloutToggle(isOn) {
     calloutEnabled = isOn;
     els.calloutSegBody.classList.toggle('collapsed', !isOn);
     syncTemplateFormLayout();
     scheduleRender();
   }
   const calloutToggle = createModuleToggle('callout', 'Callout', true, onCalloutToggle);
   document.querySelector('#calloutSeg .seg-head').appendChild(calloutToggle.element);
   function onStepsToggle(isOn) {
     stepsEnabled = isOn;
     els.stepsSegBody.classList.toggle('collapsed', !isOn);
     syncTemplateFormLayout();
     scheduleRender();
   }
   const stepsToggle = createModuleToggle('steps', 'Steps', true, onStepsToggle);
   document.querySelector('#stepsSeg .seg-head').appendChild(stepsToggle.element);
   ```
   Use the persisting default (no 5th argument), so state is global under `emailBuilder.module.callout` / `emailBuilder.module.steps`. Do not hand-roll a toggle.

7. **`readReferralContent()`.** Add `showCallout: calloutEnabled,` and `showSteps: stepsEnabled,` after `steps: …`. `buildReferralMjml` stays untouched and pure.

8. **`render()` warnings**, inside the `if (isReferralLayout(tpl)) {` block:
   - Change the placeholder count to `referralAssetUrls(tpl.referral, stepsEnabled)`.
   - Then add:
     ```js
     const shownSections = referralSectionsShown(tpl.referral, calloutEnabled, stepsEnabled);
     if (!shownSections.callout && !shownSections.steps && hasRichHtml(bodyBelowQuill.root.innerHTML)) {
       warnings.push('The second Body field has copy that is hidden and not included in this email — the callout and steps are off, so only the first Body field is used. Move that copy into Body, or turn the callout or steps back on (or switch to a template that has them) to edit it.');
     }
     ```

9. **`runCopyAction()`.** Inside `if (referral) { … }`:
   - Compute `const shownSections = referralSectionsShown(templates[els.template.value].referral, calloutEnabled, stepsEnabled);`.
   - Wrap the callout headline/body checks in `if (shownSections.callout) { … }` and the four-steps loop in `if (shownSections.steps) { … }`.
   - Update the comment above to say callout fields and steps are required only when that section renders.
   - Body copy (`bodyAboveQuill`) stays required.

10. **Harness.**
    - a. In Section 16, change `const PROD_NEEDLE_FLOORS = { "createModuleToggle('": 4 };` to `6`. Change the description's first sentence to `'Six production callers are expected for this needle: CTA, Promo, Callout, Steps, Test data, and Dark mode.'` and keep the rest of the sentence chain verbatim.
    - b. If any `MODULE_TOGGLE_FIXTURES` description lists the persisting callers (e.g. 'every existing caller (cta, promo, testData)'), add callout and steps to that list.
    - c. Add a new section after Section 18: `harnessSection(body, 'Referral form layout — templateFormLayout');` followed by `renderPredicateFixtures(body, [...])`. Compare with `const layoutMatches = (actual, expected) => Object.entries(expected).every(([k, v]) => actual[k] === v);`. Rows:
      - standard template (`templates.postmanLaw`);
      - NDC (true, true), (false, true), (true, false), (false, false), each with the full expected six-key object derived from step 4;
      - TASK-044's `bodyOnlyTpl` with (true, true): both segments hidden, `bodyBelowSegHidden: true`, `'above sign-off'` (if `bodyOnlyTpl` is not in scope, rebuild it the same way);
      - DOM row: `document.getElementById('referralSeg') === null`, `document.querySelector('#calloutSeg .seg-head .module-toggle')` and `document.querySelector('#stepsSeg .seg-head .module-toggle')` both non-null, and `#calloutSegBody` / `#stepsSegBody` both have class `seg-body`;
      - `readReferralContent().showCallout === calloutEnabled && readReferralContent().showSteps === stepsEnabled`. Read-only: do not flip live toggles.
    - Every new harness line must be indented (no column-0 lines inside `renderTestHarness`).

11. **Docs.**
    - **ARCHITECTURE.md:**
      - *Template configs*: replace "shows the `#referralSeg` Callout & steps fields" with the Callout (`#calloutSeg`) and Steps (`#stepsSeg`) segments, each with a display toggle. Segments for sections the config omits are hidden. Name grep `function templateFormLayout` as the deciding construct. Say the second body editor is hidden when neither section renders.
      - *Quill editors*: note that in the referral layout the two body editors sit above the callout/steps and above the sign-off, and the second is hidden when neither renders.
      - *UI controls*: "all four module toggles (CTA, Promo, Test data, Dark mode)" becomes "all six module toggles (CTA, Promo, Callout, Steps, Test data, Dark mode)".
      - *Data Model*, `localStorage` bullet: list the persisting toggle keys explicitly, including the new `emailBuilder.module.callout` and `emailBuilder.module.steps` (default on, global, not per template).
    - **CODE-PATTERNS.md**, `createModuleToggle` canonical example: "CTA, Promo, Callout, Steps, Test data (persisting) and Dark mode (non-persisting)".
    - **README.md:**
      - Templates `layout` bullet: replace "a **Callout & steps** form section appears between the two body editors" with separate **Callout** and **Steps** sections, each with an on/off toggle that persists across reloads. A section the template doesn't define is hidden. With both off, only one Body field shows and any copy left in the hidden second field is flagged above the preview and left out.
      - Workflow list: add one step after the body-copy step: "Referral templates: switch the Callout and Steps toggles on or off."
    - Do not write any new grep-anchor needle literal (`function templateFormLayout`, `id="calloutSeg"`) in a production comment.

12. **Run the harness** over HTTP; every row PASS, Section 16 included. Do the manual checks from the acceptance criteria (toggle collapse and persistence, labels, hidden-copy warning, copy validation). Capture `<scratchpad>/ndc-after.html` with both toggles on (step 0 procedure) and `cmp` it against the baseline.

13. **Mac snapshot:** copy root over `EmailBuilder-Mac/index.html` if step 0's hashes matched, otherwise hand-apply and report the divergence. Then verify the hashes match.

14. **CHANGELOG.md:** new top entry `## <date> — Added: Callout and Steps display toggles (referral layout)` with `### Added` / `### Changed` bullets covering every item in the CHANGELOG acceptance criterion, plus "Applied to the `EmailBuilder-Mac/` snapshot copy as well."

15. Commit `feat(TASK-045): Callout and Steps display toggles in the referral form`, touching only the six owned files.

## Acceptance Criteria

1. `#referralSeg` is gone and the two segments with their `.seg-body` wrappers and `#bodyBelowSeg` exist.
2. Two `createModuleToggle` callers exist, appended into each `.seg-head`; collapse, preview and persistence work manually.
3. Toggle state flows only through `readReferralContent`.
4. `templateFormLayout` exists and every row in its section PASSes.
5. One-body-field behavior and labels match in all four NDC combinations.
6. Hidden second-body copy raises the warning, is excluded from output, and returns intact when a section is re-enabled.
7. Copy validation is gated per rendered section.
8. The placeholder count passes `stepsEnabled`.
9. NDC View HTML with both toggles on is byte-identical to the pre-task baseline.
10. The floor is 6 with the six-caller description, and its row PASSes.
11. The full harness is green over HTTP.
12–13. ARCHITECTURE, CODE-PATTERNS and README pass the listed greps.
14. The CHANGELOG entry is complete.
15. The Mac snapshot hash equals root.

## Test Strategy

Add a new harness section, "Referral form layout — templateFormLayout", with pure `renderPredicateFixtures` rows across all template/toggle combinations. The pure helper is the point: form visibility is tested without flipping live toggles or writing localStorage. Add one read-only DOM row (segments, toggles, `.seg-body` wrappers, `#referralSeg` removed) and one `readReferralContent` flag row. Raise the Section 16 `PROD_NEEDLE_FLOORS` entry to 6 with the six-caller description. Behaviors that need real clicks (collapse animation, persistence across reload, the warning banner, Copy HTML validation) are manual acceptance checks, not harness rows, because flipping live toggles would mutate the marketer's persisted state.

## Hardest Decision

**Absent config versus forcing toggles off for the body-only template.** Forcing would need a setter on `createModuleToggle`, which changes the shared factory's signature and its docs. It would also overwrite the marketer's global NDC preference every time KP was picked, and KP output would still depend on toggle state. Hiding the segment whenever the config omits a section makes the KP output deterministic, leaves NDC preferences alone, and needs no factory change.

**Second-body copy.** It is hidden and dropped in body-only mode, matching the CTA microcopy precedent, with a `#warn` notice so the drop is never silent.

**Construction order.** `onChange` fires during construction. The plan uses module-scope mirrors (precedent: `testDataEnabled`, `darkModeEnabled`) so the shared sync never reads a const still in its TDZ.

## Rejected Alternatives

- **Per-template default that forces both toggles off when selected.** Rejected for the reasons above. I would reconsider if the user wants KP to offer the callout/steps as opt-in.
- **Merging bodyBelow into the single body block.** Copy would appear in the preview with no visible editor.
- **Keeping the second editor visible while it has content.** Avoids the warning but makes the field appear and disappear as the marketer types. Reconsider if the user finds the warning-plus-hide flow confusing.
- **Moving bodyBelow copy into bodyAbove automatically on toggle-off.** It mutates editor content and does not undo cleanly when toggled back on.

## Lowest Confidence Area

- **Hidden-copy UX.** The user may prefer "keep the second field visible while it has copy" over warn-and-hide. This is the most likely post-review change, and it is localized to `templateFormLayout` plus the `render()` warning.
- **Initial state.** Both toggles default on and persist globally. A marketer who turned Callout off while working on NDC will see it off next session. That is consistent with CTA/Promo, but worth a line in the README (step 11).
- The manual checks and the baseline capture need a browser session; report any that cannot be executed rather than assuming they pass.
