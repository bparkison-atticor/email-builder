---
id: TASK-097
idea: IDEA-020
status: approved
created: 2026-11-13T00:00:00Z
files_owned:
  - js/url-variables.js
  - js/helpers.js
  - js/editor.js
  - scripts/golden/url-variables.test.mjs
  - ARCHITECTURE.md
  - CODE-PATTERNS.md
  - CHANGELOG.md
files_readonly:
  - js/layouts/newsletter.js            # parseNewsletterDraft / humanizeDraftError result-shape pattern to mirror
  - js/template-groups.js               # tenantOfTemplate / listTenants: brand tag ids are tenant ids
  - js/templates.js                     # tenants table keys
  - scripts/golden/newsletter-draft.test.mjs
  - scripts/golden/helpers.test.mjs
  - .soloflow/active/plans/safe-template-output/TASK-096-plan.md   # normalizeLinkTarget contract reused here
  - CLAUDE.md
acceptance_criteria:
  - criterion: "New module js/url-variables.js imports only ./helpers.js and exports the library API"
    verification: "`grep -c \"^import\" js/url-variables.js` prints 1 and that line ends with `from './helpers.js';`; `node --input-type=module -e \"const m=await import('./js/url-variables.js'); for (const k of ['URL_VARIABLE_DEFAULTS','URL_VARIABLE_STORAGE_KEY','URL_VARIABLE_FILE_MAX_BYTES','emptyOverrides','sanitizeOverrides','parseOverrides','serializeOverrides','mergeLibrary','filterLibraryForBrand','validateVariableName','upsertEntry','removeEntry','overridesFromList','serializeLibraryFile','parseLibraryFile','humanizeLibraryFileError','createUrlVariableStore']) if(!(k in m)) process.exit(1)\"` exits 0"
  - criterion: "The shipped library is exactly one untagged entry, eligibilityLink"
    verification: "url-variables.test.mjs asserts deepEqual(URL_VARIABLE_DEFAULTS, [{ name: 'eligibilityLink', label: 'Eligibility link', brands: [] }]) and that the array and its entries are frozen; `node --test scripts/golden/url-variables.test.mjs` exits 0"
  - criterion: "The storage key reuses the module namespace with a reserved id that createModuleToggle refuses"
    verification: "`grep -n \"export const RESERVED_MODULE_IDS\" js/helpers.js` prints 1 line; url-variables.test.mjs asserts URL_VARIABLE_STORAGE_KEY === 'emailBuilder.module.urlVariableLibrary' and assert.throws(() => createModuleToggle('urlVariableLibrary', 'x', true, () => {}), /reserved/); node --test passes"
  - criterion: "Missing, corrupt, non-object, legacy 'true'/'false' and newer-version stored values fall back to the shipped list, with status 'absent' or 'corrupt'"
    verification: "url-variables.test.mjs: parseOverrides(null).status === 'absent'; parseOverrides('{oops'), parseOverrides('true'), parseOverrides('[]') and parseOverrides('{\"version\":2,\"entries\":[],\"hidden\":[]}') each return status 'corrupt' with overrides deepEqual emptyOverrides(); mergeLibrary(URL_VARIABLE_DEFAULTS, those overrides) deepEqual the defaults with origin 'shipped'; node --test passes"
  - criterion: "Overrides record additions, edits and hides; reset (empty overrides) restores hidden shipped entries"
    verification: "url-variables.test.mjs covers: upsertEntry adds a custom entry (origin 'custom'); upsertEntry on eligibilityLink with a new label yields origin 'edited'; an upsert equal to the default leaves overrides.entries empty; removeEntry on a shipped entry adds it to hidden and drops any edit; removeEntry on a custom entry deletes it; mergeLibrary with emptyOverrides() shows eligibilityLink again; node --test passes"
  - criterion: "Brand filter returns untagged entries plus entries tagged with the active brand"
    verification: "url-variables.test.mjs: with entries untagged A, [KP] B, [LR] C, filterLibraryForBrand(entries,'KP') names === ['A','B'] (in input order), 'LR' -> ['A','C'], null -> ['A']; node --test passes"
  - criterion: "validateVariableName accepts Handlebars-safe names (bare or {{name}}) and refuses empty, triple braces, addresses, invalid paths and duplicates with plain-English messages"
    verification: "url-variables.test.mjs expected table: 'eligibilityLink', 'Client.Link', '{{eligibilityLink}}', ' {{ Client.Link }} ' -> ok with bare name; '' -> 'empty'; '{{{unsubscribe}}}' -> 'triple-braces'; 'https://x.com', 'mailto:a@b.com' -> 'not-variable'; 'www.example.com', 'example.com', 'a b', '{{x' -> 'invalid'; 'eligibilityLink' with existing ['eligibilityLink'] -> 'duplicate'; 'EligibilityLink' with existing ['eligibilityLink'] -> ok (case-sensitive); no message contains 'normalizeLinkTarget', 'undefined' or '[object'; node --test passes"
  - criterion: "Export file format round-trips and every import error code has a humanized 'URL variables file:' sentence with no raw parser text"
    verification: "url-variables.test.mjs: parseLibraryFile(serializeLibraryFile(entries)) returns { ok: true, entries } deepEqual input (name/label/brands); codes not-json, not-object, format-wrong, version-missing, version-newer, entries-invalid, entry-invalid, name-invalid, name-duplicate are each produced by a crafted input; humanizeLibraryFileError(code, detail) for those plus 'too-large', 'file-read-failed' and an unknown code starts with 'URL variables file: ' and contains none of 'JSON', 'Unexpected', 'token', 'undefined'; overridesFromList(list, defaults) merged back equals list; node --test passes"
  - criterion: "createUrlVariableStore reads once, writes through the injected writer, keeps edits in memory when the write fails, and notifies subscribers"
    verification: "url-variables.test.mjs with fake read/write: initial entries() reflect the read value; set() calls write once with key 'emailBuilder.module.urlVariableLibrary' and serializeOverrides output, status 'ok'; a write returning false gives status 'unsaved' while entries() still show the change; subscribe callback fires on set/reset/reload and not after unsubscribe; reload() re-reads; node --test passes"
  - criterion: "js/editor.js creates exactly one store from the safe storage helpers and does nothing else with it yet"
    verification: "`grep -c \"urlVariableStore\" js/editor.js` prints 1 and that line is `export const urlVariableStore = createUrlVariableStore({ read: readStoredValue, write: writeStoredValue });`"
  - criterion: "Docs ship with the change"
    verification: "`grep -n \"function createUrlVariableStore\" ARCHITECTURE.md CODE-PATTERNS.md` matches in both; `grep -n \"emailBuilder.module.urlVariableLibrary\" ARCHITECTURE.md CODE-PATTERNS.md` matches in both; `grep -n \"RESERVED_MODULE_IDS\" ARCHITECTURE.md CODE-PATTERNS.md` matches in both; top CHANGELOG.md heading is dated and names the URL variable library data layer"
  - criterion: "All suites green; no golden snapshot changes"
    verification: "`node --test scripts/golden/*.test.mjs` exits 0; `node scripts/golden/golden.mjs check` exits 0 with no snapshot change; `node scripts/golden/golden.mjs harness` reports fail 0, which includes the Section 16 anchor guard resolving the new anchors (if Edge cannot start, record the exact error and route to human testing)"
