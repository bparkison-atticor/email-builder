---
id: TASK-054
idea: IDEA-012
status: approved
created: 2026-10-12T00:00:00Z
files_owned:
  - index.html
  - EmailBuilder-Mac/index.html
  - CHANGELOG.md
  - ARCHITECTURE.md
  - README.md
  - CODE-PATTERNS.md
files_readonly:
  - CLAUDE.md
  - .soloflow/active/ideas/IDEA-012.md
  - C:/Users/brand/Downloads/lerner-rowe-direction-c-card-system.png   # section header: small yellow rectangle + letter-spaced caps label
acceptance_criteria:
  - criterion: "The block registry has its first type (section header) and its form descriptors"
    verification: "grep -c 'sectionHeader: {' index.html returns 1, inside `const NEWSLETTER_BLOCK_TYPES = {`; grep -c 'function buildNlSectionHeader(tpl, props)' index.html returns 1"
  - criterion: "Pure block-list operations exist and never mutate their input"
    verification: "grep -c 'function nlCreateBlock(type, id)' index.html returns 1; grep -c 'function nlMoveBlock(blocks, index, delta)' index.html returns 1; grep -c 'function nlRemoveBlock(blocks, index)' index.html returns 1; grep -c 'function nlDuplicateBlock(blocks, index, newId)' index.html returns 1; the harness row 'Newsletter engine: nlMoveBlock / nlRemoveBlock / nlDuplicateBlock return new arrays…' PASSes"
  - criterion: "A shared Quill factory exists; the three existing editors are untouched"
    verification: "grep -c 'function createRichEditor(host, opts = {})' index.html returns 1; grep -c \"new Quill('#\" index.html returns 3; grep -c 'new Quill(' index.html returns 4 (the three body/microcopy editors plus the factory)"
  - criterion: "The form is rendered from the array with per-block cards and an Add section control"
    verification: "grep -c 'function renderNewsletterBlockForms()' index.html returns 1; grep -c 'const nlEditors = new Map()' index.html returns 1; grep -c 'id=\"nlBlocks\"' index.html returns 1; grep -c 'id=\"nlAddType\"' index.html returns 1; grep -c 'id=\"nlAddBtn\"' index.html returns 1; grep -c 'data-nl-action' index.html returns >= 4"
  - criterion: "New harness section, all rows passing"
    verification: "grep -c \"harnessSection(body, 'Newsletter layout — block engine and section header')\" index.html returns 1, placed directly after the Section 20d wrapper section; all 10 rows in the Test Strategy exist and PASS"
  - criterion: "Full Ctrl+Shift+T harness is green over HTTP"
    verification: "Serve with python -m http.server 8080 --bind 127.0.0.1, open http://127.0.0.1:8080/, press Ctrl+Shift+T: every row PASSes, including every Section 16 doc-anchor row and the Sweet James fixture section (not SKIPPED)"
  - criterion: "Visual and interaction check"
    verification: "With the newsletter template selected, the Newsletter card shows 'No sections yet' plus a type picker and an Add section button. Add three Section headers labelled A, B, C: three cards titled '1. Section header'..'3. Section header' appear, and the preview shows three yellow-bar headers in order with 'No sections yet' gone from #warn. Then: Move down on A gives B, A, C and focus stays on the moved card's button. Duplicate on C gives a fourth card with label C. Remove the duplicate. Move up is disabled on the first card and Move down on the last. Clear one label: the preview drops that header and #warn says '1 empty section is left out of the email.'. Switching templates away and back keeps the cards"
  - criterion: "CODE-PATTERNS documents the factory and the registry"
    verification: "grep -c '^### `createRichEditor`' CODE-PATTERNS.md returns 1 and grep -c 'grep `function createRichEditor`' CODE-PATTERNS.md returns 1; grep -c '^### `NEWSLETTER_BLOCK_TYPES`' CODE-PATTERNS.md returns 1 and grep -c 'grep `const NEWSLETTER_BLOCK_TYPES`' CODE-PATTERNS.md returns 1; the registry entry documents the entry shape, the textFields emptiness rule and the field kinds (text, url, rich, select, showWhen)"
  - criterion: "ARCHITECTURE and README describe the block editor"
    verification: "grep -c 'grep `function renderNewsletterBlockForms`' ARCHITECTURE.md returns 1; the Quill editors bullet says per-block editors are created by createRichEditor on mount and dropped on re-render or removal; the UI controls bullet names the block cards (move up/down, duplicate, remove, always expanded, no undo); README's '### Newsletter templates (Moosend)' subsection describes Add section and the four card buttons and names 'Section header'"
  - criterion: "Dated CHANGELOG entry ships in the same commit"
    verification: "CHANGELOG.md's first '## ' heading is dated the commit day (expected 2026-10-12) and names: the block engine (pure ops, renderNewsletterBlockForms, nlEditors), createRichEditor, the Section header block, the Add section control, the new harness section and the new total row count, docs touched, Mac snapshot refresh"
  - criterion: "Mac bundle snapshot is byte-identical to root"
    verification: "PowerShell `(Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash` returns True"
