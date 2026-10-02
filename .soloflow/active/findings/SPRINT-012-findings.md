---
sprint: SPRINT-012
pending_count: 5
last_updated: 2026-10-02
---

# Findings Queue
SPRINT-012 started with missing infra: playwright; tests deferred.

## FIND-SPRINT-012-1
- **source:** TASK-045 (verifier)
- **type:** claude-md
- **severity:** low
- **status:** open
- **location:** .soloflow/active/plans/referral-templates/TASK-045-plan.md:19
- **description:** Two parts of the TASK-045 plan contradict each other. One AC requires `grep -n 'referralSeg' index.html` to return 0 matches. Step 10c prescribes a harness row containing the literal `document.getElementById('referralSeg') === null`. The executor met both by writing `'referral' + 'Seg'` in the harness (index.html, Section 19 DOM row). That is a legitimate negative assertion, but anyone reading the code later will not know why the string is split. The planner wrote a whole-file "removed identifier" grep without excluding the harness that has to assert the identifier is gone.
- **suggested_action:** Add a planner rule (CODE-PATTERNS.md or planner guidance) for this case. When a removed id must also be asserted absent in the harness, scope the grep to live uses (e.g. `id="referralSeg"`, `els.referralSeg`) instead of the bare identifier. Separately, add a one-line comment next to the `'referral' + 'Seg'` concatenation explaining it.
- **resolved_by:**

## FIND-SPRINT-012-2
- **source:** TASK-045 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** ARCHITECTURE.md:46
- **description:** In the Data Model section, the Quill bullet still reads "`bodyAboveQuill` / `bodyBelowQuill` (body above / below CTA)". It does not mention the referral-layout meaning (above callout/steps, above sign-off) or that the second editor is hidden when neither section renders. The *Major Components* Quill bullet was updated in TASK-045; this bullet was not. The plan did not require the change, so this does not block the task.
- **suggested_action:** Next time ARCHITECTURE.md is touched, change the Data Model Quill bullet to refer to the Major Components Quill bullet, or mirror its wording.
- **resolved_by:**

## FIND-SPRINT-012-3
- **source:** TASK-045 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** ARCHITECTURE.md:47
- **description:** TASK-045 rewrote the Data Model `localStorage` bullet as an explicit list of persisting toggle keys (`emailBuilder.module.cta`, `.promo`, `.callout`, `.steps`). The list leaves out `emailBuilder.module.testData`, which the Test data toggle persists (`createModuleToggle('testData', …)`, and the one-time migration that writes it). The trailing "plus test data" reads as the test-data JSON (`TEST_DATA_STORAGE_KEY`), not the toggle key. The two levels of nested parentheses also make the bullet hard to parse.
- **suggested_action:** Add `emailBuilder.module.testData` to the list. Split the bullet into one bullet for the test data JSON (name `TEST_DATA_STORAGE_KEY`) and one for the toggle keys, with the "default on, global, not per template" note after the callout/steps keys.
- **resolved_by:**

## FIND-SPRINT-012-4
- **source:** TASK-045 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:5551
- **description:** `let calloutEnabled` / `let stepsEnabled` are declared next to the toggles (around line 5551). The comment cites `testDataEnabled` / `darkModeEnabled` as the precedent, but those mirrors live in the module state block (around lines 2442/2452), ahead of every reader. Here, `readReferralContent()` (around 2199), `render()` (around 5254), `runCopyAction()` and `syncTemplateFormLayout()` all read the new mirrors, and their declaration comes after those functions in source order. This is safe today only because every startup path before line 5551 reaches `render()` through the async `scheduleRender()`. A future synchronous `render()` / `buildMjml()` / `readReferralContent()` call during module evaluation would throw a TDZ ReferenceError, and only when a referral template is selected.
- **suggested_action:** Move the two `let` declarations into the state block next to `testDataEnabled` / `darkModeEnabled`, and keep a pointer comment near the toggles. This needs no behavior or factory change.
- **resolved_by:**

## FIND-SPRINT-012-5
- **source:** TASK-045 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:5257
- **description:** The hidden-second-body warning always says "the callout and steps are off" and suggests turning them back on. The predicate also fires for a body-only referral config (no callout or steps keys), where both segments are hidden and no toggle exists. That will happen as soon as the TASK-046 KP template lands: a marketer who switches to it with copy left in the second body editor (e.g. "below CTA" copy from a standard template) gets a message describing state that does not exist. The parenthetical "(or switch to a template that has them)" only partly covers this.
- **suggested_action:** Branch the message on `referralModuleAvailability(tpl.referral)`. If neither section is available, say "This template uses one Body field — the second Body field's copy is not included. Move it into Body." Otherwise keep the current toggle wording. Consider doing this in TASK-046.
- **resolved_by:**