depends_on: [TASK-096]
estimated_complexity: medium
epic: url-variable-library
test_strategy:
  needed: true
  justification: "New pure data layer (merge, tombstones, brand filter, name validation, file format, store) that every later IDEA-020 task relies on; plus a new refusal in the shared createModuleToggle helper."
  targets:
    - behavior: "Seed, key and reserved id; parse fallbacks; merge/upsert/remove/reset; brand filter; name validation table; file round trip and every error code; store read/write/unsaved/subscribe/reload"
      test_file: "scripts/golden/url-variables.test.mjs"
      type: unit
---

# URL variable library data layer (shipped defaults + local overrides)

## Objective

Add the single source of truth for the URL variable library: a pure module `js/url-variables.js` that holds the shipped list (only `eligibilityLink`), merges it with local overrides (additions, edits, hidden shipped entries), filters by brand (tenant id), validates variable names, defines the export/import file format, and provides a small store over injected read/write functions. Persist under `emailBuilder.module.urlVariableLibrary` (the namespace the user chose), and reserve that id in `js/helpers.js` so `createModuleToggle` can never collide with it. `js/editor.js` only creates the store. Nothing in the UI reads it yet.

**Key decision and tradeoff (record it in ARCHITECTURE.md Decisions):** the library reuses `emailBuilder.module.*` as the user chose. `createModuleToggle` owns that namespace and stores `'true'`/`'false'` strings, so:
- a toggle created with the same id would read the JSON as "on" and overwrite the library;
- code that enumerates module keys would see a non-boolean value.

