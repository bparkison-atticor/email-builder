---
id: TASK-081
title: "Clear untouched turn-down seeded copy when switching to a non-turn-down template"
idea: SPRINT-011-019-proposal (B11)
status: approved
created: 2026-11-03T00:00:00Z
files_owned:
  - js/editor.js
  - js/dev/harness.js
  - README.md
  - ARCHITECTURE.md
  - CHANGELOG.md
files_readonly:
  - CLAUDE.md
  - CODE-PATTERNS.md
  - js/templates.js
  - js/layouts/turndown.js
  - scripts/golden/cases.js
  - .soloflow/active/findings/SPRINT-018-findings.md
acceptance_criteria:
  - criterion: "Leaving a turn-down template clears opening, scope, closing, preheader and Sign-off only where they still hold exactly what the turn-down seed wrote"
    verification: "grep -c 'export function clearTurndownSeededCopy' js/editor.js returns 1; applyTemplateLayout calls it when the new template is not a turn-down (grep -n 'clearTurndownSeededCopy()' js/editor.js shows the call inside applyTemplateLayout); harness row 'Turn-down round trip: leaving a turn-down template clears untouched seeded copy' passes"
  - criterion: "Typed or edited copy survives the switch; an untouched turn-down preheader is replaced on a turn-down to turn-down switch"
    verification: "Harness row 'Turn-down round trip: edited copy survives; an untouched preheader follows the new turn-down language' passes"
  - criterion: "No golden change"
    verification: "node scripts/golden/golden.mjs check prints 'Golden check clean.'"
  - criterion: "Harness green with two new rows"
    verification: "node scripts/golden/golden.mjs harness reports fail 0, skip 0, total = T0 + 2"
  - criterion: "Docs updated"
    verification: "grep -c 'does not clear the seeded copy' README.md returns 0; grep -c 'clearTurndownSeededCopy' ARCHITECTURE.md returns at least 1; the first '## ' entry of CHANGELOG.md names TASK-081"
depends_on: []
estimated_complexity: low
epic: null
test_strategy:
  needed: true
  justification: "Changes what a template switch does to live form fields; the turn-down form section of the harness pins seeding."
  targets:
    - behavior: "Seed LR turn-down into empty fields, then clearTurndownSeededCopy empties all three editors, the preheader and the Sign-off and resets the record"
      test_file: "js/dev/harness.js"
      type: component
    - behavior: "Edited opening and typed Sign-off survive; EN-to-ES turn-down seed replaces an untouched preheader but not a typed one"
      test_file: "js/dev/harness.js"
      type: component
---

# Clear untouched turn-down seeded copy when switching to a non-turn-down template

## Objective

Selecting a turn-down template seeds the shared opening and closing editors, the preheader and the Sign-off (`seedTurndownDefaults`, `js/editor.js`). Switching to a promotional template keeps all of it. A marketer who browsed past a turn-down can therefore ship a promotional email whose hidden `mj-preview` preheader reads "This applies only to this case. Any other case or consultation with us is not affected." (FIND-SPRINT-018-3). This task clears exactly the values the turn-down seed wrote, when they are still untouched, on any switch to a non-turn-down template. It is the same "still holds a seeded default" exception the turn-down seed already applies to editors and the Sign-off. README.md:50's "does not clear" sentence is replaced.

## Implementation Steps

1. **Baseline.** Run `node scripts/golden/golden.mjs harness` (record T0; fail 0, skip 0) and `check` (clean).