depends_on: [TASK-053]
estimated_complexity: high
epic: newsletter-layout
test_strategy:
  needed: true
  justification: "Introduces stateful list operations, a DOM form rebuilt from state, a Quill factory with mount-time sanitization and teardown, and the first block type."
  targets:
    - behavior: "nlCreateBlock defaults; nlMoveBlock / nlRemoveBlock / nlDuplicateBlock boundaries, non-mutation, fresh id and deep-copied props on duplicate"
      test_file: "index.html"
      type: unit
    - behavior: "buildNlSectionHeader escapes the label and draws the 12px yellow rectangle; an empty label omits the block; block order is preserved in the issue MJML; the issue compiles with zero warnings"
      test_file: "index.html"
      type: unit
    - behavior: "createRichEditor: allowedFormats whitelist, link handler wired to openLinkModal, mount content passes PassthroughLink (javascript: becomes #, headings dropped)"
      test_file: "index.html"
      type: unit
    - behavior: "Add-section picker options come from NEWSLETTER_BLOCK_TYPES; renderNewsletterBlockForms renders one card per block with disabled edge buttons"
      test_file: "index.html"
      type: integration
---

# Newsletter block engine (add, remove, reorder, duplicate) with the section header block

## Objective

Let the marketer assemble an issue from an ordered list of blocks.
- `newsletterBlocks` (declared in TASK-053) is edited only through pure list operations.
- The Newsletter card gets an Add section picker built from `NEWSLETTER_BLOCK_TYPES`, and one card per block with Move up, Move down, Duplicate and Remove. Cards are always expanded; there is no undo, collapse or drag.
- `renderNewsletterBlockForms()` rebuilds the cards from the array after every structural change. Field edits update the block's props in place and schedule a preview render, so focus is not lost.
- Rich-text fields are served by a new shared factory, `createRichEditor()`. It applies the same toolbar, format whitelist and link-modal handler as the existing editors. One instance is created per rich field on mount, the mount sanitizes content through Quill, and instances are dropped on re-render or removal.
- The first block type, Section header, proves the engine end to end. A field-descriptor contract (`text`, `url`, `rich`, `select`, `showWhen`) makes later block types declarative.

## Implementation Steps

0. **Pre-flight gates.** Same as TASK-053 step 0: `git status --porcelain` on the six owned files must be empty, and record the Mac hash parity.

1. **Quill factory (index.html, directly after the toolbar-override loop, grep `q.getModule('toolbar').addHandler('link'`).**
   ```js
   function createRichEditor(host, opts = {}) {
     const mount = document.createElement('div');
     host.appendChild(mount);
     const q = new Quill(mount, {
       modules: { toolbar: [...(opts.toolbar || richToolbar)] },
       formats: [...(opts.formats || allowedFormats)],
       theme: 'snow',
       placeholder: opts.placeholder || '',
     });
     if (opts.labelledBy) q.root.setAttribute('aria-labelledby', opts.labelledBy);
     q.getModule('toolbar').addHandler('link', () => openLinkModal(q));
     q.setContents(q.clipboard.convert({ html: String(opts.html || '') }), 'silent');
     return q;
   }
   ```
   - Comment above it: mounting through `clipboard.convert` runs the formats whitelist and `PassthroughLink` over the initial HTML. Callers must read `root.innerHTML` back as the stored value. Teardown is dropping `host` from the DOM, because the snow toolbar is inserted inside `host`.
   - Do not convert `bodyAboveQuill` / `bodyBelowQuill` / `ctaMicrocopyQuill`. Their harness rows pin their config.

