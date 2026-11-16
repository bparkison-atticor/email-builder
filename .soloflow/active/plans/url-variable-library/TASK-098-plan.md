---
id: TASK-098
idea: IDEA-020
status: approved
created: 2026-11-13T00:00:00Z
files_owned:
  - js/settings-panel.js
  - scripts/golden/settings-panel.test.mjs
  - index.html
  - css/styles.css
  - js/editor.js
  - js/dev/harness.js
  - scripts/golden/snapshots          # recapture of every *--default/form.html (footer added inside .form-panel)
  - ARCHITECTURE.md
  - CODE-PATTERNS.md
  - CHANGELOG.md
files_readonly:
  - js/listbox-picker.js                    # DOM factory pattern with no imports; createElement/textContent only
  - scripts/golden/listbox-picker.test.mjs  # fake-DOM test style
  - scripts/golden/runner.js                # form.html = .form-panel outerHTML
  - scripts/golden/golden.mjs
  - js/url-variables.js
acceptance_criteria:
  - criterion: "New module js/settings-panel.js has no imports and exports createSectionRegistry, createSettingsPanel and SETTINGS_EMPTY_TEXT"
    verification: "`grep -c \"^import\" js/settings-panel.js` prints 0; `node --input-type=module -e \"const m=await import('./js/settings-panel.js'); for (const k of ['createSectionRegistry','createSettingsPanel','SETTINGS_EMPTY_TEXT']) if(!(k in m)) process.exit(1)\"` exits 0"
  - criterion: "The section registry keeps registration order, returns copies, and refuses a duplicate id, a bad id, an empty title or a missing render function"
    verification: "node --test scripts/golden/settings-panel.test.mjs exits 0 (asserts list() order, mutation of a returned list does not change the registry, assert.throws for duplicate 'a', id '1bad', id 'has space', title '', render not a function)"
  - criterion: "index.html gains a minimal footer with a Settings link as the last child of .form-panel (no footer or help area existed before), and the settings drawer markup sits outside .app with the other modals"
    verification: "`grep -n 'id=\"settingsOpen\"' index.html` prints 1 line that falls between the closing tag of #testDataSeg and the closing tag of .form-panel (read the file); `grep -n 'id=\"settingsModal\"' index.html` prints 1 line after the #linkModal block and before the #testHarness block"
  - criterion: "The Settings link opens the drawer; with no sections it shows the empty text, otherwise one <section> per registered section in order; focus goes to the close button"
    verification: "Harness row 'Settings: footer link opens the drawer' PASSES (click #settingsOpen; #settingsModal has .visible and computed display 'flex'; document.activeElement === #settingsClose; body text equals SETTINGS_EMPTY_TEXT when no section is registered, else section count equals registered count; restore in finally)"
  - criterion: "Escape and a click on the backdrop close the drawer and return focus to the Settings link"
    verification: "Harness rows 'Settings: Escape closes and returns focus' and 'Settings: backdrop click closes' PASS (keydown Escape dispatched on document; click dispatched on #settingsModal itself; .visible removed; document.activeElement === #settingsOpen)"
  - criterion: "The Escape chain handles the drawer after the three app modals and before the dev harness"
    verification: "In js/editor.js's document keydown listener, `settingsPanel.isOpen()` appears in an else-if after the htmlModal branch and before the #testHarness else branch (read the function); `grep -c \"settingsPanel.isOpen()\" js/editor.js` prints 1"
  - criterion: "A scratch panel renders registered sections in order, isolates a throwing render with a plain-English line, and open(id) focuses that section's heading"
    verification: "Harness row 'Settings: scratch panel renders sections and contains a throwing render' PASSES (scratch overlay appended to document.body and removed in finally; two sections a, b plus one that throws; three <section> elements in order; the throwing one contains 'could not be shown' and no exception text; open('b') focuses #settingsSection-b-title)"
  - criterion: "Golden: only the --default form.html snapshots change, and only by the added footer lines"
    verification: "After `node scripts/golden/golden.mjs capture`, `git diff --stat -- scripts/golden/snapshots` lists only files ending in '--default/form.html'; `git diff -U0 -- scripts/golden/snapshots | grep -E '^[-+][^-+]'` prints only lines inside the app-footer markup; then `node scripts/golden/golden.mjs check` exits 0"
  - criterion: "Docs ship with the change"
    verification: "`grep -n \"function createSettingsPanel\" ARCHITECTURE.md CODE-PATTERNS.md` matches in both; `grep -n \"settingsOpen\" ARCHITECTURE.md` matches; ARCHITECTURE.md Entry Points no longer says 'the Escape chain over the three modals' without the settings drawer (read it); top CHANGELOG.md heading is dated and names the settings shell"
  - criterion: "All suites green"
    verification: "`node --test scripts/golden/*.test.mjs` exits 0; `node scripts/golden/golden.mjs check` exits 0 after the recapture is committed; `node scripts/golden/golden.mjs harness` reports fail 0 (if Edge cannot start, record the error and route to human testing)"
