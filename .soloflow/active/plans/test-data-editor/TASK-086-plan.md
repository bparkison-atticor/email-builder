---
id: TASK-086
idea: IDEA-016
status: approved
created: 2026-11-09T00:00:00Z
files_owned:
  - js/testdata.js
  - scripts/golden/testdata.test.mjs
  - scripts/golden/inputs/testdata-asts.json
  - js/dev/harness.js
  - ARCHITECTURE.md
  - CODE-PATTERNS.md
  - CLAUDE.md
files_readonly:
  - js/preview.js
  - js/editor.js
  - js/helpers.js
  - index.html
  - scripts/golden/helpers.test.mjs
  - scripts/golden/letterhead.test.mjs
acceptance_criteria:
  - criterion: "js/testdata.js exists, imports nothing (no import statements), never references the global Handlebars at evaluation time, and exports TEST_DATA_HELPER_NAMES, TEST_DATA_SEEDED_KEYS, collectTemplateDataPaths, scanTemplateDataPaths, isValidTestDataKey, getTestDataPath, setTestDataPath, removeTestDataPath, listTestDataLeafKeys and otherSavedKeys"
    verification: "node -e \"import('./js/testdata.js').then(m => { for (const k of ['TEST_DATA_HELPER_NAMES','TEST_DATA_SEEDED_KEYS','collectTemplateDataPaths','scanTemplateDataPaths','isValidTestDataKey','getTestDataPath','setTestDataPath','removeTestDataPath','listTestDataLeafKeys','otherSavedKeys']) if (!(k in m)) throw new Error(k); console.log('ok') })\" prints ok; grep -n '^import' js/testdata.js returns nothing"
  - criterion: "scripts/golden/inputs/testdata-asts.json holds the 11 cases listed in the plan, each with name, source, expected and an ast captured from Handlebars 4.7.8 Handlebars.parse() with loc removed, plus a top-level 'captured' string naming the capture method and date"
    verification: "node -e \"const j=require('./scripts/golden/inputs/testdata-asts.json'); if(j.cases.length!==11||!j.captured) throw 1; for(const c of j.cases) if(!c.ast||c.ast.type!=='Program'||JSON.stringify(c.ast).includes('\\\"loc\\\"')) throw c.name; console.log('ok')\" prints ok"
  - criterion: "collectTemplateDataPaths returns each case's expected list (ordered, de-duplicated) for every captured AST; scanTemplateDataPaths returns {ok:true, paths} for a working parse and {ok:false, message} without throwing for a throwing parse"
    verification: "node --test scripts/golden/*.test.mjs passes, including scripts/golden/testdata.test.mjs"
  - criterion: "Dotted-key helpers behave per the contract in the plan (value/missing/object/conflict statuses, immutable set with String coercion, conflict and object refusals, forbidden-segment refusal with no prototype pollution, remove with empty-parent pruning, leaf listing, other-key filtering)"
    verification: "node --test scripts/golden/testdata.test.mjs passes"
  - criterion: "Harness section 'Test data token scanner (IDEA-016)' runs the same 11 source/expected pairs against the live Handlebars.parse, checks every Handlebars.helpers key is in TEST_DATA_HELPER_NAMES, checks every key buildTestDataContext seeds is in TEST_DATA_SEEDED_KEYS, and checks a broken source returns ok:false; harness green"
    verification: "node scripts/golden/golden.mjs harness reports fail 0"
  - criterion: "No production behavior or output change"
    verification: "node scripts/golden/golden.mjs check reports 'Golden check clean.'; git diff --name-only on the task base shows no change under index.html, css/, js/ other than js/testdata.js and js/dev/harness.js"
  - criterion: "Docs list the new module without grep anchors to it (it is not yet production source): ARCHITECTURE.md Top-Level Layout js/ list, Major Components intro list and the IDEA-015 module-map bullet name js/testdata.js; CODE-PATTERNS.md Test colocation says js/testdata.js qualifies and Module layering says it imports nothing local; CLAUDE.md Layout line lists it among the pure modules"
    verification: "grep -n 'testdata.js' ARCHITECTURE.md CODE-PATTERNS.md CLAUDE.md shows the entries; grep -n 'grep `function collectTemplateDataPaths\\|grep `function scanTemplateDataPaths' ARCHITECTURE.md CODE-PATTERNS.md CLAUDE.md returns nothing"
