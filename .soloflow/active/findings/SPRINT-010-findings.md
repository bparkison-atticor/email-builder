---
sprint: SPRINT-010
pending_count: 43
last_updated: "2026-11-02T22:05:40.382Z"
---
# Findings Queue

SPRINT-010 started with missing infra: playwright; tests deferred.

## FIND-SPRINT-010-1
- **source:** TASK-034 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** resolved
- **location:** index.html:3411
- **description:** `const priorFocus = document.activeElement;` in the "Toolbar-handler loop wires the link button" guard is declared but never read — the `finally` block deliberately hands focus to `#testHarnessClose` instead of restoring `priorFocus`, and the only other mentions of the name are in the two comments at lines 3427 and 3429. The plan prescribed capturing it (step 3), so this is plan-inherited rather than executor error, but a reader grepping `priorFocus` finds a snapshot that is never consumed and has to read the whole comment block to learn it is intentionally discarded. The guard's `description` string also advertises that it "snapshots document.activeElement", which is literally true but functionally inert.
- **suggested_action:** Either drop the declaration and reword the comment/description to say focus is *not* snapshotted (it is unconditionally handed to the overlay), or keep it and add `void priorFocus;`-style justification. Prefer dropping it — there is no scenario in the current design where the value would be used.
- **resolved_by:** TASK-034

## FIND-SPRINT-010-2
- **source:** TASK-034 (verifier)
- **type:** claude-md
- **severity:** medium
- **status:** open
- **description:** CLAUDE.md's "Behavior changes ship with their docs, in the same commit" convention has a headline that is broader than its trigger list. The list fires only on (a) a shared helper's *signature* changing, (b) a UI control being added/removed, (c) a change to what reads/writes `localStorage`. TASK-034 changed the observable behavior of two shared helpers (`closeLinkModal` now cancels a pending focus timer; the Ctrl+Shift+T handler now moves focus to `#testHarnessClose`) and fixed a real user-facing defect (Escape within 50ms of opening the link dialog yanked focus into a `display:none` input) while hitting none of the three triggers — so no CHANGELOG entry was required and none was written, even though the repo's own history logs comparable fixes (TASK-033's "### Fixed" entry, commit 341b5e1). Compounding this, the plan's `files_owned` was `[index.html]` only, so an executor who *did* want to add a CHANGELOG bullet would have had to log a scope deviation to do it.
- **suggested_action:** Either widen the trigger list to "a shared helper's signature **or observable behavior** changes", or add an explicit carve-out saying behavior-only fixes are exempt. Whichever way it lands, the planner should add `CHANGELOG.md` to `files_owned` on any task whose triggers fire, so the convention is reachable without a scope deviation.
- **resolved_by:** 

## FIND-SPRINT-010-3
- **source:** TASK-034 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** index.html:1352 (openLinkModal) and index.html:1454 (wireSegControl)
- **description:** The four-line "activate exactly one segment button" block — `forEach` over the buttons, `classList.toggle('active', isActive)`, `setAttribute('aria-pressed', String(isActive))` — now exists in three places: inside `wireSegControl`'s click handler, inside `openLinkModal`'s pre-populate step, and (new in TASK-034) inside the link-handler guard's `finally` restore. CODE-PATTERNS.md lists `wireSegControl` as the shared utility for `.seg-control` groups, but it only wires *click* handlers and exposes no programmatic setter, so every caller that needs to set the active segment from code hand-rolls the same loop. The two pre-existing copies are outside the TASK-034 diff, so the extraction cannot be done from inside this task's scope.
- **suggested_action:** Extract `setActiveSegment(buttons, value)` next to `wireSegControl`, have `wireSegControl`'s click handler call it with the clicked button's value, and replace the `openLinkModal` and guard copies with calls. Add the new helper to CODE-PATTERNS.md's `wireSegControl` entry in the same commit.
- **resolved_by:** 

## FIND-SPRINT-010-4
- **source:** TASK-035 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** CODE-PATTERNS.md:87 (Harness section renderers — Location bullet)
- **description:** The new "Harness section renderers" entry names three functions but only one is written as a guarded anchor: "grep `function renderHarnessRows` (also `function harnessSection` and `function renderPredicateFixtures`, defined immediately beside it)". The Section 16 drift guard extracts needles with the pattern grep-backtick, so the two parenthesised names are ordinary inline code, not anchors — renaming `harnessSection` or `renderPredicateFixtures` would leave the entry pointing at nothing while the guard stays green. Independently confirmed: the doc's anchor count went 20 -> 21 across this task, not 20 -> 23. AC#9 asked for "a grep anchor that resolves" (singular), so this is not a criterion miss, but it is exactly the rot mode the anchor convention exists to prevent, on the entry that introduces the harness's shared API.
- **suggested_action:** Rewrite the Location bullet so each named function carries its own `grep` prefix (e.g. "grep `function renderHarnessRows`; also grep `function harnessSection` and grep `function renderPredicateFixtures`"). This raises CODE-PATTERNS.md's anchor count to 23 against an unchanged floor of 18, so no ANCHOR_FLOORS edit is needed.
- **resolved_by:** 

## FIND-SPRINT-010-5
- **source:** TASK-035 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:2254 (renderHarnessRows) and index.html:2285 (renderPredicateFixtures)
- **description:** The two row renderers still label the same fixture field differently: `renderHarnessRows` renders `fixture.description` as `Check:` while `renderPredicateFixtures` renders it as `Description:`. This is the "inconsistent labels for the same concept" divergence class TASK-035 set out to eliminate, surviving inside the consolidated renderers themselves. It is plan-sanctioned — the plan deliberately left `renderPredicateFixtures`'s row markup untouched so the eight existing predicate sections could adopt the header helper without a row diff — so it is not a criterion miss. But a future author who picks a renderer by fixture shape now inherits a different vocabulary for the same field, and the harness renders both labels on one screen.
- **suggested_action:** Rename `renderPredicateFixtures`'s `Description:` label to `Check:` in a standalone commit (display-only, no assertion touched, ~30 predicate rows change one word) and note the single vocabulary in CODE-PATTERNS.md's Harness section renderers entry. Defer if the row-count/PASS-state baseline for the predicate sections has not been observed live yet.
- **resolved_by:** 

## FIND-SPRINT-010-6
- **source:** TASK-035 (verifier)
- **type:** claude-md
- **severity:** low
- **status:** open
- **description:** TASK-035's AC#1 prescribed its own verification as "grep -c `harness-row-label` in index.html returns 3", enumerating the three expected JS row-construction sites. The real post-refactor count is 4, because `#testHarness .harness-row-label { … }` (index.html:584) is a CSS rule in the same file — this is a single-file app where markup, CSS and JS share one grep namespace, and the pre-refactor count was 15 (1 CSS + 14 JS) by the same arithmetic. The executor correctly judged intent and did not rename the CSS class; the verifier agreed. But an executor optimising for the literal number could have "fixed" the count by renaming a live CSS class, and a stricter verifier could have bounced a correct implementation.
- **suggested_action:** Add a planning convention (CLAUDE.md Conventions, or CODE-PATTERNS.md Documentation Conventions next to the anchor rule) that count-based acceptance criteria in this single-file app must either scope the pattern to the construction site (e.g. `'<div class="harness-row-label">'` with the quote and angle bracket) or state the expected CSS/markup contribution alongside the JS one. Prefer the scoped pattern — it is self-documenting and immune to a new CSS rule being added.
- **resolved_by:** 

## FIND-SPRINT-010-7
- **source:** TASK-035 (verifier)
- **type:** claude-md
- **severity:** low
- **status:** open
- **location:** ARCHITECTURE.md:20 (Major Components / Layers)
- **description:** ARCHITECTURE.md's "Major Components / Layers" list enumerates the logical sections of the module script (template configs, Quill editors, MJML pipeline, dark-mode simulation, test data, copy/output, UI controls) and never mentions the Ctrl+Shift+T test harness. `renderTestHarness()` is roughly 1,300 lines of a ~4,700-line script, owns its own overlay modal and keyboard shortcut, is the repo's entire automated-test surface, and as of this task owns three documented shared renderers in CODE-PATTERNS.md — grep -i "harness" ARCHITECTURE.md returns zero hits. Pre-existing (not caused by TASK-035) and outside the CLAUDE.md doc-trigger list, but this task is what made the harness's internals a documented shared API, so the asymmetry is now conspicuous: CODE-PATTERNS documents how to add a harness row while ARCHITECTURE never says the harness exists.
- **suggested_action:** Add a "Test harness" bullet to Major Components / Layers anchored as grep `function renderTestHarness`, naming the three renderers, the 16 sections, the Ctrl+Shift+T entry point, and the http:// requirement for Section 16's fetches. Keep it one bullet — the per-renderer detail belongs in CODE-PATTERNS.md, where it already is.
- **resolved_by:** 

## FIND-SPRINT-010-8
- **source:** TASK-035 (code-reviewer)
- **type:** improvement
- **severity:** medium
- **status:** open
- **location:** index.html:2225 (`fmt`) and index.html:2245/2248/2251/2257/2259 (the `fmt` call sites in `renderHarnessRows`)
- **description:** `renderHarnessRows`'s throw containment covers the `run(fixture)` call but not the formatting of what `run` returns. `fmt` is `escapeHtml((opts.json || typeof v !== 'string') ? JSON.stringify(v) : v)` and every `fmt` call site — `Input`, `Expected`, `Expected pattern`, the `fields` pairs, and `Actual` — sits *after* the try/catch closes at line 2237. `JSON.stringify` throws on a circular structure or a BigInt, so a future section whose `run` returns e.g. `actual: someElement` (any DOM node is circular) aborts the whole harness render and blanks every section below it — the exact failure mode this task exists to eliminate, and one CODE-PATTERNS.md:89 now states is closed without qualification ("instead of aborting the whole harness render and blanking every section after it"). Not reachable with any current fixture: every migrated callback returns a string, a number, a boolean, or a plain `{ missing, formatErrors }` object. Verified by executing the `fmt` expression in isolation — `TypeError: Converting circular structure to JSON` escapes uncaught. Second, smaller gap in the same function: `JSON.stringify(undefined)` returns the value `undefined`, and `escapeHtml` maps `null`/`undefined` to `''`, so a fixture key that exists with an `undefined` value renders as a silently empty `<pre>` — a new instance of the unexplained-blank-box class of defect that steps 8 and 9 of this task removed, arriving through the value instead of through the key.
- **suggested_action:** Give `fmt` its own try/catch returning a visible marker on failure (e.g. `catch { return escapeHtml('(unrenderable: ' + Object.prototype.toString.call(v) + ')'); }`), which also covers the `undefined` case if the marker is returned for non-stringifiable results. Either way the guarantee sentence in CODE-PATTERNS.md's Harness section renderers entry should say what it covers — the `run()` call and value formatting — rather than implying total containment.
- **resolved_by:** 

