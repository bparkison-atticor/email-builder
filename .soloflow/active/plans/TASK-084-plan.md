---
id: TASK-084
title: "Re-host the Sweet James partner logo and Sweeney Merrigan badges on the SendGrid CDN (needs user input)"
idea: SPRINT-011-019-proposal (B16)
status: approved
created: 2026-11-03T00:00:00Z
files_owned:
  - js/templates.js
  - js/dev/harness.js
  - README.md
  - CHANGELOG.md
  - scripts/golden/snapshots/kpSweetJamesReferral--default/compiled.html
  - scripts/golden/snapshots/kpSweetJamesReferral--full/compiled.html
  - scripts/golden/snapshots/kpSweetJamesReferral--full/preview.html
  - scripts/golden/snapshots/sweeneyMerrigan--default/compiled.html
  - scripts/golden/snapshots/sweeneyMerrigan--full/compiled.html
  - scripts/golden/snapshots/sweeneyMerrigan--full/preview.html
  - scripts/golden/snapshots/sweeneyMerriganEs--default/compiled.html
  - scripts/golden/snapshots/sweeneyMerriganEs--full/compiled.html
  - scripts/golden/snapshots/sweeneyMerriganEs--full/preview.html
  - scripts/golden/snapshots/partner--sj-fixture/compiled.html
  - scripts/golden/snapshots/partner--sj-fixture/preview.html
files_readonly:
  - CLAUDE.md
  - ARCHITECTURE.md
  - CODE-PATTERNS.md
  - js/partner.js
  - .soloflow/active/inputs/TASK-084-rehost.txt
  - "CHANGELOG.md history entries (2026-08..10 hotlink notes)  # historical; never rewritten"
  - "EmailBuilder-Mac/js/templates.js  # bundle copy, refreshed at bundle time; intentionally excluded"
  - "EmailBuilder-Mac/js/dev/harness.js  # bundle copy, refreshed at bundle time; intentionally excluded"
  - .soloflow/active/findings/SPRINT-012-findings.md
  - .soloflow/active/findings/SPRINT-015-findings.md
acceptance_criteria:
  - criterion: "Every URL the user supplied replaces its hotlink in js/templates.js; 'keep' lines leave that hotlink untouched"
    verification: "For each non-keep input line: grep -c '<new url>' js/templates.js returns 1 for sj_logo_url and 2 for each sm_* url, and grep -c '<old url>' js/templates.js returns 0"
  - criterion: "Config comments and README no longer describe a replaced image as hotlinked"
    verification: "If sj_logo_url was replaced: grep -c 'hotlinked from sweetjames.com' js/templates.js returns 0. If all three sm_* urls were replaced: grep -c 'Hotlinked from sweeneymerrigan.com' js/templates.js returns 0 and grep -c 'hotlinked from sweeneymerrigan.com' README.md returns 0"
  - criterion: "Golden snapshots change only by the URL swap"
    verification: "The done report shows a scratch script that maps each new URL back to its old URL in every changed snapshot and gets the HEAD bytes exactly; node scripts/golden/golden.mjs check is clean after recapture"
  - criterion: "Harness green with the badge row updated; total unchanged"
    verification: "node scripts/golden/golden.mjs harness reports fail 0, skip 0, total = T0"
  - criterion: "Gutter decision recorded"
    verification: "The done report states the gutter value from the input file; with 'accept', FIND-SPRINT-015-1 is reported as won't-fix; with 'follow-up', the report proposes the follow-up task; no gutter code changes in this task"
  - criterion: "CHANGELOG entry"
    verification: "The first '## ' entry of CHANGELOG.md names TASK-084 and lists each replaced image"
depends_on: []
estimated_complexity: low
epic: null
test_strategy:
  needed: true
  justification: "The Sweeney Merrigan badge harness row hard-codes the hotlink URL prefix and must follow the config; output changes are pinned by the golden recapture."
  targets:
    - behavior: "Recognized by row asserts the three badge <img> tags using the configured badge URLs (not a hard-coded sweeneymerrigan.com prefix) at 99x30, 76x30, 98x30"
      test_file: "js/dev/harness.js"
      type: integration