Mitigation:
- `RESERVED_MODULE_IDS` makes `createModuleToggle` throw on that id. App init fails loudly in dev and golden runs, never silently in a marketer's browser.
- The parser treats a `'true'`/`'false'` value as corrupt and falls back to defaults.
- No code enumerates the namespace today.
- Rejected alternative: `emailBuilder.settings.<section>`.

**Precondition:** TASK-096 must have landed. Run `grep -n "export function normalizeLinkTarget" js/helpers.js`. If it prints nothing, stop and report BLOCKED. Name validation reuses TASK-096's result shape `{ ok, href, kind, name }`. If the shipped shape differs, adapt `validateVariableName` to it and say so in the done report.

**Working tree:** `EmailBuilder-Mac/` has unrelated uncommitted edits. Never touch or stage them.

## Implementation Steps

1. **`js/helpers.js` (reserved id).**
   - Directly above `createModuleToggle`, add:
     - `export const URL_VARIABLE_LIBRARY_MODULE_ID = 'urlVariableLibrary';`
     - `export const RESERVED_MODULE_IDS = Object.freeze([URL_VARIABLE_LIBRARY_MODULE_ID]);`
   - Make the first statement of `createModuleToggle` `if (RESERVED_MODULE_IDS.includes(id)) throw new Error('createModuleToggle: "' + id + '" is reserved; its emailBuilder.module key holds non-toggle data.');`. It must come before any `document` access, so the Node test can assert the throw.
   - Extend the comment block above the factory: reserved ids are not toggles, and the URL variable library stores JSON under `emailBuilder.module.urlVariableLibrary`.
   - Refer to helpers by bare name. Never write a `function X` needle in a comment.
