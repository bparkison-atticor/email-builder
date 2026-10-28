---
id: TASK-064
idea: IDEA-014
status: approved
created: 2026-10-28T00:00:00Z
files_owned:
  - index.html
  - CHANGELOG.md
  - ARCHITECTURE.md
  - README.md
  - CODE-PATTERNS.md
files_readonly:
  - CLAUDE.md
  - .soloflow/archive/ideas/IDEA-014.md
acceptance_criteria:
  - criterion: "A #recipientSeg segment (shown only for turn-down templates) carries a toggle built by createModuleToggle('turndownOnBehalf', ..., false, onRecipientToggle, false); it starts off (variant A) on every load and never touches localStorage"
    verification: "grep -c \"createModuleToggle('turndownOnBehalf'\" index.html returns 1; harness rows 'DOM: #recipientSeg carries the recipient toggle' and 'recipient toggle never writes emailBuilder.module.turndownOnBehalf' show PASS"
  - criterion: "Flipping the toggle always overwrites the opening, scope and closing editors with the new variant's defaults (A: defaults.self, B: defaults.onBehalf); the construction-time onChange call does not overwrite anything"
    verification: "grep -c \"function applyTurndownVariantDefaults\" index.html returns 1; harness row 'applyTurndownVariantDefaults overwrites all three editors' shows PASS (saves and restores the editors)"
  - criterion: "readTurndownContent().onBehalf mirrors the toggle; the panel shows the Relationship row between Injured party and Status when on"
    verification: "Harness row 'readTurndownContent().onBehalf mirrors the toggle' shows PASS; manual: flip the toggle and the preview gains the Relationship row and the B wording"
  - criterion: "seedTurndownDefaults seeds from the current variant via turndownVariantDefaults(tpl, onBehalf)"
    verification: "grep -c \"function turndownVariantDefaults\" index.html returns 1; harness row 'turndownVariantDefaults' shows PASS"
  - criterion: "templateFormLayout returns recipientSegHidden false only for turn-down and true for every other template"
    verification: "Harness row 'templateFormLayout: recipientSegHidden' shows PASS"
  - criterion: "Variant-B visual match at 640px and 320px"
    verification: "Manual: toggle on, test data with InjuredParty; compare Desktop and a 320px viewport with template-B-desktop.png / template-B-mobile-320.png under C:/Users/brand/Downloads/Email template variations/export/2a/screenshots/ if present: Relationship row between Injured party and Status, labels stack on mobile"
  - criterion: "The PROD_NEEDLE_FLOORS entry for createModuleToggle(' is raised to 7 with its description naming the Recipient toggle; whole harness has zero FAIL rows"
    verification: "Ctrl+Shift+T on http://127.0.0.1:8080/ shows no FAIL, including the 'createModuleToggle(': at least 7 production call sites' row"
  - criterion: "Docs ship in the same commit"
    verification: "grep -c \"Recipient\" ARCHITECTURE.md >= 1; grep -c \"turndownOnBehalf\" ARCHITECTURE.md >= 1; grep -c \"Recipient\" README.md >= 1; grep -c \"Recipient\" CODE-PATTERNS.md >= 1; grep -c \"Recipient\" CHANGELOG.md >= 1"
depends_on: [TASK-063]
estimated_complexity: medium
epic: turndown-templates
test_strategy:
  needed: true
  justification: "Adds a seventh module toggle with persist=false, an always-overwrite copy swap and a new content flag reaching the builder; persistence, the overwrite and the construction-time guard all need harness coverage."
  targets:
    - behavior: "turndownVariantDefaults returns defaults.self for false and defaults.onBehalf for true (pure)"
      test_file: "index.html"
      type: unit
    - behavior: "applyTurndownVariantDefaults overwrites typed copy in all three editors for B and back to A; editors restored afterwards"
      test_file: "index.html"
      type: integration
    - behavior: "Recipient toggle DOM placement, aria role=switch, starts off, and localStorage.getItem('emailBuilder.module.turndownOnBehalf') === null (direct localStorage per harness convention)"
      test_file: "index.html"
      type: integration
    - behavior: "readTurndownContent().onBehalf === recipientToggle.isOn(); templateFormLayout recipientSegHidden across all templates"
      test_file: "index.html"
      type: unit