## FIND-SPRINT-010-9
- **source:** TASK-035 (code-reviewer)
- **type:** claude-md
- **severity:** low
- **status:** open
- **location:** CODE-PATTERNS.md:88 (Harness section renderers — "Use it for" bullet)
- **description:** The new entry describes `renderHarnessRows`'s fixture shape as `{ label, input|html|text, expected|expected_pattern|check(), description? }`, but `renderHarnessRows` never reads `fixture.check` — grep the function body: it reads `label`, `input`/`html`/`text`, `expected`, `expected_pattern`, `description`, and nothing else. `check` is a convention of the *caller's* `run` callback (`pass: fixture.check(actual)`), not part of the renderer's contract. Worse for the entry's stated purpose of "pick a row renderer by fixture shape": arity is the actual discriminator between the two renderers — `renderHarnessRows`-section fixtures use `check(actual)` while `renderPredicateFixtures` fixtures use a genuinely no-arg `check()` — and the entry writes both as `check()`. A future author following the doc could write a no-arg `check()` fixture, hand it to `renderHarnessRows`, and land back on exactly the fake-input row that this task's Gotcha bullet warns against two bullets later.
- **suggested_action:** Drop `check()` from the `renderHarnessRows` fixture shape and say instead that the pass/fail decision lives in the caller's `run` callback (which conventionally calls `fixture.check(actual)`), so the shape reads `{ label, input|html|text, expected|expected_pattern?, description? }`. Keep the no-arg `check()` on the `renderPredicateFixtures` side, where it is the discriminator. Fold into the same commit as FIND-SPRINT-010-4, which rewrites the Location bullet of this entry.
- **resolved_by:** 

## FIND-SPRINT-010-10
- **source:** TASK-035 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** index.html:2406-2413 (Section 4 callback) and index.html:2302-2305 (Section 2 callback)
- **description:** The `fields` escape hatch is applied inconsistently by two of the migrated `run` callbacks, in opposite directions. Section 4 returns `actual: result` *and* `fields: [['missing', result.missing], ['formatErrors', result.formatErrors]]`, but `validatePromoFields` returns exactly `{ missing, formatErrors }` (index.html:4413) — so the two `fields` are a strict subset of the new `Actual` field and every row now prints the same data twice (`Actual: {"missing":[],"formatErrors":[]}` followed by `missing: []` and `formatErrors: []`). Pre-refactor this section rendered no Actual field at all, which is why the duplication is new rather than inherited. Section 2 is the inverse: `safeAttrHtml(fixture.html, fixture.data)` takes two inputs and `data` is load-bearing for the assertion (`{}` versus `{ Request: { UniqueUrl: 'https://example.com/claim' } }` decides whether the token survives), but only `html` is rendered, so a reader debugging a red row cannot see which test data the row ran against. That omission is pre-existing, but `fields` is now the mechanism that closes it and the section was migrated in this diff.
- **suggested_action:** In Section 4 either drop the `fields` array (Actual already shows both keys) or narrow `actual` to something the fields do not repeat; the plan's `fields` justification survives on `RICHTEXT_OVERRIDE_FIXTURES`, where `opts` is an input and genuinely absent from `actual`. In Section 2 add `fields: [['data', fixture.data]]`. Display-only in both cases — no assertion changes.
- **resolved_by:** 

## FIND-SPRINT-010-11
- **source:** TASK-035 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:2233-2237 (`renderHarnessRows` catch) and index.html:2277 (`renderPredicateFixtures` catch)
- **description:** Both renderers now swallow exceptions completely. `renderHarnessRows` catches with `actual = String((e && e.message) || e)`, keeping the message but discarding the error object; `renderPredicateFixtures` catches with `catch { return false; }`, keeping nothing. Before this task an unexpected throw in a migrated section propagated to the console with a full stack — loud and un-diagnosable, which is why the task replaced it — but the replacement keeps only a one-line message, so an unexpected `TypeError` in a fixture now shows as a red row reading e.g. "Cannot read properties of undefined (reading 'length')" with no file, line, or frame to locate it. For the harness's intended failure mode (an assertion legitimately going red) that is correct and better than before; for a genuine bug in a fixture or in the function under test it trades away the only debugging affordance the harness had.
- **suggested_action:** Add `console.error('[harness]', fixture.label, e);` inside both catch blocks. The row stays the user-facing signal, the stack stays available in devtools, and nothing about PASS/FAIL state changes. Requires binding the error in `renderPredicateFixtures`'s bare `catch { … }`.
- **resolved_by:** 

## FIND-SPRINT-010-12
- **source:** TASK-036 (verifier)
- **type:** bug
- **severity:** medium
- **status:** open
- **location:** index.html:1256 (`PassthroughLink.sanitize`, the `if (probe.startsWith('{{')) return raw;` branch)
- **description:** The Handlebars escape hatch tests only the *prefix*, so any value that merely starts with `{{` bypasses the scheme allowlist entirely — including `{{x}}javascript:alert(1)`. The residual is reachable and was confirmed end to end in headless Chromium against the shipped build: pasting `<a href="{{x}}javascript:alert(1)">clickme</a>` into a body editor keeps the href verbatim (`sanitize` returns early on the `{{` prefix); with test data enabled and `x` defined as an empty string, `safeAttrHtml` keeps the token (a resolving token is deliberately left intact) and Handlebars substitutes `""`, so the preview iframe's anchor renders as `href="javascript:alert(1)"`; clicking it reaches `PREVIEW_LINK_HANDLER`'s `window.open(href, '_blank', 'noopener')`. Chromium blocks the `javascript:` navigation (a blank tab opens, `alert` never fires), so this is not a demonstrated code-execution path in the browser the app targets — it is the same "hardening against a real gap" posture that motivated TASK-036 itself, now surviving in the one branch the plan prescribed as an unconditional passthrough. `#`-prefixed values have the same shape of hole but are inert (a leading `#` makes the whole value a fragment, and the click handler swallows it). Reachable only via paste or a hand-crafted dialog value plus a marketer-authored empty test-data variable, which is why this is a residual rather than a TASK-036 criterion miss.
- **suggested_action:** Narrow the `{{` branch: strip every `{{{...}}}` / `{{...}}` token from the probe first, then run the existing scheme resolution on what is left (an all-token value leaves an empty probe -> no scheme -> allowed; `{{x}}javascript:` leaves `javascript:` -> rejected). Add a deny fixture for `{{x}}javascript:alert(1)` and an allow fixture for `{{a}}/{{b}}` to `LINK_SANITIZE_FIXTURES` so both halves stay pinned. The plan's rejected alternative "sanitize at the `window.open` boundary in `PREVIEW_LINK_HANDLER`" is the complementary defence-in-depth half and would close the preview end for every shape at once.
- **resolved_by:** 

## FIND-SPRINT-010-13
- **source:** TASK-036 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** index.html:2446-2449 (Section 2b `renderHarnessRows` callback)
- **description:** The new section's `run` callback calls the function under test twice per fixture — once for `actual`, once inside the `pass` comparison: `{ actual: PassthroughLink.sanitize(fixture.input), pass: PassthroughLink.sanitize(fixture.input) === fixture.expected }`. Harmless today because `sanitize` is pure, but it is the one shape in which a harness row can report an `actual` that was not the value it graded, so a future non-pure or memoised implementation would produce a row that is internally inconsistent and reads as green. Inherited from the snippet in the task plan (step 4), not invented by the executor. Every other migrated `run` callback in the harness binds the result to a local first (see Sections 1, 2, 4).
- **suggested_action:** Bind once: `const actual = PassthroughLink.sanitize(fixture.input); return { actual, pass: actual === fixture.expected };`. If CODE-PATTERNS.md's "Harness section renderers" entry gains a Gotchas line, note that `run` must call the function under test exactly once and grade the bound value.
- **resolved_by:** 

## FIND-SPRINT-010-14
- **source:** TASK-036 (code-reviewer)
- **type:** claude-md
- **severity:** low
- **status:** open
- **location:** CLAUDE.md (Conventions — "Behavior changes ship with their docs, in the same commit")
- **description:** The convention added in SPRINT-009 (commit 76d7e8e) misses on both halves when measured against TASK-036, the first behavior change to land under it. (1) Its trigger list is "alters a shared helper's signature, adds or removes a UI control, or changes what reads/writes `localStorage`" — TASK-036 did none of those. It changed a shared helper's *behavior* while keeping its signature (`PassthroughLink.sanitize(url)` in, string out), which is exactly the shape of change that leaves prose stale: three of the four doc corrections this task shipped (ARCHITECTURE's Quill-editors bullet, README's Link-button bullet, CODE-PATTERNS' sanitization-contract bullet) had drifted precisely because a signature-preserving behavior change is not on the list. The executor updated them anyway, so the convention got the outcome it wants without the rule requiring it. (2) "in the same commit" does not match how any task in this repo commits: TASK-036 split the change across `fix(TASK-036)` / `test(TASK-036)` / two `docs(TASK-036)` commits, and TASK-035 before it split `refactor`/`fix`/`docs`/`test` the same way. Read literally, every SoloFlow task violates the convention while satisfying its intent, which trains readers to skip the rule.
- **suggested_action:** Widen the trigger to cover signature-preserving behavior changes — e.g. "changes what a shared helper accepts, rejects, or returns for the same inputs" alongside the existing three — and relax "in the same commit" to "in the same task (before the task's final commit)", which is enforceable against the repo's actual `fix`/`test`/`docs` commit split. Consider for `/sf:compound` rather than an in-sprint fix.
- **resolved_by:** 

