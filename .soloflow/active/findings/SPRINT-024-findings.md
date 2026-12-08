---
sprint: SPRINT-024
pending_count: 7
last_updated: "2026-12-02T18:00:00.000Z"
---
# Findings Queue

SPRINT-024 started with missing infra: maestro; tests deferred.

## FIND-SPRINT-024-1
- **source:** TASK-104 (verifier)
- **type:** bug
- **severity:** low
- **status:** open
- **location:** js/editor.js:2304
- **description:** `flashCopyButton` captures the label's *current* text as the text to restore. `copyProofImage`'s synchronous refusals (no-preview, unsupported, partner-mode) call `fail()` → `flashCopyButton(els.proofImageBtn, 'Copy failed', null)` with no busy gate. If you click twice within 1.5 s, the second call records 'Copy failed' as the original, so the button stays labelled "Copy failed" until the next async run resets it to `PROOF_IMAGE_LABEL`. While a compile error is showing, every click takes the synchronous path, so the wrong label persists. In a browser without image clipboard support it is permanent. A pending flash timer from a synchronous failure can also overwrite the 'Copying…' label of a click made right after it. Copy HTML has the same latent issue for 'Copied' on double-clicks. It is more exposed here because synchronous failures flash and can repeat right away.
- **suggested_action:** Have `flashCopyButton` store the original label once per button (e.g. a `data-label` attribute or a WeakMap) and cancel any pending restore timer before starting a new flash. Alternatively, make `copyProofImage` restore `PROOF_IMAGE_LABEL` before calling `flashCopyButton` in `fail()`.
- **resolved_by:** 