depends_on: []
estimated_complexity: medium
epic: test-data-editor
test_strategy:
  needed: true
  justification: "Pure module with branching AST-walk and path-mutation logic; it is the foundation for TASK-087/088 and is node-importable."
  targets:
    - behavior: "collectTemplateDataPaths over every captured AST equals the case's expected list; null/undefined/unknown node types are ignored without throwing"
      test_file: "scripts/golden/testdata.test.mjs"
      type: unit
    - behavior: "scanTemplateDataPaths: ok path via an injected parse returning a captured AST; ok:false with the thrown message for a throwing parse; never throws"
      test_file: "scripts/golden/testdata.test.mjs"
      type: unit
    - behavior: "getTestDataPath / setTestDataPath / removeTestDataPath / listTestDataLeafKeys / otherSavedKeys / isValidTestDataKey edge cases (array index segments, non-index segment on an array = conflict, inherited keys = missing, input never mutated, ({}).polluted stays undefined)"
      test_file: "scripts/golden/testdata.test.mjs"
      type: unit
    - behavior: "Live-library cross-check rows (same source/expected pairs through window.Handlebars.parse), helper-name and seeded-key drift guards"
      test_file: "js/dev/harness.js"
      type: integration
---

# Test data token scanner and dotted-key helpers (js/testdata.js)

## Objective

Add a pure, node-testable module that (a) walks a Handlebars AST and returns the ordered, de-duplicated list of root data paths an email reads, and (b) reads, writes, removes and lists dotted keys in the nested test-data object without mutating it and without prototype pollution. This is the contract the Fields view (TASK-087) and the Other saved values / Add field controls (TASK-088) build on. No UI or output changes in this task.

## Implementation Steps

1. **Create new file `js/testdata.js`** (no imports; must not touch `Handlebars`, `document` or `localStorage` at evaluation time). Header comment: preview-only test-data helpers; parse is injected so the module runs under `node --test`. Do not write any doc-anchor needle (e.g. the literal text "function readStoredValue") in comments.

2. Constants:
   - `export const TEST_DATA_HELPER_NAMES = new Set(['if','unless','each','with','lookup','log','helperMissing','blockHelperMissing','equals','notEquals','greaterThan','lessThan','and','or','insert','formatDate']);` (Handlebars builtins + the shims js/preview.js registers.)
   - `export const TEST_DATA_SEEDED_KEYS = new Set(['unsubscribe']);` (the root key applyTestData / buildTestDataContext seed.)
   - module-private `FORBIDDEN_SEGMENTS = new Set(['__proto__','prototype','constructor'])` and `CONTEXT_BLOCKS = new Set(['each','with'])`.
   - module-private `hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k)`.

3. `export function collectTemplateDataPaths(ast)` returns `string[]`. Walk recursively with a `scope` integer (0 = root context) and push into an ordered array guarded by a `Set`:
   - `Program`: walk `body` in order.
   - `MustacheStatement` / `SubExpression`: it is a **helper call** when `params.length > 0`, or `hash && hash.pairs.length > 0`, or the path is simple (`!path.data && path.depth === 0 && path.parts.length === 1`) and `TEST_DATA_HELPER_NAMES.has(path.parts[0])`. Helper call: do not record the path; walk each `params[i]` and each `hash.pairs[j].value` in order. Otherwise record the path.
   - `BlockStatement`: same helper-call test. Helper call: walk params then hash values (current scope). Non-helper (param-less, unknown name, e.g. `{{#Client}}` / `{{^Matter}}`): record the path. Then the body scope is `scope + 1` when the block name is in `CONTEXT_BLOCKS` or the block is a non-helper block; else `scope`. Walk `program` (if present) with the body scope and `inverse` (if present) with the **current** scope.
   - `PathExpression` (reached as a param / hash value / mustache path): record it.
   - Ignore `PartialStatement`, `PartialBlockStatement`, `Decorator`, `DecoratorBlock`, `ContentStatement`, `CommentStatement`, all literals, and any null/unknown node.
   - **record(path, scope)**: if `path.data`: accept only `parts[0] === 'root' && parts.length > 1`, using `parts.slice(1)` as a root path; otherwise skip. Else skip unless `scope - path.depth === 0`; skip when `parts.length === 0` (`this`). Skip if any part is in `FORBIDDEN_SEGMENTS`. `key = parts.join('.')`; skip if `TEST_DATA_SEEDED_KEYS.has(key)`; add if not seen.

