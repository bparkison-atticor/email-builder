---
sprint: SPRINT-016
visual_mobile: not_applicable
visual_web:    not_applicable
regressions_count: 0
flows_tested: 0
flows_deferred: 0
---

# Sprint Verification: SPRINT-016 (newsletter-layout)

HEAD c8b8a6d, base 7028a6f. Overall status: **PASS**. No regressions were found and no pre-existing failures were observed. Visual verification is not applicable in Lite.

## Integration Tests (sf:integration-tester report)

### 1. Harness runs
The harness is the in-page Ctrl+Shift+T suite. It was served over python http.server and driven by headless Chrome via CDP.

| Run | Total | Pass | Fail | Skipped |
|---|---|---|---|---|
| HEAD, default template | 473 | 473 | 0 | 0 |
| HEAD, lernerRoweNewsletter selected first | 473 | 473 | 0 | 0 |

No Playwright-only rows appeared. Both runs rendered 36 section headers.

### 2. Base vs HEAD output comparison
The base was `git show 7028a6f:index.html`, served from a scratch directory. Each template was checked in four states:
- default
- filled CTA with a URL variable
- filled CTA with a phone number
- phone CTA type with an empty destination

For each state the tester compared the View HTML (`#rawHtml`) and the preview `srcdoc`.

All 16 pre-existing templates were byte-identical in all four states, for both View HTML and srcdoc. That is 64 of 64 comparisons with 0 diffs. The templates were kechesLead, kechesLeadEs, kellerPostmanLead, kpSweetJamesReferral, kellerPostman, lernerRoweV2, lernerRowe, lernerRoweEs, nationalDisabilityCenter, nationalJusticeCenter, ndcWkReferral, parrishDevaughn, parrishDevaughnEs, postmanLaw, sweeneyMerrigan and wettermarkKeith.

The only DOM difference was new `.seg` ids such as `newsletterSeg`, which is expected and does not affect output. HEAD has 17 templates, the extra one being `lernerRoweNewsletter`.

### 3. Cross-task seams (lernerRoweNewsletter, built through the UI)
The issue was built in this order:
1. intro letter
2. section header
3. article, imageTop layout
4. article, imageLeft layout
5. article, imageRight layout
6. article, compact layout
7. stat strip
8. section header
9. promo band
10. CTA band
11. social row
12. trust band

The task text says "13-block" but lists 12 items, so both versions were run. The 13-block run adds a third section header before the social row.

| Check | 12-block | 13-block |
|---|---|---|
| Compile errors | 0 | 0 |
| Console errors | 0 | 0 |
| Residual `<mj-` tags | 0 | 0 |
| Outlook conditionals (open / close) | 136 / 136 | 142 / 142 |
| `*\|ARCHIVE\|*` | 1 | 1 |
| `*\|UNSUB\|*` | 1 | 1 |
| `{{` | 0 | 0 |
| `REPLACE_` | 0 | 0 |

- **Warnings:** the only warnings were the two expected asset-placeholder notices, one for the masthead logo and one for the 7 social icons.
- **Copy HTML:** checked through a stubbed `clipboard.writeText`. The copied text was byte-identical to View HTML.
- **Save, reload, load (TASK-059 over TASK-054..058):**
  - Save draft produced a 4,623-byte JSON file and left `localStorage` empty.
  - After a page reload, Load draft restored 12 (and 13) sections and switched the template to lernerRoweNewsletter.
  - View HTML after loading was byte-identical to the original.
  - Re-saving produced a draft identical to the first save.
- **Partner-mode round trip (TASK-053/054):** the block list was preserved and View HTML was byte-identical after returning to template mode.
- **Switch to a SendGrid template and back (TASK-053 `syncDestinationUi`):**
  - Newsletter to kechesLead: the UI matched a fresh-page kechesLead exactly once the shared preheader was cleared. The preheader carries over between templates by design. This covered the segs, hints, copy title and Test data toggle, and View HTML was byte-identical.
  - Switching back to the newsletter kept all blocks.
  - A second hop through kellerPostman behaved the same way.

### 4. Doc drift
- The Section 16 doc-anchor rows are green.
- `cmp index.html EmailBuilder-Mac/index.html` reports the files as identical.
- `grep -c -P '\x00' index.html` returns 0.
- CHANGELOG has exactly 7 entries dated 2026-10-13, one per task.
- The top CHANGELOG entry states a harness total of 473, which matches the measured count.

### 5. Shared-helper caller audit
- **`buildCtaBlock(cta, tpl, opts = {})` (TASK-055):**
  - The pre-existing 2-argument callers in `buildMjml` and the letterhead path are unchanged.
  - `alignAttr` is empty unless `opts.align` is set.
  - The only new caller is the newsletter CTA band.
- **`referralPlaceholder` (TASK-053):**
  - The pre-existing callers pass no `fill` or `fontFamily`.
  - The defaults `#EEF1F6` and `REFERRAL_SANS` equal the old hardcoded values.
  - The new newsletter callers pass their own values.
- The byte-identical result in section 2 confirms that the existing callers are unaffected.

### Environment and cleanup
- **Servers:** the tester launched http.server on port 8141 (PID 136512, repo) and port 8142 (PID 12444, base copy), then stopped both by PID.
- **Headless Chrome:** each instance used its own scratchpad `--user-data-dir` and was killed by its own spawned PID. None remain.
- **Not touched:** nothing was killed by image name, and the unrelated server on port 8093 was left alone.
- **Repo state:** no source or test files were modified and nothing was committed.

## Regressions
None.
