---
id: TASK-090
idea: IDEA-017
status: approved
created: 2026-11-09T00:00:00Z
files_owned:
  - js/listbox-picker.js
  - scripts/golden/listbox-picker.test.mjs
  - css/styles.css
files_readonly:
  - js/helpers.js
  - js/editor.js
  - index.html
  - scripts/golden/testdata.test.mjs
  - CODE-PATTERNS.md
  - ARCHITECTURE.md
acceptance_criteria:
  - criterion: "js/listbox-picker.js exports createListboxPicker(opts), nextActiveIndex(current, key, count), flattenOptions(sections) and initialActiveIndex(options) with the contract in the plan, imports nothing local or remote, and touches no browser global at module evaluation"
    verification: "grep -n '^import' js/listbox-picker.js prints nothing; node --test scripts/golden/listbox-picker.test.mjs passes (the import itself succeeds under Node with no DOM)"
  - criterion: "nextActiveIndex clamps at both ends: ArrowDown from -1 gives 0, from count-1 stays at count-1; ArrowUp from -1 gives count-1, from 0 stays 0; any count <= 0 gives -1; other keys return the current index clamped to count-1"
    verification: "listbox-picker.test.mjs cases pass"
  - criterion: "The factory's DOM follows the plan's ARIA structure: button trigger (aria-haspopup=dialog, aria-expanded, aria-controls), a role=dialog popover, a text search input with aria-controls pointing at the role=listbox and aria-activedescendant naming the active role=option, role=group sections labelled by a heading, and a separate role=status empty row"
    verification: "Read js/listbox-picker.js; grep -n 'aria-activedescendant' js/listbox-picker.js and grep -n \"role', 'listbox'\" js/listbox-picker.js (or the equivalent setAttribute call) each print at least one line. Live behaviour is asserted by TASK-092's harness rows once TASK-091 wires the pickers"
  - criterion: "css/styles.css gains the .lb-* picker rules using the existing tokens (var(--border), var(--radius), var(--accent) and the 0 0 0 3px rgba(194, 65, 12, 0.14) focus ring), plus [hidden] rules for every .lb-* class that sets display"
    verification: "grep -n '\\.lb-popover\\[hidden\\]' css/styles.css and grep -n '\\.lb-trigger:focus-visible' css/styles.css each print one line"
  - criterion: "No visible or output change: nothing imports the module yet"
    verification: "node scripts/golden/golden.mjs check prints nothing; node scripts/golden/golden.mjs harness reports fail 0"
  - criterion: "Offline tests pass"
    verification: "node --test scripts/golden/*.test.mjs exits 0"
depends_on: []
estimated_complexity: medium
epic: template-pickers
test_strategy:
  needed: true
  justification: "Keyboard index movement and option flattening are pure logic that both pickers share; they can be tested offline now, while the DOM behaviour is covered by harness rows in TASK-092 after wiring."
  targets:
    - behavior: "nextActiveIndex for ArrowDown/ArrowUp at -1, middle and both ends; count 0; unrelated key"
      test_file: "scripts/golden/listbox-picker.test.mjs"
      type: unit
    - behavior: "flattenOptions keeps display order across sections with and without headings; initialActiveIndex returns the first selected option's index, else 0, else -1 for no options"
      test_file: "scripts/golden/listbox-picker.test.mjs"
      type: unit
    - behavior: "Importing js/listbox-picker.js under Node does not throw (no browser global at evaluation)"
      test_file: "scripts/golden/listbox-picker.test.mjs"
      type: unit
---

# Reusable searchable listbox picker (factory + styles)

## Objective

Build the one popover-listbox control that both the Tenant and Template pickers use: a button trigger that opens a popover with a search input, an optional filter row, and a grouped `role="listbox"` navigated through `aria-activedescendant` on the input. Up/Down move, Enter selects, Esc closes and returns focus, and clicking outside closes it. It follows the `createModuleToggle` precedent: the factory builds and returns elements and the caller inserts them. It is not wired into the page in this task; TASK-091 does that.

## Implementation Steps

1. **Create this file: `js/listbox-picker.js`.** No imports. Touch `document` only inside functions, never at module top level, so `node --test` can import it. Header comment: what it builds, that the caller inserts `element`, and that the rows exist only while the popover is open. No grep needles in comments.
2. **Pure exports.**
   - `nextActiveIndex(current, key, count)`:
     - `count <= 0` → -1.
     - `'ArrowDown'` → `current < 0 ? 0 : Math.min(current + 1, count - 1)`.
     - `'ArrowUp'` → `current < 0 ? count - 1 : Math.max(current - 1, 0)`.
     - Any other key → `Math.min(current, count - 1)`.
   - `flattenOptions(sections)` → every `section.options` concatenated in order.
   - `initialActiveIndex(options)` → index of the first `selected` option, else 0 when options exist, else -1.