4. `export function scanTemplateDataPaths(source, parse)` returns `{ ok: true, paths }` or `{ ok: false, message }`: `try { return { ok: true, paths: collectTemplateDataPaths(parse(String(source ?? ''))) }; } catch (e) { return { ok: false, message: String((e && e.message) || e) }; }`. The caller humanizes `message`; this module never displays it.

5. Dotted-key helpers. All take the parsed test-data object and never mutate it; writers clone with `JSON.parse(JSON.stringify(data ?? {}))`.
   - `export function isValidTestDataKey(key)`: true when `key` is a string, `key.split('.')` has every segment non-empty, `seg === seg.trim()`, and no segment is in `FORBIDDEN_SEGMENTS`.
   - `export function getTestDataPath(data, key)` returns `{ status }`, where status is one of:
     - `'missing'` for an invalid key, an absent own property at any step, or a null/undefined leaf.
     - `'value'`, with `value: String(leaf)`, for a primitive leaf.
     - `'object'` for an object or array leaf.
     - `'conflict'`, with `at: <dotted prefix that holds the primitive>`, when an intermediate is a primitive, or when an intermediate is an array and the next segment is not `/^\d+$/`.
     Use own-property checks only, so `Client.toString` is `'missing'`.
   - `export function setTestDataPath(data, key, value)` returns `{ ok: true, data }` or `{ ok: false, reason }`, with `reason` one of `'invalid-key'`, `'conflict'` or `'object'`.
     - Missing or null intermediates become `{}`.
     - A primitive intermediate, or a non-index segment on an array, is `'conflict'`.
     - An existing object or array leaf is `'object'`; it is never overwritten.
     - The leaf is written as `String(value)` (IDEA-016 answer 5: every row edit is written as a string).
   - `export function removeTestDataPath(data, key)`: returns a clone with the leaf deleted (an unchanged clone if absent or the key is invalid), then walks back up deleting each now-empty **plain object** ancestor (never arrays, never the root).
   - `export function listTestDataLeafKeys(data)`: dotted keys in insertion order. Recurse into non-empty plain objects. Primitives, `null`, arrays and empty objects are leaves.
   - `export function otherSavedKeys(data, paths)`: `listTestDataLeafKeys(data)` filtered to leaves where no `p` in `paths` satisfies `p === leaf || leaf.startsWith(p + '.') || p.startsWith(leaf + '.')`.

6. **Capture the AST fixtures (create `scripts/golden/inputs/testdata-asts.json`).** Library output is captured, not hand-written (CODE-PATTERNS "Harness section renderers" gotcha).
   - Write a throwaway Node script in the session scratchpad, not the repo. It downloads `https://cdn.jsdelivr.net/npm/handlebars@4.7.8/dist/handlebars.min.js` into its own new scratch directory and loads it with `createRequire(import.meta.url)(<that path>)`.
   - For each case below, it stores `JSON.parse(JSON.stringify(Handlebars.parse(source), (k, v) => k === 'loc' ? undefined : v))`.
   - Write `{ "captured": "Handlebars 4.7.8 Handlebars.parse(), loc removed, captured <YYYY-MM-DD> via <method>", "cases": [ { name, source, expected, ast } ] }`.
   - Fallback if the download is blocked: run the same expression in the running app's devtools console and paste the result.
   - The `expected` arrays below are this task's contract (authored, not library output).

   | name | source | expected |
   |---|---|---|
   | plain-and-triple-dedupe | `<p>Hi {{Client.FirstName}}</p><a href="{{Request.UniqueUrl}}">x</a>{{{Request.UniqueUrl}}} {{Client.FirstName}}` | `["Client.FirstName","Request.UniqueUrl"]` |
   | helper-args | `{{#if Client.Phone}}{{Client.Phone}}{{/if}}{{#equals Case.CaseType "x"}}y{{else}}z{{/equals}}{{insert Matter.Note "default=n/a"}}{{formatDate Request.Date "MM/DD/YYYY"}}` | `["Client.Phone","Case.CaseType","Matter.Note","Request.Date"]` |
   | subexpr-and-hash | `{{#and Client.Email (equals CaseType.FriendlyName "x")}}a{{/and}}{{formatDate Request.Date format=Matter.DateFormat}}` | `["Client.Email","CaseType.FriendlyName","Request.Date","Matter.DateFormat"]` |
   | each-with-scope | `{{#each Items}}{{name}}{{this}}{{@index}}{{../Client.LastName}}{{else}}{{Fallback.Text}}{{/each}}{{#with Client}}{{FirstName}}{{/with}}` | `["Items","Client.LastName","Fallback.Text","Client"]` |
   | else-if-chain | `{{#if Client.Phone}}a{{else if Client.Email}}b{{else}}c{{/if}}` | `["Client.Phone","Client.Email"]` |
   | this-root-data-unsub-partial-comment | `{{this.Client.FirstName}}{{@root.Request.UniqueUrl}}{{@first}}{{{unsubscribe}}}{{formatDate}}{{> footer}}{{!-- {{Hidden.Key}} --}}` | `["Client.FirstName","Request.UniqueUrl"]` |
   | paramless-block-and-inverse-section | `{{#Client}}{{FirstName}}{{/Client}}{{^Matter}}{{Matter.IPRelationship}}{{/Matter}}` | `["Client","Matter","Matter.IPRelationship"]` |
   | above-root-and-forbidden | `{{../Client.FirstName}}{{constructor.name}}{{Client.__proto__}}` | `[]` |
   | block-params | `{{#each Items as \|item\|}}{{item.name}}{{/each}}` | `["Items"]` |
   | lookup | `{{lookup Client "FirstName"}}` | `["Client"]` |
   | index-literal-segment | `{{Items.[0].name}}` | `["Items.0.name"]` |

   If a captured AST does not produce the expected list, read the AST and fix the walker. Change an `expected` value only when it contradicts the rules in step 3, and record the reason in Lowest Confidence on hand-off.