---

# Recipient toggle (A self / B on behalf) with Relationship row and swapped defaults

## Objective

Let one turn-down template entry cover both reference files with a session-only Recipient toggle. Off (A) means the recipient is the injured party. On (B) means they contacted the firm on someone else's behalf: the builder adds the Relationship row between Injured party and Status, and the opening, scope and closing copy is always replaced with the B defaults (decision 1). The toggle reuses `createModuleToggle` with `persist = false`, so the variant resets to A on every load and nothing is written to `localStorage` (decisions 2 and 3). Merge tokens stay raw.

## Implementation Steps

Working-tree note: keep the uncommitted user edits in `index.html`, `ARCHITECTURE.md`, `CHANGELOG.md` and `README.md`, and use grep anchors.

1. **Markup.**
   - Insert this immediately before `<div class="seg" id="bodyAboveSeg">`:
     ```html
     <div class="seg seg-turndown" id="recipientSeg" hidden>
       <div class="seg-head">
         <span class="seg-title">Recipient</span>
         <span class="seg-tag">turn-down</span>
       </div>
       <div class="hint" id="recipientHint">Off: the recipient is the injured party (Case type, Injured party, Status). On: they contacted us on someone else's behalf, which adds the Relationship row. Flipping it replaces the opening, scope and closing copy with that version's default.</div>
     </div>
     ```
     Put an HTML comment inside `.seg-head` saying the toggle is appended by JS.
   - In CSS, add `.seg-turndown .seg-head .module-toggle { margin-left: auto; }` beside the referral rule.
   - In `els`, add `recipientSeg: document.getElementById('recipientSeg')`.
2. **Turn-down section.**
   - Declare `let turndownOnBehalf = false;` above `function readTurndownContent`, commented: it mirrors the Recipient toggle (same reason as `calloutEnabled`: `onChange` fires during construction).
   - Set `onBehalf: turndownOnBehalf` in `readTurndownContent`.
   - Add the pure `function turndownVariantDefaults(tpl, onBehalf) { const d = tpl.turndown.defaults; return (onBehalf ? d.onBehalf : d.self) || {}; }`.
   - Add `function applyTurndownVariantDefaults(tpl, onBehalf)`. It calls `setRichEditorHtml` on `bodyAboveQuill` / `turndownScopeQuill` / `bodyBelowQuill` with `openingHtml` / `scopeHtml` / `closingHtml`, always overwriting.
3. **Refactor `seedTurndownDefaults`.** Have it take `d` from `turndownVariantDefaults(tpl, onBehalf)`, and change the `applyTemplateLayout` call to `seedTurndownDefaults(tpl, turndownOnBehalf)`.
4. **Toggle.** Next to the Callout/Steps toggles (grep `const stepsToggle = createModuleToggle`), add:
   ```js
   function onRecipientToggle(isOn) {
     const changed = isOn !== turndownOnBehalf;
     turndownOnBehalf = isOn;
     const tpl = templates[els.template.value];
     if (changed && isTurndownLayout(tpl)) applyTurndownVariantDefaults(tpl, isOn);
     scheduleRender();
   }
   const recipientToggle = createModuleToggle('turndownOnBehalf', 'On behalf of someone else', false, onRecipientToggle, false);
   document.querySelector('#recipientSeg .seg-head').appendChild(recipientToggle.element);
   ```
   Comment it: non-persisting by decision; the construction-time call has `changed === false` and therefore never overwrites copy.
