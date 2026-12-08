---
id: IDEA-020
type: FEATURE
status: answered
created: 2026-11-13T00:00:00Z
epics: []
slices:
  - title: "Minimal settings shell with section registration"
    description: "Add a gear entry point that opens a lightweight settings drawer/panel. The drawer holds a registry of sections (id, title, render function) so later settings can be added without reworking the shell. Only one section is registered at first (URL variables). Open/close, focus handling and Escape-to-close follow the patterns of the existing modals in index.html."
    value_statement: "Establishes the settings pattern early, with a defined way to add a section, while only one section exists."
  - title: "URL variable library data layer (shipped defaults + local overrides)"
    description: "A pure module holding the default library (entries of Handlebars variable name, human label, optional brand tags) and the merge logic with local overrides (additions, edits, removals/hides) stored in localStorage through readStoredValue/writeStoredValue. Includes a brand filter (untagged or tagged with the active brand) and validation of variable names. Corrupt or missing stored data falls back to defaults."
    value_statement: "Gives a single tested source of truth for the library, usable by the settings UI, the CTA picker and the link editor, and it can be unit-tested offline."
  - title: "URL variables settings section (manage the library)"
    description: "The settings section lists entries, and lets the user add, edit and remove them, set brand tags from the configured brands, and reset to shipped defaults. Variable names are validated as Handlebars-safe identifiers, and duplicates are rejected."
    value_statement: "Lets the user maintain their own variable list without a code change, which is the stated reason for the feature."
  - title: "CTA destination strict dropdown"
    description: "When the CTA type is 'variable', replace the free-text #ctaDestination input with a strict dropdown filled from the library and filtered to the active brand. A visible path leads to settings when the needed variable is missing. Phone mode is unchanged. Output remains {{variable}} wrapping."
    value_statement: "Removes typo-prone free text from the most common variable use and makes the available variables discoverable."
  - title: "Inline link editor library integration"
    description: "Offer the library in the link editor's 'URL / variable' mode. How it is offered (strict vs pick-or-type) is an open question, because this mode also accepts literal URLs."
    value_statement: "Gives link authors the same discoverable variable list, so the CTA and body links do not behave differently."
  - title: "Docs, changelog and harness coverage"
    description: "Add a dated CHANGELOG.md entry. Update ARCHITECTURE.md (Major Components / Layers for the new module and settings UI, Data Model for the new localStorage key). Add offline node tests under scripts/golden/ for the merge and filter logic. Update harness fixtures if the CTA DOM shape change affects them."
    value_statement: "Meets the project rule that UI and localStorage changes ship with their docs, and protects the golden form DOM snapshot from silent drift."
open_questions:
  - question: "What is the initial shipped variable list?"
    context: "The only variable named in the codebase so far is the eligibilityLink placeholder. The real SendGrid dynamic/substitution variable names and which brand each belongs to are not derivable from the code. The list also decides which entries start brand-tagged."
    candidates:
      - "Seed with only eligibilityLink and let the user add the rest in settings"
      - "User supplies the full per-brand list before implementation"
      - "Derive from the fixtures and templates after a search, then user confirms"
    answer: "Seed with only eligibilityLink and let the user add the rest in settings"
  - question: "How is a previously entered value that is not in the filtered library handled (brand switch, removed entry, a variable already typed)?"
    context: "A strict dropdown cannot display a value that is absent from its options. The CTA destination value feeds the output, validation (js/editor.js ~line 1966) and a persisted field list (~line 1106). Silent clearing would lose data, and silent keeping would send a variable not in the library."
    candidates:
      - "Keep the value and show it as a flagged 'not in library' option until changed"
      - "Clear it and mark the field invalid so the user must re-pick"
      - "Keep it and show a warning hint only"
    answer: "Keep the value and show it as a flagged 'not in library' option until changed"
  - question: "In the inline link editor's 'URL / variable' mode, is the library strict or pick-or-type?"
    context: "#linkDestination currently accepts both https:// literals and {{variable}} text (js/editor.js ~line 181). A strict dropdown would remove literal URLs. The CTA is strict by decision, so the two could be inconsistent."
    candidates:
      - "Pick-or-type: a combobox or suggestion list, with literal URLs still allowed"
      - "Split the mode into separate 'URL' and 'Variable' types, with the variable type strict"
      - "Keep the input free-text and add a 'Insert variable' button that fills from the library"
    answer: "Pick-or-type: a combobox or suggestion list, with literal URLs still allowed"
  - question: "Can shipped default entries be hidden or deleted locally?"
    context: "The override model must record removals (tombstones) as well as additions and edits. It also decides whether 'reset to defaults' restores hidden entries, and what happens when a later release changes a shipped entry the user has edited."
    candidates:
      - "Defaults can be hidden, and reset restores them"
      - "Defaults are read-only and can only be tagged or overridden by an edited copy"
      - "Defaults can be edited and hidden, and an edit survives later default changes"
    answer: "Defaults can be hidden, and reset restores them"
  - question: "Where does the settings entry point live?"
    context: "The preview header holds controls added from JS (index.html ~line 328-354, with a comment on where new header controls go). The editor pane and the page chrome are other options. The choice affects layout on narrow widths and the anchor drift guard."
    candidates:
      - "Gear button in the preview header next to the existing toggles"
      - "Gear button in a top page header or the editor pane header"
      - "Link in a footer or help area"
    answer: "Link in a footer or help area"
  - question: "Should the library settings key be per-profile, and should it support export/import?"
    context: "Everything is localStorage, which is per-browser and per-origin (and the Mac bundle is a separate origin). Users on several machines would have to rebuild their lists. Whether that matters is unknown."
    candidates:
      - "No export/import for now"
      - "JSON export/import in the settings section"
    answer: "JSON export/import in the settings section"
  - question: "Should the shell reuse the module-toggle factory pattern from IDEA-003, or a new generic factory?"
    context: "createModuleToggle in js/helpers.js owns the emailBuilder.module.<id> namespace. A new settings key needs a namespace choice that does not collide with it."
    candidates:
      - "New key namespace emailBuilder.settings.<section>"
      - "Reuse emailBuilder.module.* with a library id"
    answer: "Reuse emailBuilder.module.* with a library id"
