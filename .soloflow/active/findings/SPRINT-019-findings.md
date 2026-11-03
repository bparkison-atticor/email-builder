---
sprint: SPRINT-019
pending_count: 41
last_updated: "2026-11-03T00:19:25.976Z"
---
# Findings Queue

SPRINT-019 started with missing infra: playwright; tests deferred.

## FIND-SPRINT-019-1
- **source:** TASK-066 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** scripts/golden/golden.mjs:102
- **description:** `runEdge` calls `killTree(child.pid)` again after the main Edge process has already emitted `close`. On win32, `taskkill /PID <pid> /T` cannot walk the tree of a PID that no longer exists. Windows does not re-parent orphans, so the sweep cannot reach any surviving helpers. It also targets a PID the OS is free to reuse, which could kill an unrelated process tree in a narrow window. The verifier ran capture, check and harness and saw no stray msedge processes or golden-edge profiles, so this is a latent risk, not an observed bug.
- **suggested_action:** Only call killTree on the timeout path, while the child is still alive. Or, on win32, check that the PID still belongs to msedge.exe with the expected --user-data-dir before sweeping.
- **resolved_by:** 

## FIND-SPRINT-019-2
- **source:** TASK-066 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** scripts/golden/runner.js:167
- **description:** Harness failing and skipped labels are read from `.harness-row-label` textContent. In index.html, `.harness-badge` is nested inside `.harness-row-label`, so every printed label ends with the badge text (e.g. `FAIL: mismatched tagsFAIL`). This is cosmetic, but it makes labels harder to grep and match against the source fixture labels.
- **suggested_action:** Read the label from `.harness-row-label > span:first-child`, or strip the `.harness-badge` text before slicing to 200 chars.
- **resolved_by:** 

## FIND-SPRINT-019-3
- **source:** TASK-066 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** scripts/golden/golden.mjs:133
- **description:** `capture`/`check` empties `scripts/golden/snapshots/` before running Edge. If a batch then fails (case error, timeout or missing sentinel, exit 2), the working tree is left with partially deleted or missing snapshots. The `restore with: git checkout -- scripts/golden/snapshots && git clean -fd scripts/golden/snapshots` hint is only printed on the diff path, not on the error path. A later task that hits a CDN hiccup could commit a gutted snapshot dir by accident.
- **suggested_action:** Print the restore hint in main()'s catch block for capture/check too, or capture into a temp dir and swap it in only after every batch succeeds.
- **resolved_by:** 

## FIND-SPRINT-019-4
- **source:** TASK-066 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** resolved
- **location:** scripts/golden/golden.mjs:25
- **description:** `parseArgs` does not validate option values. `--batch abc` gives `Math.max(1, NaN) === NaN`, so the capture loop never runs, but `emptyDir(SNAP)` has already run. `check` then reports every snapshot as deleted, which is a confusing false regression. A trailing `--root` with no value makes `path.resolve(undefined)` throw an uncaught TypeError instead of printing the usage line.
- **suggested_action:** In parseArgs, reject a missing value (`v === undefined`) and any non-finite or non-positive number for `--batch`, `--budget` and `--timeout` with `die(usage)`. This must happen before any snapshot I/O.
- **resolved_by:** TASK-066 (1e215ae). Partial: the numeric-option half is fixed and verified (`--batch abc|0`, `--budget -1`, `--timeout Infinity` and a bare `--batch` all exit 2 before any snapshot I/O). The trailing `--root` half is still open and is tracked as FIND-SPRINT-019-5.

## FIND-SPRINT-019-5
- **source:** TASK-066 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** scripts/golden/golden.mjs:35
- **description:** This is what remains of FIND-SPRINT-019-4. `node scripts/golden/golden.mjs check --root` (no value after the flag) still crashes with an uncaught `TypeError [ERR_INVALID_ARG_TYPE]` stack trace from `path.resolve(undefined)` in parseArgs and exits 1, not with a usage message and exit 2. The crash happens before any snapshot I/O, so nothing is damaged. The only problems are the exit code and the message. The `--edge` flag with no value is harmless because findEdge filters out falsy candidates.
- **suggested_action:** In parseArgs, reject `v === undefined` for `--root` (and `--edge`, for consistency) with `die(\`Missing value for ${k}\`, 2)`.
- **resolved_by:** 

## FIND-SPRINT-019-6
- **source:** TASK-067 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** resolved
- **location:** index.html:4693 (buildLetterheadMjml), index.html:4759 (buildLetterheadSMMjml), index.html:2105 (lernerRoweTurnDown config comment)
- **description:** TASK-067 removed the inline signoffLine/sigLines/signatureLines block from buildLetterheadMjml and buildLetterheadSMMjml but kept the blank lines on both sides of it, so each builder now has two consecutive blank lines before `return \`<mjml>`. The `lernerRoweTurnDown` template entry also still says "Chrome (header, rules, sign-off, footer) is duplicated from the LR v2 letterhead". The header, rules and sign-off are now shared through buildLetterheadTopSections / buildLetterheadSignature, so that comment is half-stale. Neither affects output.
- **suggested_action:** Collapse the double blank lines to one in both builders. Reword the config comment to say that the chrome comes from the shared letterhead helpers and that only the panel and default copy come from `turndown`. Pass 2 (moving the builders into js/layouts/) is a natural place to do this.
- **resolved_by:** TASK-067

## FIND-SPRINT-019-7
- **source:** TASK-067 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** ARCHITECTURE.md:28 (MJML build pipeline bullet)
- **description:** TASK-067 (4bff26f) changed "the standard layout and both letterhead builders share the CTA button block" to "the standard layout and the letterhead builders share the CTA button block". Earlier in the same bullet, buildTurndownMjml is counted among "all three letterhead-family builders", so "the letterhead builders" can now be read as including turn-down. buildTurndownMjml does not call buildCtaBlock. CODE-PATTERNS.md:27 lists the callers correctly (buildStandardMjml, buildLetterheadMjml, buildLetterheadSMMjml, nlButton). This is a prose ambiguity only and does not affect output.
- **suggested_action:** Name the callers explicitly: "the standard layout, buildLetterheadMjml and buildLetterheadSMMjml share the CTA button block (turn-down renders no CTA)".
- **resolved_by:** 