2. **Pure list operations (index.html, in the newsletter block after `nlBlockIsEmpty`).** All return new arrays and never mutate their argument:
   - `function nlCreateBlock(type, id)` → `{ id, type, props: NEWSLETTER_BLOCK_TYPES[type].defaults() }`.
   - `function nlMoveBlock(blocks, index, delta)` → the same array copy if the target is out of range, else the copy with the two entries swapped.
   - `function nlRemoveBlock(blocks, index)`.
   - `function nlDuplicateBlock(blocks, index, newId)` → inserts `{ id: newId, type, props: { ...props } }` directly after `index`.

3. **Section header block (index.html).**
   - Add `function buildNlSectionHeader(tpl, props)`. With `c = tpl.newsletter.colors`, it returns `<mj-section padding="4px 0 0 0">`, `<mj-column>` and an `<mj-table padding="0" cellpadding="0" cellspacing="0">` with one row of two cells:
     - `<td width="12" height="22" bgcolor="${c.accent}" style="width:12px;height:22px;background-color:${c.accent};font-size:0;line-height:0;">&nbsp;</td>`
     - `<td style="padding:0 0 0 14px;font-family:${DEFAULT_FONT};font-size:14px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:${c.ink};vertical-align:middle;">${escapeHtml(props.label)}</td>`
   - Fill the registry literal: `sectionHeader: { label: 'Section header', defaults: () => ({ label: '' }), textFields: ['label'], fields: [{ key: 'label', label: 'Label', kind: 'text', placeholder: 'e.g. Community' }], build: buildNlSectionHeader },`.

4. **Markup (index.html, inside `#newsletterSeg` after the two fields).**
   ```html
   <div class="nl-blocks-head"><span class="seg-title">Sections</span></div>
   <div class="hint" id="nlBlocksEmpty">No sections yet. Pick a type and press Add section.</div>
   <div id="nlBlocks"></div>
   <div class="nl-add"><select id="nlAddType" aria-label="Section type"></select><button type="button" class="btn-secondary" id="nlAddBtn">Add section</button></div>
   ```
   - Add `nlBlocks`, `nlBlocksEmpty`, `nlAddType` and `nlAddBtn` to `els`.
   - CSS, near the `.seg-letterhead` rules, using the existing `var(--border)` / `var(--radius)` tokens:
     - `.nl-block-card` (border, radius, padding 10px 12px, margin 10px 0, white);
     - `.nl-block-head` (flex, title left, actions right);
     - `.nl-block-actions button` (small);
     - `.nl-add` (flex gap 8px).

5. **Engine UI (index.html, after `seedReferralDefaults`).**
   - `const nlEditors = new Map();` maps block id → Quill array. Add `let nlIdSeq = 0;` and `function nlNextId() { return 'b' + (++nlIdSeq); }`.
   - `function teardownNewsletterEditors()`: for every editor, `if (ownerEditor === q) closeLinkModal();`, then `nlEditors.clear()`.
   - `function renderNewsletterBlockForms()`:
     - call `teardownNewsletterEditors()`, then `els.nlBlocks.textContent = ''`;
     - for each block, append `buildNewsletterBlockCard(block, i, newsletterBlocks.length)`;
     - set `els.nlBlocksEmpty.hidden = newsletterBlocks.length > 0`.
   - `function buildNewsletterBlockCard(block, index, total)` builds DOM with `createElement` and `textContent`, never `innerHTML` with values:
     - card `data-block-id`;
     - title `${index + 1}. ${def.label}`;
     - four buttons `data-nl-action="up|down|duplicate|remove"` with `aria-label`s ("Move section 2 up", …), up disabled at 0, down disabled at `total - 1`;
     - one field per descriptor where `!f.showWhen || f.showWhen(block.props)`.
   - Field kinds:
     - `text` / `url` → a labelled `<input type="text">`, value `block.props[key]`, and `input` → `block.props[key] = el.value; scheduleRender();`.
     - `select` → a `<select>` from `f.options` (`[value, label]` pairs), and `change` → set the prop, `renderNewsletterBlockForms()`, `scheduleRender()`.
     - `rich` → a `.rich-editor-wrap` host, then `const q = createRichEditor(host, { html: block.props[key], placeholder: f.placeholder, labelledBy })`, `block.props[key] = q.root.innerHTML`, and `q.on('text-change', () => { block.props[key] = q.root.innerHTML; scheduleRender(); })`. Push `q` into `nlEditors`.
     - Optional `f.hint` renders a `.hint`.
     - Ids are `nl-${block.id}-${key}` for label `for` / `aria-labelledby`.
   - Action wiring: one delegated `click` listener on `els.nlBlocks` reads `data-nl-action` and the card's `data-block-id`, then calls one of:
     - `moveNewsletterBlock(id, ±1)`
     - `duplicateNewsletterBlock(id)`
     - `removeNewsletterBlock(id)`
   - Each one sets `newsletterBlocks = nl…(newsletterBlocks, index, …)`, then `renderNewsletterBlockForms()` and `scheduleRender()`.
   - After a move, focus the moved card's same button, or its other move button if that one is now disabled.
   - `function addNewsletterBlock(type)`: append `nlCreateBlock(type, nlNextId())`, re-render, `scrollIntoView({ block: 'nearest' })` the new card and focus its first input or select, then `scheduleRender()`.
   - `function populateNewsletterAddPicker()`: one `<option>` per registry entry (value = key, text = `label`). Call it once at init, before `applyTemplateLayout();`.
   - Wire `els.nlAddBtn` click → `addNewsletterBlock(els.nlAddType.value)`.

