---
sprint: SPRINT-020
pending_count: 12
last_updated: 2026-11-09T22:30:00Z
---

# Findings Queue

## FIND-SPRINT-020-1
- **source:** TASK-086 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/testdata.js:123
- **description:** `setTestDataPath` assumes the parsed test data is a plain object. With a primitive root it throws (`setTestDataPath('x', 'a', 'v')` raises `TypeError: Cannot create property 'a' on string 'x'`), and `getTestDataPath('x', 'a')` returns `{ status: 'conflict', at: '' }` (an empty prefix). An array root makes `set` return `conflict`. If the user's saved test-data JSON is valid but not an object (e.g. `"x"`, `5`, `[]`), TASK-087/088 callers will hit these paths.
- **suggested_action:** Either have TASK-087/088 normalise a non-plain-object parse result to `{}` (or show a "test data must be an object" notice) before calling the helpers, or make the helpers treat a non-plain-object root as `{}` / `missing`.
- **resolved_by:**

## FIND-SPRINT-020-2
- **source:** TASK-086 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/testdata.js:165
- **description:** The dotted-key encoding does not round-trip for every key. The scanner joins bracket segments with '.', so `{{[a.b].c}}` is reported as `a.b.c` (Handlebars reads `data['a.b'].c`, but `setTestDataPath` writes `data.a.b.c`), and `{{[ x].y}}` is reported as ` x.y`, which `isValidTestDataKey` rejects. `listTestDataLeafKeys` also lists keys that the writers refuse: for saved data `{"a.b":"1","":"2"," s":"3"}` or a JSON-parsed own `__proto__` key, it returns `a.b`, ``, ` s` and `__proto__.polluted`, and `removeTestDataPath` is a no-op for each one. In TASK-088 these would show up as "Other saved values" rows that cannot be deleted. No prototype pollution results from this.
- **suggested_action:** Have TASK-087/088 skip or flag paths and leaves for which `isValidTestDataKey` is false, or have the scanner skip any path with a part containing '.' or surrounding whitespace, and have `listTestDataLeafKeys` skip keys that `isValidTestDataKey` would reject.
- **resolved_by:**

## FIND-SPRINT-020-3
- **source:** TASK-086 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** scripts/golden/testdata.test.mjs:85
- **description:** The fix commit 130ef6b added its two new `removeTestDataPath` assertions (`Items.0.name` and `A.0.B.c` under an array) on one physical line, with no indentation and two spaces between the statements. Both assertions run and pass, but the line is hard to read and breaks the file's one-assertion-per-line, two-space-indented style.
- **suggested_action:** Split line 85 into two indented `assert.deepEqual(...)` lines.
- **resolved_by:**

## FIND-SPRINT-020-4
- **source:** TASK-087 (verifier)
- **type:** bug
- **severity:** low
- **status:** open
- **location:** js/editor.js:765
- **description:** A row edit does not re-render the other rows. `commitTestData()` updates the state, textarea and storage, but it never calls `renderTestDataRows()`. The `render()` it schedules calls `refreshTestDataFields()`, which rebuilds rows only when the path list changes. So when the path list holds a prefix and its child (for example `{{#if Client}}…{{Client.FirstName}}` in marketer copy), editing one row leaves the other row in its old shape. Typing in `Client.FirstName` turns `Client` into an object, but the `Client` row stays a text input. A keystroke there is then refused (`reason: 'object'`), and the rebuild discards it. Clearing `Client.FirstName` prunes `Client`, but the `Client` row keeps its "Holds a group or list" note until a Raw JSON edit or a view toggle. None of the 91 default golden cases has a prefix/child pair, so this happens only with marketer-written tokens.
- **suggested_action:** In `onTestDataRowInput`, after a successful commit, re-render the rows when any other path's `getTestDataPath` status changed. Focus and caret are already restored by key. Alternatively, call `renderTestDataRows()` after `commitTestData` whenever the edited key is a prefix of another path, or another path is a prefix of it.
- **resolved_by:**

