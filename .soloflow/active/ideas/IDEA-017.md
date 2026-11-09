---
id: IDEA-017
type: FEATURE
status: answered
created: 2026-11-09T00:00:00Z
epics: [template-pickers]
slices:
  - title: "Pure grouping module (tenant / language / type from templates map)"
    description: "A pure function over the templates map returns tenants (id, display name, abbr, count, accent colour, Spanish line if any), and per tenant the templates grouped by type (Promotional, Turn Down, Referral, Newsletter, Transactional) with language (ENG/ESP) and a prefix-stripped label. It handles the irregular entries (the ND WK referral name, 'v2' suffixes). It has offline node --test coverage that every one of the 34 keys is classified exactly once."
    value_statement: "Both pickers, the stored-tenant logic and the tests depend on it. It turns the brief's name-string convention into a checked fact and makes any name that breaks the format fail a test instead of silently dropping out of a list."
  - title: "Tenant picker with hidden-select sync and remembered tenant"
    description: "A branded dropdown trigger (monogram on the tenant's colour, name, template count, Spanish line) opens a searchable list of tenants with counts. The current tenant is tinted and checked. Choosing a tenant narrows the template list and writes one new key through writeStoredValue. On boot it restores the stored tenant via readStoredValue. #template stays in the DOM as a hidden select that the pickers drive."
    value_statement: "A marketer reaches the right brand without scanning 34 flat names, and the app reopens on the tenant they last used on that computer."
  - title: "Template picker scoped to the chosen tenant"
    description: "Lists only the chosen tenant's templates, grouped by type. Rows show the name without the tenant prefix plus an ENG/ESP pill. It has a search box and an All/ENG/ESP filter, and the selected row is tinted with no checkmark. Picking a row sets the hidden #template value and dispatches change, so applyTemplateLayout and updateCtaPreview run exactly as today and typed copy is kept."
    value_statement: "Picking among about 3 to 8 relevant templates with language and type visible replaces scrolling a 34-item list, which is the core ask."
  - title: "Keyboard, ARIA and external-sync behaviour"
    description: "Up/Down move, Enter selects, Esc closes and returns focus to the trigger. The ARIA combobox/listbox pattern with aria-activedescendant or roving focus, outside-click close, and focus rings use the existing accent. The pickers re-sync whenever #template changes programmatically (newsletter draft import at js/editor.js:1551, harness and golden runners)."
    value_statement: "The controls are usable without a mouse and never show a stale label that disagrees with the real selected template."
  - title: "Docs, harness rows and golden refresh"
    description: "Dated CHANGELOG.md entry and ARCHITECTURE.md bullet corrections (UI control replaced, new localStorage key). README workflow wording. Harness rows for grouping, hidden-select sync and stored-tenant fallback. Refresh golden form.html snapshots and confirm compiled output is unchanged."
    value_statement: "It satisfies the CLAUDE.md docs-with-behaviour rule and proves compiled email output is byte-identical after the swap."