depends_on: [TASK-097]
estimated_complexity: medium
epic: url-variable-library
test_strategy:
  needed: true
  justification: "New UI control (footer link + drawer), a new registry contract that later sections depend on, and a new branch in the global Escape chain."
  targets:
    - behavior: "Registry order, copy semantics and refusals; module import safety under Node"
      test_file: "scripts/golden/settings-panel.test.mjs"
      type: unit
    - behavior: "Footer link opens the drawer, focus handling, Escape and backdrop close, scratch-panel rendering and throwing-section isolation"
      test_file: "js/dev/harness.js"
      type: integration
---

# Minimal settings shell with section registration

## Objective

Add a minimal settings drawer opened from a "Settings" link in a new footer at the bottom of the form panel. **index.html has no footer or help area today (verified), so this task creates a minimal one.** The drawer reuses the existing modal conventions:
- `.modal-overlay` / `.visible`;
- backdrop click to close;
- the document-level Escape chain;
- focus to the close button on open and back to the opener on close.

The drawer is driven by a section registry (`id`, `title`, `render(container)`), so later settings add a section without reworking the shell. This task registers no section. Until TASK-099 lands the drawer shows "No settings yet."

**Working tree:** `EmailBuilder-Mac/` has unrelated uncommitted edits. Never touch or stage them.

## Implementation Steps

1. **Create new file `js/settings-panel.js` (no imports, no browser globals at evaluation).**
   - `export const SETTINGS_EMPTY_TEXT = 'No settings yet.';`
   - `export function createSectionRegistry()` returns `{ register(def), list(), get(id), size() }`.
     - `register` throws an `Error` when:
       - `def.id` does not match `/^[a-z][A-Za-z0-9]*$/`;
       - the id is already registered;
       - `def.title` is not a non-empty string;
       - `def.render` is not a function.
     - It stores a frozen `{ id, title, render }`.
     - `list()` returns a new array in registration order.
   - `export function createSettingsPanel({ overlay, body, closeButton, doc })` returns `{ registerSection, open(sectionId), close(), isOpen(), sectionIds() }`. It keeps an internal registry, and `registerSection` delegates to `register`.
   - `open(sectionId)`:
     1. Save `doc.activeElement` as the return target unless the panel is already open.
     2. Clear `body` with `textContent = ''`.
     3. With no sections, append a `p.settings-empty` holding `SETTINGS_EMPTY_TEXT`.
     4. Otherwise build each section as `section.settings-section#settingsSection-<id>` with `aria-labelledby`, an `h3.settings-section-title#settingsSection-<id>-title` with `tabindex="-1"`, and a `div.settings-section-content`.
     5. Call `def.render(contentDiv)` in try/catch. On a throw, set the content to "This section could not be shown. Close Settings and open it again; if it keeps happening, reload the page." and `console.warn('Settings section failed:', id, e)`.
     6. Add `.visible` to `overlay`.
     7. Focus synchronously: the requested section's heading when `sectionId` matches, else `closeButton`.
   - `close()`: remove `.visible`, clear `body`, and focus the saved return target if it is still `isConnected`. Then clear the saved target.
   - `isOpen()` returns `overlay.classList.contains('visible')`.
   - Build strings only with `createElement` and `textContent`, never `innerHTML` (same rule as `createListboxPicker`).
