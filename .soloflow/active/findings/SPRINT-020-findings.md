---
sprint: SPRINT-020
pending_count: 8
last_updated: 2026-11-09T19:00:00Z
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