6. **Harness (index.html).** Directly after the Section 20d block, add `// --- Section 20e: Newsletter layout — block engine ---` and `harnessSection(body, 'Newsletter layout — block engine and section header')` with `renderPredicateFixtures` rows (Test Strategy).
   - Live rows save `newsletterBlocks` and `nlIdSeq`, run, then restore both in `finally` and call `renderNewsletterBlockForms()`.
   - Scratch editors use `createRichEditor(document.createElement('div'), …)`, never `new Quill(`.
   - Nothing inside `renderTestHarness` starts a line at column 0.

7. **Run** the harness over HTTP (all PASS, record the row count) and the interaction check from the acceptance criteria.

8. **Docs.**
   - **CODE-PATTERNS.md**, Shared Utilities:
     - `### \`createRichEditor\``: location (grep `function createRichEditor`); use it for every new rich-text field; the mount-time sanitization through `clipboard.convert`; the `root.innerHTML` read-back rule; teardown by dropping the host plus `closeLinkModal` when it owns the modal; the gotcha that the three original editors are deliberately not migrated.
     - `### \`NEWSLETTER_BLOCK_TYPES\``: location (grep `const NEWSLETTER_BLOCK_TYPES`); entry shape; `textFields` omission rule (keys ending `Html` are rich, tested with `hasRichHtml`); field kinds and `showWhen`; the pure list ops; the rule that new block types are added only as registry entries plus a `buildNl…` builder.
   - **ARCHITECTURE.md:**
     - *Quill editors*: per-block editors come from `createRichEditor()`.
     - *UI controls*: the block cards, `renderNewsletterBlockForms()` (grep `function renderNewsletterBlockForms`).
     - Newsletter layout bullet: Section header is the first block type, and blocks are separated by a 20px canvas gap.
     - *Data Model*: `newsletterBlocks` is edited only through the list ops.
   - **README.md**, `### Newsletter templates (Moosend)`: Add section (type picker), the card buttons, cards always expanded, no undo, Section header. An empty section is left out with a notice.

9. **CHANGELOG.md.** New top entry `## 2026-10-12 — Added: newsletter block engine and section header block` (commit day) with the items in the acceptance criterion.

10. **Mac snapshot** refresh plus the hash check, as in TASK-053 step 14.

11. **Commit.** `feat(TASK-054): newsletter block engine with section header`.

### Invariants: do not violate
- Existing editors, their toolbar config rows and the link-modal rows are unchanged.
- `newsletterBlocks` is never written to `localStorage`.
- Block values reach the DOM only through `value` / `textContent`.
- No literal HTML comment delimiters in the script. Production `//` comments carry no doc-anchor needle.

## Acceptance Criteria