2. **`index.html`.**
   - After the closing `</div>` of `#testDataSeg` and before the closing `</div>` of `.form-panel`, add:
     ```html
     <footer class="app-footer" id="appFooter">
       <button type="button" class="link-button" id="settingsOpen" aria-haspopup="dialog">Settings</button>
     </footer>
     ```
   - After the `#linkModal` block and before the dev-harness comment, add:
     ```html
     <!-- Settings drawer; sections are registered from js/editor.js -->
     <div class="modal-overlay settings-overlay" id="settingsModal" role="dialog" aria-modal="true" aria-labelledby="settingsTitle">
       <div class="modal settings-drawer">
         <div class="modal-header">
           <h2 id="settingsTitle">Settings</h2>
           <button class="modal-close" id="settingsClose" aria-label="Close" title="Close (Esc)">×</button>
         </div>
         <div class="modal-body settings-body" id="settingsBody"></div>
       </div>
     </div>
     ```
3. **`css/styles.css`.** Add near the modal rules:
   - `.app-footer { margin-top: 24px; padding-top: 12px; border-top: 1px solid var(--border); font-size: 12px; color: var(--muted); display: flex; gap: 12px; }`
   - `.link-button { background: none; border: none; padding: 0; font: inherit; color: var(--accent); text-decoration: underline; cursor: pointer; }`, with a hover rule using `var(--accent-hover)` and `:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }`
   - `.settings-overlay { justify-content: flex-end; padding: 0; }`
   - `.settings-drawer { max-width: 520px; height: 100vh; max-height: none; border-radius: 0; }`
   - `.settings-body { flex-direction: column; gap: 20px; overflow-y: auto; }`
   - `.settings-section-title { font-size: 14px; margin: 0 0 8px; }` and `.settings-empty { color: var(--muted); margin: 0; }`
   - Partner mode hides only `.seg` children of `.form-panel`, so the footer stays visible. Do not add a partner-mode rule.
4. **`js/editor.js`.**
   - Import `createSettingsPanel` from `./settings-panel.js`.
   - In the modal section (just before the `// Dev harness (Ctrl+Shift+T) is loaded lazily` comment), add `export const settingsPanel = createSettingsPanel({ overlay: document.getElementById('settingsModal'), body: document.getElementById('settingsBody'), closeButton: document.getElementById('settingsClose'), doc: document });`.
   - Wire listeners:
     - `#settingsOpen` click → `settingsPanel.open()`;
     - `#settingsClose` click → `settingsPanel.close()`;
     - a click on `#settingsModal` whose `e.target` is the overlay itself → `settingsPanel.close()`.
   - In the keydown Escape chain, add `else if (settingsPanel.isOpen()) { settingsPanel.close(); }` after the `htmlModal` branch. Update the comment to say `#testHarness` never stacks with linkModal, linkReportModal, htmlModal or the settings drawer.
   - Never write the HTML comment delimiters in JS source.
5. **Create new file `scripts/golden/settings-panel.test.mjs`.** Importing the module under Node is itself the import-safety check. Cover the registry ACs. A `createSettingsPanel` lifecycle test against a minimal fake DOM is optional; if added, copy the fake-DOM approach in `listbox-picker.test.mjs`.
6. **Harness (`js/dev/harness.js`).**
   - Add a section `harnessSection(body, 'Settings shell (IDEA-020)')` immediately before the 'Partner newsletter — ingest and unwrap' section.
   - Use `renderPredicateFixtures` rows for the four harness ACs.
   - Every row closes the live panel in `finally`.
   - The scratch-panel row builds its own overlay, body and close button, appends them to `document.body`, and removes them in `finally`. Never register test sections on the live `settingsPanel`, because the registry has no unregister.
   - Write the live-panel row so it stays valid after TASK-099 registers a section: empty text when `sectionIds().length === 0`, else a section count equal to `sectionIds().length`.
   - Visibility checks use `getComputedStyle(...).display`.