open_questions:
  - question: "Derive tenant, language and type by parsing the existing `name` string, or add explicit keys (e.g. tenant, lang, type) to each of the 34 entries?"
    context: "The brief says derive from `name` with no schema change. In the code, 'ND WK - ENG - Referral' (templates.js:122) has no '(ABBR)' and the type is 'Turn Down' with 'v2' suffixes on some, so parsing needs special cases. Harness rows also assert exact `name` text, so the names themselves must not change."
    candidates:
      - "Parse `name` with a tolerant regex plus an explicit alias for the ND WK entry"
      - "Add tenant/lang/type keys to every entry and keep `name` for the select text and harness"
      - "Parse `name` but rename the ND WK entry to the standard format (and update its harness rows)"
    answer: "Add explicit keys: tenant/lang/type on every templates.js entry; keep `name` unchanged for the hidden select text and harness."
  - question: "Which tenant does the 'ND WK - ENG - Referral' template belong to, and does it count toward the 10 tenants?"
    context: "Without it there are 10 tenants. ndcWkReferral reads as a National Disability referral for WK (it uses ND navy #1B2A47). Placing it under ND, WK or its own 11th tenant changes the counts shown on the trigger and the Referral group contents."
    candidates:
      - "Under National Disability (ND)"
      - "Under Wettermark Keith (WK)"
      - "An 11th tenant 'ND WK'"
    answer: "Under Wettermark Keith (WK). Tenant grouping follows firm structure: ND is a subsidiary of WK, so ndcWkReferral falls under the WK tenant."
  - question: "Where does the tenant's accent colour and 'Spanish line' come from, given there is no tenant-level field and values differ per template?"
    context: "ctaBackgroundColor varies within a tenant (KP has three colours, ND two) and phones live per template in letterhead/turndown configs. Tenants with no Spanish line (WK, KP, NDC, SM) use the main line, so the trigger needs a rule for what to show."
    candidates:
      - "Add a small tenant table (colour, optional Spanish line) next to templates"
      - "Derive: colour from the tenant's Promotional ENG entry, Spanish line from any ESP entry's letterhead.phone, none shown when absent"
      - "Drop the Spanish line from the trigger and use only the colour"
    answer: "Small tenant table next to templates (colour, optional Spanish line)."
  - question: "When the stored tenant no longer exists (key renamed or removed), or storage is unavailable, what does the app open on?"
    context: "readStoredValue returns null on failure, and the brief does not define this fallback. The first-ever load also has no stored value, and today the first sorted option is selected."
    candidates:
      - "Fall back to the first tenant alphabetically and its first template"
      - "Fall back to the tenant that owns today's default (first sorted option)"
      - "Open with no tenant chosen and a prompt, leaving #template on its default"
    answer: "Open with no tenant chosen and a prompt; #template stays on its default underneath."
  - question: "Which template is selected when the marketer switches tenant?"
    context: "The hidden #template must hold a valid key at all times because render() and applyTemplateLayout read it. Auto-selecting fires change and re-seeds defaults. Waiting for a pick would leave the previous tenant's template active."
    candidates:
      - "Auto-select the new tenant's first template (ENG Promotional if present)"
      - "Auto-select the same type and language if the new tenant has one, else the first"
      - "Keep the previous template active until a row is clicked, and show it as mismatched"
    answer: "Auto-select the new tenant's first template (ENG Promotional if present)."
  - question: "Should the stored key remember the last template as well as the last tenant?"
    context: "The brief specifies only the tenant (one new key). Restoring a tenant still requires choosing its template on boot, and with the first-sorted fallback marketers might expect their last template back."
    candidates:
      - "Tenant only, as the brief says"
      - "Store both tenant and template key in the same new key"
    answer: "Tenant only, as the brief says."
  - question: "Which ARIA pattern should the pickers follow?"
    context: "The brief lists keyboard behaviour but not semantics. Each popover contains a search input plus a list, and the template list has group headings, so it is not a plain select-only combobox."
    candidates:
      - "Button trigger opening a dialog-like popover with a search input and role=listbox (aria-activedescendant on the input)"
      - "ARIA 1.2 combobox: the search input is the combobox and the list is the popup listbox"
      - "Button trigger with a menu-style list and roving tabindex"
    answer: "Button trigger opening a popover with a search input and role=listbox (aria-activedescendant on the input)."
  - question: "How should the ALL/ENG/ESP filter and the search box interact when nothing matches, and do they reset on each open?"
    context: "A tenant such as ND has only ENG and ESP Turn Down entries plus a promotional ENG, and the brief shows no empty state."
    candidates:
      - "Reset on every open, and show a 'No templates match' empty row"
      - "Persist within the session and show the empty row"
    answer: "Reset search and filter on every open; show a 'No templates match' empty row."
  - question: "How is Partner newsletter mode affected, and does the Mac bundle need to change?"
    context: "index.html:53 has a Mode switch between Template and Partner newsletter. js/editor.js:1319-1325 already branches on state.partnerMode. EmailBuilder-Mac/ is a hand-copied snapshot."
    candidates:
      - "Pickers sit wherever #template sits today, so partner mode hides them exactly as it hides the select now; no Mac change"
      - "Pickers stay visible in partner mode"
    answer: "Pickers sit where #template sits today, so partner mode hides them exactly as it hides the select now; no Mac bundle change."