3. **`createListboxPicker(opts)`.** Options:
   - `idPrefix` (required, e.g. `'tenant'`)
   - `labelId` (optional id of the visible field label)
   - `listLabel` (accessible name, e.g. `'Tenants'`)
   - `searchPlaceholder`
   - `emptyText`
   - `filters` (optional `[{ value, label }]`; the first one is the default)
   - `getSections(query, filterValue)` → `[{ heading: string|null, options: [{ value, selected, data }] }]`
   - `renderOption(option, rowEl)`
   - `renderTrigger(triggerEl)`
   - `onSelect(value)`

   Returns `{ element, trigger, open(), close({ returnFocus = true } = {}), isOpen(), refresh(), setDisabled(bool) }`. Build with `createElement`/`textContent` only, never `innerHTML` with caller strings (names contain `&`). Ids are deterministic so golden snapshots stay stable:
   - **Root:** `div.lb`.
   - **Trigger:** `button.lb-trigger`, `type="button"`, `id=${idPrefix}Trigger`, `aria-haspopup="dialog"`, `aria-expanded="false"`, `aria-controls=${idPrefix}Popover`. `aria-labelledby` is `${labelId} ${idPrefix}Trigger` when `labelId` is given, so the name reads as label plus current value. Call `renderTrigger(trigger)` once at creation and on every `refresh()`.
   - **Popover:** `div.lb-popover`, `id=${idPrefix}Popover`, `role="dialog"`, `aria-label=listLabel`, `hidden`.
   - **Search:** `input.lb-search`, `type="text"`, `id=${idPrefix}Search`, `placeholder` and `aria-label` = `searchPlaceholder`, `aria-controls=${idPrefix}Listbox`, `aria-autocomplete="list"`, `autocomplete="off"`, `spellcheck=false`.
   - **Filter row (when `filters` is given):** `div.seg-control.lb-filters`, `role="group"`, `aria-label="Language"`. One `button` per filter with `type="button"`, `data-lb-filter=value`, `aria-pressed` and `.active` on the current one. Do NOT use wireSegControl, because the factory must reset the active filter on open.
   - **Listbox:** `div.lb-list`, `role="listbox"`, `id=${idPrefix}Listbox`, `aria-label=listLabel`.
   - **Empty row:** `div.lb-empty`, `role="status"`, text `emptyText`, `hidden`.
4. **List rendering (internal `renderList()`).** Clear the listbox and call `getSections(query, filterValue)`.
   - A section with a heading becomes `div.lb-group[role=group][aria-labelledby=${idPrefix}Group-<n>]` holding `div.lb-group-label[role=presentation][id=…]` and then its options.
   - Sections without a heading put their options directly in the listbox.
   - Each option is `div.lb-option[role=option][id=${idPrefix}Option-<value>]` with `aria-selected` = `String(!!option.selected)` and `data-value`. Call `renderOption(option, row)`.
   - Toggle `.lb-empty` hidden by whether any option rendered.
   - Keep the flattened options array and apply the active index: `.is-active` on that row, `aria-activedescendant` on the input set to its id, or removed when -1. Scroll the active row into view with `scrollIntoView({ block: 'nearest' })`.
5. **Open.** Ignore if disabled or already open. Reset the query to `''` and the filter to `filters[0].value` (update `.active`/`aria-pressed`), clear the input, call `renderList()`, set active = `initialActiveIndex(options)`, unhide the popover, set `aria-expanded="true"`, and focus the input. Register a capture-phase `pointerdown` listener on `document` that calls `close({ returnFocus: false })` when the target is outside `element`.
6. **Close.** Hide the popover, set `aria-expanded="false"`, remove the document listener, empty the listbox (so no rows linger in the DOM or in `form.html` snapshots), remove `aria-activedescendant`, and focus the trigger when `returnFocus` is true.
7. **Events.**
   - Trigger `click` toggles open/close. Trigger `keydown` ArrowDown/ArrowUp: `preventDefault` and open.
   - Input `input` event: update the query, `renderList()`, set active to 0 (or -1 when empty).
   - Input `keydown`:
     - ArrowDown/ArrowUp: `preventDefault`, then `nextActiveIndex`.
     - Enter: `preventDefault`; if active ≥ 0, select.
     - Escape: `preventDefault` + `stopPropagation` (so the document Escape chain in js/editor.js does not also act), then `close({ returnFocus: true })`.
     - Tab: `close({ returnFocus: false })` without `preventDefault`.
   - Filter button click: set the filter, `renderList()`, active 0/-1, refocus the input.
   - Option row `mousedown`: `preventDefault` to keep focus in the input. Option `click`: select. Option `mousemove`: set it active.
   - Select = `close({ returnFocus: true })`, then `onSelect(value)`.