7. **Create new file `scripts/golden/testdata.test.mjs`** (`node:test` + `node:assert/strict`; import from `../../js/testdata.js`; load the JSON with `readFileSync(new URL('./inputs/testdata-asts.json', import.meta.url))`). Header comment naming how the ASTs were captured. Tests:
   - For each case, `collectTemplateDataPaths(ast)` deep-equals `expected`.
   - For each case, `scanTemplateDataPaths(source, () => ast)` returns `{ ok: true, paths: expected }`.
   - `scanTemplateDataPaths('x', () => { throw new Error('boom'); })` returns `{ ok: false, message: 'boom' }`.
   - `collectTemplateDataPaths(null)` returns `[]`.
   - Path helpers on a SAMPLE-like object `{ Client: { FirstName: 'James' }, Case: 'x', Items: [{ name: 'a' }], N: 5 }`:
     - `getTestDataPath` gives `value` for `Client.FirstName`, `missing` for `Client.Phone`, `object` for `Items`, and `conflict` with `at: 'Case'` for `Case.CaseType`.
     - `Items.0.name` is a value; `Items.foo` is a conflict; `N` returns `value '5'`; `Client.toString` is missing.
   - `setTestDataPath` cases:
     - Creates `Request.UniqueUrl`.
     - Writes `42` as `'42'`.
     - Leaves the input unchanged (deepEqual against a pre-call clone).
     - Returns `conflict` for `Case.CaseType` and `object` for `Items`.
     - Returns `invalid-key` for `''`, `'a..b'`, `' a'`, `'__proto__.x'` and `'a.constructor'`.
     - After the `__proto__.polluted` attempt, `({}).polluted === undefined`.
   - `removeTestDataPath` cases:
     - Removing `Client.FirstName` prunes `Client`.
     - A parent with other keys is kept.
     - An absent key returns a deep-equal clone.
     - Array elements are never pruned.
   - `listTestDataLeafKeys`: insertion order, with arrays, `null` and `{}` reported as leaves.
   - `otherSavedKeys`: exact matches, descendants of a scanned path and ancestors of a scanned path are all excluded.