assumptions:
  - assumption: "There are exactly 34 templates and 10 tenants as the brief states."
    confidence: medium
    validation: "34 confirmed by counting `name:` lines in js/templates.js. 10 tenants holds only if 'ND WK' is folded into National Disability."
  - assumption: "Every name follows 'Tenant (ABBR) - LANG - Type'."
    confidence: low
    validation: "Refuted for ndcWkReferral ('ND WK - ENG - Referral'). The type is 'Turn Down', not 'Turn down', and some types carry 'v2'. Run the grouping function over all 34 keys in a node test."
  - assumption: "ctaBackgroundColor gives a usable brand colour for the monogram."
    confidence: medium
    validation: "Field exists on all entries, but values differ within a tenant (KP, ND). Two entries mark it unused. Pick a deterministic source per tenant."
  - assumption: "Keeping #template as a hidden select leaves applyTemplateLayout, updateCtaPreview, render and the harness untouched."
    confidence: high
    validation: "All of them read els.template.value or listen for `change`. Harness rows read option.textContent, so options must keep their full `name` text and `value` keys."
  - assumption: "Setting the hidden select's value programmatically does not update the pickers, so they need an explicit sync."
    confidence: high
    validation: "Newsletter draft import (js/editor.js:1551), the golden runner and harness code set `.value` then dispatch `change`; a listener on `change` can resync."
  - assumption: "Golden compiled-HTML snapshots are unaffected, but form.html snapshots change."
    confidence: high
    validation: "Run `node scripts/golden/golden.mjs check`. The form DOM snapshots include the #template markup (snapshot line 22), so 34 form.html files need regeneration."
  - assumption: "One new localStorage key is enough, written via the existing helpers, e.g. emailBuilder.lastTenant."
    confidence: high
    validation: "readStoredValue and writeStoredValue (js/helpers.js:429, 437) swallow storage errors. Follow the emailBuilder.* naming used by TEST_DATA_STORAGE_KEY."
  - assumption: "The design tokens in the brief (6px radius, #e5e5e5 border, orange focus ring) exist in css/styles.css."
    confidence: medium
    validation: "--radius: 6px and --accent: #C2410C are confirmed. The #e5e5e5 border value is not confirmed. Check the card border in styles.css."
  - assumption: "The mocks 'Tenant and Template Pickers.dc.html' and 'Current - Email Builder.dc.html' are available to the implementer."
    confidence: low
    validation: "Not found by glob anywhere in the repo, and the ENH-001 handoff folder only has reference_current_index.html. Ask the user for the files or implement from the brief text."
  - assumption: "Per-template phone data (letterhead.phone) is not the right source for the tenant 'Spanish line' without a rule."
    confidence: medium
    validation: "Phones differ by template and not every tenant has an ESP entry. Spanish lines per memory: LR (520) 357-9776, Keches (508) 715-8819, PDV (405) 877-5533. WK, KP, NDC and SM use the main line, so they should show no separate Spanish line."
research_recommendation: not_needed
research_rationale: "All needed data and wiring are in the codebase. The ARIA combobox choice is a design decision, not an ecosystem unknown."
---

# Tenant + Template pickers

## Raw Input

"Tenant + Template pickers. Replace the single 34-item Template select with two fields in the same spot. Nothing else in the form, preview, validation or Copy flow changes."