## FIND-SPRINT-024-2
- **source:** TASK-104 (code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:10-12
- **description:** No CDN code is integrity-checked. The Quill CSS/JS tags use a floating major (`quill@2`), and neither they nor the Handlebars 4.7.8 tag have `integrity`/`crossorigin` attributes. TASK-104 adds a fourth main-realm CDN dependency, modern-screenshot 4.7.0, through `import()` in `loadProofLibrary` (js/editor.js:~2330), also with no integrity check. Its version is pinned exactly, so it is stricter than Quill, but it follows the same trust-the-CDN posture. A compromised jsDelivr response would run with full access to the page and the clipboard.
- **suggested_action:** Pin Quill to an exact version and add `integrity` + `crossorigin="anonymous"` to the three static tags. For the dynamic import, add a `<script type="importmap">` with an `integrity` map (Chromium 127+). Note that the `?retry=N` URLs from `proofLibraryUrl` are distinct URLs and would each need an entry, or the retry scheme would have to change. Record the posture in CODE-PATTERNS "CDN-first dependencies".
- **resolved_by:** 

## FIND-SPRINT-024-3
- **source:** SPRINT-024 (sprint-code-reviewer)
- **type:** bug
- **severity:** low
- **status:** open
- **location:** js/editor.js:2360
- **description:** Copy proof image can capture a different preview document than the one it pre-checked. Nothing pauses render() while a capture runs. scheduleRender() fires 150 ms after any form input, and dark-mode, device-width and Mode toggles reassign #preview srcdoc too. captureProofBlob() reads the document, then awaits the first-time library import and precheckProofImages (each fetch can take up to 15 s). It then re-reads the document and checks only `!doc || !doc.body`, without the readyState === complete check it applied earlier:

  await precheckProofImages(collectProofImageUrls([...doc.images].map(...)));
  doc = readDoc();
  if (!doc || !doc.body) throw new ProofImageError("not-ready");
  ... await lib.domToBlob(doc.body, {...})

If the marketer types while it says "Copying...", the captured document can be half-parsed, or newer than the one whose images were pre-checked. A new image URL then reaches the library unchecked, and the library silently swaps a failed image for a blank: the exact failure the precheck exists to prevent. Switching to Partner newsletter mode mid-capture makes the new document sandboxed and unreadable, so the user gets the "preview is still loading" message while in partner mode. domToBlob also awaits internally, so a srcdoc swap during it clones from a document that is being replaced.

Suspected tasks: TASK-104
- **suggested_action:** In captureProofBlob, keep the Document object read before the precheck and verify that readDoc() still returns that same object (and that readyState is still complete) after the precheck and after domToBlob. If it changed, throw a new ProofImageError code such as "preview-changed" ("The preview changed while copying. Click Copy proof image again.") and add that code to PROOF_ERROR_MESSAGES. Alternatively, record a render generation counter that render() increments and compare it before and after. Add a proof-image.test.mjs case for the new message and a harness row that calls render() between clicking and the capture finishing.
- **resolved_by:** 

## FIND-SPRINT-024-4
- **source:** TASK-105 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** commit 4baf6a2 (message trailer)
- **description:** Plan step 8 prescribed the trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, but commit 4baf6a2 carries `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. The code is unaffected. The attribution is wrong only in history. The commit is local on main and has not been verified as pushed.
- **suggested_action:** If attribution accuracy matters, amend the trailer before pushing (`git commit --amend` on a clean index only, so none of the user's dirty files get picked up). Otherwise accept it as is.
- **resolved_by:** 

## FIND-SPRINT-024-5
- **source:** TASK-105 (verifier)
- **type:** claude-md
- **severity:** low
- **status:** open
- **location:** scripts/golden/golden.mjs
- **description:** `golden.mjs capture` and `check` read the working-tree js/templates.js. When the user has uncommitted template work, a bugfix task cannot get a clean `check` pass: the picker form.html snapshots drift and untracked snapshot dirs appear for new templates. The plan made `golden.mjs check passes` an acceptance criterion anyway. For TASK-105 the executor restored and deleted the drift by hand, and the verifier had to prove the result by stripping the tokens from the committed diff. Nothing in CLAUDE.md or CODE-PATTERNS tells a task how to capture or check snapshots against HEAD only (e.g. from a `git worktree` or `git stash` of unrelated files).
- **suggested_action:** Document a dirty-tree procedure, such as running capture/check from a temporary `git worktree` of HEAD plus the task's changes. Or give golden.mjs a `--key`/`--only` filter so a task can recapture only the affected cases. Planners should then word the AC as "check passes for the affected cases."
- **resolved_by:** 

## FIND-SPRINT-024-6
- **source:** TASK-106 (verifier)
- **type:** claude-md
- **severity:** medium
- **status:** open
- **location:** .soloflow/active/plans/TASK-106-plan.md (step 4)
- **description:** The TASK-106 plan changed two newsletter slot sizes (600x338 to 598x337, 600x200 to 598x199) but only told the executor to update `nlImage(` calls, the CODE-PATTERNS bullet and README. It did not ask for a repo-wide grep for the old dimensions. The old sizes survive in 7 places: the user-facing promo-band select option `With image (600×200)` (js/layouts/newsletter.js:388), two builder comments (newsletter.js:184, :229), the ARCHITECTURE.md:39 newsletter bullet (which the CLAUDE.md "behavior changes ship with their docs" rule requires to be correct), README.md:72, and three Ctrl+Shift+T harness checks that assert the old values (js/dev/harness.js ~4216-4224, ~4281-4285, ~4575-4581). Those harness checks now fail. js/dev/harness.js was neither in files_owned nor files_readonly. The executor's report said "ARCHITECTURE.md had no referralImage/max-width references", which is true but beside the point: it grepped for the CSS, not for the sizes.
- **suggested_action:** Add to CODE-PATTERNS (Documentation Conventions) or CLAUDE.md: "When a task changes a size, label or other literal value, `git grep` the old literal across js/, js/dev/harness.js, *.md and index.html, and list every hit in files_owned (or note it as user-dirty and edit it uncommitted)." Planners should include js/dev/harness.js in files_owned whenever a builder's output changes.
- **resolved_by:** 

## FIND-SPRINT-024-7
- **source:** TASK-106 (verifier)
- **type:** cleanup
- **severity:** low
- **status:** open
- **location:** commits 3e149ce, 759f5fa
- **description:** TASK-106 landed as two commits. 3e149ce accidentally committed 51 `*/form.html` snapshots containing template-picker drift from the user's uncommitted js/templates.js (in-progress template names). 759f5fa reverts them, so the net HEAD~2..HEAD diff has no form.html change (verified). But 3e149ce on its own is inconsistent: its form.html snapshots do not match its own templates.js, so `golden.mjs check` fails at that commit (a bisect hazard), and unreleased template names sit in history. Both commits also carry `Co-Authored-By: Claude Sonnet 5.5` instead of the Opus trailer the plan asked for (same as FIND-SPRINT-024-4). Main is local only, 190 commits ahead of origin.
- **suggested_action:** Before pushing, squash 759f5fa into 3e149ce, e.g. `git reset --soft HEAD~2` followed by a commit of the already-staged paths only (check `git diff --cached --name-only` first so none of the user's dirty files get in), and fix the trailer at the same time. Or accept it as is.
- **resolved_by:** 
