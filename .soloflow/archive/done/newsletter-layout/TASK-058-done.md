---
id: TASK-058
sprint: SPRINT-016
epic: newsletter-layout
status: done
summary: "Newsletter CTA band (yellow band, white button), Social row (headline/line + 7 round 40px icons from tpl.newsletter.social with placeholder/real-icon paths and a placeholder warning) and Trust band (#000306 band, tagline, two proof points, yellow button, fixed tel: phone line); contract fixture extended; harness Section 20i (9 rows); total 461"
executor_loops: 0
code_review_rounds: 0
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-058 — Newsletter blocks: CTA band, Social row and Trust band

## Commits
- 8786afa feat(TASK-058): newsletter CTA band, social row and trust band blocks

## What shipped
- `index.html`: `newsletter.social` config on the LR newsletter template (7 entries f/yt/ig/tt/in/X/www, `REPLACE_LR_ICON_*` placeholders, lernerandrowe.com URLs pending real profile links); registry entries `ctaBand`, `socialRow`, `trustBand` with pure builders `buildNlCtaBand` / `buildNlSocialRow` / `buildNlTrustBand`; 7-cell icon table generated from the config array (`isPlaceholderAsset` → `referralPlaceholder`, else `referralImage`), table `width="308px"` with `padding:0 2px` (Tier-2 adaptation: the plan's 336px/4px overflowed to 378px at 375px; shipped values fit with 12px slack); trust band phone from `n.phone` via `phoneDigits` → `tel:8449771900`; `newsletterWarnings` "N social icons are placeholders" only when a non-empty socialRow exists; Section 20g fixture extended (no other 20g counts affected — verified, not fudged); Section 20i (9 rows) + 1 Section 16 doc-anchor row (total 461).
- `EmailBuilder-Mac/index.html`: byte-identical snapshot refresh.
- `CHANGELOG.md` (2026-10-13), `ARCHITECTURE.md`, `README.md` (item 9, renumbered), `CODE-PATTERNS.md` (`nlButton` opts note).

## Verification
- Harness 461/461 over HTTP (executor and verifier). 48/48 captures of the 16 other templates byte-identical versus previous commit.
- Verifier APPROVED first try; code review CLEAN first try; test-writer NO_TESTS_NEEDED.
- Full 13-block Direction C issue built in the live UI through Add section: card titles 1–13 in design order; compiled HTML has all content markers in order, no `<mj-` leftovers, `*|ARCHIVE|*`/`*|UNSUB|*` once each, 0 `{{`, 0 `REPLACE_` in copied HTML, 144/144 Outlook conditionals balanced, 3 `tel:` links, 7 `border-radius:50%` placeholders; `#warn` coherent; Copy HTML equals View HTML modulo CRLF. Mobile: proof points stack; nothing exceeds the frame at 375px/360px.
- Escaping and `nlHref` confirmed; builders pure; serialization check for TASK-059 clean (block instance is `{ id, type, props }` with flat string props; functions live on the registry).

## Findings
New: FIND-28 (social row 308px table makes page 350px wide at 320px), FIND-29 (unnamed constants in social table width; `n.social` guarded inconsistently), FIND-30 (merge-defaults-then-`nlBlockIsEmpty` repeated four times; suggest `nlResolveBlock` for TASK-059's loader too). Notes on FIND-23 (CTA band with only button label renders empty yellow section) and FIND-27 (four hand-rolled headline variants).