(Full design handoff, "Picker Change Brief.html": branded searchable Tenant dropdown with monogram, count and Spanish line, remembered via readStoredValue/writeStoredValue; Template dropdown scoped to the tenant, grouped by type, name plus ENG/ESP pill, search and All/ENG/ESP filter; #template kept as a hidden select; card-token popovers; keyboard Up/Down/Enter/Esc. Screenshots: "Tenant dropdown open", "Template dropdown open, Lerner & Rowe only", "Both closed; rest of the form unchanged".)

## Grounding

- `index.html:57-58`: `<label for="template">` and `<select id="template">` in the Template-mode header. `index.html:53` holds the Mode switch (Template / Partner newsletter).
- `js/editor.js:19-27`: `templateSelect` is built from `Object.entries(templates)` sorted by `name.localeCompare`, one `<option>` per key. `els.template` is aliased at line 30.
- `js/editor.js:1229` and `1363`: `change` listeners calling `updateCtaPreview` (reads `tpl.ctaBackgroundColor`, line 1225) and `applyTemplateLayout` (line 1302, which also runs `syncTemplateFormLayout`, the seed functions and `syncDestinationUi`).
- `js/editor.js:1551-1552`: newsletter draft import sets `els.template.value` and dispatches `change`. This is a programmatic path the pickers must follow.
- `js/templates.js`: 34 entries. Types seen: Promotional, Turn Down, Referral, Newsletter (LR only), Transactional (KP only). Tenants: PL, ND, KP, WK, NJC, PDV, KLG, LR, SM, SJ, plus the irregular `ndcWkReferral` ("ND WK - ENG - Referral", line 122). `ctaBackgroundColor` is on every entry and varies within some tenants.
- `js/helpers.js:429/437`: `readStoredValue` and `writeStoredValue`. `js/preview.js:126`: `TEST_DATA_STORAGE_KEY = 'emailBuilder.testData'`, the key-naming precedent.
- `js/dev/harness.js`: 36 references to `templateSelect`. Many rows assert `[...templateSelect.options].some(o => o.value === key && o.textContent === '<full name>')` (e.g. lines 2080, 2199, 2489, 2544, 2624, 2674, 2723, 3140).
- `scripts/golden/runner.js:27,84` and `scripts/golden/cases.js:34`: drive `#template` by setting `.value`, dispatching `change`, and enumerating `.options`. Golden `form.html` snapshots include the `#template` markup.
- `css/styles.css`: `--radius: 6px`, `--accent: #C2410C`, and the focus ring at lines 287 and 481.
- `Claude Design Handoff - UI ENH-001/reference_current_index.html` is the only handoff file. The mocks named in the brief were not found.
- CLAUDE.md: behaviour changes ship with a dated CHANGELOG entry and an ARCHITECTURE.md correction. Matching-predicate changes need differential checks, which is relevant to the name-parsing regex.

## Slices

1. **Pure grouping module.** Templates map → tenant list and per-tenant type groups; handles irregular names; node test asserts all 34 keys are placed once.
2. **Tenant picker.** Branded trigger, searchable list with counts, current tenant tinted and checked; one new stored key; drives hidden #template.
3. **Template picker.** Tenant-scoped, grouped by type, name plus ENG/ESP pill, search and All/ENG/ESP filter; a pick sets the hidden select and dispatches `change`.
4. **Keyboard, ARIA and external sync.** Up/Down, Enter, Esc, focus return, resync on programmatic `#template` changes.
5. **Docs, harness and golden.** CHANGELOG, ARCHITECTURE.md, README, harness rows, golden form.html refresh with compiled output confirmed unchanged.

## Open Questions

1. Parse `name` or add explicit keys? The ND WK entry and the "Turn Down" and "v2" variants break a strict parse.
   **Answer:** Add explicit keys: tenant/lang/type on every templates.js entry; keep `name` unchanged for the hidden select text and harness.
2. Which tenant owns `ndcWkReferral`, and does it change the "10 tenants" count?
   **Answer:** Under Wettermark Keith (WK). Tenant grouping follows firm structure: ND is a subsidiary of WK, so ndcWkReferral falls under the WK tenant.
3. Where do the tenant accent colour and the "Spanish line" come from?
   **Answer:** Small tenant table next to templates (colour, optional Spanish line).
4. What opens when the stored tenant is missing, or storage fails?
   **Answer:** Open with no tenant chosen and a prompt; #template stays on its default underneath.
5. Which template is selected on a tenant switch?
   **Answer:** Auto-select the new tenant's first template (ENG Promotional if present).
6. Remember only the tenant, or the template too?
   **Answer:** Tenant only, as the brief says.
7. Which ARIA pattern?
   **Answer:** Button trigger opening a popover with a search input and role=listbox (aria-activedescendant on the input).
8. Filter and search reset behaviour and the empty state.
   **Answer:** Reset search and filter on every open; show a 'No templates match' empty row.
9. Partner newsletter mode placement and whether the Mac bundle is touched.
   **Answer:** Pickers sit where #template sits today, so partner mode hides them exactly as it hides the select now; no Mac bundle change.

## Assumptions

- 34 templates confirmed; 10 tenants depends on how ND WK is classed (medium).
- "Tenant (ABBR) - LANG - Type" does not hold for every entry (low).
- `ctaBackgroundColor` varies within tenants, so a single brand colour needs a rule (medium).
- Hidden `#template` keeps `applyTemplateLayout`, `updateCtaPreview`, render and the harness working if option text and keys are unchanged (high).
- Programmatic `.value` sets need an explicit resync (high).
- Golden compiled output is unaffected, but 34 form.html snapshots change (high).
- One new `emailBuilder.*` key via the existing helpers suffices (high).
- `--radius` and `--accent` confirmed; `#e5e5e5` border not confirmed (medium).
- The two mock files are not in the repo (low).
- The Spanish line needs a defined source and rule (medium).