5. **`templateFormLayout` / `syncTemplateFormLayout`.** Add `recipientSegHidden: false` to the turn-down branch and `recipientSegHidden: true` to every other branch. Add `els.recipientSeg.hidden = layout.recipientSegHidden;`.
6. **Harness.**
   - In `function renderTestHarness`, raise the `PROD_NEEDLE_FLOORS` value for `"createModuleToggle('"` from 6 to 7, and change its description to "Seven production callers … Dark mode, and Recipient".
   - Add a section `harnessSection(body, 'Turn-down recipient toggle (A / B)')` after the TASK-063 section. Rows:
     - (a) `turndownVariantDefaults` returns `defaults.self` for false and `defaults.onBehalf` for true. The B opening contains 'case for {{InjuredParty.First}}' and the A opening contains 'about your {{CaseType.FriendlyName}} case'.
     - (b) Overwrite. Save the three editors' innerHTML. Put `<p>Typed</p>` in each (silent). Call `applyTurndownVariantDefaults(templates.lernerRoweTurnDown, true)` and assert each editor holds its B default text and no 'Typed'. Call it with false and assert the A text. Restore in `finally` with `setContents(q.clipboard.convert({ html: saved }), 'silent')`.
     - (c) DOM: `#recipientSeg .seg-head .module-toggle` exists with `role="switch"`; `#recipientSeg.hidden === !isTurndownLayout(selected)`.
     - (d) `localStorage.getItem('emailBuilder.module.turndownOnBehalf') === null`. Call `localStorage` directly, per the harness convention.
     - (e) `readTurndownContent(templates.lernerRoweTurnDown).onBehalf === recipientToggle.isOn()`.
     - (f) Every template key: `recipientSegHidden === !isTurndownLayout(tpl)`.
7. **Docs (same commit).**
   - `CHANGELOG.md`: add bullets to the turn-down entry for the Recipient toggle, the always-overwrite flip, no persistence and the harness rows with the total.
   - `ARCHITECTURE.md`:
     - UI controls bullet: "all six module toggles" becomes seven, listing Recipient (`#recipientSeg`, grep `id="recipientSeg"`, non-persisting).
     - Data Model `localStorage` bullet: the Recipient toggle (`turndownOnBehalf`) is built with `persist: false` and neither reads nor writes storage.
     - Template configs bullet: flipping it calls `applyTurndownVariantDefaults` (grep `function applyTurndownVariantDefaults`).
   - `README.md` turn-down workflow subsection: the Recipient toggle (off = injured party, on = on behalf, which adds Relationship), resets to off on reload, and flipping replaces the copy (also the way to reset copy to defaults).
   - `CODE-PATTERNS.md` `createModuleToggle` entry: add Recipient to the canonical non-persisting callers. In the "onChange fires during construction" gotcha, cite `onRecipientToggle`'s previous-state compare as the pattern for callbacks with side effects.
8. Run the harness (zero FAIL), then do the manual variant-B visual and flip checks.

## Acceptance Criteria

- The Recipient toggle exists only on the turn-down form, starts off on every load and writes no `localStorage` key.
- Flipping always replaces opening, scope and closing with the other variant's defaults; page load never overwrites.
- On (B) adds Relationship between Injured party and Status.
- Seeding follows the current variant.
- The needle floor is 7, and the harness has zero FAIL rows.
- The variant-B 640px / 320px visual check matches the screenshots.
- Docs are updated.

## Test Strategy

Add the rows in step 6 to the harness in `index.html`. The overwrite row mutates the three live editors and must restore them silently in `finally`. The render it schedules runs after the restore, so the preview is unchanged. The persistence row uses `localStorage` directly, as the harness requires for persistence probes. Visual parity is checked manually against the local screenshots.

## Hardest Decision

Guarding the overwrite against `createModuleToggle`'s construction-time `onChange`. That call happens at load. With a naive handler it would overwrite (or try to seed) copy before the template is even known. Tracking `turndownOnBehalf` and acting only when the state actually changes avoids a special "initializing" flag. It follows the existing `calloutEnabled` / `stepsEnabled` mirror pattern.

## Rejected Alternatives

- **A new segmented two-option control:** rejected by decision 3 and the memory note that toggles stay on the shared factory. It would only make sense if a third recipient variant appeared.
- **Overwrite only untouched fields:** rejected by decision 1.
- **Persist the variant:** rejected by decision 2.

## Lowest Confidence Area

- **Toggle wording:** the toggle label ("On behalf of someone else") with off meaning A is my wording. The marketer may prefer explicit A / B text.
- **Switching templates:** the variant state carries across template switches within a session. That is harmless with one turn-down brand, but a second brand would inherit the current variant on selection.