## FIND-SPRINT-010-15
- **source:** TASK-037 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** index.html:1707 (`a.removeAttribute('data-link-type')`) vs index.html:1719 (`a[data-autolinked]` pass)
- **description:** Output-hygiene asymmetry between the two phone-anchor classes, now more visible because TASK-037 made their emitted attribute sets otherwise identical. The manual phone pass strips its marker with the stated rationale "SendGrid doesn't care, but it keeps output clean", while `data-autolinked="phone"` ships all the way into the HTML the marketer pastes into SendGrid. Confirmed end to end at HEAD in headless Chromium: typing `Call 555-123-4567 now.` into the body-above editor and clicking the real Copy HTML button yields `<a href="tel:5551234567" style="color:#0000ee;text-decoration:underline;" data-autolinked="phone">` in the copied output, against `<a href="tel:5551234567" style="color:#0000ee;text-decoration:underline;">` for a manually-inserted link. Purely cosmetic — the attribute is inert in email clients and is deliberately pinned by the "Byte-parity: plaintext phone auto-link" fixture — but the "keeps output clean" comment reads as a general policy that only half the code follows.
- **suggested_action:** Either drop `data-autolinked` before emit or narrow the comment at index.html:1706 to say the marker strip is manual-links-only and why. If dropping it, note the ordering constraint: the `if (linkColor)` block at index.html:1718 selects on `a[data-autolinked]`, so the removal has to run after that pass, and the auto-link parity fixture's `expected` literal must be re-captured from the harness rather than hand-edited.
- **resolved_by:** 

## FIND-SPRINT-010-16
- **source:** TASK-037 (code-reviewer)
- **type:** bug
- **severity:** medium
- **status:** open
- **location:** index.html:1700 (`div.querySelectorAll('a:not([data-autolinked]):not([data-link-type="phone"])')`)
- **description:** TASK-037 keys the no-`target` phone contract on the `data-link-type="phone"` marker, which only `applyLink` sets (index.html:1437-1445). A `tel:` anchor that reaches an editor by any other route carries no marker and no `data-autolinked`, so it falls into the non-phone pass and is emitted with the brand-accent colour and `target="_blank"` — the exact output shape this task removed, via a different entry path. The selector-level half is plain from the code: the non-phone pass matches on the *absence of two markers*, never on the href scheme, so `richTextToMjText('<p><a href="tel:5551234567">call</a></p>', tpl)` emits `target="_blank"`. The reachable entry path is paste: `link` is on `allowedFormats` (index.html:1269) and `tel:` is on `LINK_SCHEME_ALLOWLIST` (index.html:1233), there is no custom clipboard matcher, and `autoLinkPhones` skips text already inside an `<a>` (index.html:1535) — so a phone link pasted in from a web page or a prior email survives as an unmarked `tel:` anchor. The link dialog's URL segment is *not* an entry path (`buildLinkHref` wraps any non-`http(s)` value as `{{…}}`, index.html:1524). Reachability via paste is read from the code, not confirmed live in a browser — confirm before scoping a fix. Not a TASK-037 criterion miss: the task's scope was the marker pass, and the new parity fixture is correct for what it pins.
- **suggested_action:** Decide the contract on the href, not the marker: add `a[href^="tel:"]` (and `sms:`, if it should match) to the phone pass's selector and to the non-phone pass's `:not(…)` list, so all three phone-anchor classes converge on one rule. Add a parity fixture whose input is an unmarked `<a href="tel:5551234567">` to pin it. Capture the expected literal from the harness's own Actual field — attribute order shifts when the style assignment lands on an anchor that previously took the brand-accent pass. Coordinate with FIND-SPRINT-010-15, which touches the same three passes and the same fixtures.
- **resolved_by:** 

## FIND-SPRINT-010-17
- **source:** TASK-038 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:1656 (the rewritten `BULLET_PREFIX` comment, "\s+ itself excludes nothing")
- **description:** The corrected comment opens its `\s+` clause with "\s+ itself excludes nothing" and then, in the same sentence, gives two strings that `\s+` is precisely what excludes: "its job is only to require a separator after the glyph, so `*bold*` or `-5 degrees` is not mistaken for a bullet". Both halves are individually true under different senses of "exclude" — `\s+` excludes no *glyph from class membership* (the point being made against the old backwards reasoning), but it does exclude *input strings* whose glyph is not followed by whitespace — and the comment never draws that distinction. Verified empirically against the shipped regex: `BULLET_PREFIX.test('*bold*')` and `BULLET_PREFIX.test('-5 degrees')` are both `false`, i.e. `\s+` is the sole reason those two fail. Not a criterion miss: TASK-038's AC#3 asked the comment to attribute the em-dash exclusion to class membership and to explain `\s+`'s real job, and it does both correctly. But this is a comment whose entire reason for existing is prose precision about this exact mechanism, so a reader who stops at the first clause gets a claim the next clause contradicts.
- **suggested_action:** Scope the verb to what is being excluded, e.g. "\s+ excludes no glyph from the class; it only requires a separator after the glyph, so `*bold*` or `-5 degrees` is not mistaken for a bullet." One-word-scale edit, comment-only, no fixture impact.
- **resolved_by:** 