8. **Harness (js/dev/harness.js).**
   - Add `import { TEST_DATA_HELPER_NAMES, TEST_DATA_SEEDED_KEYS, scanTemplateDataPaths } from '../testdata.js';` and add `buildTestDataContext` to the existing `../preview.js` import.
   - Add a section `harnessSection(body, 'Test data token scanner (IDEA-016)')` immediately before the `'Partner newsletter — ingest and unwrap'` section.
   - Rows via `renderHarnessRows`: a fixture table with the same 11 `source`/`expected` pairs as step 6. `run` calls `scanTemplateDataPaths(source, s => Handlebars.parse(s))` once; pass when `ok` and `JSON.stringify(paths) === JSON.stringify(expected)`.
   - Rows via `renderPredicateFixtures`:
     - (a) every key of `Handlebars.helpers` is in `TEST_DATA_HELPER_NAMES`;
     - (b) every key of `Object.keys(buildTestDataContext({}))` is in `TEST_DATA_SEEDED_KEYS`;
     - (c) `scanTemplateDataPaths('<p>{{#if Client.Phone}}', s => Handlebars.parse(s)).ok === false` (no throw).
   - Rows must not touch live editors or storage.

9. **Docs (no grep anchors for js/testdata.js yet).** It is not statically imported by `index.html`'s closure until TASK-087, so a needle would fail the Section 16 anchor-drift guard.
   - ARCHITECTURE.md:
     - Add `testdata.js` to the Top-Level Layout `js/` list ("pure test-data helpers: the Handlebars token scanner and the dotted-key readers/writers").
     - Add `js/testdata.js` to the "pure code lives in" list in the Major Components intro.
     - Add it to the IDEA-015 Decisions "Module map" bullet.
   - CODE-PATTERNS.md:
     - Test colocation: `js/testdata.js` qualifies (parse is injected).
     - Module layering: `js/testdata.js` imports nothing local.
   - CLAUDE.md Layout `js/` bullet: add `js/testdata.js` to the pure-code list.

10. Verify: `node --test scripts/golden/*.test.mjs`, `node scripts/golden/golden.mjs check` (must be clean; this task changes no output), `node scripts/golden/golden.mjs harness` (fail 0). Atomic commits: `feat(TASK-086)` module, `test(TASK-086)` fixtures + node tests + harness rows, `docs(TASK-086)`.

## Acceptance Criteria

1. Module exists with the listed exports, no imports, no evaluation-time globals (pass: node import check prints ok).
2. Fixture JSON has 11 captured cases with no `loc` and a `captured` note (pass: node check prints ok).
3. Walker and scan wrapper meet every case (pass: `node --test` green).
4. Dotted-key helpers meet the contract, including no prototype pollution (pass: `node --test` green).
5. Harness section green against the live library (pass: harness fail 0).
6. Golden check clean (pass: no snapshot diff).
7. Docs name the module in prose only (pass: greps above).

## Test Strategy

The executor creates `scripts/golden/testdata.test.mjs` and the harness rows in steps 7–8. The test-writer extends `scripts/golden/testdata.test.mjs` with further edge cases (e.g. `{{#unless}}` keeps scope, hash-only helper calls, `null` intermediates overwritten by set, deeply nested prune). Any new AST used as input must be captured with the same method as step 6 and appended to the JSON file, with the source/expected pair also added to the harness table.

## Hardest Decision

How to make an AST walker testable offline when Node has no Handlebars and `js/preview.js` can't be imported. Injecting `parse` and testing against captured ASTs keeps `node --test` offline. It follows the "captured, not written" rule, and the harness re-runs the same pairs against the live 4.7.8 parser, so fixture drift shows up as a harness FAIL. A second choice: treat `@root.X` and `../X` that point back to the root as root paths, even though the design note said "@data excluded". They read root test data, and leaving them out would hide fields the email really uses. Other `@` variables (`@index`, `@first`, `@key`) are still excluded.

## Rejected Alternatives

- **Regex scanner.** Rejected by the idea itself: it can't tell helper names, block scope or subexpressions apart.
- **Putting the helpers in `js/helpers.js`.** That module is already broad. A focused module keeps the test-data contract in one place and is just as node-importable. If the team prefers fewer modules, moving the exports into `helpers.js` is mechanical.
- **Vendoring Handlebars for tests.** That adds a dependency the repo explicitly avoids (CDN-only, no npm).

## Lowest Confidence Area

The `expected` lists for edge shapes: the param-less block (`{{#Client}}`), the inverse section (`{{^Matter}}`, whose AST puts the body in `inverse` with `program` undefined), and `{{../X}}` at root. They encode this plan's reading of Handlebars 4.7 semantics. The captured ASTs will show whether the node shapes match; the semantics are a judgment call.