2. **Record what the seed wrote (`js/editor.js`, beside `turndownSeededHtml`).** Add:
   ```js
   // Plain fields the last turn-down seed wrote ({ preheader, signoff }; null = not written).
   // A value still equal to its record is a default, not typed copy.
   export const turndownSeededPlain = { preheader: null, signoff: null };
   ```
   In `seedTurndownDefaults`:
   - when the Sign-off branch writes `els.signoff.value`, set `turndownSeededPlain.signoff = els.signoff.value`;
   - change the preheader condition to `if (!els.preheader.value.trim() || (turndownSeededPlain.preheader !== null && els.preheader.value === turndownSeededPlain.preheader))`, and inside it also set `turndownSeededPlain.preheader = els.preheader.value`. An untouched English preheader is then replaced when moving to the Spanish turn-down (and back), mirroring the editor rule.
   
   Extend the function's comment by one clause for the preheader.

3. **Clear on leave.** Add directly below `seedTurndownDefaults`:
   ```js
   // Leaving the turn-down layout: empty every field whose value is still exactly what the last
   // turn-down seed or Recipient flip wrote, so a promotional email never carries turn-down copy
   // (FIND-SPRINT-018-3). Typed or edited copy is kept.
   export function clearTurndownSeededCopy() { … }
   ```
   - For each `q` of `[bodyAboveQuill, turndownScopeQuill, bodyBelowQuill]`: `if (turndownSeededHtml.has(q) && q.root.innerHTML === turndownSeededHtml.get(q)) setRichEditorHtml(q, '');` and then `turndownSeededHtml.delete(q)` regardless.
   - If `turndownSeededPlain.preheader !== null && els.preheader.value === turndownSeededPlain.preheader`, set `els.preheader.value = ''` and `els.preheaderCount.textContent = '0'`.
   - Do the same for `els.signoff` with `turndownSeededPlain.signoff`.
   - Reset both record fields to `null`.
   - Do not write the literal `function clearTurndownSeededCopy` anywhere outside its declaration.
   
   In `applyTemplateLayout`, after `syncTemplateFormLayout();` and before the seed calls, add `if (!isTurndownLayout(tpl)) clearTurndownSeededCopy();`. A following letterhead seed then fills the now-empty Sign-off with its own default.

4. **Harness (`js/dev/harness.js`, Section "Turn-down form — templateFormLayout, scope editor and seeding").** Add `clearTurndownSeededCopy`, `turndownSeededPlain`, `turndownSeededHtml` and `hasRichHtml` (if not yet imported) to the import lines. Add a small helper inside the section: `const snapTurndownSeeds = () => { const qs = [bodyAboveQuill, turndownScopeQuill, bodyBelowQuill]; const html = qs.map(q => turndownSeededHtml.has(q) ? turndownSeededHtml.get(q) : undefined); const plain = { ...turndownSeededPlain }; return () => { qs.forEach((q, i) => html[i] === undefined ? turndownSeededHtml.delete(q) : turndownSeededHtml.set(q, html[i])); Object.assign(turndownSeededPlain, plain); }; };`. Call it in the `try`/`finally` of the two existing `seedTurndownDefaults` rows too, so they stop leaking seed records (no row-count change).

   Both new rows follow the existing rows' save/restore pattern: editor HTML, `snapshotEditorHistory(qs)` (CODE-PATTERNS Quill-history gotcha), Sign-off, preheader, preheader count and `snapTurndownSeeds()`.
   - **Row 1:** `Turn-down round trip: leaving a turn-down template clears untouched seeded copy`. Empty the three editors (`'silent'`), the Sign-off and the preheader, and set both `turndownSeededPlain` fields to `null`. Call `seedTurndownDefaults(templates.lernerRoweTurnDown)` and then `clearTurndownSeededCopy()`. Assert all three editors are `!hasRichHtml(...)`, the preheader and Sign-off are `''`, the count is `'0'`, and both record fields are `null`.
   - **Row 2:** `Turn-down round trip: edited copy survives; an untouched preheader follows the new turn-down language`.
     - From empty, seed LR turn-down. Run `bodyAboveQuill.insertText(0, 'Edited. ', 'silent')`, set the Sign-off to `'Kind regards,'`, then call `clearTurndownSeededCopy()`. Assert the opening still starts with `Edited.`, the closing is empty, the Sign-off is `'Kind regards,'` and the preheader is `''`.
     - Then from empty, seed `lernerRoweTurnDown` and then `lernerRoweTurnDownEs`. Assert the preheader equals `templates.lernerRoweTurnDownEs.turndown.preheader`.
     - Set the preheader to `'Typed'` and seed `lernerRoweTurnDown`. Assert it is still `'Typed'`.

