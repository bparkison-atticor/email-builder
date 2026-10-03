---
sprint: SPRINT-014
visual_mobile: not_applicable
visual_web:    not_applicable
regressions_count: 0
flows_tested: 0
flows_deferred: 0
---

## Integration Tests

- Sprint: SPRINT-014 (HEAD 2606f99, base 6b993f8)
- Status: ALL_PASS. There are no regressions and no pre-existing failures.
- Harness: 351 total, 351 passed, 0 failed, across 27 sections.

### Per-check results

1. **Full harness on HEAD: PASS.** Ctrl+Shift+T gave 351/351 PASS across 27 sections. There were no failed rows, no page exceptions and no clipboard writes. The fixture section ran because the page was served from the repo root.
2. **Template-mode output unchanged vs base: PASS.** Base (`git show 6b993f8:index.html`) and HEAD were served on separate ports. Each template got a fresh load and was selected with no typing, then View HTML was compared. All 14 templates are byte-identical (same char count and SHA-256), with 0 page exceptions.

   | Template | Chars | SHA-256 prefix |
   |---|---|---|
   | KLG ENG Promo | 11883 | 0e4dd9cd |
   | KLG ESP Promo | 12053 | ba784640 |
   | KP ENG Promo | 12102 | 1dbd4603 |
   | KP ENG Referral | 14539 | 4489e093 |
   | KP ENG Transactional | 12631 | 692f313b |
   | LR ENG Promo | 11362 | 13a275c7 |
   | LR ESP Promo | 11408 | 1d651558 |
   | NDC ENG Promo | 11724 | 2723f761 |
   | NJC ENG Promo | 12052 | 0f1f096a |
   | NDC WK ENG Referral | 23007 | 242a8939 |
   | PDV ENG Promo | 12443 | b3fde1e1 |
   | PDV ESP Promo | 12566 | 5fef705a |
   | PL ENG Promo | 12414 | 53b8861d |
   | WK ENG Promo | 12222 | e93723b9 |

3. **Partner pipeline end to end: PASS.** `fixtures/SJ-Newsletter-100126.html` was uploaded through `#partnerFile`.
   - Status line: "Loaded SJ-Newsletter-100126.html (107.3 KB). Outer wrapper document removed."
   - `#warn` showed 4 lint warnings: dev storage host, Sep26 campaign tag, double slash, and the TikTok home link.
   - View HTML was 106927 chars.
   - Main Copy wrote nothing to the clipboard and opened `#linkReportModal`, which listed the 4 warnings and the removed Mailchimp rows.
   - `#linkReportCopy` wrote exactly 1 entry of 106927 chars, byte-equal to View HTML.
   - `#linkReportCancel` wrote 0 entries.
   - The clipboard was stubbed in the page.
4. **Section 16 anchor-drift guard: PASS.** Every row passed. CODE-PATTERNS.md has 39 anchors (minimum 18) and ARCHITECTURE.md has 25 (minimum 4). The new anchors are found: `rewritePartnerUtm`, `buildReferralHeaderTable` and `findElementRange`.
5. **Mac snapshot: PASS.** `cmp` reports `index.html` and `EmailBuilder-Mac/index.html` as byte-identical.
6. **localStorage keys: PASS.**
   - Source: the storage call sites and `emailBuilder.*` key literals are the same in base and HEAD.
   - Runtime: a fresh profile went through upload, View HTML, report, Copy, Cancel and a switch back to template mode. Afterwards both localStorage and sessionStorage still had 0 keys.
7. **CHANGELOG / ARCHITECTURE coherence: PASS.** The five entries agree with each other and with ARCHITECTURE. The pipeline order matches (unwrap, header, Mailchimp removal, footer swap, UTM, lint). Both documents say the mode is session-only, and the 351 / 12-row lint / 1 fixture counts are consistent.
   - One minor, non-blocking note: the dated TASK-047 entry says the Mac snapshot "was NOT refreshed in this change". TASK-048 later refreshed it. This is accurate history, so no action is needed.

### Notes

- The working tree has a modification to `.soloflow/active/findings/SPRINT-014-findings.md` that existed before this run. The verifier did not make it.
- Process hygiene:
  - Two python http.server processes ran on ports 8611 and 8612, plus one headless Chrome on CDP port 9611 with a scratchpad profile.
  - Only these PIDs were stopped: 37332, 53824, and 55948 with its children.
  - The real clipboard was never touched.
  - Scratch output is in `scratchpad\sv014\`, with per-template output in `out-base\` and `out-head\`.

## Regressions

None.