2. **Create new file `js/url-variables.js`.**
   - Header comment: purpose, layering (imports only `./helpers.js`), no DOM, no browser globals at evaluation.
   - Import `{ normalizeLinkTarget, URL_VARIABLE_LIBRARY_MODULE_ID }` from `./helpers.js`.
   - Exports:
     - `URL_VARIABLE_DEFAULTS`: a frozen array holding one frozen entry, `{ name: 'eligibilityLink', label: 'Eligibility link', brands: [] }` (brands array frozen too).
     - `URL_VARIABLE_STORAGE_KEY = 'emailBuilder.module.' + URL_VARIABLE_LIBRARY_MODULE_ID`.
     - `URL_VARIABLE_FILE_FORMAT = 'emailBuilder.urlVariables'`, `URL_VARIABLE_FILE_VERSION = 1`, `URL_VARIABLE_FILE_MAX_BYTES = 256 * 1024`.
     - `emptyOverrides()` returns `{ version: 1, entries: [], hidden: [] }`.
     - `sanitizeOverrides(obj)` returns a new overrides object or `null` when the shape is wrong:
       - `version` must be exactly 1;
       - `entries` must be an array, keeping only items whose `validateVariableName(item.name).ok` is true (first wins on duplicates);
       - `label` is a trimmed string, falling back to the name when empty, capped at 80 characters;
       - `brands` keeps strings matching `/^[A-Za-z0-9_-]{1,20}$/`, deduped and sorted;
       - `hidden` keeps strings, deduped.
     - `parseOverrides(raw)` returns `{ overrides, status }`:
       - `raw === null` gives `emptyOverrides()` with status `'absent'`;
       - a `JSON.parse` throw or a `null` from `sanitizeOverrides` gives `emptyOverrides()` with status `'corrupt'`;
       - otherwise status `'ok'`.
     - `serializeOverrides(o)` returns `JSON.stringify(sanitizeOverrides(o) || emptyOverrides())`.
     - `mergeLibrary(defaults, overrides)` returns new objects `{ name, label, brands, origin }`:
       - a default is skipped if its name is in `hidden`;
       - a default with an override entry of the same name becomes `origin: 'edited'` with the override's label and brands, otherwise `'shipped'`;
       - override entries not named in the defaults are `'custom'`;
       - sort by `label.localeCompare(other.label, 'en', { sensitivity: 'base' })`, then by name.
     - `filterLibraryForBrand(entries, brandId)` keeps entries with an empty `brands` or one that includes `brandId`, in input order. A falsy `brandId` keeps untagged entries only.
     - `validateVariableName(raw, existingNames = [])` returns `{ ok: true, name }` or `{ ok: false, code, message }`:
       - trimmed empty: `'empty'`, "Type a variable name, for example eligibilityLink.";
       - otherwise compute `r = normalizeLinkTarget(v)`;
       - `!r.ok`: `'invalid'`, "Use a variable name made of letters, numbers, _ and dots, for example eligibilityLink or Client.Link.";
       - `r.kind !== 'variable'`: `'not-variable'`, "Type a variable name, not a web address or phone link.";
       - `r.href` starts with `'{{{'`: `'triple-braces'`, "Type the name without braces, for example eligibilityLink.";
       - `existingNames.includes(r.name)` (case-sensitive): `'duplicate'`, `` `${r.name} is already in the library.` ``;
       - otherwise `{ ok: true, name: r.name }`.
     - `upsertEntry(overrides, defaults, entry)` returns new overrides:
       - un-hide the name;
       - if it is a default and its sanitized label and brands equal the default's, drop any override entry;
       - otherwise replace or append the override entry.
     - `removeEntry(overrides, defaults, name)`: for a default, drop any override entry and add the name to `hidden`; for a custom entry, delete it.
     - `overridesFromList(list, defaults)` returns overrides whose merge equals `list`:
       - a default missing from `list` is hidden;
       - a default present but changed becomes an override entry;
       - non-default names become entries.
     - `serializeLibraryFile(entries)` returns `JSON.stringify({ format, version, entries: entries.map(({ name, label, brands }) => ({ name, label, brands })) }, null, 2) + '\n'`.
     - `parseLibraryFile(text)` returns `{ ok: true, entries }` or `{ ok: false, code, detail }`, with codes:
       - `not-json`, `not-object`;
       - `format-wrong` (format is not `URL_VARIABLE_FILE_FORMAT`);
       - `version-missing` (not an integer), `version-newer` (greater than 1);
       - `entries-invalid` (not an array);
       - `entry-invalid` (item not an object, or a non-string label, or a non-array brands; `detail.index` is 1-based);
       - `name-invalid` (`detail { index, name }`);
       - `name-duplicate` (`detail { name }`).
       Never keep the `JSON.parse` message.
     - `humanizeLibraryFileError(code, detail = {})` returns sentences that all start `URL variables file: ` and end with an action (wording in the Test Strategy section). It also covers `too-large` and `file-read-failed`, plus a generic fallback for unknown codes. Truncate an echoed name to 60 characters.
     - `createUrlVariableStore({ read, write, defaults = URL_VARIABLE_DEFAULTS })` returns `{ entries(), overrides(), status(), set(next), reset(), reload(), subscribe(fn) }`:
       - read once at creation via `parseOverrides(read(URL_VARIABLE_STORAGE_KEY))`;
       - `set` sanitizes, keeps the result in memory, and calls `write(URL_VARIABLE_STORAGE_KEY, serializeOverrides(...))`. Status is `'ok'` when the write returns true, else `'unsaved'`. It notifies subscribers and returns the boolean;
       - `reset()` is `set(emptyOverrides())`;
       - `reload()` re-reads, re-parses and notifies;
       - `subscribe` returns an unsubscribe function;
       - `entries()` and `overrides()` return fresh copies.
3. **Wire the store in `js/editor.js` (no behaviour change).**
   - Add `createUrlVariableStore` to the imports from `./url-variables.js`.
   - Directly above `export const ctaTypeButtons` (grep it), add a `// --- URL variable library (IDEA-020) ---` comment and `export const urlVariableStore = createUrlVariableStore({ read: readStoredValue, write: writeStoredValue });`. This puts the module in the production static-import closure, so doc anchors resolve.