5. **Gates.** Run `node scripts/golden/golden.mjs check` (clean: every case loads fresh on `postmanLaw`, so nothing is seeded before the case template) and `harness` (T0 + 2, fail 0, skip 0).

6. **Docs, same task.**
   - **`README.md`, Workflow (grep `does not clear the seeded copy`):** replace "Switching back to a promotional template does not clear the seeded copy." with "Switching to a template that is not a turn-down clears the turn-down opening, scope, closing, preheader and Sign-off it filled in, unless you edited them; anything you typed stays. Switching between turn-down templates also swaps an untouched preheader to the new template's language."
   - **`ARCHITECTURE.md`, turn-down bullet** (the one naming `seedTurndownDefaults()` and `turndownSeededHtml`): add that `applyTemplateLayout()` calls `clearTurndownSeededCopy()` when the new template is not a turn-down. It empties each editor still equal to its `turndownSeededHtml` entry, and the preheader and Sign-off still equal to `turndownSeededPlain`. Also add that the preheader follows the same replace-if-untouched rule as the editors.
   - **`ARCHITECTURE.md`, Data Model** "DOM form values" bullet: add that `turndownSeededPlain` (module-level in `js/editor.js`, session-only, never persisted) records the seeded preheader and Sign-off.
   - **`CHANGELOG.md`:** new top entry `## <execution date> — Fixed: turn-down copy no longer follows you into promotional templates` covering the clear-on-leave rule, the preheader language swap, the two new rows and total, and the clean golden check.

## Acceptance Criteria

1. `clearTurndownSeededCopy` exists and runs on every switch to a non-turn-down template.
2. Untouched seeded values are cleared and typed or edited values survive.
3. An untouched turn-down preheader is replaced on a turn-down to turn-down switch.
4. The golden check is clean.
5. The harness shows T0 + 2, fail 0, skip 0.
6. README, ARCHITECTURE and CHANGELOG are updated.

## Test Strategy

Two new predicate rows in the turn-down form section, as in Step 4. They write to live Quill editors, so they take `snapshotEditorHistory` before writing and restore content and then history in `finally`. They also restore the seed records through the new `snapTurndownSeeds` helper, which the two existing seeding rows adopt as well.

## Hardest Decision

Tracking what the seed wrote rather than matching against "any template's known default". A known-defaults list (as the Sign-off rule in `seedTurndownDefaults` uses) would also clear a "Take care," or a turn-down preheader the marketer typed on purpose. Recording the exact value the seed wrote clears only true seed output. That matches how `turndownSeededHtml` already treats the editors.

## Rejected Alternatives

- **A `render()` warning when a non-turn-down preheader equals a turn-down preheader:** it leaves the bad copy in place, and the body editors' turn-down wording would still ship. Reconsider only if the user prefers README.md:50's "does not clear" behaviour (the skeptic's counterfactual).
- **Clear `history` after clearing:** this keeps Ctrl+Z able to bring the copy back, which is a reasonable undo of an automatic change. `applyTurndownVariantDefaults` clears history only because it swaps one variant's wording for another.

## Lowest Confidence Area

- **Product intent.** This reverses a documented behaviour (README.md:50). If the user wants the old behaviour, drop this task.
- **Editor HTML equality.** `setRichEditorHtml` normalizes through Quill. `turndownSeededHtml` stores the post-normalization HTML, so equality holds for untouched editors, but any Quill-side normalization after a template switch would make the clear a no-op. The row 1 assertion catches that.