assumptions:
  - assumption: "The CTA 'variable' type still outputs {{name}} and only the input control changes, so compile/templating output stays byte-identical for the same chosen value."
    confidence: high
    validation: "Check js/editor.js updateCtaFields (~line 349) and the CTA value path, then run node scripts/golden/golden.mjs check."
  - assumption: "Brand identity is available in state as a template/brand key that a tag can be matched against."
    confidence: medium
    validation: "Read js/state.js and js/templates.js for the brand key names and how the active brand is read."
  - assumption: "The settings drawer can follow existing modal markup and CSS conventions (index.html ~line 386-459, css/styles.css), with no new dependency."
    confidence: medium
    validation: "Read the existing modal open/close code in js/editor.js and the modal styles."
  - assumption: "Adding a new top-level js module (e.g. js/settings.js and a pure library module) ships automatically in the Mac bundle and is picked up by the harness crawl."
    confidence: medium
    validation: "Check scripts/package-mac.py APP_DIRS and the static-import crawl in js/dev/harness.js."
  - assumption: "Changing #ctaDestination from an input to a select can affect the golden form-DOM snapshot and the harness fixtures that set its value."
    confidence: medium
    validation: "Grep scripts/golden and js/dev/harness.js for ctaDestination and run the golden check after the change."
  - assumption: "Storage failures (blocked localStorage) should degrade to shipped defaults with settings edits lasting only for the session, matching createModuleToggle."
    confidence: high
    validation: "Reuse readStoredValue/writeStoredValue (js/helpers.js ~line 480-495), which already swallow errors."
research_recommendation: not_needed
research_rationale: "Everything builds on in-repo patterns (modals, safe storage helpers, brand configs), and the open questions are product decisions rather than ecosystem knowledge."
---

# URL variable library with a minimal settings shell

## Raw Input

> it'd be useful to have a library of pre-selected variables for the CTA URL variable field. configurable within a settings menu. on that note. likely we will need some structure for a settings menu. what that looks like, what should be in it, etc.

Clarified brief synthesis (canonical ask): Build a minimal, extensible settings shell (a drawer/panel opened from a gear entry point) whose only section for now is a "URL variables" library. The shell establishes the pattern (section registration, persistence via the existing safe localStorage helpers); no other settings are in scope. The library is one global list of entries (Handlebars variable name, human-friendly label, optional brand tags). A default list ships in code, and the user's local additions, edits and removals persist in localStorage as overrides. The CTA "URL variable" destination becomes a strict dropdown from the library, filtered to entries untagged or tagged with the active brand. Custom variables are added only in settings. The inline link editor's "URL / variable" mode should also offer the library, but strict vs. pick-or-type there is open. Clarification decisions: user first questioned whether a settings panel is overkill, then chose to build the minimal shell anyway; module toggles, brand defaults, snippet libraries and preview prefs are out of scope.

## Grounding