## FIND-SPRINT-020-5
- **source:** TASK-087 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/helpers.js:416
- **description:** `humanizeTemplateError` falls back to `field + ': ' + first line of message` for shapes it does not recognize. `Handlebars.parse` (4.7.8) throws several such shapes. `{{foo.this.bar}}` throws `Invalid path: foo.this - 1:5`, which the fallback passes through. So `#testDataFieldsHint` shows `Field list not updated — Template: Invalid path: foo.this - 1:5`, which is raw parser text with a line:column. The same text already reaches `#warn` through the compile path, so the gap predates TASK-087. The new hint is a second place it shows. The AC6 harness row tests only the `Parse error` shape. (Mismatched close tags such as `if doesn't match each - 1:6` are handled.)
- **suggested_action:** Add an `Invalid path` branch to `humanizeTemplateError` (for example "`this` can only start a path — remove it from {{…}}"). Strip trailing ` - \d+:\d+` locations in the fallback, and add a harness or unit row for the shape.
- **resolved_by:**

## FIND-SPRINT-020-6
- **source:** TASK-087 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/editor.js:795
- **description:** The delegated click handler for `.td-raw-link` calls `setTestDataView('raw')`, which hides `#testDataFields`, including the button that was just clicked. Focus then falls back to `document.body`, so a keyboard user who presses "Edit in Raw JSON" loses their place and has to tab back into the card to reach the textarea they were sent to.
- **suggested_action:** In the click handler, after `setTestDataView('raw')`, call `els.testData.focus()`. Optionally add a harness row that checks `document.activeElement === els.testData` after clicking a `.td-raw-link`.
- **resolved_by:**

## FIND-SPRINT-020-7
- **source:** TASK-087 (code-reviewer)
- **type:** bug
- **severity:** low
- **status:** open
- **location:** js/editor.js:792
- **description:** Clearing a row whose key ends in an array index (for example `Items.0` from `{{Items.[0]}}` in marketer copy) does nothing to the data. `removeTestDataPath` deliberately never removes array elements, so `state.testData` keeps the value and the preview still shows it. The delegated `input` listener still adds `td-missing` to the row, and `onTestDataRowInput` returns `true`. The row then looks "not set" while the data holds a value, until the next rebuild shows the value again. `commitTestData` also re-serializes the unchanged JSON to storage.
- **suggested_action:** In `onTestDataRowInput`, when `value === ''` and the returned data still has the key (`getTestDataPath(next, key).status === 'value'`), call `renderTestDataRows()` and return `false` instead of committing. Or render rows whose last segment indexes an array as a note row with "Edit in Raw JSON".
- **resolved_by:**

## FIND-SPRINT-020-8
- **source:** TASK-087 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** css/styles.css:279
- **description:** Three small duplication and dead-code items from TASK-087. (1) `.td-raw-link[hidden] { display: none; }` is dead: `.td-raw-link` sets no `display`, so the UA `[hidden]` rule already applies, and no code ever hides a `.td-raw-link`. The classes that do set `display` (`.td-rows` flex, `.td-row` grid) are never hidden either. (2) `js/dev/harness.js:4202` hard-codes `const TD_STORE_KEY = 'emailBuilder.testData'`, although `TEST_DATA_STORAGE_KEY` is exported from `js/preview.js` and the harness already imports from that module. (3) The success hint `'JSON parsed · preview substitution active.'` is now written in two places, `commitTestData` (js/editor.js:770, `\u00b7` escape) and `parseTestData` (js/editor.js:830, literal `·`). If one is edited, the two will drift.
- **suggested_action:** Delete the `.td-raw-link[hidden]` rule. Import `TEST_DATA_STORAGE_KEY` in the harness and drop `TD_STORE_KEY`. Hoist the success hint into one module-level const in js/editor.js that both call sites use.
- **resolved_by:**