1. The `sectionHeader` registry entry and `buildNlSectionHeader` exist. PASS = the greps return 1.
2. The four pure ops exist, and the non-mutation row PASSes.
3. `createRichEditor` exists, and the three original constructors are unchanged. PASS = the counts are 1, 3 and 4.
4. The card renderer, editor map, Add controls and action attributes exist. PASS = the greps match.
5. The new harness section exists and its 10 rows PASS.
6. The full harness is green over HTTP.
7. The interaction check passes as described.
8. CODE-PATTERNS has both new entries and anchors.
9. ARCHITECTURE and README describe the engine.
10. The CHANGELOG top entry is complete and dated.
11. The Mac hash matches.

## Test Strategy

Add a new section, `Newsletter layout — block engine and section header` (Section 20e), with these rows:

1. `Newsletter engine: nlCreateBlock gives the type's fresh defaults (two calls do not share props)`
2. `Newsletter engine: nlMoveBlock / nlRemoveBlock / nlDuplicateBlock return new arrays, respect the edges and never mutate the input`. Check a frozen input (`Object.freeze` on the array), out-of-range moves returning an equal copy, and that the duplicate sits at index+1 with the new id and props that are equal but not the same object.
3. `Newsletter engine: section header renders the escaped label beside a 12x22 yellow rectangle`. Label `Tom & <Co>` → `Tom &amp; &lt;Co&gt;`, `bgcolor="#FFF200"`, `letter-spacing:3px`.
4. `Newsletter engine: an empty or whitespace-only section header is omitted`. `buildNewsletterBlock` returns `''`, and `newsletterWarnings` reports `1 empty section is left out of the email.`
5. `Newsletter engine: blocks render in array order and each is preceded by one 20px gap`. Three headers A, B, C: `indexOf` order; `mj-spacer height="20px"` count = 3 + 2 (nav and footer gaps).
6. `Newsletter engine: a three-header issue compiles with zero MJML warnings`
7. `Newsletter engine: createRichEditor uses the shared toolbar and format whitelist and wires the link button to openLinkModal`. Scratch editor: `q.options.formats` equals `allowedFormats`, and `getModule('toolbar').handlers.link` is a function.
8. `Newsletter engine: createRichEditor sanitizes its initial HTML`. `<h1>Hi</h1><p><a href="javascript:alert(1)">x</a></p>` → `root.innerHTML` has no `<h1` and no `javascript:`, and the anchor's href is `#`.
9. `Newsletter engine: the Add section picker lists every NEWSLETTER_BLOCK_TYPES entry by label`
10. `Newsletter engine: renderNewsletterBlockForms renders one card per block, numbered, with Move up disabled on the first and Move down on the last`. Live: set two blocks, render, assert, restore.

## Hardest Decision

Whole re-render versus in-place DOM patching. Rebuilding every card on add/move/duplicate/remove and select changes keeps the form a pure function of `newsletterBlocks`. It makes Quill lifecycle trivial: every editor is dropped and remounted, and props are always current because every `text-change` writes `root.innerHTML` back. Draft load (TASK-059) gets sanitization for free. The cost is remounting a dozen editors on a structural change, which is acceptable at 10 to 15 blocks. Text edits never re-render the form, so typing never loses focus.

## Rejected Alternatives

- **Migrating the three existing editors onto the factory.** Their configuration is pinned by harness rows (shared toolbar, microcopy separation, link handler loop), and the brief does not require it. Revisit if a fourth fixed editor appears.
- **`createModuleToggle` per optional block part.** The answered omission rule (empty parts drop out, a button needs label and URL) already makes every part optional. A toggle would add state that the draft JSON must carry and the README "six toggles" claims would drift.
- **Patching moved DOM nodes instead of rebuilding.** Quill instances do not survive DOM moves reliably (selection and toolbar binding), and patching doubles the code paths.

## Lowest Confidence Area

- **Quill 2's `clipboard.convert({ html })` signature** on the floating `quill@2` CDN tag. If it differs, use `q.clipboard.dangerouslyPasteHTML(html, 'silent')`, which goes through the same matchers and sanitizer. Declare the deviation. Harness row 8 is the gate.
- **Remove has no confirm and no undo**, by the user's answer. A misclick loses a block's content. Note it for the user, but do not add a confirm in this task.