4. **Create new file `scripts/golden/url-variables.test.mjs`** covering every AC above (node:test + assert/strict, same style as `scripts/golden/newsletter-draft.test.mjs`). Import `createModuleToggle` from `../../js/helpers.js` for the reserved-id throw.
5. **Docs.**
   - **ARCHITECTURE.md:**
     - Top-Level Layout `js/` list, the Major Components intro module list and the "ES module split" Module map: add `url-variables.js` (pure URL variable library; imports only `./helpers.js`; grep `function createUrlVariableStore`).
     - Add `RESERVED_MODULE_IDS` to the `js/helpers.js` list.
     - UI controls bullet: `createModuleToggle` throws on an id in `RESERVED_MODULE_IDS`.
     - Data Model `localStorage` bullet: add `emailBuilder.module.urlVariableLibrary`. It holds JSON overrides `{ version, entries, hidden }`, not a toggle; it is read once at load by the store; no UI writes it yet.
     - Add a dated Decisions entry "URL variable library key reuses the module namespace (IDEA-020)" with the tradeoff above.
   - **CODE-PATTERNS.md:**
     - Test colocation: `js/url-variables.js` is Node-importable.
     - Module layering: `js/url-variables.js` imports only `./helpers.js`.
     - New `### URL variable library` entry: location grep `function createUrlVariableStore`, override shape, origin values, the reset-restores-hidden rule, file codes, and the gotcha that the key lives in the module namespace and is reserved.
     - `createModuleToggle` entry: add a reserved-id gotcha.
   - **CHANGELOG.md:** dated `## 2026-MM-DD — Added: URL variable library data layer` entry at the top.
6. **Run** `node --test scripts/golden/*.test.mjs`, `node scripts/golden/golden.mjs check` and `node scripts/golden/golden.mjs harness`. Fix any failure before reporting COMPLETED.

## Acceptance Criteria

- `js/url-variables.js` exists, imports only `./helpers.js`, and exports the API.
- The seed is exactly `eligibilityLink`, untagged.
- The key is `emailBuilder.module.urlVariableLibrary`, and `createModuleToggle` refuses the reserved id.
- Bad or missing stored data falls back to the shipped list.
- Additions, edits and hides merge correctly, and empty overrides (reset) restore hidden entries.
- The brand filter, the name validation table and the file round trip and error codes pass the Node tests.
- The store degrades to in-memory on a failed write.
- `js/editor.js` creates exactly one store.
- Docs are updated, and all suites are green with no snapshot change.

## Test Strategy

`scripts/golden/url-variables.test.mjs` (unit, offline) covers every criterion above. Pin the humanized file messages in the test. Suggested wording:
- not-json / not-object / format-wrong: "URL variables file: this is not a URL variables file. Choose a file saved with Export."
- version-missing: "URL variables file: the file has no version number. Choose a file saved with Export."
- version-newer: "URL variables file: this file was saved by a newer version of the builder. Update this copy, then import it again."
- entries-invalid / entry-invalid: "URL variables file: entry {n} is damaged. Fix or remove it, then import again."
- name-invalid: "URL variables file: \"{name}\" is not a valid variable name. Fix it in the file, then import again."
- name-duplicate: "URL variables file: \"{name}\" appears more than once. Keep one, then import again."
- too-large: "URL variables file: the file is larger than 256 KB. Choose a file saved with Export."
- file-read-failed: "URL variables file: the file could not be read. Try again or choose another file."
- unknown: "URL variables file: the file could not be imported. Choose a file saved with Export."

There are no harness changes. The existing harness run proves the new doc anchors resolve.

## Hardest Decision

Where the reserved id lives. It must be in `js/helpers.js`, because `createModuleToggle` lives there and helpers.js imports nothing local. Yet the library module is what uses the key. Exporting the id from helpers.js and building the key in `js/url-variables.js` keeps the import direction downward. It also gives one literal that both the guard and the store read.

## Rejected Alternatives

- **`emailBuilder.settings.urlVariables`.** Rejected by the user's choice; it would avoid the reserved-id guard entirely.
- **Storing only the effective list, with no tombstones.** Rejected: a shipped entry added in a later release would never appear for anyone who had saved once, and "reset restores hidden defaults" would be impossible.
- **Name edits.** Names are immutable; remove and re-add to rename. This keeps identity stable for edits, tombstones and orphan detection. Revisit if users rename often.

## Lowest Confidence Area

- TASK-096's `normalizeLinkTarget` may not ship with exactly `{ ok, href, kind, name }`. The plan tells you to adapt and report.
- Throwing from `createModuleToggle` aborts app init. That is intended for a developer error, but a reviewer may prefer `console.error` plus a non-persisting toggle.
