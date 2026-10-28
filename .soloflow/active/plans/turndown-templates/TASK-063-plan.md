---
id: TASK-063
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
  - criterion: "templateFormLayout(turndown) hides CTA, Headline, Callout, Steps, Newsletter and the Gmail Promo segment, shows both Body segments, Sign-off and the new #scopeSeg, and tags the body editors 'opening' / 'closing'; every other template returns scopeSegHidden true and promoSegHidden false"
    verification: "Harness row 'templateFormLayout: turn-down form' shows PASS; existing Section 19 / 20b / newsletter templateFormLayout rows still PASS"
  - criterion: "A #scopeSeg segment holds a createRichEditor-built editor (bold/italic/link only, compact) whose content feeds the panel's scope paragraph through readTurndownContent"
    verification: "grep -c 'id=\"scopeSeg\"' index.html returns 1; grep -c \"turndownScopeQuill\" index.html >= 3; harness rows 'DOM: #scopeSeg' and 'readTurndownContent mirrors the scope editor' show PASS; the existing '.rich-editor-wrap.compact .ql-list' row still PASS"
  - criterion: "Selecting a turn-down template seeds empty opening / scope / closing editors with the variant-A defaults, an empty preheader with turndown.preheader (and updates the char count), and the Sign-off with 'Take care,' when it is empty or still holds another template's letterhead.signoff default; typed copy is never overwritten"
    verification: "grep -c \"function seedTurndownDefaults\" index.html returns 1; harness row 'seedTurndownDefaults fill-only-if-empty' shows PASS (it saves and restores the live fields)"
  - criterion: "Copy HTML on a turn-down template does not validate CTA or promo fields; it still requires opening copy; render() does not show promo warnings for turn-down"
    verification: "Manual: with promo toggle ON and CTA toggle ON from a prior template, select the turn-down template, Copy HTML succeeds ('Copied'); clear the opening editor and Copy HTML shows 'Add opening copy'"
  - criterion: "The emitted preheader is the seeded/edited #preheader through mj-preview (no mj-title)"
    verification: "Manual: View HTML after selecting the template shows the hidden preview div containing 'This applies only to this case.'; harness row for seeded preheader shows PASS"
  - criterion: "The DOM row for #headlineSeg / #signoffSeg reflects the new rule: Sign-off shown for letterhead or turn-down, Headline only for letterhead"
    verification: "Updated harness row 'DOM: #headlineSeg holds #headline, #signoffSeg holds #signoff ...' shows PASS with either template type selected"
  - criterion: "Variant-A visual match at 640px and 320px"
    verification: "Manual: select the template with test data containing InjuredParty; Desktop preview shows label column beside values; Mobile preview / a 320px responsive viewport on the View HTML output shows labels stacked above values with 16px panel padding; compare with template-A-desktop.png and template-A-mobile-320.png under C:/Users/brand/Downloads/Email template variations/export/2a/screenshots/ if present"
  - criterion: "Whole harness has zero FAIL rows"
    verification: "Ctrl+Shift+T on http://127.0.0.1:8080/ shows no FAIL"
  - criterion: "Docs ship in the same commit"
    verification: "grep -c \"scopeSeg\" ARCHITECTURE.md >= 1; grep -c \"seedTurndownDefaults\" ARCHITECTURE.md >= 1; grep -c \"Turn Down\" README.md >= 2; grep -c \"turndownScopeQuill\" CODE-PATTERNS.md >= 1; grep -c \"scope\" CHANGELOG.md >= 1"
depends_on: [TASK-062]
estimated_complexity: medium
epic: turndown-templates
test_strategy:
  needed: true
  justification: "Changes form-segment visibility for every template, adds a rich editor, adds seeding with an overwrite exception, and gates copy validation; harness rows must pin the new branch and prove no other template's form moved."
  targets:
    - behavior: "templateFormLayout turn-down branch values and the scopeSegHidden/promoSegHidden defaults on all other branches (iterate Object.keys(templates))"
      test_file: "index.html"
      type: unit
    - behavior: "seedTurndownDefaults: fills empty editors/preheader/sign-off, replaces a sign-off equal to another template's default, leaves typed copy alone; live state saved and restored"
      test_file: "index.html"
      type: integration
    - behavior: "DOM: #scopeSeg exists, holds a .rich-editor-wrap.compact editor, hidden unless a turn-down template is selected; readTurndownContent().scopeHtml === turndownScopeQuill.root.innerHTML"
      test_file: "index.html"
      type: integration
    - behavior: "Updated #headlineSeg/#signoffSeg DOM row"
      test_file: "index.html"
      type: integration
---

# Turn-down form: hide CTA/headline/promo, scope editor, seeded copy and preheader

## Objective

Wire the form for the `'turndown'` layout. The marketer edits only the copy that varies per send: opening, the panel's scope paragraph, closing, Sign-off and preheader. Everything else is hidden: the CTA module, Headline, Callout, Steps, Newsletter and the Gmail Promo segment. The scope paragraph gets its own small rich editor, the body editors are relabelled "opening" / "closing", and picking the template seeds empty fields with the variant-A defaults from the template entry. Copy-time validation stops checking hidden CTA and promo fields for this layout.

