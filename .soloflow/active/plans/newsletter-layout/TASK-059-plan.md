---
id: TASK-059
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
acceptance_criteria:
  - criterion: "Pure draft serialize/parse functions and a humanizer exist with a schema version"
    verification: "grep -c 'const NEWSLETTER_DRAFT_VERSION = 1;' index.html returns 1; grep -c 'function serializeNewsletterDraft(state)' index.html returns 1; grep -c 'function parseNewsletterDraft(text)' index.html returns 1; grep -c 'function humanizeDraftError(code, detail)' index.html returns 1; grep -c 'function applyNewsletterDraft(draft)' index.html returns 1"
  - criterion: "Save and load controls live in the Newsletter card"
    verification: "grep -c 'id=\"nlDraftSave\"' index.html returns 1; grep -c 'id=\"nlDraftFile\"' index.html returns 1 (accept=\".json,application/json\"); grep -c 'id=\"nlDraftStatus\"' index.html returns 1"
  - criterion: "No new persistence: drafts are files only"
    verification: "`git diff -U0 index.html` adds no line matching `localStorage` or `writeStoredValue(` outside renderTestHarness (grep the added lines: 0 matches)"
  - criterion: "Load validates version, template, block types and props, and never shows a raw parser message"
    verification: "harness rows for not-json, version-newer, template-unknown, block-type-unknown and block-props-invalid PASS; each humanized message starts 'Newsletter draft:' and contains neither 'JSON.parse' nor 'Unexpected token'"
  - criterion: "Load replaces everything, confirms only over a non-empty list, and restored rich text is sanitized"
    verification: "harness row 'Newsletter drafts: applyNewsletterDraft replaces template, preheader, wrapper fields and the whole block list…' PASSes (fresh ids, javascript: link becomes #, no onerror attribute); code review: the file-input handler calls window.confirm only when newsletterBlocks.length > 0"
  - criterion: "New harness section, all rows passing"
    verification: "grep -c \"harnessSection(body, 'Newsletter layout — draft save and load')\" index.html returns 1, directly after Section 20i and before Section 21; all 10 rows in the Test Strategy exist and PASS"
  - criterion: "Full Ctrl+Shift+T harness is green over HTTP"
    verification: "Serve with python -m http.server 8080 --bind 127.0.0.1, open http://127.0.0.1:8080/, press Ctrl+Shift+T: every row PASSes, including Section 16 and the Sweet James fixture section"
  - criterion: "Round-trip check in the app"
    verification: "Build a 5-block issue with an issue label, a Spanish URL and a preheader, then press Save draft. A file named newsletter-draft-lernerRoweNewsletter-YYYY-MM-DD.json downloads. Reload the page, select the newsletter template and load the file. No confirm appears (the list is empty), and the cards, preheader (with its count), issue label, Spanish URL and preview all come back identical. Load it again: a confirm appears; Cancel changes nothing, OK replaces. Loading a .txt renamed to .json or a hand-edited file with type 'carousel' shows a 'Newsletter draft:' message in #nlDraftStatus and changes nothing"
  - criterion: "Docs: Data Model, components, patterns and README"
    verification: "grep -c 'grep `function parseNewsletterDraft`' ARCHITECTURE.md returns 1; the Data Model section describes the draft JSON file {version, templateKey, preheader, wrapper, blocks[]} as the only persistence for newsletter content, user-initiated, no localStorage; grep -c '^### `parseNewsletterDraft`' CODE-PATTERNS.md returns 1 with grep -c 'grep `function humanizeDraftError`' CODE-PATTERNS.md returns 1; the richTextToMjText 'Sanitization contract' bullet says restored drafts are sanitized by mounting through createRichEditor; README's newsletter subsection documents Save draft / Load draft and the Scope 'Out' line no longer claims content is never persisted without mentioning draft files"
  - criterion: "Dated CHANGELOG entry ships in the same commit"
    verification: "CHANGELOG.md's first '## ' heading is dated the commit day (expected 2026-10-12) and names: the draft schema and version 1, save/load controls, replace semantics and the confirm rule, validation and humanized errors, sanitization on load, no localStorage, the harness section with the new total row count, docs, Mac snapshot"
  - criterion: "Mac bundle snapshot is byte-identical to root"
    verification: "PowerShell `(Get-FileHash index.html).Hash -eq (Get-FileHash EmailBuilder-Mac/index.html).Hash` returns True"
