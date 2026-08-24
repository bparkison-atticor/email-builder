---
id: TASK-036
sprint: SPRINT-010
epic: richtext-output-fidelity
status: done
summary: "Replaced PassthroughLink.sanitize's blanket passthrough with an explicit link scheme allowlist (http/https/mailto/tel/sms), closing the javascript:/data: href path to the preview's window.open"
executor_loops: 1
code_review_rounds: 1
visual_mobile: not_applicable
visual_web: not_applicable
---

# TASK-036 — Done Report

## What shipped

- `LINK_SCHEME_ALLOWLIST = ['http:', 'https:', 'mailto:', 'tel:', 'sms:']` + rewritten `PassthroughLink.sanitize`: control-char-stripped lowercased probe (defeats tab/newline/case obfuscation), `{{` and `#` early returns (Handlebars tokens, in-page anchors), scheme-less passthrough (bare hosts), `'#'` on allowlist miss (deliberately not Quill's `about:blank`, which PREVIEW_LINK_HANDLER would open).
- New harness section "PassthroughLink.sanitize — link scheme allowlist": LINK_SANITIZE_FIXTURES with 7 deny + 8 allow fixtures (allow shapes traced to buildLinkHref and DEFAULT_UNSUBSCRIBE), via the TASK-035 shared renderers with a documented `opts.json` rationale; test-writer added a 16th fixture pinning null-input coercion.
- Doc corrections: README link-button bullet (separates what the button produces from what the sanitizer allows inbound — corrected once after verifier caught a false mailto:/sms: claim), ARCHITECTURE PassthroughLink sentence, CODE-PATTERNS sanitization contract (scheme allowlist as second boundary) + widened opts.json rationale, dated CHANGELOG entry.

## Commits

- `bff8f63` fix(TASK-036): replace PassthroughLink.sanitize blanket passthrough with scheme allowlist
- `05700fc` test(TASK-036): add PassthroughLink.sanitize harness section
- `d40fbd6` docs(TASK-036): correct link-sanitizer docs to name the scheme allowlist
- `2e3190e` docs(TASK-036): separate link-button output from inbound-href sanitizer allowlist (verifier round)
- `0b68a50` docs(TASK-036): widen opts.json rationale to cover LINK_SANITIZE_FIXTURES (code-review round)
- `e6f1989` test(TASK-036): pin non-string input coercion for PassthroughLink.sanitize

## Verification

- Verifier: NEEDS_CHANGES (one false README claim) → fixed → APPROVED. Independent adversarial pass: shipped sanitize source extracted and run against 22 probes beyond the fixtures (NUL/control positions, filesystem:/blob:/about:/view-source:/file:/intent:, polyglots, non-string inputs) — all denied; proof the probe strips a superset of what the WHATWG parser strips (deny direction cannot be under-approximated). Live headless-Chromium: full harness 18 sections / 171 rows / 0 failures; dialog E2E round-trips (URL variable + phone) with correct prefill; paste path confirmed routing through sanitize (ClipboardEvent probes incl. HTML-entity forms → '#').
- Code review: IMPROVEMENTS_NEEDED (opts.json usage falsified a CODE-PATTERNS normative bullet; missing call-site rationale comment) → both doc-only fixes applied in 0b68a50, delta confirmed by orchestrator. No security findings; {{-prefix residual pre-triaged as FIND-SPRINT-010-12.
- Test-writer: TESTS_WRITTEN (null-input fixture; all 16 fixtures pass against extracted shipped source).

## Findings

- Logged: FIND-SPRINT-010-12 (medium — `{{x}}javascript:...` bypasses the {{-prefix escape hatch; reachable in preview, Chromium blocks the navigation; plan-deferred defence-in-depth at the window.open boundary), FIND-SPRINT-010-13 (low — fixture run callback calls sanitize twice), FIND-SPRINT-010-14 (low, claude-md — docs-in-same-commit convention wording vs established separate-commit practice).
- Resolved: none.

## Notes

- Silent-deny behavior (rejected schemes become '#' with no marketer-visible warning) noted by reviewer as defensible; a showWarn() surface exists if this ever needs signaling.
- Executor gotchas recorded: Edit-tool JSON transport decodes literal \u-escapes into real control chars (fixed via Node script); `<\/script>` escaping required inside the data: fixture.