prerequisites:
  - check: 'f=.soloflow/active/inputs/TASK-084-rehost.txt; test -f "$f" || exit 1; t=$(tr -d "\r" < "$f"); for k in sj_logo_url sm_best_lawyers_url sm_super_lawyers_url sm_bbb_url; do printf "%s\n" "$t" | grep -Eq "^$k: (keep|https://cdn[.]mcauto-images-production[.]sendgrid[.]net/[^[:space:]]+)$" || exit 1; done; printf "%s\n" "$t" | grep -Eq "^gutter: (accept|follow-up)$"'
    fix: "Upload the images to the SendGrid image CDN, then create .soloflow/active/inputs/TASK-084-rehost.txt with five lines: 'sj_logo_url: <url or keep>', 'sm_best_lawyers_url: <url or keep>', 'sm_super_lawyers_url: <url or keep>', 'sm_bbb_url: <url or keep>', 'gutter: accept' or 'gutter: follow-up'"
    description: "The new image URLs and the small-screen gutter decision can only come from the user (SendGrid account access and a product call); the task cannot start without them."
    blocking: true
---

# Re-host the Sweet James partner logo and Sweeney Merrigan badges on the SendGrid CDN (needs user input)

## Objective

Four images that ship to subscribers are hotlinked from third-party sites. They leak opens (IP, user agent) to those sites and break if the files move (FIND-SPRINT-012-7, FIND-SPRINT-017-2):
- `kpSweetJamesReferral.referral.partnerLogoUrl` (`https://sweetjames.com/sjcoms/sj-logo-aa-blue.png`, a 2126x655 PNG of about 95 KB shown at 198x61), which also appears in the partner newsletter header;
- the three "Recognized by" badges in `sweeneyMerrigan` and `sweeneyMerriganEs`.

Once the user has uploaded copies to the SendGrid image CDN, this task swaps the URLs in `js/templates.js`, updates the comments, README and the one harness row that pins the old URLs, and recaptures the affected snapshots. It also records the user's decision on the Sweet James small-screen gutter (FIND-SPRINT-015-1). That decision needs no code here.

## User action required before this task can start

The blocking prerequisite fails until `.soloflow/active/inputs/TASK-084-rehost.txt` exists with valid lines. The user should:

1. **Sweet James logo:** upload a copy resized to **396x122** (2x the 198x61 slot, the same aspect ratio as the 2126x655 original, so `partnerLogoHeight: 61` stays) to the SendGrid image CDN. Put its URL on `sj_logo_url:`, or write `keep` to leave the hotlink.
2. **Sweeney Merrigan badges:** upload the three current files unchanged. They are 300x91 Best Lawyers, 300x119 Super Lawyers and 300x92 BBB, so the configured widths and heights stay valid. Put the URLs on `sm_best_lawyers_url:`, `sm_super_lawyers_url:` and `sm_bbb_url:`, or `keep`.
3. **Gutter:** in the 375px preview, Sweet James content sits inset by about 17px of `#d0d0d0` while the KP header and footer are full-bleed white. Write `gutter: accept` to leave it, or `gutter: follow-up` to have a separate task designed (it needs phone-width styling the body-only header fragment cannot carry inline).
4. **Separately (no code):** ask Sweet James to re-host the logo in their block `b17`, which points at a development storage bucket.

If the user declines to re-host anything (all `keep`) and accepts the gutter, close this task instead of running it.

## Implementation Steps

1. **Completeness gate (re-run before reporting COMPLETED).** Run `grep -rn -e 'sjcoms/sj-logo-aa-blue' -e 'sweeneymerrigan.com/wp-content' . --exclude-dir=.git --exclude-dir=.soloflow`. At HEAD it matches:
   - `js/templates.js`;
   - `js/dev/harness.js` (the badge row);
   - 11 snapshot files (listed in `files_owned`);
   - `CHANGELOG.md` history (never edited);
   - the `EmailBuilder-Mac/js/` copies (excluded).
   
   After the task, for each replaced URL only the excluded files and `CHANGELOG.md` history may still match.

2. **Read inputs.** Read `.soloflow/active/inputs/TASK-084-rehost.txt` (strip `\r`). For each key, note `keep` or the new URL. Open each new URL once (HTTP 200, an image content-type) and record the result. If any URL fails, stop and report BLOCKED with that URL.

3. **Baseline.** Run `node scripts/golden/golden.mjs harness` (record T0) and `check` (clean).