depends_on: [TASK-058]
estimated_complexity: medium
epic: newsletter-layout
test_strategy:
  needed: true
  justification: "Adds the only persistence path for newsletter content: schema validation, error humanization, replace semantics and sanitization of untrusted restored HTML."
  targets:
    - behavior: "serializeNewsletterDraft emits {version, templateKey, preheader, wrapper, blocks[{type, props}]}; parse(serialize(x)) round-trips"
      test_file: "index.html"
      type: unit
    - behavior: "parseNewsletterDraft rejects not-json, non-object, missing or newer version, unknown or non-newsletter template, non-array blocks, unknown type, malformed props; fills missing keys from defaults and drops unknown keys"
      test_file: "index.html"
      type: unit
    - behavior: "humanizeDraftError: every code maps to a 'Newsletter draft:' sentence with no raw parser text"
      test_file: "index.html"
      type: unit
    - behavior: "applyNewsletterDraft replaces state, regenerates ids and sanitizes rich HTML through the editor mount"
      test_file: "index.html"
      type: integration
---

# Newsletter draft save/load as a JSON file

## Objective

Let a marketer resume or reuse a multi-section newsletter. Email content is otherwise session-only, and this adds no backend and no `localStorage`.
- **Save draft** downloads `{ version: 1, templateKey, preheader, wrapper: { issueLabel, spanishUrl }, blocks: [{ type, props }] }` as a `.json` file.
- **Load draft** reads a file, validates it and replaces the template, preheader, wrapper fields and the whole block list. A confirm appears only when the current list is non-empty.
- Validation covers the schema version, the template, unknown block types and malformed props. Failures get a humanized `Newsletter draft:` message and never the raw parser text.
- Restored rich-text HTML is untrusted. It is sanitized by mounting it through `createRichEditor` and reading `root.innerHTML` back.

## Implementation Steps

0. **Pre-flight gates.** Same as TASK-053 step 0.

1. **Pure draft functions (index.html, newsletter block).**
   - `const NEWSLETTER_DRAFT_VERSION = 1;`
   - `function serializeNewsletterDraft(state)`, where `state = { templateKey, preheader, issueLabel, spanishUrl, blocks }`, returns `JSON.stringify({ version: NEWSLETTER_DRAFT_VERSION, templateKey, preheader, wrapper: { issueLabel, spanishUrl }, blocks: blocks.map(b => ({ type: b.type, props: { ...b.props } })) }, null, 2)`.
   - `function parseNewsletterDraft(text)` returns `{ ok: true, draft }` or `{ ok: false, code, detail }`. Checks, in order:
     1. `JSON.parse` in try/catch → `'not-json'`. Never keep `e.message`.
     2. Not a plain object → `'not-object'`.
     3. `version` not an integer → `'version-missing'`; greater than `NEWSLETTER_DRAFT_VERSION` → `'version-newer'`; less than 1 → `'version-missing'`.
     4. `templateKey` not a key of `templates` → `'template-unknown'`; not `isNewsletterLayout` → `'not-newsletter-template'`.
     5. `preheader`, `wrapper.issueLabel` or `wrapper.spanishUrl` present but not a string, or `wrapper` not an object → `'field-invalid'` with `detail: { field }`. Missing optional strings become `''`.
     6. `blocks` not an array → `'blocks-invalid'`.
     7. For each block, `type` not in `NEWSLETTER_BLOCK_TYPES` → `'block-type-unknown'` with `{ index, type: String(type).slice(0, 40) }`. `props` not a plain object → `'block-props-invalid'` with `{ index, key: '' }`.
     8. For every key in `def.defaults()`, a present value that is not a string → `'block-props-invalid'` with `{ index, key }`. A `select` field value outside its options → `'block-props-invalid'`.
     9. Normalize: `props = { ...def.defaults(), ...known keys only }`. Unknown keys are dropped.
   - `function humanizeDraftError(code, detail)` → a fixed sentence per code. Every sentence starts `Newsletter draft: ` and ends with what to do. Examples:
     - `not-json`: "Newsletter draft: this file isn't a saved draft (it can't be read as JSON). Pick a .json file made with Save draft."
     - `version-newer`: "Newsletter draft: this draft was saved by a newer version of Email Builder. Update this copy, then load it again."
     - `block-type-unknown`: "Newsletter draft: section {index+1} is a \"{type}\" section, which this version doesn't have. Nothing was loaded."
     - `block-props-invalid`: "Newsletter draft: section {index+1} has a damaged field{key ? ' (' + key + ')' : ''}. Nothing was loaded."
     - a fallback for unknown codes.
     - Detail values are shown only via `textContent`.