## FIND-SPRINT-020-9
- **source:** TASK-088 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/editor.js:828
- **description:** The Add field invalid-key hint says "letters, numbers and dots, no empty parts", but `isValidTestDataKey` (js/testdata.js, TASK-086 contract) only rejects empty segments, segments with leading or trailing whitespace, and `__proto__`/`prototype`/`constructor`. So `Bad Key`, `a-b`, `Client.First Name` and `$x` are all accepted and saved. A key with an internal space can never be read by a `{{token}}` path, so it would sit in Other saved values for good. The refused cases do get an accurate message. The problem is that the hint describes a stricter rule than the one enforced. The `__proto__.x` refusal also shows this same "letters, numbers and dots" line, which does not tell the marketer what was wrong.
- **suggested_action:** Decide on the intended Add-field key rule. Either tighten Add-field validation in js/editor.js to an identifier-per-segment check (e.g. `/^[A-Za-z0-9_$-]+$/` per segment) on top of `isValidTestDataKey`, or reword the hint to match the actual rule ("no empty parts or spaces at the ends").
- **resolved_by:**

## FIND-SPRINT-020-10
- **source:** TASK-088 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** js/dev/harness.js:4499
- **description:** The harness row 'Remove is disabled and Add refuses while the JSON is invalid…' calls `addTestDataField('Zz.New', 'v')` while the JSON is invalid. That refusal writes "Fix the JSON in Raw JSON to add fields." into `#testDataAddHint` and unhides it. `withTestDataRestore` restores the textarea, storage and render, but nothing clears the add hint (`renderTestDataRows` does not touch it). After a Ctrl+Shift+T run the live page keeps showing that stale refusal under the Add field, with valid JSON, until the user types in an add input. The other refusal rows clear the hint in their own `finally` blocks; this one has none.
- **suggested_action:** Wrap the row body in `try { … } finally { els.testDataAddHint.hidden = true; els.testDataAddHint.textContent = ''; }`, the same way the refusal and `__proto__` rows do.
- **resolved_by:**

## FIND-SPRINT-020-11
- **source:** TASK-088 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/editor.js:717
- **description:** There are two accessibility problems with the Remove (×) button that `buildTestDataRow` adds to Other saved values rows. (1) The button sits inside the row's `<label>`. The HTML content model for `label` forbids labelable descendants other than its own control, and the button becomes part of the input's accessible name, so a screen reader announces the field as "Client.Phone Remove Client.Phone". (2) The delegated `[data-td-remove]` click (js/editor.js:824) calls `renderTestDataRows()`, which destroys the focused button. Focus falls back to `document.body`, so a keyboard user who removes several values has to tab back into the card after each one. This is the same class of problem as FIND-SPRINT-020-6, at a different control.
- **suggested_action:** For removable rows, build the row as a `<div class="td-row td-removable">` and give the input `aria-label = key` (or `aria-labelledby` pointing at the key span), so the button is not inside a label. After a Remove, move focus to the next row's `.td-remove`, or else the previous one, or else `#testDataOther > summary`, or else `#testDataAddKey` if the group is now hidden.
- **resolved_by:**

## FIND-SPRINT-020-12
- **source:** TASK-088 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** js/editor.js:850
- **description:** There are three small leftovers in TASK-088. (1) `if (!r.ok) return refuse(testDataAddRefusal(key, r.reason, key.split('.')[0]))` cannot be reached. `getTestDataPath` has already returned `missing`, and `setTestDataPath` never fails after that: a 316-case fuzz of null, primitive, array and object shapes against plain and indexed keys gave 0 failures. The `at` it passes (the first segment) would also name the wrong prefix for a deeper conflict. (2) Plan step 2 asks for a `[hidden]` rule on every class that sets `display`. `.td-add` (css/styles.css:286, `display: flex`) has none, while `.td-other[hidden]` was added even though `.td-other` sets no `display`. Today `#testDataAdd` is never hidden, so neither choice has any visible effect. (3) The CHANGELOG entry says every Other saved value shows "as an editable field with a Remove button". A saved leaf that is an array or an empty object (e.g. `Items: [...]`) renders as a "Holds a group or list." note row with no Remove button.
- **suggested_action:** Replace the `!r.ok` branch with a generic refusal that does not guess `at` (or drop the pre-check and map only `r.reason`, passing the prefix from `getTestDataPath`). Either add `.td-add[hidden] { display: none; }` or drop `.td-other[hidden]`, so the stylesheet follows one rule. Qualify the CHANGELOG sentence ("each value as an editable field…; groups and lists link to Raw JSON").
- **resolved_by:**