## Implementation Steps

Working-tree note: `index.html`, `ARCHITECTURE.md`, `CHANGELOG.md` and `README.md` have uncommitted user edits. Keep them and use grep anchors.

1. **Markup.**
   - Insert this immediately after the closing tag of `<div class="seg" id="bodyAboveSeg">`:
     ```html
     <div class="seg seg-turndown" id="scopeSeg" hidden>
       <div class="seg-head">
         <span class="seg-title" id="scopeLabel">Scope paragraph</span>
         <span class="seg-tag">in panel</span>
         <span class="seg-desc">optional</span>
       </div>
       <div class="rich-editor-wrap compact" id="scopeEditorWrap"></div>
       <div class="hint">Shown under the rule inside the summary panel. Bold the first sentence. Leave it empty to drop the rule and the paragraph.</div>
     </div>
     ```
     Precede it with an HTML comment saying `templateFormLayout` decides when it shows.
   - In the `<style>` block, add `.seg.seg-turndown { background: #f7f8fb; border-color: #e0e3ea; }` next to `.seg.seg-referral`.
2. **`els`.** Add `scopeSeg: document.getElementById('scopeSeg')` and `promoSeg: document.querySelector('.seg-promo')`.
3. **Scope editor.** Directly after `function createRichEditor` (and its closing brace), add:
   - `function setRichEditorHtml(q, html) { q.setContents(q.clipboard.convert({ html: String(html || '') }), 'api'); }`, commented: the sanitizing mount path for programmatic seeding; source `'api'` so `text-change` re-renders.
   - `const turndownScopeQuill = createRichEditor(document.getElementById('scopeEditorWrap'), { placeholder: 'Optional. One short paragraph inside the panel.', labelledBy: 'scopeLabel', toolbar: microcopyToolbar, formats: microcopyFormats });`. No lists, so the existing compact-no-list harness row holds.
   - Next to `bodyAboveQuill.on('text-change', scheduleRender);` add `turndownScopeQuill.on('text-change', scheduleRender);`.
4. **Content read.** In `function readTurndownContent`, replace the config scope source with `scopeHtml: turndownScopeQuill.root.innerHTML`.
5. **`templateFormLayout`.** Make the first branch `if (isTurndownLayout(tpl)) return { ctaSegHidden: true, calloutSegHidden: true, stepsSegHidden: true, headlineSegHidden: true, signoffSegHidden: false, bodyAboveSegHidden: false, bodyBelowSegHidden: false, newsletterSegHidden: true, scopeSegHidden: false, promoSegHidden: true, bodyAboveTag: 'opening', bodyBelowTag: 'closing' };`. Add `scopeSegHidden: true, promoSegHidden: false` to the newsletter, standard/letterhead and referral returns. Update the function comment.
6. **`syncTemplateFormLayout`.** Add `els.scopeSeg.hidden = layout.scopeSegHidden;` and `els.promoSeg.hidden = layout.promoSegHidden;`.
7. **Seeding.** Add `function seedTurndownDefaults(tpl, onBehalf = false)` after `function seedReferralDefaults`:
   - `const t = tpl.turndown; const d = (onBehalf ? t.defaults.onBehalf : t.defaults.self) || {};`
   - For each of `bodyAboveQuill` / `d.openingHtml`, `turndownScopeQuill` / `d.scopeHtml` and `bodyBelowQuill` / `d.closingHtml`: if `!hasRichHtml(q.root.innerHTML)`, call `setRichEditorHtml(q, html)`.
   - Sign-off: `const cur = els.signoff.value.trim(); const known = Object.values(templates).map(x => x.letterhead && x.letterhead.signoff).filter(Boolean);`, then `if (!cur || (known.includes(cur) && cur !== tpl.letterhead.signoff)) els.signoff.value = tpl.letterhead.signoff || '';`.
   - Preheader: `if (!els.preheader.value.trim()) { els.preheader.value = t.preheader || ''; els.preheaderCount.textContent = els.preheader.value.length; }`.
   - Comment the policy: fill-only-if-empty like `seedLetterheadDefaults`. The single exception is a Sign-off still holding some template's seeded default, which is not typed copy.
   - In `function applyTemplateLayout`, add `if (isTurndownLayout(tpl)) seedTurndownDefaults(tpl);`.
8. **`runCopyAction`.**
   - `const turndown = isTurndownLayout(templates[els.template.value]);`
   - The body check pushes `turndown ? 'opening copy' : 'body copy'`.
   - `const ctaOn = !referral && !newsletter && !turndown && ctaToggle.isOn();`
   - The promo block runs only `if (promoToggle.isOn() && !turndown)`.