## FIND-SPRINT-010-18
- **source:** TASK-038 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** index.html:1638-1639 (the typed-bullet pass's summary comment, "convert `<p>` elements whose visible text begins with •, -, –, or * (followed by whitespace)")
- **description:** TASK-038 rewrote the three comments that made false glyph claims and made each of them cite the deciding construct (`BULLET_PREFIX`, `convertTypedBullets`), but the four-line summary comment that opens the same block — two lines above the rewritten gate comment, and inside the same diff hunk as unmodified context — still enumerates class membership in prose: U+2022, `-`, U+2013, `*`. That is 4 of the 16 characters `BULLET_PREFIX` actually contains (the class also holds U+25E6 U+25AA U+25AB U+2023 U+2043 U+2219 U+00B7 U+25CF U+25CB U+25A0 U+25A1 U+F0B7 U+F0A7 U+F076), and it names no constant, so it can only be checked against itself — the exact failure mode CODE-PATTERNS.md's "Behavioral claims must cite the deciding construct" bullet describes, and the mechanism that produced the five false claims this task just swept. It survived because the task's completeness gate was `grep '—'` (U+2014) and this line carries an en dash, not an em dash. Verified by codepoint dump of line 1639: the only non-ASCII characters are U+2022 and U+2013, so the claim is incomplete rather than false — nothing it lists is wrong, and no harness row goes red. The next reader who extends the class (or removes a member as "cleanup") has no signal that this line needs updating too.
- **suggested_action:** Replace the inline glyph list with a pointer to the constant, e.g. "convert `<p>` elements whose visible text begins with a bullet glyph in `BULLET_PREFIX` followed by whitespace" — one line, comment-only, no fixture impact. Keep one or two glyphs as *examples* only if they are labelled as such. Fold into the same commit as FIND-SPRINT-010-17, which edits the comment block eleven lines below this one.
- **resolved_by:** 

## FIND-SPRINT-010-19
- **source:** TASK-039 (verifier)
- **type:** improvement
- **severity:** medium
- **status:** resolved
- **location:** index.html:1609-1617 (`stripQuillEmptyParagraphs`) and index.html:3309 (the TASK-039 `RICHTEXT_PARITY_FIXTURES` row)
- **description:** Two of the cleaner's four steps are mutually redundant, and the 186-row suite pins neither of them independently. Verified by mutation testing against a served scratch copy of HEAD: deleting `.replace(/<span class="ql-cursor">[\s\S]*?<\/span>/g, '')` leaves 186/186 PASS (the U+FEFF strip empties the span, then the fixpoint collapse removes it as `<span …></span>`), and deleting the U+FEFF strip (the second `.replace(...)` call in the helper) also leaves 186/186 PASS (the cursor-span regex removes the U+FEFF along with its container). The loop itself is well pinned by contrast — dropping it reddens 6 rows, and downgrading the fixpoint to a single pass reddens exactly the nested `<strong><em>` row the plan added for that purpose. The U+FEFF mutant is *not* an equivalent mutant: at HEAD, feeding `stripQuillEmptyParagraphs` a paragraph with a bare U+FEFF between two letters returns that paragraph with the character gone, but without that line it returns the input unchanged, so a stray zero-width no-break space that arrives outside a cursor span (a pasted BOM, a copied SFMC/Word fragment) would ship into the SendGrid payload with the suite still green. The new parity row only exercises U+FEFF *inside* a cursor span, so it grades the cursor-span regex and the FEFF strip as one unit. Not a criterion miss — AC#5 asked for exactly the fixture that was written, and defence in depth here is defensible — but a future simplification that deletes either line will look free.
- **suggested_action:** Add one `RICHTEXT_PARITY_FIXTURES` row whose input carries a bare U+FEFF with no cursor span — a paragraph with the character between two letters, written with the same escape notation the neighbouring TASK-039 fixtures use, never as a raw byte, and with the expected literal captured from the harness's Actual field. That pins the FEFF strip on its own and closes the only mutant with a real behavioural delta. For the cursor-span regex, either accept it as a deliberate belt-and-braces layer and say so in the header comment (its only non-redundant case is a cursor span containing real text, which Quill does not produce), or drop it and let the FEFF strip plus the collapse loop carry the contract on their own.
- **resolved_by:** 5f462f8 (test-writer, TASK-039) - added a RICHTEXT_PARITY_FIXTURES row with a bare U+FEFF between two letters and no cursor span, closing the mutant with a real behavioral delta (mutation-confirmed: removing the FEFF .replace() now reddens exactly this row). The cursor-span regex's own independent case (a ql-cursor span containing non-FEFF content) remains untested by design -- Quill never produces that shape, so pinning it would test an unreachable state. That half of the finding's suggested_action (document as intentional belt-and-braces, or drop the regex) is a source/comment decision outside test-writer scope; flagged for follow-up.

## FIND-SPRINT-010-20
- **source:** TASK-039 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** index.html:1620-1621 (`hasRichHtml` header comment)
- **description:** The two-line comment directly above `hasRichHtml` still reads "Quill's 'empty' states are '', '<p><br></p>', and '<p></p>'" — an exhaustive enumeration that TASK-039 made incomplete without touching it. The armed-but-unused cursor artifact (a `<span class="ql-cursor">` holding a single U+FEFF, wrapped in `<em>`/`<strong>` to any depth, inside a `<p>`) is now a fourth empty state the predicate recognises, and it is the reason the function delegates to `stripQuillEmptyParagraphs` at all. The delegated helper's own 35-line comment block is accurate and complete, so the contract is documented — but the stale enumeration sits between the reader and that block, and it is a behavioural claim that cites no deciding construct, which is the exact class CODE-PATTERNS.md's "Behavioral claims must cite the deciding construct" bullet exists to catch (and the class TASK-038 was spent sweeping out of this same file eleven commits ago).
- **suggested_action:** Replace the enumeration with a pointer, e.g. "Quill's 'empty' states are enumerated in `stripQuillEmptyParagraphs`; this function additionally treats a cleaned result of exactly `'<p></p>'` as empty." Comment-only, one line, no fixture impact.
- **resolved_by:** 

## FIND-SPRINT-010-21
- **source:** TASK-039 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** CHANGELOG.md:4-7 (the TASK-039 entry) and index.html:4670 (`hasRichContent`)
- **description:** The fix changes a second user-visible behaviour that the CHANGELOG entry does not mention: Copy HTML's required-field validation. `runCopyAction` gates on `hasRichContent(bodyAboveQuill)`, which is a one-line wrapper over `hasRichHtml`, so the same artifact that fooled the microcopy gate also satisfied the "body copy is present" check. Confirmed live in headless Chromium with a before/after A/B against commit 55fdf59: click into an empty body-above editor, click Bold, type nothing, click away, then click Copy HTML — pre-fix the click is accepted with zero fields marked invalid (an email with no body copy would have been copied); post-fix the field is marked invalid and "Add body copy" is surfaced. The new behaviour is the correct one and no criterion covers it, but the CHANGELOG entry frames the whole change as a CTA-microcopy symptom ("Confirmed live in both a body editor and the CTA microcopy field" refers to artifact shapes, not to the validation gate), so a reader tracking down why an export that used to succeed now blocks has nothing to find.
- **suggested_action:** Add one sentence to the existing TASK-039 CHANGELOG entry noting that `hasRichContent` shares the predicate, so an empty body editor with an armed-but-unused format now correctly fails Copy HTML's "body copy" check instead of silently exporting an email with no body. No code change; fold into whichever commit next touches CHANGELOG.md.
- **resolved_by:** 

## FIND-SPRINT-010-22
- **source:** TASK-039 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** index.html:1608 (`function stripQuillEmptyParagraphs`), call sites index.html:1624 / index.html:1642, doc anchor CODE-PATTERNS.md:23
- **description:** After TASK-039 the helper does four things and its name covers one of them: strip `<span class="ql-cursor">` spans, strip stray U+FEFF, collapse emptied inline wrappers to a fixpoint, and — last — remove `<p><br></p>`. The diff acknowledges the mismatch in the source itself ("The name only covers the original double-Enter-paragraph case (TASK-039 kept it anyway ... the contract lives in this comment, not the identifier)"), which inverts this repo's own doc convention: CODE-PATTERNS.md's "Doc anchors, not line numbers" bullet makes the *identifier* the thing four docs and the Ctrl+Shift+T drift guard point at, so an identifier that mis-describes its function pushes the contract into a 33-line comment that nothing verifies. The concrete exposure is a future author who needs "clean this Quill artifact before testing emptiness", greps for a cleaner, reads a name about empty paragraphs, and writes a second one — the duplication the new CODE-PATTERNS entry's "don't reimplement it" line exists to prevent. Rename cost is small and fully mechanical: `grep stripQuillEmptyParagraphs` returns three hits in index.html (definition + two call sites) and one in CODE-PATTERNS.md, and no harness fixture calls it by name.
- **suggested_action:** Rename to something covering the whole job (`cleanQuillArtifacts` / `stripQuillArtifacts`), update both call sites and the CODE-PATTERNS.md anchor in the same commit — the drift guard stays green as long as they move together — and drop the name-justification sentence from the comment block. If the name is deliberately kept, drop that sentence anyway: it records a decision, not the contract.
- **resolved_by:** 

## FIND-SPRINT-010-23
- **source:** TASK-039 (code-reviewer)
- **type:** anti-pattern
- **severity:** low
- **status:** open
- **location:** index.html:1575-1607 (the helper's comment block), index.html:1615 (the unnamed wrapper regex), CODE-PATTERNS.md:24-26 (the `stripQuillEmptyParagraphs` entry)
- **description:** The helper's contract is now stated twice, near-verbatim, in two files that must be edited together. Three claims are duplicated almost word for word: the "name only covers the original case" note, the "only matches a wrapper with nothing between its own open and close tags" note, and the entire "deliberately does NOT remove a bare `<p></p>` — `richTextToMjText` treats an interior empty paragraph as a real blank line; only `hasRichHtml` compares this function's output against the literal `'<p></p>'`" paragraph. Both copies also enumerate the inline-wrapper tag list (`em`, `strong`, `s`, `u`, `a`, `span`) in prose while the deciding construct is an anonymous inline regex literal at index.html:1615, so neither copy can be checked against anything but itself — the same shape as FIND-SPRINT-010-17/-18, in prose written during the sprint that swept that class out of this same file. Nothing is wrong today (the lists match the regex exactly). The exposure is that adding `<b>`/`<i>` to the alternation, or dropping a member, leaves two prose enumerations silently stale, and CODE-PATTERNS.md's own Documentation Conventions bullet states the anchor-drift guard cannot catch stale prose around a still-resolving anchor.
- **suggested_action:** Hoist the alternation into a named constant beside the helper (e.g. `const EMPTY_INLINE_WRAPPER = /<(em|strong|s|u|a|span)(\s[^>]*)?><\/\1>/g`) so both docs can cite grep `const EMPTY_INLINE_WRAPPER` instead of restating the list, and collapse the duplicated contract paragraphs to one home — keep the mechanism notes inline and have the CODE-PATTERNS entry point at them, or the reverse.
- **resolved_by:** 

## FIND-SPRINT-010-24
- **source:** TASK-040 (executor)
- **type:** bug
- **severity:** high
- **status:** open
- **location:** index.html:2138 (humanizeTemplateError, the /Expecting 'CLOSE_BLOCK'/ branch)
- **description:** The first and most specific branch of humanizeTemplateError -- checked before mismatched-tags, CLOSE_RAW_BLOCK, generic CLOSE, and generic Parse error -- is unreachable for any real unclosed block in this app's Handlebars build. Confirmed live in headless Chromium: typing {{#if foo}}, {{#equals foo "bar"}}, or {{#each foo}} (each left unclosed, nothing after) into a field and enabling Test data produces the raw message Parse error on line N: ...</body></html>  / Expecting 'OPEN_INVERSE_CHAIN', 'INVERSE', 'OPEN_ENDBLOCK', got 'EOF' for all three -- never Expecting 'CLOSE_BLOCK'. Handlebars' grammar allows an else-chain after any block before requiring the closing tag, so this appears to be the actual token name for every unclosed-block case, not a rare variant. The existing HUMANIZE_FIXTURES row ("unclosed block (named)", label unclosed block (named)) pins the branch against a hand-written synthetic message containing the literal string Expecting 'CLOSE_BLOCK', so the harness stays green while the branch never fires against real output -- the marketer sees the generic "Parse error ... check your {{…}} tags for typos or missing braces" message instead of the specific "unclosed {{#if}} block -- add a matching {{/if}}." wording for every real unclosed block. Also means the EOF-style message carries no {{token}} substring at all, so TASK-040's attributeTemplateError correctly (per its own conservative design) falls back to the neutral 'Template' prefix for this case rather than the field-specific one -- not an attribution bug, but it means the field name is never shown for the single most common template-authoring mistake (forgetting a closing tag).
- **suggested_action:** Update the CLOSE_BLOCK branch's condition to also match /Expecting .*OPEN_ENDBLOCK/ (or replace it outright, since CLOSE_BLOCK may be genuinely dead), and re-capture the HUMANIZE_FIXTURES synthetic message from a real captured error rather than a hand-written guess. Re-verify live for if/each/equals/with and any custom block helpers in use.
- **resolved_by:** 

## FIND-SPRINT-010-25
- **source:** TASK-040 (verifier)
- **type:** bug
- **severity:** medium
- **status:** open
- **location:** index.html:2237 (humanizeTemplateError's render-time fallback return)
- **description:** The render-time fallback branch (`return \`${field}: \` + message.split('\n')[0];`) forwards the library's first line verbatim, so a Handlebars *lexical* error reaches the banner raw, complete with a line number that points at compiled HTML the marketer never sees. Reproduced live in headless Chromium at HEAD: typing `{{{{raw}}}}x` into the CTA microcopy field yields the banner `Template: Lexical error on line 201. Unrecognized text.` — "Lexical error", "Unrecognized text" and "line 201" are all raw library output, which is exactly what CLAUDE.md's humanization convention forbids ("Line numbers that refer to compiled HTML the marketer never sees must be stripped"). Pre-existing, not introduced by TASK-040: the same input on the pre-task build (2164178) produces `Body copy: Lexical error on line 201. Unrecognized text.`, i.e. only the prefix changed. The branch above it (`/^Parse error/i`) already strips the line number for parse errors; lexical errors take a different message prefix and fall past every pattern-match to the passthrough. The neighbouring `humanizePromoError` (index.html:4454) carries the comment "Do not interpolate e.message — per CLAUDE.md, nothing raw reaches", so the repo has the correct posture one function away.
- **suggested_action:** Add a `/^Lexical error/i` branch mapping to a plain-English message (e.g. `${field}: template syntax error — check your {{…}} and {{{{…}}}} tags for stray or unmatched braces.`), or make the final fallback strip any `on line N`/`line N` fragment before emitting. Add a HUMANIZE_FIXTURES row whose `input` is the real captured message `Lexical error on line 201. Unrecognized text.\n...rgin:0;">{{{{raw}}}}x</p></div>       \n-----------------------^` so the branch is pinned against real output rather than a synthetic string.
- **resolved_by:** 

## FIND-SPRINT-010-26
- **source:** TASK-040 (verifier)
- **type:** claude-md
- **severity:** medium
- **status:** open
- **description:** Nothing in this repo's conventions requires that a fixture (or an acceptance criterion) which quotes an exact library error string be *captured from a live run* rather than hand-written, and the cost of that gap is now visible three ways in one function. (1) The pre-existing "unclosed block (named)" HUMANIZE_FIXTURES row pins a hand-written `Expecting 'CLOSE_BLOCK', got 'EOF'` message; independently swept 20 malformed-template shapes through `Handlebars.compile` in the shipped 4.7.8 build and *none* produces `CLOSE_BLOCK`, so the row has been green over the branch's entire life while the branch never fired (this is FIND-SPRINT-010-24). (2) TASK-040's plan then wrote AC#7 around that same impossible string ("The #warn banner ... reads 'CTA microcopy: unclosed {{#if}} block — add a matching {{/if}}.'"), producing an acceptance criterion no correct implementation could ever satisfy and costing the executor a live-debugging cycle to discover it. (3) TASK-040's new AC#6 fixture repeats the pattern — a second hand-written CLOSE_BLOCK message, green, grading an unreachable path (it does still pin field threading, which is why it is not worthless). The same task's *other* live discovery — that `\s` in the needle regex walks across the caret line — was only caught because the executor ran the real thing.
- **suggested_action:** Add a bullet to CODE-PATTERNS.md's Documentation Conventions (or CLAUDE.md Conventions): any fixture `input` or acceptance-criterion string that reproduces third-party library output must be captured from a live run and the capture method named in a comment beside it; hand-written approximations of library messages are not evidence that the branch they exercise is reachable. Planners should not quote an expected user-facing string in an AC unless it was observed, or should phrase the AC as "the banner names the field" rather than pinning exact wording.
- **resolved_by:** 

## FIND-SPRINT-010-27
- **source:** TASK-040 (verifier)
- **type:** claude-md
- **severity:** medium
- **status:** open
- **location:** .soloflow/active/plans/TASK-040-plan.md (Implementation step 3 vs. Hardest Decision)
- **description:** The TASK-040 plan states its central design contract twice, in two places, with opposite meanings, and the acceptance criteria pin neither. Implementation step 3 says "Walk `TEMPLATE_ERROR_SOURCES` in order; return the first `label` whose `text()` contains the needle." The Hardest Decision section says "every uncertain case — escaped entities, a token split by formatting, **a token present in two fields** — returns `'Template'` rather than guessing." Those two sentences prescribe different behaviour for the multi-field case, and the executor (reasonably) implemented the step-3 version, which produces the wrong-field attribution the task's own Objective calls "worse than one that names none". Compounding it, step 7 / AC#7 prescribed only *single-field* live checks (microcopy, preheader, split-token), so the one scenario where the two halves of the plan disagree was never exercised, and the Rejected Alternatives section's stated mind-changing trigger ("Would change my mind if step 7 shows attribution landing on the wrong field in any realistic case") could not fire.
- **suggested_action:** Add a planning convention: when a plan states a design contract in prose (Hardest Decision / Rejected Alternatives), each clause of that contract must have either a matching implementation step or an acceptance criterion, and the live-verification step must include at least one scenario per clause. A plan-authoring self-check ("does any implementation step contradict the design contract?") would have caught this one on read.
- **resolved_by:** 

## FIND-SPRINT-010-28
- **source:** TASK-040 (code-reviewer)
- **type:** improvement
- **severity:** medium
- **status:** open
- **location:** index.html:2141 (TEMPLATE_ERROR_SOURCES), index.html:1881 (ctaText into mj-button), index.html:1981 (promo headline into buildPromoJsonLd), README.md:103
- **description:** `TEMPLATE_ERROR_SOURCES` covers five fields, but they are not the only fields whose text reaches `Handlebars.compile` in `applyTestData`. `applyTestData` compiles the *entire* rendered document, so every user-editable string that survives into the compiled HTML is token-bearing in practice. `escapeHtml` escapes `& < > " '` and leaves `{` and `}` untouched, so a `{{#if foo}}` typed into **Button text** (`els.ctaText`, escaped into `mj-button` at index.html:1881) or into **Promo headline / body / URL** (`buildPromoJsonLd`, index.html:1981, emitted into an `mj-raw` JSON-LD `<script>`) throws the same parse error. Behaviour is safe — no source's `text()` contains the needle, `hits.length === 0`, and attribution correctly declines to the neutral `Template:` prefix — so this is a coverage gap, not a misattribution bug. Two artifacts of TASK-040 nevertheless assert a completeness that does not hold: the new harness config row is described as guarding "a new token-bearing input (e.g. a *future* field) shipping without an attribution entry" when several such fields already exist today, and README.md:103's enumeration ("any field with `{{tokens}}` — preheader, CTA microcopy, CTA destination, or body copy") reads as the exhaustive set, so a marketer with a broken token in Button text is told the banner does not apply to them.
- **suggested_action:** Decide the scope explicitly, then make code and docs agree. Either (a) add `Button text` (`() => els.ctaText.value`) and the three promo inputs to `TEMPLATE_ERROR_SOURCES`, bump the config row's `length === 5` to the new count, and extend README.md:103's enumeration; or (b) keep the five deliberately and reword the config row's `description` and the README enumeration to say these are the five fields attribution *covers* rather than the only fields that can carry tokens. Option (b) is the cheaper honest fix if the promo/JSON-LD fields are not considered marketer-authored token surfaces.
- **resolved_by:** 

## FIND-SPRINT-010-29
- **source:** TASK-040 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** resolved
- **location:** index.html:2143, 2145, 2146 (TEMPLATE_ERROR_SOURCES Quill entries)
- **description:** The three Quill entries each hand-roll the identical haystack expression `quill.root.innerHTML + '\n' + quill.getText()`. The concatenation is not self-explanatory — it exists so a needle can match either the entity-escaped HTML form or the plain-text form of a token — and its meaning currently lives only in the comment block above the table, four lines away from the first use. A fourth Quill-backed field would copy the expression a fourth time, and a maintainer who "simplified" one of the three to just `getText()` would silently narrow attribution for that field only, with no harness row to catch it (the config row checks labels and length, not `text()` behaviour). No existing helper covers this: `hasRichHtml` (index.html:4781) takes `root.innerHTML` and `plainTextLength` (index.html:4580) takes `getText()`, but neither returns a combined search haystack.
- **suggested_action:** Extract a one-line `quillSearchText(quill)` beside `TEMPLATE_ERROR_SOURCES` returning `quill.root.innerHTML + '\n' + quill.getText()`, carrying the "either representation of the needle can match" rationale as its own comment, and call it from the three entries. Low priority — three inline copies in a declarative table is not yet painful.
- **resolved_by:** TASK-070 (quillSearchText)

## FIND-SPRINT-010-30
- **source:** TASK-042 (executor)
- **type:** bug
- **severity:** low
- **status:** open
- **location:** index.html:3812 (the anchor-drift guard's per-needle check, prodSrc.includes(needle))
- **description:** The anchor-drift guard (Section 16, both before and after TASK-042) matches every doc needle with plain substring .includes(), not a word-boundary or exact-token match. Confirmed live via a deliberate-breakage probe during TASK-042: renaming index.html's function autoLinkPhones( to function autoLinkPhones_x( (declaration only, call site left as-is so richTextToMjText throws every call) left the CODE-PATTERNS.md needle function autoLinkPhones (no trailing paren, as documented) still resolving in prodSrc and the harness row green, because the old identifier is a literal prefix of the new one. A full rename with no shared substring (autoLinkPhones -> linkifyPhoneRuns) correctly reddened exactly one row (CODE-PATTERNS.md -> function autoLinkPhones), confirming the mechanism otherwise works. This is orthogonal to and pre-dates TASK-042's production-vs-harness/comment scoping fix -- it is a separate, narrower gap in the same guard: a rename that appends a suffix to a documented identifier (or that only changes an argument list after an un-parenthesized needle) can silently escape drift detection.
- **suggested_action:** When capturing a needle that is a bare function/const name with no trailing paren, or otherwise likely to be a prefix of a plausible rename, consider requiring a non-identifier character (or end-of-match) immediately after the needle -- e.g. a small regex-based resolve check for identifier-shaped needles instead of plain .includes(). Low priority: the vast majority of documented needles already include a paren, quote, or other punctuation that closes off the identifier.
- **resolved_by:** 

## FIND-SPRINT-010-31
- **source:** TASK-042 (verifier)
- **type:** bug
- **severity:** medium
- **status:** open
- **location:** index.html:3755 (the `boundsOk` expression) and index.html:3771 (the bounds row's `description`)
- **description:** The `&& src.slice(hStart, hEnd).endsWith('}')` conjunct added to `boundsOk` is tautological -- it can never evaluate false when the three preceding conjuncts hold. `hEnd` is defined as `src.indexOf('\n}', hDecl) + 2`, so whenever `hEndRel !== -1` the byte at `hEnd - 1` is by construction the `}` of that `\n}` match, and whenever `hEndRel === -1` the guard short-circuits at `hEnd > hStart` (`hEnd` is `-1`). Verified by exhaustive case analysis in node: no input exists where the earlier conjuncts pass and `endsWith('}')` fails. The bounds row's `description` nevertheless advertises the check as live -- "A FAIL here means the slice bounds broke -- the start anchor moved, the harness collapsed under 20000 chars, **or its body no longer ends where expected**" -- so the repo's own doc-integrity gate overstates its coverage in the one row whose whole purpose is to be trusted. The residual gap this leaves is exactly the one TASK-042's plan flagged in its Lowest-Confidence Area: a boundary that lands *early* (a future edit introduces a column-0 `}` inside `renderTestHarness`, e.g. a template literal or a reformatted nested object) still produces `boundsOk === true` as long as the truncated slice clears 20000 chars, leaving a sliver of harness code inside `prodSrc` and silently re-opening FIND-SPRINT-009-24 for whatever needles that sliver contains. The plan prescribed a two-part tightening ("assert that `harnessSrc` ends with the closing brace **and contains the last section's heading text**"); only the inert half shipped. Not a regression -- probe (a) confirms the 20000 floor catches a boundary that collapses (a typo'd start anchor reddened the bounds row plus both sentinels at 10288 chars) -- but the row does not check what it says it checks.
- **suggested_action:** Replace the tautological conjunct with the discriminating half of the plan's suggestion: assert `harnessSrc.includes('Harness renderer self-check')` (or whatever literal identifies the harness's last section), which is false for any boundary that lands early. Then correct the row's `description` so each clause names a condition the expression actually tests.
- **resolved_by:** 

## FIND-SPRINT-010-32
- **source:** TASK-042 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** .soloflow/active/findings/SPRINT-010-findings.md (FIND-SPRINT-010-30, `suggested_action` and `severity`)
- **description:** FIND-SPRINT-010-30's closing justification for `severity: low` -- "the vast majority of documented needles already include a paren, quote, or other punctuation that closes off the identifier" -- is inverted. Enumerated the live needle set the guard builds from the four ANCHOR_DOCS: of 30 unique needles, **22 end in an identifier character** (`LINK_SCHEME_ALLOWLIST`, `const templates`, `function wireSegControl`, `function autoLinkPhones`, `function createModuleToggle`, `.seg-body`, `const BULLET_PREFIX`, ... ) and only 8 are closed off by punctuation (`wireSegControl(`, `createModuleToggle('`, the four `id="..."` needles, `a[data-link-type="phone"]`, `a:not([data-autolinked]):not([data-link-type="phone"])`). So ~73% of the guard's needles -- not a minority -- are vulnerable to a suffix-append rename escaping detection, including `.seg-body` (a rename to `.seg-body-inner` would keep the row green). The described mechanism and the reproduction in FIND-SPRINT-010-30 are correct; only the scope estimate and the severity that rests on it are wrong.
- **suggested_action:** Correct the count in FIND-SPRINT-010-30's `suggested_action` and reconsider `severity: low` -> `medium`: the anchor-drift guard is the repo's only automated protection against doc drift, and a suffix-append rename (`autoLinkPhones` -> `autoLinkPhonesV2`, `.seg-body` -> `.seg-body-inner`) is an ordinary refactor shape, not an exotic one. The fix itself stays cheap -- require a non-identifier character or end-of-string after any identifier-shaped needle.
- **resolved_by:** 

## FIND-SPRINT-010-33
- **source:** TASK-042 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** .soloflow/active/findings/SPRINT-010-findings.md (FIND-SPRINT-010-4, `suggested_action`)
- **description:** FIND-SPRINT-010-4 (TASK-035 verifier) asks that the CODE-PATTERNS.md "Harness section renderers" Location bullet be rewritten so each of `renderHarnessRows`, `harnessSection` and `renderPredicateFixtures` "carries its own `grep` prefix". TASK-042 makes that action actively harmful: all three are declared inside `renderTestHarness`'s body, which is now sliced out of `prodSrc` before any needle is checked, so each new anchor would have **zero** production occurrences and would FAIL the drift guard by design. The finding's underlying *observation* is still live and correctly left `status: open` -- the entry names three functions and none of them is individually anchored, so renaming `harnessSection` leaves the prose pointing at nothing while the guard stays green -- but the prescribed remedy is now foreclosed by the policy TASK-042 established ("doc anchors must point at production code; harness internals are documented in prose and anchored via the harness entry point"). Left as-is, a compounder acting on the `suggested_action` verbatim would push CODE-PATTERNS.md's anchor count from 29 to 31 and turn two harness rows red.
- **suggested_action:** Re-scope FIND-SPRINT-010-4's `suggested_action` to the remedies TASK-042 leaves available -- e.g. an occurrence floor in `PROD_NEEDLE_FLOORS`-style form for the harness entry point, or a harness fixture that asserts the three helper names still exist inside `harnessSrc` (which the split already computes) -- and note explicitly that per-helper `grep` anchors are prohibited.
- **resolved_by:** 

## FIND-SPRINT-010-34
- **source:** TASK-042 (verifier)
- **type:** anti-pattern
- **severity:** low
- **status:** open
- **location:** index.html:995 (`// TEMPLATE CONFIGS — edit brand assets here.`), README.md (the anchor that points at it), index.html:3696 (the guard's replacement header comment)
- **description:** After the split, the README needle `TEMPLATE CONFIGS` has exactly one surviving production occurrence and it is a **JS section-banner comment**, not code (`countIn(prodSrc, 'TEMPLATE CONFIGS') === 1`, at index.html:995; its second whole-file occurrence is inside the top-of-file HTML comment and is now stripped). It is the only one of the 30 needles with no non-comment production home -- every other needle resolves at a declaration, a call site, a CSS rule or a static-markup `id=`. That makes it a live instance of the residual case the guard's own new header comment names as the rule that survives: "never write a needle literal in a PRODUCTION comment or string OUTSIDE this function -- that would match itself in prodSrc and pass forever regardless of the real code." Deleting or renaming `const templates` while leaving the banner comment in place would keep README's row green -- the same vacuous-pass shape FIND-SPRINT-009-24 closed for the harness body and HTML comments, one layer out. Pre-existing (the plan's pre-flight explicitly classified this occurrence as production and accepted it), and low-impact because `const templates` is separately anchored by three docs, so the *object* is covered even though the banner is not.
- **suggested_action:** Either re-point README's anchor at `const templates` (already an anchor from three docs, so no new needle) and drop `TEMPLATE CONFIGS`, or extend the comment strip to line comments whose content is a bare section banner. Prefer the first -- it removes the last comment-only anchor without adding matching machinery. If neither, add a sentence to the guard's header comment acknowledging that JS `//` comments are *not* stripped, so a reader does not infer that all comments are excluded.
- **resolved_by:** 

## FIND-SPRINT-010-35
- **source:** TASK-042 (code-reviewer)
- **type:** anti-pattern
- **severity:** medium
- **status:** open
- **location:** index.html:3774-3784 (both "Split proven" sentinel fixtures)
- **description:** Both sentinels take the shape `src.includes(LITERAL) && !prodSrc.includes(LITERAL)`, and each spells `LITERAL` twice inside its own `check` plus once more inside its own `description` -- all three occurrences living inside `renderTestHarness`'s body. That makes the `src.includes(...)` half of each conjunction self-satisfying. Verified counts today: `__harnessProbeA` appears 4 times (3198, 3201 in `MODULE_TOGGLE_FIXTURES`; 3776, 3777 in the sentinel itself) and `RUNTIME-EXTENDED CONTAINER` appears 3 times (768 in the preview-header HTML comment; 3782, 3783 in the sentinel itself). Consequence: if the `MODULE_TOGGLE_FIXTURES` probes are renamed, or the preview-header HTML comment at index.html:768 is deleted or reworded, the corresponding row still reads PASS -- `src` still carries the literal via the sentinel's own text while `prodSrc` does not -- so the row silently stops proving anything about the thing it names. The headline job of both rows survives (a no-op split puts the harness literals *into* prodSrc, so the `!prodSrc.includes` half correctly reddens, which is what the verifier's mutation testing exercised); only the "the fixture I depend on still exists" alarm is lost. Separately, both `description` strings are now factually wrong about this: `__harnessProbeA` is described as existing "only inside this function's own MODULE_TOGGLE_FIXTURES scratch config" and `RUNTIME-EXTENDED CONTAINER` as occurring "exactly once, inside the preview-header HTML comment, and nowhere else". The plan's step 4 prescribed these exact check expressions, so this is plan-inherited rather than executor error -- but the plan's own descriptions claimed "A FAIL means the exclusion is a no-op, *or the probe was renamed*", and the rename arm does not hold as implemented. This is the FIND-SPRINT-009-24 vacuous-pass shape reappearing one layer up, inside the very rows added to prove it was closed.
- **suggested_action:** Pin counts instead of presence, using the `countIn` helper the split already defines: e.g. `countIn(src, '__harnessProbeA') > 2 && !prodSrc.includes('__harnessProbeA')` and `countIn(src, 'RUNTIME-EXTENDED CONTAINER') > 2 && !prodSrc.includes(...)`, so deleting the underlying fixture/comment drops the count to the sentinel's own self-references and reddens the row. Whatever the fix, correct both `description` strings -- as written they assert occurrence counts that the fixtures themselves falsify, in a guard whose entire purpose is preventing docs from asserting things the code no longer supports. Do not string-splice the literals to dodge self-matching; the plan explicitly rejected that as worse than the problem.
- **resolved_by:** 

## FIND-SPRINT-010-36
- **source:** TASK-042 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:3823-3831 (`PROD_NEEDLE_FLOORS` loop)
- **description:** `PROD_NEEDLE_FLOORS` is a table keyed by needle and iterated with `Object.entries(...)`, i.e. built to hold more than one entry, and its row `description` is explicitly written to guide pruning ("remove this table entry"). But the `description` string inside that loop is hard-coded to the single current entry: "Four production callers are expected for this needle: CTA, Promo, Test data, and Dark mode." A second entry added to the table would silently inherit a description naming `createModuleToggle`'s four call sites, which would be wrong for it. That is exactly the doc-drift class Section 16 exists to catch, in a string the guard cannot check.
- **suggested_action:** Make the table value carry its own rationale instead of a bare number -- e.g. `{ "createModuleToggle('": { floor: 4, why: 'CTA, Promo, Test data and Dark mode' } }` -- and interpolate `why` into the description; or, if the table is meant to stay single-entry, say so in the comment above it so the next author knows the description must be generalized before adding a second key.
- **resolved_by:** 

## FIND-SPRINT-010-37
- **source:** TASK-042 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:3737-3759 (the prodSrc build), relative to the `try {` at index.html:3764
- **description:** The whole prodSrc build -- `hDecl`/`hStart`/`hEndRel`/`hEnd`, `boundsOk`, the two slices, the comment-strip `replace`, and `countIn` -- sits between the fetch stage's `catch`-and-`return` and the row-building `try`. It is therefore inside the async IIFE but outside both error boundaries, so a throw there becomes an unhandled rejection and the section renders heading-only, which the comment at index.html:3761-3763 explicitly identifies as the failure mode that try/catch exists to prevent ("reading as 'nothing to check' instead of FAIL"). Nothing in the block can actually throw today -- `sources['index.html']` is guaranteed to be a string on this path because the fetch `catch` returns -- so this is latent, not live. It is worth recording because TASK-042's plan reasoned the opposite way in its Test Strategy ("the section additionally has its own row-building try/catch ... so a throw in step 2's split code surfaces as a visible FAIL rather than a heading-only section"), which is false for the placement the plan itself prescribed. A future edit that adds parsing, a second regex, or a stricter bounds computation to this block would land outside the guard on the strength of that stale reasoning.
- **suggested_action:** Move the prodSrc build inside the existing `try` (nothing below it depends on those bindings before the `try` opens), or add a one-line comment stating that the block is deliberately outside it because `src` is guaranteed non-null here and no statement can throw. Prefer moving it -- it costs one indent level and removes the caveat entirely.
- **resolved_by:** 

## FIND-SPRINT-010-38
- **source:** SPRINT-010 (sprint-code-reviewer)
- **type:** bug
- **severity:** medium
- **status:** open
- **location:** index.html:2144 (TEMPLATE_ERROR_SOURCES 'CTA destination' entry), index.html:1525 (buildLinkHref), README.md:103
- **description:** The 'CTA destination' attribution entry cannot fire in the mode the field is actually used in, because the app supplies the braces the needle needs. buildLinkHref returns the value verbatim when it has an http(s) prefix and otherwise wraps it as a token, so with the URL-variable segment active the field holds a bare name (eligibilityLink) while the compiled document holds {{eligibilityLink}}; the entry's text() returns els.ctaDestination.value, which never contains a double open brace. attributeTemplateError's needle always starts with one, so text.includes(needle) is false for every value the field normally carries. Verified in node against the shipped regex: 'foo{{bar' typed into the field compiles to '{{foo{{bar}}' and yields needle '{{foo', which the field value 'foo{{bar' does not contain (0 hits, so the neutral 'Template' prefix); '{{foo}}' typed into the field compiles to the raw block '{{{{foo}}}}' and yields a bare '{{' needle, declined by the word-character guard. The one shape that does attribute is a full 'https://x.com/?id={{Client.Id' URL typed into the URL-variable field, which buildLinkHref passes through verbatim -- an undocumented escape hatch, not the field's labelled use. In its normal mode the entry's only live effect is the opposite of its purpose: a valid token sitting in that field counts as a second hit and pushes a needle broken elsewhere into a decline. README.md:103, the TASK-040 CHANGELOG entry, and the new harness config row ('TEMPLATE_ERROR_SOURCES covers exactly 5 fields') all present it as a first-class attributable field.
- **suggested_action:** Decide whether CTA destination is attributable at all, then make code and docs agree. If yes: have the entry's text() return what the field contributes to the compiled document rather than its raw value -- '() => buildCtaHref()' (grep `function buildCtaHref`) yields the brace-wrapped token and matches a brace-carrying needle. If no: drop the entry, lower the config row's 'length === 5' to 4, and remove 'CTA destination' from README.md:103's enumeration. Either way add a harness fixture driven by the real value shape (a bare variable name run through buildCtaHref, not a hand-written token string), so the entry is pinned against what the field actually holds. Coordinate with FIND-SPRINT-010-28, which is the inverse problem (token-bearing fields missing from this table) and edits the same config row and the same README line.
- **resolved_by:** 









Suspected tasks: TASK-040

## FIND-SPRINT-010-39
- **source:** SPRINT-010 (sprint-code-reviewer)
- **type:** improvement
- **severity:** medium
- **status:** open
- **location:** CODE-PATTERNS.md:68, README.md:103, CHANGELOG.md (2026-08-24 TASK-040 entry)
- **description:** The same unfixed defect (FIND-SPRINT-010-24, the unreachable CLOSE_BLOCK branch) is now described in the present tense in three checked-in docs, in three different phrasings, with one tracking ID between them. CODE-PATTERNS.md:68: 'a real unclosed block in the browser is EOF-shaped with no token and currently surfaces as the generic ... message ... pending FIND-SPRINT-010-24'. README.md:103: 'an unclosed {{#...}} block currently surfaces as the same generic message below rather than a block-specific one' -- no ID. CHANGELOG.md's TASK-040 entry: 'Also discovered live (logged as a separate finding, not fixed here -- out of this task's scope)' -- no ID. None of the three is anchored, and CODE-PATTERNS.md's own Documentation Conventions bullet states the drift guard checks anchor resolution only, so whoever closes FIND-24 gets no signal that three prose sites went stale; the CHANGELOG one sits inside an append-only historical entry nobody revisits, where a present-tense 'this is still broken' claim does not belong at all. Related and only visible in aggregate: this sprint introduced SoloFlow finding IDs into CODE-PATTERNS.md for the first time -- 0 occurrences at base_sha, 3 at HEAD (line 68 by TASK-040, lines 98 and 117 by TASK-042), extending a habit that previously lived only in index.html harness comments -- with no convention saying whether a repo doc may cite a .soloflow identifier whose path changes when the sprint archives.
- **suggested_action:** Pick one home for a known-defect caveat and make the others defer to it. Concretely: keep the caveat in CODE-PATTERNS.md (maintainer-facing), delete the present-tense clause from the CHANGELOG entry (a historical record should say what shipped, not what is still broken), and either reduce README.md:103's clause to the observable behavior without the 'currently' framing or add the same FIND ID so every live site is reachable by one grep. Then append to FIND-SPRINT-010-24's suggested_action a list of every doc site that must be updated when the branch is fixed. Separately, decide as a convention whether repo docs may cite .soloflow finding IDs at all; if yes, state where they resolve after archive (.soloflow/archive/findings/), since the path in the citation is not the path they end up at.
- **resolved_by:** 








Suspected tasks: TASK-040, TASK-042

## FIND-SPRINT-010-40
- **source:** SPRINT-010 (sprint-code-reviewer)
- **type:** improvement
- **severity:** medium
- **status:** open
- **location:** index.html:2510-2528 vs CODE-PATTERNS.md:100; index.html:2153-2172 vs CODE-PATTERNS.md:70 and :72; index.html:1575-1607 vs CODE-PATTERNS.md:24-26
- **description:** Stating a helper's contract twice -- once in a long inline comment block, once near-verbatim in a CODE-PATTERNS.md entry -- became this sprint's default across three tasks that could not see each other's choice. TASK-035: renderHarnessRows' 19-line comment and the new 'Harness section renderers' entry both state the run(fixture) result shape, the try/catch containment guarantee (the clause 'instead of aborting the whole harness render and blanking every section after it' appears in both word for word), and the opts.json rationale. TASK-040: attributeTemplateError's comment block and the entry's Attribution and Gotcha bullets both state 'deliberately biased toward giving up', the same four decline cases, and the same caret-line needle gotcha. TASK-039: already logged as FIND-SPRINT-010-23 for stripQuillEmptyParagraphs, which is the third instance of one pattern rather than a one-off. Scale check: 285 of the 737 lines this sprint added to index.html (39%) are pure // comment lines. Nothing says which copy is canonical, both must be edited together, and the anchor-drift guard checks neither for agreement -- it only checks that the anchor resolves.
- **suggested_action:** Add one Documentation Conventions bullet deciding the split: the inline comment owns *why* (the live-reproduction evidence, the rejected alternative, the browser quirk being worked around) and the CODE-PATTERNS.md entry owns *how to call it* (shape, signature, gotchas), with neither restating the other's half. Then apply it to the three helpers above in a single pass -- FIND-SPRINT-010-23 already asks for the stripQuillEmptyParagraphs half and FIND-SPRINT-010-9 already rewrites the harness-renderer bullet, so fold all three into one edit rather than three.
- **resolved_by:** 







Suspected tasks: TASK-035, TASK-039, TASK-040

## FIND-SPRINT-010-41
- **source:** SPRINT-010 (sprint-code-reviewer)
- **type:** improvement
- **severity:** medium
- **status:** open
- **location:** index.html:2599-2602 (Section 1 run callback), index.html:2280 and :2291 (HUMANIZE_FIXTURES field keys), CODE-PATTERNS.md:99
- **description:** TASK-040 gave HUMANIZE_FIXTURES a second input dimension -- a 'field' key threaded into the call as humanizeTemplateError(fixture.input, fixture.field) -- but the Section 1 run callback returns only { actual, pass }, so the value that decides the expected prefix is never rendered. Two rows are affected: 'field threading -- CTA microcopy attribution' displays Input as a Handlebars parse error and Expected pattern as 'CTA microcopy: unclosed {{#if}} block' with nothing on screen explaining where 'CTA microcopy' came from, and the older 'fallback / render-time error' row silently gained field: 'Body copy' so its long-standing 'Body copy: TypeError' expectation keeps passing after the prefix stopped being hard-coded. TASK-035 added the fields escape hatch earlier in this same sprint for exactly this case, and the canonical use sits one section away at index.html:3501 -- fields: [['opts', fixture.opts]] -- where opts is likewise an input that never appears in actual. CODE-PATTERNS.md:99's documented fixture shape for renderHarnessRows does not list 'field' either, so the documented shape and the live fixtures have already diverged within one sprint of the shape being written.
- **suggested_action:** Return fields: [['field', fixture.field || '(none)']] from the Section 1 callback so both rows show the second input they were graded against, and add an optional 'field' to the fixture shape in CODE-PATTERNS.md's 'Harness section renderers' entry. Display-only; no assertion changes. Fold into the same commit as FIND-SPRINT-010-9 (which rewrites that same shape bullet) and FIND-SPRINT-010-10 (same class of omission in the Section 2 and Section 4 callbacks) so all three land together.
- **resolved_by:** 






Suspected tasks: TASK-035, TASK-040

## FIND-SPRINT-010-42
- **source:** SPRINT-010 (sprint-code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** index.html — LINK_SANITIZE_FIXTURES (13 new labels), HUMANIZE_FIXTURES (2 new labels), Section 16's 3 new labels, vs RICHTEXT_PARITY_FIXTURES / HAS_RICH_HTML_FIXTURES / MICROCOPY_BLOCK_FIXTURES (9 new labels)
- **description:** The sprint added 28 fixture labels and tagged their provenance two different ways, split cleanly along task lines. TASK-037/038/039 suffix every new label with the originating task -- 'Byte-parity: Quill-stamped manual phone link loses target/rel (TASK-037)', 'hasRichHtml armed cursor artifact, <em> wrapper === false (TASK-039)' -- and one row also carries a finding ID, '... (TASK-039, FIND-SPRINT-010-19)'. TASK-036's thirteen LINK_SANITIZE_FIXTURES labels, TASK-040's two HUMANIZE_FIXTURES labels plus its config row, and TASK-042's three Section 16 labels carry no provenance at all; those two tasks instead put the task ID in the section's '// --- Section N ---' comment. The base already mixed both styles (e.g. '... (FIND-SPRINT-008-15)'), so this widens existing drift rather than creating it, but the label is the only string a reader sees in the rendered harness, and CODE-PATTERNS.md's 'Harness section renderers' entry -- written this sprint and otherwise prescriptive about fixture shape, opts and gotchas -- says nothing about labels.
- **suggested_action:** Pick one rule and record it in CODE-PATTERNS.md's 'Harness section renderers' entry. Recommended: the label describes only what the row checks; provenance (TASK / FIND IDs) lives in the section comment or in the fixture's description field, which is where a reader looking for rationale already goes. Do not retrofit existing labels wholesale -- the byte-parity sections pin expected literals, not labels, so label edits are safe but churny; apply the rule to new fixtures and clean up opportunistically.
- **resolved_by:** 





Suspected tasks: TASK-036, TASK-037, TASK-038, TASK-039, TASK-040, TASK-042

## FIND-SPRINT-010-43
- **source:** SPRINT-010 (sprint-code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** ARCHITECTURE.md:32 (the un-sandboxed preview iframe threat-model paragraph)
- **description:** TASK-036 updated ARCHITECTURE.md's Quill-editors bullet (line 25) to describe the new scheme allowlist but left the threat-model paragraph seven lines below it untouched -- and that paragraph is the one describing the exact exposure the task closed: 'The preview <iframe> ... is deliberately not sandboxed: it is same-origin with the host page and executes the link-click <script> that withPreviewLinkHandler injects. Any code writing into its HTML must assume that threat model -- see injectPreviewStyle in CODE-PATTERNS.md.' The sprint's only security change added a boundary directly upstream of that handler (PassthroughLink.sanitize now rejects non-allowlisted schemes to '#' precisely so PREVIEW_LINK_HANDLER cannot window.open a javascript: href, as the CHANGELOG entry states), yet the paragraph a reader consults for the app's threat model still points only at injectPreviewStyle. FIND-SPRINT-010-12 documents the residual hole in that same path (a value with a leading double-brace bypasses the allowlist and reaches window.open), which makes this paragraph the natural single home for both the mitigation and its known gap.
- **suggested_action:** Add one sentence to ARCHITECTURE.md:32 naming the link-scheme allowlist (grep `LINK_SCHEME_ALLOWLIST`) as the boundary that keeps a non-allowlisted href out of PREVIEW_LINK_HANDLER's window.open, and stating that it is the editor-side boundary only -- anything else written into the iframe still has to assume the un-sandboxed model. Fold into whichever change closes FIND-SPRINT-010-12, which is the residual in the same path and will want the same sentence updated.
- **resolved_by:** 




Suspected tasks: TASK-036

## FIND-SPRINT-010-44
- **source:** TASK-042 (verifier)
- **type:** bug
- **severity:** low
- **status:** resolved
- **location:** index.html:1562 (`PHONE_REGEX` leading boundary); mirrored at EmailBuilder-Mac/index.html:1562
- **description:** The TASK-042 plan's root-cause note says a leading `\b` "requires the match to start on a word character" (the shipped comment at index.html:1559-1561 repeats it). That is only half of `\b`'s contract: `\b` asserts a word/non-word transition in *either* direction, so it also succeeded at a position whose preceding character is a word character and whose next character is not. `(?<!\w)` is therefore not a strict superset of `\b` — it is strictly narrower in exactly one shape: a `(`- or `+`-prefixed number that directly abuts a word character with no separator. Measured with a node probe against both patterns: `Phone(555) 123-4567` matched `(555) 123-4567` at index 5 under the old regex and now matches `555) 123-4567` at index 6; `Tel+1-555-123-4567` matched `+1-555-123-4567` at index 3 and now matches `1-555-123-4567` at index 4, degrading the href from `tel:+15551234567` to `tel:15551234567`. That is the same orphaned-`(`/`+` defect TASK-042 set out to remove, reintroduced for copy that omits the space before the number. This is not an acceptance-criteria failure — all six of the plan's required probe rows pass, no new false positive appears, and the shipped pattern is byte-for-byte what plan step 1 prescribed — but the fix is narrower than the commit message and CHANGELOG entry imply.
- **suggested_action:** Widen the boundary to the union of both assertions: `/(?:\b|(?<!\w))(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/g`. Verified in a node probe — it returns the plan's required match string and start index for all six required rows, additionally keeps `Phone(555) 123-4567` → `(555) 123-4567`@5 and `Tel+1-555-123-4567` → `+1-555-123-4567`@3, and still rejects `Ref x555-123-4567 here.`, `Order 4567890123 shipped.` and the out-of-scope `Call (555)123-4567 now.` no-separator case. Add the two abutting inputs as RICHTEXT_PARITY_FIXTURES rows in the same change, and correct the comment's characterisation of `\b`.
- **resolved_by:** TASK-042

## FIND-SPRINT-010-45
- **source:** TASK-042 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:1562 and index.html:3994 (the two lookbehind regex literals); README.md (setup section), EmailBuilder-Mac/README.txt
- **description:** `PHONE_REGEX` now uses a negative lookbehind. Lookbehind is ES2018 and did not ship in Safari until 16.4 (March 2023). Because both uses are regex *literals* inside the single `<script type="module">`, an engine without lookbehind fails the module at parse time — the entire app renders blank rather than the phone auto-linker degrading gracefully. This floor is pre-existing, not introduced by TASK-042: the `(?<!\{)` literal at index.html:3994 is already present at `2601e79^` (verified), so this task adds a second use rather than a new constraint. The Mac bundle makes it slightly more reachable: `EmailBuilder-Mac/Email Builder.command` ends with `open "http://127.0.0.1:8080/"`, which hands the app to the user's macOS default browser — Safari unless they changed it. Neither README.md nor EmailBuilder-Mac/README.txt states a minimum browser version anywhere.
- **suggested_action:** Add one line to README.md's setup section and to EmailBuilder-Mac/README.txt naming the floor (Chrome/Edge 62+, Firefox 78+, Safari 16.4+) and the reason (regex lookbehind in a module-scoped literal fails the whole script, not just the feature). Optionally add a harness row that builds both patterns via `new RegExp(...)` inside a try/catch so the capability is asserted somewhere visible instead of only implied.
- **resolved_by:** 

## FIND-SPRINT-010-46
- **source:** TASK-042 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** resolved
- **location:** CHANGELOG.md:6 (the `PHONE_REGEX` leading-boundary bullet, opening clause)
- **description:** TASK-042 round 2 corrected the inaccurate `\b` characterisation in the index.html comment block and in CODE-PATTERNS.md, but the CHANGELOG bullet still opens with the original half-truth: "A leading `\b` alone forces a regex match to begin on a word character." That statement is false as written -- `\b` asserts a word/non-word transition in either direction, so a match can begin on a non-word `(` or `+` when the preceding character is a word character, which is precisely the shape that the round-1 `(?<!\w)`-only fix regressed (FIND-SPRINT-010-44). The same bullet contradicts itself four sentences later with the correct statement ("`\b` alone misses a leading `(`/`+` preceded by whitespace or start-of-string"). The entry is therefore self-correcting for a reader who finishes the paragraph, and the shipped behavior is correct, so this is not an acceptance-criteria failure -- but the CHANGELOG is the third and last place this exact misstatement survives, and it is the misstatement that caused the round-1 regression in the first place.
- **suggested_action:** Reword the opening clause to match the (already correct) wording used in the index.html comment and CODE-PATTERNS.md, e.g. "A leading `\b` alone only asserts a word/non-word transition, so it fails at a `(` or `+` preceded by whitespace or start-of-string -- the engine advanced past them and started the match at the first digit." Fold into any future CHANGELOG touch; not worth a standalone commit.
- **resolved_by:** TASK-042

## FIND-SPRINT-010-47
- **source:** TASK-042 (verifier)
- **type:** claude-md
- **severity:** medium
- **status:** open
- **location:** CLAUDE.md (Conventions) / CODE-PATTERNS.md
- **description:** TASK-042 needed two rounds because the plan asserted a language-semantics claim as its root cause ("a leading `\b` requires the match to begin on a word character") and the replacement pattern was derived from that claim rather than measured against the pattern it replaced. The plan's own probe matrix contained only inputs that exercised the broken shape, so every required row passed while the new pattern silently lost coverage the old one had. The defect was only caught by running old and new patterns side by side over a shared input corpus. This is a repeatable trap for any change to a regex, a boundary assertion, a comparator, or a sanitiser predicate in this repo: a probe matrix built from the bug report can only prove the bug is fixed, never that nothing else broke. It cost a full extra execute/verify round on a one-line change.
- **suggested_action:** Add a Conventions bullet to CLAUDE.md along the lines of: "Changes to a matching predicate (regex, boundary assertion, sanitiser, comparator) must be verified differentially -- run the old and new form side by side over one shared input corpus and show the new form's match set covers the old one's, rather than only re-running inputs drawn from the bug report. State the language-semantics justification as something measured, not assumed." Optionally pair it with a short CODE-PATTERNS.md note giving the three-way differential probe used here (extract the literal from the shipped file rather than retyping it, then compare match spans for containment) as the canonical shape.
- **resolved_by:** 

## FIND-SPRINT-010-48
- **source:** TASK-042 (verifier)
- **type:** anti-pattern
- **severity:** medium
- **status:** open
- **location:** index.html:3771 (the `'SKIPPED — serve over http:// and reopen the harness (Ctrl+Shift+T)'` sentinel) and the Documentation anchor drift guard section
- **description:** When the harness cannot fetch the doc sources (opened over `file://`, or served from a root where README.md / CODE-PATTERNS.md / ARCHITECTURE.md 404), the entire "Documentation anchor drift guard" section collapses from **39 rows to 1**, and that single replacement row is rendered through the FAIL path with `failText` `'SKIPPED — serve over http:// ...'`. Measured at TASK-042 HEAD in headless Chrome: served from the repo root over http the harness renders **203 rows, all PASS**; opened via `file://` or served from a doc-less root it renders **165 rows, of which 164 are PASS and 1 is the SKIPPED sentinel**. The failure mode is that any tally which counts `badge === 'PASS'` rows, or which reports "0 FAIL" after filtering the sentinel out, reports a clean 164-row run while 38 anchor-drift guards silently never executed -- including the `function autoLinkPhones` anchor directly relevant to this task. This is not hypothetical: it happened inside TASK-042. The test-writer reported "164 rows, 0 FAIL" and the coordinator's working hypothesis was CDN reachability; I confirmed CDN loss is *not* the cause (blocking cdn.jsdelivr.net throws `ReferenceError: Handlebars is not defined` at module top level, the module dies, and the harness never opens at all -- 0 rows, an unmissable failure). The doc-fetch degradation is the dangerous one precisely because it looks like a passing run.
- **suggested_action:** Make a degraded run impossible to tally as clean. Either (a) give the sentinel its own `harness-row skipped` class and badge text `SKIPPED` rather than reusing the FAIL path, and add a harness summary line at the top reporting `N rows / M sections executed, K skipped`, so the row count alone reveals the degradation; or (b) have the harness refuse to render the doc section's header at all when the fetch fails, so 39-vs-1 does not masquerade as a populated section. Whichever is chosen, any agent reporting harness results should be required to state the row count *and* the serving origin, since 203 and 165 are both "all PASS".
- **resolved_by:** 