2. **Apply (`function applyNewsletterDraft(draft)`, index.html, engine UI area).**
   - `els.template.value = draft.templateKey; els.template.dispatchEvent(new Event('change'));`. This runs `applyTemplateLayout`, `updateCtaPreview` and `scheduleRender`.
   - Set `els.preheader.value` and `els.preheaderCount.textContent`, `els.nlIssueLabel.value` and `els.nlSpanishUrl.value`.
   - `newsletterBlocks = draft.blocks.map(b => ({ id: nlNextId(), type: b.type, props: { ...b.props } }))`.
   - `renderNewsletterBlockForms()`. The mount sanitizes rich props and writes `root.innerHTML` back.
   - `render()`.
   - Comment: there is no confirm in here (the caller decides). The rich HTML from the file is untrusted and is cleaned only by the editor mount, so never render before `renderNewsletterBlockForms()`.

3. **Markup and wiring (inside `#newsletterSeg`, after the Add section row).**
   ```html
   <div class="nl-draft"><button type="button" class="btn-secondary" id="nlDraftSave">Save draft</button><label class="btn-secondary nl-draft-load" for="nlDraftFile">Load draft</label><input type="file" id="nlDraftFile" accept=".json,application/json" hidden /></div>
   <div class="hint" id="nlDraftStatus">Drafts are files on your computer — nothing is saved in the browser.</div>
   ```
   - Add the ids to `els`. Keep the default status text in `const NL_DRAFT_STATUS_DEFAULT`.
   - **Save** click:
     - `const text = serializeNewsletterDraft({ templateKey: els.template.value, preheader: els.preheader.value.trim(), issueLabel: els.nlIssueLabel.value.trim(), spanishUrl: els.nlSpanishUrl.value.trim(), blocks: newsletterBlocks })`;
     - `Blob` (`application/json`) plus `URL.createObjectURL` plus a temporary `<a download>` named `` `newsletter-draft-${els.template.value}-${YYYY-MM-DD}.json` `` (local date);
     - revoke the URL; set the status to "Saved {filename}.".
   - **Load** change: read with `FileReader.readAsText`. Reject files over 2 MB with the humanized `'too-large'` code. Parse:
     - not ok → status = `humanizeDraftError(...)`;
     - ok → `if (newsletterBlocks.length && !window.confirm('Load this draft? It replaces the current sections, preheader, issue label and Spanish link.')) { status unchanged; }`, else `applyNewsletterDraft(draft)` and status = "Loaded {name} ({n} sections).".
     - `reader.onerror` → `humanizeDraftError('file-read-failed')`.
     - Always reset `input.value = ''`.

4. **Harness.** Add `// --- Section 20j: Newsletter layout — drafts ---` and `harnessSection(body, 'Newsletter layout — draft save and load')`, directly before `// --- Section 21`. Use the rows in the Test Strategy.
   - The live apply row saves and restores `els.template.value` (and dispatches `change` on restore), the preheader, both wrapper inputs, `newsletterBlocks` and `nlIdSeq`, then calls `renderNewsletterBlockForms()` and `render()`.
   - It never calls `window.confirm`.
   - There are no column-0 lines inside `renderTestHarness`, and no literal HTML comment delimiters.

5. **Run** the harness over HTTP (all PASS, record the count) and the round-trip check.

6. **Docs.**
   - **ARCHITECTURE.md:**
     - Newsletter layout bullet: Save draft / Load draft, `parseNewsletterDraft()` (grep `function parseNewsletterDraft`) and `humanizeDraftError()`, the replace semantics and the confirm rule.
     - *Data Model*: add a bullet for the draft JSON file. It is user-initiated download and upload, the schema, version 1, the only persistence for newsletter content, and no localStorage.
   - **CODE-PATTERNS.md:**
     - New `### \`parseNewsletterDraft\``: grep `function parseNewsletterDraft`, grep `function humanizeDraftError`. Cover the result shape and codes, the normalize rule (missing keys from defaults, unknown keys dropped, wrong types and bad select values rejected), and the rule that bumping the schema means raising `NEWSLETTER_DRAFT_VERSION` plus a migration step in the parser. Gotcha: restored rich HTML must go through `createRichEditor` before any render.
     - In `richTextToMjText`'s *Sanitization contract*, add that restored newsletter drafts are sanitized this way.
   - **README.md:** newsletter subsection: Save draft / Load draft, what a draft holds, that loading replaces everything (with a confirm when sections exist), and the error messages. Scope **Out**: amend to "persistence of email content (only the test-data JSON and toggle state persist in the browser; newsletter drafts are files you save and load yourself)".