## FIND-SPRINT-019-8
- **source:** TASK-067 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** CODE-PATTERNS.md:84 (buildMicrocopyBlock entry); CODE-PATTERNS.md:33 and index.html:4659-4662 (buildLetterheadSignature indentation contract)
- **description:** Two doc-precision slips in prose TASK-067 touched. (1) The buildMicrocopyBlock "Canonical example" line now says the block is emitted "inside the same `ctaToggle.isOn()` branch". buildCtaBlock is pure and gates on `cta.on`; only readCtaContent() reads `ctaToggle.isOn()`. (2) The buildLetterheadSignature contract says it returns "no trailing newline". That holds only when `tpl.letterhead.signatureLines` is non-empty. With an empty or missing array, the return value ends in `</mj-text>\n` (the newline before the empty `${signatureLines}`), so the caller's newline produces a blank line. This matches the pre-extraction bytes, and every current letterhead-family entry has signature lines, so output is unaffected. But a future caller trusting the contract would get a blank line.
- **suggested_action:** (1) Replace "inside the same `ctaToggle.isOn()` branch" with "only when `cta.on` is true (buildCtaBlock returns '' otherwise)". (2) Either qualify the contract ("no trailing newline when signature lines exist; with none, it ends in a newline") or, in a change allowed to alter output, join with `[sig, ...signatureLines].join('\n')` so the contract always holds.
- **resolved_by:** 

## FIND-SPRINT-019-9
- **source:** TASK-068 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** CHANGELOG.md:9 (2026-11-02 newsletter helpers entry)
- **description:** The entry says `nlStr` / `nlLink` "replace 17 copies of the trim expression". Counting expressions rather than lines, the pre-task file had 19 `?? '').trim()` occurrences (the stat-strip map line holds two); minus classifyPartnerHref that is 18 in the newsletter region, matching the plan's "replace 18 copies". Prose-only miscount; no code impact.
- **suggested_action:** Change "17 copies" to "18 copies" in the next commit that touches CHANGELOG.md.
- **resolved_by:** 

## FIND-SPRINT-019-10
- **source:** TASK-068 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html — grep `function newsletterWarnings` (the three `content.blocks.filter/some` callbacks)
- **description:** `newsletterWarnings` now calls `nlResolveBlock(b)` separately in each of its three passes (empty count, image count, hasSocial), so every block's `defaults()` merge and `nlBlockIsEmpty` check runs three times per warning refresh. Same cost as before the refactor (it was three inline merges), so not a regression, but the helper makes a single pass trivial. The hasSocial guard also carries a redundant `b &&` (a non-null `r` already implies `b`).
- **suggested_action:** Resolve once at the top: `const resolved = content.blocks.map(b => ({ b, r: nlResolveBlock(b) })).filter(x => x.r);` then derive `k` from `x.r.empty`, `m` from `!x.r.empty && x.r.def.imageUrls && ...`, and `hasSocial` from `x.b.type === 'socialRow' && !x.r.empty`. Output-neutral; golden warn.txt covers it.
- **resolved_by:** 

## FIND-SPRINT-019-11
- **source:** TASK-069 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** index.html — grep `// Partner-mode copy: exports exactly lastHtml`
- **description:** The comment `// Partner-mode copy: exports exactly lastHtml (the partner output), no template validation.` described `runPartnerCopyAction`. When `validatePartnerCopy` was extracted it stayed above the new function's own comment block. It now sits on top of `validatePartnerCopy` (which exports nothing), and `runPartnerCopyAction` has no comment.
- **suggested_action:** Move that line down so it sits directly above `async function runPartnerCopyAction()`.
- **resolved_by:** 

## FIND-SPRINT-019-12
- **source:** TASK-069 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** CODE-PATTERNS.md — `findElementRange` "Use it for" bullet
- **description:** The companions list reads "...comment ranges with a `conditional` flag for Outlook `[if` comments) `pnElementInnerRange` (...)". The comma between the `findHtmlCommentRanges` item and the new `pnElementInnerRange` item is missing.
- **suggested_action:** Insert ", " after "`[if` comments)".
- **resolved_by:** 

## FIND-SPRINT-019-13
- **source:** TASK-069 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html — grep `function isMailchimpArtifactHref`; grep `function openLinkReport`
- **description:** Some of the duplication from FIND-SPRINT-014-20 and FIND-SPRINT-014-18 is still there after TASK-069. (a) `pnHrefHost` unified the URL host parsing, but `isMailchimpArtifactHref` still inlines `host === h || host.endsWith('.' + h)` instead of calling `pnHostMatches(host, MAILCHIMP_ARTIFACT_HOSTS)`. FIND-014-20's "two copies of the host-allowlist logic" therefore still applies to the suffix match. (b) The report-gated copy still runs the full partner pipeline twice: `render()` runs in `openLinkReport` and again in `runPartnerCopyAction`. Plan step 7 kept this on purpose. (c) FIND-014-26's footer-builder global read and the asymmetric `parts` contract were also kept on purpose.
- **suggested_action:** For (a), replace the inline `.some(...)` with `pnHostMatches(host, MAILCHIMP_ARTIFACT_HOSTS)`. This is output-neutral and the golden partner case covers it. When updating SPRINT-014-findings, mark 014-18, 014-20 and 014-26 as partially resolved, not fully resolved.
- **resolved_by:** 