9. **`render()`.** Gate the promo UTM warning and the `promoJsonError` push with `!isTurndownLayout(tpl)`. The turn-down builder never calls `buildPromoJsonLd`, so a stale error from a previous template must not show.
10. **Harness.** Add a section `harnessSection(body, 'Turn-down form — templateFormLayout, scope editor and seeding')` after the TASK-062 section. Rows:
    - (a) The turn-down layout object matches step 5 exactly, and every other template key returns `scopeSegHidden === true && promoSegHidden === false`.
    - (b) DOM: `#scopeSeg` contains `.rich-editor-wrap.compact` holding `turndownScopeQuill.root`, and is hidden iff the selected template is not turn-down.
    - (c) `readTurndownContent(templates.lernerRoweTurnDown).scopeHtml === turndownScopeQuill.root.innerHTML`.
    - (d) `seedTurndownDefaults`. Save the three editors' innerHTML plus `els.signoff` / `els.preheader` values. Set the three editors empty (`setContents([], 'silent')`) and the fields to `''`. Seed, then assert the editors contain 'Dear {{Client.FirstName}}', 'This decision applies only to the case above.' and 'second opinion', the preheader starts 'This applies only to this case.' and the sign-off is 'Take care,'. Set signoff 'Sincerely,', reseed and assert 'Take care,'. Set signoff 'Kind regards,', the opening editor to `<p>Typed</p>` and the preheader to 'Typed', reseed and assert all three are unchanged. Restore everything in `finally` (editors via `setContents(q.clipboard.convert({ html: saved }), 'silent')`, then `els.preheaderCount.textContent = els.preheader.value.length`).
    - Update the existing Section 20b row 'DOM: #headlineSeg holds #headline, #signoffSeg holds #signoff; …' so Sign-off is expected visible for `isLetterheadLayout || isTurndownLayout`, and update its label text.
11. **Docs (same commit).**
    - `CHANGELOG.md`: add Added/Changed bullets to the turn-down entry from TASK-062: the form wiring, the scope editor, seeding, the Promo segment hidden, validation gates and the new harness rows with the total.
    - `ARCHITECTURE.md`:
      - Template configs bullet: the `templateFormLayout()` turn-down branch, `#scopeSeg` (grep `id="scopeSeg"`), `seedTurndownDefaults` (grep `function seedTurndownDefaults`) and its sign-off exception.
      - Quill editors bullet: `turndownScopeQuill` built by `createRichEditor`, not one of the original three.
      - Copy / output flow bullet: turn-down skips the CTA and promo checks.
      - Data Model DOM-values bullet: the scope editor and the seeded preheader, not persisted.
    - `README.md` Workflow: add a "Turn-down templates" subsection covering the hidden modules, opening / scope / closing, Sign-off "Take care,", preheader seeding and the fill-only-if-empty rule.
    - `CODE-PATTERNS.md` `createRichEditor` entry: name `turndownScopeQuill` as the second production caller, and `setRichEditorHtml` as the seeding path.
12. Run the harness (zero FAIL). Then do the manual Copy HTML and visual checks in the acceptance criteria.

## Acceptance Criteria

- Turn-down hides CTA, Headline, Callout, Steps, Newsletter and Promo, and shows opening / scope / closing / Sign-off with the "opening" / "closing" tags. No other template's form changes.
- The scope editor (bold, italic, link) feeds the panel.
- Picking the template seeds empty fields with variant-A defaults and the preheader, and sets "Take care,", replacing another template's untouched default. Typed copy survives.
- Copy HTML ignores the hidden CTA and promo fields and requires opening copy.
- The preheader goes through mj-preview.
- The 640px / 320px visual check matches the variant-A screenshots.
- The harness has zero FAIL rows; docs are updated.

## Test Strategy

Add the rows in step 10 to the harness in `index.html`. The seeding row mutates live DOM, so it must save and restore every field it touches, the way the existing `seedLetterheadDefaults` row does. The `templateFormLayout` row iterates `Object.keys(templates)` so future entries are covered. Copy validation goes through the clipboard and is checked manually; it cannot run in the harness.

## Hardest Decision

What to do with copy already in the shared body editors when the marketer switches into the turn-down template. Overwriting guarantees turn-down wording, but it destroys typed promo copy and breaks the app-wide rule that a template switch never overwrites typed copy. I chose fill-only-if-empty. The one narrow exception is a Sign-off that still holds a template's seeded default; otherwise "Sincerely," from LR v2 would block "Take care," in the most common path. The recipient toggle (TASK-064) gives a deliberate reset.

## Rejected Alternatives

- **Overwrite all copy on entering the layout:** rejected because it loses typed copy. Revisit if marketers report promo copy leaking into turn-downs.
- **Leave the Promo segment visible:** low harm, since a turned-on toggle with empty fields blocks the copy. I hid it because promo annotations on a turn-down are never wanted and the request said to hide the other optional modules.
- **Add the scope editor to `TEMPLATE_ERROR_SOURCES`:** rejected for now. Errors there still show a humanized "Template:" prefix, and the harness pins exactly 5 sources.
- **A textarea with auto-bold:** rejected by decision 4.

## Lowest Confidence Area

- **Sign-off exception:** it only fixes one direction. Turn-down → LR v2 still leaves "Take care," because `seedLetterheadDefaults` is unchanged (changing it would alter SM↔KLG switching).
- **Promo hiding:** this is my reading of "other optional modules" and the decision most likely to be overruled.