7. **CHANGELOG.md.** New top entry `## 2026-10-12 — Added: newsletter draft save/load (JSON file)` (commit day).

8. **Mac snapshot** refresh plus the hash check.

9. **Commit.** `feat(TASK-059): newsletter draft save and load as JSON`.

### Invariants: do not violate
- No `localStorage`, no `writeStoredValue`, no network.
- Raw `JSON.parse` or `FileReader` messages are never shown.
- Draft-derived strings reach the DOM only via `value` / `textContent` and the Quill mount.

## Acceptance Criteria

1. The version constant, serialize, parse, humanize and apply functions exist. PASS = each grep returns 1.
2. The save and load controls and the status element exist.
3. The diff adds no `localStorage` / `writeStoredValue(`.
4. The validation rows PASS, and the messages are humanized with no parser text.
5. The apply row PASSes (replace, fresh ids, sanitized), and confirm is used only over a non-empty list.
6. The new harness section exists and its 10 rows PASS.
7. The full harness is green over HTTP.
8. The in-app round-trip check passes.
9. ARCHITECTURE, CODE-PATTERNS and README are updated as specified.
10. The CHANGELOG is complete.
11. The Mac hash matches.

## Test Strategy

Add a new section, `Newsletter layout — draft save and load` (Section 20j), with these rows:

1. `Newsletter drafts: serializeNewsletterDraft emits the version-1 schema with blocks as {type, props} and no ids`
2. `Newsletter drafts: parse(serialize(state)) round-trips templateKey, preheader, wrapper and every block type's props`. Use one block of each registered type.
3. `Newsletter drafts: non-JSON and non-object input are rejected (not-json, not-object)`
4. `Newsletter drafts: missing and newer versions are rejected (version-missing, version-newer)`
5. `Newsletter drafts: unknown or non-newsletter templateKey is rejected`. Use `'nope'` and `'lernerRoweV2'`.
6. `Newsletter drafts: an unknown block type is rejected with its 1-based position`
7. `Newsletter drafts: malformed props are rejected (non-object, non-string value, select value outside its options)`
8. `Newsletter drafts: missing prop keys are filled from defaults and unknown keys are dropped`
9. `Newsletter drafts: humanizeDraftError maps every code to a "Newsletter draft:" sentence with no raw parser text`. Loop over the codes, plus a real `JSON.parse` failure to prove the message is not leaked.
10. `Newsletter drafts: applyNewsletterDraft replaces template, preheader, wrapper fields and the whole block list with fresh ids, and sanitizes restored rich HTML`. Live: an article whose bodyHtml is `<p>ok <a href="javascript:alert(1)">x</a><img src=x onerror=alert(1)></p>`. After apply, `newsletterBlocks[0].props.bodyHtml` has no `javascript:`, `onerror` or `<img`; the ids differ from the draft's; the inputs match. Restore everything.

## Hardest Decision

Where sanitization of restored rich text happens. CODE-PATTERNS states that `richTextToMjText` does not sanitize and that a "restored draft" must be sanitized first. A separate HTML sanitizer would duplicate Quill's whitelist and drift. Routing the restored HTML through the same editor mount that every block card already does (TASK-054's `clipboard.convert` path) gives byte-for-byte the same guarantees as typed content, plus a single place to audit. The cost is an ordering rule (never render before the forms remount), which `applyNewsletterDraft` encodes.

## Rejected Alternatives

- **Merge-on-load (append blocks).** Rejected by the user's answer to question 6. Load replaces.
- **Lenient load that skips unknown block types.** That would silently drop a marketer's section. The user's answer says reject with a humanized error.
- **Autosave to localStorage.** Out of scope by the user's earlier decision (drafts are files), and it would trigger the docs rule for a new storage key.
- **Storing block ids in the file.** The ids are session-local counters, and regenerating them on load avoids collisions with the live `nlIdSeq`.

## Lowest Confidence Area

- **`window.confirm` in the Mac / Windows browsers the team uses.** It is synchronous and fine in Chrome and Safari, but some embedded contexts block it (it returns false). The visual check confirms the OK path.
- **Forward compatibility.** Version 1 has no migration step. The first schema change after this must add one. The CODE-PATTERNS entry says so.
