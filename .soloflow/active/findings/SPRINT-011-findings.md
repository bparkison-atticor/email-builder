---
sprint: SPRINT-011
pending_count: 1
last_updated: "2026-10-02T15:09:15.388Z"
---
# Findings Queue

## FIND-SPRINT-011-1
- **source:** SPRINT-011 (sprint-code-reviewer)
- **type:** improvement
- **severity:** low
- **status:** open
- **location:** index.html:1927
- **description:** Link-blue #0000ee is now a bare literal in three production sites, two of them identical — after IDEA-008 the URL and phone defaults collapsed to the same value:
  a.setAttribute("style", "color:#0000ee;text-decoration:underline;");   // autoLinkPhones, index.html:1736
  const urlLinkColor = linkColor || "#0000ee";                           // index.html:1927
  const phoneLinkColor = linkColor || "#0000ee";                         // index.html:1928
The file already names shared color defaults (DEFAULT_CTA_MICROCOPY_COLOR at index.html:1047); link-blue is the only output color default with no name.

Suspected tasks: TASK-043
- **suggested_action:** Add `const DEFAULT_LINK_COLOR = "#0000ee";` next to DEFAULT_CTA_MICROCOPY_COLOR. Replace urlLinkColor/phoneLinkColor with one `const anchorColor = linkColor || DEFAULT_LINK_COLOR;` and use DEFAULT_LINK_COLOR in autoLinkPhones(). Output stays byte-identical, so the Section 14 parity fixtures should stay green. Apply the same change to EmailBuilder-Mac/index.html.
- **resolved_by:** 