8. **`setDisabled(bool)`** sets `trigger.disabled` and closes when disabling. **`refresh()`** re-runs `renderTrigger`, and `renderList()` when open.
9. **`css/styles.css`: add a block of `.lb-*` rules** after the `.seg-control` rules.
   - `.lb` is `position: relative`.
   - `.lb-trigger` is full width with flex layout and an 8px gap, `padding: 8px 10px`, `1px solid var(--border)`, `border-radius: var(--radius)`, white background, `font: 13px var(--font)`, left-aligned text and a CSS chevron. `.lb-trigger:focus-visible` uses the input focus look (`border-color: var(--accent)`, `box-shadow: 0 0 0 3px rgba(194, 65, 12, 0.14)`, `outline: none`). `.lb-trigger:disabled` uses muted colour and `cursor: not-allowed`.
   - `.lb-popover`: absolute, `top: calc(100% + 4px)`, `left: 0`, `right: 0`, `z-index: 30`, white, `1px solid var(--border)`, `var(--radius)`, a soft shadow, 8px padding. Add `.lb-popover[hidden] { display: none; }` and `.lb-empty[hidden] { display: none; }` per the CODE-PATTERNS `[hidden]` rule.
   - `.lb-filters` has a 6px top margin. `.lb-list` has `max-height: 280px`, `overflow-y: auto` and a 6px top margin.
   - `.lb-group-label`: 11px uppercase, muted, letter-spaced, `padding: 8px 8px 2px`.
   - `.lb-option`: flex, centred, 8px gap, `padding: 6px 8px`, 4px radius, pointer cursor.
   - `.lb-option.is-active` gets a light grey background (`#f4f4f5`). `.lb-option[aria-selected="true"]` gets an accent tint `rgba(194, 65, 12, 0.08)`, and the two combine when both apply.
   - `.lb-empty`: `padding: 10px 8px`, `color: var(--muted)`.
10. **Create this file: `scripts/golden/listbox-picker.test.mjs`** with the Test Strategy cases.
11. Run `node --test scripts/golden/*.test.mjs`, `node scripts/golden/golden.mjs check` (expect no output) and `node scripts/golden/golden.mjs harness` (fail 0). Commit feat (module + CSS) and test separately. No docs change in this task, because the module is unused until TASK-091, which documents it in ARCHITECTURE.md and CODE-PATTERNS.md.

## Acceptance Criteria

1. The factory and the three pure helpers exist with no imports and no top-level browser access (pass: Node imports it and the tests pass).
2. `nextActiveIndex` clamps as specified.
3. The DOM and ARIA structure matches step 3 (pass: code inspection; live checks come in TASK-092).
4. The CSS rules exist, including the `[hidden]` pairs and the accent focus ring.
5. Golden check is clean and the harness has fail 0.
6. Offline tests pass.

## Test Strategy

Create `scripts/golden/listbox-picker.test.mjs`:
- `nextActiveIndex`: (−1, Down, 5) → 0; (2, Down, 5) → 3; (4, Down, 5) → 4; (−1, Up, 5) → 4; (0, Up, 5) → 0; (3, Up, 0) → −1; (7, 'a', 5) → 4.
- `flattenOptions` on a two-section input (one headed, one not) returns the values in order.
- `initialActiveIndex`: selected at index 2 → 2; none selected → 0; empty → −1.
- The top-level import succeeding under Node is itself the evaluation-safety test.

DOM behaviour is covered by TASK-092's harness rows.

## Hardest Decision

Whether the search input's keyboard model (input keeps focus, `aria-activedescendant` points at the row) can coexist with a filter row and group headings. Keeping focus on the input and making only the input keyboard-active means the listbox and rows never take focus. Filter buttons refocus the input after a click, so arrows work again right away. The empty state is a separate `role="status"` element, not a fake option, so the listbox never contains a non-option child.

## Rejected Alternatives

- **A roving tabindex menu, or an ARIA 1.2 combobox.** You chose the button-plus-popover-plus-listbox pattern.
- **Markup in `index.html` that the factory binds to.** Duplicates structure across two pickers. Building the DOM in the factory mirrors `createModuleToggle`.
- **Wrapping at the list ends.** Clamping is more predictable with grouped lists. I would switch if the mocks show wrapping.

## Lowest Confidence Area

The popover `role="dialog"` plus `aria-haspopup="dialog"` is a refinement of your ARIA answer, which did not name the popover's role. If you want the trigger to announce "listbox", change the trigger to `aria-haspopup="listbox"` and drop the popover role; nothing else changes. Popover positioning inside the scrolling `.form-panel` also needs a visual check, since absolute popovers there extend the scroll area rather than overlaying past the panel edge.
