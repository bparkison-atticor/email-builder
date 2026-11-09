---
sprint: SPRINT-020
pending_count: 3
last_updated: 2026-11-09T16:40:00Z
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