7. **Golden.**
   - Run `node scripts/golden/golden.mjs capture`.
   - Confirm the diff is only the footer inside `*--default/form.html`. `form-values.json` must not change, because a button is not an input, select or textarea.
   - Commit the recapture with the change, then run `check`.
8. **Docs.**
   - **ARCHITECTURE.md:**
     - Add `settings-panel.js` (section registry and drawer factory, no imports; grep `function createSettingsPanel`) to the module lists and the Module map.
     - Entry Points: the Escape chain now covers the three modals, the settings drawer, then the harness overlay.
     - New Major Components bullet "Settings drawer": the footer link `#settingsOpen` (grep `id="settingsOpen"`), the `#settingsModal` drawer, `createSettingsPanel`, sections registered from `js/editor.js` and re-rendered on every open, no sections yet. It stores nothing in `localStorage`.
   - **CODE-PATTERNS.md:**
     - Test colocation: `js/settings-panel.js` is Node-importable.
     - Module layering: `js/settings-panel.js` imports nothing.
     - New `### createSettingsPanel` entry: how to add a section (`settingsPanel.registerSection({ id, title, render })` in `js/editor.js`), that render runs on every open, the id rule, focus behaviour, and the gotcha that harness rows must use a scratch panel.
   - **CHANGELOG.md:** dated `Added: settings shell` entry that mentions the new footer and the form.html recapture.
9. **Run** `node --test scripts/golden/*.test.mjs`, `node scripts/golden/golden.mjs check` and `node scripts/golden/golden.mjs harness`.

## Acceptance Criteria

- `js/settings-panel.js` exists with no imports and exports the registry, the panel factory and the empty text.
- The registry refuses duplicate ids, bad ids, empty titles and missing render functions.
- index.html has a new minimal footer with a Settings link at the bottom of `.form-panel`, and the drawer markup sits with the other modals.
- The Settings link opens the drawer and focuses the close button; Escape and a backdrop click close it and return focus to the link.
- The Escape chain handles the drawer after the three app modals and before the dev harness.
- A throwing section is contained and shown with a plain-English line.
- Only the `--default` form.html snapshots change, and only by the footer.
- Docs are updated and all suites are green.

## Test Strategy

- Unit: `scripts/golden/settings-panel.test.mjs` covers registry behaviour and Node import safety.
- Integration: a new harness section covers the live panel (open, focus, Escape, backdrop) and a scratch panel (ordering, throwing section, `open(id)` focus).
- Regression: the golden recapture is limited to the footer lines in `--default` form.html.

## Hardest Decision

Where the entry point lives without churning snapshots. The footer is the natural "footer or help area" in the scrolling form column. It changes every `--default` form.html, which is an accepted intended change. The drawer itself sits outside `.form-panel`, so its contents never enter golden snapshots.

## Rejected Alternatives

- **Gear in the preview header.** Rejected by your choice (footer or help link).
- **A footer outside `.app`.** `.app` is `height: 100vh`, so a footer there would sit below the fold.
- **Tabs or nav for sections.** With one section, stacked `<section>`s with headings are enough. Add a nav when a third section arrives.
- **Render once and cache.** Rejected: re-rendering on every open keeps each section's view in sync with storage changes made elsewhere, such as an import in another tab after a reload.

## Lowest Confidence Area

- Synchronous `focus()` right after adding `.visible`. It works in Chromium because `focus()` forces a style update, but headless Edge may report `activeElement` differently. If the focus rows fail only headlessly, use the link modal's 50 ms `setTimeout` pattern and make the rows async.
- Shipping a drawer that says "No settings yet." if the sprint stops between TASK-098 and TASK-099.