## FIND-SPRINT-019-14
- **source:** TASK-069 (verifier)
- **type:** claude-md
- **severity:** medium
- **status:** resolved
- **location:** scripts/golden/golden.mjs:17-18 (`REPO`, `SNAP` derive from the script's own directory)
- **description:** `node scripts/golden/golden.mjs check --root <copy>` serves the copy, but it still writes captured snapshots into the repo's `scripts/golden/snapshots` and runs `git status` against the repo. A mutation probe run from a scratch copy therefore overwrites the real snapshots. During verification the repo's partner snapshots were overwritten and had to be restored with `git checkout -- scripts/golden/snapshots`. Separately, `harness --root <copy>` never settles ("did not settle within 60s") unless the copy also contains the root *.md docs, because the doc-anchor rows fetch them. Neither behavior is documented.
- **suggested_action:** Document both points in CODE-PATTERNS.md (golden section): to probe from a copy, run the copy's own `scripts/golden/golden.mjs` and include the *.md files. Alternatively, make SNAP and the git cwd follow `--root`.
- **resolved_by:** verifier — status-sync: TASK-075 (CODE-PATTERNS.md golden section now has a `--root` limits bullet: capture/check with --root still write the repo snapshots, only harness --root is safe; the never-settles half is fixed by the TASK-075 runner.js change, verified: harness --root EmailBuilder-Mac settles at 430/428/0/2 with no docs)

## FIND-SPRINT-019-15
- **source:** TASK-069 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** index.html:2629-2634 (`const PARTNER_MARKER_RE` between the `injectPartnerHeader(html, headerHtml) -> { html, error }` doc comment and the function)
- **description:** TASK-069 hoisted `PARTNER_MARKER_RE` to a module const but placed it between `injectPartnerHeader`'s five-line doc comment and the function declaration, so the comment now reads as describing the regex. The const is also used by `pnExpandRemovalRange`, which makes this spot misleading for a shared constant. No output effect.
- **suggested_action:** Move the const above the doc comment (or next to `PN_TAG_SRC` / the other `pn*` partner constants) and give it a one-line comment saying it is intentionally non-global so `.test` stays stateless.
- **resolved_by:** 

## FIND-SPRINT-019-16
- **source:** TASK-070 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** index.html:3213-3216 (`function findNearestHeading`)
- **description:** `findNearestHeading(html, offset)` is dead production code. Its only other occurrence in the repo (index.html, scripts/, *.md; the EmailBuilder-Mac snapshot aside) is its own one-line doc comment directly above it; `rewritePartnerLinks` calls `pnCollectHeadings` once and then `pnNearestHeadingIn` directly. TASK-070's dead-code scan counted every textual occurrence (rule: remove only at count 1), so the comment kept it alive at count 2. The plan anticipated this as a safe miss, but the CHANGELOG line "The scan found no other unreferenced top-level binding" overstates it. A comment-stripped re-scan of all 351 column-0 bindings above the harness banner found no other binding with zero code references.
- **suggested_action:** Remove `findNearestHeading` and its doc comment in TASK-071 or a later code-health pass (no harness row or doc anchor names it). Future dead-code scans should strip `//` comments before counting, and should split lines on CRLF so a `//.*$` strip matches.
- **resolved_by:** 

## FIND-SPRINT-019-17
- **source:** TASK-070 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** CODE-PATTERNS.md:129-130 (`### createRichEditor`, "Use it for" and "Canonical example" bullets)
- **description:** TASK-070 added to the "Use it for" bullet that later programmatic reseeds call `setRichEditorHtml` with the default `'api'` so `text-change` re-renders. The "Canonical example" bullet directly below already said the same thing ("Seed such an editor programmatically with `setRichEditorHtml(q, html)` ... with source `'api'` so `text-change` re-renders"), so the entry now states the reseed contract twice. The new sentence "this is the single place it runs" is true for production code only; the harness still inlines `q.setContents(q.clipboard.convert(...), 'silent')` at about eight sites (by design, see FIND-SPRINT-018-5).
- **suggested_action:** Drop the reseed sentence from one of the two bullets, and qualify "single place it runs" as "single production call site".
- **resolved_by:** 

## FIND-SPRINT-019-18
- **source:** TASK-070 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** index.html:7606-7620 (`async function runCopyAction`)
- **description:** `runCopyAction` reads `templates[els.template.value]` five times: `newsletter`, `turndown`, the new `layout`, `referral`, and the `referralSectionsShown(...)` call. `render()` hoists the same lookup into `const tpl`. `newsletter` is also now just `layout.bodyAboveSegHidden` (the flag is true only for the newsletter layout), so the function mixes two sources for layout applicability.
- **suggested_action:** Hoist `const tpl = templates[els.template.value];` at the top of `runCopyAction` and pass `tpl` to every predicate call. Optionally drop the `newsletter` local in favor of `layout.bodyAboveSegHidden`. Good fit for the Pass 2 module split.
- **resolved_by:** 

## FIND-SPRINT-019-19
- **source:** TASK-071 (executor)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:3644
- **description:** Five marketer-facing #warn strings end with "in index.html." (newsletterWarnings x2 at ~3644/3662, render() x3 at ~4842/4845/4849). Brand configs now live in js/templates.js, so they point at the wrong file. Left unchanged in TASK-071 (zero behavior change).
- **suggested_action:** Reword to "in js/templates.js" in a task that is allowed to change marketer-facing strings, and re-capture goldens if any snapshot embeds them.
- **resolved_by:** 

## FIND-SPRINT-019-20
- **source:** TASK-071 (verifier)
- **type:** bug
- **severity:** medium
- **status:** open
- **location:** README.md:22 ("Double-clicking `index.html` directly may work in some browsers"); index.html:445 (`import ... from './js/templates.js'`)
- **description:** Opening the app via file:// worked in Edge before TASK-071 and is broken after it. The verifier ran headless Edge `--dump-dom` against `file:///.../index.html`. At base 34b3579 the template select was populated and the preview had a srcdoc. At HEAD there was no preview srcdoc: Chromium blocks the `./js/templates.js` module fetch from a file:// (null-origin) page, so the whole main module never runs. The page shows the styled form with no brands, no preview and no error message. The documented launch paths (Email Builder.bat, python http.server, npx serve, the Mac .command) all serve over http://, so they are not affected. But the README sentence saying file:// "may work in some browsers" is now false for Chromium, and it stays that way until TASK-075 rewrites it. Nothing on the page tells a user who double-clicks index.html why it is blank.
- **suggested_action:** In TASK-075, besides the README rewrite it already plans, think about adding a tiny classic (non-module) inline script that shows a visible "serve over http:// — double-click Email Builder.bat" banner when `location.protocol === 'file:'`. Until then, avoid telling users to double-click index.html.
- **verifier_note:** TASK-075 verifier: README half fixed (README.md:22 now says the app must be served over http:// and file:// does not work). Left open: the page itself still shows no message when opened via file:// (the banner in suggested_action was not added; index.html is files_readonly for TASK-075).
- **resolved_by:** 

## FIND-SPRINT-019-21
- **source:** TASK-071 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** scripts/golden/runner.js:163 (harness settle heuristic); index.html — grep `Discover production sources by static-import crawl`
- **description:** When the Section 16 static-import crawl fails, it renders a single FAIL row labelled "Discover production sources by static-import crawl" and returns. The verifier tested this with a probe copy whose index.html links a missing `css/missing.css`. The headless runner only treats the harness as settled once some row label contains ' -> ' or a badge starts with SKIPPED. This failure row has neither, so `golden.mjs harness` waits 60s and prints "Harness did not settle within 60s (rows: 445)" instead of `FAIL: Discover production sources ...`. It still exits 1, so the gate does fail, but the message sends the operator in the wrong direction. Separately, `enqueue` silently drops any specifier that resolves outside the page folder (e.g. `../x.js`) instead of failing, and the crawl row's `productionPaths.includes('index.html')` check is always true because index.html is seeded into the list.
- **suggested_action:** Either put ' -> ' plus the failing URL in the crawl-failure row label (e.g. "Discover production sources -> css/missing.css HTTP 404"), or extend the runner's settle condition. Make an out-of-folder specifier throw like a 404 instead of being skipped.
- **resolved_by:** 

## FIND-SPRINT-019-22
- **source:** TASK-071 (verifier)
- **type:** anti-pattern
- **severity:** low
- **status:** open
- **location:** commit 5808f9b (extract inline stylesheet to css/styles.css)
- **description:** Plan step 8 asked for one commit. The executor split the work into two. The intermediate commit 5808f9b moves the CSS out of index.html but changes neither the Section 16 guard (which still reads only index.html) nor the docs. At that commit the CODE-PATTERNS `.seg-body` anchor resolves only inside the harness body, so the harness is red there. The verifier did not run 5808f9b directly; this is inferred from a probe with the CSS link removed, which failed that exact row: "CODE-PATTERNS.md -> .seg-body [found only: 3 inside the harness body]". The docs (e.g. the `.seg-body` location "index.html CSS") are also stale at that commit, against the CLAUDE.md docs-in-the-same-commit rule. The final tree is correct. Only bisectability and per-commit doc accuracy are affected.
- **suggested_action:** For extraction tasks whose guard or docs depend on the moved content, keep the move, the guard change and the doc update in one commit (or order the commits so the guard lands first). Executor guidance could state this explicitly.
- **resolved_by:** 

## FIND-SPRINT-019-23
- **source:** TASK-071 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html — grep `const prodSrc = stripHtmlComments(outsideAll)`; CODE-PATTERNS.md:198 ("Gotcha: no literal comment delimiters in script source")
- **description:** Section 16 strips HTML comments from the concatenation of every crawled file (`stripHtmlComments([...productionFiles.values()].join('\n'))`), not from each file separately. An unpaired HTML comment opener in one module (for example in an MJML string literal) would pair with the next closer in a later file and silently delete everything between them, across file boundaries. Anchors in the deleted span would then FAIL with the wrong hint, or a "Split proven" row could pass when it should not. No current file triggers this: js/templates.js has no delimiters. The CODE-PATTERNS gotcha that forbids literal delimiters still says "in the module script", so an author writing a new js/ module may not see that it applies to them too. The crawl also never scans `.css` files for `@import`, so a stylesheet imported that way would drop out of production source without any error. There are none today.
- **suggested_action:** Build prodSrc per file: `const prodSrc = [...productionFiles.values()].map(stripHtmlComments).join('\n');`. The commentCount arithmetic (outsideAll minus prodSrc) still holds. Reword the CODE-PATTERNS gotcha to "in index.html's module script or any js/ module". Optionally scan `.css` files for `@import url(...)` / `@import '...'`, or note that `@import` is not followed in the Section 16 comment and the Documentation Conventions bullet.
- **resolved_by:** 

## FIND-SPRINT-019-24
- **source:** TASK-072 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** js/templates.js:24
- **description:** The turndownConfig comment says the font fallbacks are "DEFAULT_FONT and LETTERHEAD_SERIF (declared in index.html, not in this module, so they are not named here)". After TASK-072, DEFAULT_FONT is declared in js/compile.js and LETTERHEAD_SERIF in js/layouts/letterhead.js. js/templates.js was read-only for TASK-072, so the executor could not fix it. The prose sweep missed it because it only covered owned files.
- **suggested_action:** Change it to "(declared in js/compile.js and js/layouts/letterhead.js, not in this module, ...)" in the next task that owns js/templates.js.
- **resolved_by:** 

## FIND-SPRINT-019-25
- **source:** TASK-072 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** js/layouts/newsletter.js:524, js/layouts/newsletter.js:542 (newsletterWarnings)
- **description:** Two newsletter warnings shown in the UI still say "add the yellow-on-black logo URL to this template in index.html." and "add hosted icon URLs to this template in index.html." Template configs have lived in js/templates.js since TASK-071. TASK-072 was right to leave the strings alone, because it was a zero-output-change move and the golden warnings snapshots cover them. The text is still wrong.
- **suggested_action:** In a task that is allowed to change output, change "in index.html" to "in js/templates.js" and recapture the affected golden warning snapshots.
- **resolved_by:** 

## FIND-SPRINT-019-26
- **source:** TASK-072 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** js/preview.js:669-670 (comment above the dark-mode colour remapping); CODE-PATTERNS.md:198
- **description:** TASK-072 extended the CODE-PATTERNS gotcha "no literal comment delimiters" to cover "the inline module script or any `js/` file". The comment moved verbatim into js/preview.js still contains a literal HTML comment opener (`<!--[if mso]>`) on line 669 and a closer (`<![endif]-->`) on line 670. They pair within the same file, so Section 16's comment stripper removes only those two lines and the harness stays green. But the code now breaks the rule it documents. Because prodSrc is still stripped over the concatenation of all crawled files (FIND-SPRINT-019-23), deleting just one of the two would let the stripper eat content across file boundaries.
- **suggested_action:** Rewrite the comment to say "MSO conditional comments ([if mso] ... [endif])" without the delimiter characters.
- **resolved_by:** 

## FIND-SPRINT-019-27
- **source:** TASK-072 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** resolved
- **location:** ARCHITECTURE.md:9-12 (entry-point file list)
- **description:** The first file list in ARCHITECTURE.md names index.html, css/styles.css and js/templates.js ("statically imported by index.html; it has no imports of its own") but not the eight modules TASK-072 added. The Layout list (line 18) and the Major Components preamble (line 28) do name them, so the AC is met. The entry-point list just reads as if templates.js is the only js/ file.
- **suggested_action:** Add one bullet for the other js/ modules that points at the Major Components module map, or merge the two file lists.
- **resolved_by:** verifier — status-sync: TASK-075 (Entry Points now lists js/state.js and js/editor.js and the js/templates.js bullet names its real importers; Top-Level Layout lists every js/ module)

## FIND-SPRINT-019-28
- **source:** TASK-072 (code-reviewer)
- **type:** bug
- **severity:** medium
- **status:** resolved
- **location:** .soloflow/active/plans/es-module-split/TASK-073-plan.md (state key list, AC line 31); index.html:7151-7172 (copy-gate stub save/restore)
- **description:** The Section 16 copy-gate harness rows stub three bindings by reassignment: `buildPartnerNewsletter` and `withPreviewLinkHandler` (TASK-072's `let` aliases at index.html:457-458) and `copyTextToClipboard` (an inline function declaration). TASK-073 moves render, the partner preview path and the copy functions into js/editor.js while the harness stays inline. After that, the harness can't assign editor.js's bindings because imports are read-only, and editor.js's internal callers would never see the stubs anyway. TASK-073's plan doesn't cover this. Its 18-key `state` list leaves out all three, and the plan never mentions the copy-gate rows. So the executor will hit a runtime TypeError, or stubs that silently don't take effect, in exactly the rows that guard the copy gate.
- **suggested_action:** Before TASK-073 runs, amend its plan with a seam for these three: for example, a `hooks` (or `deps`) object exported from js/state.js, initialised to the real functions, that render and the copy path call through and the harness swaps and restores. Remove the index.html `let` aliases and the `...Module` import renames, and rewrite the last sentence of the CODE-PATTERNS.md "Module layering" bullet to describe the seam.
- **resolved_by:** TASK-073

## FIND-SPRINT-019-29
- **source:** TASK-072 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/partner.js:158 (`export const partnerFragmentCache`); js/helpers.js:1 (`export const LINK_SCHEME_ALLOWLIST`)
- **description:** Following the plan's "export every top-level binding" rule, the new modules export their internals. In js/partner.js that is 67 exports, most of them `pn*` private helpers that index.html never imports. Two of these exports are mutable shared state. `partnerFragmentCache` is the compile cache, a plain object, even though the plan called it "module-local". Any importer can poison or clear it. `LINK_SCHEME_ALLOWLIST` is the security allowlist behind `sanitizeLinkUrl`, a plain array, so any importer could `push('javascript:')` and widen the sanitizer for Quill and newsletter links alike. All code is first-party today, so nothing is exploitable. The wide surface does make the module boundaries less meaningful.
- **suggested_action:** After TASK-074 settles what the harness module actually imports: stop exporting `partnerFragmentCache` (no consumer imports it), wrap `LINK_SCHEME_ALLOWLIST` in `Object.freeze([...])`, and drop exports of `pn*` / other internal helpers that nothing imports.
- **resolved_by:** 

## FIND-SPRINT-019-30
- **type:** scope_deviation
- **source:** TASK-073 (executor)
- **severity:** low
- **status:** open
- **location:** js/helpers.js:385
- **description:** required to meet AC: comment said TEMPLATE_ERROR_SOURCES and attributeTemplateError live in index.html; the move makes that false (now js/editor.js).

## FIND-SPRINT-019-31
- **type:** scope_deviation
- **source:** TASK-073 (executor)
- **severity:** low
- **status:** open
- **location:** scripts/golden/normalize.mjs:4
- **description:** required to meet AC: comment said readNewsletterContent() is in index.html; the move makes that false (now js/editor.js).

## FIND-SPRINT-019-32
- **type:** scope_deviation
- **source:** TASK-073 (executor)
- **severity:** low
- **status:** open
- **location:** README.md:278
- **description:** required to meet AC: layout bullet said index.html holds the module script that wires the app together; the app now lives in js/editor.js.

## FIND-SPRINT-019-33
- **source:** TASK-073 (verifier)
- **type:** claude-md
- **severity:** low
- **status:** resolved
- **location:** CLAUDE.md:20-22 (Layout section)
- **description:** CLAUDE.md's Layout list still describes `index.html` as "page markup plus the main `<script type="module">`" and lists the `js/` files as templates.js plus the pure modules. It does not name `js/state.js` (shared `state` and `hooks`) or `js/editor.js` (all production UI code). CLAUDE.md was not in TASK-073's files_owned, so the executor correctly left it alone. As written, an agent that reads only CLAUDE.md will look for the app code in index.html.
- **suggested_action:** In the next docs-owning task (TASK-074 or the compounder), change line 20 to "page markup plus a module script holding the imports, the dev harness and the keydown listener", and add `js/editor.js` (the app) and `js/state.js` (cross-module `state` and the harness `hooks`) to line 22.
- **resolved_by:** verifier — status-sync: TASK-075 (CLAUDE.md:20 describes index.html as markup + one module script; :22 names js/editor.js as the application and js/state.js as state + hooks)

## FIND-SPRINT-019-34
- **source:** TASK-073 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html — grep `document.addEventListener('keydown'`; js/editor.js:1747-1754 (init calls)
- **description:** Before TASK-073 the document keydown listener (Ctrl+Shift+T and the Escape chain) was registered before the init calls (`loadTestData()` … `render()`), so the harness could still be opened if one of those calls threw. index.html's module body now runs only after js/editor.js has evaluated without error. If any editor.js top-level statement throws, the harness and the Escape listener are never registered. The harness row "lastHtml populated means render() ran" was built to diagnose exactly that failure, and it can no longer be reached. There is no golden or harness regression: this only affects the failure path.
- **suggested_action:** When TASK-074 makes the harness lazy, register the Ctrl+Shift+T listener in code that does not depend on editor.js evaluating. For example, the inline script could `import()` js/editor.js inside a try/catch, or the listener could sit in a module that does not import editor.js.
- **resolved_by:** 

## FIND-SPRINT-019-35
- **source:** TASK-073 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** CHANGELOG.md:9 (2026-11-02 state/editor entry, `hooks` bullet); index.html:445 (editor.js import list)
- **description:** Two small issues. (1) The CHANGELOG says "The three rows that stub them still fail when a stub is disabled". The stubbing happens in one shared `withGateState` helper used by the generated copy-gate rows. Bypassing all three hooks fails four rows: Copy gate (copy|report): render error result / success. The executor reported 1/4/2 failing rows per hook, so "three rows" matches neither count. The entry also does not explain the harness total going from 548 to 550 (two new doc-anchor rows), which earlier entries always did. (2) index.html imports `buildNewsletterBlockCard` and `copyTextToClipboard` from js/editor.js. Both names appear in that script only inside description strings (the whole-word import scan matched string text), so both imports are unused.
- **suggested_action:** Reword to "the copy-gate rows still fail when a hook is bypassed" and note the +2 doc-anchor rows. Drop the two unused imports when TASK-074 rebuilds the harness import list.
- **verifier_note:** TASK-075 verifier: CHANGELOG half (1) partly fixed (TASK-073 entry now says four rows fail when all three hooks are bypassed). Left open: the unused buildNewsletterBlockCard / copyTextToClipboard imports remain at js/dev/harness.js:2 (tracked as FIND-40).
- **resolved_by:** 

## FIND-SPRINT-019-36
- **source:** TASK-073 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/state.js:1-2, js/state.js:67-71; js/editor.js:1635
- **description:** The `hooks` seam is wired in two places. `buildPartnerNewsletter` and `withPreviewLinkHandler` are set eagerly in js/state.js, which has to import js/partner.js and js/preview.js to do it. `copyTextToClipboard` starts as `null` and js/editor.js assigns it at line 1635, near the bottom of the file. Nothing breaks today, because the copy paths only run on a click after editor.js has fully evaluated. The costs are: js/state.js is no longer a dependency-free leaf, `hooks.copyTextToClipboard` is null while editor.js is evaluating, and a reader has to look in two files to learn what `hooks` holds.
- **suggested_action:** Make js/state.js import nothing. Declare `hooks` with all three keys `null` (or move `hooks` into js/editor.js), and assign all three in js/editor.js right after its imports. Function declarations are hoisted, so `hooks.copyTextToClipboard = copyTextToClipboard` works there. Alternatively, move `copyTextToClipboard` (pure DOM/clipboard, no editor dependencies) into js/helpers.js so all three can be imported. Then update the "Module layering" bullet in CODE-PATTERNS.md and the js/state.js entry in ARCHITECTURE.md, which say "imports only ./partner.js and ./preview.js".
- **resolved_by:** 

## FIND-SPRINT-019-37
- **source:** TASK-073 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** resolved
- **location:** ARCHITECTURE.md:57 (Data Model, "Cross-module mutable state" bullet)
- **description:** The new bullet says "All are session-only (the persisted toggle states live under `emailBuilder.module.<id>`, see below)". That is not quite true for `state.testData`. It is parsed from the textarea, which `loadTestData` seeds from `localStorage['emailBuilder.testData']` (TEST_DATA_STORAGE_KEY), so its content survives a reload. The parenthetical covers the toggle mirrors (`testDataEnabled`, `calloutEnabled`, `stepsEnabled`) but not the test-data JSON. A reader could conclude that every `state` key resets on reload.
- **suggested_action:** Reword to say the `state` keys themselves are never written to localStorage, but `testData` is re-derived from the persisted `emailBuilder.testData` JSON and the toggle mirrors from `emailBuilder.module.<id>` on load.
- **resolved_by:** verifier — status-sync: TASK-075 (ARCHITECTURE.md Data Model: "session-only except that testData is re-parsed from the persisted emailBuilder.testData text by parseTestData()"; confirmed against loadTestData/parseTestData in js/editor.js)

## FIND-SPRINT-019-38
- **source:** TASK-074 (verifier)
- **type:** improvement
- **severity:** medium
- **status:** open
- **location:** scripts/golden/runner.js:154 (harnessPreloaded); scripts/golden/golden.mjs harness(); CODE-PATTERNS.md:230
- **description:** The runner records `harnessPreloaded`, but nothing consumes it. `golden.mjs harness` (files_readonly for TASK-074) neither prints the flag nor fails on it, so TASK-074's AC wording "the harness-mode JSON printed by golden.mjs harness reports harnessPreloaded: false" cannot be met as written. The verifier checked the value with a patched scratch copy of golden.mjs: false. The gap is real. With `<link rel="modulepreload" href="js/dev/harness.js">` added to index.html, the flag is true, yet `golden.mjs harness` exits 0 at 549/549. The Section 16 crawl does not follow modulepreload, so the "not statically reachable" row also passes. Static `import` and `<script type="module" src>` regressions are caught: that row FAILs and the flag is true. CODE-PATTERNS.md:230 says the flag "must be `false`", which reads as if the tool enforces it.
- **suggested_action:** In the next task that may edit golden.mjs, print `harnessPreloaded` and exit 1 when it is true. Until then, reword CODE-PATTERNS.md:230 to say the flag is recorded in the runner JSON but not checked by golden.mjs. Optionally make the crawl treat `rel=modulepreload` links as production.
- **resolved_by:** 

## FIND-SPRINT-019-39
- **source:** TASK-074 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/editor.js:1759 (`import('./dev/harness.js').then(...).finally(...)`)
- **description:** A failed harness import shows nothing in the UI. The only trace is an "Uncaught (in promise)" console error, and the panel never opens. Probes: with harness.js missing (404), `harnessLoading` resets correctly and each later press retries. When js/editor.js throws during its init sequence, the listener is registered, but every import rejects with the init error. js/dev/harness.js statically imports ../editor.js, which is an errored module record. So FIND-SPRINT-019-34 still applies after TASK-074: a broken editor.js init makes the harness unopenable, and the "lastHtml populated means render() ran" diagnostic row cannot be reached. The executor called FIND-34 moot; it is not.
- **suggested_action:** Add a `.catch` that writes a plain-English error row into #testHarnessBody and shows the panel. To make the harness usable when editor.js init fails, the init failure would have to be caught inside editor.js (for example, try/catch around the init calls that records the error), so the module record does not end up errored.
- **resolved_by:** 

## FIND-SPRINT-019-40
- **source:** TASK-074 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** js/dev/harness.js:2 (editor.js import list); CHANGELOG.md:20
- **description:** FIND-SPRINT-019-35 is still fully present after TASK-074, now at a new location. `buildNewsletterBlockCard` and `copyTextToClipboard` are still imported from ../editor.js in js/dev/harness.js. They appear only in description strings and as `hooks.copyTextToClipboard` property accesses, so both imports are unused. The TASK-074 executor report said they were dropped; they were not. Only htmlModal, closeHtmlModal and closeLinkReport were dropped, because they moved with the keydown listener. The TASK-073 CHANGELOG line "The three rows that stub them still fail" is also unchanged. Tracked here so FIND-35's stale location (index.html:445) does not hide it.
- **suggested_action:** Remove the two names from js/dev/harness.js line 2 and reword CHANGELOG.md:20 as FIND-35 suggests, then resolve FIND-35 and this entry together.
- **verifier_note:** TASK-075 verifier: CHANGELOG part fixed ("Four rows fail when all three hooks are bypassed"). Left open: js/dev/harness.js:2 still imports buildNewsletterBlockCard and copyTextToClipboard from ../editor.js (js/ was files_readonly for TASK-075).
- **resolved_by:** 

## FIND-SPRINT-019-41
- **source:** TASK-074 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** resolved
- **location:** ARCHITECTURE.md:10 (Entry Points, `js/templates.js` bullet); CLAUDE.md:22
- **description:** TASK-074 made two prose statements stale or left them incomplete. (1) ARCHITECTURE.md:10 still says js/templates.js is "statically imported by `index.html`". Since TASK-074, index.html imports nothing directly: its only module script is `src="js/editor.js"`, and templates.js is reached through js/editor.js and the pure modules. (2) CLAUDE.md:22 now says js/ is "loaded from index.html via js/editor.js", but it still does not say that js/editor.js is the application or name js/state.js. FIND-SPRINT-019-33 is therefore only half fixed: the index.html half is done, the js/editor.js and js/state.js half is not. The Section 16 guard checks anchors only, so it cannot catch either one.
- **suggested_action:** Change ARCHITECTURE.md:10 to "statically imported by `js/editor.js` and the pure modules". In CLAUDE.md:22, name `js/editor.js` (the application and entry module) and `js/state.js` (shared `state` and the harness `hooks`), then resolve FIND-33.
- **resolved_by:** verifier — status-sync: TASK-075 (ARCHITECTURE.md js/templates.js bullet now "imported by js/compile.js, js/partner.js, js/layouts/newsletter.js and js/editor.js", matching grep of imports; CLAUDE.md:22 names js/editor.js and js/state.js)

## FIND-SPRINT-019-42
- **source:** TASK-074 (code-reviewer)
- **type:** cleanup
- **severity:** low
- **status:** resolved
- **location:** CODE-PATTERNS.md:220 (Doc anchors bullet); CODE-PATTERNS.md:199 (Async fixture section bullet)
- **description:** TASK-074 edited two CODE-PATTERNS.md bullets, and the edits left their prose harder to read. (1) The Doc anchors bullet now reads "resolves in production source: the static-import closure of `index.html`: `index.html` plus every file statically reachable from it ...", which chains two colons. A few sentences later the same bullet defines production source again ("production source is the static-import closure of `index.html` with HTML comments stripped"). (2) In the Async fixture section bullet, the new sentence about the lazy `import()` was inserted directly before "It renders a SKIPPED row, not a failure, when the fetch fails". "It" now reads as if it refers to the first Ctrl+Shift+T, not to the fixture section.
- **suggested_action:** In (1), delete "the static-import closure of `index.html`: " from the first sentence. The single definition later in the bullet, which mentions HTML-comment stripping, is enough. In (2), move the lazy-import sentence to the end of the bullet, or change "It renders" to "The section renders".
- **resolved_by:** verifier — status-sync: TASK-075 (Doc anchors bullet has one parenthesised definition of production source; Async fixture bullet now reads "When the fetch fails the section renders ...")

## FIND-SPRINT-019-43
- **source:** TASK-075 (verifier)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/dev/harness.js — grep `function renderPredicateFixtures` (badge is always PASS/FAIL); scripts/golden/runner.js:157-167 (`resultText` / `skipped`)
- **description:** The harness's two by-design skip rows ("Read the doc sources over HTTP", "Read the Sweet James fixture over HTTP") render a red FAIL badge with "SKIPPED — …" only in the Result cell. TASK-075 made the runner parse the Result cell to count them as skipped. That works (verified with mutation probes), but it leaves the runner's badge-SKIPPED branch dead (no harness row renders a SKIPPED badge), couples the runner to the harness's Result-field markup, and anyone pressing Ctrl+Shift+T in the Mac bundle still sees two red FAIL badges for expected skips.
- **suggested_action:** Give `renderPredicateFixtures` (or the two call sites) a skip variant that renders a SKIPPED badge and a `skip` class, then simplify the runner's `skipped` test back to the badge/class check.
- **resolved_by:** 

## FIND-SPRINT-019-44
- **source:** TASK-075 (verifier)
- **type:** claude-md
- **severity:** low
- **status:** open
- **location:** ARCHITECTURE.md:69-78 (Build & Run); ARCHITECTURE.md:10 (js/templates.js importers)
- **description:** TASK-075 plan step 6 asked for Build & Run to say "no build step; native ES modules over http". The section still ends with only "No build step required." and does not say that the modules require http:// (README.md:22 and the new ADR trade-off bullet do say it). Separately, the Entry Points `js/templates.js` bullet lists its importers as compile.js, partner.js, layouts/newsletter.js and editor.js, omitting js/dev/harness.js, which also imports it (dev-only, so arguably intentional, but the list reads as exhaustive).
- **suggested_action:** Add "The app is native ES modules, so it must be served over http://; opening index.html from disk does not work." to Build & Run, and either append "(and the dev harness)" to the importer list or say "production importers".
- **resolved_by:** 

## FIND-SPRINT-019-45
- **source:** TASK-075 (verifier)
- **type:** bug
- **severity:** medium
- **status:** open
- **location:** Email Builder.bat (`python -m http.server %PORT%`, `npx --yes serve . -l tcp://0.0.0.0:%PORT%`); EmailBuilder-Mac/Email Builder.command (same); README.md:22
- **description:** README.md:22 says "The server binds to `127.0.0.1` (localhost only) so nothing on your Wi-Fi can reach it." That is true for the manual commands above it, but both launchers (the "Simplest" path) bind all interfaces: `python -m http.server 8080` has no `--bind`, the npx fallback uses `tcp://0.0.0.0`, and both print "Also accessible over LAN". Run from the repo root, Email Builder.bat therefore serves the whole checkout (including `.git/` and `.soloflow/`) to the local network. Pre-existing, not introduced by TASK-075 (whose plan forbade behavioral launcher edits).
- **suggested_action:** Decide whether LAN access is wanted. If not, add `--bind 127.0.0.1` / `tcp://127.0.0.1` to both launchers and drop the "Also accessible over LAN" echo. If it is, move the README localhost sentence so it clearly applies only to the manual commands.
- **resolved_by:** 

## FIND-SPRINT-019-46
- **source:** SPRINT-019 (sprint-code-reviewer)
- **type:** improvement
- **severity:** medium
- **status:** open
- **location:** js/editor.js:2; js/partner.js:1; js/dev/harness.js:3
- **description:** mjml-browser CDN pin duplicated across three modules. Three tasks each wrote the full versioned URL inline: js/partner.js:1 (TASK-072), js/editor.js:2 (TASK-073) and js/dev/harness.js:3 (TASK-074) all read `import mjml2html from 'https://esm.sh/mjml-browser@4.15.3';`, plus the prose pin in ARCHITECTURE.md:50. Before the split there was one import line. A version bump that misses one site loads two MJML builds (two module URLs, no dedupe) and compiles template mode and partner mode with different MJML versions; the golden check only catches it if the two versions emit different bytes for the covered cases. Suspected tasks: TASK-072, TASK-073, TASK-074
- **suggested_action:** Re-export MJML once from the lowest module that needs it, e.g. add `export { default as mjml2html } from 'https://esm.sh/mjml-browser@4.15.3';` to js/compile.js (already imported by partner.js, editor.js and the harness) and change the three call sites to import `mjml2html` from it. Update the Module layering bullet in CODE-PATTERNS.md (partner.js no longer imports the URL directly) and keep ARCHITECTURE.md:50 as the single prose pin. Output-neutral; golden check must stay clean.
- **resolved_by:** 

## FIND-SPRINT-019-47
- **source:** SPRINT-019 (sprint-code-reviewer)
- **type:** improvement
- **severity:** medium
- **status:** open
- **location:** CLAUDE.md:13 (Test line); CODE-PATTERNS.md "Golden snapshots and the headless harness"
- **description:** Two node:test unit files added by different tasks are undocumented: scripts/golden/normalize.test.mjs (TASK-066, 2bcc077) and scripts/golden/helpers.test.mjs (TASK-072, 67c6cb6, sanitizeLinkUrl / escapeHtml). None of CLAUDE.md, CODE-PATTERNS.md, ARCHITECTURE.md or README.md mentions `node --test` or either file. CLAUDE.md:13 lists only `golden.mjs check` and `golden.mjs harness` as test commands, so an agent following CLAUDE.md never runs them. `node --test` in scripts/golden passes 12/12 in about 0.1s with no Edge or network, and is the only gate that covers the link-scheme sanitizer outside the browser. Suspected tasks: TASK-066, TASK-072
- **suggested_action:** Add `node --test scripts/golden/` to the CLAUDE.md Test line (first: fastest and offline), and add one bullet to the CODE-PATTERNS.md golden section naming both files, what they cover, and the rule that a node:test file may only import modules with no browser globals at evaluation time (js/helpers.js qualifies; js/preview.js does not, see FIND-SPRINT-019-48).
- **resolved_by:** 

## FIND-SPRINT-019-48
- **source:** SPRINT-019 (sprint-code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** CODE-PATTERNS.md:207 (Module layering); js/preview.js:33
- **description:** Module layering bullet misstates js/preview.js, and the docs call it pure while it has an import-time global side effect. CODE-PATTERNS.md:207 says "`js/preview.js` imports only `./helpers.js`"; js/preview.js has no import statements at all. js/preview.js:33-117 calls `Handlebars.registerHelper(...)` ten times at top level against the global from the classic Handlebars script, yet ARCHITECTURE.md lists preview.js under "The pure code lives in ...". Because js/state.js imports preview.js (for hooks.withPreviewLinkHandler), every importer of state.js also depends on the classic Handlebars script having run first, and no node:test file can import preview.js or state.js. Suspected tasks: TASK-072, TASK-073
- **suggested_action:** Fix CODE-PATTERNS.md:207 to "`js/preview.js` imports nothing local; it registers the SendGrid Handlebars helper shims on the global `Handlebars` when evaluated, so the classic Handlebars script must load first". Add the same caveat to the preview.js clause of the ARCHITECTURE.md Major Components preamble. Optionally move the registerHelper calls into an exported `registerHandlebarsShims()` called once from the js/editor.js init sequence, which makes preview.js genuinely pure (output-neutral; harness and golden must stay green).
- **resolved_by:** 

## FIND-SPRINT-019-49
- **source:** SPRINT-019 (sprint-code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/editor.js (129 exports); ARCHITECTURE.md:14 ("exports every top-level binding so the harness can reach them")
- **description:** Export-everything policy applied sprint-wide leaves most exports with no importer. Exports that no other file (js/, js/dev/harness.js, scripts/golden/*.mjs) imports: js/editor.js 70 of 129, js/partner.js 43 of 67, js/layouts/newsletter.js 24 of 42, js/preview.js 12 of 32, plus helpers 3, turndown 2, templates 1, letterhead 1. FIND-SPRINT-019-29 raised this for js/partner.js and two mutable exports only; TASK-073 then applied the same rule to js/editor.js and ARCHITECTURE.md now states it as policy. As a result `export` no longer signals module API, the layering bullet cannot be checked against the import graph, and a dead function in editor.js looks like public surface. Suspected tasks: TASK-072, TASK-073
- **suggested_action:** Once FIND-SPRINT-019-29 is handled, replace the policy: export a binding only when another module (including js/dev/harness.js) imports it, and drop `export` from the rest (an import-graph scan over the single-line import statements lists them). Reword ARCHITECTURE.md:14 to "exports what js/dev/harness.js imports". Output-neutral; harness rows still reach everything they import.
- **resolved_by:** 

## FIND-SPRINT-019-50
- **source:** SPRINT-019 (sprint-code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** js/dev/harness.js:1645
- **description:** Harness violates the comment-delimiter rule that names it explicitly. CODE-PATTERNS.md:206 says never write the HTML comment open/close characters "in `index.html` or any `js/` file (including `js/dev/harness.js`)" and to match them with `-{2}` instead, but js/dev/harness.js:1645 is `const stripHtmlComments = (t) => t.replace(/<!--[\s\S]*?-->/g, '');`. TASK-071 wrote the regex inside index.html's inline module script (where the HTML-parser hazard was real); TASK-074 carried it into js/dev/harness.js and is also the task that extended the rule to name the harness. Distinct from FIND-SPRINT-019-26 (js/preview.js:669-670 comment). Harmless today because the harness is outside the scanned production set, but the doc and the code disagree. Suspected tasks: TASK-071, TASK-074
- **suggested_action:** Rewrite the regex as `/<!-{2}[\s\S]*?-{2}>/g` (the form the rule recommends), or, if the harness is meant to be exempt now that it is an external file the anchor guard never scans, drop "(including `js/dev/harness.js`)" from CODE-PATTERNS.md:206 and say why. Fix together with FIND-SPRINT-019-26 so a grep for the delimiters across js/ returns nothing.
- **resolved_by:** 