- CTA destination: index.html ~line 236-256 (`data-cta-type="phone"|"variable"` seg-control and `#ctaDestination`). In js/editor.js, `els.ctaDestination` (line 40), `els.ctaDestinationLabel` and `els.ctaDestinationHint` (lines 45-46) are wired; `updateCtaFields()` (~line 349-376) swaps label, placeholder and hint with a fade. The CTA value is read at js/editor.js:376, listed in the field summary at :543, in the persisted/input field list at :1106, cleared of its invalid state at :1862-1864, and validated at :1966-1972 (`markInvalid`). The input-to-select change touches every one of these.
- Inline link editor: index.html ~line 425-445. `linkDestination`, `linkDestinationLabel` and `linkDestinationHint` are exported from js/editor.js (lines 163-165). The 'url' mode label is "URL or {{variable}}" with placeholder `https://example.com or {{eligibilityLink}}` (lines 177-183). The value is read at :309 and prefilled at :244. The mode accepts literal URLs, so strict replacement is not possible.
- Persistence: js/helpers.js `readStoredValue` / `writeStoredValue` (~lines 480-495) are the only sanctioned production storage path (best-effort, swallow errors). `createModuleToggle` (~line 508) owns the `emailBuilder.module.<id>` namespace. A legacy migration for the testData key is at js/editor.js ~1145-1154. Harness fixtures deliberately call localStorage directly (js/dev/harness.js ~483).
- Brand configs: js/templates.js; cross-module state in js/state.js (email content is deliberately not persisted).
- UI placement: the preview header (index.html ~line 328-354) is built from JS call sites, and an HTML comment there says where new header controls go. Modal markup at ~line 386-459 is the pattern for a drawer.
- Docs rules (CLAUDE.md): UI-control and localStorage changes require a dated CHANGELOG.md entry and ARCHITECTURE.md corrections in the same task. Library errors shown to users must be humanized (not directly relevant here, but variable-name validation messages should be plain-English).
- Related: IDEA-003 (module toggle as reusable factory; archived) and the existing idea files under .soloflow/active/ideas/ (IDEA-007, IDEA-019) and .soloflow/archive/ideas/ for format.

## Slices

1. Minimal settings shell with section registration: gear button, drawer, a section registry (id, title, render). One section only.
2. Library data layer: shipped defaults plus local overrides merged into the effective list, brand filter, name validation, fallback on bad stored data. Pure and unit-testable under scripts/golden/.
3. URL variables settings section: list, add, edit, remove or hide, brand tag selection, reset to defaults.
4. CTA strict dropdown: variable-type destination from the filtered library, with a route to settings when a variable is missing. Phone mode unchanged.
5. Inline link editor integration: library offered in 'URL / variable' mode, behavior per the open question.
6. Docs, changelog and tests: CHANGELOG.md entry, ARCHITECTURE.md updates, offline tests, golden snapshot and harness fixture checks.

Slices 1 and 2 are independent; 3 depends on both; 4 and 5 depend on 2 and can ship before 3 using shipped defaults only.

## Open Questions

1. Initial shipped variable list contents (only `eligibilityLink` is known from the code).
   **Answer:** Seed with only eligibilityLink and let the user add the rest in settings
2. Handling of a value not present in the filtered library (brand switch, deleted entry): keep and flag, clear and invalidate, or warn only.
   **Answer:** Keep the value and show it as a flagged 'not in library' option until changed
3. Link editor integration: strict, pick-or-type, split modes, or an "Insert variable" helper.
   **Answer:** Pick-or-type: a combobox or suggestion list, with literal URLs still allowed
4. Whether shipped defaults can be hidden or deleted locally, and how reset and later default changes interact with local edits.
   **Answer:** Defaults can be hidden, and reset restores them
5. Settings entry-point placement.
   **Answer:** Link in a footer or help area
6. Export/import of the library across browsers or machines.
   **Answer:** JSON export/import in the settings section
7. localStorage key namespace for settings relative to `emailBuilder.module.*`.
   **Answer:** Reuse emailBuilder.module.* with a library id

## Assumptions

- CTA output remains `{{variable}}`; only the control changes (high; verify via golden check).
- Active brand is readable from state as a key that tags can match (medium; check js/state.js, js/templates.js).
- The drawer can reuse existing modal markup and CSS conventions (medium).
- New js modules ship in the Mac bundle and the harness crawl without script changes (medium; check scripts/package-mac.py and js/dev/harness.js).
- Changing the CTA field from input to select may affect the golden form-DOM snapshot and harness fixtures (medium).
- Storage failure degrades to shipped defaults with session-only edits (high; existing helpers already swallow errors).