4. **`js/templates.js`** (non-`keep` keys only).
   - `sj_logo_url`: replace the `partnerLogoUrl` value. In the comment above `logoUrl` (grep `The Sweet James file is hotlinked`), delete the two-line "The Sweet James file is hotlinked from sweetjames.com, not the SendGrid CDN." sentence. Keep the aspect-ratio sentence and update "Sweet James 2126x655" to "Sweet James 396x122".
   - `sm_*`: replace each badge `url` in both `sweeneyMerrigan` and `sweeneyMerriganEs` (two occurrences each). Keep `alt`, `width` and `height`. If all three were replaced, change the comment `Hotlinked from sweeneymerrigan.com for now; swapping each url for a SendGrid CDN copy is a config-only edit.` to `Hosted on the SendGrid CDN.` and keep the rest of the comment. If only some were replaced, say which ones are still hotlinked.

5. **Harness (`js/dev/harness.js`, row "Recognized by row: …").** Replace the hard-coded `https://www.sweeneymerrigan.com/wp-content/uploads/2025/09/${file}` with the configured URL. Build the expected list from `lhTpl.letterhead.footer.badges.map(b => [b.url, b.alt, b.width])` and assert `<img src="${url}" alt="${alt}" width="${w}" …`, with the existing style string unchanged. Change "hotlinked from sweeneymerrigan.com" in the label to "from the configured badge URLs" and update the description. The row count is unchanged.

6. **Golden.** Run `node scripts/golden/golden.mjs check`. Expect only the snapshot files in `files_owned` that carry a replaced URL. In a scratch script, read each changed file, replace every new URL with its old URL, and compare with `git show HEAD:<path>`; all must be identical. Paste the per-file result into the done report. Then run `capture`, commit the snapshots with the code, and re-run `check` (clean) and `harness` (T0, fail 0, skip 0).

7. **Docs.**
   - **`README.md`:** in the Sweeney Merrigan letterhead paragraph (grep `hotlinked from sweeneymerrigan.com`), replace "hotlinked from sweeneymerrigan.com, so move them to the SendGrid CDN before production sends" with "hosted on the SendGrid CDN" when all three were replaced. Leave the generic `badges` schema sentence and the Keches sentence unchanged.
   - **`CHANGELOG.md`:** new top entry `## <execution date> — Changed: partner logo and Sweeney Merrigan badges served from the SendGrid CDN`, listing each replaced image (old host → SendGrid CDN), the unchanged dimensions, the recaptured snapshots, and the gutter decision (no code change). Do not edit older entries.

8. **Gutter.** No code. With `accept`, state in the done report that FIND-SPRINT-015-1 is accepted as won't-fix. With `follow-up`, propose a one-paragraph follow-up task in the done report (phone-width side padding or gray for the KP header and footer, plus correcting the "#ffffff body" assumption in `.soloflow/active/plans/TASK-052-plan.md` / IDEA-011 if still referenced).

## Acceptance Criteria

1. Every supplied URL replaces its hotlink; `keep` leaves it alone.
2. Hotlink comments and the README note are updated for the replaced images.
3. Snapshots differ from HEAD only by the URL swap, and are recaptured and committed.
4. The badge row reads the configured URLs; the harness total is unchanged and green.
5. The gutter decision is recorded with no code change.
6. The CHANGELOG entry exists.

## Test Strategy

One existing harness row (the Sweeney Merrigan "Recognized by" row) is made config-driven so it tracks the swapped URLs. The partner header row already reads `partnerLogoUrl` from config. The golden recapture is the end-to-end check, and Step 6's reverse-mapping script proves nothing but the URLs changed.

## Hardest Decision

How to block on user input deterministically. The plan uses the `prerequisites` mechanism (probed by sprint-initiator, `blocking: true`) against a small input file the user creates, rather than a status flag that nothing enforces. The check accepts `keep` per image, so a partial re-host (for example badges only) can still run. It requires the SendGrid image CDN host, so an accidental hotlink cannot satisfy it.

## Rejected Alternatives

- **Executor downloads and re-hosts the images itself:** this needs the user's SendGrid account, so it is impossible.
- **Fold the gutter styling into this task:** the KP header and footer are body-only fragments with inline styles. Phone-width padding needs a media query in the partner document head or a different structure. That is a design task, so it is kept to a recorded decision here.
- **Include the Keches v2 badges (hotlinked from kecheslaw.com, same class):** they are not in B16's scope. Raise them with the user alongside this upload if wanted.

## Lowest Confidence Area

- **The prerequisite probe runs under `bash -c` from the project root.** The check strips CRLF so a file saved in Notepad passes. A UTF-8 BOM on the first line would still fail the `sj_logo_url` match. If the probe fails on a correct-looking file, re-save it without a BOM.
- **CDN URL shape.** The check only requires the `cdn.mcauto-images-production.sendgrid.net` host. Step 2's HTTP probe is what confirms each URL actually serves an image.
