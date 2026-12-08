import { state, hooks } from '../state.js';
import { getOwnerEditor, clearCopyErrorTimer, templateSelect, els, PassthroughLink, richToolbar, allowedFormats, bodyAboveQuill, bodyBelowQuill, microcopyToolbar, microcopyFormats, ctaMicrocopyQuill, linkModal, linkDestination, linkTypeButtons, getLinkType, updateLinkFields, openLinkModal, closeLinkModal, applyLink, linkDestinationHint, ctaTypeButtons, getCtaType, updateCtaFields, createRichEditor, turndownScopeQuill, readCtaContent, buildMjml, readReferralContent, readLetterheadContent, readTurndownContent, applyTurndownVariantDefaults, readNewsletterContent, TEMPLATE_ERROR_SOURCES, attributeTemplateError, mjmlWarningLine, setRichEditorHtml, applyDarkMode, loadTestData, parseTestData, render, testDataToggle, darkClientControl, darkNote, syncDarkNote, onDarkModeToggle, templateFormLayout, seedLetterheadDefaults, seedTurndownDefaults, nlEditors, renderNewsletterBlockForms, removeNewsletterBlock, duplicateNewsletterBlock, applyNewsletterDraft, onCtaToggle, ctaToggle, promoToggle, recipientToggle, clearPromoFields, clearAllInvalid, copyErrorEl, runCopyAction, validatePartnerCopy, runPartnerCopyAction, linkReportModal, linkReportCopy, openLinkReport, renderTestDataRows, autoSizeTestData, refreshTestDataFields, getTestDataFieldPaths, setTestDataView, addTestDataField, tenantPicker, templatePicker, getSelectedTenant, setSelectedTenant, selectTenant, pickTemplate, syncPickersFromTemplate, restoreStoredTenant, setPartnerMode, showCopyError, copyProofImage, settingsPanel, urlVariableStore, linkVariableOptions, ctaFieldCopy, getCtaVariableValue, setCtaVariableValue } from '../editor.js';
import mjml2html from 'https://esm.sh/mjml-browser@4.15.3';
import { PROOF_IMAGE_LIBRARY_URL, ProofImageError, humanizeProofImageError } from '../proof-image.js';
import { createSettingsPanel, SETTINGS_EMPTY_TEXT } from '../settings-panel.js';
import { URL_VARIABLES_SECTION_ID, renderUrlVariablesSection } from '../url-variables-section.js';
import { emptyOverrides, parseLibraryFile, createUrlVariableStore, removeEntry, upsertEntry, URL_VARIABLE_DEFAULTS } from '../url-variables.js';
import { DEFAULT_UNSUBSCRIBE, turndownConfig, templates, tenants } from '../templates.js';
import { listTenants, tenantTemplateGroups, resolveStoredTenant, TENANT_STORAGE_KEY, isTransactionalTemplate } from '../template-groups.js';
import { DEFAULT_FONT, buildMicrocopyBlock, ctaButtonPadding, buildCtaBlock, REFERRAL_SANS, isPlaceholderAsset, referralPlaceholder, serializePromoCard, humanizePromoError } from '../compile.js';
import { LINK_SCHEME_ALLOWLIST, wireSegControl, escapeHtml, buildLinkHref, normalizeLinkTarget, hasRichHtml, richTextToMjText, plainTextLength, humanizeTemplateError, humanizeMjmlError, readStoredValue, createModuleToggle, validatePromoFields } from '../helpers.js';
import { isLetterheadLayout, isLetterheadSMLayout, buildLetterheadMjml, buildLetterheadSMMjml, buildLetterheadBadgeRow } from '../layouts/letterhead.js';
import { isNewsletterLayout, templateDestination, DESTINATION_UI, moosendPreviewLinks, nlHref, NEWSLETTER_BLOCK_TYPES, buildNewsletterBlock, buildNewsletterMjml, newsletterWarnings, nlCreateBlock, nlMoveBlock, nlRemoveBlock, nlDuplicateBlock, NEWSLETTER_DRAFT_VERSION, serializeNewsletterDraft, parseNewsletterDraft, humanizeDraftError } from '../layouts/newsletter.js';
import { isReferralLayout, referralAssetUrls, buildReferralHeaderTable, buildReferralMjml } from '../layouts/referral.js';
import { isTurndownLayout, buildTurndownPanel, turndownVariantDefaults, buildTurndownMjml } from '../layouts/turndown.js';
import { SWEET_JAMES_PARTNER, humanizePartnerError, unwrapPartnerHtml, partnerSentenceHtml, buildPartnerHeaderMjml, getPartnerHeaderHtml, injectPartnerHeader, findHtmlCommentRanges, findElementRange, findEnclosingElement, findPartnerHrefs, removeMailchimpArtifacts, PARTNER_DISCLAIMER_SLOT, buildPartnerFooterMjml, getPartnerFooterHtml, pnFindDisclaimer, classifyPartnerHref, rewritePartnerUtm, slugifyPartnerLabel, rewritePartnerLinks, buildLinkReportHtml, partnerIssueDate, lintPartnerSource, buildPartnerNewsletter, pnFindLayoutAnchors } from '../partner.js';
import { TEST_DATA_STORAGE_KEY, SAMPLE_TEST_DATA, buildTestDataContext, safeAttrHtml, injectPreviewStyle, gmailDarkTransform, parseCssColor, relLuminance, contrastRatio, rgbToHsl, remapLightness, liftForContrast, OUTLOOK_DARK_SURFACE, remapInlineColors, outlookDarkTransform, detectAuthorDarkScheme, appleMailDarkTransform, DARK_MODE_TRANSFORMS, DARK_MODE_CLIENT_NOTES } from '../preview.js';
import { TEST_DATA_HELPER_NAMES, TEST_DATA_SEEDED_KEYS, scanTemplateDataPaths, setTestDataPath } from '../testdata.js';

// ============================================================================
// ===== DEV TEST HARNESS (Ctrl+Shift+T) =====
// Lazily loaded dev-only module: js/editor.js fetches it with import() the first time
// Ctrl+Shift+T is pressed, so marketers never download or parse it. Production modules
// must never import it statically (the Section 16 guard treats the static-import closure
// of index.html as production source). It holds the three fixture tables and
// renderTestHarness, and exports renderTestHarness. js/editor.js has fully evaluated,
// init sequence included, before any of this runs, and the harness only executes on a
// keypress. Fetches inside it ('index.html', the docs, 'fixtures/...') resolve against
// the document URL, not this module's URL.
// ============================================================================
// Fixture table for the developer test harness (Ctrl+Shift+T).
// Each library row carries a Handlebars `source` and a `mode` ('parse' runs
// Handlebars.parse, 'render' runs Handlebars.compile(source)({})); the message
// is captured LIVE from the loaded library at run time, so the rows cannot drift
// from what the library really throws (the old hand-written messages masked the
// real shapes, FIND-SPRINT-010-24/26). The sources mirror the cases in
// scripts/golden/inputs/handlebars-errors.json with shorter padding; the Node
// test (scripts/golden/template-errors.test.mjs) pins the same sources against
// output captured from Handlebars 4.7.8. The two rows with `input` and no
// `source` are labelled contract rows: they feed humanizeTemplateError text that
// no library run produces (the empty-message guard and the unknown-message
// fallback). expected_pattern is matched as a substring.
const HUMANIZE_PAD = '<table><tr><td style="border-collapse:collapse;padding:0 0 12px 0">';
const HUMANIZE_FIXTURES = [
  {
    label: 'unclosed block (EOF, {{#if}})',
    mode: 'parse',
    source: HUMANIZE_PAD + '{{#if Client.FirstName}}Hi {{Client.FirstName}},</td></tr></table>',
    expected_pattern: 'a {{#…}} block is never closed',
  },
  {
    label: 'unclosed block (EOF, {{#equals}})',
    mode: 'parse',
    source: HUMANIZE_PAD + '{{#equals Case.CaseType "Auto"}}</td></tr></table>',
    expected_pattern: 'a {{#…}} block is never closed',
  },
  {
    label: 'mismatched tags (opener first, closer second)',
    mode: 'parse',
    source: HUMANIZE_PAD + '{{#if Client.FirstName}}x{{/equals}}</td></tr></table>',
    expected_pattern: 'mismatched template tags — {{#if}} is closed with {{/equals}}',
  },
  {
    label: 'four-brace href (Lexical error)',
    mode: 'parse',
    source: HUMANIZE_PAD + '<a href="{{{{eligibilityLink}}}}">x</a></td></tr></table>',
    expected_pattern: 'too many braces',
  },
  {
    label: 'unclosed comment (Lexical error)',
    mode: 'parse',
    source: HUMANIZE_PAD + '{{!-- note</td></tr></table>',
    expected_pattern: 'too many braces',
  },
  {
    label: 'unclosed triple mustache',
    mode: 'parse',
    source: HUMANIZE_PAD + '{{{unsubscribe}}</td></tr></table>',
    expected_pattern: 'unclosed {{ tag',
  },
  {
    label: 'incomplete mustache (generic parse error)',
    mode: 'parse',
    source: HUMANIZE_PAD + '<p>Hi {{Client.FirstName</p></td></tr></table>',
    expected_pattern: 'check your {{…}} tags',
  },
  {
    label: '#if with two arguments (render-time error)',
    mode: 'render',
    source: HUMANIZE_PAD + '{{#if a b}}x{{/if}}</td></tr></table>',
    expected_pattern: 'take exactly one value',
  },
  {
    label: 'no field supplied — neutral default prefix',
    mode: 'parse',
    source: HUMANIZE_PAD + '<p>{{</p></td></tr></table>',
    expected_pattern: 'Template: ',
  },
  {
    label: 'field threading — CTA microcopy attribution',
    mode: 'parse',
    source: HUMANIZE_PAD + '{{#if foo}}x</td></tr></table>',
    field: 'CTA microcopy',
    expected_pattern: 'CTA microcopy: a {{#…}} block is never closed',
  },
  {
    label: 'contract row: empty message (guard)',
    input: '',
    expected_pattern: 'template syntax error.',
  },
  {
    label: 'contract row: unknown message gives a generic line with no raw text',
    input: 'TypeError: Cannot read properties of undefined',
    field: 'Body copy',
    expected_pattern: 'Body copy: a {{…}} tag could not be processed',
    forbidden: 'TypeError',
  },
];

// Captures the message Handlebars really throws for `source`, or '' when it
// does not throw. Used by the humanize rows and the attribution rows below.
function captureHandlebarsMessage(source, mode = 'parse') {
  try {
    if (mode === 'render') Handlebars.compile(source)({}); else Handlebars.parse(source);
  } catch (e) { return String((e && e.message) || ''); }
  return '';
}

// Fixtures for safeAttrHtml — the preview-only attribute-value pre-processor
// that prevents missing-key chips from shattering anchor markup (TASK-015).
//
// Each fixture specifies:
//   label        – human-readable test name shown in the harness
//   html         – raw HTML string passed to safeAttrHtml()
//   data         – (optional) test-data object passed as second arg; omit to
//                  simulate "no test data" (all attr tokens → #)
//   check(out)   – predicate that must return true for PASS
//   description  – what the check validates (shown in harness output)
const SAFE_ATTR_FIXTURES = [
  {
    label: 'missing URL var: {{missingVar}} in href replaced with # (no test data)',
    html: '<a href="{{missingVar}}">Click</a>',
    data: {},
    check: out => out === '<a href="#">Click</a>',
    description: '{{missingVar}} inside href="…" must become href="#" when key absent from test data',
  },
  {
    label: 'missing URL var: {{eligibilityLink}} href not broken (no chip in attr)',
    html: '<a href="{{eligibilityLink}}">CTA</a>',
    data: {},
    check: out => {
      // Must not contain any HTML tag fragments inside the href value
      const m = out.match(/href="([^"]*)"/);
      return m && !/</.test(m[1]) && m[1] === '#';
    },
    description: 'href attribute value must be # with no embedded HTML when key absent',
  },
  {
    label: 'resolved URL var: {{Request.UniqueUrl}} kept (resolves in test data)',
    html: '<a href="{{Request.UniqueUrl}}">CTA</a>',
    data: { Request: { UniqueUrl: 'https://example.com/claim' } },
    check: out => out === '<a href="{{Request.UniqueUrl}}">CTA</a>',
    description: '{{Request.UniqueUrl}} must be left intact when it resolves in test data',
  },
  {
    label: 'plain URL (no token): href left unchanged',
    html: '<a href="https://example.com/path">CTA</a>',
    data: {},
    check: out => out === '<a href="https://example.com/path">CTA</a>',
    description: 'href with no {{}} token must pass through unchanged regardless of test data',
  },
  {
    label: 'element-content {{token}} is NOT replaced (only attr values)',
    html: '<p>Hello {{firstName}}</p>',
    data: {},
    check: out => out === '<p>Hello {{firstName}}</p>',
    description: 'Text-node {{token}} must be left alone for Handlebars to chip-ify',
  },
  {
    label: 'multiple missing {{tokens}} in same attribute: both replaced',
    html: '<a href="{{baseUrl}}/{{slug}}">link</a>',
    data: {},
    check: out => out === '<a href="#/#">link</a>',
    description: 'Each missing {{token}} in the attribute value must become #',
  },
  {
    label: 'mixed: missing attr token → #, content token untouched',
    html: '<a href="{{link}}">{{label}}</a>',
    data: {},
    check: out => out === '<a href="#">{{label}}</a>',
    description: 'Missing attr {{link}} → #; content {{label}} → unchanged (Handlebars will chip it)',
  },
  {
    label: 'triple-brace {{{unsubscribe}}} kept intact when resolved via seeded context',
    html: '<a href="{{{unsubscribe}}}" style="color:#6b6b6b">Unsubscribe</a>',
    data: { unsubscribe: '#unsubscribe-preview' },
    check: out => out === '<a href="{{{unsubscribe}}}" style="color:#6b6b6b">Unsubscribe</a>',
    description: '{{{unsubscribe}}} inside href="…" must remain as-is (not become {#}) when the seeded context resolves it',
  },
  {
    label: 'triple-brace {{{missingTriple}}} replaced with # when key absent',
    html: '<a href="{{{missingTriple}}}">click</a>',
    data: {},
    check: out => out === '<a href="#">click</a>',
    description: '{{{missingTriple}}} inside href="…" must collapse to # (not {#}) when key absent',
  },
];

// Fixtures for PassthroughLink.sanitize — the link-scheme allowlist that
// replaced the previous blanket passthrough (TASK-036). Deny fixtures cover
// javascript:/data:/vbscript: including the whitespace-obfuscated forms that
// a naive startsWith('javascript:') check would miss (real tab/newline
// characters in the input, not escaped text — rendered visibly via
// opts: { json: true } below). Allow fixtures pin every href shape the app
// itself constructs — derived from buildLinkHref (grep `function
// buildLinkHref`) and DEFAULT_UNSUBSCRIBE (grep `const DEFAULT_UNSUBSCRIBE`),
// not invented — plus a bare host with no scheme, which must still pass
// through unchanged (rejecting a scheme-less value buys no security), plus
// a null input pinning the `String(url ?? '')` coercion at the top of
// sanitize() — the one line no string-input fixture above exercises, and
// the guard that keeps a nullish value (e.g. a Quill format-clear op) from
// reaching `.replace()` unstringified. The token rows pin the Handlebars
// token strip, including the two shapes a naive `{{…}}`/`{{{…}}}` strip
// misses (raw blocks, long comments containing `}}`).
const LINK_SANITIZE_FIXTURES = [
  {
    label: 'deny: javascript: scheme',
    input: 'javascript:alert(1)',
    expected: '#',
    description: 'A bare javascript: URL must be rejected to #',
  },
  {
    label: 'deny: JaVaScRiPt: mixed-case scheme',
    input: 'JaVaScRiPt:alert(1)',
    expected: '#',
    description: 'Scheme matching must be case-insensitive so mixed-case javascript: is still rejected',
  },
  {
    label: 'deny: java\tscript: tab-obfuscated scheme',
    input: 'java\tscript:alert(1)',
    expected: '#',
    description: 'A tab inside the scheme must be stripped by the probe so this resolves as javascript: and is rejected',
  },
  {
    label: 'deny: java\nscript: newline-obfuscated scheme',
    input: 'java\nscript:alert(1)',
    expected: '#',
    description: 'A newline inside the scheme must be stripped by the probe so this resolves as javascript: and is rejected',
  },
  {
    label: 'deny: leading-space javascript: scheme',
    input: ' javascript:alert(1)',
    expected: '#',
    description: 'Leading whitespace must not defeat the scheme resolution — this must still be rejected',
  },
  {
    label: 'deny: data: URL',
    // <\/script> escaped to match the convention at PREVIEW_LINK_HANDLER and
    // serializePromoCard (an unescaped literal closes an inline <script> element early
    // at HTML-parse time). Not required in this .js file, but kept for consistency.
    input: 'data:text/html,<script>alert(1)<\/script>',
    expected: '#',
    description: 'data: is not on LINK_SCHEME_ALLOWLIST and must be rejected',
  },
  {
    label: 'deny: vbscript: scheme',
    input: 'vbscript:msgbox(1)',
    expected: '#',
    description: 'vbscript: is not on LINK_SCHEME_ALLOWLIST and must be rejected',
  },
  {
    label: 'deny: {{x}}javascript: — token prefix does not exempt the rest',
    input: '{{x}}javascript:alert(1)',
    expected: '#',
    description: 'A leading Handlebars token must be stripped from the probe, so the javascript: scheme after it is still rejected',
  },
  {
    label: 'deny: java{{!}}script: — comment token inside the scheme',
    input: 'java{{!}}script:alert(1)',
    expected: '#',
    description: 'A comment token inside the scheme renders to nothing, so this is a live javascript: URL and must be rejected',
  },
  {
    label: 'deny: {{!-- }} --}}javascript: — long comment containing }}',
    input: '{{!-- }} --}}javascript:alert(1)',
    expected: '#',
    description: 'A long comment may contain }}; stripping it as a short token would leave the payload hidden behind --}}',
  },
  {
    label: 'deny: {{{{raw}}}}javascript: raw-block content is checked',
    input: '{{{{raw}}}}javascript:alert(1){{{{/raw}}}}',
    expected: '#',
    description: 'Raw-block delimiters are stripped but their content is emitted verbatim, so it stays in the probe and is rejected',
  },
  {
    label: 'allow: https:// URL',
    input: 'https://example.com/x',
    expected: 'https://example.com/x',
    description: 'https: is on LINK_SCHEME_ALLOWLIST — value must pass through verbatim',
  },
  {
    label: 'allow: http:// URL',
    input: 'http://example.com/x',
    expected: 'http://example.com/x',
    description: 'http: is on LINK_SCHEME_ALLOWLIST — value must pass through verbatim',
  },
  {
    label: 'allow: tel: link (buildLinkHref phone shape)',
    input: 'tel:5551234567',
    expected: 'tel:5551234567',
    description: 'tel: is on LINK_SCHEME_ALLOWLIST — matches the shape buildLinkHref emits for type "phone"',
  },
  {
    label: 'allow: mailto: link',
    input: 'mailto:a@b.test',
    expected: 'mailto:a@b.test',
    description: 'mailto: is on LINK_SCHEME_ALLOWLIST — value must pass through verbatim',
  },
  {
    label: 'allow: {{eligibilityLink}} URL variable (buildLinkHref url shape)',
    input: '{{eligibilityLink}}',
    expected: '{{eligibilityLink}}',
    description: 'Handlebars merge token — matches the shape buildLinkHref emits for a non-http(s) URL value',
  },
  {
    label: 'allow: {{{unsubscribe}}} triple-brace token (DEFAULT_UNSUBSCRIBE shape)',
    input: '{{{unsubscribe}}}',
    expected: '{{{unsubscribe}}}',
    description: 'Triple-brace Handlebars token — matches DEFAULT_UNSUBSCRIBE\'s unsubscribe href',
  },
  {
    label: 'allow: {{a}}/{{b}} — only tokens and a path',
    input: '{{a}}/{{b}}',
    expected: '{{a}}/{{b}}',
    description: 'Tokens around a scheme-less path leave no scheme, so the value passes through unchanged',
  },
  {
    label: 'allow: https://example.com/{{slug}} — token after an allowlisted scheme',
    input: 'https://example.com/{{slug}}',
    expected: 'https://example.com/{{slug}}',
    description: 'An allowlisted scheme followed by a token passes through verbatim',
  },
  {
    label: 'allow: #unsubscribe-preview in-page anchor',
    input: '#unsubscribe-preview',
    expected: '#unsubscribe-preview',
    description: 'In-page "#" anchors must pass through verbatim, including the seeded unsubscribe preview anchor',
  },
  {
    label: 'allow: bare host with no scheme',
    input: 'www.example.com',
    expected: 'www.example.com',
    description: 'A value with no resolvable scheme cannot be javascript: — must pass through unchanged rather than be rejected',
  },
  {
    label: 'allow: null input coerced to empty string',
    input: null,
    expected: '',
    description: 'String(url ?? \'\') must coerce a nullish url to \'\' rather than throwing on .replace() — resolves as no scheme and passes through',
  },
];

export function renderTestHarness() {
  const body = document.getElementById('testHarnessBody');
  body.innerHTML = '';

  // harnessSection(body, title) — the harness's single header-rendering
  // helper. Every one of the harness's section headers is built by this
  // function; do not hand-roll an <h3> for a new section. The first header
  // in a fresh render gets a smaller top margin than the rest — that is a
  // property of body.children.length at call time, not a caller-supplied
  // flag, so callers never need to know whether they are first.
  // Harness hygiene: Quill 2 records 'silent' setContents in history, so a row that writes to
  // the live editors and restores them would leave a stray undo entry (a later Ctrl+Z would
  // replay the row's fixture content). snapshotEditorHistory(qs) returns a function that puts
  // each editor's undo/redo stacks back; call it in `finally` AFTER the content restore.
  function snapshotEditorHistory(qs) {
    const snap = qs.map(q => ({ undo: q.history.stack.undo.slice(), redo: q.history.stack.redo.slice() }));
    return () => qs.forEach((q, i) => {
      q.history.stack = { undo: snap[i].undo.slice(), redo: snap[i].redo.slice() };
      q.history.lastRecorded = 0;
    });
  }

  function harnessSection(body, title) {
    const h = document.createElement('h3');
    const topMargin = body.children.length === 0 ? '0' : '12px';
    h.style.cssText = 'margin:' + topMargin + ' 0 4px;font-size:0.85rem;text-transform:uppercase;letter-spacing:0.05em;color:var(--muted)';
    h.textContent = title;
    body.appendChild(h);
  }

  // renderHarnessRows(body, fixtures, run, opts = {}) — the harness's shared
  // row renderer for input/expected/actual-shaped fixtures (as opposed to
  // renderPredicateFixtures below, for no-arg check()-shaped fixtures).
  // `run(fixture)` performs the function-under-test call and returns
  // { actual, pass, fields } — `fields` is an optional array of
  // [label, value] pairs rendered between Check/Expected and Actual (used
  // to surface an input the row is graded on that `actual` doesn't show,
  // e.g. humanizeTemplateError's `field` or RICHTEXT_OVERRIDE_FIXTURES' `opts`).
  //
  // The call to run(fixture) itself — not just whatever check() it may call
  // internally — is wrapped in try/catch. A throwing fixture therefore
  // renders as a single FAIL row with the exception text and a
  // Threw: yes field, instead of aborting the whole harness render and
  // blanking every section after it.
  //
  // opts.json forces JSON.stringify on every value (used only by the
  // byte-parity sections, where seeing exact whitespace and literal \n is
  // the point); otherwise strings are escaped as-is and non-strings are
  // JSON.stringified. opts.failText overrides the default 'FAIL' result text.
  function renderHarnessRows(body, fixtures, run, opts = {}) {
    const fmt = (v) => escapeHtml((opts.json || typeof v !== 'string') ? JSON.stringify(v) : v);
    for (const fixture of fixtures) {
      let actual, pass, fields;
      try {
        const result = run(fixture);
        actual = result.actual;
        pass = result.pass;
        fields = result.fields || [];
      } catch (e) {
        actual = String((e && e.message) || e);
        pass = false;
        fields = [['Threw', 'yes']];
      }
      const inputKey = ('input' in fixture) ? 'input' : ('html' in fixture) ? 'html' : ('text' in fixture) ? 'text' : null;
      const failText = opts.failText || 'FAIL';
      let html = '<div class="harness-row-label">' +
          '<span>' + escapeHtml(fixture.label) + '</span>' +
          '<span class="harness-badge">' + (pass ? 'PASS' : 'FAIL') + '</span>' +
        '</div>';
      if (inputKey !== null) {
        html += '<div class="harness-field"><strong>Input:</strong><pre>' + fmt(fixture[inputKey]) + '</pre></div>';
      }
      if ('expected' in fixture) {
        html += '<div class="harness-field"><strong>Expected:</strong> <code>' + fmt(fixture.expected) + '</code></div>';
      }
      if ('expected_pattern' in fixture) {
        html += '<div class="harness-field"><strong>Expected pattern:</strong> <code>' + fmt(fixture.expected_pattern) + '</code></div>';
      }
      if ('description' in fixture) {
        html += '<div class="harness-field"><strong>Check:</strong> <code>' + escapeHtml(fixture.description) + '</code></div>';
      }
      for (const [label, value] of fields) {
        html += '<div class="harness-field"><strong>' + escapeHtml(label) + ':</strong> <code>' + fmt(value) + '</code></div>';
      }
      html += '<div class="harness-field"><strong>Actual:</strong><pre>' + fmt(actual) + '</pre></div>';
      html += '<div class="harness-field"><strong>Result:</strong> <code>' + (pass ? 'PASS' : escapeHtml(failText)) + '</code></div>';
      const row = document.createElement('div');
      row.className = 'harness-row ' + (pass ? 'pass' : 'fail');
      row.innerHTML = html;
      body.appendChild(row);
    }
  }

  // renderPredicateFixtures(body, fixtures, failText = 'FAIL') — the
  // harness's shared row renderer for no-arg `{ label, check(), description }`
  // fixtures (as opposed to renderHarnessRows above, for input/expected/
  // actual-shaped fixtures). check() is called inside a try/catch so a
  // throwing predicate renders as FAIL rather than aborting the whole
  // harness. New predicate sections should call this; new input/expected/
  // actual sections should call renderHarnessRows. A failText starting with
  // SKIPPED marks a by-design skip: the row keeps the .fail class but renders
  // a SKIPPED badge and a neutral .skip style instead of a red FAIL.
  function renderPredicateFixtures(body, fixtures, failText = 'FAIL') {
    for (const fixture of fixtures) {
      const pass = (() => { try { return fixture.check(); } catch { return false; } })();
      const skip = !pass && /^SKIPPED/.test(failText);
      const row = document.createElement('div');
      row.className = 'harness-row ' + (pass ? 'pass' : 'fail') + (skip ? ' skip' : '');
      row.innerHTML =
        '<div class="harness-row-label">' +
          '<span>' + escapeHtml(fixture.label) + '</span>' +
          '<span class="harness-badge">' + (pass ? 'PASS' : skip ? 'SKIPPED' : 'FAIL') + '</span>' +
        '</div>' +
        '<div class="harness-field"><strong>Check:</strong> <code>' + escapeHtml(fixture.description) + '</code></div>' +
        '<div class="harness-field"><strong>Result:</strong> <code>' + (pass ? 'PASS' : escapeHtml(failText)) + '</code></div>';
      body.appendChild(row);
    }
  }

  // --- Section 1: humanizeTemplateError fixtures ---
  harnessSection(body, 'humanizeTemplateError');

  renderHarnessRows(body, HUMANIZE_FIXTURES, (fixture) => {
    const live = 'source' in fixture;
    const message = live ? captureHandlebarsMessage(fixture.source, fixture.mode) : fixture.input;
    const actual = humanizeTemplateError(message, fixture.field);
    const pass = actual.includes(fixture.expected_pattern)
      && (!live || message !== '')
      && (!fixture.forbidden || !actual.includes(fixture.forbidden));
    const fields = [['field', fixture.field || '(none)']];
    if (live) fields.unshift(['source', fixture.source], ['live message', message || '(library did not throw)']);
    return { actual, pass, fields };
  });

  // Config assertion, not an input/expected/actual fixture (TASK-040) — a
  // sixth token-bearing field added to the app without a matching entry
  // here would leave attributeTemplateError silently falling through to the
  // neutral 'Template' prefix for it. Checked by label rather than by index
  // so reordering TEMPLATE_ERROR_SOURCES doesn't spuriously fail this row.
  renderPredicateFixtures(body, [
    {
      label: 'TEMPLATE_ERROR_SOURCES covers exactly 5 fields, including CTA microcopy and Preheader',
      check: () => TEMPLATE_ERROR_SOURCES.length === 5
        && TEMPLATE_ERROR_SOURCES.some(s => s.label === 'CTA microcopy')
        && TEMPLATE_ERROR_SOURCES.some(s => s.label === 'Preheader'),
      description: 'attributeTemplateError can only point at a field listed here. This guards against a new token-bearing input (e.g. a future field) shipping without an attribution entry.',
    },
  ]);

  // Attribution against real fields (TASK-093): messages are captured live and the
  // sources are the real editors. Each row blanks every attribution source first (so
  // default-template content cannot add a second hit), then restores values and Quill
  // history in finally.
  function withBlankedSources(fn) {
    const qs = [bodyAboveQuill, bodyBelowQuill, ctaMicrocopyQuill];
    const saved = qs.map(q => q.root.innerHTML);
    const restoreHistory = snapshotEditorHistory(qs);
    const savedPre = els.preheader.value, savedDest = els.ctaDestination.value;
    try {
      qs.forEach(q => q.setContents([], 'silent'));
      els.preheader.value = ''; els.ctaDestination.value = '';
      return fn();
    } finally {
      qs.forEach((q, i) => q.setContents(q.clipboard.convert({ html: saved[i] }), 'silent'));
      restoreHistory();
      els.preheader.value = savedPre; els.ctaDestination.value = savedDest;
      els.preheaderCount.textContent = els.preheader.value.length;
    }
  }
  renderPredicateFixtures(body, [
    {
      label: 'attributeTemplateError: unclosed {{#if}} in the preheader names Preheader',
      check: () => withBlankedSources(() => {
        els.preheader.value = '{{#if Client.FirstName}}Hi';
        const msg = captureHandlebarsMessage(HUMANIZE_PAD + els.preheader.value + '</td></tr></table>');
        return /OPEN_ENDBLOCK/.test(msg) && attributeTemplateError(msg) === 'Preheader';
      }),
      description: 'EOF-shaped unclosed block: the message excerpt holds no field text, so attribution scans each field for an unclosed opener.',
    },
    {
      label: 'attributeTemplateError: four-brace link in body above CTA names Body copy (above CTA)',
      check: () => withBlankedSources(() => {
        setRichEditorHtml(bodyAboveQuill, '<p><a href="{{{{eligibilityLink}}}}">x</a></p>', 'silent');
        if (!bodyAboveQuill.root.innerHTML.includes('{{{{eligibilityLink}}}}')) return false;
        const msg = captureHandlebarsMessage(HUMANIZE_PAD + bodyAboveQuill.root.innerHTML + '</td></tr></table>');
        return /^Lexical error/.test(msg) && attributeTemplateError(msg) === 'Body copy (above CTA)';
      }),
      description: 'Lexical error: the four-brace run is found in the single field that holds it.',
    },
    {
      label: 'attributeTemplateError: the same unclosed opener in two fields declines to Template',
      check: () => withBlankedSources(() => {
        els.preheader.value = '{{#if Client.FirstName}}Hi';
        setRichEditorHtml(ctaMicrocopyQuill, '<p>{{#if Client.FirstName}}Hi</p>', 'silent');
        const msg = captureHandlebarsMessage(HUMANIZE_PAD + els.preheader.value + ctaMicrocopyQuill.root.innerHTML + '</td></tr></table>');
        return /OPEN_ENDBLOCK/.test(msg) && attributeTemplateError(msg) === 'Template';
      }),
      description: 'Two hits keep the exactly-one-field rule: attribution gives up rather than guess.',
    },
  ]);

  // --- MJML messages (TASK-094): live mjml2html output through humanizeMjmlError ---
  harnessSection(body, 'MJML messages — humanizeMjmlError');
  const MJML_WRAP = (inner) => '<mjml><mj-body><mj-section><mj-column>' + inner + '</mj-column></mj-section></mj-body></mjml>';
  const MJML_FIXTURES = [
    { label: 'illegal attribute', source: MJML_WRAP('<mj-text foo="1">Hi</mj-text>'), expected_pattern: 'a setting the email builder ignores' },
    { label: 'invalid attribute value', source: MJML_WRAP('<mj-text font-size="big">Hi</mj-text>'), expected_pattern: 'in the wrong format' },
    { label: 'wrong nesting', source: '<mjml><mj-body><mj-text>Hi</mj-text></mj-body></mjml>', expected_pattern: 'placed where the email builder does not allow it' },
    { label: 'unknown element', source: MJML_WRAP('<mj-foo>Hi</mj-foo>'), expected_pattern: 'a building block the email builder does not know' },
  ];
  renderHarnessRows(body, MJML_FIXTURES, (fixture) => {
    const errors = mjml2html(fixture.source, { validationLevel: 'soft' }).errors;
    const message = errors.length ? errors[0].message : '';
    const actual = humanizeMjmlError(message);
    const pass = message !== '' && actual.includes(fixture.expected_pattern) && !/mj-|[Ll]ine \d|illegal|invalid value|for type|not registered/.test(actual);
    return { actual, pass, fields: [['source', fixture.source], ['live message', message || '(library reported nothing)']] };
  });
  renderPredicateFixtures(body, [
    {
      label: 'MJML warnings: humanized, de-duplicated, raw only in console',
      check() {
        const errsFor = (src) => mjml2html(src, { validationLevel: 'soft' }).errors;
        const src = MJML_WRAP('<mj-text foo="1">Hi</mj-text><mj-text bar="2">Hi</mj-text>');
        const realWarn = console.warn;
        let calls = 0;
        console.warn = () => { calls++; };
        try {
          mjmlWarningLine(errsFor(MJML_WRAP('<mj-text zed="1">Hi</mj-text>')));
          calls = 0;
          const first = mjmlWarningLine(errsFor(src));
          const callsAfterFirst = calls;
          const second = mjmlWarningLine(errsFor(src));
          return errsFor(src).length === 2
            && first === second
            && first === humanizeMjmlError('Attribute foo is illegal')
            && !/mj-|foo|bar|[Ll]ine \d|illegal/.test(first)
            && callsAfterFirst === 1 && calls === 1;
        } finally {
          console.warn = realWarn;
        }
      },
      description: 'Two elements with an illegal attribute give two errors but one humanized sentence; compiling the same snippet twice logs raw text to console.warn once.',
    },
    {
      label: 'MJML build failure: humanizeMjmlError fatal line has no library text',
      check: () => {
        let msg = '';
        try { mjml2html('<p>not mjml</p>', { validationLevel: 'soft' }); } catch (e) { msg = String(e && e.message); }
        const out = humanizeMjmlError(msg, { fatal: true });
        return msg !== '' && !out.includes('MJML') && !out.includes('Malformed') && /could not be built/.test(out);
      },
      description: 'A real mjml2html throw is humanized to the fixed fatal sentence.',
    },
  ]);

  // --- Section 2: safeAttrHtml fixtures (TASK-015 regression) ---
  harnessSection(body, 'safeAttrHtml — href/attr token pre-processing');

  renderHarnessRows(body, SAFE_ATTR_FIXTURES, (fixture) => {
    const actual = safeAttrHtml(fixture.html, fixture.data);
    return { actual, pass: fixture.check(actual), fields: [['data', fixture.data]] };
  });

  // --- Section 2b: PassthroughLink.sanitize — link scheme allowlist (TASK-036) ---
  harnessSection(body, 'PassthroughLink.sanitize — link scheme allowlist');

  // opts.json: true — deny fixtures carry literal tab/newline inside the
  // scheme; without JSON.stringify the obfuscation is invisible in the row.
  renderHarnessRows(body, LINK_SANITIZE_FIXTURES, (fixture) => {
    const actual = PassthroughLink.sanitize(fixture.input);
    return { actual, pass: actual === fixture.expected };
  }, { json: true });

  // --- Section 3: clearPromoFields fixtures (TASK-016) ---
  // Bespoke, hand-rolled row: this block has no fixture array. It seeds DOM
  // inputs, snapshots and restores a localStorage key, and asserts two named
  // booleans — there is no fixture table to hand to renderHarnessRows, and
  // inventing a one-element array to hold a procedure would be worse than
  // just leaving it as the one hand-rolled row in the harness.
  harnessSection(body, 'clearPromoFields — clear values, persist toggle state');

  {
    const LS_KEY = 'emailBuilder.module.promo';
    const priorValue = localStorage.getItem(LS_KEY);
    // Seed inputs with non-empty values and set the localStorage key to 'true'.
    els.promoHeadline.value = 'Seed headline';
    els.promoImageUrl.value = 'https://example.com/promo.png';
    els.promoUrl.value = 'https://example.com/?utm_source=email';
    localStorage.setItem(LS_KEY, 'true');
    // Run the function under test.
    clearPromoFields();
    // Assertions.
    const inputsCleared = (
      els.promoHeadline.value === '' &&
      els.promoImageUrl.value === '' &&
      els.promoUrl.value === ''
    );
    const togglePersisted = localStorage.getItem(LS_KEY) === 'true';
    const pass = inputsCleared && togglePersisted;
    // Restore localStorage to its prior state.
    if (priorValue === null) {
      localStorage.removeItem(LS_KEY);
    } else {
      localStorage.setItem(LS_KEY, priorValue);
    }
    const row = document.createElement('div');
    row.className = 'harness-row ' + (pass ? 'pass' : 'fail');
    row.innerHTML =
      '<div class="harness-row-label">' +
        '<span>clearPromoFields empties all three inputs without touching localStorage toggle key</span>' +
        '<span class="harness-badge">' + (pass ? 'PASS' : 'FAIL') + '</span>' +
      '</div>' +
      '<div class="harness-field"><strong>Inputs cleared:</strong> <code>' + String(inputsCleared) + '</code></div>' +
      '<div class="harness-field"><strong>Toggle key preserved (emailBuilder.module.promo === \'true\'):</strong> <code>' + String(togglePersisted) + '</code></div>' +
      '<div class="harness-field"><strong>Result:</strong> <code>' + (pass ? 'PASS' : 'FAIL — one or more assertions failed') + '</code></div>';
    body.appendChild(row);
  }

  // --- Section 4: validatePromoFields fixtures (TASK-017) ---
  harnessSection(body, 'validatePromoFields — blocking promo validation');

  const PROMO_VALIDATION_FIXTURES = [
    {
      label: 'All valid — no errors',
      input: { headline: 'Save 30%', imageUrl: 'https://example.com/promo.png', url: 'https://example.com/?utm_source=email' },
      check: (r) => r.missing.length === 0 && r.formatErrors.length === 0,
      description: 'missing empty, formatErrors empty',
    },
    {
      label: 'Empty headline — missing promo headline',
      input: { headline: '', imageUrl: 'https://example.com/promo.png', url: 'https://example.com/' },
      check: (r) => r.missing.includes('promo headline') && r.formatErrors.length === 0,
      description: 'missing includes "promo headline"',
    },
    {
      label: 'http:// image URL — formatErrors, not missing',
      input: { headline: 'Sale', imageUrl: 'http://example.com/promo.png', url: 'https://example.com/' },
      check: (r) => !r.missing.includes('promo image URL') && r.formatErrors.some(e => e.startsWith('promo image URL')),
      description: 'formatErrors includes https image message; missing does NOT include promo image URL',
    },
    {
      label: 'http:// destination URL — formatErrors, not missing',
      input: { headline: 'Sale', imageUrl: 'https://example.com/promo.png', url: 'http://example.com/' },
      check: (r) => !r.missing.includes('promo destination URL') && r.formatErrors.some(e => e.startsWith('promo destination URL')),
      description: 'formatErrors includes https url message; missing does NOT include promo destination URL',
    },
    {
      label: 'Empty image URL — missing, no https format error for image',
      input: { headline: 'Sale', imageUrl: '', url: 'https://example.com/' },
      check: (r) => r.missing.includes('promo image URL') && !r.formatErrors.some(e => e.startsWith('promo image URL')),
      description: 'missing includes "promo image URL"; formatErrors has no image entry (empty takes precedence)',
    },
    {
      label: 'Empty destination URL — missing, no https format error for url',
      input: { headline: 'Sale', imageUrl: 'https://example.com/promo.png', url: '' },
      check: (r) => r.missing.includes('promo destination URL') && !r.formatErrors.some(e => e.startsWith('promo destination URL')),
      description: 'missing includes "promo destination URL"; formatErrors has no url entry (empty takes precedence)',
    },
    {
      label: 'Whitespace-only headline — treated as missing',
      input: { headline: '   ', imageUrl: 'https://example.com/promo.png', url: 'https://example.com/' },
      check: (r) => r.missing.includes('promo headline') && r.formatErrors.length === 0,
      description: 'headline "   " trims to empty; missing includes "promo headline"',
    },
    {
      label: 'Both URLs http:// — two independent formatErrors entries',
      input: { headline: 'Sale', imageUrl: 'http://example.com/promo.png', url: 'http://example.com/' },
      check: (r) => r.missing.length === 0 && r.formatErrors.some(e => e.startsWith('promo image URL')) && r.formatErrors.some(e => e.startsWith('promo destination URL')),
      description: 'missing empty; formatErrors has both image and destination URL entries',
    },
  ];

  renderHarnessRows(body, PROMO_VALIDATION_FIXTURES, (fixture) => {
    const result = validatePromoFields(fixture.input);
    return { actual: result, pass: fixture.check(result) };
  }, { failText: 'FAIL — check returned false' });

  // --- Section 5: serializePromoCard fixtures (TASK-018) ---
  harnessSection(body, 'serializePromoCard — JSON-LD block generation');

  const PROMO_JSONLD_FIXTURES = [
    {
      label: 'Valid input: block JSON.parses with correct @type and @context',
      input: { headline: 'Save 30%', imageUrl: 'https://example.com/promo.png', url: 'https://example.com/?utm_source=email' },
      check(block) {
        const m = block.match(/<script[^>]*>([\s\S]*?)<\/script>/);
        if (!m) return false;
        try {
          const obj = JSON.parse(m[1]);
          return obj['@type'] === 'PromotionCard' && obj['@context'] === 'http://schema.org/';
        } catch { return false; }
      },
      description: 'Extracted JSON parses; @type === "PromotionCard" and @context === "http://schema.org/"',
    },
    {
      label: 'Headline containing <\/script>: block does not terminate early and still parses',
      input: { headline: 'Sale <\/script><b>injected</b>', imageUrl: 'https://example.com/img.png', url: 'https://example.com/' },
      check(block) {
        // The raw string <\/script> must not appear literally in the output.
        if (block.includes('<\/script>') && block.indexOf('<\/script>') !== block.lastIndexOf('<\/script>')) {
          // More than one <\/script> means injection succeeded — FAIL
          return false;
        }
        // The JSON inside the one closing tag must still parse.
        const m = block.match(/<script[^>]*>([\s\S]*?)<\/script>/);
        if (!m) return false;
        try {
          JSON.parse(m[1]);
          return true;
        } catch { return false; }
      },
      description: 'No premature <\/script> closing; JSON inside the block still parses',
    },
    {
      label: 'price present: typeof parsed.price === "string"',
      input: { headline: '20% off', imageUrl: 'https://example.com/img.png', url: 'https://example.com/', price: 49.99, priceCurrency: 'USD' },
      check(block) {
        const m = block.match(/<script[^>]*>([\s\S]*?)<\/script>/);
        if (!m) return false;
        try {
          const obj = JSON.parse(m[1]);
          return typeof obj.price === 'string' && obj.price === '49.99';
        } catch { return false; }
      },
      description: 'price serialized as string "49.99", not number 49.99',
    },
    {
      label: 'price absent: no price key in output',
      input: { headline: 'Big Sale', imageUrl: 'https://example.com/img.png', url: 'https://example.com/' },
      check(block) {
        const m = block.match(/<script[^>]*>([\s\S]*?)<\/script>/);
        if (!m) return false;
        try {
          const obj = JSON.parse(m[1]);
          return !Object.prototype.hasOwnProperty.call(obj, 'price');
        } catch { return false; }
      },
      description: 'no price key emitted when price is not provided',
    },
    {
      label: 'price=0 (falsy but present): serialized as string "0", not dropped',
      input: { headline: 'Free Tier', imageUrl: 'https://example.com/img.png', url: 'https://example.com/', price: 0, priceCurrency: 'USD' },
      check(block) {
        const m = block.match(/<script[^>]*>([\s\S]*?)<\/script>/);
        if (!m) return false;
        try {
          const obj = JSON.parse(m[1]);
          return Object.prototype.hasOwnProperty.call(obj, 'price') && obj.price === '0';
        } catch { return false; }
      },
      description: 'price=0 is not dropped by falsy guard; serialized as string "0"',
    },
    {
      label: 'priceCurrency present in output when price and priceCurrency provided',
      input: { headline: 'Members Sale', imageUrl: 'https://example.com/img.png', url: 'https://example.com/', price: 99, priceCurrency: 'USD' },
      check(block) {
        const m = block.match(/<script[^>]*>([\s\S]*?)<\/script>/);
        if (!m) return false;
        try {
          const obj = JSON.parse(m[1]);
          return obj.priceCurrency === 'USD';
        } catch { return false; }
      },
      description: 'priceCurrency key present in JSON output with value "USD"',
    },
  ];

  renderHarnessRows(body, PROMO_JSONLD_FIXTURES, (fixture) => {
    const block = serializePromoCard(fixture.input);
    return { actual: block, pass: fixture.check(block) };
  }, { failText: 'FAIL — check returned false' });

  // --- Section 6: humanizePromoError fixtures (TASK-018) ---
  harnessSection(body, 'humanizePromoError — JSON-LD serialisation error humanization');

  const PROMO_HUMANIZE_FIXTURES = [
    {
      label: 'Circular structure error: describes the problem',
      input: 'Converting circular structure to JSON',
      expected_pattern: 'could not be serialized',
    },
    {
      label: 'Empty message (guard): safe fallback',
      input: '',
      expected_pattern: 'could not build the annotation',
    },
    {
      label: 'Unknown error message: safe fallback',
      input: 'Some unexpected error that we have never seen before',
      expected_pattern: 'could not build the annotation',
    },
  ];

  renderHarnessRows(body, PROMO_HUMANIZE_FIXTURES, (fixture) => {
    const actual = humanizePromoError(fixture.input);
    return { actual, pass: actual.includes(fixture.expected_pattern) };
  }, { failText: 'FAIL — check returned false' });

  // --- Section 7: script-not-truncated regression guard (TASK-020) ---
  // Asserts that js/editor.js loaded and ran its whole init sequence (originally a guard
  // against the inline script being truncated by the HTML parser).
  // Strategy: if the module was cut short, render() never ran and state.lastHtml is
  // empty; if promoToggle was never defined the typeof check fails; and the
  // promo toggle DOM element would be absent. All three must pass.
  harnessSection(body, 'Script-not-truncated guard — TASK-020 regression');

  const TRUNCATION_GUARDS = [
    {
      label: 'render() executed: lastHtml is non-empty after initial render',
      check() { return typeof state.lastHtml === 'string' && state.lastHtml.length > 0; },
      description: 'state.lastHtml populated means render() ran (the editor module was not cut short before it)',
    },
    {
      label: 'promoToggle defined: module initialisation ran past the toggle wiring',
      check() { return typeof promoToggle !== 'undefined' && promoToggle !== null; },
      description: 'promoToggle object exists — toggle wiring code executed',
    },
    {
      label: 'Promo toggle DOM element present: .seg-promo .module-toggle exists in document',
      check() { return document.querySelector('.seg-promo .seg-head .module-toggle') !== null; },
      description: 'Toggle element found in DOM — module markup and JS both ran',
    },
  ];

  renderPredicateFixtures(body, TRUNCATION_GUARDS, 'FAIL — script was truncated or wiring did not run');

  // --- Section 8: dark-mode preview transforms — Gmail (TASK-021) ---
  // Every function under test is pure string-in/string-out, so fixtures
  // are literal HTML strings — no mocking needed. Fixture 8 is the
  // highest-value regression lock in the whole epic: it must stay in the
  // harness for the life of the feature.
  harnessSection(body, 'Dark-mode preview transforms — Gmail');

  const DARK_MODE_FIXTURES = [
    {
      label: 'applyDarkMode is identity when off',
      check() {
        const saved = state.darkModeEnabled;
        state.darkModeEnabled = false;
        try {
          return applyDarkMode('<body>x</body>') === '<body>x</body>';
        } finally {
          state.darkModeEnabled = saved;
        }
      },
      description: 'applyDarkMode must return its input unchanged when darkModeEnabled is false.',
    },
    {
      label: 'Gmail transform: EB-DARKSIM marker present',
      check() { return gmailDarkTransform('<html><head></head><body>x</body></html>').includes('EB-DARKSIM'); },
      description: 'The injected stylesheet must carry the EB-DARKSIM marker.',
    },
    {
      label: 'Gmail transform: body double-invert filter present',
      check() {
        const out = gmailDarkTransform('<html><head></head><body>x</body></html>');
        return /body\s*\{[^}]*filter:\s*invert\(100%\)\s*hue-rotate\(180deg\)/.test(out);
      },
      description: 'The body selector must carry filter: invert(100%) hue-rotate(180deg).',
    },
    {
      label: 'Gmail transform: media counter-filter present',
      check() {
        const out = gmailDarkTransform('<html><head></head><body>x</body></html>');
        return /img,\s*video,\s*svg\s*\{[^}]*filter:\s*invert\(100%\)\s*hue-rotate\(180deg\)/.test(out);
      },
      description: 'img, video, svg must carry the same filter declaration to cancel the parent inversion.',
    },
    {
      label: 'Gmail transform: html background-color present',
      check() { return gmailDarkTransform('<html><head></head><body>x</body></html>').includes('html { background-color: #0b0b0b'); },
      description: 'html background-color must be set explicitly so no white canvas seam shows through the body filter.',
    },
    {
      label: 'Gmail transform: injected before </head>',
      check() {
        const out = gmailDarkTransform('<html><head></head><body>x</body></html>');
        return out.indexOf('EB-DARKSIM') < out.indexOf('</head>');
      },
      description: 'The injected <style> block must appear before </head> when a head exists.',
    },
    {
      label: 'Gmail transform: falls back to post-<body> insertion with no </head>',
      check() {
        const out = gmailDarkTransform('<body>x</body>');
        return out.includes('EB-DARKSIM') && out.indexOf('EB-DARKSIM') > out.indexOf('<body>');
      },
      description: 'With no </head> in the compiled HTML, the style block must be inserted immediately after the opening <body> tag.',
    },
    {
      label: 'Preview-only purity guard: lastHtml never carries EB-DARKSIM (dark mode forced ON)',
      check() {
        const savedEnabled = state.darkModeEnabled;
        const savedClient = state.darkModeClient;
        try {
          // Force the condition the invariant is about. A fresh load has dark
          // mode OFF, which makes applyDarkMode the identity function — the
          // pre-TASK-029 version of this fixture passed vacuously on every
          // ordinary harness run (FIND-SPRINT-007-7).
          state.darkModeEnabled = true;
          state.darkModeClient = 'gmail';
          render();
          const previewIsTransformed = String(els.preview.srcdoc).indexOf('EB-DARKSIM') !== -1;
          const exportIsPure = typeof state.lastHtml === 'string' && state.lastHtml.length > 0
            && state.lastHtml.indexOf('EB-DARKSIM') === -1;
          // Both halves are required: exportIsPure alone would still pass if
          // the transform silently stopped running.
          return previewIsTransformed && exportIsPure;
        } finally {
          state.darkModeEnabled = savedEnabled;
          state.darkModeClient = savedClient;
          render();
        }
      },
      description: 'With dark mode forced ON and Gmail selected, the preview srcdoc must carry the EB-DARKSIM marker while lastHtml (Copy HTML / View HTML source) must not. The finally block restores the real toggle state and re-renders.',
    },
    {
      label: 'injectPreviewStyle: literal </style> inside css is neutralized',
      check() {
        const out = injectPreviewStyle(
          '<html><head></head><body>x</body></html>',
          '/* EB-DARKSIM test */ body { color: red; } </style><img src=x onerror=1>'
        );
        const first = out.indexOf('</style>');
        return first !== -1 && out.indexOf('</style>', first + 1) === -1;
      },
      description: 'A literal </style> sequence inside the css argument must not terminate the injected <style> element early — exactly one real </style> may appear in the output.',
    },
  ];

  renderPredicateFixtures(body, DARK_MODE_FIXTURES);

  // --- Section 9: dark-mode preview transforms — Outlook (TASK-022) ---
  // Same predicate-fixture shape and row renderer as Section 8. All
  // functions under test are pure, so fixtures are literal HTML strings
  // or literal color values — no mocking needed.
  harnessSection(body, 'Dark-mode preview transforms — Outlook (OWA contrast repair)');

  const OUTLOOK_DARK_FIXTURES = [
    {
      label: 'relLuminance: white rounds to 1',
      check() { return Math.round(relLuminance(parseCssColor('#ffffff'))) === 1; },
      description: 'W3C WCAG 2.0 G18 reference value: the relative luminance of white is 1.',
    },
    {
      label: 'relLuminance: black is 0',
      check() { return relLuminance(parseCssColor('#000000')) === 0; },
      description: 'W3C WCAG 2.0 G18 reference value: the relative luminance of black is 0.',
    },
    {
      label: 'contrastRatio: white vs. black rounds to 21.0',
      check() { return Math.round(contrastRatio(parseCssColor('#ffffff'), parseCssColor('#000000')) * 10) / 10 === 21; },
      description: 'W3C WCAG 2.0 G18 reference value: the contrast ratio of white against black is 21:1.',
    },
    {
      label: 'Light background darkens (inline style)',
      check() {
        const out = outlookDarkTransform('<td style="background-color:#ffffff">x</td>');
        if (out.includes('#ffffff')) return false;
        const m = /background-color:(#[0-9a-f]{6})/i.exec(out);
        return !!m && rgbToHsl(parseCssColor(m[1])).l <= 0.32;
      },
      description: 'A white inline background-color must be replaced by a color with HSL lightness <= 0.32.',
    },
    {
      label: 'Light background darkens (bgcolor attribute, case-insensitive)',
      check() {
        const out = outlookDarkTransform('<td bgcolor="#F4F4F4">x</td>');
        if (/#f4f4f4/i.test(out)) return false;
        const m = /bgcolor="(#[0-9a-f]{6})"/i.exec(out);
        return !!m && rgbToHsl(parseCssColor(m[1])).l <= 0.32;
      },
      description: 'A light bgcolor attribute value must be replaced by a color with HSL lightness <= 0.32, matched case-insensitively.',
    },
    {
      label: 'Dark background survives byte-identical',
      check() { return outlookDarkTransform('<td style="background-color:#00183e">x</td>').includes('#00183e'); },
      description: 'An already-dark background (the navy brand color) must survive untouched — the whole point of this option.',
    },
    {
      label: 'Dark text lifts and clears 4.5:1',
      check() {
        const out = outlookDarkTransform('<td style="color:#333333">x</td>');
        const m = /color:(#[0-9a-f]{6})/i.exec(out);
        return !!m && contrastRatio(parseCssColor(m[1]), OUTLOOK_DARK_SURFACE) >= 4.5;
      },
      description: 'Dark foreground text must be lifted to clear 4.5:1 contrast against the simulated dark surface.',
    },
    {
      label: 'Light text survives byte-identical',
      check() { return outlookDarkTransform('<td style="color:#ffffff">x</td>').includes('#ffffff'); },
      description: 'Already-light foreground text must survive untouched.',
    },
    {
      label: 'Contrast guard is exercised, not dead code',
      check() {
        const preLift = remapLightness(parseCssColor('#0000ee'));
        const preCr = contrastRatio(preLift, OUTLOOK_DARK_SURFACE);
        const lifted = liftForContrast(preLift, OUTLOOK_DARK_SURFACE, 4.5);
        const postCr = contrastRatio(lifted, OUTLOOK_DARK_SURFACE);
        return preCr < 4.5 && postCr >= 4.5;
      },
      description: 'For the classic link-blue #0000ee, the HSL-lightness remap alone fails 4.5:1 against the simulated surface; liftForContrast must raise it to clear the threshold. (A neutral gray such as #767676 cannot demonstrate this: remapLightness maps every dark achromatic input to lightness >= 0.70, which is always above the ~0.51 crossover lightness for this surface, so the guard never fires for grays — see FIND-SPRINT-007-10.)',
    },
    {
      label: 'Non-color values pass through byte-identical',
      check() {
        const input = '<td style="background-color:transparent;color:inherit">x</td>';
        return outlookDarkTransform(input).includes('style="background-color:transparent;color:inherit"');
      },
      description: 'transparent and inherit are unparseable by design and must be left exactly as written.',
    },
    {
      label: 'Background shorthand with url() passes through byte-identical',
      check() {
        const input = '<td style="background:#ffffff url(https://x.test/a.png) no-repeat">x</td>';
        return outlookDarkTransform(input).includes('background:#ffffff url(https://x.test/a.png) no-repeat');
      },
      description: 'A background shorthand with more than a single color token must not be rewritten — rewriting only the color half would desync the declaration.',
    },
    {
      label: 'Apostrophe safety: font-family survives, only color changes',
      check() {
        const input = '<td style="font-family:\'Helvetica Neue\',Helvetica,sans-serif;color:#333333">x</td>';
        const out = outlookDarkTransform(input);
        return out.includes('font-family:\'Helvetica Neue\',Helvetica,sans-serif') && !out.includes('color:#333333');
      },
      description: 'MJML\'s font-family stacks (single-quoted font names) must survive the double-quote-only style regex intact.',
    },
    {
      label: 'Attribute-boundary safety: href is untouched',
      check() {
        const input = '<a href="https://x.test/?c=%23ffffff" style="color:#333333">t</a>';
        return outlookDarkTransform(input).includes('href="https://x.test/?c=%23ffffff"');
      },
      description: 'The transform must never cross an attribute boundary — an adjacent href containing a URL-encoded # must be untouched.',
    },
  ];

  renderPredicateFixtures(body, OUTLOOK_DARK_FIXTURES);

  // --- Section 10: dark-mode preview transforms — Apple Mail + author-CSS drift guard (TASK-023) ---
  // Same predicate-fixture shape and row renderer as Sections 8/9. The
  // drift-guard fixture is the highest-value regression lock in this
  // section: it must stay in the harness for the life of the feature —
  // it is the mechanism that turns a silent premise violation (the
  // compiler starting to emit dark-mode CSS) into a loud, named failure.
  harnessSection(body, 'Dark-mode preview transforms — Apple Mail + author-CSS drift guard');

  const APPLEMAIL_DARK_FIXTURES = [
    {
      label: 'Detector: authored — plain @media block',
      check() {
        return detectAuthorDarkScheme('<style>@media (prefers-color-scheme: dark){body{color:#fff}}</style>') === 'authored';
      },
      description: 'Locks the primary authored-detection path. This input alone cannot detect a branch reorder in detectAuthorDarkScheme — it contains no meta-name signal for the swapped branch to falsely win against, so the next fixture exists specifically to catch that mutation.',
    },
    {
      label: 'Detector: authored beats meta (substring-ordering trap)',
      check() {
        return detectAuthorDarkScheme('<meta name="color-scheme" content="light dark"><style>@media (prefers-color-scheme: dark){body{color:#fff}}</style>') === 'authored';
      },
      description: 'Both a meta-name signal and a real authored block are present; only the shipped branch order returns authored — either reordering returns meta-only.',
    },
    {
      label: 'Detector: color-scheme meta',
      check() { return detectAuthorDarkScheme('<meta name="color-scheme" content="light dark">') === 'meta-only'; },
      description: 'A bare color-scheme meta with no authored dark rules must classify as meta-only.',
    },
    {
      label: 'Detector: legacy supported-color-schemes meta',
      check() { return detectAuthorDarkScheme('<meta name="supported-color-schemes" content="light dark">') === 'meta-only'; },
      description: 'The legacy supported-color-schemes meta name must also classify as meta-only.',
    },
    {
      label: 'Detector: none',
      check() {
        return detectAuthorDarkScheme('<html><head><meta name="format-detection" content="telephone=no"></head><body>x</body></html>') === 'none';
      },
      description: 'An input with neither prefers-color-scheme nor a color-scheme signal must classify as none.',
    },
    {
      label: 'Detector: CSS color-scheme property with a keyword value is meta-only',
      check() { return detectAuthorDarkScheme('<style>:root{color-scheme:light dark}</style>') === 'meta-only'; },
      description: 'The CSS color-scheme property (not just the meta name) with a recognized keyword value must classify as meta-only — this is the real, common email-authoring pattern the tightened regex still needs to catch.',
    },
    {
      label: 'Detector: prose "color-scheme:" with a non-keyword value is none',
      check() { return detectAuthorDarkScheme('<p>Ask about our color-scheme: blue and white.</p>') === 'none'; },
      description: 'Marketer body copy reaches this function through the compiled HTML. "color-scheme: blue and white" contains no HTML-special characters and survives escapeHtml verbatim — a false positive here would silently flip Apple Mail out of its identity pass-through into a partial invert (FIND-SPRINT-007-14).',
    },
    {
      label: 'Pass-through is exact identity when scheme is none',
      check() {
        const input = '<html><head><meta name="format-detection" content="telephone=no"></head><body>x</body></html>';
        return appleMailDarkTransform(input) === input;
      },
      description: 'With no author dark-mode CSS present, appleMailDarkTransform must return its input by strict identity — not merely an equivalent string, and never with an injected marker.',
    },
    {
      label: 'Meta-only applies the partial invert',
      check() {
        const input = '<html><head><meta name="color-scheme" content="light dark"></head><body><td style="background-color:#ffffff">x</td></body></html>';
        return !appleMailDarkTransform(input).includes('#ffffff');
      },
      description: 'When only the color-scheme meta is present with no authored dark rules, Apple\'s documented fallback is a partial invert (remapInlineColors) — the white background must be gone from the output.',
    },
    {
      label: 'Drift guard: live compiled output still authors no dark-mode CSS',
      check() {
        return typeof state.lastHtml === 'string' && state.lastHtml.length > 0 && detectAuthorDarkScheme(state.lastHtml) === 'none';
      },
      description: 'If this fails, buildMjml() now emits dark-mode CSS and the Apple Mail pass-through is no longer faithful — implement the authored branch of appleMailDarkTransform.',
    },
  ];

  renderPredicateFixtures(body, APPLEMAIL_DARK_FIXTURES);

  // --- Section 11: module toggle factory — persistence opt-out + header order (TASK-030) ---
  // Renumbered from 14 to 11 by TASK-031 (FIND-SPRINT-009-6), which owns
  // CHANGELOG.md and could therefore update its "Test harness Sections
  // 11-13" entry in the same commit. Source order is now monotonic:
  // 1-10, 11 (this section), 12 (TASK-031's dark-mode caption, immediately
  // below), 13-15 (rich-text italics / richtext parity / CTA microcopy,
  // shifted up two to make room).
  harnessSection(body, 'Module toggle factory — persistence opt-out');

  const MODULE_TOGGLE_FIXTURES = [
    {
      label: 'persist=false: flipping writes no localStorage key',
      check() {
        const k = 'emailBuilder.module.__harnessProbeA';
        localStorage.removeItem(k);
        try {
          const t = createModuleToggle('__harnessProbeA', 'probe', false, () => {}, false);
          t.element.click();
          return t.isOn() === true && localStorage.getItem(k) === null;
        } finally { localStorage.removeItem(k); }
      },
      description: 'A non-persisting toggle must still flip its in-memory state but must never touch emailBuilder.module.<id>. This is the invariant that let the dark-mode switch stop being hand-rolled.',
    },
    {
      label: 'persist=false: a pre-existing stored value is ignored',
      check() {
        const k = 'emailBuilder.module.__harnessProbeB';
        localStorage.setItem(k, 'false');
        try {
          const t = createModuleToggle('__harnessProbeB', 'probe', true, () => {}, false);
          return t.isOn() === true;
        } finally { localStorage.removeItem(k); }
      },
      description: 'With persist=false the factory must not read storage either — defaultOn wins over a stale saved value.',
    },
    {
      label: 'persist defaults to true: flipping still writes its key',
      check() {
        const k = 'emailBuilder.module.__harnessProbeC';
        localStorage.removeItem(k);
        try {
          const t = createModuleToggle('__harnessProbeC', 'probe', false, () => {});
          t.element.click();
          return localStorage.getItem(k) === 'true';
        } finally { localStorage.removeItem(k); }
      },
      description: 'The opt-out must be opt-IN: omitting the 5th argument preserves the persisting behavior every existing caller (cta, promo, callout, steps, testData) relies on.',
    },
    {
      label: 'Preview header append order: viewport, divider, Test data, divider, Dark mode, client picker',
      check() {
        const kids = Array.from(document.querySelector('.preview-header-left').children);
        const at = (pred) => kids.findIndex(pred);
        const vp = at(el => el.querySelector('button[data-vp]'));
        const td = at(el => el.classList.contains('module-toggle') && el.textContent.includes('Test data'));
        const dm = at(el => el.id === 'darkModeSwitch');
        const pk = at(el => el.id === 'darkClientControl');
        const toggles = kids.filter(el => el.classList.contains('module-toggle')).length;
        const dividers = kids.filter(el => el.classList.contains('divider')).length;
        return vp === 0 && vp < td && td < dm && dm < pk && toggles === 2 && dividers === 2;
      },
      description: 'The container is runtime-extended and order-dependent (see the HTML comment on its static trailing divider). This fixture is the executable form of that contract — a static child added to the markup would land at index 0 and fail it.',
    },
    {
      label: 'Live Dark mode switch: click drives darkModeEnabled, picker visibility, stage dark class and #darkNote together',
      check() {
        const switchEl = document.getElementById('darkModeSwitch');
        const picker = document.getElementById('darkClientControl');
        const stage = document.getElementById('previewStage');
        const savedOn = switchEl.classList.contains('on');
        try {
          switchEl.click();
          const onAfterFirst = switchEl.classList.contains('on');
          const firstClickCorrect = state.darkModeEnabled === onAfterFirst
            && picker.hidden === !onAfterFirst
            && stage.classList.contains('dark') === onAfterFirst
            && darkNote.hidden === !onAfterFirst;
          switchEl.click();
          const onAfterSecond = switchEl.classList.contains('on');
          const secondClickCorrect = onAfterSecond === savedOn
            && state.darkModeEnabled === onAfterSecond
            && picker.hidden === !onAfterSecond
            && stage.classList.contains('dark') === onAfterSecond
            && darkNote.hidden === !onAfterSecond;
          return firstClickCorrect && secondClickCorrect;
        } finally {
          // Belt-and-suspenders restore, mirroring Section 8's purity guard:
          // the two clicks above already return to savedOn on their own, but
          // if a thrown error ever skipped the second click this puts the
          // real switch back rather than leaving dark mode on for the rest
          // of the session.
          if (switchEl.classList.contains('on') !== savedOn) switchEl.click();
        }
      },
      description: 'Fixtures 1-3 above only exercise throwaway probe toggles that are never inserted into the DOM. This fixture drives the actual #darkModeSwitch the app renders — the element onDarkModeToggle is wired to — and asserts all four of its documented side effects (darkModeEnabled, #darkClientControl.hidden, .preview-stage\'s dark class, and #darkNote.hidden) move together on a real click, then clicks again to leave dark mode exactly as this fixture found it.',
    },
  ];

  // Storage-hardening fixtures. They stub Storage.prototype (never
  // localStorage.getItem = ..., which would hit the named-property setter)
  // around a live call, always restoring in a finally.
  const STORAGE_HARDENING_FIXTURES = [
    {
      label: 'readStoredValue: createModuleToggle boots and flips when localStorage.getItem throws',
      check() {
        const k = 'emailBuilder.module.__harnessProbeD';
        const origGet = Storage.prototype.getItem;
        try {
          Storage.prototype.getItem = function () { throw new Error('storage blocked'); };
          let threw = false;
          try { localStorage.getItem('x'); } catch { threw = true; }
          if (!threw) return false; // stub did not take effect
          const t = createModuleToggle('__harnessProbeD', 'probe', true, () => {});
          const el = t.element;
          const initialOk = el.classList.contains('module-toggle')
            && el.classList.contains('on')
            && el.getAttribute('role') === 'switch'
            && el.getAttribute('aria-checked') === 'true'
            && t.isOn() === true;
          el.click();
          return initialOk && t.isOn() === false && !el.classList.contains('on') && el.getAttribute('aria-checked') === 'false';
        } finally {
          Storage.prototype.getItem = origGet;
          localStorage.removeItem(k);
        }
      },
      description: 'readStoredValue must swallow a throwing localStorage.getItem so createModuleToggle falls back to defaultOn and stays clickable. Without it, the throw aborts module init and the app never renders.',
    },
    {
      label: 'writeStoredValue: flipping a persisting toggle when localStorage.setItem throws still updates state and DOM',
      check() {
        const k = 'emailBuilder.module.__harnessProbeE';
        localStorage.removeItem(k);
        try {
          const origSet = Storage.prototype.setItem;
          let t;
          try {
            Storage.prototype.setItem = function () { throw new Error('storage blocked'); };
            let threw = false;
            try { localStorage.setItem('x', 'y'); } catch { threw = true; }
            if (!threw) return false; // stub did not take effect
            t = createModuleToggle('__harnessProbeE', 'probe', false, () => {});
            t.element.click();
          } finally {
            Storage.prototype.setItem = origSet;
          }
          return t.isOn() === true
            && t.element.classList.contains('on')
            && t.element.getAttribute('aria-checked') === 'true'
            && localStorage.getItem(k) === null;
        } finally {
          localStorage.removeItem(k);
        }
      },
      description: 'writeStoredValue must swallow a throwing localStorage.setItem so flip() still runs sync() and onChange(); nothing is persisted.',
    },
    {
      label: 'readStoredValue: loadTestData falls back to the SAMPLE_TEST_DATA seed when localStorage.getItem throws',
      check() {
        const savedValue = els.testData.value;
        const origGet = Storage.prototype.getItem;
        try {
          Storage.prototype.getItem = function () { throw new Error('storage blocked'); };
          let threw = false;
          try { localStorage.getItem('x'); } catch { threw = true; }
          if (!threw) return false; // stub did not take effect
          loadTestData();
          return els.testData.value === JSON.stringify(SAMPLE_TEST_DATA, null, 2)
            && state.testDataValid === true;
        } finally {
          Storage.prototype.getItem = origGet;
          els.testData.value = savedValue;
          parseTestData();
        }
      },
      description: 'loadTestData reads through readStoredValue, so a throwing storage layer looks like an absent key and the textarea is seeded with SAMPLE_TEST_DATA instead of aborting init.',
    },
  ];

  renderPredicateFixtures(body, MODULE_TOGGLE_FIXTURES);
  renderPredicateFixtures(body, STORAGE_HARDENING_FIXTURES);

  // --- Section 12: dark-mode disclosure caption (TASK-031) ---
  harnessSection(body, 'Dark-mode disclosure caption');

  const DARK_NOTE_FIXTURES = [
    {
      label: 'Every registered dark-mode client has a caption',
      check() {
        return Object.keys(DARK_MODE_TRANSFORMS).every(k =>
          typeof DARK_MODE_CLIENT_NOTES[k] === 'string' && DARK_MODE_CLIENT_NOTES[k].length > 0);
      },
      description: 'Adding a fourth client to DARK_MODE_TRANSFORMS without a caption would ship a blank disclosure strip for it. This fixture is the coupling between the two maps.',
    },
    {
      label: 'Picker button titles are sourced from DARK_MODE_CLIENT_NOTES',
      check() {
        const btns = Array.from(darkClientControl.querySelectorAll('button[data-dm]'));
        return btns.length === Object.keys(DARK_MODE_TRANSFORMS).length && btns.every(b => b.title === DARK_MODE_CLIENT_NOTES[b.dataset.dm]);
      },
      description: 'One source of truth for the hover detail and the visible caption — a hardcoded title in the markup string would drift from the caption silently.',
    },
    {
      label: 'Caption tracks the toggle and the client selection',
      check() {
        const savedEnabled = state.darkModeEnabled;
        const savedClient = state.darkModeClient;
        try {
          state.darkModeEnabled = true; state.darkModeClient = 'applemail'; syncDarkNote();
          const onApple = darkNote.hidden === false && darkNote.textContent === DARK_MODE_CLIENT_NOTES.applemail;
          state.darkModeClient = 'outlook'; syncDarkNote();
          const onOutlook = darkNote.textContent === DARK_MODE_CLIENT_NOTES.outlook;
          state.darkModeEnabled = false; syncDarkNote();
          const off = darkNote.hidden === true;
          return onApple && onOutlook && off;
        } finally {
          state.darkModeEnabled = savedEnabled; state.darkModeClient = savedClient; syncDarkNote();
        }
      },
      description: 'The caption must be hidden when dark mode is off and must swap text on every client change — wiring only one of the two call sites leaves it stale. NOTE: this fixture calls syncDarkNote() itself and mutates state directly, so it cannot detect a broken wireSegControl callback wiring — see the next fixture for that.',
    },
    {
      label: 'Live picker click updates #darkNote (real DOM click, not direct state assignment)',
      check() {
        const switchEl = document.getElementById('darkModeSwitch');
        const picker = document.getElementById('darkClientControl');
        const savedOn = switchEl.classList.contains('on');
        const savedBtn = picker.querySelector('button[data-dm].active');
        try {
          if (!savedOn) switchEl.click();
          picker.querySelector('button[data-dm="applemail"]').click();
          const onApple = darkNote.textContent === DARK_MODE_CLIENT_NOTES.applemail && darkNote.hidden === false;
          picker.querySelector('button[data-dm="outlook"]').click();
          const onOutlook = darkNote.textContent === DARK_MODE_CLIENT_NOTES.outlook;
          return onApple && onOutlook;
        } finally {
          savedBtn.click();
          if (switchEl.classList.contains('on') !== savedOn) switchEl.click();
        }
      },
      description: 'The previous fixture calls syncDarkNote() itself, so deleting the syncDarkNote() call from the wireSegControl callback (the picker-click branch inside the dark-mode block) would leave it green while the caption feature is dead. This fixture drives the real #darkClientControl button click — the same event the app wires — and goes red if that call site is ever removed. Mirrors Section 11\'s live-click save/click/restore idiom; wireSegControl re-applies .active/aria-pressed on every click, so clicking the saved button is a complete restore.',
    },
  ];

  renderPredicateFixtures(body, DARK_NOTE_FIXTURES);

  // --- Section 13: rich-text italics — em/i normalisation (TASK-025) ---
  // Fixture 4 (byte-parity) is the load-bearing row here: its literal
  // expected output lives in the fixture's own `check: out => out === '…'`
  // comparison (there is no separate `expected` field) — it was captured
  // from the UNMODIFIED richTextToMjText (before the italic pass existed)
  // so this section doubles as a regression lock that the new DOM pass
  // never perturbs non-italic output.
  harnessSection(body, 'rich-text italics — em/i normalisation');

  const ITALIC_TPL = { ctaBackgroundColor: '#ED1C24' };
  const ITALIC_FIXTURES = [
    {
      label: '<em> gets an explicit inline font-style:italic;',
      html: '<p>a <em>b</em> c</p>',
      check: out => out.includes('<em style="font-style:italic;">b</em>'),
      description: 'A pasted-through <em> must carry an explicit inline style so no email client\'s default em handling is load-bearing.',
    },
    {
      label: '<i> is normalised the same way as <em>',
      html: '<p><i>x</i></p>',
      check: out => out.includes('<i style="font-style:italic;">x</i>'),
      description: 'A pasted-through <i> element must be normalised identically to <em>.',
    },
    {
      label: 'Nested <strong> inside <em> is untouched',
      html: '<p><em><strong>x</strong></em></p>',
      check: out => out.includes('font-style:italic;') && out.includes('<strong>x</strong>'),
      description: '<strong> must not gain a style attribute while adding the italic pass — bold already renders correctly with none, and styling it too would change every existing bold email.',
    },
    {
      label: 'Byte-parity: non-italic output is untouched by the new pass',
      html: '<p>plain</p>',
      check: out => out === '        <mj-text padding="0 0 14px 0">\n          <p style="margin:0;">plain</p>\n        </mj-text>',
      description: 'Captured from the unmodified richTextToMjText before the italic pass was added (TASK-025 Implementation Step 1) — the parity gate for the new DOM pass.',
    },
  ];

  renderHarnessRows(body, ITALIC_FIXTURES, (fixture) => {
    const actual = richTextToMjText(fixture.html, ITALIC_TPL);
    return { actual, pass: fixture.check(actual) };
  }, { failText: 'FAIL — check returned false' });

  // Moved out of ITALIC_FIXTURES (FIND-SPRINT-008-3): this is a no-arg
  // config assertion, not an input/expected/actual fixture, so it renders
  // through renderPredicateFixtures instead of carrying a fake html: null
  // through renderHarnessRows. richToolbar is asserted whole (no [0] index)
  // so the check covers the entire toolbar, not just its first group.
  renderPredicateFixtures(body, [
    {
      label: 'Toolbar/whitelist config includes italic',
      check: () => allowedFormats.includes('italic') && JSON.stringify(richToolbar).includes('italic'),
      description: 'richToolbar and allowedFormats are shared by both body editors (bodyAboveQuill/bodyBelowQuill); both must expose italic.',
    },
  ]);

  // --- Section 14: richTextToMjText — default parity + style overrides (TASK-026) ---
  harnessSection(body, 'richTextToMjText — default parity + style overrides');

  // #ED1C24 is deliberately retained: the parity rows prove body-copy links ignore tpl.ctaBackgroundColor (IDEA-008).
  const RICHTEXT_TPL = { ctaBackgroundColor: '#ED1C24' };
  const RICHTEXT_PARITY_FIXTURES = [
    { label: 'Byte-parity: empty string', html: '', expected: '' },
    { label: 'Byte-parity: Quill double-Enter empty paragraph', html: '<p><br></p>', expected: '' },
    { label: 'Byte-parity: plain paragraph', html: '<p>plain</p>', expected: '        <mj-text padding="0 0 14px 0">\n          <p style="margin:0;">plain</p>\n        </mj-text>' },
    { label: 'Byte-parity: bold + link', html: '<p>a <strong>b</strong> <a href="https://x.test">c</a></p>', expected: '        <mj-text padding="0 0 14px 0">\n          <p style="margin:0;">a <strong>b</strong> <a href="https://x.test" style="color:#0000ee;text-decoration:underline;" target="_blank">c</a></p>\n        </mj-text>' },
    { label: 'Byte-parity: Quill bullet <ol> conversion', html: '<ol><li data-list="bullet">one</li><li data-list="bullet">two</li></ol>', expected: '        <mj-text padding="0 0 14px 0">\n          <ul style="margin:0;padding-left:24px;"><li style="margin:0 0 6px 0;">one</li><li style="margin:0 0 6px 0;">two</li></ul>\n        </mj-text>' },
    { label: 'Byte-parity: plaintext phone auto-link', html: '<p>Call 555-123-4567 now.</p>', expected: '        <mj-text padding="0 0 14px 0">\n          <p style="margin:0;">Call <a href="tel:5551234567" style="color:#0000ee;text-decoration:underline;" data-autolinked="phone">555-123-4567</a> now.</p>\n        </mj-text>' },
    { label: 'Byte-parity: parenthesized phone auto-link keeps leading ( inside anchor (TASK-042)', html: '<p>Call (555) 123-4567 now.</p>', expected: '        <mj-text padding="0 0 14px 0">\n          <p style="margin:0;">Call <a href="tel:5551234567" style="color:#0000ee;text-decoration:underline;" data-autolinked="phone">(555) 123-4567</a> now.</p>\n        </mj-text>' },
    { label: 'Byte-parity: +1 phone auto-link keeps leading + inside anchor (TASK-042)', html: '<p>Call +1 (555) 123-4567 now.</p>', expected: '        <mj-text padding="0 0 14px 0">\n          <p style="margin:0;">Call <a href="tel:+15551234567" style="color:#0000ee;text-decoration:underline;" data-autolinked="phone">+1 (555) 123-4567</a> now.</p>\n        </mj-text>' },
    { label: 'Byte-parity: phone auto-link keeps ( inside anchor when abutting a word (TASK-042)', html: '<p>Phone(555) 123-4567</p>', expected: '        <mj-text padding="0 0 14px 0">\n          <p style="margin:0;">Phone<a href="tel:5551234567" style="color:#0000ee;text-decoration:underline;" data-autolinked="phone">(555) 123-4567</a></p>\n        </mj-text>' },
    { label: 'Byte-parity: phone auto-link keeps + inside anchor when abutting a word (TASK-042)', html: '<p>Tel+1-555-123-4567</p>', expected: '        <mj-text padding="0 0 14px 0">\n          <p style="margin:0;">Tel<a href="tel:+15551234567" style="color:#0000ee;text-decoration:underline;" data-autolinked="phone">+1-555-123-4567</a></p>\n        </mj-text>' },
    { label: 'Byte-parity: bare 10-digit run is not auto-linked (TASK-042 false-positive guard, no-match)', html: '<p>Order 4567890123 shipped.</p>', expected: '        <mj-text padding="0 0 14px 0">\n          <p style="margin:0;">Order 4567890123 shipped.</p>\n        </mj-text>' },
    { label: 'Byte-parity: digits immediately after a letter are not auto-linked (TASK-042 false-positive guard, mid-token)', html: '<p>Ref x555-123-4567 here.</p>', expected: '        <mj-text padding="0 0 14px 0">\n          <p style="margin:0;">Ref x555-123-4567 here.</p>\n        </mj-text>' },
    { label: 'Byte-parity: no-separator parenthesized number stays unmatched (TASK-042 known gap, intentionally out of scope, no-match)', html: '<p>Call (555)123-4567 now.</p>', expected: '        <mj-text padding="0 0 14px 0">\n          <p style="margin:0;">Call (555)123-4567 now.</p>\n        </mj-text>' },
    { label: 'Byte-parity: typed asterisk bullet (default converts to <ul>)', html: '<p>* Restrictions apply.</p>', expected: '        <mj-text padding="0 0 14px 0">\n          <ul style="margin:0;padding-left:24px;"><li style="margin:0 0 6px 0;">Restrictions apply.</li></ul>\n        </mj-text>' },
    { label: 'Byte-parity: Quill-stamped manual phone link loses target/rel (TASK-037)', html: '<p><a href="tel:5551234567" target="_blank" rel="noopener noreferrer" data-link-type="phone">call</a></p>', expected: '        <mj-text padding="0 0 14px 0">\n          <p style="margin:0;"><a href="tel:5551234567" style="color:#0000ee;text-decoration:underline;">call</a></p>\n        </mj-text>' },
    { label: 'Byte-parity: en dash (U+2013) typed bullet converts to <ul> (TASK-038, intentional asymmetry)', html: '<p>– Restrictions apply.</p>', expected: '        <mj-text padding="0 0 14px 0">\n          <ul style="margin:0;padding-left:24px;"><li style="margin:0 0 6px 0;">Restrictions apply.</li></ul>\n        </mj-text>' },
    { label: 'Byte-parity: em dash (U+2014) prefix stays a <p> (TASK-038, intentional asymmetry)', html: '<p>— when, where, and how</p>', expected: '        <mj-text padding="0 0 14px 0">\n          <p style="margin:0;">— when, where, and how</p>\n        </mj-text>' },
    { label: 'Byte-parity: armed-but-unused cursor artifact alongside real content (TASK-039)', html: '<p><em><span class="ql-cursor">\uFEFF</span></em>hello</p>', expected: '        <mj-text padding="0 0 14px 0">\n          <p style="margin:0;">hello</p>\n        </mj-text>' },
    { label: 'Byte-parity: stray U+FEFF between letters, no cursor span (TASK-039, FIND-SPRINT-010-19)', html: '<p>hel\uFEFFlo</p>', expected: '        <mj-text padding="0 0 14px 0">\n          <p style="margin:0;">hello</p>\n        </mj-text>' },
  ];

  // opts.json: true — these are byte-parity fixtures where seeing exact
  // whitespace and literal \n in the rendered value is the point.
  renderHarnessRows(body, RICHTEXT_PARITY_FIXTURES, (fixture) => {
    const actual = richTextToMjText(fixture.html, RICHTEXT_TPL);
    return { actual, pass: actual === fixture.expected };
  }, { json: true, failText: 'FAIL — actual !== expected' });

  // Note: richTextToMjText never reads ctaMicrocopyFontSize/ctaMicrocopyColor
  // directly (they're passed in as opts.fontSize/opts.color by the caller), so
  // the shared RICHTEXT_TPL needs no microcopy-specific keys — reuse it here too.
  const RICHTEXT_OVERRIDE_FIXTURES = [
    {
      label: 'Style overrides: attribute emission + order (padding, font-size, color)',
      html: '<p>x</p>',
      opts: { fontSize: '13px', color: '#6b6b6b', padding: '0 0 18px 0' },
      check: out => out.startsWith('        <mj-text padding="0 0 18px 0" font-size="13px" color="#6b6b6b">'),
      description: 'With fontSize/color/padding set, the mj-text tag must open with exactly padding, then font-size, then color, in that order.',
    },
    { label: 'Default URL link is standard blue #0000ee, not tpl.ctaBackgroundColor (IDEA-008)', html: '<p><a href="https://x.test">c</a></p>', opts: {}, check: out => out.includes('style="color:#0000ee;text-decoration:underline;"') && !out.includes('#ED1C24'), description: 'With no linkColor, ordinary links must take the standard #0000ee link-blue even though RICHTEXT_TPL carries a red ctaBackgroundColor — the brand color no longer colours body-copy links.' },
    {
      label: 'linkColor overrides the default link-blue on a URL link',
      html: '<p><a href="https://x.test">c</a></p>',
      opts: { linkColor: '#6b6b6b' },
      check: out => out.includes('color:#6b6b6b') && !out.includes('#0000ee') && !out.includes('#ED1C24'),
      description: 'opts.linkColor must override the #0000ee default for ordinary links, not merely supplement it.',
    },
    {
      label: 'linkColor overrides the phone-blue pass on a manually-inserted phone link',
      html: '<p><a href="tel:5551234567" data-link-type="phone">c</a></p>',
      opts: { linkColor: '#6b6b6b' },
      check: out => out.includes('color:#6b6b6b') && !out.includes('#0000ee'),
      description: 'opts.linkColor must override the hard-coded #0000ee phone-blue for manually-inserted phone links.',
    },
    {
      label: 'linkColor colours auto-linked phone numbers too (opt-in only)',
      html: '<p>Call 555-123-4567.</p>',
      opts: { linkColor: '#6b6b6b' },
      check: out => out.includes('color:#6b6b6b') && !out.includes('#0000ee'),
      description: 'The auto-linked-phone anchor pass only runs when linkColor is supplied — when it is, every anchor class is muted, including auto-linked phones. A regression that left the creation-time #0000ee in place alongside the new colour must fail.',
    },
    {
      label: 'convertTypedBullets:false leaves a typed asterisk paragraph as a paragraph',
      html: '<p>* Restrictions apply.</p>',
      opts: { convertTypedBullets: false },
      check: out => !out.includes('<ul') && out.includes('* Restrictions apply.'),
      description: 'Fine print starting with * or - is a sentence, not a list — convertTypedBullets:false must skip the typed-bullet-to-<ul> conversion entirely.',
    },
    {
      label: 'convertTypedBullets omitted (default true) still converts the typed bullet',
      html: '<p>* Restrictions apply.</p>',
      opts: {},
      check: out => out.includes('<ul'),
      description: 'Paired with the fixture above: with the flag omitted, default behaviour (convert) is unchanged.',
    },
    {
      label: 'blockMargin:8 sets the paragraph bottom margin; last-block zeroing still applies',
      html: '<p>one</p><p>two</p>',
      opts: { blockMargin: 8 },
      check: out => out.includes('margin:0 0 8px 0;') && /margin:0;">two/.test(out),
      description: 'blockMargin threads through the p/ul/ol margin passes; the last block is still zeroed regardless of blockMargin.',
    },
    {
      label: 'align omitted emits no align attribute at all (TASK-033 parity guard)',
      html: '<p>x</p>',
      opts: {},
      check: out => !out.includes('align='),
      description: 'align defaults to null, which must inherit MJML\'s left default rather than always emitting align="left" — the two body-copy call sites depend on this to stay byte-identical.',
    },
    {
      label: 'align:"center" appends align="center" last, after color (TASK-033)',
      html: '<p>x</p>',
      opts: { fontSize: '13px', color: '#6b6b6b', padding: '0 0 18px 0', align: 'center' },
      check: out => out.startsWith('        <mj-text padding="0 0 18px 0" font-size="13px" color="#6b6b6b" align="center">'),
      description: 'align must be appended after padding, font-size, and color so the pre-existing attribute-order fixture above keeps matching through color="#6b6b6b" unchanged.',
    },
  ];

  renderHarnessRows(body, RICHTEXT_OVERRIDE_FIXTURES, (fixture) => {
    const actual = richTextToMjText(fixture.html, RICHTEXT_TPL, fixture.opts);
    return { actual, pass: fixture.check(actual), fields: [['opts', fixture.opts]] };
  }, { failText: 'FAIL — check returned false' });

  const HAS_RICH_HTML_FIXTURES = [
    { label: 'hasRichHtml(\'\') === false', html: '', expected: false },
    { label: 'hasRichHtml(\'<p><br></p>\') === false', html: '<p><br></p>', expected: false },
    { label: 'hasRichHtml(\'<p></p>\') === false', html: '<p></p>', expected: false },
    { label: 'hasRichHtml(\'  \') === false', html: '  ', expected: false },
    { label: 'hasRichHtml(\'<p>x</p>\') === true', html: '<p>x</p>', expected: true },
    { label: 'hasRichHtml armed cursor artifact, bare === false (TASK-039)', html: '<p><span class="ql-cursor">\uFEFF</span></p>', expected: false },
    { label: 'hasRichHtml armed cursor artifact, <em> wrapper === false (TASK-039)', html: '<p><em><span class="ql-cursor">\uFEFF</span></em></p>', expected: false },
    { label: 'hasRichHtml armed cursor artifact, <strong> wrapper === false (TASK-039)', html: '<p><strong><span class="ql-cursor">\uFEFF</span></strong></p>', expected: false },
    { label: 'hasRichHtml armed cursor artifact, nested <strong><em> wrapper === false (TASK-039)', html: '<p><strong><em><span class="ql-cursor">\uFEFF</span></em></strong></p>', expected: false },
  ];

  // opts.json: true — byte-parity section (see RICHTEXT_PARITY_FIXTURES above).
  renderHarnessRows(body, HAS_RICH_HTML_FIXTURES, (fixture) => {
    const actual = hasRichHtml(fixture.html);
    return { actual, pass: actual === fixture.expected };
  }, { json: true, failText: 'FAIL — actual !== expected' });

  // --- Section 15: CTA microcopy — emission gating and muted styling (TASK-027) ---
  harnessSection(body, 'CTA microcopy — emission gating and muted styling');

  const MICROCOPY_TPL = { ctaBackgroundColor: '#ED1C24', ctaMicrocopyFontSize: '13px', ctaMicrocopyColor: '#6b6b6b' };
  const MICROCOPY_BLOCK_FIXTURES = [
    {
      label: 'Emptiness gate: empty string emits nothing',
      html: '',
      check: out => out === '',
      description: 'An untouched microcopy editor must contribute nothing to the compiled MJML.',
    },
    {
      label: 'Emptiness gate: Quill double-Enter empty paragraph emits nothing',
      html: '<p><br></p>',
      check: out => out === '',
      description: 'Quill inserts <p><br></p> when the marketer hits Enter twice with no text — still empty.',
    },
    {
      label: 'Emptiness gate: empty paragraph emits nothing',
      html: '<p></p>',
      check: out => out === '',
      description: 'A bare empty paragraph must also gate to nothing.',
    },
    {
      label: 'Styled emission: font-size, color, and padding read from brand config',
      html: '<p>No obligation.</p>',
      check: out => out.startsWith('        <mj-text padding="0 0 18px 0" font-size="13px" color="#6b6b6b" align="center">'),
      description: 'A populated field emits an mj-text styled from tpl.ctaMicrocopyFontSize/ctaMicrocopyColor, with the 18px bottom padding that replaces the button\'s own gap. Pins attribute order and indent, not just presence (FIND-SPRINT-008-15) — three separate includes() calls could not catch a wrong attribute order or a wrong indent.',
    },
    {
      label: 'Centered emission: align="center" matches the centered CTA button above it (TASK-033)',
      html: '<p>No cost, no obligation.</p>',
      check: out => out.includes('align="center"'),
      description: 'The mj-button above this block has no align attribute and defaults to MJML\'s centered mj-button behavior; the caption must be explicitly centered too or it reads as detached body copy under a centered button.',
    },
    {
      label: 'Muted URL link: default link-blue is overridden',
      html: '<p><a href="https://x.test">terms</a></p>',
      check: out => out.includes('color:#6b6b6b') && !out.includes('#0000ee') && !out.includes('#ED1C24'),
      description: 'Links inside microcopy must render muted, not in the standard #0000ee link-blue body-copy links use.',
    },
    {
      label: 'Muted manual phone link: phone-blue is overridden',
      html: '<p><a href="tel:5551234567" data-link-type="phone">call</a></p>',
      check: out => out.includes('color:#6b6b6b') && !out.includes('#0000ee'),
      description: 'A manually-inserted phone link (from the link dialog) must also mute to the microcopy colour, not the standard phone-blue.',
    },
    {
      label: 'Muted auto-linked phone: creation-time blue is overridden',
      html: '<p>Call 555-123-4567.</p>',
      check: out => out.includes('color:#6b6b6b') && !out.includes('#0000ee'),
      description: 'autoLinkPhones() hard-codes #0000ee on anchors it creates; buildMicrocopyBlock\'s linkColor pass must override that for a phone number typed as plain text.',
    },
    {
      label: 'Typed-bullet suppression: asterisk-prefixed sentence stays a sentence',
      html: '<p>* Restrictions apply.</p>',
      check: out => !out.includes('<ul') && out.includes('* Restrictions apply.'),
      description: 'Microcopy passes convertTypedBullets:false — fine print starting with * or - is a sentence, not a list, even though its own toolbar forbids list buttons.',
    },
    {
      label: 'Armed-but-unused cursor artifact emits nothing (TASK-039)',
      html: '<p><em><span class="ql-cursor">\uFEFF</span></em></p>',
      check: out => out === '',
      description: 'Clicking Bold/Italic on an empty microcopy field and clicking away without typing leaves this exact markup in root.innerHTML — #ctaMicrocopyCount reads 0, so the compiled MJML must emit nothing, not a muted mj-text block.',
    },
  ];

  renderHarnessRows(body, MICROCOPY_BLOCK_FIXTURES, (fixture) => {
    const actual = buildMicrocopyBlock(fixture.html, MICROCOPY_TPL);
    return { actual, pass: fixture.check(actual) };
  }, { failText: 'FAIL — check returned false' });

  // Moved out of MICROCOPY_BLOCK_FIXTURES (FIND-SPRINT-008-28): this is a
  // no-arg config assertion, not an input/expected/actual fixture, so it
  // renders through renderPredicateFixtures instead of carrying a fake
  // html: null through renderHarnessRows (which previously rendered as an
  // unexplained blank Input box).
  renderPredicateFixtures(body, [
    {
      label: 'Toolbar/whitelist config has no list — microcopy stays sentence-only (FIND-SPRINT-008-15)',
      check: () => !microcopyFormats.includes('list') && !JSON.stringify(microcopyToolbar).includes('list'),
      description: 'microcopyToolbar/microcopyFormats are ctaMicrocopyQuill\'s own consts, not aliases of the shared richToolbar/allowedFormats the body editors use. This must go red if a future change points ctaMicrocopyQuill at the shared config — the typed-bullet fixture above would keep passing (convertTypedBullets is a separate switch) while the marketer silently gained list buttons over a 13px muted caption.',
    },
  ]);

  const CTA_BUTTON_PADDING_FIXTURES = [
    { label: 'ctaButtonPadding(\'\') === \'14px 0 18px 0\'', html: '', expected: '14px 0 18px 0' },
    { label: 'ctaButtonPadding(\'<p>x</p>\') === \'14px 0 6px 0\'', html: '<p>x</p>', expected: '14px 0 6px 0' },
    { label: 'ctaButtonPadding armed cursor artifact stays at the no-microcopy value (TASK-039)', html: '<p><em><span class="ql-cursor">\uFEFF</span></em></p>', expected: '14px 0 18px 0' },
  ];

  // opts.json: true — byte-parity section (see RICHTEXT_PARITY_FIXTURES above).
  renderHarnessRows(body, CTA_BUTTON_PADDING_FIXTURES, (fixture) => {
    const actual = ctaButtonPadding(fixture.html);
    return { actual, pass: actual === fixture.expected };
  }, { json: true, failText: 'FAIL — actual !== expected' });

  const PLAIN_TEXT_LENGTH_FIXTURES = [
    { label: 'plainTextLength(\'abc\\n\') === 3', text: 'abc\n', expected: 3 },
    { label: 'plainTextLength(\'\\n\') === 0', text: '\n', expected: 0 },
    { label: 'plainTextLength(\'a\\nb\\n\') === 3', text: 'a\nb\n', expected: 3 },
    { label: 'plainTextLength(\'\') === 0', text: '', expected: 0 },
  ];

  // opts.json: true — byte-parity section (see RICHTEXT_PARITY_FIXTURES above).
  renderHarnessRows(body, PLAIN_TEXT_LENGTH_FIXTURES, (fixture) => {
    const actual = plainTextLength(fixture.text);
    return { actual, pass: actual === fixture.expected };
  }, { json: true, failText: 'FAIL — actual !== expected' });

  const MICROCOPY_DOM_GUARDS = [
    {
      label: '#ctaMicrocopy lives inside #ctaBody — the CTA collapse hides it for free',
      check() { return els.ctaBody.contains(document.getElementById('ctaMicrocopy')); },
      description: 'Microcopy must be a descendant of #ctaBody so onCtaToggle\'s existing .collapsed class hides it without any toggle-factory change.',
    },
    {
      label: 'CTA microcopy compose field previews its own centered alignment',
      check() {
        return getComputedStyle(document.querySelector('#ctaMicrocopy .ql-editor')).textAlign === 'center';
      },
      description: 'buildMicrocopyBlock always passes align: \'center\' to richTextToMjText; the compose field must match so the marketer sees what will ship.',
    },
    {
      label: '#ctaBody.scrollHeight stays under the .seg-body collapse-animation ceiling',
      check() { return els.ctaBody.scrollHeight < 1000; },
      description: 'The .seg-body { max-height: 1000px } rule must still exceed the fully-expanded content height, or the collapse/expand animation clips the field.',
    },
    {
      label: 'Compact wrap toolbar renders no list buttons (FIND-SPRINT-008-15)',
      check() { return document.querySelectorAll('.rich-editor-wrap.compact .ql-list').length === 0; },
      description: 'Criterion 2\'s own DOM assertion: even if the config-assertion fixture above were bypassed, the rendered toolbar inside the compact wrap must never contain a .ql-list button.',
    },
    {
      label: 'Toolbar-handler loop wires the link button to ctaMicrocopyQuill, not just the body editors (FIND-SPRINT-008-15)',
      check() {
        const handler = ctaMicrocopyQuill.getModule('toolbar').handlers.link;
        if (typeof handler !== 'function') return false;
        // This invokes the real production handler, which focuses the editor
        // and mutates the shared link-dialog module state (ownerEditor,
        // ownerRange, linkDestination.value, the active link-type button).
        // Snapshot before calling it and restore in `finally` — same
        // save/restore discipline Section 3 uses around
        // `const priorValue = localStorage.getItem(LS_KEY);`.
        const priorDestination = linkDestination.value;
        const priorLinkType = getLinkType();
        try {
          handler();
          return getOwnerEditor() === ctaMicrocopyQuill && linkModal.classList.contains('visible');
        } finally {
          closeLinkModal();
          linkDestination.value = priorDestination;
          linkTypeButtons.forEach(b => {
            const isActive = b.dataset.linkType === priorLinkType;
            b.classList.toggle('active', isActive);
            b.setAttribute('aria-pressed', String(isActive));
          });
          updateLinkFields();
        }
      },
      description: 'Invokes the toolbar module\'s own "link" handler — the same function Quill calls on a real click — to prove the "Toolbar override" forEach loop includes ctaMicrocopyQuill and routes it through openLinkModal(ctaMicrocopyQuill), not just bodyAboveQuill/bodyBelowQuill or Quill\'s unwired default link behaviour. Because this exercises the real production path, it snapshots linkDestination.value and the active link-type button beforehand and, in a finally block, closes the modal (which resets ownerEditor/ownerRange and clears the pending focus timer) and restores linkDestination.value and the active link-type button — same save/restore discipline as Section 3\'s priorValue.',
    },
  ];

  renderPredicateFixtures(body, MICROCOPY_DOM_GUARDS, 'FAIL — guard returned false');

  // --- Section 16: documentation anchor drift guard (TASK-032) ---
  // The dev docs point at code with greppable anchors instead of line
  // numbers. This section fetches the docs, extracts every needle at
  // runtime, and asserts each one still resolves in the app's PRODUCTION
  // source (FIND-SPRINT-009-24): index.html plus every file statically
  // reachable from it (css/styles.css, js/*.js) — see the prodSrc build below.
  //
  // This file (js/dev/harness.js) is excluded from production source by
  // construction: it is reachable only through the import() in js/editor.js,
  // and the crawl follows static imports only. So a needle literal written
  // anywhere in this file (fixtures, PROD_NEEDLE_FLOORS, comments) is inert
  // and can never satisfy the check it grades. The rule that survives: never
  // write a needle literal in a PRODUCTION comment or string — that would
  // match itself in prodSrc and pass forever regardless of the real code —
  // and never import this file statically from production (a dedicated row
  // below asserts it is absent from the crawled set).
  // Needles themselves are always captured from the fetched markdown
  // below, never hard-coded here.
  const ANCHOR_FLOORS = { 'README.md': 2, 'CODE-PATTERNS.md': 18, 'ARCHITECTURE.md': 4, 'CLAUDE.md': 1 };
  const ANCHOR_DOCS = Object.keys(ANCHOR_FLOORS);

  harnessSection(body, 'Documentation anchor drift guard');
  // Container captured synchronously. The awaited continuation appends
  // only into this element, never into `body` — so if the harness is
  // re-rendered while a fetch is in flight, the late rows land in a
  // detached node and are simply never seen, instead of appending
  // themselves to the bottom of a fresh run.
  const anchorSection = document.createElement('div');
  body.appendChild(anchorSection);

  (async () => {
    const paths = ANCHOR_DOCS.concat(['index.html', 'js/dev/harness.js']); // docs + the page + this file (for hints and the probe row); other production files come from the crawl below
    let sources;
    try {
      const texts = await Promise.all(paths.map(async (p) => {
        const res = await fetch(p, { cache: 'no-store' });
        if (!res.ok) throw new Error(p + ' -> HTTP ' + res.status);
        return res.text();
      }));
      sources = Object.fromEntries(paths.map((p, i) => [p, texts[i]]));
    } catch (err) {
      renderPredicateFixtures(anchorSection, [{
        label: 'Read the doc sources over HTTP',
        check() { return false; },
        description: 'Could not read the docs (' + String((err && err.message) || err) + '). This section needs the app served over http:// — see README "How to run". It cannot run from a page opened directly off disk.',
      }], 'SKIPPED — serve over http:// and reopen the harness (Ctrl+Shift+T)');
      return;
    }

    // Needles are matched against PRODUCTION source only (FIND-SPRINT-009-24):
    // the static-import closure of index.html with HTML comments stripped. This
    // file is not in that closure, so a needle that survives only as a fixture
    // string here or in a stale HTML comment can no longer keep a deleted call
    // site green. harnessSrc is this file's own text, used only for failure
    // hints and the probe row.
    const src = sources['index.html'];
    const harnessSrc = sources['js/dev/harness.js'];
    const countIn = (hay, ndl) => hay.split(ndl).length - 1;

    // Production source = index.html plus every file
    // statically reachable from it: <link rel="stylesheet" href> and <link rel="modulepreload" href>, <script
    // type="module" src>, and relative `import ... from` / `import '...'` /
    // `export ... from` specifiers, followed recursively (breadth-first, capped
    // at 100 files). Absolute (http/https/protocol-relative) specifiers are CDN
    // imports and are skipped; dynamic import( never matches because the regex
    // needs whitespace after the keyword, so lazily loaded files are not
    // production. The static-import regex is anchored at a line start and
    // refuses to cross a quote or semicolon, so a comment that merely mentions
    // an import cannot create a fetch. A 404 throws with the URL.
    const MAX_PRODUCTION_FILES = 100;
    const pageDir = new URL('./', location.href).href;
    const stripHtmlComments = (t) => t.replace(/<!-{2}[\s\S]*?-{2}>/g, '');
    const discoverProductionSources = async (indexText) => {
      const files = new Map(); // page-relative path -> text, in discovery order
      const queued = new Set(['index.html']);
      const queue = [];
      const enqueue = (spec, fromUrl) => {
        if (/^(?:https?:|\/\/)/i.test(spec)) return;
        const u = new URL(spec, fromUrl);
        u.hash = ''; u.search = '';
        if (!u.href.startsWith(pageDir)) throw new Error(spec + ' -> resolves outside the app folder');
        const rel = u.href.slice(pageDir.length);
        if (queued.has(rel)) return;
        queued.add(rel);
        queue.push({ rel, url: u.href });
      };
      const scan = (text, fromUrl, isHtml) => {
        if (isHtml) {
          for (const m of text.matchAll(/<link\b[^>]*>/gi)) {
            if (!/\brel\s*=\s*["']?(?:stylesheet|modulepreload)/i.test(m[0])) continue;
            const h = m[0].match(/\bhref\s*=\s*["']([^"']+)["']/i);
            if (h) enqueue(h[1], fromUrl);
          }
          for (const m of text.matchAll(/<script\b[^>]*>/gi)) {
            if (!/\btype\s*=\s*["']?module/i.test(m[0])) continue;
            const h = m[0].match(/\bsrc\s*=\s*["']([^"']+)["']/i);
            if (h) enqueue(h[1], fromUrl);
          }
        }
        for (const m of text.matchAll(/^[ \t]*(?:import|export)\s+(?:[^'";]*?\s+from\s+)?['"]([^'"\r\n]+)['"]/gm)) {
          enqueue(m[1], fromUrl);
        }
      };
      const indexUrl = new URL('index.html', pageDir).href;
      files.set('index.html', indexText);
      scan(stripHtmlComments(indexText), indexUrl, true);
      while (queue.length) {
        if (files.size >= MAX_PRODUCTION_FILES) throw new Error('static-import crawl exceeded ' + MAX_PRODUCTION_FILES + ' files');
        const { rel, url } = queue.shift();
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) throw new Error(rel + ' -> HTTP ' + res.status);
        const text = await res.text();
        files.set(rel, text);
        if (/\.m?js$/i.test(rel)) scan(text, url, false);
      }
      return files;
    };
    let productionFiles;
    try {
      productionFiles = await discoverProductionSources(src);
    } catch (err) {
      renderPredicateFixtures(anchorSection, [{
        label: 'Discover production sources by static-import crawl -> ' + String((err && err.message) || err),
        check() { return false; },
        description: 'The static-import crawl failed (' + String((err && err.message) || err) + '). Every file index.html imports or links must be fetchable over http:// from the page\'s own folder.',
      }], 'FAIL — fix the missing or unreadable production file');
      return;
    }
    // Every discovered file is concatenated in discovery order; comments are stripped per file, so an
    // unpaired opener in one module cannot swallow the next. outsideAll stays unstripped for the comment-count hint.
    const outsideAll = [...productionFiles.values()].join('\n');
    const prodSrc = [...productionFiles.values()].map(stripHtmlComments).join('\n');

    // The fetch stage above has its own catch; this one covers row-building.
    // Without it, a throw here dies as an unhandled rejection and the section
    // renders heading-only — reading as "nothing to check" instead of FAIL.
    try {
      const fixtures = [];
      const seen = new Map(); // needle -> [docs that carry it]

      const PRODUCTION_SOURCE_FLOOR = 17;
      const productionPaths = [...productionFiles.keys()];
      fixtures.push({
        label: 'Production sources discovered by static-import crawl (' + productionPaths.length + '): ' + productionPaths.join(', '),
        check: () => productionPaths.length >= PRODUCTION_SOURCE_FLOOR && productionPaths.includes('index.html'),
        description: 'Production source is index.html plus every file statically reachable from it (stylesheet links, module script src, relative import / export-from specifiers; dynamic import() and https specifiers are ignored). A FAIL means the crawl found fewer than ' + PRODUCTION_SOURCE_FLOOR + ' files or lost index.html — a link or import form it no longer recognises would silently shrink the scanned source and let doc anchors in the missing files fail or pass vacuously. Raise PRODUCTION_SOURCE_FLOOR when a task adds a statically imported file.',
      });

      fixtures.push({
        label: 'Dev harness is not statically reachable from index.html (js/dev/harness.js absent from the production set)',
        check: () => !productionPaths.includes('js/dev/harness.js'),
        description: 'js/dev/harness.js must be reachable only through the import() in js/editor.js. If this FAILs, some production file imports it statically: marketers would download it on page load, and every needle in this file would count as production source, making every row below vacuous. Remove the static import.',
      });

      fixtures.push({
        label: 'Split proven: a harness-only literal (__harnessProbeA) is in js/dev/harness.js and not in production source',
        check: () => harnessSrc.includes('__harnessProbeA') && !prodSrc.includes('__harnessProbeA'),
        description: '__harnessProbeA exists only inside this file\'s own MODULE_TOGGLE_FIXTURES scratch config — never as a real createModuleToggle() call site. If this FAILs, either the probe was removed from the harness or the harness has leaked into production source, and every production-only check below is vacuous.',
      });

      fixtures.push({
        label: 'Split proven: an HTML-comment-only phrase is excluded from production source',
        check: () => src.includes('RUNTIME-EXTENDED CONTAINER') && !prodSrc.includes('RUNTIME-EXTENDED CONTAINER'),
        description: 'RUNTIME-EXTENDED CONTAINER occurs exactly once, inside the preview-header HTML comment, and nowhere else. If this FAILs, the HTML-comment exclusion has broken and every production-only check below is vacuous.',
      });

      for (const doc of ANCHOR_DOCS) {
        // Fresh regex per iteration — a /g regex hoisted out of the loop is
        // stateful (see the PHONE_REGEX gotcha in CODE-PATTERNS.md).
        const found = [...sources[doc].matchAll(/grep\s+`([^`\n]+)`/g)].map(m => m[1]);
        fixtures.push({
          label: doc + ': carries at least ' + ANCHOR_FLOORS[doc] + ' doc anchors (found ' + found.length + ')',
          check: () => found.length >= ANCHOR_FLOORS[doc],
          description: 'Floor check. Without it, a doc rewrite that silently drops the anchor convention would leave this whole section vacuously green — every per-needle row below would simply stop existing. If you removed an anchor deliberately, lower this file\'s value in ANCHOR_FLOORS in the same commit.',
        });
        for (const needle of found) {
          if (!seen.has(needle)) seen.set(needle, []);
          if (!seen.get(needle).includes(doc)) seen.get(needle).push(doc);
        }
      }

      for (const [needle, docs] of seen) {
        const prodHit = prodSrc.includes(needle);
        let failHint = '';
        if (!prodHit) {
          const harnessCount = countIn(harnessSrc, needle);
          const commentCount = countIn(outsideAll, needle) - countIn(prodSrc, needle);
          const bits = [];
          if (harnessCount > 0) bits.push(harnessCount + ' inside js/dev/harness.js');
          if (commentCount > 0) bits.push(commentCount + ' inside an HTML comment');
          failHint = bits.length ? ' [found only: ' + bits.join(', ') + ']' : '';
        }
        fixtures.push({
          label: docs.join(' + ') + ' -> ' + needle + failHint,
          check: () => prodHit,
          description: 'The doc anchor must occur at least once in the PRODUCTION source (index.html plus every file statically reachable from it) — occurrences inside js/dev/harness.js (not production source) or inside an HTML comment deliberately don\'t count (FIND-SPRINT-009-24), so a needle surviving only as a fixture string or a stale comment no longer keeps a deleted call site green. A FAIL means the identifier was renamed or deleted from production code — fix the doc (or restore the identifier) in the same commit. To document harness internals, name js/dev/harness.js and the helper functions in prose instead of as a grep anchor — the harness is never production source, so a harness anchor always fails.',
        });
      }

      // Production call-site floors (FIND-SPRINT-009-24). Writing these
      // needle literals here is safe: this file is not in the static-import
      // closure that builds prodSrc (see above), so a literal here can never
      // satisfy the check it grades.
      const PROD_NEEDLE_FLOORS = { "createModuleToggle('": 7 };
      for (const [needle, floor] of Object.entries(PROD_NEEDLE_FLOORS)) {
        const actualCount = countIn(prodSrc, needle);
        fixtures.push({
          label: needle + ': at least ' + floor + ' production call sites (found ' + actualCount + ')',
          check: () => seen.has(needle) && actualCount >= floor,
          description: 'Seven production callers are expected for this needle: CTA, Promo, Callout, Steps, Test data, Dark mode, and Recipient. A FAIL below the floor means a caller was deleted — lower the value in PROD_NEEDLE_FLOORS in the same commit if the removal was deliberate. A FAIL because the needle is no longer a doc anchor at all means it was pruned from the docs — remove this table entry in that case instead.',
        });
      }

      const tplKeys = [...new Set(Object.values(templates).flatMap(t => Object.keys(t)))];
      // Scope the check to README's Templates section, and require each key as
      // inline code — a key that happens to appear as an ordinary English word
      // elsewhere in the file must not count as documented.
      const readmeSections = sources['README.md'].split(/^## /m);
      const templatesSection = readmeSections.find(s => s.startsWith('Templates')) || '';
      const undocumented = tplKeys.filter(k => !templatesSection.includes('`' + k + '`'));
      fixtures.push({
        label: 'README documents every key used by the templates map'
          + (undocumented.length ? ' — undocumented: ' + undocumented.join(', ') : ''),
        check: () => undocumented.length === 0,
        description: 'The schema list under README\'s Templates section must name every key present on any brand entry as inline code. Adding a key to a brand without documenting it turns this row red. Keys are read from the live `templates` object, so this cannot go stale.',
      });

      renderPredicateFixtures(anchorSection, fixtures);
    } catch (err) {
      renderPredicateFixtures(anchorSection, [{
        label: 'Build the anchor-drift fixtures',
        check() { return false; },
        description: 'Row-building threw before any fixtures rendered (' + String((err && err.message) || err) + '). This is a bug in the guard itself, not a doc drift.',
      }], 'FAIL — guard crashed while building rows');
    }
  })();

  // --- Section 17: harness renderer self-check — throw containment (TASK-035) ---
  // renderHarnessRows' throw-containment guarantee (a fixture whose run()
  // throws renders one FAIL row instead of aborting the harness) has no
  // other regression coverage: every production fixture in Sections 1-15
  // passes validly, so the try/catch inside renderHarnessRows is never
  // exercised by a real run. Without a permanent check here, a future edit
  // could silently drop that try/catch and nothing would ever go red.
  //
  // Both predicate checks below build their own detached scratch <div> and
  // call renderHarnessRows/harnessSection against it directly — never
  // against `body` — so they cannot disturb the visible render or the
  // first-header-margin logic in harnessSection (which reads
  // body.children.length at call time).
  harnessSection(body, 'Harness renderer self-check — throw containment');

  renderPredicateFixtures(body, [
    {
      label: 'renderHarnessRows: a throwing run() renders one FAIL row carrying the exception text',
      check() {
        const scratch = document.createElement('div');
        renderHarnessRows(scratch, [{ label: 'probe' }], () => { throw new Error('probe boom'); });
        const rows = scratch.querySelectorAll('.harness-row');
        if (rows.length !== 1) return false;
        return rows[0].classList.contains('fail')
          && rows[0].textContent.includes('probe boom')
          && rows[0].textContent.includes('Threw');
      },
      description: 'A fixture whose run() throws must not propagate the exception out of renderHarnessRows — it renders as pass:false with a Threw field and the exception message, per the try/catch documented on renderHarnessRows.',
    },
    {
      label: 'renderHarnessRows: a throw in one fixture does not block its siblings from rendering',
      check() {
        const scratch = document.createElement('div');
        renderHarnessRows(scratch, [
          { label: 'before' },
          { label: 'throws' },
          { label: 'after' },
        ], (fixture) => {
          if (fixture.label === 'throws') throw new Error('boom');
          return { actual: 'ok', pass: true };
        });
        return scratch.querySelectorAll('.harness-row').length === 3;
      },
      description: 'Three fixtures in one array, the middle one throwing, must still yield three rendered rows — this is the failure mode the try/catch fixes: before this task, a throw here would blank every section after it.',
    },
  ], 'FAIL — renderHarnessRows throw containment regressed');

  // --- Section 18: referral layout — buildReferralMjml (NDC WK referral) ---
  // buildReferralMjml is pure (form state arrives via the content object), so
  // these fixtures compile it against fixed content, never live form state.
  harnessSection(body, 'Referral layout — buildReferralMjml');
  const referralTpl = templates.ndcWkReferral;
  const referralContent = {
    preheader: '', promoJsonLd: '',
    bodyAboveHtml: '<p>Dear {{Client.FirstName}},</p>', bodyBelowHtml: '',
    calloutHeadline: 'Headline <probe>', calloutBody: 'Body copy.', calloutNote: '',
    steps: ['One', 'Two', 'Three', 'Four'],
  };
  const compileReferral = (tpl, content) => mjml2html(buildReferralMjml(tpl, content), { validationLevel: 'soft' });
  renderPredicateFixtures(body, [
    {
      label: 'ndcWkReferral uses no {{CaseType.*}} merge field',
      check() {
        return !buildReferralMjml(referralTpl, referralContent).includes('CaseType');
      },
      description: 'The referral goes to a client who has already signed, so its footer must not carry the lead-stage "you contacted us about a potential {{Case.CaseType}} claim" disclosure the NDC promotional template uses. Checks the whole compiled MJML, not just disclosureHtml.',
    },
    {
      label: 'Every referral entry has no unsubscribeHtml and compiles with no unsubscribe link; a forced unsubscribeHtml still renders',
      check() {
        const refs = Object.values(templates).filter(t => t.layout === 'referral');
        const forced = buildReferralMjml({ ...referralTpl, unsubscribeHtml: '<a href="{{{unsubscribe}}}">UnsubProbe</a>' }, referralContent);
        return refs.length === 3 && refs.every(t => !('unsubscribeHtml' in t) && !/unsubscribe/i.test(buildReferralMjml(t, referralContent)))
          && forced.includes('UnsubProbe') && compileReferral(referralTpl, referralContent).errors.length === 0;
      },
      description: 'Referrals go to signed clients, so like Transactional entries they omit unsubscribeHtml and the layout drops the unsubscribe block; the block is still emitted when an entry supplies one.',
    },
    {
      label: 'ndcWkReferral compiles with zero MJML warnings and emits no CTA button',
      check() {
        const mjml = buildReferralMjml(referralTpl, referralContent);
        return compileReferral(referralTpl, referralContent).errors.length === 0 && !mjml.includes('<mj-button');
      },
      description: 'The referral layout has no CTA by design (the CTA module is hidden while it is selected); a stray mj-button or a new MJML soft-validation warning turns this red.',
    },
    {
      label: 'Callout headline and step text are HTML-escaped; all four steps render',
      check() {
        const html = compileReferral(referralTpl, referralContent).html;
        return html.includes('Headline &lt;probe&gt;') && ['One', 'Two', 'Three', 'Four'].every(t => html.includes(t));
      },
      description: 'The callout and step fields are plain text inputs, so their values must go through escapeHtml before landing in the MJML.',
    },
    {
      label: 'REPLACE_ image slots render placeholders; a real URL renders an <img>',
      check() {
        // Self-contained: forces the slot both ways so it keeps testing the
        // switch no matter which real assets the live config holds.
        const withLogo = (url) => ({ ...referralTpl, referral: { ...referralTpl.referral, logoUrl: url } });
        const placeholderHtml = buildReferralMjml(withLogo('REPLACE_PROBE'), referralContent);
        const realHtml = buildReferralMjml(withLogo('https://example.com/logo.png'), referralContent);
        const logoImg = '<img src="https://example.com/logo.png"';
        return placeholderHtml.includes('DBC logo') && !placeholderHtml.includes(logoImg)
          && realHtml.includes(logoImg) && !realHtml.includes('DBC logo');
      },
      description: 'isPlaceholderAsset decides placeholder vs real image per slot; render() also counts the remaining placeholders into the #warn banner.',
    },
  ]);

  // Optional callout / steps sections (TASK-044).
  const optProbe = {
    preheader: '', promoJsonLd: '',
    bodyAboveHtml: '<p>AboveProbe</p>', bodyBelowHtml: '<p>BelowProbe</p>',
    calloutHeadline: 'CalloutProbe', calloutBody: 'CalloutBodyProbe', calloutNote: '',
    steps: ['StepProbe1', 'StepProbe2', 'StepProbe3', 'StepProbe4'],
  };
  const { calloutEyebrow: _ce, stepsHeading: _sh, stepIcons: _si, defaults: _df, ...bodyOnlyReferral } = referralTpl.referral;
  const bodyOnlyTpl = { ...referralTpl, referral: bodyOnlyReferral };
  const refHasCallout = (m) => m.includes('css-class="ref-callout"') || m.includes('CalloutProbe');
  const refHasSteps = (m) => m.includes(referralTpl.referral.stepsHeading) || m.includes('StepProbe1');
  const refBodyOnlyOk = (tpl, content) => {
    const m = buildReferralMjml(tpl, content);
    return !refHasCallout(m) && !refHasSteps(m) && !m.includes('BelowProbe') && m.includes('AboveProbe')
      && m.includes(escapeHtml(tpl.referral.signature))
      && compileReferral(tpl, content).errors.length === 0 && !m.includes('<mj-button');
  };
  renderPredicateFixtures(body, [
    {
      label: 'Flags omitted render exactly like showCallout/showSteps true (NDC parity)',
      check() {
        return buildReferralMjml(referralTpl, optProbe)
          === buildReferralMjml(referralTpl, { ...optProbe, showCallout: true, showSteps: true });
      },
      description: 'An undefined flag counts as on, so today\'s caller and the NDC output are unchanged.',
    },
    {
      label: 'Both on: callout, steps and both body fields render',
      check() {
        const m = buildReferralMjml(referralTpl, { ...optProbe, showCallout: true, showSteps: true });
        return refHasCallout(m) && refHasSteps(m) && m.includes('AboveProbe') && m.includes('BelowProbe');
      },
      description: 'With both flags on and the config present, every section renders.',
    },
    {
      label: 'showCallout false: callout omitted, steps and second body field kept',
      check() {
        const m = buildReferralMjml(referralTpl, { ...optProbe, showCallout: false });
        return !refHasCallout(m) && refHasSteps(m) && m.includes('BelowProbe') && m.includes('AboveProbe');
      },
      description: 'Turning the callout off drops only the callout section.',
    },
    {
      label: 'showSteps false: steps and step icons omitted, callout kept',
      check() {
        const m = buildReferralMjml(referralTpl, { ...optProbe, showSteps: false });
        return refHasCallout(m) && !refHasSteps(m) && m.includes('BelowProbe')
          && !referralTpl.referral.stepIcons.some(icon => m.includes(icon.url));
      },
      description: 'Turning the steps off drops the heading, rows and step icon images.',
    },
    {
      label: 'Both off: single body field — no callout, no steps, second body ignored, sign-off kept, zero MJML warnings',
      check() {
        return refBodyOnlyOk(referralTpl, { ...optProbe, showCallout: false, showSteps: false });
      },
      description: 'When neither optional section renders, bodyBelowHtml is ignored and the first body block sits above the sign-off.',
    },
    {
      label: 'Config without callout/steps keys renders body-only even with both flags on',
      check() {
        return refBodyOnlyOk(bodyOnlyTpl, { ...optProbe, showCallout: true, showSteps: true });
      },
      description: 'Availability is decided by config presence; flags cannot force a section the config does not define.',
    },
    {
      label: 'referralAssetUrls: 6 slots for NDC, 2 with steps off, 2 for a config without steps',
      check() {
        return referralAssetUrls(referralTpl.referral).length === 6
          && referralAssetUrls(referralTpl.referral, false).length === 2
          && referralAssetUrls(bodyOnlyReferral).length === 2;
      },
      description: 'Step icons count as image slots only when the steps section renders.',
    },
    {
      label: 'Header placeholder labels come from config, with Logo / Partner logo fallbacks',
      check() {
        const withLabels = (extra) => ({ ...referralTpl, referral: { ...referralTpl.referral, logoUrl: 'REPLACE_PROBE', partnerLogoUrl: 'REPLACE_PROBE', ...extra } });
        const labelled = buildReferralMjml(withLabels({ logoPlaceholder: 'LogoLabelProbe', partnerLogoPlaceholder: 'PartnerLabelProbe' }), optProbe);
        const bare = withLabels({});
        delete bare.referral.logoPlaceholder;
        delete bare.referral.partnerLogoPlaceholder;
        const fallback = buildReferralMjml(bare, optProbe);
        return labelled.includes('LogoLabelProbe') && labelled.includes('PartnerLabelProbe')
          && fallback.includes('>Logo</td>') && fallback.includes('>Partner logo</td>');
      },
      description: 'The dashed header stand-ins are labelled by logoPlaceholder / partnerLogoPlaceholder, falling back to generic labels.',
    },
  ]);

  // --- Section 19: referral form layout — templateFormLayout ---
  // Pure rows plus two read-only DOM rows; live toggles are never flipped.
  harnessSection(body, 'Referral form layout — templateFormLayout');
  const layoutMatches = (actual, expected) => Object.entries(expected).every(([k, v]) => actual[k] === v);
  const ndcLayout = (aboveTag, belowHidden) => ({
    ctaSegHidden: true, calloutSegHidden: false, stepsSegHidden: false,
    bodyBelowSegHidden: belowHidden, bodyAboveTag: aboveTag, bodyBelowTag: 'above sign-off',
  });
  renderPredicateFixtures(body, [
    {
      label: 'standard template: CTA shown, referral segments hidden, CTA body tags',
      check() {
        return layoutMatches(templateFormLayout(templates.postmanLaw, true, true), {
          ctaSegHidden: false, calloutSegHidden: true, stepsSegHidden: true,
          bodyBelowSegHidden: false, bodyAboveTag: 'above CTA', bodyBelowTag: 'below CTA',
        });
      },
      description: 'Non-referral templates ignore the referral toggle states entirely.',
    },
    {
      label: 'NDC callout on, steps on: both segments, "above callout", second body shown',
      check() { return layoutMatches(templateFormLayout(templates.ndcWkReferral, true, true), ndcLayout('above callout', false)); },
      description: 'Default state: body above the callout, body below the steps.',
    },
    {
      label: 'NDC callout off, steps on: "above steps", second body shown',
      check() { return layoutMatches(templateFormLayout(templates.ndcWkReferral, false, true), ndcLayout('above steps', false)); },
      description: 'A toggled-off segment stays visible (collapsed) so its toggle stays reachable.',
    },
    {
      label: 'NDC callout on, steps off: "above callout", second body shown',
      check() { return layoutMatches(templateFormLayout(templates.ndcWkReferral, true, false), ndcLayout('above callout', false)); },
      description: 'The second body still renders between the callout and the sign-off.',
    },
    {
      label: 'NDC callout off, steps off: second body hidden, first is "above sign-off"',
      check() { return layoutMatches(templateFormLayout(templates.ndcWkReferral, false, false), ndcLayout('above sign-off', true)); },
      description: 'With nothing between the two body editors only one Body field is shown.',
    },
    {
      label: 'body-only referral config: both segments hidden, one Body field "above sign-off"',
      check() {
        return layoutMatches(templateFormLayout(bodyOnlyTpl, true, true), {
          ctaSegHidden: true, calloutSegHidden: true, stepsSegHidden: true,
          bodyBelowSegHidden: true, bodyAboveTag: 'above sign-off', bodyBelowTag: 'above sign-off',
        });
      },
      description: 'A config without callout or steps hides both segments regardless of toggle state.',
    },
    {
      label: 'DOM: #calloutSeg / #stepsSeg carry toggles and .seg-body wrappers; the old single segment is gone',
      check() {
        return document.getElementById('referral' + 'Seg') === null
          && document.querySelector('#calloutSeg .seg-head .module-toggle') !== null
          && document.querySelector('#stepsSeg .seg-head .module-toggle') !== null
          && document.getElementById('calloutSegBody').classList.contains('seg-body')
          && document.getElementById('stepsSegBody').classList.contains('seg-body');
      },
      description: 'The old single Callout and steps segment was split in two, each with its own display toggle.',
    },
    {
      label: 'readReferralContent() reports showCallout / showSteps from the toggle state',
      check() {
        const c = readReferralContent();
        return c.showCallout === state.calloutEnabled && c.showSteps === state.stepsEnabled;
      },
      description: 'Toggle state reaches the pure builder only through readReferralContent.',
    },
  ]);

  // --- Section 20: Keller Postman (KP) x Sweet James body-only referral ---
  harnessSection(body, 'Referral template — Keller Postman (KP) x Sweet James');
  const kpTpl = templates.kpSweetJamesReferral;
  const kpContent = {
    preheader: '', promoJsonLd: '',
    bodyAboveHtml: '<p>Dear {{Client.FirstName}},</p><p>KpAboveProbe</p>', bodyBelowHtml: '<p>KpBelowProbe</p>',
    calloutHeadline: 'KpCalloutProbe', calloutBody: 'KpCalloutBodyProbe', calloutNote: '',
    steps: ['KpStepProbe1', 'KpStepProbe2', 'KpStepProbe3', 'KpStepProbe4'],
    showCallout: true, showSteps: true,
  };
  renderPredicateFixtures(body, [
    {
      label: 'kpSweetJamesReferral is in the template picker as Keller Postman (KP) - ENG - Referral',
      check() {
        return [...templateSelect.options].some(o => o.value === 'kpSweetJamesReferral' && o.textContent === 'Keller Postman (KP) - ENG - Referral');
      },
      description: 'The picker is built from the templates map, so the entry must exist with exactly this display name.',
    },
    {
      label: 'KP x Sweet James compiles with zero MJML warnings and emits no CTA button',
      check() {
        const mjml = buildReferralMjml(kpTpl, kpContent);
        return mjml2html(mjml, { validationLevel: 'soft' }).errors.length === 0 && !mjml.includes('<mj-button');
      },
      description: 'The referral layout has no CTA by design; a stray mj-button or a new MJML soft-validation warning turns this red.',
    },
    {
      label: 'KP x Sweet James uses no {{CaseType.*}} merge field',
      check() { return !buildReferralMjml(kpTpl, kpContent).includes('CaseType'); },
      description: 'A retained-client referral must not carry the lead-stage CaseType disclosure. Checks the whole compiled MJML.',
    },
    {
      label: 'KP x Sweet James: no callout or steps markup, second body field ignored, even with both flags on',
      check() {
        const m = buildReferralMjml(kpTpl, kpContent);
        return !m.includes('css-class="ref-callout"') && !m.includes('KpCalloutProbe') && !m.includes('KpStepProbe1')
          && !m.includes('What happens next') && !m.includes('Important')
          && !m.includes('KpBelowProbe') && m.includes('KpAboveProbe');
      },
      description: 'Body-only output comes from the omitted callout/steps config, not from toggle state.',
    },
    {
      label: 'KP x Sweet James footer: Keller Postman LLC, Chicago address, Our partner firm: Sweet James Accident Attorneys; signed John Taylor, Chief Operating Officer, Client Services, Keller Postman LLC, (833) 633-0118',
      check() {
        const m = buildReferralMjml(kpTpl, kpContent);
        const ndcM = buildReferralMjml(templates.ndcWkReferral, kpContent);
        return m.includes('Keller Postman LLC') && m.includes('150 North Riverside Plaza, Suite 4100, Chicago, IL 60606')
          && m.includes('Our partner firm: Sweet James Accident Attorneys')
          && m.includes('John Taylor') && m.includes('Chief Operating Officer, Client Services')
          && /<a [^>]*href="tel:[^"]*"[^>]*>\(833\) 633-0118<\/a>/.test(m)
          && m.includes('{{Client.Email}}') && !/unsubscribe/i.test(m)
          && !ndcM.includes('tel:');
      },
      description: 'Footer and signature block as supplied, with no unsubscribe link (referrals go to signed clients). The phone number auto-links; NDC has no signatureLines so it gains no tel: link.',
    },
    {
      label: 'KP x Sweet James uses the KP palette (ink #0A1D40, accent #20CE9C, muted #49545F)',
      check() {
        const c = kpTpl.referral.colors;
        const m = buildReferralMjml(kpTpl, kpContent);
        return c.ink === '#0A1D40' && c.accent === '#20CE9C' && c.muted === '#49545F'
          && m.includes('border-left="14px solid #0A1D40"') && m.includes('border-left="3px solid #20CE9C"');
      },
      description: 'Palette from the kellerpostman.com theme stylesheet.',
    },
    {
      label: 'KP x Sweet James: header has exactly 2 image slots; forced REPLACE_ slots render the KP / Sweet James labels',
      check() {
        const forced = { ...kpTpl, referral: { ...kpTpl.referral, logoUrl: 'REPLACE_PROBE', partnerLogoUrl: 'REPLACE_PROBE' } };
        const m = buildReferralMjml(forced, kpContent);
        return referralAssetUrls(kpTpl.referral).length === 2
          && m.includes('>KP logo</td>') && m.includes('>Sweet James logo</td>') && !m.includes('<img');
      },
      description: 'Self-contained: forces the slots so it survives the logo swap.',
    },
    {
      label: 'KP x Sweet James header images carry aspect-correct height attributes (260x47, 198x61); NDC keeps 260x83 / 198x49',
      check() {
        const m = buildReferralMjml(kpTpl, kpContent);
        const ndcM = buildReferralMjml(templates.ndcWkReferral, kpContent);
        return m.includes('width="260" height="47"') && m.includes('width="198" height="61"')
          && ndcM.includes('width="260" height="83"') && ndcM.includes('width="198" height="49"');
      },
      description: 'Per-config logoHeight / partnerLogoHeight; defaults 83 / 49 keep NDC unchanged.',
    },
    {
      label: 'templateFormLayout(KP): callout, steps and second body segments hidden at any toggle state',
      check() {
        return [[true, true], [false, false]].every(([a, b]) => {
          const l = templateFormLayout(kpTpl, a, b);
          return l.ctaSegHidden && l.calloutSegHidden && l.stepsSegHidden && l.bodyBelowSegHidden && l.bodyAboveTag === 'above sign-off';
        });
      },
      description: 'A body-only config shows one Body field regardless of the global toggles.',
    },
    {
      label: 'buildReferralMjml: signatureLines present moves the 32px gap from the name to the last signature line; absent keeps it on the name',
      check() {
        const sigPad = (m) => (m.match(/<mj-text padding="([^"]*)"[^>]*font-size="22px"/) || [])[1];
        const m = buildReferralMjml(kpTpl, kpContent);
        const ndcM = buildReferralMjml(templates.ndcWkReferral, kpContent);
        const lastLine = kpTpl.referral.signatureLines[kpTpl.referral.signatureLines.length - 1];
        const block = m.slice(m.indexOf('font-size="22px"'), m.indexOf('<mj-divider padding="0 0 20px 0"'));
        const lastIdx = block.lastIndexOf(lastLine);
        const beforeLast = block.slice(0, lastIdx);
        const lastOpen = beforeLast.slice(beforeLast.lastIndexOf('<mj-text'));
        return sigPad(m) === '0 0 6px 0' && sigPad(ndcM) === '0 0 32px 0'
          && lastIdx > 0 && lastOpen.includes('padding="0 0 32px 0"')
          && (block.match(/padding="0 0 32px 0"/g) || []).length === 1;
      },
      description: 'Pure builder check, no live state. With signatureLines the name sits tight above them and only the final line carries the bottom gap.',
    },
  ]);

  // --- Section 20a: Lerner & Rowe (LR) x National Advocates referral (steps, no callout) ---
  harnessSection(body, 'Referral template — Lerner & Rowe (LR) x National Advocates');
  const lrRefTpl = templates.lrNationalAdvocatesReferral;
  const lrRefContent = {
    preheader: '', promoJsonLd: '',
    bodyAboveHtml: '<p>Dear {{Client.FirstName}},</p><p>LrAboveProbe</p>', bodyBelowHtml: '<p>LrBelowProbe</p>',
    calloutHeadline: 'LrCalloutProbe', calloutBody: 'LrCalloutBodyProbe', calloutNote: '',
    steps: ['LrStepProbe1', 'LrStepProbe2', 'LrStepProbe3', 'LrStepProbe4'],
    showCallout: true, showSteps: true,
  };
  renderPredicateFixtures(body, [
    {
      label: 'lrNationalAdvocatesReferral is in the template picker as LR NA - ENG - Referral',
      check() {
        return [...templateSelect.options].some(o => o.value === 'lrNationalAdvocatesReferral' && o.textContent === 'LR NA - ENG - Referral');
      },
      description: 'The picker is built from the templates map, so the entry must exist with exactly this display name.',
    },
    {
      label: 'LR x National Advocates compiles with zero MJML warnings, no CTA button and no {{CaseType.*}}',
      check() {
        const mjml = buildReferralMjml(lrRefTpl, lrRefContent);
        return mjml2html(mjml, { validationLevel: 'soft' }).errors.length === 0
          && !mjml.includes('<mj-button') && !mjml.includes('CaseType');
      },
      description: 'Retained-client referral: no CTA by design and no lead-stage CaseType disclosure.',
    },
    {
      label: 'LR x National Advocates: steps render, callout never does (even with the callout flag on)',
      check() {
        const m = buildReferralMjml(lrRefTpl, lrRefContent);
        return !m.includes('css-class="ref-callout"') && !m.includes('LrCalloutProbe')
          && m.includes('What happens next') && m.includes('LrStepProbe4')
          && m.includes('LrAboveProbe') && m.includes('LrBelowProbe');
      },
      description: 'The omitted calloutEyebrow makes the callout unavailable; the steps config keeps the second body field.',
    },
    {
      label: 'templateFormLayout(LR x National Advocates): callout segment hidden at any toggle state; steps follow their toggle',
      check() {
        const on = templateFormLayout(lrRefTpl, true, true);
        const off = templateFormLayout(lrRefTpl, true, false);
        return on.calloutSegHidden && !on.stepsSegHidden && !on.bodyBelowSegHidden && on.bodyAboveTag === 'above steps'
          && off.calloutSegHidden && !off.stepsSegHidden && off.bodyBelowSegHidden && off.bodyAboveTag === 'above sign-off';
      },
      description: 'Only the steps section is available, so the global callout toggle has no effect; with steps off the second body field hides and Body sits above the sign-off.',
    },
    {
      label: 'LR x National Advocates: LR palette, 260x94 LR logo, 198x15 National Advocates logo, Lerner and Rowe footer with National Advocates partner line, no unsubscribe link',
      check() {
        const m = buildReferralMjml(lrRefTpl, lrRefContent);
        return m.includes('border-left="14px solid #000000"') && m.includes('border-left="3px solid #FFF200"')
          && m.includes('width="260" height="94"') && m.includes('3b8389cd-f01c-46e7-94b5-8f65426368ec/1200x90.png')
          && m.includes('width="198" height="15"')
          && m.includes('11811 N. Tatum Blvd., Suite 1030, Phoenix, AZ 85028')
          && m.includes('Our partner firm: National Advocates')
          && /<a [^>]*href="tel:[^"]*"[^>]*>844-977-1900<\/a>/.test(m)
          && m.includes('{{Client.Email}}') && !/unsubscribe/i.test(m);
      },
      description: 'Black ink, yellow accent; signature phone auto-links; no unsubscribe link.',
    },
  ]);

  // --- Section 20b: letterhead layout — buildLetterheadSMMjml (Sweeney Merrigan) ---
  // buildLetterheadSMMjml is pure (form state arrives via the content object),
  // so these fixtures compile it against fixed content, never live form state.
  harnessSection(body, 'Letterhead layout — buildLetterheadSMMjml (Sweeney Merrigan)');
  const lhTpl = templates.sweeneyMerrigan;
  const lhCtaOn = { on: true, text: 'Call <Now>', href: 'tel:6173919001', isPhone: true, microcopyHtml: '' };
  const lhContent = {
    preheader: '', promoJsonLd: '', headline: 'Headline <probe>', signoff: 'Sincerely,',
    bodyAboveHtml: '<p>Dear {{Client.FirstName}},</p><p>LhAboveProbe</p>', bodyBelowHtml: '<p>LhBelowProbe</p>',
    cta: lhCtaOn,
  };
  const lhMjml = (tpl = lhTpl, content = lhContent) => buildLetterheadSMMjml(tpl, content);
  const compileLh = (tpl = lhTpl, content = lhContent) => mjml2html(lhMjml(tpl, content), { validationLevel: 'soft' });
  const lhPhoneLink = /<a [^>]*href="tel:6173919001"[^>]*>\(617\) 391-9001<\/a>/g;
  renderPredicateFixtures(body, [
    {
      label: 'sweeneyMerrigan is in the template picker as Sweeney Merrigan (SM) - ENG - Promotional, layout letterheadSM',
      check() {
        return isLetterheadLayout(lhTpl) && isLetterheadSMLayout(lhTpl) && !isReferralLayout(lhTpl)
          && [...templateSelect.options].some(o => o.value === 'sweeneyMerrigan' && o.textContent === 'Sweeney Merrigan (SM) - ENG - Promotional');
      },
      description: 'The picker is built from the templates map, so the entry must exist with exactly this display name and the letterhead layout flag.',
    },
    {
      label: 'Compiles with zero MJML warnings; no banner image, no referral stripe, no reference / date line',
      check() {
        const m = lhMjml();
        return compileLh().errors.length === 0 && !m.includes('<mj-image') && !m.includes('ref-pad')
          && !m.includes('Ref.') && !m.includes('border-left="14px');
      },
      description: 'The letterhead header replaces the banner image; the promo has no case reference or send date line (dropped from the reference design on purpose).',
    },
    {
      label: 'Header: logo <img> over https at 200x71 linked to the firm site; "Call Now" label and a tel: link to (617) 391-9001',
      check() {
        const m = lhMjml();
        const header = m.slice(0, m.indexOf('<mj-divider'));
        return header.includes('<img src="https://cdn.mcauto-images-production.sendgrid.net/') && header.includes('width="200" height="71"')
          && header.includes('href="https://www.sweeneymerrigan.com"') && header.includes('>Call Now</div>')
          && (header.match(lhPhoneLink) || []).length === 1;
      },
      description: 'The supplied logo URL was http://; it is stored as https:// so it is not blocked as mixed content. The phone is the firm\'s Boston number (617 area code; the brief\'s 613 was a typo).',
    },
    {
      label: 'Double rule under the header: 2px ink then 1px accent; the card carries a 5px ink top border',
      check() {
        const m = lhMjml();
        const c = lhTpl.letterhead.colors;
        return c.ink === '#1A1818' && c.accent === '#EB150D'
          && m.includes(`border-top="5px solid ${c.ink}"`)
          && m.indexOf(`border-width="2px" border-color="${c.ink}"`) < m.indexOf(`border-width="1px" border-color="${c.accent}"`);
      },
      description: 'Palette sampled from the logo file (black wordmark, red bar). The rule order mirrors the reference design: heavy ink line, thin accent line.',
    },
    {
      label: 'Headline renders escaped in the serif at 30px; an empty headline emits no headline block',
      check() {
        const withH = lhMjml();
        const noH = lhMjml(lhTpl, { ...lhContent, headline: '' });
        return withH.includes('font-size="30px"') && withH.includes('Headline &lt;probe&gt;')
          && !noH.includes('font-size="30px"') && noH.includes('LhAboveProbe') && compileLh(lhTpl, { ...lhContent, headline: '' }).errors.length === 0;
      },
      description: 'The Headline field is optional: a blank field drops the block entirely instead of leaving an empty mj-text.',
    },
    {
      label: 'CTA on: one mj-button with the brand fill and escaped text; CTA off: no mj-button, both body fields still render',
      check() {
        const on = lhMjml();
        const off = lhMjml(lhTpl, { ...lhContent, cta: { ...lhCtaOn, on: false } });
        // `<mj-button href=` — the mj-attributes default in <mj-head> is also an <mj-button> tag.
        return (on.match(/<mj-button href=/g) || []).length === 1 && on.includes('background-color="#1A1818"') && on.includes('Call &lt;Now&gt;')
          && on.indexOf('LhAboveProbe') < on.indexOf('<mj-button href=') && on.indexOf('<mj-button href=') < on.indexOf('LhBelowProbe')
          && !off.includes('<mj-button href=') && off.includes('LhAboveProbe') && off.includes('LhBelowProbe');
      },
      description: 'The letterhead keeps the standard CTA module between the two body fields, through the shared buildCtaBlock.',
    },
    {
      label: 'Sign-off: Sincerely, / Marvin / Client Care Manager / Sweeney Merrigan Personal Injury Lawyers / auto-linked phone — the header logo is the only <img> above the footer rule; the footer adds exactly the three badges',
      check() {
        const m = lhMjml();
        const sig = m.slice(m.indexOf('Sincerely,'));
        return m.includes('Sincerely,') && sig.includes('>Marvin</mj-text>') && sig.includes('Client Care Manager') && sig.includes('Sweeney Merrigan Personal Injury Lawyers')
          && (sig.match(lhPhoneLink) || []).length === 1 && (m.match(/<img /g) || []).length === 4
          && (m.slice(0, m.indexOf('border-color="#E6E2DC"')).match(/<img /g) || []).length === 1
          && m.indexOf('<img ') < m.indexOf('Sincerely,');
      },
      description: 'The reference design carried a small logo beside the sign-off; this template deliberately omits it. The only other images are the three footer badges, below the rule.',
    },
    {
      label: 'Sign-off line comes from the form: custom text renders escaped above the signature; empty omits the line and the signature takes over the top gap',
      check() {
        const custom = lhMjml(lhTpl, { ...lhContent, signoff: 'Warm <regards>,' });
        const none = lhMjml(lhTpl, { ...lhContent, signoff: '' });
        return custom.includes('Warm &lt;regards&gt;,') && !custom.includes('Sincerely,')
          && custom.indexOf('Warm &lt;regards&gt;,') < custom.indexOf('>Marvin</mj-text>')
          && custom.includes('padding="0 0 4px 0" font-size="20px"')
          && !none.includes('Sincerely,') && none.includes('>Marvin</mj-text>')
          && none.includes('padding="8px 0 4px 0" font-size="20px"')
          && compileLh(lhTpl, { ...lhContent, signoff: '' }).errors.length === 0;
      },
      description: 'letterhead.signoff is only the default seeded into the Sign-off field when the template is picked; the builder renders whatever the field holds and never reads the config key.',
    },
    {
      label: 'seedLetterheadDefaults fills an empty Sign-off field with the template default and leaves a typed value alone',
      check() {
        const before = els.signoff.value;
        try {
          els.signoff.value = '';
          seedLetterheadDefaults(lhTpl.letterhead);
          const seeded = els.signoff.value;
          els.signoff.value = 'Kind regards,';
          seedLetterheadDefaults(templates.lernerRoweV2.letterhead);
          const kept = els.signoff.value;
          return seeded === 'Sincerely,' && kept === 'Kind regards,';
        } finally {
          els.signoff.value = before;
        }
      },
      description: 'Same only-when-empty policy as the referral defaults. The live field is restored afterwards; no input event fires, so nothing re-renders.',
    },
    {
      label: 'Footer inside the card: 28px accent dash, then the 11px muted legal block — lead-stage {{CaseType.FriendlyName}} disclosure, sent to {{Client.Email}} / sent by Sweeney Merrigan Personal Injury Lawyers, 268 Summer Street, LL, Boston, MA 02210 — with an ink {{{unsubscribe}}} link last',
      check() {
        const m = lhMjml();
        const c = lhTpl.letterhead.colors;
        const card = m.slice(0, m.indexOf('</mj-wrapper>'));
        const dash = card.indexOf(`<mj-divider padding="28px 0 12px 0" width="28px" align="left" border-width="2px" border-color="${c.accent}" />`);
        const legal = card.indexOf(`<mj-text padding="0 0 28px 0" font-family="${DEFAULT_FONT}" font-size="11px" line-height="1.6" color="${c.muted}">`);
        const lastSig = card.lastIndexOf('(617) 391-9001');
        if (!(lastSig > 0 && lastSig < dash && dash < legal)) return false;
        const legalTxt = card.slice(legal);
        return legalTxt.includes('{{CaseType.FriendlyName}}')
          && legalTxt.includes('This message was sent to: {{Client.Email}}<br>This message was sent by: Sweeney Merrigan Personal Injury Lawyers, 268 Summer Street, LL, Boston, MA 02210')
          && legalTxt.indexOf('{{Client.Email}}') < legalTxt.indexOf('{{{unsubscribe}}}')
          && legalTxt.includes(`<a href="{{{unsubscribe}}}" style="color:${c.ink};text-decoration:underline;">Unsubscribe</a>`)
          && (m.match(/\{\{\{unsubscribe\}\}\}/g) || []).length === 1;
      },
      description: 'The 2c footer sits inside the white card; SM no longer renders the canvas unsubscribe / disclosure blocks. The copy is letterhead.footer.legalHtml.',
    },
    {
      label: 'Card: 5px ink top and bottom borders, last card section has no bottom padding, nothing renders on the canvas after the card',
      check() {
        const m = lhMjml();
        const c = lhTpl.letterhead.colors;
        const r = compileLh();
        return m.includes(`border-top="5px solid ${c.ink}" border-bottom="5px solid ${c.ink}"`)
          && (m.match(/<mj-section padding="28px 32px 0 32px" css-class="lh-pad">/g) || []).length === 2
          && !m.includes('padding="28px 32px 36px 32px"')
          && m.slice(m.indexOf('</mj-wrapper>')).replace(/\s+/g, '') === '</mj-wrapper></mj-body></mjml>'
          && r.errors.length === 0 && r.html.includes('border-bottom:5px solid #1A1818') && !r.html.includes('#f1f1f1');
      },
      description: 'The card closes with its own 5px ink bar; the footer is the last thing inside it, so the final section carries no bottom padding.',
    },
    {
      label: 'Footer: 1px #E6E2DC rule after the signature, then the fixed serif proof line, then "See case results" (ink, no underline, 1px accent bottom border) to the case-results page, all before the dash',
      check() {
        const m = lhMjml();
        const sig = m.lastIndexOf('(617) 391-9001');
        const rule = m.indexOf('<mj-divider padding="32px 0 20px 0" border-width="1px" border-color="#E6E2DC" />');
        const proof = m.indexOf('<mj-text padding="18px 0 0 0" font-size="15px" line-height="1.5" color="#1A1818">Over $84 million recovered in a single case. 100+ years of combined experience. 250+ Google reviews.</mj-text>');
        const link = m.indexOf('<a href="https://www.sweeneymerrigan.com/about-our-law-firm/case-results/" target="_blank" rel="noopener noreferrer" style="color:#1A1818;text-decoration:none;border-bottom:1px solid #EB150D;padding-bottom:1px;">See case results</a>');
        const dash = m.indexOf('<mj-divider padding="28px 0 12px 0" width="28px" align="left" border-width="2px" border-color="#EB150D" />');
        return sig > 0 && sig < rule && rule < proof && proof < link && link < dash
          && compileLh().html.includes('border-top:solid 1px #E6E2DC');
      },
      description: 'Fixed brand copy from letterhead.footer. The proof line inherits the serif from mj-all; the link is sans, ink, with a thin red underline.',
    },
    {
      label: 'Config: sweeneyMerrigan is layout letterheadSM with no unsubscribeHtml / disclosureHtml; its legal copy, proof line and link live in letterhead.footer; a bare layout letterhead object is a letterhead but not letterheadSM',
      check() {
        const foot = lhTpl.letterhead.footer;
        const legacy = { layout: 'letterhead' };
        return lhTpl.layout === 'letterheadSM' && !('unsubscribeHtml' in lhTpl) && !('disclosureHtml' in lhTpl)
          && ['ruleColor', 'proofLine', 'linkLabel', 'linkUrl', 'legalHtml'].every(k => !!foot && typeof foot[k] === 'string' && foot[k].length > 0)
          && isLetterheadLayout(legacy) && !isLetterheadSMLayout(legacy);
      },
      description: 'The legal copy moved out of unsubscribeHtml / disclosureHtml into the footer config. No templates entry uses layout letterhead any more; buildLetterheadMjml stays for that layout value.',
    },
    {
      label: 'buildMjml() sends sweeneyMerrigan and lernerRoweTransactional (both letterheadSM) to buildLetterheadSMMjml',
      check() {
        const before = els.template.value;
        try {
          els.template.value = 'sweeneyMerrigan';
          const sm = buildMjml();
          els.template.value = 'lernerRoweTransactional';
          const lr = buildMjml();
          return sm.includes('border-bottom="5px solid #1A1818"') && sm.includes('See case results')
            && lr.includes('border-bottom="5px solid #000000"') && lr.includes('11811 N. Tatum Blvd.');
        } finally {
          els.template.value = before;
        }
      },
      description: 'No change event fires, so nothing re-renders; the live selection is restored.',
    },
    {
      label: 'Recognized by row: muted 11px uppercase letter-spaced label, then Best Lawyers, Super Lawyers and BBB A+ Accredited hotlinked from sweeneymerrigan.com at 99x30, 76x30, 98x30 with explicit width/height and styled alt text, between the rule and the proof line',
      check() {
        const m = lhMjml();
        const row = m.slice(m.indexOf('border-color="#E6E2DC"'), m.indexOf('Over $84 million'));
        const badges = [['Best-Lawyers-Firm-Logos-300x91.jpg', 'Best Lawyers', 99], ['big-Super-Lawyers-Mobile_1588086942-300x119.gif', 'Super Lawyers', 76], ['BBB-A-Accreditted-Logo-copy-scaleds-300x92.jpg', 'BBB A+ Accredited', 98]];
        let at = -1;
        const inOrder = badges.every(([file, alt, w]) => {
          const i = row.indexOf(`<img src="https://www.sweeneymerrigan.com/wp-content/uploads/2025/09/${file}" alt="${alt}" width="${w}" height="30" style="display:block;width:${w}px;height:30px;border:0;font-family:${DEFAULT_FONT};font-size:10px;line-height:1.2;color:#6b6b6b;" />`);
          const ok = i > at;
          at = i;
          return ok;
        });
        return inOrder && (row.match(/<img /g) || []).length === 3
          && row.includes('>Recognized by</td>') && row.includes('letter-spacing:0.1em;text-transform:uppercase;')
          && row.includes('role="presentation" align="right"')
          && !lhTpl.letterhead.footer.badges.some(b => isPlaceholderAsset(b.url));
      },
      description: 'The badges are plain hotlinks (no REPLACE_ placeholder handling); width/height keep Outlook from rendering them at natural size, and the alt styling keeps a blocked image a 30px-high box.',
    },
    {
      label: 'Narrow screens: under 480px the Recognized by label stacks above the badges, which align left with 12px gaps; compiles with zero MJML warnings',
      check() {
        const m = lhMjml();
        const r = compileLh();
        return m.includes('.lh-recog-label, .lh-recog-badges { display: block !important; width: auto !important; text-align: left !important; }')
          && m.includes('.lh-recog-badges table { float: none !important; }')
          && m.includes('.lh-badge.lh-badge-first { padding-left: 0 !important; }')
          && r.errors.length === 0 && r.html.includes('class="lh-recog-label"') && r.html.includes('class="lh-recog-badges"')
          && (r.html.match(/class="lh-badge/g) || []).length === 3;
      },
      description: 'Without the stack rule the roughly 461px row would overflow a 375px phone.',
    },
    {
      label: 'buildLetterheadBadgeRow: empty or missing badges emits \'\' and the builder renders no Recognized by row; the rule, proof line and legal block still render',
      check() {
        const none = { ...lhTpl, letterhead: { ...lhTpl.letterhead, footer: { ...lhTpl.letterhead.footer, badges: [] } } };
        const missing = { ...lhTpl, letterhead: { ...lhTpl.letterhead, footer: { ...lhTpl.letterhead.footer, badges: undefined } } };
        const m = lhMjml(none);
        return buildLetterheadBadgeRow(none) === '' && buildLetterheadBadgeRow(missing) === ''
          && !m.includes('Recognized by') && (m.match(/<img /g) || []).length === 1 && m.includes('border-color="#E6E2DC"')
          && m.includes('Over $84 million') && m.includes('{{{unsubscribe}}}') && compileLh(none).errors.length === 0;
      },
      description: 'Spread-forced templates, so the check survives a config change.',
    },
    {
      label: 'REPLACE_ logo renders the "SM logo" placeholder with no header <img> and no logo link (the three footer badges still render); render() would warn',
      check() {
        const forced = { ...lhTpl, letterhead: { ...lhTpl.letterhead, logoUrl: 'REPLACE_PROBE' } };
        const m = lhMjml(forced);
        return m.includes('>SM logo</td>') && !m.slice(0, m.indexOf('<mj-divider')).includes('<img ') && (m.match(/<img /g) || []).length === 3 && !m.includes('href="https://www.sweeneymerrigan.com"')
          && isPlaceholderAsset(forced.letterhead.logoUrl);
      },
      description: 'Self-contained: forces the slot so it survives a logo swap. The placeholder is never wrapped in the logo link.',
    },
    {
      label: 'templateFormLayout: letterhead shows the Headline, Sign-off and CTA segments with the CTA body tags; standard and referral templates hide Headline and Sign-off',
      check() {
        const lh = templateFormLayout(lhTpl, true, true);
        const std = templateFormLayout(templates.postmanLaw, true, true);
        const ref = templateFormLayout(templates.ndcWkReferral, true, true);
        return lh.headlineSegHidden === false && lh.signoffSegHidden === false && lh.ctaSegHidden === false && lh.calloutSegHidden && lh.stepsSegHidden
          && lh.bodyBelowSegHidden === false && lh.bodyAboveTag === 'above CTA' && lh.bodyBelowTag === 'below CTA'
          && std.headlineSegHidden === true && std.signoffSegHidden === true && ref.headlineSegHidden === true && ref.signoffSegHidden === true;
      },
      description: 'The letterhead form is the standard form plus a Headline segment and a Sign-off segment; nothing else moves.',
    },
    {
      label: 'buildCtaBlock: off emits \'\'; phone CTA targets _self with no rel; URL CTA targets _blank with rel=noopener; microcopy tightens the button padding',
      check() {
        const tpl = { ctaBackgroundColor: '#ED1C24', ctaTextColor: '#ffffff', ctaMicrocopyFontSize: '13px', ctaMicrocopyColor: '#6b6b6b' };
        const off = buildCtaBlock({ on: false, text: 'x', href: '#', isPhone: false, microcopyHtml: '' }, tpl);
        const phone = buildCtaBlock({ on: true, text: 'Call <us>', href: 'tel:5551234567', isPhone: true, microcopyHtml: '' }, tpl);
        const url = buildCtaBlock({ on: true, text: 'Go', href: '{{link}}', isPhone: false, microcopyHtml: '<p>No obligation.</p>' }, tpl);
        return off === ''
          && phone.startsWith('        <mj-button href="tel:5551234567" target="_self" background-color="#ED1C24" color="#ffffff" padding="14px 0 18px 0">')
          && phone.includes('Call &lt;us&gt;') && !phone.includes('rel=')
          && url.startsWith('        <mj-button href="{{link}}" target="_blank" rel="noopener noreferrer" background-color="#ED1C24" color="#ffffff" padding="14px 0 6px 0">')
          && url.includes('No obligation.');
      },
      description: 'The CTA block was extracted out of buildMjml so the letterhead layout can share it; this pins the exact attribute order and padding the standard layout shipped with.',
    },
    {
      label: 'readLetterheadContent() / readCtaContent() mirror the live Headline and Sign-off fields and the CTA toggle state',
      check() {
        const c = readLetterheadContent();
        return c.headline === (els.headline.value || '').trim() && c.signoff === (els.signoff.value || '').trim() && c.cta.on === ctaToggle.isOn()
          && typeof c.bodyAboveHtml === 'string' && typeof c.bodyBelowHtml === 'string';
      },
      description: 'Form state reaches the pure builder only through the content object.',
    },
    {
      label: 'DOM: #headlineSeg holds #headline, #signoffSeg holds #signoff; Headline is shown only for letterhead templates, Sign-off for letterhead or turn-down',
      check() {
        const sel = templates[els.template.value];
        const letterhead = isLetterheadLayout(sel);
        const signoffShown = letterhead || isTurndownLayout(sel);
        return document.getElementById('headlineSeg').contains(els.headline) && document.getElementById('signoffSeg').contains(els.signoff)
          && els.headlineSeg.hidden === !letterhead && els.signoffSeg.hidden === !signoffShown;
      },
      description: 'Read-only DOM row; the selected template is never changed here.',
    },
  ]);

  // --- Section 20c: Lerner & Rowe (LR) v2 — letterheadSM with the in-card footer ---
  harnessSection(body, 'Letterhead template — Lerner & Rowe (LR) v2 (letterheadSM)');
  const lrV2 = templates.lernerRoweV2;
  const lrV2Mjml = () => buildLetterheadSMMjml(lrV2, lhContent);
  const lrPhoneLink = /<a [^>]*href="tel:8449771900"[^>]*>844-977-1900<\/a>/g;
  renderPredicateFixtures(body, [
    {
      label: 'lernerRoweV2 is in the template picker as Lerner & Rowe (LR) - ENG - Promotional v2, layout letterheadSM with no unsubscribeHtml / disclosureHtml',
      check() {
        return isLetterheadLayout(lrV2) && isLetterheadSMLayout(lrV2)
          && !('unsubscribeHtml' in lrV2) && !('disclosureHtml' in lrV2)
          && [...templateSelect.options].some(o => o.value === 'lernerRoweV2' && o.textContent === 'Lerner & Rowe (LR) - ENG - Promotional v2');
      },
      description: 'The picker is built from the templates map, so the entry must exist with exactly this display name and the letterheadSM layout flag; its legal copy lives in letterhead.footer like sweeneyMerrigan.',
    },
    {
      label: 'LR v2 compiles with zero MJML errors; header has the LR logo (200x72, linked to lernerandrowe.com), "Call Now" and a tel: link to 844-977-1900; sign-off repeats the number; the logo is the only <img> above the footer rule and the email has exactly four',
      check() {
        const m = lrV2Mjml();
        const header = m.slice(0, m.indexOf('<mj-divider'));
        const sig = m.slice(m.indexOf('Sincerely,'));
        return mjml2html(m, { validationLevel: 'soft' }).errors.length === 0
          && header.includes('699e1bba-1db6-4852-9378-b6664f350b89/536x193.png') && header.includes('width="200" height="72"')
          && header.includes('href="https://lernerandrowe.com"') && header.includes('>Call Now</div>')
          && (header.match(lrPhoneLink) || []).length === 1 && (header.match(/<img /g) || []).length === 1
          && (sig.match(lrPhoneLink) || []).length === 1
          && sig.includes('Brendan') && sig.indexOf('Client Care Manager') < sig.indexOf('Lerner and Rowe Injury Attorneys')
          && (m.match(/<img /g) || []).length === 4;
      },
      description: 'Same letterhead format as Sweeney Merrigan with the Lerner and Rowe logo file the standard LR banner already uses. Four images: the header logo and the three footer badges.',
    },
    {
      label: 'LR v2 palette: ink #000000 on the 5px top and bottom bars and 2px rule, accent #FFF200 on the 1px rule and footer dash, footer rule #E6E2DC; CTA keeps the yellow fill with black text',
      check() {
        const m = lrV2Mjml();
        const c = lrV2.letterhead.colors;
        return c.ink === '#000000' && c.accent === '#FFF200' && lrV2.letterhead.footer.ruleColor === '#E6E2DC'
          && m.includes('border-top="5px solid #000000" border-bottom="5px solid #000000"')
          && m.includes('border-width="2px" border-color="#000000"') && m.includes('border-width="1px" border-color="#FFF200"')
          && m.includes('border-width="1px" border-color="#E6E2DC"')
          && m.includes('width="28px" align="left" border-width="2px" border-color="#FFF200"')
          && m.includes('background-color="#FFF200" color="#000000"');
      },
      description: 'Black wordmark, yellow mark. The button matches the standard LR entry (ctaBackgroundColor #FFF200, ctaTextColor #000000).',
    },
    {
      label: 'LR v2 footer: "Recognized by" + Best Lawyers 2027 87x30, Best Law Firms 2027 31x36 and 1 Billion Dollar Club 49x36 from the SendGrid CDN; the multi-state proof line (no years-of-experience claim); "See case results" to /billion-dollar-results/; Phoenix legal block with {{CaseType.FriendlyName}}, the associated-firms results disclaimer and an ink {{{unsubscribe}}} link last; nothing from the Sweeney Merrigan entry leaks in',
      check() {
        const m = lrV2Mjml();
        const f = lrV2.letterhead.footer;
        const cdn = 'https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/';
        const badge = (file, alt, w, h) => m.includes(`<img src="${cdn}${file}" alt="${alt}" width="${w}" height="${h}" style="display:block;width:${w}px;height:${h}px;border:0;`);
        const rule = m.indexOf('<mj-divider padding="32px 0 20px 0" border-width="1px" border-color="#E6E2DC" />');
        const proof = m.indexOf('>Billions of dollars recovered for more than 150,000 clients (multi-state recoveries).</mj-text>');
        const link = m.indexOf('<a href="https://lernerandrowe.com/billion-dollar-results/" target="_blank" rel="noopener noreferrer" style="color:#000000;text-decoration:none;border-bottom:1px solid #FFF200;padding-bottom:1px;">See case results</a>');
        const legal = m.indexOf('you contacted Lerner and Rowe to represent you in a potential {{CaseType.FriendlyName}} claim');
        const disclaimer = m.indexOf('Results may reflect work performed by Lerner and Rowe Injury Attorneys, or other associated firms.');
        const unsub = m.indexOf('<a href="{{{unsubscribe}}}" style="color:#000000;text-decoration:underline;">Unsubscribe</a>');
        return f.badges.length === 3
          && m.includes('>Recognized by</td>')
          && badge('4291773b-ef41-44e7-877e-658808e1c6ad/600x206.png', 'Best Lawyers 2027', 87, 30)
          && badge('1f0f829e-7bc4-4934-a8b7-9075e50ac8d8/300x351.png', 'Best Law Firms 2027', 31, 36)
          && badge('c604ca24-bacb-4b3d-a561-e2cd5a3820b6/1000x732.png', 'American Academy of Attorneys 1 Billion Dollar Club', 49, 36)
          && rule > 0 && proof > rule && link > proof && legal > link && disclaimer > legal && unsub > disclaimer
          && m.includes('This message was sent to: {{Client.Email}}<br>This message was sent by: Lerner and Rowe, 11811 N. Tatum Blvd., Suite 1030, Phoenix, AZ 85028')
          && m.indexOf('{{{unsubscribe}}}') === m.lastIndexOf('{{{unsubscribe}}}')
          && !m.includes('lernerandrowe.com/wp-content')
          && !m.includes('Sweeney') && !m.includes('(617) 391-9001') && !m.includes('Boston') && !m.includes('sweeneymerrigan.com');
      },
      description: 'A clone must carry its own brand everywhere: badges, proof line, results link and legal block. The badges are SendGrid CDN copies (lernerandrowe.com sits behind Cloudflare bot protection, so its files are not hotlinked).',
    },
    {
      label: 'LR Transactional is letterheadSM with the LR v2 header and signature, "Questions about your case?" label, no badges / proof line / results link / unsubscribe, and the hired-stage Phoenix legal block inside the card',
      check() {
        const tx = templates.lernerRoweTransactional;
        const m = buildLetterheadSMMjml(tx, lhContent);
        const l = tx.letterhead, v = lrV2.letterhead;
        return isLetterheadSMLayout(tx) && !('unsubscribeHtml' in tx) && !('disclosureHtml' in tx)
          && ['logoUrl', 'logoWidth', 'logoHeight', 'phone', 'signature'].every(k => l[k] === v[k])
          && JSON.stringify(l.signatureLines) === JSON.stringify(v.signatureLines) && JSON.stringify(l.colors) === JSON.stringify(v.colors)
          && mjml2html(m, { validationLevel: 'soft' }).errors.length === 0
          && m.includes('>Questions about your case?</div>') && !m.includes('Call Now')
          && m.includes('border-top="5px solid #000000" border-bottom="5px solid #000000"')
          && m.includes('you hired Lerner and Rowe to represent you in a {{CaseType.FriendlyName}} claim')
          && m.includes('This message was sent to: {{Client.Email}}<br>This message was sent by: Lerner and Rowe, 11811 N. Tatum Blvd., Suite 1030, Phoenix, AZ 85028')
          && !m.includes('{{{unsubscribe}}}') && !m.includes('Recognized by') && !m.includes('See case results') && !m.includes('Billions')
          && (m.match(/<img /g) || []).length === 1;
      },
      description: 'Same format as the promo v2 without the promotional pieces, like sweeneyMerriganTransactional. The logo is the only image.',
    },
  ]);

  // --- Section 20c2: Keches Law Group (KLG) ESP v2 — second letterheadSM entry ---
  harnessSection(body, 'Letterhead template — Keches Law Group (KLG) ESP v2 (letterheadSM)');
  const klgV2 = templates.kechesLeadEsV2;
  const klgContent = { ...lhContent, signoff: 'Atentamente,', cta: { on: true, text: 'Llame <ahora>', href: 'tel:5087158819', isPhone: true, microcopyHtml: '' } };
  const klgV2Mjml = () => buildLetterheadSMMjml(klgV2, klgContent);
  const klgPhoneLink = /<a [^>]*href="tel:5087158819"[^>]*>\(508\) 715-8819<\/a>/g;
  renderPredicateFixtures(body, [
    {
      label: 'kechesLeadEsV2 is in the template picker as Keches Law Group (KLG) - ESP - Promotional v2, layout letterheadSM with no unsubscribeHtml / disclosureHtml; the kechesLeadEs banner entry beside it is untouched',
      check() {
        const es = templates.kechesLeadEs;
        return isLetterheadLayout(klgV2) && isLetterheadSMLayout(klgV2)
          && !('unsubscribeHtml' in klgV2) && !('disclosureHtml' in klgV2) && !('bannerHtml' in klgV2)
          && [...templateSelect.options].some(o => o.value === 'kechesLeadEsV2' && o.textContent === 'Keches Law Group (KLG) - ESP - Promotional v2')
          && !('layout' in es) && es.bannerHtml.includes('1b228a4f-9664-4913-bc4d-03fc799814dd/600x149.png') && es.unsubscribeHtml === DEFAULT_UNSUBSCRIBE;
      },
      description: 'The picker is built from the templates map, so the entry must exist with exactly this display name and the letterheadSM layout flag; its legal copy lives in letterhead.footer like sweeneyMerrigan. The original ESP banner entry keeps its banner, layout-less shape and shared unsubscribe.',
    },
    {
      label: 'KLG v2 compiles with zero MJML errors; header has the CDN lockup (240x55, linked to kecheslaw.com/es/), "Llame ahora" and a tel: link to (508) 715-8819; sign-off is El equipo de Keches Law / Keches Law Injury Attorneys / auto-linked phone; the logo is the only <img> above the footer rule and the email has exactly four',
      check() {
        const m = klgV2Mjml();
        const header = m.slice(0, m.indexOf('<mj-divider'));
        const sig = m.slice(m.indexOf('Atentamente,'));
        return mjml2html(m, { validationLevel: 'soft' }).errors.length === 0
          && header.includes('eec4956e-ae86-43f3-94ae-ee6742ba046d/680x155.png') && header.includes('width="240" height="55"')
          && header.includes('href="https://kecheslaw.com/es/"') && header.includes('>Llame ahora</div>')
          && (header.match(klgPhoneLink) || []).length === 1 && (header.match(/<img /g) || []).length === 1
          && (sig.match(klgPhoneLink) || []).length === 1
          && sig.includes('>El equipo de Keches Law</mj-text>') && sig.includes('Keches Law Injury Attorneys')
          && sig.indexOf('El equipo de Keches Law') < sig.indexOf('Keches Law Injury Attorneys')
          && (m.match(/<img /g) || []).length === 4;
      },
      description: 'Same letterhead format as Sweeney Merrigan with the Keches "Injury Attorneys" lockup from the SendGrid CDN (https, not the handed-over http URL). Four images: the header logo and the three footer badges.',
    },
    {
      label: 'KLG v2 palette from the brand guidelines: ink #245280 on the 5px bars, 2px rule and headline; text #333132 on body copy, sign-off, signature and proof line; accent #3279BB on the 1px rule and footer dash; canvas #EDF1F5; footer rule #C3C4C6; CTA #245280 with white text. sweeneyMerrigan sets no text token and keeps #1A1818 body copy',
      check() {
        const m = klgV2Mjml();
        const c = klgV2.letterhead.colors;
        const sm = lhMjml();
        return c.ink === '#245280' && c.text === '#333132' && c.accent === '#3279BB' && c.muted === '#6b6b6b' && c.canvas === '#EDF1F5' && klgV2.letterhead.footer.ruleColor === '#C3C4C6'
          && m.includes('<mj-text font-size="17px" line-height="1.55" color="#333132" />')
          && m.includes('font-size="30px" font-weight="400" line-height="1.25" color="#245280">Headline &lt;probe&gt;</mj-text>')
          && m.includes('line-height="1.3" color="#333132">El equipo de Keches Law</mj-text>')
          && m.includes('font-size="15px" line-height="1.5" color="#333132">Más de $3 mil millones')
          && !m.includes('color="#333132">Headline') && !m.includes('color="#333132">(508)')
          && !('text' in lhTpl.letterhead.colors) && sm.includes('<mj-text font-size="17px" line-height="1.55" color="#1A1818" />') && sm.includes('line-height="1.3" color="#1A1818">Marvin</mj-text>')
          && m.includes('<mj-body background-color="#EDF1F5">')
          && m.includes('border-top="5px solid #245280" border-bottom="5px solid #245280"')
          && m.includes('border-width="2px" border-color="#245280"') && m.includes('border-width="1px" border-color="#3279BB"')
          && m.includes('border-width="1px" border-color="#C3C4C6"')
          && m.includes('width="28px" align="left" border-width="2px" border-color="#3279BB"')
          && m.includes('background-color="#245280" color="#ffffff"');
      },
      description: 'PMS 541C dark blue is the ink (the logo is one-colour, so the bars match it); PMS 179-15C black is the running text via the optional colors.text token that buildLetterheadSMMjml falls back to ink for; PMS 106-7C light blue is the accent, PMS 179-4C grey is the footer rule. Brand green has no slot in this format.',
    },
    {
      label: 'KLG v2 footer: "Reconocido por" + Best Lawyers 98x30, AAJ 92x30 and Super Lawyers 43x36 hotlinked from kecheslaw.com; the kecheslaw.com/es/ proof line; "Ver resultados" to the ESP results page; Bridgewater legal block with {{CaseType.FriendlyName}}, "a continuación" and an ink Cancelar suscripción {{{unsubscribe}}} link last; nothing from the Sweeney Merrigan entry leaks in',
      check() {
        const m = klgV2Mjml();
        const f = klgV2.letterhead.footer;
        const badge = (file, alt, w, h) => m.includes(`<img src="https://kecheslaw.com/wp-content/uploads/${file}" alt="${alt}" width="${w}" height="${h}" style="display:block;width:${w}px;height:${h}px;border:0;`);
        const link = m.indexOf('<a href="https://kecheslaw.com/es/verdicts-settlements/" target="_blank" rel="noopener noreferrer" style="color:#245280;text-decoration:none;border-bottom:1px solid #3279BB;padding-bottom:1px;">Ver resultados</a>');
        const legal = m.indexOf('Usted est&aacute; recibiendo este correo electr&oacute;nico porque se comunic&oacute; con Keches Law Group sobre un posible caso de {{CaseType.FriendlyName}}');
        const unsub = m.indexOf('<a href="{{{unsubscribe}}}" style="color:#245280;text-decoration:underline;">Cancelar suscripci&oacute;n</a>');
        return f.badges.length === 3
          && m.includes('>Reconocido por</td>')
          && badge('2023/09/keches-law-best-lawyers2024.png', 'Best Lawyers', 98, 30)
          && badge('2019/01/aaj.png', 'American Association for Justice', 92, 30)
          && badge('2023/05/boston-super-lawyers.png', 'Super Lawyers', 43, 36)
          && m.includes('>Más de $3 mil millones ganados para nuestros clientes desde 1986. 50 abogados con experiencia. Sin honorarios a menos que ganemos.</mj-text>')
          && link > 0 && legal > link && unsub > legal
          && m.includes('que aparece a continuaci&oacute;n.') && !m.includes('aparece arriba')
          && m.includes('Este mensaje fue enviado por: Keches Law Group, 2 Lakeshore Center, Suite 3, Bridgewater, MA 02324')
          && m.includes('{{Client.Email}}') && m.indexOf('{{{unsubscribe}}}') === m.lastIndexOf('{{{unsubscribe}}}')
          && !m.includes('Sweeney') && !m.includes('(617) 391-9001') && !m.includes('Boston') && !m.includes('sweeneymerrigan.com')
          && !m.includes('Recognized by') && !m.includes('See case results') && !m.includes('>Unsubscribe<');
      },
      description: 'A clone must carry its own brand everywhere: badges, proof line, results link, legal block and unsubscribe label. The proof line is escaped by the builder, so its accented characters are literal UTF-8, not entities; the trusted legalHtml keeps the entity convention of the other ESP entries.',
    },
  ]);

  // --- Section 20c2b: Sweeney Merrigan (SM) ESP — Spanish clone of sweeneyMerrigan ---
  harnessSection(body, 'Letterhead template — Sweeney Merrigan (SM) ESP (letterheadSM)');
  const smEs = templates.sweeneyMerriganEs;
  const smEsMjml = () => buildLetterheadSMMjml(smEs, lhContent);
  renderPredicateFixtures(body, [
    {
      label: 'sweeneyMerriganEs is in the template picker as Sweeney Merrigan (SM) - ESP - Promotional, layout letterheadSM with no unsubscribeHtml / disclosureHtml; colors, logo, phone, badges and links match sweeneyMerrigan',
      check() {
        const en = lhTpl.letterhead, es = smEs.letterhead;
        return isLetterheadSMLayout(smEs) && !('unsubscribeHtml' in smEs) && !('disclosureHtml' in smEs)
          && [...templateSelect.options].some(o => o.value === 'sweeneyMerriganEs' && o.textContent === 'Sweeney Merrigan (SM) - ESP - Promotional')
          && JSON.stringify(es.colors) === JSON.stringify(en.colors) && smEs.ctaBackgroundColor === lhTpl.ctaBackgroundColor
          && es.logoUrl === en.logoUrl && es.logoHref === en.logoHref && es.phone === en.phone
          && JSON.stringify(es.footer.badges) === JSON.stringify(en.footer.badges) && es.footer.linkUrl === en.footer.linkUrl;
      },
      description: 'A translation clone: only the copy changes, never the brand assets or destinations.',
    },
    {
      label: 'SM ESP compiles with zero MJML errors; "Llame ahora" header label, "Reconocidos por", the Spanish proof line, "Ver resultados de casos", the Spanish legal block and a "Cancelar suscripción" link last; no English footer copy left',
      check() {
        const m = smEsMjml();
        const header = m.slice(0, m.indexOf('<mj-divider'));
        const link = m.indexOf('>Ver resultados de casos</a>');
        const legal = m.indexOf('Ud. ha recibido este correo electr&oacute;nico porque se puso en contacto con Sweeney Merrigan para que le represente en una posible reclamaci&oacute;n.');
        const unsub = m.indexOf('<a href="{{{unsubscribe}}}" style="color:#1A1818;text-decoration:underline;">Cancelar suscripci&oacute;n</a>');
        return mjml2html(m, { validationLevel: 'soft' }).errors.length === 0
          && header.includes('>Llame ahora</div>') && !header.includes('Call Now')
          && m.includes('>Reconocidos por</td>')
          && m.includes('>Más de $84 millones recuperados en un solo caso. Más de 100 años de experiencia combinada. Más de 250 opiniones en Google.</mj-text>')
          && link > 0 && legal > link && unsub > legal
          && m.includes('Este mensaje fue enviado a: {{Client.Email}}<br>Este mensaje fue enviado por: Sweeney Merrigan Personal Injury Lawyers, 268 Summer Street, LL, Boston, MA 02210')
          && m.indexOf('{{{unsubscribe}}}') === m.lastIndexOf('{{{unsubscribe}}}')
          && !m.includes('Recognized by') && !m.includes('See case results') && !m.includes('>Unsubscribe<')
          && !m.includes('You have received') && !m.includes('This message was sent');
      },
      description: 'Translated slots come from the firm\'s Spanish (MX) template doc. The proof line is escaped by the builder, so its accents are literal UTF-8; legalHtml keeps entities.',
    },
    {
      label: 'SM ESP keeps the branding and builder-field defaults English: "Sincerely," sign-off seed, Marvin / Client Care Manager / Sweeney Merrigan Personal Injury Lawyers signature block; legal block has no {{CaseType.FriendlyName}}',
      check() {
        const m = smEsMjml();
        const sig = m.slice(m.indexOf('Sincerely,'));
        return smEs.letterhead.signoff === 'Sincerely,'
          && sig.includes('>Marvin</mj-text>') && sig.includes('Client Care Manager') && sig.includes('Sweeney Merrigan Personal Injury Lawyers')
          && !smEs.letterhead.footer.legalHtml.includes('{{CaseType') && !m.includes('{{CaseType');
      },
      description: 'The sign-off is a builder field (seeded from letterhead.signoff) and the signature is firm branding, so neither is translated. The case-type value renders in English, so the Spanish disclosure leaves it out.',
    },
  ]);

  // --- Section 20c2c: Sweet James (SJ) ENG + ESP — letterheadSM with the optional headerBand ---
  harnessSection(body, 'Letterhead template — Sweet James (SJ) ENG + ESP (letterheadSM, headerBand)');
  const sjEn = templates.sweetJames;
  const sjEs = templates.sweetJamesEs;
  const sjEnMjml = () => buildLetterheadSMMjml(sjEn, lhContent);
  const sjEsMjml = () => buildLetterheadSMMjml(sjEs, lhContent);
  renderPredicateFixtures(body, [
    {
      label: 'sweetJames and sweetJamesEs are in the template picker as Sweet James (SJ) - ENG / ESP - Promotional, layout letterheadSM with no unsubscribeHtml / disclosureHtml, phone (800) 900-0000 and an empty badges list',
      check() {
        const named = (key, name) => [...templateSelect.options].some(o => o.value === key && o.textContent === name);
        return [sjEn, sjEs].every(t => isLetterheadSMLayout(t) && !('unsubscribeHtml' in t) && !('disclosureHtml' in t)
            && t.letterhead.phone === '(800) 900-0000' && Array.isArray(t.letterhead.footer.badges) && t.letterhead.footer.badges.length === 0)
          && named('sweetJames', 'Sweet James (SJ) - ENG - Promotional') && named('sweetJamesEs', 'Sweet James (SJ) - ESP - Promotional');
      },
      description: 'The picker is built from the templates map; the SJ phone is the same in both languages and there are no awards to show as badges.',
    },
    {
      label: 'SJ ENG and ESP compile with zero MJML errors; the header section has the navy #0A1254 background, white #FFFFFF label and yellow #F9E800 phone, a single 4px #F9E800 divider replaces the 2px ink rule, and there is no recognized-by cell',
      check() {
        return [sjEnMjml(), sjEsMjml()].every(m => {
          const header = m.slice(m.indexOf('<mj-body'), m.indexOf('<mj-divider'));
          return mjml2html(m, { validationLevel: 'soft' }).errors.length === 0
            && header.includes('background-color="#0A1254"') && header.includes('color:#FFFFFF;margin:0 0 4px 0;')
            && header.includes('font-weight:700;line-height:1.3;color:#F9E800;')
            && m.includes('<mj-divider padding="0" border-width="4px" border-color="#F9E800" />')
            && !m.includes('border-width="2px" border-color="#0A1254"') && !m.includes('class="lh-recog-label"');
        });
      },
      description: 'The logo is white artwork, so the header row sits on a navy band; the double rule becomes one accent bar.',
    },
    {
      label: 'headerBand-absent path unchanged: sweeneyMerrigan still renders the 2px ink + 1px accent double rule, no header section background and no 4px divider',
      check() {
        const m = lhMjml();
        const header = m.slice(m.indexOf('<mj-body'), m.indexOf('<mj-divider'));
        return !lhTpl.letterhead.headerBand
          && m.includes('<mj-divider padding="0" border-width="2px" border-color="#1A1818" />')
          && m.includes('<mj-divider padding="2px 0 0 0" border-width="1px" border-color="#EB150D" />')
          && !header.includes('background-color="#1A1818"') && !m.includes('border-width="4px"');
      },
      description: 'The optional token must not change any existing entry; the golden snapshots guard the full output.',
    },
  ]);

  // --- Section 20c2d: Wettermark Keith (WK) v2 — sweetJames' letterheadSM + headerBand format ---
  harnessSection(body, 'Letterhead template — Wettermark Keith (WK) ENG v2 (letterheadSM, headerBand)');
  const wkV2 = templates.wettermarkKeithV2;
  const wkV2Mjml = () => buildLetterheadSMMjml(wkV2, lhContent);
  renderPredicateFixtures(body, [
    {
      label: 'wettermarkKeithV2 is in the template picker as Wettermark Keith (WK) - ENG - Promotional v2, layout letterheadSM with no unsubscribeHtml / disclosureHtml, phone (833) 588-9009, an empty badges list and the gold CTA',
      check() {
        return isLetterheadSMLayout(wkV2) && !('unsubscribeHtml' in wkV2) && !('disclosureHtml' in wkV2)
          && wkV2.letterhead.phone === '(833) 588-9009' && Array.isArray(wkV2.letterhead.footer.badges) && wkV2.letterhead.footer.badges.length === 0
          && wkV2.ctaBackgroundColor === '#DDC35E' && wkV2.ctaTextColor === '#040707'
          && [...templateSelect.options].some(o => o.value === 'wettermarkKeithV2' && o.textContent === 'Wettermark Keith (WK) - ENG - Promotional v2');
      },
      description: 'Same contract as sweetJames: legal copy lives in footer.legalHtml, no award badges.',
    },
    {
      label: 'WK v2 compiles with zero MJML errors; black #040707 header band, white label, gold #DDC35E phone, one 4px gold divider, results link to wkfirm.com/results/, {{Case.CaseType}} disclosure, black Unsubscribe link last',
      check() {
        const m = wkV2Mjml();
        const header = m.slice(m.indexOf('<mj-body'), m.indexOf('<mj-divider'));
        const legal = m.slice(m.indexOf('{{Case.CaseType}}'));
        return mjml2html(m, { validationLevel: 'soft' }).errors.length === 0
          && header.includes('background-color="#040707"') && header.includes('color:#FFFFFF;margin:0 0 4px 0;')
          && header.includes('font-weight:700;line-height:1.3;color:#DDC35E;')
          && m.includes('<mj-divider padding="0" border-width="4px" border-color="#DDC35E" />')
          && !m.includes('border-width="2px" border-color="#040707"') && !m.includes('class="lh-recog-label"')
          && m.includes('href="https://wkfirm.com/results/"')
          && legal.indexOf('Attorney Advertising') > 0 && legal.indexOf('Attorney Advertising') < legal.indexOf('{{{unsubscribe}}}')
          && m.includes('style="color:#040707;text-decoration:underline;">Unsubscribe</a>')
          && !m.includes('Sweet James') && !m.includes('Marvin');
      },
      description: 'Sweet James layout with WK assets; a FAIL on the leak check means SJ copy came along in the clone.',
    },
    {
      label: 'wettermarkKeithV2Es (WK - ESP - Promotional v2) is in the picker, shares WK v2\'s band, logo, CTA and main line, and compiles with zero MJML errors with Spanish header, signature title, legal block and a "Cancelar suscripción" link last, and no English footer copy',
      check() {
        const es = templates.wettermarkKeithV2Es;
        const m = buildLetterheadSMMjml(es, lhContent);
        const legal = m.slice(m.indexOf('{{Case.CaseType}}'));
        return isLetterheadSMLayout(es) && !('unsubscribeHtml' in es) && !('disclosureHtml' in es)
          && JSON.stringify(es.letterhead.headerBand) === JSON.stringify(wkV2.letterhead.headerBand)
          && es.letterhead.logoUrl === wkV2.letterhead.logoUrl && es.letterhead.phone === '(833) 588-9009'
          && es.ctaBackgroundColor === wkV2.ctaBackgroundColor && es.ctaTextColor === wkV2.ctaTextColor
          && [...templateSelect.options].some(o => o.value === 'wettermarkKeithV2Es' && o.textContent === 'Wettermark Keith (WK) - ESP - Promotional v2')
          && mjml2html(m, { validationLevel: 'soft' }).errors.length === 0
          && m.includes('Llame ahora') && m.includes('Gerente de Atenci') && m.includes('href="https://wkfirm.com/results/"')
          && legal.indexOf('Publicidad de abogados') > 0 && legal.indexOf('Publicidad de abogados') < legal.indexOf('{{{unsubscribe}}}')
          && m.includes('style="color:#040707;text-decoration:underline;">Cancelar suscripci&oacute;n</a>')
          && !m.includes('Attorney Advertising') && !m.includes('>Unsubscribe<') && !m.includes('Client Care Manager')
          && !m.includes('Sweet James') && !m.includes('Marvin');
      },
      description: 'Spanish clone of WK v2; a FAIL on the English checks means untranslated copy came along in the clone.',
    },
  ]);

  // --- Section 20c2e: National Disability (ND) v2 — lernerRoweV2-style letterheadSM, no headerBand ---
  harnessSection(body, 'Letterhead template — National Disability (ND) ENG v2 (letterheadSM)');
  const ndV2 = templates.nationalDisabilityCenterV2;
  const ndV2Mjml = () => buildLetterheadSMMjml(ndV2, lhContent);
  renderPredicateFixtures(body, [
    {
      label: 'nationalDisabilityCenterV2 is in the template picker as National Disability (ND) - ENG - Promotional v2, layout letterheadSM with no unsubscribeHtml / disclosureHtml, no headerBand, phone (833) 922-2799, an empty badges list and the navy CTA',
      check() {
        return isLetterheadSMLayout(ndV2) && !('unsubscribeHtml' in ndV2) && !('disclosureHtml' in ndV2)
          && !ndV2.letterhead.headerBand
          && ndV2.letterhead.phone === '(833) 922-2799' && Array.isArray(ndV2.letterhead.footer.badges) && ndV2.letterhead.footer.badges.length === 0
          && ndV2.ctaBackgroundColor === '#1B2A47' && ndV2.ctaTextColor === '#ffffff'
          && [...templateSelect.options].some(o => o.value === 'nationalDisabilityCenterV2' && o.textContent === 'National Disability (ND) - ENG - Promotional v2');
      },
      description: 'Same contract as lernerRoweV2: legal copy lives in footer.legalHtml, no award badges, white header.',
    },
    {
      label: 'ND v2 compiles with zero MJML errors; 2px navy #1B2A47 + 1px gold #E3B437 double rule and no 4px bar, DBC logo linked to nationdisability.com, Steven signature, reviews link to nationdisability.com/contact/results/, {{Case.CaseType}} disclosure, navy Unsubscribe link last',
      check() {
        const m = ndV2Mjml();
        const legal = m.slice(m.indexOf('{{Case.CaseType}}'));
        return mjml2html(m, { validationLevel: 'soft' }).errors.length === 0
          && m.includes('border-width="2px" border-color="#1B2A47"') && m.includes('border-width="1px" border-color="#E3B437"')
          && !m.includes('border-width="4px"') && !m.includes('class="lh-recog-label"')
          && m.includes('bdc8acc3-4739-4c4d-bda8-8ab6c7f2e9d1/1907x612.png') && m.includes('href="https://nationdisability.com"')
          && m.includes('Steven') && m.includes('Client Care Manager')
          && m.includes('Over $1.5 billion recovered for clients.')
          && m.includes('href="https://nationdisability.com/contact/results/"')
          && legal.indexOf('Attorney Advertising') > 0 && legal.indexOf('Attorney Advertising') < legal.indexOf('{{{unsubscribe}}}')
          && m.includes('style="color:#1B2A47;text-decoration:underline;">Unsubscribe</a>')
          && !m.includes('Wettermark Keith') && !m.includes('Sweet James') && !m.includes('Marvin') && !m.includes('Lerner');
      },
      description: 'LR v2 layout with ND assets; a FAIL on the leak check means another firm\'s copy came along in the clone.',
    },
  ]);

  // --- Section 20c3: Turn-down layout (IDEA-014) — buildTurndownMjml ---
  harnessSection(body, 'Turn-down layout — buildTurndownMjml (Lerner & Rowe)');
  const tdTpl = templates.lernerRoweTurnDown;
  const tdA = { preheader: '', signoff: 'Take care,', openingHtml: tdTpl.turndown.defaults.self.openingHtml, scopeHtml: tdTpl.turndown.defaults.self.scopeHtml, closingHtml: tdTpl.turndown.defaults.self.closingHtml, onBehalf: false };
  const tdB = { preheader: '', signoff: 'Take care,', openingHtml: tdTpl.turndown.defaults.onBehalf.openingHtml, scopeHtml: tdTpl.turndown.defaults.onBehalf.scopeHtml, closingHtml: tdTpl.turndown.defaults.onBehalf.closingHtml, onBehalf: true };
  const tdMjmlA = () => buildTurndownMjml(tdTpl, tdA);
  const tdMjmlB = () => buildTurndownMjml(tdTpl, tdB);
  const tdCount = (s, needle) => s.split(needle).length - 1;
  renderPredicateFixtures(body, [
    {
      label: 'lernerRoweTurnDown is in the template picker as Lerner & Rowe (LR) - ENG - Turn Down, layout turndown (not letterhead), sendgrid destination',
      check() {
        return isTurndownLayout(tdTpl) && !isLetterheadLayout(tdTpl) && !isTurndownLayout(templates.lernerRoweV2) && !isTurndownLayout(undefined)
          && templateDestination(tdTpl) === 'sendgrid'
          && [...templateSelect.options].some(o => o.value === 'lernerRoweTurnDown' && o.textContent === 'Lerner & Rowe (LR) - ENG - Turn Down');
      },
      description: 'The picker is built from the templates map; the layout predicates keep turn-down out of the letterhead form branch.',
    },
    {
      label: 'turn-down config shape: letterhead + turndown objects; rows / status / preheader; both defaults objects carry three non-empty strings; sign-off seeds Take care,',
      check() {
        const t = tdTpl.turndown;
        const three = d => ['openingHtml', 'scopeHtml', 'closingHtml'].every(p => typeof d[p] === 'string' && d[p].length > 0);
        return !!tdTpl.letterhead && !!t && Array.isArray(t.rows) && t.rows.length === 3 && typeof t.status.text === 'string' && typeof t.status.label === 'string'
          && typeof t.preheader === 'string' && t.preheader.length > 0 && three(t.defaults.self) && three(t.defaults.onBehalf)
          && tdTpl.letterhead.signoff === 'Take care,';
      },
      description: 'Every panel row, status copy and default paragraph lives on the entry so a second brand needs only a new entry.',
    },
    {
      label: 'turn-down A and B compile with zero MJML errors (A and B)',
      check() {
        return mjml2html(tdMjmlA(), { validationLevel: 'soft' }).errors.length === 0
          && mjml2html(tdMjmlB(), { validationLevel: 'soft' }).errors.length === 0;
      },
      description: 'The nested table inside mj-table must pass MJML validation in both variants.',
    },
    {
      label: 'turn-down panel hooks: one lh-panel, one lh-lbl lh-first, lh-lbl / lh-val on every row (3 for A, 4 for B), 104px label width, 4px accent bar, 1px ink rule, in the MJML and the compiled HTML',
      check() {
        const a = tdMjmlA(), b = tdMjmlB();
        const ah = mjml2html(a, { validationLevel: 'soft' }).html, bh = mjml2html(b, { validationLevel: 'soft' }).html;
        const ok = (s, n) => tdCount(s, 'class="lh-panel"') === 1 && tdCount(s, 'class="lh-lbl lh-first"') === 1
          && tdCount(s, 'class="lh-lbl') === n && tdCount(s, 'class="lh-val"') === n
          && s.includes('width="104" style="width:104px;') && s.includes('width="4" bgcolor="#FFF200" style="width:4px;background-color:#FFF200;')
          && s.includes('border-top:1px solid #000000;');
        return ok(a, 3) && ok(b, 4) && ok(ah, 3) && ok(bh, 4);
      },
      description: 'The four class hooks drive the 480px stack rules; they must survive MJML compilation.',
    },
    {
      label: 'turn-down panel field values are 17px bold (line-height 1.5), one per field row (2 for A, 3 for B; Status stays regular weight), and the panel has no 19px',
      check() {
        const sz = 'font-size:17px;font-weight:700;line-height:1.5;';
        const pa = buildTurndownPanel(tdTpl, tdA.scopeHtml, false), pb = buildTurndownPanel(tdTpl, tdB.scopeHtml, true);
        const st = 'font-size:17px;line-height:1.5;';
        return tdCount(pa, sz) === 2 && tdCount(pb, sz) === 3 && tdCount(pa, st) === 1 && tdCount(pb, st) === 1 && !pa.includes('font-size:19px') && !pb.includes('font-size:19px');
      },
      description: 'Field values match the 17px turn-down body text; labels stay 13px and the status row stays regular weight.',
    },
    {
      label: 'turn-down five mobile rules inside the single 480px block, after the .lh-pad rule, in spec order',
      check() {
        const m = tdMjmlA();
        const order = [
          '.lh-pad > table > tbody > tr > td { padding-left: 20px !important; padding-right: 20px !important; }',
          'td.lh-panel { padding: 16px 16px 16px 16px !important; }',
          'td.lh-lbl, td.lh-val { display: block !important; width: 100% !important; }',
          'td.lh-lbl { padding: 12px 0 0 0 !important; }',
          'td.lh-first { padding-top: 0 !important; }',
          'td.lh-val { padding: 2px 0 0 0 !important; }',
        ].map(s => m.indexOf(s));
        const mediaAt = m.indexOf('@media only screen and (max-width:480px)');
        return (m.match(/max-width:480px/g) || []).length === 1 && order.every((v, i) => v > -1 && (i === 0 || v > order[i - 1]))
          && mediaAt > -1 && mediaAt < order[0] && m.indexOf('</mj-style>', mediaAt) > order[5];
      },
      description: 'One media block, so the stack rules cannot be shadowed by a second block.',
    },
    {
      label: 'turn-down variant B row order: Injured party, then Relationship ({{Matter.IPRelationship}}), then Status; variant A has no Relationship row',
      check() {
        const a = tdMjmlA(), b = tdMjmlB();
        const i = b.indexOf('>Injured party<'), r = b.indexOf('>Relationship<'), s = b.indexOf('>Status<');
        return i > -1 && r > i && s > r && b.includes('{{Matter.IPRelationship}}')
          && !a.includes('Relationship');
      },
      description: 'The onBehalfOnly flag on the row config decides whether the row renders.',
    },
    {
      label: 'turn-down no CTA / title / promo, raw tokens: no mj-button, mj-title or JSON-LD; merge tokens stay raw; scope is bold; an empty scope drops the rule row and the scope row',
      check() {
        const a = tdMjmlA(), b = tdMjmlB();
        const empty = buildTurndownMjml(tdTpl, { ...tdA, scopeHtml: '' });
        return !a.includes('<mj-button') && !a.includes('mj-title') && !a.includes('application/ld+json')
          && a.includes('{{Client.FirstName}}') && a.includes('{{CaseType.FriendlyName}}') && b.includes('{{InjuredParty.First}}')
          && a.includes('<strong>This decision applies only to the case above.</strong>')
          && !empty.includes('border-top:1px solid') && !empty.includes('<strong>This decision')
          && mjml2html(empty, { validationLevel: 'soft' }).errors.length === 0;
      },
      description: 'Turn-down mail has no call to action; the panel rule and scope paragraph go together.',
    },
    {
      label: 'turn-down chrome + footer match LR v2: 5px ink top border, 2px ink then 1px accent rule, the standard lernerRowe disclosure, no {{{unsubscribe}}}, sign-off Take care, / Brendan / Client Care Manager / Lerner and Rowe Injury Attorneys, logo the only <img>',
      check() {
        const m = tdMjmlA();
        const two = m.indexOf('border-width="2px" border-color="#000000"'), one = m.indexOf('border-width="1px" border-color="#FFF200"');
        const sig = m.slice(m.indexOf('Take care,'));
        return m.includes('border-top="5px solid #000000"') && two > -1 && one > two
          && tdTpl.disclosureHtml === templates.lernerRowe.disclosureHtml && !('unsubscribeHtml' in tdTpl)
          && tdCount(m, '{{{unsubscribe}}}') === 0
          && m.includes('Take care,') && sig.indexOf('Brendan') > -1
          && sig.indexOf('Brendan') < sig.indexOf('Client Care Manager')
          && sig.indexOf('Client Care Manager') < sig.indexOf('Lerner and Rowe Injury Attorneys')
          && !m.includes('Lerner &amp; Rowe')
          && (sig.match(lrPhoneLink) || []).length === 1
          && tdCount(m, '<img ') === 1;
      },
      description: 'Structural parity with the LR v2 letterhead chrome; only the body row differs.',
    },
    {
      label: 'turn-down brand tokens are config-only: forced letterhead.colors / turndown.panel / row label overrides change the emitted values and still compile clean',
      check() {
        const forced = {
          ...tdTpl,
          letterhead: { ...tdTpl.letterhead, colors: { ...tdTpl.letterhead.colors, accent: '#123456' } },
          turndown: { ...tdTpl.turndown, panel: { background: '#ABCDEF', labelWidth: 120 }, rows: tdTpl.turndown.rows.map((r, i) => i === 0 ? { ...r, label: 'Matter' } : r) },
        };
        const m = buildTurndownMjml(forced, tdA);
        return m.includes('width="4" bgcolor="#123456"') && m.includes('bgcolor="#ABCDEF"') && m.includes('width="120" style="width:120px;')
          && m.includes('>Matter<') && !m.includes('>Case type<') && !m.includes('width="104"')
          && mjml2html(m, { validationLevel: 'soft' }).errors.length === 0;
      },
      description: 'A second brand needs only a new template entry; no builder edits.',
    },
    {
      label: 'turn-down tenants: all 16 turn-down entries compile A and B with zero MJML errors, no unsubscribe link or wording, and {{Case.CaseType}} in the panel Case type row; the 14 non-LR entries never mention Lerner, 844-977-1900 or #FFF200 and carry their own turndownConfig copy; the ESP entries (LR, KLG, PDV, WK, NDC, SM, SJ, KP) carry the Spanish panel and copy with no English body copy, and LR / KLG / PDV no English phone',
      check() {
        const keys = Object.keys(templates).filter(k => isTurndownLayout(templates[k]));
        if (keys.length !== 16) return false;
        return keys.every(k => {
          const t = templates[k];
          return [false, true].every(onBehalf => {
            const d = turndownVariantDefaults(t, onBehalf);
            const m = buildTurndownMjml(t, { preheader: '', signoff: t.letterhead.signoff, ...d, onBehalf });
            if (mjml2html(m, { validationLevel: 'soft' }).errors.length !== 0) return false;
            if ('unsubscribeHtml' in t || /unsubscribe/i.test(m)) return false;
            if (t.turndown.rows[0].value !== '{{Case.CaseType}}' || !m.includes('{{Case.CaseType}}</td>')) return false;
            const es = k.endsWith('Es');
            if (es && !(m.includes('>Tipo de caso<') && m.includes('>Estado<') && m.includes('>Relación<') === onBehalf
              && !/Thank you|Dear |Case type|This message|977-1900|898-0808|232-1985/.test(m))) return false;
            if (k === 'lernerRoweTurnDown') return true;
            if (k === 'lernerRoweTurnDownEs') return d.openingHtml.includes('Gracias por comunicarse con Lerner and Rowe');
            return !/Lerner|844-977-1900|977-1900|#FFF200/i.test(m) && d.openingHtml.includes(es ? 'Gracias por comunicarse con' : 'Thank you for contacting') && !d.openingHtml.includes('Lerner');
          });
        });
      },
      description: 'Every tenant entry shares turndownConfig; a copy-paste leak of L&R branding fails here.',
    },
    {
      label: 'turn-down colors.text: Keches running text and panel values use #333132 while the top border, rules and phone stay #245280; LR (no text token) keeps ink',
      check() {
        const t = templates.kechesTurnDown;
        const m = buildTurndownMjml(t, { preheader: '', signoff: 'Take care,', ...turndownVariantDefaults(t, false), onBehalf: false });
        return m.includes('<mj-text font-size="17px" line-height="1.55" color="#333132" />') && m.includes('font-weight:700;line-height:1.5;color:#333132;')
          && m.includes('border-top="5px solid #245280"') && m.includes('border-color="#245280"') && !tdMjmlA().includes('#333132');
      },
      description: 'Same optional token as buildLetterheadSMMjml; entries without it render exactly as before.',
    },
    {
      label: 'turn-down buildMjml dispatch: lernerRoweTurnDown routes to the turn-down builder',
      check() {
        const before = els.template.value;
        try {
          els.template.value = 'lernerRoweTurnDown';
          const m = buildMjml();
          return m.includes('class="lh-panel"') && !m.includes('<mj-button');
        } finally {
          els.template.value = before;
        }
      },
      description: 'No change event fires, so nothing re-renders; the live selection is restored.',
    },
    {
      label: 'turn-down: buildLetterheadMjml output (LR v2 assets on layout letterhead with the canvas footer) carries no turn-down hooks and exactly one 480px block',
      check() {
        const legacy = { ...templates.lernerRoweV2, layout: 'letterhead', unsubscribeHtml: templates.lernerRowe.unsubscribeHtml, disclosureHtml: templates.lernerRowe.disclosureHtml };
        const m = buildLetterheadMjml(legacy, lhContent);
        return !m.includes('lh-panel') && !m.includes('lh-lbl') && (m.match(/max-width:480px/g) || []).length === 1;
      },
      description: 'The turn-down builder shares the letterhead chrome helpers but adds its panel hooks and media rules only to its own document; buildLetterheadMjml stays free of them.',
    },
    {
      label: 'turn-down SAMPLE_TEST_DATA seeds InjuredParty.First Sofia and Matter.IPRelationship Child',
      check() {
        return !!SAMPLE_TEST_DATA.InjuredParty && SAMPLE_TEST_DATA.InjuredParty.First === 'Sofia' && !!SAMPLE_TEST_DATA.Matter && SAMPLE_TEST_DATA.Matter.IPRelationship === 'Child';
      },
      description: 'The preview substitutes {{InjuredParty.First}} and {{Matter.IPRelationship}} from the first-run sample data.',
    },
  ]);

  // --- Section 20c4: Turn-down form (TASK-063) ---
  harnessSection(body, 'Turn-down form — templateFormLayout, scope editor and seeding');
  renderPredicateFixtures(body, [
    {
      label: 'templateFormLayout: turn-down form hides CTA/Headline/Callout/Steps/Newsletter/Promo, shows Body segments, Sign-off and scope with opening/closing tags; every other template has scopeSegHidden true, and promoSegHidden true only for Transactional entries',
      check() {
        const l = templateFormLayout(templates.lernerRoweTurnDown, false, false);
        const want = { ctaSegHidden: true, calloutSegHidden: true, stepsSegHidden: true, headlineSegHidden: true, signoffSegHidden: false,
          bodyAboveSegHidden: false, bodyBelowSegHidden: false, newsletterSegHidden: true, scopeSegHidden: false, promoSegHidden: true, recipientSegHidden: false,
          bodyAboveTag: 'opening', bodyBelowTag: 'closing' };
        if (JSON.stringify(Object.keys(want).sort()) !== JSON.stringify(Object.keys(l).sort())) return false;
        if (!Object.keys(want).every(k => l[k] === want[k])) return false;
        return Object.keys(templates).filter(k => !isTurndownLayout(templates[k])).every(k => {
          const o = templateFormLayout(templates[k], false, false);
          return o.scopeSegHidden === true && o.promoSegHidden === isTransactionalTemplate(templates[k]);
        });
      },
      description: 'Pins the turn-down branch and proves no other template gains the scope segment, and only Transactional entries lose the Promo segment.',
    },
    {
      label: 'DOM: #scopeSeg holds a compact .rich-editor-wrap containing turndownScopeQuill.root, hidden unless a turn-down template is selected; Promo segment hidden for turn-down and Transactional only',
      check() {
        const seg = document.getElementById('scopeSeg');
        const wrap = seg && seg.querySelector('.rich-editor-wrap.compact');
        const tpl = templates[els.template.value];
        const td = isTurndownLayout(tpl);
        return !!wrap && wrap.contains(turndownScopeQuill.root) && seg.hidden === !td && els.promoSeg.hidden === (td || isTransactionalTemplate(tpl));
      },
      description: 'Read-only DOM row; the selected template is never changed here.',
    },
    {
      label: 'readTurndownContent mirrors the scope editor: scopeHtml equals turndownScopeQuill.root.innerHTML',
      check() {
        return readTurndownContent().scopeHtml === turndownScopeQuill.root.innerHTML;
      },
      description: 'The scope paragraph reaches the pure builder only through the content object.',
    },
    {
      label: 'seedTurndownDefaults fill-only-if-empty: seeds empty editors, preheader and Sign-off "Take care,"; replaces another template default Sign-off; leaves typed copy alone',
      check() {
        const tpl = templates.lernerRoweTurnDown;
        const qs = [bodyAboveQuill, turndownScopeQuill, bodyBelowQuill];
        const saved = qs.map(q => q.root.innerHTML);
        const restoreHistory = snapshotEditorHistory(qs);
        const savedSign = els.signoff.value, savedPre = els.preheader.value;
        try {
          qs.forEach(q => q.setContents([], 'silent'));
          els.signoff.value = ''; els.preheader.value = '';
          seedTurndownDefaults(tpl);
          const seeded = bodyAboveQuill.root.innerHTML.includes('Dear {{Client.FirstName}}')
            && turndownScopeQuill.root.innerHTML.includes('This decision applies only to the case above.')
            && bodyBelowQuill.root.innerHTML.includes('second opinion')
            && els.preheader.value.startsWith('This applies only to this case.')
            && els.signoff.value === 'Take care,';
          if (!seeded) return false;
          els.signoff.value = 'Sincerely,';
          seedTurndownDefaults(tpl);
          if (els.signoff.value !== 'Take care,') return false;
          els.signoff.value = 'Kind regards,';
          bodyAboveQuill.setContents(bodyAboveQuill.clipboard.convert({ html: '<p>Typed</p>' }), 'silent');
          els.preheader.value = 'Typed';
          const openBefore = bodyAboveQuill.root.innerHTML;
          seedTurndownDefaults(tpl);
          return els.signoff.value === 'Kind regards,' && els.preheader.value === 'Typed' && bodyAboveQuill.root.innerHTML === openBefore;
        } finally {
          qs.forEach((q, i) => q.setContents(q.clipboard.convert({ html: saved[i] }), 'silent'));
          restoreHistory();
          els.signoff.value = savedSign; els.preheader.value = savedPre;
          els.preheaderCount.textContent = els.preheader.value.length;
        }
      },
      description: 'Mutates live fields, so every one is saved and restored in finally.',
    },
    {
      label: 'seedTurndownDefaults firm switch: LR-seeded copy is replaced by Keller Postman copy on a KP turn-down seed; an edited editor keeps its copy',
      check() {
        const qs = [bodyAboveQuill, turndownScopeQuill, bodyBelowQuill];
        const saved = qs.map(q => q.root.innerHTML);
        const restoreHistory = snapshotEditorHistory(qs);
        const savedSign = els.signoff.value, savedPre = els.preheader.value;
        try {
          qs.forEach(q => q.setContents([], 'silent'));
          seedTurndownDefaults(templates.lernerRoweTurnDown);
          if (!bodyAboveQuill.root.innerHTML.includes('Lerner')) return false;
          seedTurndownDefaults(templates.kellerPostmanTurnDown);
          const swapped = qs.every(q => !q.root.innerHTML.includes('Lerner')) && bodyAboveQuill.root.innerHTML.includes('Keller Postman')
            && bodyBelowQuill.root.innerHTML.includes('(833) 633-0118');
          if (!swapped) return false;
          bodyAboveQuill.insertText(0, 'Edited. ', 'silent');
          const edited = bodyAboveQuill.root.innerHTML;
          seedTurndownDefaults(templates.sweeneyMerriganTurnDown);
          return bodyAboveQuill.root.innerHTML === edited && bodyBelowQuill.root.innerHTML.includes('Sweeney Merrigan');
        } finally {
          qs.forEach((q, i) => q.setContents(q.clipboard.convert({ html: saved[i] }), 'silent'));
          restoreHistory();
          els.signoff.value = savedSign; els.preheader.value = savedPre;
          els.preheaderCount.textContent = els.preheader.value.length;
        }
      },
      description: 'Untouched default wording is not typed copy, so it must not carry one firm\'s name into another firm\'s letter.',
    },
    {
      label: 'runCopyAction turn-down gating: empty opening copy fails validation with exactly "Add opening copy" (no CTA/promo/body-copy wording) and never reaches the clipboard',
      check() {
        const savedTpl = els.template.value;
        const savedHtml = bodyAboveQuill.root.innerHTML;
        const restoreHistory = snapshotEditorHistory([bodyAboveQuill]);
        const savedErr = copyErrorEl.textContent, savedVisible = copyErrorEl.classList.contains('visible');
        try {
          els.template.value = 'lernerRoweTurnDown';
          if (els.template.value !== 'lernerRoweTurnDown') return false;
          bodyAboveQuill.setContents([], 'silent');
          // The validation-failure path has no await before returning, so the error is set synchronously.
          const p = runCopyAction();
          p.catch(() => {});
          return copyErrorEl.textContent === 'Add opening copy' && copyErrorEl.classList.contains('visible');
        } finally {
          clearCopyErrorTimer();
          clearAllInvalid();
          els.template.value = savedTpl;
          bodyAboveQuill.setContents(bodyAboveQuill.clipboard.convert({ html: savedHtml }), 'silent');
          restoreHistory();
          copyErrorEl.textContent = savedErr;
          copyErrorEl.classList.toggle('visible', savedVisible);
        }
      },
      description: 'Sets the select value without dispatching change, so no render/seed runs; the failure path returns before copyTextToClipboard. Restores template, opening copy and error banner in finally.',
    },
  ]);

  // --- Copy HTML Handlebars syntax gate (TASK-095) ---
  // Shared fixture: runs fn() with a KP template, the given body copy, CTA off and
  // Test data set as asked; the copy hook is stubbed and everything is restored.
  function withCopyGateFixture({ bodyHtml, testData, template = 'kellerPostman', seedLastHtml }, fn) {
    const savedTpl = els.template.value;
    const savedHtml = bodyAboveQuill.root.innerHTML;
    const restoreHistory = snapshotEditorHistory([bodyAboveQuill]);
    const savedErr = copyErrorEl.textContent, savedVisible = copyErrorEl.classList.contains('visible');
    const savedTestData = state.testDataEnabled, savedLastHtml = state.lastHtml;
    const savedHook = hooks.copyTextToClipboard;
    const ctaWasOn = ctaToggle.isOn();
    const calls = [];
    hooks.copyTextToClipboard = async (text) => { calls.push(text); return 'copied'; };
    try {
      els.template.value = template;
      if (els.template.value !== template) return false;
      if (ctaWasOn) ctaToggle.element.click();
      bodyAboveQuill.setContents(bodyAboveQuill.clipboard.convert({ html: bodyHtml }), 'silent');
      state.testDataEnabled = testData;
      render();
      if (seedLastHtml !== undefined) state.lastHtml = seedLastHtml;
      // runCopyAction has no await before the gate or the clipboard hook, so the
      // error banner and the stub call are both observable synchronously (check() is sync).
      const p = runCopyAction();
      p.catch(() => {});
      const syncErr = copyErrorEl.textContent, syncVisible = copyErrorEl.classList.contains('visible');
      return fn({ calls, syncErr, syncVisible });
    } finally {
      clearCopyErrorTimer();
      clearAllInvalid();
      hooks.copyTextToClipboard = savedHook;
      if (ctaWasOn !== ctaToggle.isOn()) ctaToggle.element.click();
      els.template.value = savedTpl;
      bodyAboveQuill.setContents(bodyAboveQuill.clipboard.convert({ html: savedHtml }), 'silent');
      restoreHistory();
      state.testDataEnabled = savedTestData;
      render();
      state.lastHtml = savedLastHtml;
      copyErrorEl.textContent = savedErr;
      copyErrorEl.classList.toggle('visible', savedVisible);
    }
  }
  const SYNTAX_BODY = '<p>Hello {{#if Client.FirstName}}there</p>';
  // Blocked = banner shown and the clipboard stub never called (the 'validation-failed' return follows the banner synchronously).
  const syntaxBlocked = ({ calls, syncErr, syncVisible }) =>
    calls.length === 0 && syncVisible
    && /^(Body copy \(above CTA\)|Template): /.test(syncErr)
    && !/CLOSE_BLOCK|EOF|Parse error|Expecting|Handlebars/.test(syncErr);
  harnessSection(body, 'Copy HTML Handlebars syntax gate');
  renderPredicateFixtures(body, [
    {
      label: 'Copy blocked on Handlebars syntax error (Test data OFF)',
      check: () => withCopyGateFixture({ bodyHtml: SYNTAX_BODY, testData: false }, syntaxBlocked),
      description: 'Unclosed {{#if}} in body copy: validation-failed, clipboard stub never called, humanized attributed message in #copyError.',
    },
    {
      label: 'Copy blocked on Handlebars syntax error (Test data ON)',
      check: () => withCopyGateFixture({ bodyHtml: SYNTAX_BODY, testData: true }, syntaxBlocked),
      description: 'Same assertions with the Test data toggle on.',
    },
    {
      label: 'Copy passes with valid Handlebars',
      check: () => withCopyGateFixture({ bodyHtml: '<p>Hello {{#if Client.FirstName}}there{{/if}}</p>', testData: false },
        ({ calls, syncVisible }) => !syncVisible && calls.length === 1 && calls[0] === state.lastHtml && !!calls[0]),
      description: 'A parseable template reaches the stubbed clipboard with exactly state.lastHtml.',
    },
    {
      label: 'Moosend template: no Handlebars check on Copy',
      check: () => withCopyGateFixture({ bodyHtml: '<p>Hello</p>', testData: false, template: 'lernerRoweNewsletter', seedLastHtml: '<p>{{#if x}}</p>' },
        ({ calls, syncVisible }) => !syncVisible && calls.length === 1 && calls[0] === '<p>{{#if x}}</p>'),
      description: 'Moosend destinations are not Handlebars-processed, so the gate is skipped even for an unclosed block.',
    },
  ]);

  // --- Copy proof image (IDEA-021) ---
  const resetProofUi = () => {
    clearCopyErrorTimer();
    els.proofImageBtn.classList.remove('error');
    els.copyBtn.classList.remove('error');
    copyErrorEl.classList.remove('visible');
    copyErrorEl.textContent = '';
    els.proofImageBtn.querySelector('.label').textContent = 'Copy proof image';
  };
  harnessSection(body, 'Copy proof image (IDEA-021)');
  renderPredicateFixtures(body, [
    {
      label: 'Copy proof image button sits between View HTML and Copy HTML',
      check: () => {
        const b = document.getElementById('proofImageBtn');
        return !!b && b.getAttribute('type') === 'button'
          && !!b.parentElement && b.parentElement.classList.contains('copy-group')
          && !!b.previousElementSibling && b.previousElementSibling.id === 'viewHtmlBtn'
          && !!b.nextElementSibling && b.nextElementSibling.id === 'copyBtn'
          && b.querySelector('.label').textContent === 'Copy proof image';
      },
      description: '#proofImageBtn is a type=button inside .copy-group, directly after #viewHtmlBtn and before #copyBtn, labelled Copy proof image.',
    },
    {
      label: 'Partner mode hides Copy proof image; Template mode shows it',
      check: () => {
        const saved = state.partnerMode;
        try {
          setPartnerMode(true);
          const hiddenInPartner = getComputedStyle(els.proofImageBtn).display === 'none';
          setPartnerMode(false);
          const shownInTemplate = getComputedStyle(els.proofImageBtn).display !== 'none';
          return hiddenInPartner && shownInTemplate;
        } finally {
          setPartnerMode(saved);
        }
      },
      description: 'Computed display is none while Partner newsletter mode is on and not none in Template mode.',
    },
    {
      label: 'showCopyError shakes the button it is given',
      check: () => {
        try {
          showCopyError('x', 4000, els.proofImageBtn);
          return els.proofImageBtn.classList.contains('error')
            && !els.copyBtn.classList.contains('error')
            && copyErrorEl.textContent === 'x';
        } finally {
          resetProofUi();
        }
      },
      description: 'The optional third argument targets #proofImageBtn; #copyBtn is untouched.',
    },
    {
      label: 'Copy proof image with no compiled email shows the no-preview message without touching the clipboard',
      check: () => {
        const savedHtml = state.lastHtml;
        const savedMode = state.partnerMode;
        try {
          state.partnerMode = false;
          state.lastHtml = '';
          copyProofImage();
          return copyErrorEl.textContent === humanizeProofImageError(new ProofImageError('no-preview'))
            && els.proofImageBtn.classList.contains('error');
        } finally {
          state.lastHtml = savedHtml;
          state.partnerMode = savedMode;
          resetProofUi();
        }
      },
      description: 'With state.lastHtml empty the refusal is synchronous: humanized no-preview text in #copyError and the proof button shakes.',
    },
    {
      label: 'proof library URL is pinned to an exact version',
      check: () => /^https:\/\/cdn\.jsdelivr\.net\/npm\/modern-screenshot@\d+\.\d+\.\d+\/dist\/index\.mjs$/.test(PROOF_IMAGE_LIBRARY_URL),
      description: 'PROOF_IMAGE_LIBRARY_URL names an exact semver, never a range or latest.',
    },
  ]);

  // --- Link targets: dialog and CTA URL variable (TASK-096) ---
  // Runs fn() with the link dialog opened over an empty cursor in bodyAboveQuill;
  // restores editor content and history, dialog state and the active link type.
  function withLinkDialogFixture(type, fn) {
    const savedHtml = bodyAboveQuill.root.innerHTML;
    const restoreHistory = snapshotEditorHistory([bodyAboveQuill]);
    const priorDestination = linkDestination.value;
    const priorLinkType = getLinkType();
    // openLinkModal re-derives the type from the link under the cursor (phone when none), so tests re-set it after each open.
    const setType = (t) => {
      linkTypeButtons.forEach(b => {
        const isActive = b.dataset.linkType === t;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });
      updateLinkFields();
    };
    try {
      bodyAboveQuill.setContents([], 'silent');
      bodyAboveQuill.setSelection(0, 0, 'silent');
      openLinkModal(bodyAboveQuill);
      setType(type);
      return fn(setType);
    } finally {
      closeLinkModal();
      linkDestination.value = priorDestination;
      setType(priorLinkType);
      bodyAboveQuill.setContents(bodyAboveQuill.clipboard.convert({ html: savedHtml }), 'silent');
      restoreHistory();
    }
  }
  // Runs fn(ctx) with CTA on, text 'Go', a short body and Copy stubbed. opts: type (phone|variable|web),
  // dest (#ctaDestination), variable (library name), template. ctx.copy() renders and runs
  // runCopyAction() (its gates and the stubbed clipboard call are synchronous) and returns what it showed.
  // Template, CTA state, values, body, library storage and the Copy hook are restored afterwards.
  const CTA_UV_KEY = 'emailBuilder.module.urlVariableLibrary';
  function withCtaFixture(opts, fn) {
    const { type = 'web', dest = '', variable = '', template = 'kellerPostman' } = opts;
    const savedTpl = els.template.value;
    const savedErr = copyErrorEl.textContent, savedVisible = copyErrorEl.classList.contains('visible');
    const savedHook = hooks.copyTextToClipboard;
    const ctaWasOn = ctaToggle.isOn();
    const priorType = getCtaType();
    const priorText = els.ctaText.value, priorDest = els.ctaDestination.value;
    const priorVariable = getCtaVariableValue();
    const savedLastHtml = state.lastHtml;
    const savedHtml = bodyAboveQuill.root.innerHTML;
    const savedStore = localStorage.getItem(CTA_UV_KEY);
    const restoreHistory = snapshotEditorHistory([bodyAboveQuill]);
    const calls = [];
    hooks.copyTextToClipboard = async (text) => { calls.push(text); return 'copied'; };
    const clickType = (t) => ctaTypeButtons.forEach(b => { if (b.dataset.ctaType === t) b.click(); });
    const setTemplate = (v) => { els.template.value = v; els.template.dispatchEvent(new Event('change', { bubbles: true })); };
    try {
      localStorage.removeItem(CTA_UV_KEY);
      urlVariableStore.reload();
      setTemplate(template);
      if (els.template.value !== template) return false;
      bodyAboveQuill.setContents(bodyAboveQuill.clipboard.convert({ html: '<p>Hello</p>' }), 'silent');
      if (!ctaWasOn) ctaToggle.element.click();
      clickType(type);
      els.ctaText.value = 'Go';
      els.ctaDestination.value = dest;
      setCtaVariableValue(variable);
      const copy = () => {
        render();
        calls.length = 0;
        runCopyAction().catch(() => {});
        return {
          calls: calls.slice(),
          syncErr: copyErrorEl.textContent,
          destInvalid: els.ctaDestination.classList.contains('invalid'),
          varInvalid: els.ctaVariable.classList.contains('invalid'),
          href: readCtaContent().href,
        };
      };
      return fn({ calls, copy, clickType, setTemplate });
    } finally {
      clearCopyErrorTimer();
      clearAllInvalid();
      hooks.copyTextToClipboard = savedHook;
      if (savedStore === null) localStorage.removeItem(CTA_UV_KEY); else localStorage.setItem(CTA_UV_KEY, savedStore);
      urlVariableStore.reload();
      clickType(priorType);
      els.ctaText.value = priorText;
      els.ctaDestination.value = priorDest;
      if (ctaWasOn !== ctaToggle.isOn()) ctaToggle.element.click();
      setTemplate(savedTpl);
      setCtaVariableValue(priorVariable);
      bodyAboveQuill.setContents(bodyAboveQuill.clipboard.convert({ html: savedHtml }), 'silent');
      restoreHistory();
      settingsPanel.close();
      updateCtaFields();
      render();
      state.lastHtml = savedLastHtml;
      copyErrorEl.textContent = savedErr;
      copyErrorEl.classList.toggle('visible', savedVisible);
    }
  }
  harnessSection(body, 'Link targets: dialog and CTA URL variable');
  renderPredicateFixtures(body, [
    {
      label: 'Link dialog refuses www.example.com and keeps the modal open',
      check: () => withLinkDialogFixture('url', () => {
        const before = bodyAboveQuill.root.innerHTML;
        linkDestination.value = 'www.example.com';
        applyLink();
        return linkModal.classList.contains('visible')
          && linkDestination.classList.contains('invalid')
          && linkDestinationHint.classList.contains('error')
          && linkDestinationHint.textContent === normalizeLinkTarget('www.example.com').message
          && bodyAboveQuill.root.innerHTML === before;
      }),
      description: 'A bare web address is refused inline: modal stays open, field marked invalid, hint shows the normalizer message, editor unchanged.',
    },
    {
      label: 'Link dialog refuses {{www.example.com}} and keeps the modal open',
      check: () => withLinkDialogFixture('url', () => {
        const before = bodyAboveQuill.root.innerHTML;
        linkDestination.value = '{{www.example.com}}';
        applyLink();
        return linkModal.classList.contains('visible')
          && linkDestination.classList.contains('invalid')
          && linkDestinationHint.classList.contains('error')
          && linkDestinationHint.textContent === normalizeLinkTarget('{{www.example.com}}').message
          && bodyAboveQuill.root.innerHTML === before;
      }),
      description: 'A braced web address is refused inline too: modal stays open, field invalid, normalizer message shown, editor unchanged.',
    },
    {
      label: 'Link dialog restores the normal hint on typing',
      check: () => withLinkDialogFixture('url', () => {
        linkDestination.value = 'www.example.com';
        applyLink();
        if (!linkDestinationHint.classList.contains('error')) return false;
        linkDestination.dispatchEvent(new Event('input'));
        return !linkDestinationHint.classList.contains('error') && !linkDestination.classList.contains('invalid');
      }),
      description: 'The input listener clears the error state after a refusal.',
    },
    {
      label: 'Link dialog keeps braced tokens',
      check: () => withLinkDialogFixture('url', (setType) => {
        linkDestination.value = '{{eligibilityLink}}';
        applyLink();
        const html = bodyAboveQuill.root.innerHTML;
        if (!html.includes('href="{{eligibilityLink}}"') || html.includes('{{{{') || !html.includes('>eligibilityLink<')) return false;
        bodyAboveQuill.setContents([], 'silent');
        bodyAboveQuill.setSelection(0, 0, 'silent');
        openLinkModal(bodyAboveQuill);
        setType('url');
        linkDestination.value = '{{{unsubscribe}}}';
        applyLink();
        bodyAboveQuill.setSelection(2, 0, 'silent');
        openLinkModal(bodyAboveQuill);
        return linkDestination.value === '{{{unsubscribe}}}';
      }),
      description: '{{eligibilityLink}} is applied as that same token with the bare name as link text, and a {{{unsubscribe}}} link re-opens with its triple braces.',
    },
  ]);

  // --- Section 20c5: Turn-down recipient toggle (TASK-064) ---
  harnessSection(body, 'Turn-down recipient toggle (A / B)');
  renderPredicateFixtures(body, [
    {
      label: 'turndownVariantDefaults returns defaults.self for false and defaults.onBehalf for true (B opening has "case for {{InjuredParty.First}}", A has "about your {{CaseType.FriendlyName}} case")',
      check() {
        const tpl = templates.lernerRoweTurnDown;
        const a = turndownVariantDefaults(tpl, false), b = turndownVariantDefaults(tpl, true);
        return a === tpl.turndown.defaults.self && b === tpl.turndown.defaults.onBehalf
          && b.openingHtml.includes('case for {{InjuredParty.First}}') && a.openingHtml.includes('about your {{CaseType.FriendlyName}} case');
      },
      description: 'Pure helper: the variant picks the defaults block.',
    },
    {
      label: 'applyTurndownVariantDefaults overwrites all three editors (typed copy replaced by B, then A; undo history cleared)',
      check() {
        const tpl = templates.lernerRoweTurnDown;
        const qs = [bodyAboveQuill, turndownScopeQuill, bodyBelowQuill];
        const saved = qs.map(q => q.root.innerHTML);
        const restoreHistory = snapshotEditorHistory(qs);
        try {
          qs.forEach(q => q.setContents(q.clipboard.convert({ html: '<p>Typed</p>' }), 'silent'));
          applyTurndownVariantDefaults(tpl, true);
          const bOk = bodyAboveQuill.root.innerHTML.includes('case for {{InjuredParty.First}}')
            && turndownScopeQuill.root.innerHTML.includes('If you or {{InjuredParty.First}} have another case')
            && bodyBelowQuill.root.innerHTML.includes('This does not mean {{InjuredParty.First}}')
            && qs.every(q => !q.root.innerHTML.includes('Typed'));
          if (!bOk || !qs.every(q => q.history.stack.undo.length === 0)) return false;
          applyTurndownVariantDefaults(tpl, false);
          return bodyAboveQuill.root.innerHTML.includes('about your {{CaseType.FriendlyName}} case')
            && turndownScopeQuill.root.innerHTML.includes('If you have another case with Lerner')
            && bodyBelowQuill.root.innerHTML.includes('This does not mean you don')
            && qs.every(q => !q.root.innerHTML.includes('InjuredParty.First'));
        } finally {
          qs.forEach((q, i) => q.setContents(q.clipboard.convert({ html: saved[i] }), 'silent'));
          restoreHistory();
        }
      },
      description: 'Mutates the three live editors; content and undo/redo stacks are saved and restored in finally (Quill 2 records silent writes, so the restore would otherwise leave an undo entry that inserts variant-A defaults).',
    },
    {
      label: 'harness hygiene: snapshotEditorHistory restores undo/redo stacks after a silent content write and an applyTurndownVariantDefaults flip (no stray variant-A undo entry)',
      check() {
        const tpl = templates.lernerRoweTurnDown;
        const qs = [bodyAboveQuill, turndownScopeQuill, bodyBelowQuill];
        const saved = qs.map(q => q.root.innerHTML);
        const before = qs.map(q => [q.history.stack.undo.length, q.history.stack.redo.length]);
        const restoreHistory = snapshotEditorHistory(qs);
        let ok;
        try {
          applyTurndownVariantDefaults(tpl, false);
          qs.forEach(q => q.setContents(q.clipboard.convert({ html: '<p>Typed</p>' }), 'silent'));
        } finally {
          qs.forEach((q, i) => q.setContents(q.clipboard.convert({ html: saved[i] }), 'silent'));
          restoreHistory();
          ok = qs.every((q, i) => q.history.stack.undo.length === before[i][0] && q.history.stack.redo.length === before[i][1]);
        }
        return ok;
      },
      description: 'Quill 2 records silent writes in history; the harness rows that touch the live editors must leave the user undo history exactly as found (FIND-SPRINT-018-8).',
    },
    {
      label: 'DOM: #recipientSeg carries the recipient toggle (role=switch) in its head and is hidden unless a turn-down template is selected',
      check() {
        const seg = document.getElementById('recipientSeg');
        const t = seg && seg.querySelector('.seg-head .module-toggle');
        return !!t && t.getAttribute('role') === 'switch' && seg.hidden === !isTurndownLayout(templates[els.template.value]);
      },
      description: 'Read-only DOM row.',
    },
    {
      label: 'recipient toggle never writes emailBuilder.module.turndownOnBehalf',
      check() { return localStorage.getItem('emailBuilder.module.turndownOnBehalf') === null; },
      description: 'persist=false: the variant is session-only. Reads localStorage directly, per the harness convention for persistence probes.',
    },
    {
      label: 'readTurndownContent().onBehalf mirrors the toggle',
      check() { return readTurndownContent().onBehalf === recipientToggle.isOn(); },
      description: 'The variant reaches the pure builder only through the content object.',
    },
    {
      label: 'templateFormLayout: recipientSegHidden is false only for turn-down templates',
      check() {
        return Object.keys(templates).every(k => templateFormLayout(templates[k], true, true).recipientSegHidden === !isTurndownLayout(templates[k]));
      },
      description: 'Covers every template key, so no other form gains the Recipient segment.',
    },
  ]);

  // --- Section 20d: Newsletter layout (IDEA-012) — wrapper ---
  harnessSection(body, 'Newsletter layout — wrapper and Moosend destination (Lerner & Rowe)');
  const nlTpl = templates.lernerRoweNewsletter;
  const nlContent = { preheader: '', promoJsonLd: '', issueLabel: 'Issue <probe> & co', spanishUrl: 'https://example.com/es', year: 2026, blocks: [] };
  const nlEmpty = { ...nlContent, issueLabel: '', spanishUrl: '' };
  const nlCompile = (tpl, content) => mjml2html(buildNewsletterMjml(tpl, content), { validationLevel: 'soft' });
  const nlPlaceholderTpl = { ...nlTpl, newsletter: { ...nlTpl.newsletter, logoUrl: 'REPLACE_PROBE' } };
  const nlRealLogoTpl = { ...nlTpl, newsletter: { ...nlTpl.newsletter, logoUrl: 'https://example.com/logo.png' } };
  const nlCount = (hay, needle) => hay.split(needle).length - 1;
  renderPredicateFixtures(body, [
    {
      label: 'Newsletter: lernerRoweNewsletter is in the picker as Lerner & Rowe (LR) - ENG - Newsletter, layout newsletter, destination moosend',
      check() {
        return !!nlTpl && isNewsletterLayout(nlTpl) && templateDestination(nlTpl) === 'moosend'
          && nlTpl.newsletter.states.length === 11 && nlTpl.newsletter.offices.length === 5
          && [...templateSelect.options].some(o => o.value === 'lernerRoweNewsletter' && o.textContent === 'Lerner & Rowe (LR) - ENG - Newsletter');
      },
      description: 'The picker is built from the templates map, so the entry must exist with exactly this display name, the newsletter layout, the Moosend destination, 11 states and 5 offices.',
    },
    {
      label: 'Newsletter: zero-block issue compiles with zero MJML warnings at 600px on the #F4F2EE canvas with the #000306 masthead band',
      check() {
        const mj = buildNewsletterMjml(nlTpl, nlContent);
        const r = mjml2html(mj, { validationLevel: 'soft' });
        return r.errors.length === 0 && mj.includes('<mj-body width="600px" background-color="#F4F2EE">') && mj.includes('background-color="#000306"');
      },
      description: 'An issue with no blocks is the baseline: the fixed wrapper alone must be valid MJML.',
    },
    {
      label: 'Newsletter: utility row links View in browser to *|ARCHIVE|* and Ver en Español to the Spanish URL; an empty Spanish URL drops that link',
      check() {
        const withEs = buildNewsletterMjml(nlTpl, nlContent);
        const noEs = buildNewsletterMjml(nlTpl, nlEmpty);
        return withEs.includes('href="*|ARCHIVE|*"') && withEs.includes('>View in browser</a>')
          && withEs.includes('href="https://example.com/es"') && withEs.includes('Ver en Espa&ntilde;ol')
          && noEs.includes('>View in browser</a>') && !noEs.includes('Ver en Espa&ntilde;ol');
      },
      description: 'The archive link is always present; the Spanish link exists only when its URL is filled in.',
    },
    {
      label: 'Newsletter: issue label renders escaped in letter-spaced caps; empty omits it',
      check() {
        const withLabel = buildNewsletterMjml(nlTpl, nlContent);
        const noLabel = buildNewsletterMjml(nlTpl, nlEmpty);
        return withLabel.includes('Issue &lt;probe&gt; &amp; co') && withLabel.includes('letter-spacing="3px"')
          && !noLabel.includes('letter-spacing="3px"');
      },
      description: 'The label is marketer text, so it is HTML-escaped; an empty label emits no section at all.',
    },
    {
      label: 'Newsletter: top and bottom nav carry all 11 states; footer has the disclaimer, 5 office links, Lawyer Advertising Material, *|UNSUB|* and the © year / site / phone line',
      check() {
        const m = buildNewsletterMjml(nlTpl, nlEmpty);
        const n = nlTpl.newsletter;
        return nlCount(m, '>Arizona</a>') === 2 && nlCount(m, '>Oregon</a>') === 2
          && n.states.every(s => nlCount(m, '>' + s.label + '</a>') === 2)
          && n.offices.every(o => nlCount(m, '>' + o.label + '</a>') === 1)
          && m.includes('Lawyer Advertising Material') && m.includes('href="*|UNSUB|*"')
          && m.includes('&copy; 2026 Lerner and Rowe Injury Attorneys') && m.includes('href="tel:8449771900"')
          && m.includes(escapeHtml(n.disclaimer));
      },
      description: 'The state nav appears above the issue and again in the footer; the legal footer is fixed.',
    },
    {
      label: 'Newsletter: *|ARCHIVE|* and *|UNSUB|* survive mjml2html untouched, once each, and no SendGrid token appears',
      check() {
        const html = nlCompile(nlTpl, nlContent).html;
        return nlCount(html, 'href="*|ARCHIVE|*"') === 1 && nlCount(html, 'href="*|UNSUB|*"') === 1 && !html.includes('{{')
          && !nlCompile(nlTpl, { ...nlContent, spanishUrl: '{{x}}' }).html.includes('{{');
      },
      description: 'Moosend replaces these tags at send time, so MJML must pass them through unchanged and the output must carry no Handlebars token, even when a marketer types one into the Spanish URL.',
    },
    {
      label: 'Newsletter: moosendPreviewLinks maps both tags to #moosend-preview and leaves every other href alone',
      check() {
        const out = moosendPreviewLinks('<a href="*|ARCHIVE|*">a</a><a href="*|UNSUB|*">u</a><a href="https://x.test/">x</a><p>*|ARCHIVE|*</p>');
        return out === '<a href="#moosend-preview">a</a><a href="#moosend-preview">u</a><a href="https://x.test/">x</a><p>*|ARCHIVE|*</p>';
      },
      description: 'Only the two tag hrefs change; a text occurrence of a tag and ordinary links are untouched.',
    },
    {
      label: 'Newsletter: nlHref sanitizes like the link allowlist, keeps Moosend tags, turns a bare phone into tel: and turns a Handlebars token into #',
      check() {
        return nlHref('javascript:alert(1)') === '#' && nlHref('*|ARCHIVE|*') === '*|ARCHIVE|*'
          && nlHref('https://x.test/a?b=1') === 'https://x.test/a?b=1' && nlHref('844-977-1900') === 'tel:8449771900'
          && nlHref('') === '' && nlHref('   ') === '' && nlHref('{{spanish_url}}') === '#' && nlHref('	 {{x}}') === '#';
      },
      description: 'Marketer-typed link values go through the same scheme allowlist as the rich-text links.',
    },
    {
      label: 'Newsletter: REPLACE_ logo renders the dashed yellow placeholder at 180x54 with no <img> and no logo link',
      check() {
        const m = buildNewsletterMjml(nlPlaceholderTpl, nlEmpty);
        const real = buildNewsletterMjml(nlRealLogoTpl, nlEmpty);
        return m.includes('border:2px dashed #FFF200') && m.includes('background:#000306;font-family:' + DEFAULT_FONT)
          && m.includes('width="180"') && m.includes('height="50"') && m.includes('LR logo (yellow on black)')
          && !m.includes('<img') && !m.includes('text-decoration:none;"><table')
          && real.includes('<img src="https://example.com/logo.png"') && real.includes('text-decoration:none;"><img');
      },
      description: 'Until the real artwork is supplied the masthead holds a dashed placeholder at the final size; a real URL swaps in a linked image.',
    },
    {
      label: 'Newsletter: newsletterWarnings lists the placeholder logo and "No sections yet" for an empty issue; nothing blocks',
      check() {
        const w = newsletterWarnings(nlTpl, nlContent);
        const none = newsletterWarnings(nlRealLogoTpl, nlContent);
        return Array.isArray(w) && w.length === 2 && w[0].startsWith('Masthead logo is a placeholder') && w[1].startsWith('No sections yet')
          && none.length === 1 && none[0].startsWith('No sections yet');
      },
      description: 'Placeholders and empty parts become #warn lines only; Copy HTML never waits on them.',
    },
    {
      label: 'Newsletter: an unknown block type renders nothing',
      check() {
        const unknown = { id: 'x', type: 'nope', props: {} };
        return buildNewsletterBlock(nlTpl, unknown) === ''
          && buildNewsletterMjml(nlTpl, { ...nlContent, blocks: [unknown] }) === buildNewsletterMjml(nlTpl, nlContent);
      },
      description: 'The block registry decides what renders; a type it does not know is dropped without an error.',
    },
    {
      label: 'Newsletter: templateDestination / DESTINATION_UI — moosend for the newsletter, sendgrid for every other template',
      check() {
        return Object.keys(templates).every(k => templateDestination(templates[k]) === (k === 'lernerRoweNewsletter' ? 'moosend' : 'sendgrid'))
          && templateDestination(undefined) === 'sendgrid'
          && DESTINATION_UI.moosend.subjectHint.includes('Moosend') && DESTINATION_UI.sendgrid.subjectHint.includes('SendGrid')
          && DESTINATION_UI.sendgrid.copyTitle === '' && DESTINATION_UI.moosend.copyTitle !== '';
      },
      description: 'The destination field is the one switch behind the subject hint, the Copy title and the test-data decision.',
    },
    {
      label: 'Newsletter: templateFormLayout hides CTA, both Body segments, Headline, Sign-off, Callout and Steps and shows #newsletterSeg; other templates hide #newsletterSeg and show Body',
      check() {
        const nl = templateFormLayout(nlTpl, false, false);
        const others = Object.keys(templates).filter(k => k !== 'lernerRoweNewsletter').map(k => templateFormLayout(templates[k], true, true));
        return nl.ctaSegHidden && nl.bodyAboveSegHidden && nl.bodyBelowSegHidden && nl.headlineSegHidden && nl.signoffSegHidden
          && nl.calloutSegHidden && nl.stepsSegHidden && nl.newsletterSegHidden === false
          && others.every(l => l.newsletterSegHidden === true && l.bodyAboveSegHidden === false);
      },
      description: 'The newsletter replaces the Body and CTA controls with its own segment; every other template keeps its form.',
    },
    {
      label: 'Newsletter: referralPlaceholder defaults unchanged (#EEF1F6, REFERRAL_SANS); fill / fontFamily options apply',
      check() {
        const dflt = referralPlaceholder('L', 100, 40, { border: '1px solid #000', round: false, color: '#111' });
        const custom = referralPlaceholder('L', 100, 40, { border: '1px solid #000', round: false, color: '#111', fill: '#123456', fontFamily: 'Georgia' });
        return dflt.includes('background:#EEF1F6;font-family:' + REFERRAL_SANS + ';')
          && custom.includes('background:#123456;font-family:Georgia;') && !custom.includes('#EEF1F6');
      },
      description: 'Existing callers get the referral look byte for byte; the newsletter masthead overrides fill and font.',
    },
    {
      label: 'Newsletter: readNewsletterContent mirrors the live fields and snapshots newsletterBlocks',
      check() {
        const savedBlocks = state.newsletterBlocks;
        const savedLabel = els.nlIssueLabel.value;
        const savedUrl = els.nlSpanishUrl.value;
        try {
          els.nlIssueLabel.value = '  Probe label ';
          els.nlSpanishUrl.value = ' https://example.com/es ';
          state.newsletterBlocks = [{ id: 't1', type: 'probe', props: { a: 1 } }];
          const snap = readNewsletterContent();
          snap.blocks[0].props.a = 2;
          return snap.issueLabel === 'Probe label' && snap.spanishUrl === 'https://example.com/es'
            && snap.year === new Date().getFullYear()
            && state.newsletterBlocks[0].props.a === 1 && snap.blocks[0].id === 't1' && snap.blocks[0].type === 'probe';
        } finally {
          state.newsletterBlocks = savedBlocks;
          els.nlIssueLabel.value = savedLabel;
          els.nlSpanishUrl.value = savedUrl;
          render();
        }
      },
      description: 'The builder gets a snapshot, so later edits to the live block list cannot change a build in progress.',
    },
    {
      label: 'Newsletter: render() preview maps the Moosend tags and skips test data while lastHtml keeps the raw tags',
      check() {
        const savedTpl = els.template.value;
        try {
          els.template.value = 'lernerRoweNewsletter';
          render();
          const src = els.preview.srcdoc;
          return src.includes('#moosend-preview') && !src.includes('*|ARCHIVE|*') && !src.includes('*|UNSUB|*')
            && state.lastHtml.includes('href="*|ARCHIVE|*"') && state.lastHtml.includes('href="*|UNSUB|*"');
        } finally {
          els.template.value = savedTpl;
          render();
        }
      },
      description: 'The preview points the two Moosend tags at an inert anchor; Copy HTML and View HTML keep the raw tags.',
    },
    {
      label: 'Newsletter: DOM — #newsletterSeg holds #nlIssueLabel and #nlSpanishUrl; #newsletterSeg / #bodyAboveSeg / #testDataSeg visibility follows the selected template',
      check() {
        const tpl = templates[els.template.value];
        const lay = templateFormLayout(tpl, state.calloutEnabled, state.stepsEnabled);
        const hideTest = !state.partnerMode && templateDestination(tpl) === 'moosend';
        return els.newsletterSeg.contains(els.nlIssueLabel) && els.newsletterSeg.contains(els.nlSpanishUrl)
          && els.newsletterSeg.hidden === lay.newsletterSegHidden && els.bodyAboveSeg.hidden === lay.bodyAboveSegHidden
          && els.testDataSeg.hidden === hideTest && testDataToggle.element.hidden === hideTest
          && (!hideTest || (getComputedStyle(els.testDataSeg).display === 'none' && getComputedStyle(testDataToggle.element).display === 'none'));
      },
      description: 'Read-only: the live form segments match what the layout functions say for the template currently selected.',
    },
  ]);

  // --- Section 20e: Newsletter layout — block engine ---
  harnessSection(body, 'Newsletter layout — block engine and section header');
  const nlHdr = (id, label) => ({ id, type: 'sectionHeader', props: { label } });
  const nlHdrBlocks = [nlHdr('x1', 'A'), nlHdr('x2', 'B'), nlHdr('x3', 'C')];
  const nlHdrContent = { ...nlContent, issueLabel: '', spanishUrl: '', blocks: nlHdrBlocks };
  renderPredicateFixtures(body, [
    {
      label: 'Newsletter engine: nlCreateBlock gives the type\'s fresh defaults (two calls do not share props)',
      check() {
        const a = nlCreateBlock('sectionHeader', 'p1');
        const b = nlCreateBlock('sectionHeader', 'p2');
        a.props.label = 'changed';
        return a.id === 'p1' && a.type === 'sectionHeader' && b.props.label === '' && a.props !== b.props;
      },
      description: 'A new block starts from the registry defaults and owns its props.',
    },
    {
      label: 'Newsletter engine: nlMoveBlock / nlRemoveBlock / nlDuplicateBlock return new arrays, respect the edges and never mutate the input',
      check() {
        const src = Object.freeze([nlHdr('m1', 'A'), nlHdr('m2', 'B'), nlHdr('m3', 'C')]);
        const ids = arr => arr.map(b => b.id).join(',');
        const down = nlMoveBlock(src, 0, 1);
        const up = nlMoveBlock(src, 2, -1);
        const edgeUp = nlMoveBlock(src, 0, -1);
        const edgeDown = nlMoveBlock(src, 2, 1);
        const rem = nlRemoveBlock(src, 1);
        const dup = nlDuplicateBlock(src, 1, 'm9');
        return ids(down) === 'm2,m1,m3' && ids(up) === 'm1,m3,m2'
          && ids(edgeUp) === 'm1,m2,m3' && edgeUp !== src && ids(edgeDown) === 'm1,m2,m3' && edgeDown !== src
          && ids(rem) === 'm1,m3' && ids(dup) === 'm1,m2,m9,m3'
          && dup[2].props.label === 'B' && dup[2].props !== src[1].props && dup[2].type === 'sectionHeader'
          && ids(src) === 'm1,m2,m3' && src.length === 3;
      },
      description: 'Pure list operations: swaps stay inside the array, out-of-range moves return an equal copy, duplicate lands at index + 1 with a fresh id and copied props.',
    },
    {
      label: 'Newsletter engine: section header renders the escaped label beside a 12x22 yellow rectangle',
      check() {
        const m = buildNewsletterBlock(nlTpl, nlHdr('h1', 'Tom & <Co>'));
        return m.includes('Tom &amp; &lt;Co&gt;') && !m.includes('<Co>') && m.includes('bgcolor="#FFF200"')
          && m.includes('width="12" height="22"') && m.includes('letter-spacing:3px');
      },
      description: 'The label is escaped and sits next to the 12px by 22px accent rectangle.',
    },
    {
      label: 'Newsletter engine: an empty or whitespace-only section header is omitted',
      check() {
        const blank = nlHdr('e1', '   ');
        const warns = newsletterWarnings(nlTpl, { ...nlContent, blocks: [blank, nlHdr('e2', 'Real')] });
        return buildNewsletterBlock(nlTpl, blank) === '' && buildNewsletterBlock(nlTpl, nlHdr('e3', '')) === ''
          && warns.includes('1 empty section is left out of the email.');
      },
      description: 'Empty headers drop out of the HTML and #warn says how many were left out.',
    },
    {
      label: 'Newsletter engine: blocks render in array order and each is preceded by one 20px gap',
      check() {
        const mj = buildNewsletterMjml(nlTpl, nlHdrContent);
        const a = mj.indexOf('>A</td>'), b = mj.indexOf('>B</td>'), c = mj.indexOf('>C</td>');
        return a > 0 && b > a && c > b && nlCount(mj, 'mj-spacer height="20px"') === 5;
      },
      description: 'Order follows the array; three blocks add three gaps to the nav and footer gaps.',
    },
    {
      label: 'Newsletter engine: a three-header issue compiles with zero MJML warnings',
      check() {
        const r = nlCompile(nlTpl, nlHdrContent);
        return r.errors.length === 0 && r.html.includes('>A</td>') && r.html.includes('>C</td>');
      },
      description: 'The section header builder emits valid MJML.',
    },
    {
      label: 'Newsletter engine: createRichEditor uses the shared toolbar and format whitelist and wires the link button to openLinkModal',
      check() {
        const q = createRichEditor(document.createElement('div'), {});
        return JSON.stringify(q.options.formats) === JSON.stringify(allowedFormats)
          && typeof q.getModule('toolbar').handlers.link === 'function';
      },
      description: 'Per-block editors share the toolbar, whitelist and link modal with the fixed editors.',
    },
    {
      label: 'Newsletter engine: createRichEditor sanitizes its initial HTML',
      check() {
        const q = createRichEditor(document.createElement('div'), { html: '<h1>Hi</h1><p><a href="javascript:alert(1)">x</a></p>' });
        const html = q.root.innerHTML;
        const a = q.root.querySelector('a');
        return !html.includes('<h1') && !html.includes('javascript:') && !!a && a.getAttribute('href') === '#';
      },
      description: 'Mounting through clipboard.convert drops headings and neutralises javascript: links.',
    },
    {
      label: 'Newsletter engine: the Add section picker lists every NEWSLETTER_BLOCK_TYPES entry by label',
      check() {
        const opts = [...els.nlAddType.options].map(o => o.value + '|' + o.textContent).join(',');
        const want = Object.entries(NEWSLETTER_BLOCK_TYPES).map(([k, d]) => k + '|' + d.label).join(',');
        return opts === want && opts.length > 0;
      },
      description: 'The picker is built from the registry, so a new type needs no markup change.',
    },
    {
      label: 'Newsletter engine: renderNewsletterBlockForms renders one card per block, numbered, with Move up disabled on the first and Move down on the last',
      check() {
        const savedBlocks = state.newsletterBlocks;
        const savedSeq = state.nlIdSeq;
        try {
          state.newsletterBlocks = [nlHdr('r1', 'A'), nlHdr('r2', 'B')];
          renderNewsletterBlockForms();
          const cards = els.nlBlocks.querySelectorAll('.nl-block-card');
          const t = i => cards[i].querySelector('.nl-block-title').textContent;
          const act = (i, a) => cards[i].querySelector(`[data-nl-action="${a}"]`);
          return cards.length === 2 && t(0) === '1. Section header' && t(1) === '2. Section header'
            && act(0, 'up').disabled && !act(0, 'down').disabled
            && !act(1, 'up').disabled && act(1, 'down').disabled
            && cards[0].querySelector('input').value === 'A' && els.nlBlocksEmpty.hidden === true;
        } finally {
          state.newsletterBlocks = savedBlocks;
          state.nlIdSeq = savedSeq;
          renderNewsletterBlockForms();
        }
      },
      description: 'Live: the cards mirror the array, numbering and edge buttons included; state is restored afterwards.',
    },
  ]);

  // --- Section 20f: Newsletter layout — article and intro letter ---
  harnessSection(body, 'Newsletter layout — article and intro letter blocks');
  const nlArtProps = (over) => ({ layout: 'imageTop', imageUrl: 'https://cdn.example.com/a.png?x=1&y=2', imageAlt: 'Alt', kicker: 'Kick', headline: 'Head', bodyHtml: '<p>Body <strong>bold</strong></p>', linkStyle: 'button', linkLabel: 'Read', linkUrl: 'https://example.com/r', ...over });
  const nlArt = (over) => buildNewsletterBlock(nlTpl, { id: 'a', type: 'article', props: nlArtProps(over) });
  const nlWarnOf = (blocks) => newsletterWarnings(nlTpl, { ...nlContent, blocks });
  renderPredicateFixtures(body, [
    {
      label: 'Newsletter blocks: image-top article uses a 598x336 image above the text',
      check() {
        const m = nlArt({});
        return m.includes('width="598" height="336"') && m.includes('&amp;y=2') && !m.includes('x=1&y=2')
          && m.indexOf('<img') > 0 && m.indexOf('<img') < m.indexOf('>Head<');
      },
      description: 'The image fills the card width at 598 by 336 with an escaped src, ahead of the headline.',
    },
    {
      label: 'Newsletter blocks: image-left article puts the 268x179 image column first; image-right puts it second',
      check() {
        const l = nlArt({ layout: 'imageLeft' });
        const r = nlArt({ layout: 'imageRight' });
        return l.includes('width="268" height="179"') && r.includes('width="268" height="179"')
          && l.indexOf('<img') < l.indexOf('>Head<') && r.indexOf('<img') > r.indexOf('>Head<');
      },
      description: 'Column order flips with the layout; both use the 268 by 179 image.',
    },
    {
      label: 'Newsletter blocks: compact article emits no image and no placeholder',
      check() {
        const m = nlArt({ layout: 'compact' });
        return !m.includes('<img') && !m.includes('dashed') && !m.includes('&times;') && m.includes('>Head<');
      },
      description: 'Compact is text only, even when an image URL is still set.',
    },
    {
      label: 'Newsletter blocks: an empty image URL renders the dashed placeholder at the block\'s size (598x336, 268x179, 598x337)',
      check() {
        const top = nlArt({ imageUrl: '' });
        const left = nlArt({ layout: 'imageLeft', imageUrl: '' });
        const intro = buildNewsletterBlock(nlTpl, { id: 'i', type: 'introLetter', props: { headline: 'H' } });
        return top.includes('width="598"') && top.includes('height:332px') && top.includes('2px dashed #9A968E')
          && top.includes('#DAD7D0') && !top.includes('<img')
          && left.includes('width="268"') && left.includes('height:175px') && !left.includes('<img')
          && intro.includes('width="598"') && intro.includes('height:333px') && !intro.includes('<img');
      },
      description: 'No URL gives a gray dashed box sized like the real image (height minus the 4px border).',
    },
    {
      label: 'Newsletter blocks: empty kicker, headline and body each drop out; the block stays while any text field is set',
      check() {
        const noKick = nlArt({ kicker: '' });
        const noHead = nlArt({ headline: '' });
        const noBody = nlArt({ bodyHtml: '<p><br></p>' });
        const onlyKick = nlArt({ headline: '', bodyHtml: '', linkLabel: '', kicker: 'K' });
        const none = nlArt({ kicker: '', headline: '', bodyHtml: '', linkLabel: '' });
        return !noKick.includes('letter-spacing="2px"') && noKick.includes('>Head<')
          && !noHead.includes('font-size="22px"') && noHead.includes('>Kick<')
          && !noBody.includes('bold') && noBody.includes('>Head<')
          && onlyKick.includes('>K<') && none === '';
      },
      description: 'Each text part is optional; the block disappears only when every text field is empty.',
    },
    {
      label: 'Newsletter blocks: a button renders only with both label and URL, left-aligned, yellow with black text',
      check() {
        const labelOnly = nlArt({ linkUrl: '' });
        const urlOnly = nlArt({ linkLabel: '' });
        const both = nlArt({});
        return !labelOnly.includes('<mj-button') && !urlOnly.includes('<mj-button')
          && both.includes('<mj-button') && both.includes('align="left"')
          && both.includes('background-color="#FFF200" color="#000000"')
          && both.includes('Read');
      },
      description: 'A button needs both fields; it is left-aligned with the template\'s yellow and black.',
    },
    {
      label: 'Newsletter blocks: text-link style renders a bold underlined link with an arrow instead of a button',
      check() {
        const m = nlArt({ linkStyle: 'link' });
        return !m.includes('<mj-button') && m.includes('font-weight:700;text-decoration:underline;')
          && m.includes('Read&nbsp;&rarr;') && m.includes('href="https://example.com/r"')
          && nlArt({ linkStyle: 'link', linkUrl: '' }).includes('&rarr;') === false;
      },
      description: 'The link style swaps the button for an inline bold underlined link with an arrow.',
    },
    {
      label: 'Newsletter blocks: link URLs are sanitized (javascript: becomes #), Moosend tags and bare phones pass (tel:)',
      check() {
        const js = nlArt({ linkUrl: 'javascript:alert(1)' });
        const tag = nlArt({ linkUrl: '*|ARCHIVE|*' });
        const tel = nlArt({ linkUrl: '555-123-4567' });
        const telLink = nlArt({ linkStyle: 'link', linkUrl: '555-123-4567' });
        return js.includes('href="#"') && !js.includes('javascript:')
          && tag.includes('href="*|ARCHIVE|*"')
          && tel.includes('href="tel:5551234567"') && tel.includes('target="_self"')
          && telLink.includes('href="tel:5551234567"') && !telLink.includes('target="_blank"');
      },
      description: 'Every link goes through nlHref; phones become tel: and open in the same tab.',
    },
    {
      label: 'Newsletter blocks: intro letter renders the 598x337 hero, eyebrow, 30px headline and both paragraphs in order',
      check() {
        const m = buildNewsletterBlock(nlTpl, { id: 'i', type: 'introLetter', props: { heroUrl: 'https://cdn.example.com/h.png', eyebrow: 'Eyebrow', headline: 'Headline', para1Html: '<p>First para</p>', para2Html: '<p>Second para</p>' } });
        const at = t => m.indexOf(t);
        return m.includes('width="598" height="337"') && m.includes('font-size="30px"')
          && at('<img') > 0 && at('<img') < at('>Eyebrow<') && at('>Eyebrow<') < at('>Headline<')
          && at('>Headline<') < at('First para') && at('First para') < at('Second para');
      },
      description: 'Hero first, then eyebrow, headline and the two paragraphs.',
    },
    {
      label: 'Newsletter blocks: all text is escaped and rich bodies go through richTextToMjText with ink links',
      check() {
        const probe = '<b>"Tom & \'Co\'</b>';
        const m = nlArt({ kicker: probe, headline: probe, bodyHtml: '<p><a href="https://x.test">x</a></p>' });
        return !m.includes('<b>"Tom') && m.includes('&lt;b&gt;') && m.includes('&amp;') && m.includes('&quot;')
          && m.includes('color:#000000');
      },
      description: 'Marketer text is escaped; rich-body links take the ink color.',
    },
    {
      label: 'Newsletter blocks: buildCtaBlock emits align after padding only when opts.align is set',
      check() {
        const cta = { on: true, text: 'Go', href: 'https://example.com', isPhone: false, microcopyHtml: '' };
        const def = buildCtaBlock(cta, nlTpl);
        const two = buildCtaBlock(cta, nlTpl, {});
        const al = buildCtaBlock(cta, nlTpl, { align: 'left' });
        return !def.includes('align=') && def === two && /padding="[^"]*" align="left">/.test(al);
      },
      description: 'Two-argument callers are unchanged; align appears right after padding when requested.',
    },
    {
      label: 'Newsletter blocks: newsletterWarnings counts blocks with no image (1 vs 2, singular and plural) and skips compact and empty blocks',
      check() {
        const mk = (type, props) => ({ id: 'w', type, props });
        const noImg = mk('article', nlArtProps({ imageUrl: '' }));
        const one = nlWarnOf([noImg]);
        const two = nlWarnOf([noImg, mk('introLetter', { headline: 'H' })]);
        const skip = nlWarnOf([mk('article', nlArtProps({ layout: 'compact', imageUrl: '' })), mk('article', nlArtProps({ imageUrl: '', kicker: '', headline: '', bodyHtml: '', linkLabel: '' })), mk('article', nlArtProps({}))]);
        return one.includes('1 block has no image — it shows a placeholder in the preview and the copied HTML.')
          && two.includes('2 blocks have no image — they show a placeholder in the preview and the copied HTML.')
          && !skip.some(w => w.includes('no image —'));
      },
      description: 'The non-blocking warning counts rendered blocks that show a placeholder.',
    },
    {
      label: 'Newsletter blocks: renderNewsletterBlockForms mounts one editor per rich field and drops them on removal',
      check() {
        const savedBlocks = state.newsletterBlocks;
        const savedSeq = state.nlIdSeq;
        const total = () => [...nlEditors.values()].reduce((n, l) => n + l.length, 0);
        try {
          state.newsletterBlocks = [nlCreateBlock('article', 'q1'), nlCreateBlock('introLetter', 'q2')];
          renderNewsletterBlockForms();
          const before = total();
          state.newsletterBlocks = nlRemoveBlock(state.newsletterBlocks, 0);
          renderNewsletterBlockForms();
          return before === 3 && total() === 2 && nlEditors.size === 1;
        } finally {
          state.newsletterBlocks = savedBlocks;
          state.nlIdSeq = savedSeq;
          renderNewsletterBlockForms();
        }
      },
      description: 'Live: the article has one rich field and the intro letter two; removing a card drops its editors.',
    },
  ]);

  // --- Section 20g: Newsletter layout — builder contract ---
  harnessSection(body, 'Newsletter layout — builder contract');
  const nlcTpl = templates.lernerRoweNewsletter;
  const nlcBlock = (type, props, id) => ({ id, type, props: { ...NEWSLETTER_BLOCK_TYPES[type].defaults(), ...props } });
  const nlcIssue = () => [
    nlcBlock('sectionHeader', { label: 'NlcHdrA' }, 'c1'),
    nlcBlock('introLetter', { eyebrow: 'NlcEyebrow', headline: 'NlcIntro', para1Html: '<p>NlcP1 <a href="*|FNAME|*">tag link</a></p>', para2Html: '<p>NlcP2</p>', heroUrl: '' }, 'c2'),
    nlcBlock('article', { layout: 'imageTop', headline: 'NlcTop', imageUrl: 'https://cdn.example.com/top.png' }, 'c3'),
    nlcBlock('article', { layout: 'imageLeft', headline: 'NlcLeft', imageUrl: '' }, 'c4'),
    nlcBlock('article', { layout: 'imageRight', headline: 'NlcRight', imageUrl: '' }, 'c5'),
    nlcBlock('article', { layout: 'compact', headline: 'NlcCompact', linkStyle: 'link', linkLabel: 'NlcLink', linkUrl: '*|ARCHIVE|*' }, 'c6'),
    nlcBlock('sectionHeader', { label: 'NlcHdrB' }, 'c7'),
    nlcBlock('statStrip', { stat1Number: 'NlcS1', stat1Label: 'one', stat2Number: 'NlcS2', stat2Label: 'two', stat3Number: 'NlcS3', stat3Label: 'three' }, 'k1'),
    nlcBlock('promoBand', { imageMode: 'image', imageUrl: '', headline: 'NlcPromo', line: 'x', buttonLabel: 'Go', buttonUrl: 'https://x.test' }, 'k2'),
    nlcBlock('ctaBand', { headline: 'NlcCta', buttonLabel: 'Call', buttonUrl: '844-977-1900' }, 'k3'),
    nlcBlock('socialRow', { headline: 'NlcSocial' }, 'k4'),
    nlcBlock('trustBand', { tagline: 'NlcTrust', proof1: 'NlcProofA', proof2: 'NlcProofB', buttonLabel: 'NlcTrustBtn', buttonUrl: 'https://x.test/t' }, 'k5'),
  ];
  const nlcContent = (blocks = nlcIssue(), extra = {}) => ({ preheader: 'NlcPre', promoJsonLd: '', issueLabel: 'NlcIssue', spanishUrl: 'https://example.com/es', year: 2026, blocks, ...extra });
  const nlcMjml = (c = nlcContent()) => buildNewsletterMjml(nlcTpl, c);
  const compileNl = (c = nlcContent()) => mjml2html(nlcMjml(c), { validationLevel: 'soft' });
  const nlcOrder = (str, needles) => needles.every(n => str.includes(n)) && needles.every((n, i) => i === 0 || str.indexOf(needles[i - 1]) < str.indexOf(n));
  const nlcCount = (str, needle) => str.split(needle).length - 1;
  renderPredicateFixtures(body, [
    {
      label: 'Contract: ordering — a mixed issue renders blocks in array order, and reversing the array reverses the output',
      check() {
        const names = ['NlcHdrA', 'NlcIntro', 'NlcTop', 'NlcLeft', 'NlcRight', 'NlcCompact', 'NlcHdrB', 'NlcS1', 'NlcPromo', 'NlcCta', 'NlcSocial', 'NlcTrust'];
        const fwd = nlcMjml();
        const rev = nlcMjml(nlcContent(nlcIssue().reverse()));
        return nlcOrder(fwd, names) && nlcOrder(rev, names.slice().reverse());
      },
      description: 'Blocks render in array order; reversing the array reverses the MJML.',
    },
    {
      label: 'Contract: empty-block omission — an all-empty block of every type leaves no card and no extra gap',
      check() {
        const base = nlcMjml();
        const empties = Object.keys(NEWSLETTER_BLOCK_TYPES).map((t, i) => nlcBlock(t, {}, 'e' + i));
        const blocks = nlcIssue();
        blocks.splice(2, 0, ...empties);
        blocks.push(...empties);
        const withEmpties = nlcMjml(nlcContent(blocks));
        return empties.length >= 3 && withEmpties === base && nlcCount(withEmpties, '<mj-spacer') === nlcCount(base, '<mj-spacer');
      },
      description: 'Empty blocks of every registered type produce byte-identical MJML, so no card and no spacer is left behind.',
    },
    {
      label: 'Contract: empty-block omission — a block with only a headline keeps the card and drops kicker, body and link',
      check() {
        const m = nlcMjml(nlcContent([nlcBlock('article', { layout: 'compact', headline: 'NlcOnly' }, 'o1')]));
        const full = nlcMjml(nlcContent([nlcBlock('article', { layout: 'compact', headline: 'NlcOnly', kicker: 'NlcKick', bodyHtml: '<p>NlcBody</p>', linkLabel: 'NlcBtn', linkUrl: 'https://example.com/b' }, 'o2')]));
        return m.includes('NlcOnly') && m.includes('mj-wrapper') && !m.includes('NlcKick') && !m.includes('NlcBody') && !m.includes('NlcBtn') && !m.includes('example.com/b')
          && full.includes('NlcKick') && full.includes('NlcBody') && full.includes('NlcBtn');
      },
      description: 'A partially filled block keeps its card and only the filled parts; the same block with every field filled shows them all.',
    },
    {
      label: 'Contract: escaping — every plain-text field and the issue label are HTML-escaped',
      check() {
        const probe = '<x>"&' + "'";
        const esc = '&lt;x&gt;&quot;&amp;&#39;';
        const bad = [];
        for (const [type, def] of Object.entries(NEWSLETTER_BLOCK_TYPES)) {
          const urls = {};
          for (const fld of def.fields) if (fld.kind === 'url') urls[fld.key] = 'https://example.com/u';
          for (const key of def.textFields.filter(k => !k.endsWith('Html'))) {
            const m = nlcMjml(nlcContent([nlcBlock(type, { ...urls, [key]: probe }, 'p')], { issueLabel: '', spanishUrl: '' }));
            if (!m.includes(esc) || m.includes('<x>')) bad.push(type + '.' + key);
          }
        }
        const lm = nlcMjml(nlcContent([], { issueLabel: probe }));
        if (!lm.includes(esc) || lm.includes('<x>')) bad.push('issueLabel');
        return bad.length === 0;
      },
      description: 'Each registered plain-text field (and the wrapper issue label) renders escaped and never as raw markup. A FAIL means a builder interpolates a text prop without escapeHtml.',
    },
    {
      label: 'Contract: escaping — rich fields keep bold, italic, lists and links',
      check() {
        const rich = '<p><strong>NlcBold</strong> <em>NlcItal</em></p><ul><li>NlcItem</li></ul><p><a href="https://example.com/r">NlcRichLink</a></p>';
        const m = nlcMjml(nlcContent([nlcBlock('article', { layout: 'compact', headline: 'H', bodyHtml: rich }, 'r1')]));
        return m.includes('NlcBold') && /<(strong|b)\b/.test(m) && /<(em|i)\b/.test(m) && m.includes('<li') && m.includes('href="https://example.com/r"') && m.includes('NlcRichLink');
      },
      description: 'Rich body HTML is converted, not escaped: inline emphasis, list items and links survive.',
    },
    {
      label: 'Contract: Moosend tags — *|ARCHIVE|*, *|UNSUB|* and a *|FNAME|* body link survive mjml2html unchanged',
      check() {
        const h = compileNl().html;
        return nlcCount(h, 'href="*|ARCHIVE|*"') === 2 && nlcCount(h, 'href="*|UNSUB|*"') === 1 && nlcCount(h, 'href="*|FNAME|*"') === 1;
      },
      description: 'The utility-row and compact-link archive tags, the footer unsubscribe tag and a body-link merge tag all reach the compiled HTML as raw hrefs.',
    },
    {
      label: 'Contract: Moosend tags — moosendPreviewLinks maps only the two wrapper tags; *|FNAME|* stays',
      check() {
        const h = compileNl().html;
        const p = moosendPreviewLinks(h + ' *|ARCHIVE|* text');
        return nlcCount(p, 'href="#moosend-preview"') === 3 && !p.includes('href="*|ARCHIVE|*"') && !p.includes('href="*|UNSUB|*"')
          && nlcCount(p, 'href="*|FNAME|*"') === 1 && p.endsWith(' *|ARCHIVE|* text');
      },
      description: 'The preview mapping rewrites exact ARCHIVE and UNSUB hrefs only; other merge tags and non-href text are untouched.',
    },
    {
      label: 'Contract: placeholders — each empty image slot renders its dashed placeholder at size and the count equals newsletterWarnings',
      check() {
        const c = nlcContent();
        const h = compileNl(c).html;
        const dashed = nlcCount(h, '2px dashed #9A968E');
        const mast = isPlaceholderAsset(nlcTpl.newsletter.logoUrl) ? 1 : 0;
        const accent = nlcCount(h, '2px dashed ' + nlcTpl.newsletter.colors.accent);
        const m = nlcMjml(c);
        const w = newsletterWarnings(nlcTpl, c).find(x => x.includes('no image')) || '';
        return dashed === 4 && accent === mast && w.startsWith('4 blocks have no image')
          && nlcCount(m, 'width="598" style="width:100%;max-width:598px;') === 2 && nlcCount(m, 'width="268" style="width:100%;max-width:268px;') === 2;
      },
      description: 'Intro letter, promo band, image-left and image-right with no URL each render a dashed placeholder (the https image-top block does not), and the warning count equals the placeholder count.',
    },
    {
      label: 'Contract: purity — buildNewsletterMjml does not mutate content and is deterministic',
      check() {
        const deepFreeze = (o) => { Object.values(o).forEach(v => { if (v && typeof v === 'object') deepFreeze(v); }); return Object.freeze(o); };
        const c = deepFreeze(nlcContent());
        const snap = JSON.stringify(c);
        let a, b;
        try { a = nlcMjml(c); b = nlcMjml(c); } catch (e) { return false; }
        return a === b && JSON.stringify(c) === snap && a === nlcMjml(nlcContent());
      },
      description: 'A deep-frozen content object builds twice to identical strings (a mutation would throw in strict module code) and matches a fresh equal content.',
    },
    {
      label: 'Contract: full issue compiles with zero MJML errors',
      check() {
        const r = compileNl();
        return Array.isArray(r.errors) && r.errors.length === 0 && r.html.length > 1000;
      },
      description: 'The mixed issue compiles under soft validation with an empty errors list.',
    },
    {
      label: 'Contract: no SendGrid tokens — the compiled issue contains no {{ and no {{{unsubscribe}}}',
      check() {
        const h = compileNl().html;
        return !h.includes('{{') && !h.includes('{{{unsubscribe}}}');
      },
      description: 'A Moosend issue must never carry a Handlebars token; SendGrid-only tokens belong to the other templates.',
    },
    {
      label: 'Contract: registry — no rich field is conditionally shown (covers FIND-SPRINT-016-13)',
      check() {
        return Object.values(NEWSLETTER_BLOCK_TYPES).every(def => def.fields.every(f => f.kind !== 'rich' || !f.showWhen));
      },
      description: 'Rich fields are sanitized when their editor mounts, so a showWhen-hidden rich field would keep unsanitized HTML. No registry entry may put showWhen on a rich field.',
    },
  ]);

  // --- Section 20h: Newsletter layout — stat strip and promo band ---
  harnessSection(body, 'Newsletter layout — stat strip and promo band');
  const nlsStat = (props) => buildNewsletterBlock(nlcTpl, nlcBlock('statStrip', props, 's'));
  const nlsPromo = (props) => buildNewsletterBlock(nlcTpl, nlcBlock('promoBand', props, 'p'));
  const nlsFull = { stat1Number: 'S1num', stat1Label: 'S1lab', stat2Number: 'S2num', stat2Label: 'S2lab', stat3Number: 'S3num', stat3Label: 'S3lab' };
  renderPredicateFixtures(body, [
    {
      label: 'Newsletter stat strip: three filled stats render three mj-columns at 33.33% inside one mj-group, escaped',
      check() {
        const m = nlsStat({ ...nlsFull, stat2Number: '<b>&' });
        return nlcCount(m, '<mj-group>') === 1 && nlcCount(m, '<mj-column ') === 3 && nlcCount(m, 'width="33.33%"') === 3
          && m.includes('&lt;b&gt;&amp;') && !m.includes('<b>') && nlcOrder(m, ['S1num', 'S1lab', '&lt;b&gt;&amp;', 'S2lab', 'S3num', 'S3lab'])
          && m.includes('padding="0 7px 0 0"') && m.includes('padding="0 3px"') && m.includes('padding="0 0 0 7px"');
      },
      description: 'Three stats share one mj-group at a third of the width each, with positional padding for the gaps; text is escaped.',
    },
    {
      label: 'Newsletter stat strip: an all-empty pair is dropped and the rest share the width (2 → 50%, 1 → 100%)',
      check() {
        const two = nlsStat({ ...nlsFull, stat2Number: '  ', stat2Label: '' });
        const one = nlsStat({ stat3Number: 'Only', stat3Label: '' });
        const half = nlsStat({ stat1Number: 'A', stat1Label: '', stat2Number: '', stat2Label: 'B' });
        return nlcCount(two, '<mj-column ') === 2 && nlcCount(two, 'width="50%"') === 2 && !two.includes('S2num') && two.includes('S3num')
          && nlcCount(one, '<mj-column ') === 1 && nlcCount(one, 'width="100%"') === 1 && one.includes('Only') && !one.includes('nl-stat-label')
          && nlcCount(half, 'nl-stat-num') === 1 && nlcCount(half, 'nl-stat-label') === 1;
      },
      description: 'A pair with both parts empty disappears; a pair with one part keeps only that part.',
    },
    {
      label: 'Newsletter stat strip: an all-empty strip is omitted',
      check() {
        return nlsStat({}) === '' && nlsStat({ stat1Number: ' ', stat2Label: '  ' }) === ''
          && !nlcMjml(nlcContent([nlcBlock('statStrip', {}, 'z')])).includes('<mj-group>');
      },
      description: 'No stat text means no card, no mj-group and no spacer.',
    },
    {
      label: 'Newsletter stat strip: cards carry the white fill, 1px #E5E5E5 sides and 4px #FFF200 top',
      check() {
        const m = nlsStat(nlsFull);
        return nlcCount(m, 'inner-background-color="#ffffff"') === 3 && nlcCount(m, 'inner-border-top="4px solid #FFF200"') === 3
          && nlcCount(m, 'inner-border-left="1px solid #E5E5E5"') === 3 && nlcCount(m, 'inner-border-right="1px solid #E5E5E5"') === 3
          && nlcCount(m, 'inner-border-bottom="1px solid #E5E5E5"') === 3;
      },
      description: 'Each stat column draws its own card through inner-* attributes.',
    },
    {
      label: 'Newsletter stat strip: mj-group keeps the stat columns at their inline percentage width on mobile and compiles with zero MJML warnings',
      check() {
        const r = compileNl(nlcContent([nlcBlock('statStrip', nlsFull, 'g')]));
        const h = r.html;
        const cols = h.match(/class="mj-column-per-33-33 mj-outlook-group-fix" style="[^"]*width:33\.33%;"/g) || [];
        const at = h.indexOf('class="mj-column-per-33-33');
        const grp = /class="mj-column-per-100 mj-outlook-group-fix" style="[^"]*display:inline-block;width:100%;/.test(h.slice(Math.max(0, at - 400), at));
        return Array.isArray(r.errors) && r.errors.length === 0 && cols.length === 3 && grp && h.includes('.mj-outlook-group-fix { width:100% !important; }')
          && h.includes('@media only screen and (min-width:480px)') && h.includes('border-top:4px solid #FFF200');
      },
      description: 'Compiled columns carry an inline width:33.33% inside a group wrapper, and the stacking rule only applies from 480px up, so they do not stack on phones. A FAIL means MJML changed its group markup.',
    },
    {
      label: 'Newsletter stat strip: the 480px media rule steps .nl-stat-num down to 20px',
      check() {
        const m = nlcMjml(nlcContent([nlcBlock('statStrip', nlsFull, 'm')]));
        const rule = (m.match(/@media only screen and \(max-width:480px\) \{[^\n]*\}/) || [''])[0];
        return /\.nl-stat-num div \{ font-size: 20px !important; \}/.test(rule) && /\.nl-stat-label div \{ font-size: 9px !important;/.test(rule)
          && m.includes('css-class="nl-stat-num"') && m.includes('font-size="30px"');
      },
      description: 'Desktop keeps 30px; the mobile rule steps the number down by class.',
    },
    {
      label: 'Newsletter promo band: with image renders the 598x199 slot under the yellow top border; empty URL renders the placeholder',
      check() {
        const real = nlsPromo({ imageUrl: 'https://cdn.example.com/p.png', headline: 'PromoH' });
        const empty = nlsPromo({ imageUrl: '', headline: 'PromoH' });
        return real.includes('border-top="4px solid #FFF200"') && real.includes('width="598" height="199"') && real.includes('cdn.example.com/p.png') && !real.includes('2px dashed')
          && nlcOrder(real, ['border-top="4px solid #FFF200"', '<img', '>PromoH<'])
          && empty.includes('2px dashed #9A968E') && empty.includes('Promo image 598&times;199') && nlcOrder(empty, ['border-top', 'Promo image', '>PromoH<']);
      },
      description: 'The image sits first inside the top-bordered wrapper; an empty URL shows the labelled dashed placeholder at the same size.',
    },
    {
      label: 'Newsletter promo band: no-image mode renders no slot and is not counted by the image warning',
      check() {
        const none = nlsPromo({ imageMode: 'none', headline: 'PromoH', imageUrl: '' });
        const wOf = (mode) => newsletterWarnings(nlcTpl, nlcContent([{ id: 'w', type: 'promoBand', props: { imageMode: mode, imageUrl: '', headline: 'H' } }])).filter(x => x.includes('no image'));
        return !none.includes('<img') && !none.includes('dashed') && !none.includes('Promo image') && none.includes('>PromoH<') && none.includes('border-top="4px solid #FFF200"')
          && wOf('none').length === 0 && wOf('image').length === 1 && wOf('image')[0].startsWith('1 block has no image');
      },
      description: 'With the image setting off nothing image-related renders and the warning stays quiet; with it on and an empty URL the block is counted.',
    },
    {
      label: 'Newsletter promo band: empty headline, line or button drop out; button needs label and URL; all-empty band omitted',
      check() {
        const only = nlsPromo({ imageMode: 'none', line: 'OnlyLine' });
        const lbl = nlsPromo({ imageMode: 'none', headline: 'H', buttonLabel: 'Go', buttonUrl: '' });
        const url = nlsPromo({ imageMode: 'none', headline: 'H', buttonLabel: '', buttonUrl: 'https://x.test' });
        const both = nlsPromo({ imageMode: 'none', headline: 'H', buttonLabel: 'Go', buttonUrl: 'https://x.test' });
        return only.includes('OnlyLine') && !only.includes('font-size="24px"') && !only.includes('mj-button')
          && !lbl.includes('mj-button') && !lbl.includes('>Go<') && !url.includes('mj-button') && !url.includes('x.test')
          && both.includes('mj-button') && both.includes('href="https://x.test"')
          && nlsPromo({}) === '' && nlsPromo({ imageMode: 'none' }) === '' && nlsPromo({ imageMode: 'image', imageUrl: 'https://cdn.example.com/p.png' }) === '';
      },
      description: 'Only filled parts render; the button needs both label and URL; a band with no text (even with an image URL) is left out.',
    },
  ]);

  // --- Section 20i: Newsletter layout — bands ---
  harnessSection(body, 'Newsletter layout — CTA band, social row and trust band');
  const nlbCta = (props) => buildNewsletterBlock(nlcTpl, nlcBlock('ctaBand', props, 'cta'));
  const nlbSocial = (props, tpl = nlcTpl) => buildNewsletterBlock(tpl, nlcBlock('socialRow', props, 'soc'));
  const nlbTrust = (props) => buildNewsletterBlock(nlcTpl, nlcBlock('trustBand', props, 'tr'));
  const nlbRealIcons = { ...nlcTpl, newsletter: { ...nlcTpl.newsletter, social: nlcTpl.newsletter.social.map(s => ({ ...s, iconUrl: 'https://cdn.example.com/i-' + s.placeholder + '.png' })) } };
  const nlbTrustFull = { tagline: 'TrustTag', proof1: 'ProofOne', proof2: 'ProofTwo', buttonLabel: 'TrustBtn', buttonUrl: 'https://x.test/t' };
  renderPredicateFixtures(body, [
    {
      label: 'Newsletter bands: CTA band is a #FFF200 section with a centered white button and black text',
      check() {
        const m = nlbCta({ headline: 'CtaH', line: 'CtaL', buttonLabel: 'CtaBtn', buttonUrl: 'https://x.test/c' });
        const btn = (m.match(/<mj-button[^>]*>/) || [''])[0];
        return m.includes('<mj-section padding="40px 30px" background-color="#FFF200"') && btn.includes('background-color="#ffffff" color="#000000"') && !btn.includes('align=')
          && nlcOrder(m, ['>CtaH<', '>CtaL<', '<mj-button', 'CtaBtn']) && nlcCount(m, 'align="center"') === 2;
      },
      description: 'The band fills with the accent yellow; the button overrides to white with black text and takes no align attribute so it centers.',
    },
    {
      label: 'Newsletter bands: CTA band drops empty parts; a bare phone button URL becomes tel:',
      check() {
        const only = nlbCta({ headline: 'OnlyH' });
        const lbl = nlbCta({ headline: 'H', buttonLabel: 'Go', buttonUrl: '' });
        const phone = nlbCta({ headline: 'H', buttonLabel: 'Call', buttonUrl: '844-977-1900' });
        return only.includes('OnlyH') && !only.includes('mj-button') && !only.includes('font-size="17px"')
          && !lbl.includes('mj-button') && phone.includes('href="tel:8449771900"') && nlbCta({}) === '' && nlbCta({ buttonLabel: ' ' }) === '';
      },
      description: 'Only filled parts render; the button needs label and URL; a phone number turns into a tel: link; an empty band is omitted.',
    },
    {
      label: 'Newsletter bands: social row renders 7 linked icons in config order with round placeholders while REPLACE_',
      check() {
        const m = nlbSocial({ headline: 'SocH', line: 'SocL' });
        const labels = ['>f<', '>yt<', '>ig<', '>tt<', '>in<', '>X<', '>www<'];
        return nlcCount(m, 'border-radius:50%') === 7 && nlcCount(m, '<td style="padding:0 2px;">') === 7 && nlcCount(m, 'href="https://lernerandrowe.com"') === 7
          && nlcOrder(m, labels) && nlcCount(m, '2px solid #000000') === 7 && nlcCount(m, 'width="40"') === 7 && !m.includes('2px dashed') && m.includes('width="308px"')
          && nlcTpl.newsletter.social.length === 7 && nlcTpl.newsletter.social.every(x => x.label && x.url && x.iconUrl.startsWith('REPLACE_') && x.placeholder);
      },
      description: 'Seven round black placeholders with yellow letters f, yt, ig, tt, in, X, www, each linked from config.',
    },
    {
      label: 'Newsletter bands: a real icon URL renders an <img> 40x40 instead of the placeholder',
      check() {
        const m = nlbSocial({ headline: 'SocH' }, nlbRealIcons);
        return nlcCount(m, '<img') === 7 && nlcCount(m, 'width="40" height="40"') === 7 && !m.includes('border-radius:50%') && m.includes('src="https://cdn.example.com/i-www.png"')
          && m.includes('alt="Facebook"') && nlcOrder(m, ['i-f.png', 'i-yt.png', 'i-ig.png', 'i-tt.png', 'i-in.png', 'i-X.png', 'i-www.png']);
      },
      description: 'A hosted iconUrl renders the escaped img at 40x40 with the label as alt text.',
    },
    {
      label: 'Newsletter bands: social headline and line are escaped; an all-empty social row is omitted',
      check() {
        const m = nlbSocial({ headline: '<b>&', line: '<i>"' });
        return m.includes('&lt;b&gt;&amp;') && m.includes('&lt;i&gt;&quot;') && !m.includes('<b>') && !m.includes('<i>')
          && nlbSocial({}) === '' && nlbSocial({ headline: '  ' }) === '' && !nlcMjml(nlcContent([nlcBlock('socialRow', {}, 'z')])).includes('border-radius:50%');
      },
      description: 'Marketer text is escaped; with no text the row (and its icons) is left out entirely.',
    },
    {
      label: 'Newsletter bands: trust band is a #000306 wrapper with a white tagline, yellow dashes over each proof, a yellow button and the fixed tel: phone line',
      check() {
        const m = nlbTrust(nlbTrustFull);
        return m.includes('<mj-wrapper padding="36px 24px 32px 24px" background-color="#000306"') && m.includes('color="#ffffff">TrustTag<')
          && nlcCount(m, 'bgcolor="#FFF200"') === 2 && nlcOrder(m, ['TrustTag', 'bgcolor="#FFF200"', 'ProofOne', 'ProofTwo', '<mj-button', 'TrustBtn', 'Call '])
          && m.includes('background-color="#FFF200" color="#000000"') && m.includes('href="tel:8449771900"')
          && m.includes('color:#ffffff;font-weight:700;text-decoration:none;">844-977-1900</a>, 24 hours ' + 'a day') && nlcCount(m, 'width="50%"') === 2;
      },
      description: 'Black band, white tagline, two proofs each under a yellow dash, the yellow button and the fixed white bold phone line.',
    },
    {
      label: 'Newsletter bands: trust band with one proof uses one full-width column; with none, no proof section',
      check() {
        const one = nlbTrust({ ...nlbTrustFull, proof1: '', proof2: 'OnlyProof' });
        const none = nlbTrust({ tagline: 'T' });
        return nlcCount(one, '<mj-column') === 4 && nlcCount(one, 'width="100%"') === 1 && !one.includes('width="50%"') && nlcCount(one, 'bgcolor="#FFF200"') === 1 && one.includes('OnlyProof')
          && !none.includes('bgcolor="#FFF200"') && !none.includes('padding="18px 0 4px 0"') && !none.includes('mj-button') && none.includes('24 hours a day') && nlbTrust({}) === '';
      },
      description: 'One proof takes the full width; no proofs means no dash section; the phone line stays; an empty band is omitted.',
    },
    {
      label: 'Newsletter bands: newsletterWarnings adds the social icon line only when a social row renders',
      check() {
        const w = (blocks, tpl = nlcTpl) => newsletterWarnings(tpl, nlcContent(blocks)).filter(x => x.includes('social icon'));
        const withRow = w([nlcBlock('socialRow', { headline: 'H' }, 'w1')]);
        const emptyRow = w([nlcBlock('socialRow', {}, 'w2')]);
        const noRow = w([nlcBlock('ctaBand', { headline: 'H' }, 'w3')]);
        const real = w([nlcBlock('socialRow', { headline: 'H' }, 'w4')], nlbRealIcons);
        return withRow.length === 1 && withRow[0].startsWith('7 social icons are placeholders') && emptyRow.length === 0 && noRow.length === 0 && real.length === 0;
      },
      description: 'No line without a rendered social row or when every icon is real; a 7-icon line with one.',
    },
    {
      label: 'Newsletter bands: the full Direction C issue (every block type) compiles with zero MJML warnings',
      check() {
        const types = ['introLetter', 'sectionHeader', 'article', 'statStrip', 'sectionHeader', 'article', 'article', 'article', 'article', 'promoBand', 'ctaBand', 'socialRow', 'trustBand'];
        const layouts = { 2: 'imageTop', 5: 'imageTop', 6: 'imageLeft', 7: 'imageRight', 8: 'compact' };
        const blocks = types.map((t, i) => {
          const base = t === 'article' ? { layout: layouts[i], headline: 'Art' + i } : t === 'sectionHeader' ? { label: 'Hdr' + i } : t === 'statStrip' ? { stat1Number: '1', stat1Label: 'a', stat2Number: '2', stat2Label: 'b', stat3Number: '3', stat3Label: 'c' }
            : t === 'introLetter' ? { headline: 'Intro', para1Html: '<p>x</p>' } : t === 'trustBand' ? nlbTrustFull : t === 'socialRow' ? { headline: 'Soc', line: 'l' } : { headline: 'H', line: 'l', buttonLabel: 'Go', buttonUrl: 'https://x.test' };
          return nlcBlock(t, base, 'f' + i);
        });
        const r = compileNl(nlcContent(blocks));
        const m = nlcMjml(nlcContent(blocks));
        return Array.isArray(r.errors) && r.errors.length === 0 && Object.keys(NEWSLETTER_BLOCK_TYPES).every(t => types.includes(t))
          && nlcOrder(m, ['Intro', 'Hdr1', 'Art2', 'Hdr4', 'Art5', 'Art6', 'Art7', 'Art8', '>H<', 'Soc', 'TrustTag']);
      },
      description: 'Every registered block type in the design order compiles under soft validation with an empty errors list.',
    },
  ]);

  // --- Section 20j: Newsletter layout — drafts ---
  const nldKey = 'lernerRoweNewsletter';
  const nldAllBlocks = () => Object.keys(NEWSLETTER_BLOCK_TYPES).map((t, i) => {
    const props = NEWSLETTER_BLOCK_TYPES[t].defaults();
    const first = Object.keys(props)[0];
    props[first] = props[first] || ('v' + i);
    return { id: 'x' + i, type: t, props };
  });
  const nldState = (blocks) => ({ templateKey: nldKey, preheader: 'Pre', issueLabel: 'Issue', spanishUrl: 'https://x.test/es', blocks });
  const nldText = (o) => JSON.stringify(o);
  const nldBase = (extra) => ({ version: 1, templateKey: nldKey, preheader: '', wrapper: {}, blocks: [], ...extra });
  const nldFail = (o) => parseNewsletterDraft(typeof o === 'string' ? o : nldText(o));
  harnessSection(body, 'Newsletter layout — draft save and load');
  renderPredicateFixtures(body, [
    {
      label: 'Newsletter drafts: serializeNewsletterDraft emits the version-1 schema with blocks as {type, props} and no ids',
      check() {
        const o = JSON.parse(serializeNewsletterDraft(nldState(nldAllBlocks())));
        return NEWSLETTER_DRAFT_VERSION === 1 && o.version === 1 && o.templateKey === nldKey && o.preheader === 'Pre'
          && o.wrapper.issueLabel === 'Issue' && o.wrapper.spanishUrl === 'https://x.test/es'
          && Array.isArray(o.blocks) && o.blocks.length === Object.keys(NEWSLETTER_BLOCK_TYPES).length
          && o.blocks.every(b => Object.keys(b).sort().join() === 'props,type') && !/"id"/.test(JSON.stringify(o.blocks));
      },
      description: 'The file holds version, template, preheader, wrapper and {type, props} blocks. Ids are session-local and never written.',
    },
    {
      label: "Newsletter drafts: parse(serialize(state)) round-trips templateKey, preheader, wrapper and every block type's props",
      check() {
        const blocks = nldAllBlocks();
        const r = parseNewsletterDraft(serializeNewsletterDraft(nldState(blocks)));
        return r.ok && r.draft.templateKey === nldKey && r.draft.preheader === 'Pre' && r.draft.wrapper.issueLabel === 'Issue'
          && r.draft.wrapper.spanishUrl === 'https://x.test/es' && r.draft.blocks.length === blocks.length
          && blocks.every((b, i) => r.draft.blocks[i].type === b.type && JSON.stringify(r.draft.blocks[i].props) === JSON.stringify(b.props));
      },
      description: 'One block of each registered type survives serialize then parse unchanged.',
    },
    {
      label: 'Newsletter drafts: non-JSON and non-object input are rejected (not-json, not-object)',
      check() {
        const a = nldFail('not json {');
        const b = nldFail('[1,2]');
        const c = nldFail('null');
        const d = nldFail('"str"');
        return !a.ok && a.code === 'not-json' && !b.ok && b.code === 'not-object' && c.code === 'not-object' && d.code === 'not-object';
      },
      description: 'Garbage, arrays, null and bare strings never reach the schema checks.',
    },
    {
      label: 'Newsletter drafts: missing and newer versions are rejected (version-missing, version-newer)',
      check() {
        const miss = nldFail({ templateKey: nldKey, blocks: [] });
        const str = nldFail(nldBase({ version: '1' }));
        const frac = nldFail(nldBase({ version: 1.5 }));
        const zero = nldFail(nldBase({ version: 0 }));
        const newer = nldFail(nldBase({ version: NEWSLETTER_DRAFT_VERSION + 1 }));
        const good = nldFail(nldBase({}));
        return miss.code === 'version-missing' && str.code === 'version-missing' && frac.code === 'version-missing'
          && zero.code === 'version-missing' && newer.code === 'version-newer' && good.ok === true;
      },
      description: 'The version must be an integer from 1 up to the current version.',
    },
    {
      label: "Newsletter drafts: unknown or non-newsletter templateKey is rejected",
      check() {
        const a = nldFail(nldBase({ templateKey: 'nope' }));
        const b = nldFail(nldBase({ templateKey: 'lernerRoweV2' }));
        const c = nldFail(nldBase({ templateKey: 'constructor' }));
        const d = nldFail(nldBase({ templateKey: 7 }));
        return a.code === 'template-unknown' && b.code === 'not-newsletter-template' && c.code === 'template-unknown' && d.code === 'template-unknown';
      },
      description: 'The key must name a newsletter-layout template; prototype keys and non-strings are unknown.',
    },
    {
      label: 'Newsletter drafts: an unknown block type is rejected with its 1-based position',
      check() {
        const r = nldFail(nldBase({ blocks: [{ type: 'sectionHeader', props: {} }, { type: 'carousel', props: {} }] }));
        const msg = humanizeDraftError(r.code, r.detail);
        const odd = nldFail(nldBase({ blocks: [{ type: 'toString', props: {} }] }));
        const none = nldFail(nldBase({ blocks: ['x'] }));
        return !r.ok && r.code === 'block-type-unknown' && r.detail.index === 1 && msg.includes('section 2') && msg.includes('"carousel"')
          && odd.code === 'block-type-unknown' && none.code === 'block-props-invalid' && none.detail.index === 0;
      },
      description: 'An unknown type (also a prototype key) never reaches buildNewsletterBlockCard; a non-object entry is a damaged section.',
    },
    {
      label: 'Newsletter drafts: malformed props are rejected (non-object, non-string value, select value outside its options)',
      check() {
        const a = nldFail(nldBase({ blocks: [{ type: 'article', props: 'x' }] }));
        const b = nldFail(nldBase({ blocks: [{ type: 'article', props: { headline: 5 } }] }));
        const c = nldFail(nldBase({ blocks: [{ type: 'article', props: { layout: 'diagonal' } }] }));
        const d = nldFail(nldBase({ blocks: [{ type: 'article', props: { headline: 'ok' } }, { type: 'sectionHeader', props: null }] }));
        const e = nldFail(nldBase({ preheader: 3 }));
        const f = nldFail(nldBase({ wrapper: { issueLabel: 3 } }));
        const g = nldFail(nldBase({ blocks: {} }));
        return a.code === 'block-props-invalid' && a.detail.key === '' && b.code === 'block-props-invalid' && b.detail.key === 'headline'
          && c.code === 'block-props-invalid' && c.detail.key === 'layout' && d.code === 'block-props-invalid' && d.detail.index === 1
          && e.code === 'field-invalid' && f.code === 'field-invalid' && g.code === 'blocks-invalid';
      },
      description: 'Wrong shapes and types are rejected with the offending section and key.',
    },
    {
      label: 'Newsletter drafts: missing prop keys are filled from defaults and unknown keys are dropped',
      check() {
        const r = nldFail(nldBase({ blocks: [{ type: 'article', props: { headline: 'H', bogus: 'x', __proto__x: 'y' } }], wrapper: { extra: 'z' } }));
        if (!r.ok) return false;
        const p = r.draft.blocks[0].props;
        const def = NEWSLETTER_BLOCK_TYPES.article.defaults();
        return p.headline === 'H' && !('bogus' in p) && !('__proto__x' in p)
          && Object.keys(p).sort().join() === Object.keys(def).sort().join() && p.layout === def.layout
          && r.draft.preheader === '' && r.draft.wrapper.issueLabel === '' && r.draft.wrapper.spanishUrl === '' && !('extra' in r.draft.wrapper);
      },
      description: 'Normalized props have exactly the registry keys; absent optional strings become empty.',
    },
    {
      label: 'Newsletter drafts: humanizeDraftError maps every code to a "Newsletter draft:" sentence with no raw parser text',
      check() {
        const codes = ['not-json', 'not-object', 'version-missing', 'version-newer', 'template-unknown', 'not-newsletter-template', 'field-invalid', 'blocks-invalid', 'block-type-unknown', 'block-props-invalid', 'too-large', 'file-read-failed', 'brand-new-code'];
        let raw = '';
        try { JSON.parse('{oops'); } catch (e) { raw = e.message; }
        const real = parseNewsletterDraft('{oops');
        const msgs = codes.map(c => humanizeDraftError(c, { index: 0, type: 'x', key: 'k', field: 'f' })).concat([humanizeDraftError(real.code, real.detail), humanizeDraftError(undefined)]);
        return raw.length > 0 && msgs.every(m => m.startsWith('Newsletter draft: ') && !m.includes('JSON.parse') && !m.includes('Unexpected token') && !m.includes(raw))
          && new Set(msgs.slice(0, 12)).size === 12
          && (() => {
            const hm = (o) => { const r = nldFail(o); return humanizeDraftError(r.code, r.detail); };
            const art = (props) => nldBase({ blocks: [{ type: 'article', props }] });
            const cases = [
              [nldBase({ preheader: 3 }), 'Preheader'],
              [nldBase({ wrapper: { issueLabel: 3 } }), 'Issue label'],
              [nldBase({ blocks: ['x'] }), 'section 1'],
              [nldBase({ blocks: [{ props: {} }] }), 'has no section type'],
              [art({ headline: 5 }), 'Headline'],
              [art({ layout: 'diagonal' }), 'Layout'],
            ];
            const out = cases.map(([o, want]) => ({ m: hm(o), want }));
            const action = 'Re-save the draft or pick a different file.';
            const blocksInvalid = hm(nldBase({ blocks: {} }));
            return out.every(x => x.m.includes(x.want) && !/[a-z][A-Z]/.test(x.m) && !x.m.includes('undefined'))
              && !/[a-z][A-Z]/.test(blocksInvalid) && blocksInvalid.endsWith(action)
              && out.every(x => x.m.endsWith(action));
          })();
      },
      description: 'Every code, including an unknown one, maps to a fixed sentence; a real JSON.parse failure is never leaked.',
    },
    {
      label: 'Newsletter drafts: applyNewsletterDraft replaces template, preheader, wrapper fields and the whole block list with fresh ids, and sanitizes restored rich HTML',
      check() {
        const savedTpl = els.template.value;
        const savedPre = els.preheader.value;
        const savedLabel = els.nlIssueLabel.value;
        const savedUrl = els.nlSpanishUrl.value;
        const savedBlocks = state.newsletterBlocks;
        const savedSeq = state.nlIdSeq;
        try {
          state.newsletterBlocks = [nlHdr('old1', 'Old')];
          const evil = '<p>ok <a href="javascript:alert(1)">x</a><img src=x onerror=alert(1)></p>';
          const text = nldText({ version: 1, templateKey: nldKey, preheader: 'Hello', wrapper: { issueLabel: 'Lbl', spanishUrl: 'https://x.test/es' },
            blocks: [{ id: 'old1', type: 'article', props: { headline: 'Rest', bodyHtml: evil } }, { type: 'sectionHeader', props: { label: 'Two' } }] });
          const r = parseNewsletterDraft(text);
          if (!r.ok) return false;
          applyNewsletterDraft(r.draft);
          const b = state.newsletterBlocks;
          const body0 = b[0].props.bodyHtml;
          return b.length === 2 && b[0].type === 'article' && b[1].props.label === 'Two'
            && b.every(x => x.id !== 'old1' && /^b\d+$/.test(x.id)) && b[0].id !== b[1].id
            && !body0.includes('javascript:') && !body0.includes('onerror') && !body0.includes('<img') && body0.includes('ok')
            && els.template.value === nldKey && els.preheader.value === 'Hello' && els.preheaderCount.textContent === '5'
            && els.nlIssueLabel.value === 'Lbl' && els.nlSpanishUrl.value === 'https://x.test/es'
            && els.nlBlocks.querySelectorAll('.nl-block-card').length === 2;
        } finally {
          els.template.value = savedTpl;
          els.template.dispatchEvent(new Event('change'));
          els.preheader.value = savedPre;
          els.preheaderCount.textContent = savedPre.length;
          els.nlIssueLabel.value = savedLabel;
          els.nlSpanishUrl.value = savedUrl;
          state.newsletterBlocks = savedBlocks;
          state.nlIdSeq = savedSeq;
          renderNewsletterBlockForms();
          render();
        }
      },
      description: 'Live: loading replaces every field and the block list, ids are regenerated, and the editor mount strips the javascript: link and the onerror image; state is restored afterwards.',
    },
    {
      label: 'Newsletter drafts: Load draft is a focusable button that opens the file picker',
      check() {
        const b = els.nlDraftLoad;
        if (!(b && b.tagName === 'BUTTON' && b.type === 'button' && b.tabIndex >= 0 && !b.hidden)) return false;
        let called = false;
        els.nlDraftFile.click = () => { called = true; };
        try {
          b.click();
          return called;
        } finally {
          delete els.nlDraftFile.click;
        }
      },
      description: 'Load draft is a real type=button button (Tab reaches it) whose click forwards to the hidden file input.',
    },
    {
      label: 'Newsletter blocks: Remove and Duplicate keep keyboard focus in the section list',
      check() {
        const savedBlocks = state.newsletterBlocks;
        const savedSeq = state.nlIdSeq;
        const savedHidden = els.newsletterSeg.hidden;
        const savedActive = document.activeElement;
        const removeBtn = (id) => els.nlBlocks.querySelector(`[data-block-id="${id}"] [data-nl-action="remove"]`);
        try {
          els.newsletterSeg.hidden = false;
          state.newsletterBlocks = [nlHdr('f1', 'A'), nlHdr('f2', 'B'), nlHdr('f3', 'C')];
          renderNewsletterBlockForms();
          removeNewsletterBlock('f2');
          const a = document.activeElement === removeBtn('f3');
          removeNewsletterBlock('f3');
          const b = document.activeElement === removeBtn('f1');
          duplicateNewsletterBlock('f1');
          const cards = els.nlBlocks.querySelectorAll('.nl-block-card');
          const ae = document.activeElement;
          const c = cards.length === 2 && cards[1].contains(ae) && ae.tagName === 'INPUT' && !ae.closest('[hidden]');
          const ids = state.newsletterBlocks.map(x => x.id);
          ids.forEach(id => removeNewsletterBlock(id));
          const d = document.activeElement === els.nlAddType;
          return a && b && c && d;
        } finally {
          state.newsletterBlocks = savedBlocks;
          state.nlIdSeq = savedSeq;
          els.newsletterSeg.hidden = savedHidden;
          renderNewsletterBlockForms();
          render();
          if (savedActive && savedActive.focus) savedActive.focus();
        }
      },
      description: 'After Remove focus lands on the Remove button now at that index (previous card at the end, the Add section picker when empty); after Duplicate on the copy\'s first visible field.',
    },
    {
      label: 'Newsletter blocks: a select change keeps the card and its editors and toggles showWhen fields in place',
      check() {
        const savedBlocks = state.newsletterBlocks;
        const savedSeq = state.nlIdSeq;
        const savedHidden = els.newsletterSeg.hidden;
        try {
          els.newsletterSeg.hidden = false;
          const block = nlCreateBlock('article', 'g1');
          block.props.layout = 'imageTop';
          state.newsletterBlocks = [block];
          renderNewsletterBlockForms();
          const card = els.nlBlocks.querySelector('[data-block-id="g1"]');
          const ed = nlEditors.get('g1')[0];
          const url = card.querySelector('[data-nl-field="imageUrl"]');
          const alt = card.querySelector('[data-nl-field="imageAlt"]');
          const sel = card.querySelector('[data-nl-field="layout"] select');
          if (!card || !ed || !url || !alt || !sel) return false;
          sel.value = 'compact';
          sel.dispatchEvent(new Event('change'));
          const hid = card.isConnected && nlEditors.get('g1')[0] === ed && url.hidden && alt.hidden && block.props.layout === 'compact';
          sel.value = 'imageTop';
          sel.dispatchEvent(new Event('change'));
          return hid && !url.hidden && !alt.hidden && block.props.layout === 'imageTop' && nlEditors.get('g1')[0] === ed
            && els.nlBlocks.querySelector('[data-block-id="g1"]') === card;
        } finally {
          state.newsletterBlocks = savedBlocks;
          state.nlIdSeq = savedSeq;
          els.newsletterSeg.hidden = savedHidden;
          renderNewsletterBlockForms();
          render();
        }
      },
      description: 'Changing the article layout select toggles imageUrl/imageAlt in place; the card node and its Quill editor survive, so undo history is kept.',
    },
  ]);

  // --- Test data token scanner (IDEA-016) ---
  harnessSection(body, 'Test data token scanner (IDEA-016)');
  const TD_SCAN_FIXTURES = [
    { label: "plain-and-triple-dedupe", input: "<p>Hi {{Client.FirstName}}</p><a href=\"{{Request.UniqueUrl}}\">x</a>{{{Request.UniqueUrl}}} {{Client.FirstName}}", expected: ["Client.FirstName", "Request.UniqueUrl"] },
    { label: "helper-args", input: "{{#if Client.Phone}}{{Client.Phone}}{{/if}}{{#equals Case.CaseType \"x\"}}y{{else}}z{{/equals}}{{insert Matter.Note \"default=n/a\"}}{{formatDate Request.Date \"MM/DD/YYYY\"}}", expected: ["Client.Phone", "Case.CaseType", "Matter.Note", "Request.Date"] },
    { label: "subexpr-and-hash", input: "{{#and Client.Email (equals CaseType.FriendlyName \"x\")}}a{{/and}}{{formatDate Request.Date format=Matter.DateFormat}}", expected: ["Client.Email", "CaseType.FriendlyName", "Request.Date", "Matter.DateFormat"] },
    { label: "each-with-scope", input: "{{#each Items}}{{name}}{{this}}{{@index}}{{../Client.LastName}}{{else}}{{Fallback.Text}}{{/each}}{{#with Client}}{{FirstName}}{{/with}}", expected: ["Items", "Client.LastName", "Fallback.Text", "Client"] },
    { label: "else-if-chain", input: "{{#if Client.Phone}}a{{else if Client.Email}}b{{else}}c{{/if}}", expected: ["Client.Phone", "Client.Email"] },
    { label: "this-root-data-unsub-partial-comment", input: "{{this.Client.FirstName}}{{@root.Request.UniqueUrl}}{{@first}}{{{unsubscribe}}}{{formatDate}}{{> footer}}{{!-- {{Hidden.Key}} --}}", expected: ["Client.FirstName", "Request.UniqueUrl"] },
    { label: "paramless-block-and-inverse-section", input: "{{#Client}}{{FirstName}}{{/Client}}{{^Matter}}{{Matter.IPRelationship}}{{/Matter}}", expected: ["Client", "Matter", "Matter.IPRelationship"] },
    { label: "above-root-and-forbidden", input: "{{../Client.FirstName}}{{constructor.name}}{{Client.__proto__}}", expected: [] },
    { label: "block-params", input: "{{#each Items as |item|}}{{item.name}}{{/each}}", expected: ["Items"] },
    { label: "lookup", input: "{{lookup Client \"FirstName\"}}", expected: ["Client"] },
    { label: "index-literal-segment", input: "{{Items.[0].name}}", expected: ["Items.0.name"] },
  ];
  renderHarnessRows(body, TD_SCAN_FIXTURES, (fixture) => {
    const r = scanTemplateDataPaths(fixture.input, s => Handlebars.parse(s));
    return { actual: r.ok ? r.paths : r.message, pass: r.ok && JSON.stringify(r.paths) === JSON.stringify(fixture.expected) };
  }, { json: true });
  renderPredicateFixtures(body, [
    {
      label: 'Every Handlebars.helpers key is in TEST_DATA_HELPER_NAMES',
      check: () => Object.keys(Handlebars.helpers).every(k => TEST_DATA_HELPER_NAMES.has(k)),
      description: 'A helper registered by Handlebars or js/preview.js but missing from TEST_DATA_HELPER_NAMES would be reported as a data field.',
    },
    {
      label: 'Every key buildTestDataContext seeds is in TEST_DATA_SEEDED_KEYS',
      check: () => Object.keys(buildTestDataContext({})).every(k => TEST_DATA_SEEDED_KEYS.has(k)),
      description: 'Object.keys(buildTestDataContext({})) is a subset of TEST_DATA_SEEDED_KEYS.',
    },
    {
      label: 'A broken source returns ok:false without throwing',
      check: () => scanTemplateDataPaths('<p>{{#if Client.Phone}}', s => Handlebars.parse(s)).ok === false,
      description: "scanTemplateDataPaths('<p>{{#if Client.Phone}}', parse).ok === false.",
    },
  ]);

  // --- Test data fields (IDEA-016) ---
  harnessSection(body, 'Test data fields (IDEA-016)');
  const TD_STORE_KEY = TEST_DATA_STORAGE_KEY;
  // Snapshots textarea + storage, runs fn, then restores both and re-renders.
  function withTestDataRestore(fn) {
    const savedText = els.testData.value;
    const savedStore = localStorage.getItem(TD_STORE_KEY);
    try { return fn(); }
    finally {
      els.testData.value = savedText;
      parseTestData();
      if (savedStore === null) localStorage.removeItem(TD_STORE_KEY); else localStorage.setItem(TD_STORE_KEY, savedStore);
      render();
    }
  }
  const tdRowKeys = () => Array.from(els.testDataRows.querySelectorAll('.td-row')).map(n => n.dataset.tdKey);
  const tdInput = key => Array.from(els.testDataRows.querySelectorAll('.td-input')).find(i => i.dataset.tdKey === key);
  render();
  renderPredicateFixtures(body, [
    {
      label: 'Fields view is the default and the Raw JSON field is hidden',
      check: () => {
        setTestDataView('fields');
        const btn = document.querySelector('button[data-td-view="fields"]');
        return getComputedStyle(els.testDataFields).display !== 'none'
          && getComputedStyle(els.testDataRawField).display === 'none'
          && btn.getAttribute('aria-pressed') === 'true';
      },
      description: "After setTestDataView('fields'): #testDataFields displayed, #testDataRawField display none, Fields button aria-pressed true.",
    },
    {
      label: 'Row keys equal getTestDataFieldPaths() and a fresh scan of state.lastHtml',
      check: () => {
        const keys = tdRowKeys().join('|');
        return keys === getTestDataFieldPaths().join('|')
          && keys === scanTemplateDataPaths(state.lastHtml, s => Handlebars.parse(s)).paths.join('|')
          && keys !== '';
      },
      description: 'Ordered data-td-key list equals the module path list and scanTemplateDataPaths(state.lastHtml).paths.',
    },
    {
      label: 'Editing a row writes a string at the path, the textarea and storage',
      check: () => withTestDataRestore(() => {
        const key = 'Zz.Harness.Write';
        els.testData.value = '{}'; parseTestData();
        renderTestDataRows([key]);
        const input = tdInput(key);
        input.value = '42';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        return state.testData.Zz.Harness.Write === '42'
          && JSON.parse(els.testData.value).Zz.Harness.Write === '42'
          && els.testData.value === JSON.stringify(state.testData, null, 2)
          && localStorage.getItem(TD_STORE_KEY) === els.testData.value;
      }),
      description: 'Typing 42 into a row stores the string "42" at the nested path in state.testData, #testData and emailBuilder.testData.',
    },
    {
      label: 'Clearing a row removes the key, prunes empty parents and marks the row missing',
      check: () => withTestDataRestore(() => {
        const key = 'Zz.Harness.Clear';
        els.testData.value = JSON.stringify({ Zz: { Harness: { Clear: 'x' } }, Keep: 'k' }); parseTestData();
        renderTestDataRows([key]);
        const input = tdInput(key);
        input.value = '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        return !('Zz' in state.testData) && state.testData.Keep === 'k'
          && input.closest('.td-row').classList.contains('td-missing');
      }),
      description: 'Clearing the input deletes the key, prunes empty parents and adds td-missing.',
    },
    {
      label: 'Valid Raw JSON edits update the row values',
      check: () => withTestDataRestore(() => {
        const key = getTestDataFieldPaths()[0];
        els.testData.value = '{}'; parseTestData();
        els.testData.value = JSON.stringify(setTestDataPath({}, key, 'hello').data);
        els.testData.dispatchEvent(new Event('input', { bubbles: true }));
        return tdInput(key).value === 'hello';
      }),
      description: 'Setting #testData and dispatching input refreshes the row value.',
    },
    {
      label: 'Invalid JSON disables every row and keeps the error in #testDataHint',
      check: () => withTestDataRestore(() => {
        els.testData.value = '{ nope';
        els.testData.dispatchEvent(new Event('input', { bubbles: true }));
        const inputs = Array.from(els.testDataRows.querySelectorAll('.td-input'));
        return inputs.length > 0 && inputs.every(i => i.disabled)
          && els.testDataHint.classList.contains('error')
          && els.testDataFieldsHint.textContent.includes('Fix the JSON in Raw JSON');
      }),
      description: 'Every .td-input disabled, #testDataHint has class error, fields hint tells the marketer to fix the JSON.',
    },
    {
      label: 'Object, conflict, missing and value rows render their shapes',
      check: () => {
        try {
          renderTestDataRows(['Grp', 'Case.CaseType', 'Miss.Key', 'Val'], { Grp: { a: '1' }, Case: 'x', Val: 'v' });
          const rows = Array.from(els.testDataRows.children);
          return rows.length === 4
            && !rows[0].querySelector('input') && !!rows[0].querySelector('.td-raw-link')
            && !rows[1].querySelector('input') && !!rows[1].querySelector('.td-raw-link') && rows[1].textContent.includes('Case already holds a value')
            && rows[2].classList.contains('td-missing') && rows[2].querySelector('input').placeholder === 'not set'
            && rows[3].querySelector('input').value === 'v' && !rows[3].classList.contains('td-missing');
        } finally { renderTestDataRows(); }
      },
      description: 'Object and conflict rows have an Edit in Raw JSON button and no input; missing rows carry td-missing and placeholder "not set".',
    },
    {
      label: 'Parse failure keeps the last list and shows a humanized hint',
      check: () => {
        try {
          refreshTestDataFields('<p>{{Client.FirstName}}</p>');
          refreshTestDataFields('<p>{{#if Client.Phone}}');
          const hint = els.testDataFieldsHint.textContent;
          return getTestDataFieldPaths().join('|') === 'Client.FirstName'
            && hint.startsWith('Field list not updated')
            && !/Parse error|Expecting|line \d/.test(hint);
        } finally { render(); }
      },
      description: 'Paths stay [Client.FirstName]; hint starts with "Field list not updated" and has no raw parser text.',
    },
    {
      label: 'setTestDataView("raw") shows the textarea and Fields restores',
      check: () => withTestDataRestore(() => {
        try {
          setTestDataView('raw');
          return getComputedStyle(els.testDataRawField).display !== 'none'
            && getComputedStyle(els.testDataFields).display === 'none'
            && document.querySelector('button[data-td-view="raw"]').getAttribute('aria-pressed') === 'true';
        } finally { setTestDataView('fields'); }
      }),
      description: 'Raw view shows #testDataRawField and hides #testDataFields; aria-pressed follows. Wrapped in withTestDataRestore because opening Raw JSON may scaffold null fields.',
    },
    {
      label: 'A path-list rebuild keeps focus and caret on the same row',
      check: () => withTestDataRestore(() => {
        els.testData.value = '{}'; parseTestData();
        setTestDataView('fields');
        refreshTestDataFields('<p>{{Zz.A}}{{Zz.B}}</p>');
        const before = tdInput('Zz.B');
        before.value = 'abcd';
        before.dispatchEvent(new Event('input', { bubbles: true }));
        before.focus();
        before.setSelectionRange(1, 3);
        refreshTestDataFields('<p>{{Zz.B}}{{Zz.C}}</p>');
        const after = tdInput('Zz.B');
        return tdRowKeys().join('|') === 'Zz.B|Zz.C'
          && after !== before && document.activeElement === after
          && after.selectionStart === 1 && after.selectionEnd === 3;
      }),
      description: 'Focusing Zz.B then refreshing to a different path list rebuilds the row; the new input is focused with the same selection.',
    },
    {
      label: 'Partner mode: render() refreshes the field rows from the partner HTML',
      check: () => {
        const saved = { mode: state.partnerMode, lh: state.lastHtml, lpr: state.lastPartnerResult, bpn: hooks.buildPartnerNewsletter,
          wplh: hooks.withPreviewLinkHandler, srcdoc: els.preview.srcdoc, status: els.partnerStatus.textContent };
        try {
          state.partnerMode = true;
          hooks.buildPartnerNewsletter = () => ({ html: '<p>{{Zz.PartnerOnly}}</p>', notices: [], lint: [], links: [], unwrapped: false, sourceHtml: '', error: '', empty: false });
          hooks.withPreviewLinkHandler = h => h;
          render();
          return tdRowKeys().join('|') === 'Zz.PartnerOnly' && getTestDataFieldPaths().join('|') === 'Zz.PartnerOnly';
        } finally {
          hooks.buildPartnerNewsletter = saved.bpn; hooks.withPreviewLinkHandler = saved.wplh;
          state.partnerMode = saved.mode; state.lastHtml = saved.lh; state.lastPartnerResult = saved.lpr;
          els.partnerStatus.textContent = saved.status;
          render();
          els.preview.srcdoc = saved.srcdoc;
        }
      },
      description: 'With hooks.buildPartnerNewsletter stubbed to return {{Zz.PartnerOnly}}, render() in partner mode yields exactly that one row.',
    },
    {
      label: 'autoSizeTestData is a no-op while the Raw JSON field is hidden',
      check: () => {
        const saved = els.testData.style.height;
        try {
          setTestDataView('fields');
          els.testData.style.height = '123px';
          autoSizeTestData();
          return els.testData.style.height === '123px';
        } finally { els.testData.style.height = saved; }
      },
      description: 'With the Fields view active, autoSizeTestData leaves #testData style.height untouched.',
    },
    {
      label: 'Other saved values lists unused keys, is collapsed, and hides when empty',
      check: () => withTestDataRestore(() => {
        const other = () => Array.from(els.testDataOtherRows.querySelectorAll('.td-row')).map(n => n.dataset.tdKey);
        els.testDataOther.open = false;
        renderTestDataRows(['Client.FirstName'], { Client: { FirstName: 'A', Phone: '1' }, Zed: 'z' });
        const listed = other().join('|') === 'Client.Phone|Zed'
          && els.testDataOther.open === false
          && getComputedStyle(els.testDataOther).display !== 'none'
          && els.testDataOtherRows.querySelectorAll('.td-remove').length === 2;
        renderTestDataRows(['Client.FirstName'], { Client: { FirstName: 'A' } });
        return listed && getComputedStyle(els.testDataOther).display === 'none';
      }),
      description: "Fixture { Client: { FirstName, Phone }, Zed } with paths [Client.FirstName]: #testDataOtherRows keys are Client.Phone|Zed, #testDataOther.open false; with only scanned keys the group computes display none.",
    },
    {
      label: 'Remove deletes the key from state, textarea and storage, pruning empty parents',
      check: () => withTestDataRestore(() => {
        els.testData.value = JSON.stringify({ Zz: { Only: 'x' }, Keep: 'k' }); parseTestData();
        renderTestDataRows([]);
        const btn = els.testDataOtherRows.querySelector('[data-td-remove="Zz.Only"]');
        if (!btn) return false;
        btn.click();
        const gone = !els.testDataOtherRows.querySelector('[data-td-key="Zz.Only"]');
        return gone && !('Zz' in state.testData) && state.testData.Keep === 'k'
          && !('Zz' in JSON.parse(els.testData.value))
          && !('Zz' in JSON.parse(localStorage.getItem(TD_STORE_KEY)));
      }),
      description: 'Clicking the Remove button for Zz.Only deletes it and the empty Zz parent from state.testData, #testData and storage and removes the row.',
    },
    {
      label: 'Add field writes a new string key, clears the inputs and opens the Other group',
      check: () => withTestDataRestore(() => {
        try {
          els.testData.value = '{}'; parseTestData();
          els.testDataOther.open = false;
          els.testDataAddKey.value = ' Zz.Add.Key ';
          els.testDataAddValue.value = '7';
          const r = addTestDataField(els.testDataAddKey.value, els.testDataAddValue.value);
          return r.ok === true && state.testData.Zz.Add.Key === '7'
            && JSON.parse(els.testData.value).Zz.Add.Key === '7'
            && localStorage.getItem(TD_STORE_KEY) === els.testData.value
            && els.testDataAddKey.value === '' && els.testDataAddValue.value === ''
            && els.testDataAddHint.hidden === true
            && els.testDataOther.open === true
            && !!els.testDataOtherRows.querySelector('[data-td-key="Zz.Add.Key"]');
        } finally {
          els.testDataAddKey.value = ''; els.testDataAddValue.value = ''; els.testDataOther.open = false;
        }
      }),
      description: 'addTestDataField(" Zz.Add.Key ", "7") stores the string "7", clears both inputs, hides the hint and opens #testDataOther.',
    },
    {
      label: 'Add field refuses invalid key, empty value, existing value, conflict and group without changing data',
      check: () => withTestDataRestore(() => {
        try {
          els.testData.value = JSON.stringify({ Have: 'v', Grp: { a: '1' } }); parseTestData();
          const before = els.testData.value;
          const cases = [['A. B', 'x'], ['A..B', 'x'], ['Zz.New', ''], ['Have', 'x'], ['Have.Sub', 'x'], ['Grp', 'x']];
          return cases.every(([k, v]) => {
            els.testDataAddHint.hidden = true;
            const r = addTestDataField(k, v);
            return r.ok === false && r.message && els.testDataAddHint.hidden === false
              && els.testDataAddHint.textContent === r.message
              && els.testData.value === before
              && JSON.stringify(state.testData) === JSON.stringify({ Have: 'v', Grp: { a: '1' } });
          });
        } finally { els.testDataAddHint.hidden = true; els.testDataAddHint.textContent = ''; }
      }),
      description: 'Each refused case returns ok false with a message in #testDataAddHint; state.testData and #testData are unchanged.',
    },
    {
      label: 'Add field refuses __proto__ and does not pollute Object.prototype',
      check: () => withTestDataRestore(() => {
        try {
          els.testData.value = '{}'; parseTestData();
          const r = addTestDataField('__proto__.x', 'y');
          return r.ok === false && ({}).x === undefined && els.testData.value === '{}';
        } finally { els.testDataAddHint.hidden = true; els.testDataAddHint.textContent = ''; }
      }),
      description: "addTestDataField('__proto__.x', 'y') returns ok false, leaves ({}).x undefined and the textarea unchanged.",
    },
    {
      label: 'Enter in either add input triggers Add field',
      check: () => withTestDataRestore(() => {
        try {
          els.testData.value = '{}'; parseTestData();
          els.testDataAddKey.value = 'Zz.Enter.Key';
          els.testDataAddValue.value = 'v';
          const ev = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
          els.testDataAddValue.dispatchEvent(ev);
          const first = state.testData.Zz && state.testData.Zz.Enter && state.testData.Zz.Enter.Key === 'v' && ev.defaultPrevented;
          els.testDataAddKey.value = 'Zz.Enter.Two';
          els.testDataAddValue.value = 'w';
          els.testDataAddKey.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
          return !!first && state.testData.Zz.Enter.Two === 'w';
        } finally {
          els.testDataAddKey.value = ''; els.testDataAddValue.value = ''; els.testDataOther.open = false;
        }
      }),
      description: 'A keydown Enter on #testDataAddValue and on #testDataAddKey each add the field and preventDefault.',
    },
    {
      label: 'Add inputs and button are disabled while the JSON is invalid',
      check: () => withTestDataRestore(() => {
        els.testData.value = '{ nope';
        els.testData.dispatchEvent(new Event('input', { bubbles: true }));
        return els.testDataAddKey.disabled && els.testDataAddValue.disabled && els.testDataAddBtn.disabled;
      }),
      description: 'With invalid Raw JSON, #testDataAddKey, #testDataAddValue and #testDataAddBtn are disabled.',
    },
    {
      label: 'Remove is disabled and Add refuses while the JSON is invalid, leaving the typed text intact',
      check: () => withTestDataRestore(() => {
        els.testData.value = '{"Zz":{"Keep":"1"}}'; parseTestData();
        renderTestDataRows(['Client.FirstName'], { Zz: { Keep: '1' } });
        const bad = '{ nope';
        els.testData.value = bad;
        els.testData.dispatchEvent(new Event('input', { bubbles: true }));
        renderTestDataRows(['Client.FirstName'], { Zz: { Keep: '1' } });
        const rm = els.testDataOtherRows.querySelector('[data-td-remove="Zz.Keep"]');
        if (!rm || !rm.disabled) return false;
        rm.disabled = false; rm.click(); rm.disabled = true;
        try {
          const r = addTestDataField('Zz.New', 'v');
          return r.ok === false
            && els.testData.value === bad
            && localStorage.getItem(TD_STORE_KEY) === bad;
        } finally { els.testDataAddHint.hidden = true; els.testDataAddHint.textContent = ''; }
      }),
      description: 'With an Other key present and invalid Raw JSON typed: the .td-remove button is disabled, a forced click and addTestDataField("Zz.New","v") change nothing, and #testData and storage still hold the typed text.',
    },
    {
      label: 'A template switch moves a saved key between the Fields list and the Other group without changing the data',
      check: () => withTestDataRestore(() => {
        const savedTpl = els.template.value;
        const savedOpen = els.testDataOther.open;
        try {
          render();
          const key = getTestDataFieldPaths()[0];
          if (!key) return false;
          const parts = key.split('.');
          const data = {};
          parts.reduce((o, p, i) => (o[p] = i === parts.length - 1 ? 'v' : {}), data);
          els.testData.value = JSON.stringify(data); parseTestData();
          render();
          const text = els.testData.value;
          const inFields = !!tdInput(key) && !els.testDataOtherRows.querySelector('[data-td-key="' + key + '"]');
          let other = null;
          for (const o of templateSelect.options) {
            els.template.value = o.value;
            render();
            if (!getTestDataFieldPaths().includes(key)) { other = o.value; break; }
          }
          if (!inFields || !other) return false;
          const moved = !tdInput(key) && !!els.testDataOtherRows.querySelector('[data-td-key="' + key + '"]')
            && els.testData.value === text;
          els.template.value = savedTpl;
          render();
          return moved && !!tdInput(key) && !els.testDataOtherRows.querySelector('[data-td-key="' + key + '"]')
            && els.testData.value === text;
        } finally {
          els.template.value = savedTpl;
          els.testDataOther.open = savedOpen;
        }
      }),
      description: 'Seeds a key from the current template, switches the select (no change event) to a template that lacks it: the key leaves the Fields rows for Other, #testData is unchanged; switching back restores it. Template, open state and render restored in finally.',
    },
    {
      label: 'Switching to Raw JSON lists unset fields as null and drops stale nulls',
      check: () => withTestDataRestore(() => {
        try {
          els.testData.value = JSON.stringify({ Zz: { Keep: 'k', Stale: null }, Old: null }); parseTestData();
          refreshTestDataFields('<p>{{Zz.Keep}}{{Zz.Unset}}{{New.Field}}</p>');
          setTestDataView('raw');
          const want = JSON.stringify({ Zz: { Keep: 'k', Unset: null }, New: { Field: null } }, null, 2);
          return els.testData.value === want
            && JSON.stringify(state.testData, null, 2) === want
            && localStorage.getItem(TD_STORE_KEY) === want
            && state.testDataValid === true;
        } finally { setTestDataView('fields'); }
      }),
      description: 'With {{Zz.Keep}}{{Zz.Unset}}{{New.Field}} scanned and { Zz: { Keep, Stale: null }, Old: null } saved, opening Raw JSON leaves { Zz: { Keep, Unset: null }, New: { Field: null } } in #testData, state.testData and storage.',
    },
    {
      label: 'Other saved values skips null leaves (a null is "not set")',
      check: () => {
        try {
          renderTestDataRows(['A'], { A: '1', B: null, C: { d: null }, E: 'e' });
          return Array.from(els.testDataOtherRows.querySelectorAll('.td-row')).map(n => n.dataset.tdKey).join('|') === 'E';
        } finally { renderTestDataRows(); }
      },
      description: 'With data { A, B: null, C: { d: null }, E } and paths [A], the Other group lists only E.',
    },
    {
      label: 'A field row pairs its label with its input via for/id; Remove sits outside the label',
      check: () => {
        try {
          renderTestDataRows(['Zz.Pair'], { Zz: { Pair: 'v' }, Other: 'o' });
          const row = els.testDataRows.querySelector('.td-row');
          const lbl = row.querySelector('label.td-key');
          const inp = row.querySelector('.td-input');
          const orow = els.testDataOtherRows.querySelector('.td-row');
          const rm = orow && orow.querySelector('.td-remove');
          const ids = Array.from(els.testDataFields.querySelectorAll('.td-input')).map(i => i.id);
          return row.tagName === 'DIV' && !!lbl && !!inp.id && lbl.htmlFor === inp.id
            && document.getElementById(inp.id) === inp
            && !!rm && !rm.closest('label')
            && new Set(ids).size === ids.length && ids.every(Boolean);
        } finally { renderTestDataRows(); }
      },
      description: 'Rows are <div class="td-row"> with a <label class="td-key" for> naming the input id; ids are unique across both lists; the Other row’s × is not inside a label.',
    },
    {
      label: 'Edit in Raw JSON switches the view and focuses the textarea',
      check: () => withTestDataRestore(() => {
        try {
          renderTestDataRows(['Grp'], { Grp: { a: '1' } });
          els.testDataRows.querySelector('.td-raw-link').click();
          return getComputedStyle(els.testDataRawField).display !== 'none' && document.activeElement === els.testData;
        } finally { setTestDataView('fields'); }
      }),
      description: 'Clicking an Edit in Raw JSON button shows #testDataRawField and moves focus to #testData.',
    },
  ]);

  // --- Tenant and Template pickers (IDEA-017) ---
  harnessSection(body, 'Tenant and Template pickers (IDEA-017)');
  const savedTenantKey = () => localStorage.getItem(TENANT_STORAGE_KEY);
  const restoreTenantKey = (v) => { if (v === null) localStorage.removeItem(TENANT_STORAGE_KEY); else localStorage.setItem(TENANT_STORAGE_KEY, v); };
  // Snapshots template, tenant, stored key, partner mode and Quill history; closes popovers and restores all of them.
  function withPickerRestore(fn) {
    const savedTemplate = els.template.value;
    const savedTenant = getSelectedTenant();
    const savedKey = savedTenantKey();
    const savedPartner = state.partnerMode;
    const savedSignoff = els.signoff.value;
    const restoreHistory = snapshotEditorHistory([bodyAboveQuill, bodyBelowQuill, turndownScopeQuill]);
    try { return fn(); }
    finally {
      tenantPicker.close({ returnFocus: false });
      templatePicker.close({ returnFocus: false });
      if (state.partnerMode !== savedPartner) setPartnerMode(savedPartner);
      if (els.template.value !== savedTemplate) {
        els.template.value = savedTemplate;
        els.template.dispatchEvent(new Event('change'));
      }
      els.signoff.value = savedSignoff;
      setSelectedTenant(savedTenant);
      restoreTenantKey(savedKey);
      restoreHistory();
    }
  }
  const pickerKey = (key, target) => target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  const normalizeColor = (c) => { const s = document.createElement('span'); s.style.backgroundColor = c; return s.style.backgroundColor; };
  const tenantSearch = () => document.getElementById('tenantSearch');
  const templateSearch = () => document.getElementById('templateSearch');
  const optionCount = (id) => document.querySelectorAll('#' + id + ' [role="option"]').length;
  renderPredicateFixtures(body, [
    {
      label: 'Tenant grouping covers every live template once; 10 tenants; ndcWkReferral sits under WK',
      check: () => {
        const list = listTenants(templates, tenants);
        const keys = list.flatMap(t => tenantTemplateGroups(templates, tenants, t.id).flatMap(g => g.rows.map(r => r.key)));
        const all = Object.keys(templates);
        return list.length === 10 && keys.length === all.length && new Set(keys).size === keys.length
          && all.every(k => keys.includes(k)) && templates.ndcWkReferral.tenant === 'WK'
          && tenantTemplateGroups(templates, tenants, 'WK').some(g => g.rows.some(r => r.key === 'ndcWkReferral'));
      },
      description: 'listTenants gives 10 tenants, the grouped keys equal Object.keys(templates) with no repeats, and ndcWkReferral is under WK. A FAIL means a template is missing tenant metadata or listed twice.',
    },
    {
      label: 'Hidden #template select keeps every template as an option and is not displayed',
      check: () => getComputedStyle(templateSelect).display === 'none'
        && templateSelect.options.length === Object.keys(templates).length
        && Array.from(templateSelect.options).every(o => o.textContent === templates[o.value].name)
        && templateSelect.closest('#templateField') !== null,
      description: 'The select has display none, one option per template with the template name as text, and sits inside #templateField. A FAIL means the select contract the rest of the app reads has drifted.',
    },
    {
      label: 'Picking a template sets the hidden select value and fires change',
      check: () => withPickerRestore(() => {
        els.template.value = 'lernerRowe';
        syncPickersFromTemplate();
        document.getElementById('ctaPreviewBtn').style.backgroundColor = '';
        pickTemplate('lernerRoweV2');
        const trig = templatePicker.trigger.textContent;
        return els.template.value === 'lernerRoweV2'
          && document.getElementById('ctaPreviewBtn').style.backgroundColor === normalizeColor(templates.lernerRoweV2.ctaBackgroundColor)
          && trig.includes('Promotional v2') && trig.includes('ENG');
      }),
      description: 'pickTemplate(lernerRoweV2) sets #template, the CTA preview picks up the template colour (change listeners ran) and the trigger shows the label and ENG. A FAIL means the picker no longer drives the select.',
    },
    {
      label: 'Switching tenant selects its first template and remembers the tenant',
      check: () => withPickerRestore(() => {
        setSelectedTenant('LR');
        selectTenant('WK');
        const t1 = tenantPicker.trigger.textContent;
        const ok1 = els.template.value === 'wettermarkKeith' && savedTenantKey() === 'WK'
          && t1.includes('Wettermark Keith') && t1.includes('7 templates');
        selectTenant('LR');
        return ok1 && tenantPicker.trigger.textContent.includes('Spanish line (520) 357-9776');
      }),
      description: 'selectTenant(WK) sets wettermarkKeith, writes emailBuilder.lastTenant and shows name and count; LR shows its Spanish line. A FAIL means tenant switching or the stored key broke.',
    },
    {
      label: 'External template change syncs the pickers without writing the stored tenant',
      check: () => withPickerRestore(() => {
        setSelectedTenant('LR');
        const before = savedTenantKey();
        els.template.value = 'ndcWkReferral';
        syncPickersFromTemplate();
        return getSelectedTenant() === 'WK' && templatePicker.trigger.textContent.includes('ND WK - Referral')
          && savedTenantKey() === before;
      }),
      description: 'Setting #template to ndcWkReferral and calling syncPickersFromTemplate selects WK and relabels the trigger, leaving emailBuilder.lastTenant unchanged. A FAIL means external value changes do not reach the pickers.',
    },
    {
      label: 'Stored tenant fallback: unknown id leaves no tenant selected',
      check: () => withPickerRestore(() => {
        const tplBefore = els.template.value;
        setSelectedTenant(null);
        localStorage.setItem(TENANT_STORAGE_KEY, 'XX');
        const r = restoreStoredTenant();
        return r === null && getSelectedTenant() === null && els.template.value === tplBefore
          && tenantPicker.trigger.textContent.includes('Choose a tenant')
          && templatePicker.trigger.disabled === true
          && templatePicker.trigger.textContent.includes('Choose a tenant first')
          && resolveStoredTenant('__proto__', listTenants(templates, tenants)) === null;
      }),
      description: 'From a no-tenant state, an unknown stored id yields null, leaves no tenant, a disabled template trigger with the prompt, and __proto__ never resolves. A FAIL means a bad stored value is trusted.',
    },
    {
      label: 'Stored tenant fallback: blocked storage does not throw',
      check: () => withPickerRestore(() => {
        const orig = Storage.prototype.getItem;
        try {
          Storage.prototype.getItem = function () { throw new Error('blocked'); };
          return restoreStoredTenant() === null;
        } finally { Storage.prototype.getItem = orig; }
      }),
      description: 'With Storage.prototype.getItem throwing, restoreStoredTenant returns null without throwing. A FAIL means blocked storage breaks startup.',
    },
    {
      label: 'Keyboard: ArrowDown moves the active option, Enter selects, Escape closes and returns focus',
      check: () => withPickerRestore(() => {
        setSelectedTenant('LR');
        tenantPicker.trigger.click();
        const s = tenantSearch();
        const opened = document.activeElement === s && tenantPicker.trigger.getAttribute('aria-expanded') === 'true';
        pickerKey('ArrowDown', s);
        const act = document.getElementById(s.getAttribute('aria-activedescendant') || '');
        const moved = !!act && act.getAttribute('role') === 'option' && act.classList.contains('is-active');
        let guard = document.querySelectorAll('#tenantListbox [role="option"]').length;
        while (guard-- > 0 && (document.getElementById(s.getAttribute('aria-activedescendant') || '') || { dataset: {} }).dataset.value === 'LR') pickerKey('ArrowDown', s);
        const targetEl = document.getElementById(s.getAttribute('aria-activedescendant') || '');
        const target = targetEl ? targetEl.dataset.value : null;
        pickerKey('Enter', s);
        const selected = target !== 'LR' && getSelectedTenant() === target;
        tenantPicker.trigger.focus();
        tenantPicker.trigger.click();
        pickerKey('Escape', tenantSearch());
        const popover = document.getElementById('tenantPopover');
        return opened && moved && selected
          && tenantPicker.trigger.getAttribute('aria-expanded') === 'false'
          && document.activeElement === tenantPicker.trigger
          && getComputedStyle(popover).display === 'none';
      }),
      description: 'Opening focuses #tenantSearch, ArrowDown sets aria-activedescendant to an is-active option, Enter selects that tenant, Escape closes with focus back on the trigger. A FAIL means keyboard or ARIA wiring broke.',
    },
    {
      label: 'Reopening the template picker resets search and language filter',
      check: () => withPickerRestore(() => {
        setSelectedTenant('LR');
        templatePicker.trigger.click();
        const s = templateSearch();
        s.value = 'turn';
        s.dispatchEvent(new Event('input', { bubbles: true }));
        document.querySelector('#templatePopover button[data-lb-filter="ESP"]').click();
        templatePicker.close({ returnFocus: false });
        templatePicker.trigger.click();
        const all = document.querySelector('#templatePopover button[data-lb-filter="all"]');
        const count = tenantTemplateGroups(templates, tenants, 'LR').reduce((n, g) => n + g.rows.length, 0);
        return templateSearch().value === '' && all.getAttribute('aria-pressed') === 'true' && optionCount('templateListbox') === count;
      }),
      description: 'After typing a query and picking ESP, closing and reopening restores an empty search, All pressed and the tenant full template list. A FAIL means stale filter state survives reopen.',
    },
    {
      label: 'No matches shows the empty row and no options',
      check: () => withPickerRestore(() => {
        setSelectedTenant('LR');
        templatePicker.trigger.click();
        const s = templateSearch();
        s.value = 'zzzz';
        s.dispatchEvent(new Event('input', { bubbles: true }));
        const empty = document.querySelector('#templatePopover .lb-empty');
        return optionCount('templateListbox') === 0 && !empty.hidden
          && getComputedStyle(empty).display !== 'none' && empty.textContent === 'No templates match';
      }),
      description: 'A query matching nothing leaves zero role=option rows and shows the visible "No templates match" row. A FAIL means the empty state is missing or the list is stale.',
    },
    {
      label: 'A pointerdown outside the picker closes it',
      check: () => withPickerRestore(() => {
        tenantPicker.trigger.click();
        const wasOpen = tenantPicker.isOpen();
        document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
        return wasOpen && tenantPicker.isOpen() === false;
      }),
      description: 'Opening the tenant picker then dispatching pointerdown on document.body closes it. A FAIL means outside clicks leave popovers open.',
    },
    {
      label: 'Partner mode hides the tenant and template fields',
      check: () => withPickerRestore(() => {
        setPartnerMode(true);
        return getComputedStyle(document.getElementById('tenantField').closest('.seg-meta')).display === 'none';
      }),
      description: 'In partner mode the .seg-meta block holding #tenantField is display none. A FAIL means the tenant picker stays visible in partner mode.',
    },
  ]);

  // --- Settings shell (IDEA-020) ---
  harnessSection(body, 'Settings shell (IDEA-020)');
  const stOverlay = () => document.getElementById('settingsModal');
  const stBodyText = () => document.getElementById('settingsBody').textContent.trim();
  renderPredicateFixtures(body, [
    {
      label: 'Settings: footer link opens the drawer',
      check: () => {
        try {
          document.getElementById('settingsOpen').click();
          const ov = stOverlay();
          if (!ov.classList.contains('visible') || getComputedStyle(ov).display !== 'flex') return false;
          if (document.activeElement !== document.getElementById('settingsClose')) return false;
          const ids = settingsPanel.sectionIds();
          if (ids.length === 0) return stBodyText() === SETTINGS_EMPTY_TEXT;
          return document.querySelectorAll('#settingsBody > section').length === ids.length;
        } finally { settingsPanel.close(); }
      },
      description: 'Clicking #settingsOpen shows #settingsModal (display flex), focuses #settingsClose, and shows the empty text or one section per registered section. A FAIL means the footer link, drawer markup or focus handling is broken.',
    },
    {
      label: 'Settings: Escape closes and returns focus',
      check: () => {
        try {
          const opener = document.getElementById('settingsOpen');
          opener.focus();
          opener.click();
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
          return !stOverlay().classList.contains('visible') && document.activeElement === opener;
        } finally { settingsPanel.close(); }
      },
      description: 'Escape on the document removes .visible from #settingsModal and returns focus to #settingsOpen. A FAIL means the Escape chain skips the settings drawer or focus is not restored.',
    },
    {
      label: 'Settings: backdrop click closes',
      check: () => {
        try {
          const opener = document.getElementById('settingsOpen');
          opener.focus();
          opener.click();
          stOverlay().dispatchEvent(new MouseEvent('click', { bubbles: true }));
          return !stOverlay().classList.contains('visible') && document.activeElement === opener;
        } finally { settingsPanel.close(); }
      },
      description: 'A click on #settingsModal itself closes the drawer and returns focus to #settingsOpen. A FAIL means the backdrop handler is missing.',
    },
    {
      label: 'Settings: scratch panel renders sections and contains a throwing render',
      check: () => {
        const ov = document.createElement('div');
        ov.className = 'modal-overlay';
        const sbody = document.createElement('div');
        const sclose = document.createElement('button');
        ov.append(sbody, sclose);
        document.body.appendChild(ov);
        const warn = console.warn;
        console.warn = () => {};
        try {
          const p = createSettingsPanel({ overlay: ov, body: sbody, closeButton: sclose, doc: document });
          p.registerSection({ id: 'a', title: 'A', render: (c) => { c.textContent = 'aa'; } });
          p.registerSection({ id: 'boom', title: 'Boom', render: () => { throw new Error('secret internal detail'); } });
          p.registerSection({ id: 'b', title: 'B', render: (c) => { c.textContent = 'bb'; } });
          p.open('b');
          const secs = sbody.querySelectorAll('section');
          if (secs.length !== 3) return false;
          if (Array.from(secs).map(x => x.id).join() !== 'settingsSection-a,settingsSection-boom,settingsSection-b') return false;
          const boomText = secs[1].textContent;
          if (!boomText.includes('could not be shown') || boomText.includes('secret internal detail')) return false;
          return document.activeElement === sbody.querySelector('#settingsSection-b-title');
        } finally {
          console.warn = warn;
          ov.remove();
        }
      },
      description: 'A scratch panel with sections a, a throwing one and b renders three <section> elements in order, the throwing one shows a plain-English line without the exception text, and open("b") focuses that heading. A FAIL means registration order, error isolation or open(id) focus is broken.',
    },
  ]);

  // --- Settings: URL variables (IDEA-020) ---
  harnessSection(body, 'Settings — URL variables (IDEA-020)');
  const uvKey = 'emailBuilder.module.urlVariableLibrary';
  const uvGet = (id) => document.getElementById(id);
  const uvNames = () => urlVariableStore.entries().map(e => e.name);
  const uvClick = (id) => uvGet(id).click();
  // Runs fn with the library storage, store and drawer restored afterwards; extra restores via fn's returned cleanup.
  const withUv = (fn) => {
    const raw = localStorage.getItem(uvKey);
    const realConfirm = window.confirm;
    const realCreate = URL.createObjectURL;
    const realClick = HTMLInputElement.prototype.click;
    try {
      return fn();
    } finally {
      window.confirm = realConfirm;
      URL.createObjectURL = realCreate;
      HTMLInputElement.prototype.click = realClick;
      if (raw === null) localStorage.removeItem(uvKey); else localStorage.setItem(uvKey, raw);
      urlVariableStore.reload();
      settingsPanel.close();
    }
  };
  const uvOpenFresh = () => {
    localStorage.removeItem(uvKey);
    urlVariableStore.reload();
    settingsPanel.open(URL_VARIABLES_SECTION_ID);
  };
  const uvAdd = (name, label, brandIds = []) => {
    uvGet('urlVarAddName').value = name;
    uvGet('urlVarAddLabel').value = label;
    for (const id of brandIds) uvGet('urlVarAddBrand-' + id).checked = true;
    uvClick('urlVarAddBtn');
  };
  renderPredicateFixtures(body, [
    {
      label: 'URL variables: section is registered and lists the shipped entry',
      check: () => withUv(() => {
        uvOpenFresh();
        const row = document.querySelector('#urlVarList li[data-name="eligibilityLink"]');
        return settingsPanel.sectionIds().filter(id => id === URL_VARIABLES_SECTION_ID).length === 1
          && !!row && row.textContent.includes('Shipped') && row.querySelector('[data-action=remove]').textContent === 'Hide'
          && document.querySelector('#settingsSection-urlVariables-title').textContent === 'URL variables';
      }),
      description: 'Opening settings renders #urlVarList with an eligibilityLink row tagged Shipped and a Hide button. A FAIL means the section is not registered or does not render the library.',
    },
    {
      label: 'URL variables: add saves a custom entry with brand tags',
      check: () => withUv(() => {
        uvOpenFresh();
        uvAdd('customLink', 'Custom link', ['KP']);
        const e = urlVariableStore.entries().find(x => x.name === 'customLink');
        const saved = JSON.parse(localStorage.getItem(uvKey));
        return !!e && e.label === 'Custom link' && e.origin === 'custom' && e.brands.join() === 'KP'
          && saved.entries.some(x => x.name === 'customLink')
          && !!document.querySelector('#urlVarList li[data-name="customLink"]')
          && document.getElementById('urlVarStatus').textContent.includes('Added')
          && document.activeElement === uvGet('urlVarAddName');
      }),
      description: 'Adding customLink / Custom link with KP ticked stores origin custom with brands [KP], writes the localStorage key, redraws the list and refocuses the name input. A FAIL means Add does not save or persist.',
    },
    {
      label: 'URL variables: duplicate and invalid names are refused with a hint',
      check: () => withUv(() => {
        uvOpenFresh();
        const before = JSON.stringify(urlVariableStore.overrides());
        uvAdd('eligibilityLink', '');
        const hint = uvGet('urlVarAddHint');
        const dupOk = hint.classList.contains('error') && hint.textContent.includes('already in the library');
        uvAdd('www.example.com', '');
        const badOk = hint.classList.contains('error') && hint.textContent.length > 0;
        uvGet('urlVarAddName').dispatchEvent(new Event('input', { bubbles: true }));
        const cleared = !hint.classList.contains('error');
        return dupOk && badOk && cleared && JSON.stringify(urlVariableStore.overrides()) === before;
      }),
      description: 'Adding eligibilityLink shows "already in the library"; adding www.example.com shows an error hint; typing clears the error; the store is unchanged. A FAIL means validation is bypassed.',
    },
    {
      label: 'URL variables: edit and revert',
      check: () => withUv(() => {
        uvOpenFresh();
        const rowBtn = () => document.querySelector('#urlVarList li[data-name="eligibilityLink"] [data-action=edit]');
        rowBtn().click();
        uvGet('urlVarEditLabel').value = 'Eligibility (edited)';
        document.querySelector('#urlVarList [data-action=save]').click();
        const edited = urlVariableStore.entries().find(e => e.name === 'eligibilityLink');
        const editedOk = edited.origin === 'edited' && edited.label === 'Eligibility (edited)'
          && document.activeElement === rowBtn();
        rowBtn().click();
        uvGet('urlVarEditLabel').value = 'Eligibility link';
        document.querySelector('#urlVarList [data-action=save]').click();
        return editedOk && urlVariableStore.overrides().entries.length === 0;
      }),
      description: 'Editing the eligibilityLink label gives origin edited; editing it back to the shipped values with no brands leaves no override. A FAIL means edit or revert is broken.',
    },
    {
      label: 'URL variables: edit Escape cancels without closing the drawer',
      check: () => withUv(() => {
        uvOpenFresh();
        document.querySelector('#urlVarList li[data-name="eligibilityLink"] [data-action=edit]').click();
        uvGet('urlVarEditLabel').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        return settingsPanel.isOpen() && !uvGet('urlVarEditLabel')
          && !!document.querySelector('#urlVarList li[data-name="eligibilityLink"] [data-action=edit]');
      }),
      description: 'Escape inside the edit row cancels the edit and leaves the drawer open. A FAIL means Escape leaks to the document handler or edit mode stays.',
    },
    {
      label: 'URL variables: hide, remove and reset behind confirms',
      check: () => withUv(() => {
        uvOpenFresh();
        window.confirm = () => true;
        uvAdd('customLink', 'Custom link');
        document.querySelector('#urlVarList li[data-name="eligibilityLink"] [data-action=remove]').click();
        const hidden = !uvNames().includes('eligibilityLink')
          && !uvGet('urlVarHidden').hidden && uvGet('urlVarHidden').textContent.includes('1 shipped variable');
        document.querySelector('#urlVarList li[data-name="customLink"] [data-action=remove]').click();
        const removed = !uvNames().includes('customLink');
        uvAdd('another', 'Another');
        window.confirm = () => false;
        const beforeReset = JSON.stringify(urlVariableStore.overrides());
        uvClick('urlVarReset');
        const cancelKept = JSON.stringify(urlVariableStore.overrides()) === beforeReset;
        window.confirm = () => true;
        uvClick('urlVarReset');
        const o = urlVariableStore.overrides();
        return hidden && removed && cancelKept && JSON.stringify(o) === JSON.stringify(emptyOverrides())
          && uvNames().includes('eligibilityLink') && !uvNames().includes('another')
          && uvGet('urlVarReset').disabled && uvGet('urlVarHidden').hidden;
      }),
      description: 'With window.confirm stubbed: Hide eligibilityLink removes it and shows the hidden line; Remove customLink removes it; Reset with false changes nothing; Reset with true restores the shipped list and disables the button. A FAIL means a destructive action skips its confirm or fails.',
    },
    {
      label: 'URL variables: corrupt saved data is explained',
      check: () => withUv(() => {
        localStorage.setItem(uvKey, '{oops');
        urlVariableStore.reload();
        settingsPanel.open(URL_VARIABLES_SECTION_ID);
        const st = uvGet('urlVarStatus');
        return st.classList.contains('error') && st.textContent.includes('could not be read')
          && uvNames().join() === 'eligibilityLink';
      }),
      description: 'Invalid JSON under the library key shows "could not be read" in #urlVarStatus and the shipped list. A FAIL means corrupt data is silently ignored.',
    },
    {
      label: 'URL variables: blocked storage is explained after an add',
      check: () => withUv(() => {
        const scratch = createUrlVariableStore({ read: () => null, write: () => false });
        const host = document.createElement('div');
        document.body.appendChild(host);
        try {
          renderUrlVariablesSection(host, { store: scratch, brands: [] });
          host.querySelector('#urlVarAddName').value = 'tmpVar';
          host.querySelector('#urlVarAddBtn').click();
          const st = host.querySelector('#urlVarStatus');
          return st.textContent.includes('not saving settings') && st.classList.contains('error')
            && scratch.entries().some(e => e.name === 'tmpVar');
        } finally { host.remove(); }
      }),
      description: 'A scratch store whose write fails shows "not saving settings" after an add while keeping the entry in memory. A FAIL means blocked storage is hidden.',
    },
    {
      label: 'URL variables: export and import buttons',
      check: () => withUv(() => {
        uvOpenFresh();
        let blob = null;
        URL.createObjectURL = (b) => { blob = b; return 'blob:harness'; };
        const realA = HTMLAnchorElement.prototype.click;
        HTMLAnchorElement.prototype.click = function () {};
        let text = null;
        try { uvClick('urlVarExport'); } finally { HTMLAnchorElement.prototype.click = realA; }
        if (!blob) return false;
        // Blob text is async; verify type and size here, content through the seam test.
        text = blob;
        let clicked = 0;
        HTMLInputElement.prototype.click = function () { if (this.id === 'urlVarImportFile') clicked++; };
        uvClick('urlVarImport');
        return text.type === 'application/json' && text.size > 0 && clicked === 1
          && uvGet('urlVarStatus').textContent.includes('Exported')
          && parseLibraryFile(JSON.stringify({ format: 'emailBuilder.urlVariables', version: 1, entries: urlVariableStore.entries() })).ok;
      }),
      description: 'Clicking Export builds a JSON Blob and reports it; clicking Import opens the hidden file input. A FAIL means the buttons are not wired.',
    },
    {
      label: 'Settings: a press that starts in the drawer and ends on the backdrop keeps it open',
      check: () => withUv(() => {
        settingsPanel.open();
        const ov = stOverlay();
        const input = document.querySelector('#settingsBody input, #settingsBody button');
        input.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        ov.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
        const stayed = settingsPanel.isOpen();
        ov.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
        ov.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
        return stayed && !settingsPanel.isOpen();
      }),
      description: 'A mousedown inside the drawer followed by a click on the backdrop leaves the drawer open; a mousedown and click both on the backdrop close it. A FAIL means drag-selecting in an input can lose edits.',
    },
  ]);

  // --- CTA destination: Phone, URL variable, Web address (IDEA-020) ---
  harnessSection(body, 'CTA destination — Phone, URL variable, Web address (IDEA-020)');
  const ctaVarOptions = () => Array.from(els.ctaVariable.options);
  const WEB_VAR_MSG = 'That is a variable name. Choose URL variable and pick it from the list.';
  renderPredicateFixtures(body, [
    {
      label: 'CTA types: three buttons in order',
      check: () => JSON.stringify(Array.from(ctaTypeButtons).map(b => b.dataset.ctaType)) === JSON.stringify(['phone', 'variable', 'web'])
        && document.querySelectorAll('#ctaDestination').length === 1 && els.ctaDestination.type === 'text',
      description: 'The CTA seg-control lists Phone, URL variable, Web address in that order and #ctaDestination stays one text input. A FAIL means a type button is missing or reordered.',
    },
    {
      label: 'CTA types: visible control per type',
      check: () => withCtaFixture({ type: 'phone' }, ({ clickType }) => {
        const disp = (el) => getComputedStyle(el).display;
        const expect = {
          phone: { dest: true, variable: false, label: 'Phone number', htmlFor: 'ctaDestination' },
          variable: { dest: false, variable: true, label: 'URL variable', htmlFor: 'ctaVariable' },
          web: { dest: true, variable: false, label: 'Web address', htmlFor: 'ctaDestination' },
        };
        return Object.keys(expect).every((t) => {
          clickType(t);
          const e = expect[t];
          return (disp(els.ctaDestination) !== 'none') === e.dest
            && (disp(els.ctaVariable) !== 'none') === e.variable
            && (disp(els.ctaVariableHelp) !== 'none') === e.variable
            && els.ctaDestinationLabel.htmlFor === e.htmlFor
            && ctaFieldCopy(t).label === e.label;
        });
      }),
      description: 'Each type shows its control: Phone and Web address show #ctaDestination, URL variable shows #ctaVariable and its help line, the label for= follows, and ctaFieldCopy returns the three labels. A FAIL means the visibility toggles or the copy table are wrong.',
    },
    {
      label: 'CTA URL variable: options are brand-filtered with a placeholder first',
      check: () => withCtaFixture({ type: 'variable' }, ({ setTemplate }) => {
        const names = () => ctaVarOptions().map(o => o.value);
        const kp = JSON.stringify(names()) === JSON.stringify(['', 'eligibilityLink'])
          && ctaVarOptions()[1].textContent === 'Eligibility link — {{eligibilityLink}}';
        urlVariableStore.set(upsertEntry(urlVariableStore.overrides(), URL_VARIABLE_DEFAULTS, { name: 'lrOnly', label: 'LR only', brands: ['LR'] }));
        const hiddenOnKp = !names().includes('lrOnly');
        setTemplate('lernerRowe');
        const shownOnLr = names().includes('lrOnly') && names().includes('eligibilityLink');
        return kp && hiddenOnKp && shownOnLr;
      }),
      description: 'On kellerPostman the select holds a blank placeholder and eligibilityLink with its label and {{name}}; an LR-tagged custom entry is absent there and present on lernerRowe. A FAIL means the brand filter or option text is wrong.',
    },
    {
      label: 'CTA URL variable: orphan kept and flagged',
      check: () => withCtaFixture({ type: 'variable', variable: 'eligibilityLink' }, ({ copy }) => {
        urlVariableStore.set(removeEntry(urlVariableStore.overrides(), URL_VARIABLE_DEFAULTS, 'eligibilityLink'));
        const sel = els.ctaVariable;
        const chosen = sel.options[sel.selectedIndex];
        const flagged = sel.value === 'eligibilityLink' && !!chosen && chosen.dataset.orphan === 'true'
          && chosen.textContent.includes('not in the library for this brand')
          && els.ctaDestinationHint.classList.contains('error')
          && readCtaContent().href === '{{eligibilityLink}}';
        const r = copy();
        const notBlocked = r.calls.length === 1 && r.syncErr === '' && !r.varInvalid;
        setCtaVariableValue('');
        return flagged && notBlocked && !ctaVarOptions().some(o => o.dataset.orphan === 'true')
          && !els.ctaDestinationHint.classList.contains('error');
      }),
      description: 'After the chosen variable is hidden from the library, the select keeps it as a flagged option, the hint turns to an error, the href is still {{eligibilityLink}} and Copy reaches the clipboard. Choosing another value removes the orphan. A FAIL means a stale choice is dropped, unflagged or blocks Copy.',
    },
    {
      label: 'CTA URL variable keeps the {{name}} href',
      check: () => withCtaFixture({ type: 'variable', variable: 'eligibilityLink' }, () => {
        const c = readCtaContent();
        return c.href === '{{eligibilityLink}}' && c.isPhone === false;
      }),
      description: 'Selecting eligibilityLink gives the href {{eligibilityLink}} and a non-phone CTA, the same bytes as before the dropdown. A FAIL means compiled output would change.',
    },
    {
      label: 'CTA Web address: https URL passes through unchanged',
      check: () => withCtaFixture({ type: 'web', dest: 'https://example.com/book?utm_source=golden' }, ({ copy }) => {
        const r = copy();
        return r.href === 'https://example.com/book?utm_source=golden' && r.syncErr === '' && r.calls.length === 1;
      }),
      description: 'A literal https URL is the href exactly as typed and Copy proceeds. A FAIL means the web path alters or blocks a valid URL.',
    },
    {
      label: 'CTA Web address: mailto passes through unchanged',
      check: () => withCtaFixture({ type: 'web', dest: 'mailto:a@b.com' }, ({ copy }) => {
        const r = copy();
        return r.href === 'mailto:a@b.com' && r.syncErr === '' && r.calls.length === 1;
      }),
      description: 'A mailto: address is kept as typed. A FAIL means allowed schemes are rejected in Web address.',
    },
    {
      label: 'CTA Web address: www.example.com blocks Copy',
      check: () => withCtaFixture({ type: 'web', dest: 'www.example.com' }, ({ copy }) => {
        const r = copy();
        return r.href === '#' && r.syncErr === normalizeLinkTarget('www.example.com').message
          && r.destInvalid && r.calls.length === 0;
      }),
      description: 'A bare web address renders an inert # href and Copy is blocked with the normalizer message and the field marked invalid. A FAIL means a broken link could ship.',
    },
    {
      label: 'CTA Web address: a variable name redirects to URL variable',
      check: () => withCtaFixture({ type: 'web', dest: 'eligibilityLink' }, ({ copy }) => {
        const r = copy();
        return r.href === '#' && r.syncErr === WEB_VAR_MSG && r.destInvalid && r.calls.length === 0;
      }),
      description: 'A bare variable name in Web address gives href # and a message telling the marketer to choose URL variable. A FAIL means the strict library is bypassed.',
    },
    {
      label: 'CTA Web address: {{www.example.com}} blocks Copy',
      check: () => withCtaFixture({ type: 'web', dest: '{{www.example.com}}' }, ({ copy }) => {
        const r = copy();
        return r.href === '#' && r.syncErr === normalizeLinkTarget('{{www.example.com}}').message
          && r.destInvalid && r.calls.length === 0;
      }),
      description: 'A braced host-like value in Web address renders # and Copy is blocked with the normalizer message. A FAIL means a braced value that is not a variable name can ship as a link.',
    },
    {
      label: 'CTA Web address: braced variable redirects to URL variable',
      check: () => ['{{eligibilityLink}}', '{{{eligibilityLink}}}'].every(dest => withCtaFixture({ type: 'web', dest }, ({ copy }) => {
        const r = copy();
        return r.href === '#' && r.syncErr === WEB_VAR_MSG && r.destInvalid && r.calls.length === 0;
      })),
      description: 'A double- or triple-braced variable typed into Web address renders # and Copy is blocked with the choose-URL-variable message. A FAIL means the strict library is bypassed through braces.',
    },
    {
      label: 'CTA URL variable: choosing the placeholder via change clears the orphan',
      check: () => withCtaFixture({ type: 'variable', variable: 'eligibilityLink' }, () => {
        urlVariableStore.set(removeEntry(urlVariableStore.overrides(), URL_VARIABLE_DEFAULTS, 'eligibilityLink'));
        const hadOrphan = ctaVarOptions().some(o => o.dataset.orphan === 'true');
        els.ctaVariable.value = '';
        els.ctaVariable.dispatchEvent(new Event('change', { bubbles: true }));
        return hadOrphan && getCtaVariableValue() === ''
          && !ctaVarOptions().some(o => o.dataset.orphan === 'true')
          && !els.ctaVariable.classList.contains('invalid');
      }),
      description: 'Picking the blank placeholder through a real change event drops the orphaned option and leaves the select valid. A FAIL means the user-driven path keeps a stale variable.',
    },
    {
      label: 'CTA Copy gate: phone empty keeps "Add phone number"',
      check: () => withCtaFixture({ type: 'phone' }, ({ copy }) => {
        const r = copy();
        return r.syncErr === 'Add phone number' && r.destInvalid && r.calls.length === 0;
      }),
      description: 'An empty phone number still blocks Copy with the original message. A FAIL means the phone gate changed.',
    },
    {
      label: 'CTA Copy gate: URL variable with no choice',
      check: () => withCtaFixture({ type: 'variable' }, ({ copy }) => {
        const r = copy();
        return r.syncErr === 'Add CTA variable' && r.varInvalid && r.calls.length === 0 && r.href === '#';
      }),
      description: 'No variable chosen blocks Copy with "Add CTA variable", marks #ctaVariable invalid and renders #. A FAIL means an empty CTA link can ship.',
    },
    {
      label: 'CTA Copy gate: Web address empty',
      check: () => withCtaFixture({ type: 'web' }, ({ copy }) => {
        const r = copy();
        return r.syncErr === 'Add CTA web address' && r.destInvalid && r.calls.length === 0 && r.href === '#';
      }),
      description: 'An empty Web address blocks Copy with "Add CTA web address" and marks #ctaDestination invalid. A FAIL means an empty CTA link can ship.',
    },
    {
      label: 'CTA Copy gate: invalid URL variable value is refused',
      check: () => withCtaFixture({ type: 'variable' }, ({ copy }) => {
        setCtaVariableValue('www.example.com');
        const r = copy();
        return r.href === '#' && r.syncErr === normalizeLinkTarget('www.example.com').message
          && r.varInvalid && r.calls.length === 0;
      }),
      description: 'A crafted value that the normalizer refuses blocks Copy with its message and renders #. A FAIL means the variable path trusts any stored value.',
    },
    {
      label: 'CTA: Manage URL variables opens Settings',
      check: () => withCtaFixture({ type: 'variable' }, () => {
        els.ctaManageVariables.click();
        return settingsPanel.isOpen() && document.activeElement && document.activeElement.id === 'settingsSection-urlVariables-title';
      }),
      description: 'The link under the URL variable field opens the drawer focused on the URL variables section. A FAIL means the link is not wired or targets the wrong section.',
    },
    {
      label: 'CTA fixture: web type shows #ctaDestination',
      check: () => withCtaFixture({ type: 'web', dest: 'https://example.com' }, () => {
        return getCtaType() === 'web' && els.ctaDestination.hidden === false && els.ctaVariable.hidden === true;
      }),
      description: 'The web fixture runs with the Web address control showing and the variable select hidden. A FAIL means the fixture is exercising the wrong control.',
    },
  ]);

  // --- Link dialog: URL variable suggestions (IDEA-020) ---
  harnessSection(body, 'Link dialog — URL variable suggestions (IDEA-020)');
  // withCtaFixture saves/restores the template, library storage and editor; withLinkDialogFixture the dialog.
  const linkSuggestions = () => Array.from(linkVariableOptions.options).map(o => o.value);
  renderPredicateFixtures(body, [
    {
      label: 'Link dialog: suggestions only in URL / variable mode',
      check: () => withLinkDialogFixture('url', (setType) => {
        const url = linkDestination.getAttribute('list') === 'linkVariableOptions'
          && linkDestinationHint.textContent.includes('Saved variables appear as you type.')
          && linkDestinationHint.textContent.includes('or a variable name');
        setType('phone');
        return url && linkDestination.getAttribute('list') === null;
      }),
      description: 'The datalist is attached to #linkDestination in URL / variable mode and removed in Phone mode. A FAIL means phone numbers get variable suggestions or URL mode gets none.',
    },
    {
      label: 'Link dialog: suggestions follow the brand filter',
      check: () => withCtaFixture({ type: 'phone' }, ({ setTemplate }) => {
        urlVariableStore.set(upsertEntry(urlVariableStore.overrides(), URL_VARIABLE_DEFAULTS, { name: 'lrOnlyLink', label: 'LR only link', brands: ['LR'] }));
        const reopen = () => withLinkDialogFixture('url', () => linkSuggestions());
        const kp = reopen();
        setTemplate('lernerRowe');
        const lr = reopen();
        return kp.includes('eligibilityLink') && !kp.includes('lrOnlyLink')
          && lr.includes('eligibilityLink') && lr.includes('lrOnlyLink')
          && Array.from(linkVariableOptions.options).find(o => o.value === 'lrOnlyLink').label === 'LR only link';
      }),
      description: 'Options are the brand-filtered library rebuilt on each open: an LR-tagged entry is absent on kellerPostman and present on lernerRowe. A FAIL means suggestions ignore the brand or go stale.',
    },
    {
      label: 'Link dialog: a typed address and a picked library name both apply',
      check: () => withCtaFixture({ type: 'phone' }, () => {
        urlVariableStore.set(upsertEntry(urlVariableStore.overrides(), URL_VARIABLE_DEFAULTS, { name: 'customLink', label: 'Custom link' }));
        const typed = withLinkDialogFixture('url', () => {
          linkDestination.value = 'https://example.com/x';
          applyLink();
          return bodyAboveQuill.root.innerHTML.includes('href="https://example.com/x"');
        });
        const picked = withLinkDialogFixture('url', () => {
          const listed = linkSuggestions().includes('customLink');
          linkDestination.value = 'customLink';
          applyLink();
          return listed && bodyAboveQuill.root.innerHTML.includes('href="{{customLink}}"');
        });
        return typed && picked;
      }),
      description: 'A literal https address applies unchanged and a picked library name applies as {{name}} through the normalizer. A FAIL means the datalist broke pick-or-type.',
    },
  ]);

  // --- Section 21: Partner newsletter mode (IDEA-010) ---
  harnessSection(body, 'Partner newsletter — ingest and unwrap');
  const PN_C = '<!' + '--';
  const PN_E = '--' + '>';
  const PN_INNER = '<!DOCTYPE html><html xmlns:v="urn:schemas-microsoft-com:vml"><head><title>Inner</title></head><body><div style="display:none">Pre</div><center>' + PN_C + '[if mso]><v:roundrect href="https://sweetjames.com/x?a=1&amp;b=2"></v:roundrect><![endif]' + PN_E + '<a href="https://sweetjames.com/x?a=1&amp;b=2">Go</a></center></body></html>';
  const PN_WRAPPED = '<!doctype html><html><head><title>Untitled Document</title></head><body>\n' + PN_INNER + '\n</body></html>';
  renderPredicateFixtures(body, [
    {
      label: 'Partner: wrapped document unwraps to the inner document byte-for-byte',
      check() {
        const r = unwrapPartnerHtml(PN_WRAPPED);
        return r.unwrapped === true && r.html === PN_INNER;
      },
      description: 'The inner document is returned as an exact slice, with no trimming or normalizing.',
    },
    {
      label: 'Partner: an unwrapped document passes through unchanged (unwrapped false)',
      check() {
        const r = unwrapPartnerHtml(PN_INNER);
        return r.unwrapped === false && r.html === PN_INNER;
      },
      description: 'A document with no wrapper must come back identical.',
    },
    {
      label: 'Partner: Outlook conditional comments and VML survive unwrapping untouched',
      check() {
        const out = unwrapPartnerHtml(PN_WRAPPED).html;
        return out.includes(PN_C + '[if mso]><v:roundrect') && out.split('&amp;b=2').length - 1 === 2;
      },
      description: 'Conditional comments, VML and entity-encoded query strings must not be rewritten.',
    },
    {
      label: 'Partner: a fragment with no <body> is refused with a Partner newsletter: message',
      check() {
        const r = buildPartnerNewsletter('<p>hello</p>');
        return !r.empty && r.error.startsWith('Partner newsletter:') && !/[<>]/.test(r.error);
      },
      description: 'A non-document gets a humanized, bracket-free error.',
    },
    {
      label: 'Partner: empty input is empty, not an error',
      check() {
        const r = buildPartnerNewsletter('  \n ');
        return r.empty === true && r.error === '';
      },
      description: 'Whitespace-only input is the idle state, not a failure.',
    },
    {
      label: 'Partner: humanizePartnerError covers every code and falls back for unknown codes',
      check() {
        return ['not-a-document', 'file-read-failed', 'file-not-html', 'header-anchor-missing', 'already-processed', 'header-compile-failed', 'footer-missing', 'footer-unsafe', 'disclaimer-missing', 'internal', 'no-such-code']
          .every(c => { const m = humanizePartnerError(c); return m.startsWith('Partner newsletter: ') && !/[<>]/.test(m); });
      },
      description: 'Every message is prefixed, plain English and free of angle brackets.',
    },
    {
      label: 'Partner: preview iframe sandbox matches the current mode',
      check() {
        const sb = els.preview.getAttribute('sandbox');
        return state.partnerMode ? sb === 'allow-scripts allow-popups allow-popups-to-escape-sandbox' : !els.preview.hasAttribute('sandbox');
      },
      description: 'The preview is sandboxed (no allow-same-origin) only while partner mode is on.',
    },
    {
      label: 'Partner: mode control and partner inputs are in the DOM',
      check() {
        return !!document.getElementById('partnerSeg') && !!document.getElementById('partnerSource') && !!document.getElementById('partnerFile')
          && !!document.querySelector('.seg-control button[data-mode="template"]') && !!document.querySelector('.seg-control button[data-mode="partner"]');
      },
      description: 'The Mode buttons, partner card, textarea and file input must exist.',
    },
  ]);

  // --- Section 21b: KP header injection (IDEA-010, TASK-048) ---
  harnessSection(body, 'Partner newsletter — KP header');
  const PH_STUB = '<div class="kp-partner-header">HDR</div>';
  const PH_CONTENT = {
    preheader: '', promoJsonLd: '',
    bodyAboveHtml: '<p>Dear {{Client.FirstName}},</p>', bodyBelowHtml: '',
    calloutHeadline: 'Headline', calloutBody: 'Body copy.', calloutNote: '',
    steps: ['One', 'Two', 'Three', 'Four'],
  };
  const phTpl = templates[SWEET_JAMES_PARTNER.headerTemplateKey];
  renderPredicateFixtures(body, [
    {
      label: 'Partner header: buildReferralMjml embeds buildReferralHeaderTable verbatim (NDC and KP)',
      check() {
        return ['ndcWkReferral', 'kpSweetJamesReferral'].every(k => {
          const tpl = templates[k];
          const d = buildReferralHeaderTable(tpl);
          return /class="ref-partner-label"[^>]*font-size:13px;[^>]*letter-spacing:2px/.test(d)
            && buildReferralMjml(tpl, PH_CONTENT).includes(d);
        });
      },
      description: 'The referral header row comes from one shared helper; the referral MJML must contain its output unchanged, and the default label style (13px / 2px) is pinned so a helper change cannot silently alter referral output.',
    },
    {
      label: 'Partner header: label carries the 11px / 1px inline override; referral default stays 13px / 2px',
      check() {
        const h = getPartnerHeaderHtml().html;
        const d = buildReferralHeaderTable(phTpl);
        return /class="ref-partner-label"[^>]*font-size:11px;[^>]*letter-spacing:1px/.test(h)
          && /class="ref-partner-label"[^>]*font-size:13px;[^>]*letter-spacing:2px/.test(d)
          && !/class="ref-partner-label"[^>]*font-size:13px/.test(h);
      },
      description: 'The partner header drops the referral mobile media query, so its label must be sized inline; the shared default must stay unchanged for byte parity.',
    },
    {
      label: 'Partner header: standalone header compiles with zero MJML warnings at 660px',
      check() {
        const mjml = buildPartnerHeaderMjml(phTpl, SWEET_JAMES_PARTNER.headerSentence, SWEET_JAMES_PARTNER.contentWidth);
        return mjml2html(mjml, { validationLevel: 'soft' }).errors.length === 0 && mjml.includes('width="660px"');
      },
      description: 'The header is its own MJML document at the partner layout width; a new soft-validation warning turns this red.',
    },
    {
      label: 'Partner header: fragment is body-only and carries both logos, the sentence and the kp-partner-header marker',
      check() {
        const h = getPartnerHeaderHtml();
        const r = phTpl.referral;
        return h.error === '' && !/<(html|head|body|style)\b/i.test(h.html)
          && h.html.includes(r.logoUrl) && h.html.includes(r.partnerLogoUrl)
          && h.html.includes(partnerSentenceHtml(SWEET_JAMES_PARTNER.headerSentence, SWEET_JAMES_PARTNER.name))
          && h.html.includes('<strong>' + escapeHtml(SWEET_JAMES_PARTNER.name) + '</strong>')
          && h.html.includes('class="kp-partner-header"');
      },
      description: 'Only the MJML body is spliced into partner HTML; its head styles would restyle the partner content. The partner name is bolded inside the escaped sentence.',
    },
    {
      label: 'Partner header: partnerSentenceHtml bolds the escaped name once and keeps the rest escaped',
      check() {
        return partnerSentenceHtml('Shared by Tom & Co <x>.', 'Tom & Co') === 'Shared by <strong>Tom &amp; Co</strong> &lt;x&gt;.'
          && partnerSentenceHtml('No name & here', 'Sweet James') === escapeHtml('No name & here')
          && partnerSentenceHtml('A b', '') === 'A b'
          && partnerSentenceHtml('X and X', 'X') === '<strong>X</strong> and X'
          && partnerSentenceHtml('Pay $& now', '$&') === 'Pay <strong>$&amp;</strong> now';
      },
      description: 'Escape first, bold the first match only, no-op when absent, replacement patterns literal.',
    },
    {
      label: 'Partner header: gray gutter from SWEET_JAMES_PARTNER.gutterColor, white 660px sections, no divider rule',
      check() {
        const h = getPartnerHeaderHtml().html;
        return SWEET_JAMES_PARTNER.gutterColor === '#f1f1f1'
          && /^\s*<div\b[^>]*background-color:#f1f1f1/i.test(h)
          && h.includes('max-width:660px')
          && h.includes('background-color:#ffffff')
          && !h.includes('#C9D0DC')
          && !buildPartnerHeaderMjml(phTpl, SWEET_JAMES_PARTNER.headerSentence, SWEET_JAMES_PARTNER.contentWidth).includes('border-bottom');
      },
      description: 'The body fragment outer wrapper div paints edge to edge, so it carries the gutter, and the sections stay white.',
    },
    {
      label: 'Partner header: note panel is one inline-styled table cell holding the bolded sentence',
      check() {
        const h = getPartnerHeaderHtml().html;
        const tds = h.match(/<td\b[^>]*background-color:#EEF2F7[^>]*>/gi) || [];
        return tds.length === 1
          && tds[0].includes('bgcolor="#EEF2F7"')
          && tds[0].includes('border-left:3px solid #20CE9C')
          && tds[0].includes('font-size:14px')
          && tds[0].includes('color:#0A1D40')
          && h.slice(h.indexOf(tds[0]) + tds[0].length).startsWith(partnerSentenceHtml(SWEET_JAMES_PARTNER.headerSentence, SWEET_JAMES_PARTNER.name))
          && !/<style\b/i.test(h);
      },
      description: 'Outlook-safe left rule on the cell; all styles inline because head styles are never spliced.',
    },
    {
      label: 'Partner header: inserted after the hidden preheader and immediately before <center>',
      check() {
        const out = injectPartnerHeader(PN_INNER, PH_STUB);
        const i = out.html.indexOf(PH_STUB);
        const pre = out.html.indexOf('display:none');
        return out.error === '' && pre >= 0 && i > pre && out.html.slice(i + PH_STUB.length).startsWith('<center');
      },
      description: 'The splice point is the first center element after the body open tag.',
    },
    {
      label: 'Partner header: everything outside the insertion point is byte-identical',
      check() {
        const out = injectPartnerHeader(PN_INNER, PH_STUB);
        return out.error === '' && out.html.replace(PH_STUB, '') === PN_INNER;
      },
      description: 'Removing the inserted header must give back the input exactly.',
    },
    {
      label: 'Partner header: missing <center> blocks with a plain-English error',
      check() {
        const out = injectPartnerHeader(PN_INNER.split('<center').join('<section'), PH_STUB);
        return out.error.startsWith('Partner newsletter:') && !/[<>]/.test(out.error);
      },
      description: 'No anchor means no guess: the error is humanized and Copy stays blocked.',
    },
    {
      label: 'Partner header: a <center> inside an Outlook comment is not an anchor (header-anchor-missing)',
      check() {
        const input = '<!DOCTYPE html><html><head><title>T</title></head><body><div style="display:none">Pre</div><div>' + PN_C + '[if mso]><v:roundrect><center>Btn</center></v:roundrect><![endif]' + PN_E + '<p>Body</p></div></body></html>';
        const out = injectPartnerHeader(input, PH_STUB);
        return out.error === humanizePartnerError('header-anchor-missing') && out.html === input;
      },
      description: 'A center that exists only in an Outlook conditional comment is not the layout wrapper; the file is refused unchanged.',
    },
    {
      label: 'Partner header: a commented-out <center> before the layout is skipped',
      check() {
        const cm = PN_C + ' <center>old</center> ' + PN_E;
        const input = '<!DOCTYPE html><html><head></head><body><div style="display:none">Pre</div>' + cm + '<center><p>real</p></center></body></html>';
        const out = injectPartnerHeader(input, PH_STUB);
        return out.error === '' && out.html.includes(PH_STUB + '<center><p>real') && out.html.includes(cm);
      },
      description: 'The header goes before the first real center and the comment is left byte-identical.',
    },
    {
      label: 'Partner scan: pnFindLayoutAnchors ignores <body>, <center> and </center> inside comments',
      check() {
        const s = PN_C + ' <body> ' + PN_E + '<html><body class="b">' + PN_C + ' <center>x</center> ' + PN_E + '<center>real</center>' + PN_C + ' </center> ' + PN_E + '<p>t</p></body></html>';
        const a = pnFindLayoutAnchors(s, findHtmlCommentRanges(s));
        const bo = '<body class="b">';
        const okFull = a.bodyOpenEnd === s.indexOf(bo) + bo.length
          && a.firstCenter === s.indexOf('<center>real')
          && a.lastCenterCloseEnd === s.indexOf('real</center>') + 'real</center>'.length
          && a.bodyClose === s.indexOf('</body>');
        const n = '<html><body><p>x</p></body></html>';
        const b = pnFindLayoutAnchors(n, findHtmlCommentRanges(n));
        return okFull && b.firstCenter === -1 && b.lastCenterCloseEnd === -1;
      },
      description: 'The shared anchor helper applies one comment rule to the body and center tags, and reports -1 when a tag is absent.',
    },
    {
      label: 'Partner header: already-processed input is refused',
      check() {
        const first = injectPartnerHeader(PN_INNER, PH_STUB).html;
        const again = injectPartnerHeader(first, PH_STUB);
        const piped = buildPartnerNewsletter(first, { headerHtml: PH_STUB, headerError: '' });
        return again.error.startsWith('Partner newsletter:') && piped.error === again.error;
      },
      description: 'Output copied back into the tool must not get a second header.',
    },
  ]);

  // --- Section 21c: Mailchimp cleanup and KP footer (IDEA-010, TASK-049) ---
  harnessSection(body, 'Partner newsletter — Mailchimp cleanup and KP footer');
  // Synthetic docs are single-line and built from these pieces.
  const PC_DOC = (inner) => '<!DOCTYPE html><html><head><title>T</title></head><body><center>' + inner + '</center></body></html>';
  const PC_FOOT = (inner) => '<table class="x mceFooterSection"><tbody><tr><td>' + inner + '</td></tr></tbody></table>';
  const PC_DISC = 'Attorney Advertising. Offices in Phoenix &amp; Atlanta.';
  const PC_LINK = (host, text) => '<a href="https://us1.' + host + '/go?e=[UNIQID]&amp;u=1">' + text + '</a>';
  const PC_FOOTER_STUB = '<div class="kp-partner-footer">F|' + PARTNER_DISCLAIMER_SLOT + '|</div>';
  const PC_PARTS = { headerHtml: PH_STUB, headerError: '', footerHtml: PC_FOOTER_STUB, footerError: '' };
  const pcMso = (inner) => PN_C + '[if mso]>' + inner + '<![endif]' + PN_E;
  renderPredicateFixtures(body, [
    {
      label: 'Partner scan: findElementRange handles nesting, void tags and unbalanced input',
      check() {
        const nest = '<div><div>x</div></div>';
        const r1 = findElementRange(nest, 0);
        const br = findElementRange('<br>z', 0);
        const selfClosed = findElementRange('<img src="a" />z', 0);
        const unbalanced = findElementRange('<p>y', 0);
        const cm = '<div>' + PN_C + ' </div> ' + PN_E + 'x</div>';
        const r2 = findElementRange(cm, 0);
        const inner = findEnclosingElement(nest, 10, 11);
        const outer = findEnclosingElement(nest, 5, 17);
        return !!r1 && r1.end === nest.length && r1.tag === 'div'
          && !!br && br.end === 4 && !!selfClosed && selfClosed.end === 15 && unbalanced === null
          && !!r2 && r2.end === cm.length
          && !!inner && inner.start === 5 && inner.end === 17 && !!outer && outer.start === 0 && outer.end === nest.length;
      },
      description: 'Elements are found by counting same-name opens and closes; void and self-closed tags end at their own bracket; tags inside comments are ignored; unbalanced input returns null; the enclosing element strictly contains the range.',
    },
    {
      label: 'Partner scan: comment ranges classify mso conditionals and downlevel-revealed blocks correctly',
      check() {
        const doc = pcMso('<td>') + 'A' + PN_C + ' note ' + PN_E + PN_C + '[if !mso]><!' + PN_E + '<b>real</b>' + PN_C + '<![endif]' + PN_E + PN_C + PN_E + 'Z';
        const rs = findHtmlCommentRanges(doc);
        const real = doc.indexOf('<b>real</b>');
        return rs.length === 5
          && rs.map(r => r.conditional).join() === 'true,false,true,false,false'
          && rs.every(r => !(real >= r.start && real < r.end));
      },
      description: 'The revealed opener closes immediately so content after it is not inside a comment; only bodies starting with [if count as conditional.',
    },
    {
      label: 'Partner scan: findPartnerHrefs reports where (email / outlook-only / outlook-vml / comment) and skips <link>',
      check() {
        const doc = '<link href="x.css"><a href="https://e.com/a">A</a>' + PN_C + '[if mso]><a href="https://e.com/o">O</a><v:roundrect href=\'https://e.com/v\'></v:roundrect><![endif]' + PN_E + PN_C + ' <a href="https://e.com/c">C</a> ' + PN_E;
        const hs = findPartnerHrefs(doc);
        return hs.length === 4
          && hs.map(h => h.where).join() === 'email,outlook-only,outlook-vml,comment'
          && hs.map(h => h.tag).join() === 'a,a,v:roundrect,a'
          && hs.every(h => doc.slice(h.valueStart, h.valueEnd) === h.value);
      },
      description: 'Both quote styles are read, the owning tag and its comment context are classified, and offsets slice back to the value.',
    },
    {
      label: 'Partner cleanup: view-in-browser link and its now-empty paragraph are removed',
      check() {
        const r = removeMailchimpArtifacts(PC_DOC('<p>' + PC_LINK('campaign-archive.com', 'View') + '</p><p>Keep</p>'));
        return r.html === PC_DOC('<p>Keep</p>') && r.removed.length === 1 && r.removed[0].status === 'removed: Mailchimp';
      },
      description: 'The paragraph holding only the link goes with it; neighbouring content is untouched.',
    },
    {
      label: 'Partner cleanup: forward-to-friend removed from both the HTML and the VML copy',
      check() {
        const vml = pcMso('<v:roundrect href="https://us1.forward-to-friend.com/f?u=1"><v:textbox>Refer</v:textbox></v:roundrect>');
        const r = removeMailchimpArtifacts(PC_DOC('<p>Hi</p>' + vml + '<p>' + PC_LINK('forward-to-friend.com', 'Refer') + '</p>'));
        return r.html === PC_DOC('<p>Hi</p>' + pcMso('') + '') && r.removed.length === 2
          && r.removed.map(x => x.where).sort().join() === 'email,outlook-vml';
      },
      description: 'The VML copy inside the conditional comment is cut out without touching the comment itself; the HTML copy goes with its empty paragraph.',
    },
    {
      label: 'Partner cleanup: a link alone in a table cell empties the cell but keeps it',
      check() {
        const tbl = (a) => '<table><tbody><tr><td>' + a + '</td><td>Keep</td></tr></tbody></table>';
        const r = removeMailchimpArtifacts(PC_DOC(tbl(PC_LINK('list-manage.com', 'Prefs'))));
        return r.html === PC_DOC(tbl('')) && r.removed.length === 1;
      },
      description: 'A td whose row still has other cells keeps its shape: only its content is removed.',
    },
    {
      label: 'Partner cleanup: removal never crosses a comment boundary',
      check() {
        const half = '<div>' + pcMso('<table><tr><td>') + '<p>' + PC_LINK('campaign-archive.com', 'View') + '</p></div>' + pcMso('</td></tr></table>');
        const r1 = removeMailchimpArtifacts(PC_DOC(half));
        const kept = PC_DOC('<div>' + pcMso('<table><tr><td>') + '</div>' + pcMso('</td></tr></table>'));
        const straddle = '<a href="https://us1.list-manage.com/x">x' + pcMso('</a>');
        const r2 = removeMailchimpArtifacts(PC_DOC(straddle));
        const piped = buildPartnerNewsletter(PC_DOC(PC_FOOT('<p>' + PC_DISC + '</p>') + straddle), PC_PARTS);
        return r1.html === kept
          && r2.html === PC_DOC(straddle) && r2.removed.length === 0
          && piped.error === humanizePartnerError('mailchimp-link-left');
      },
      description: 'A wrapper that holds only half of an Outlook table pair is not removed; a link whose element straddles a comment is left alone, and the leftover guard then blocks the output.',
    },
    {
      label: 'Partner cleanup: list-manage link outside the footer is removed',
      check() {
        const r = removeMailchimpArtifacts(PC_DOC('<p>Update ' + PC_LINK('list-manage.com', 'prefs') + '</p>'));
        return r.html === PC_DOC('<p>Update </p>') && r.removed.length === 1;
      },
      description: 'Any list-manage host, including subdomains, is an artifact wherever it sits.',
    },
    {
      label: 'Partner cleanup: tracking pixel comment removed',
      check() {
        const r = removeMailchimpArtifacts(PC_DOC('<p>A</p>' + PN_C + 'MCE_TRACKING_PIXEL' + PN_E));
        return r.html === PC_DOC('<p>A</p>') && r.removed.length === 1 && r.removed[0].status === 'removed: Mailchimp';
      },
      description: 'The placeholder comment goes and is recorded.',
    },
    {
      label: 'Partner cleanup: leftover *|MERGE|* tags raise a notice, not an error',
      check() {
        const src = PC_DOC('<p>*|MC:SUBJECT|* hi *|FNAME|*</p>' + PN_C + ' *|IGNORED|* ' + PN_E + PC_FOOT('<p>' + PC_DISC + '</p>'));
        const r = buildPartnerNewsletter(src, PC_PARTS);
        return r.error === '' && r.notices.length === 1
          && r.notices[0].startsWith('Partner newsletter:') && !/[<>]/.test(r.notices[0])
          && r.notices[0].includes('*|MC:SUBJECT|*') && !r.notices[0].includes('IGNORED')
          && r.html.includes('*|MC:SUBJECT|*');
      },
      description: 'Merge tags are listed (outside comments only) and left in place; they never block Copy.',
    },
    {
      label: 'Partner footer: KP footer after the last </center> with address, partner line and {{{unsubscribe}}}',
      check() {
        const r = buildPartnerNewsletter(PC_DOC('<p>Body</p>' + PC_FOOT('<p>' + PC_DISC + '</p>')));
        const i = r.html.indexOf('kp-partner-footer');
        return r.error === '' && i > r.html.lastIndexOf('</center>') && i < r.html.lastIndexOf('</body>')
          && r.html.includes('Keller Postman LLC')
          && r.html.includes('150 North Riverside Plaza, Suite 4100, Chicago, IL 60606')
          && r.html.includes('Our partner firm: Sweet James Accident Attorneys')
          && r.html.includes('href="{{{unsubscribe}}}"');
      },
      description: 'Uses the real compiled footer: it follows the partner layout and carries the unsubscribe token.',
    },
    {
      label: 'Partner footer: disclaimer inside the Mailchimp footer is carried verbatim',
      check() {
        const p = '<p style="font-size: 8px">' + PC_DISC + ' "q"</p>';
        const r = buildPartnerNewsletter(PC_DOC('<p>Body</p>' + PC_FOOT('<p>Address</p>' + p)), PC_PARTS);
        return r.error === '' && r.html.split(p).length - 1 === 1
          && r.html.indexOf(p) > r.html.lastIndexOf('</center>')
          && !r.html.includes('mceFooterSection') && !r.html.includes('Address');
      },
      description: 'The disclaimer element is lifted out of the removed footer byte for byte and lands in the KP footer slot, exactly once.',
    },
    {
      label: 'Partner footer: disclaimer outside the footer stays in place and is not duplicated',
      check() {
        const p = '<p>' + PC_DISC + '</p>';
        const r = buildPartnerNewsletter(PC_DOC(p + PC_FOOT('<p>Address</p>')), PC_PARTS);
        return r.error === '' && r.html.split(p).length - 1 === 1
          && r.html.indexOf(p) < r.html.lastIndexOf('</center>')
          && r.html.includes('F||') && !r.html.includes('Address');
      },
      description: 'When the disclaimer is not part of the removed footer it is left where it is and the footer slot stays empty.',
    },
    {
      label: 'Partner footer: a body mention of attorney advertising does not displace the footer disclaimer',
      check() {
        const body = '<p>This is attorney advertising.</p>';
        const p = '<p>' + PC_DISC + '</p>';
        const r = buildPartnerNewsletter(PC_DOC(body + PC_FOOT('<p>Address</p>' + p)), PC_PARTS);
        return r.error === '' && r.html.split(p).length - 1 === 1
          && r.html.indexOf(p) > r.html.lastIndexOf('</center>')
          && r.html.includes(body) && !r.html.includes('Address');
      },
      description: 'A disclaimer-like sentence in the body does not stop the full footer disclaimer from being carried into the KP footer.',
    },
    {
      label: 'Partner footer: a second attorney-advertising mention in the footer does not drop the full disclaimer',
      check() {
        const h = '<p>Attorney Advertising</p>';
        const p = '<p>' + PC_DISC + '</p>';
        const r = buildPartnerNewsletter(PC_DOC('<p>Body</p>' + PC_FOOT('<p>Address</p>' + h + p)), PC_PARTS);
        const tail = r.html.slice(r.html.lastIndexOf('</center>'));
        return r.error === '' && r.html.split(p).length - 1 === 1 && r.html.split(h).length - 1 === 1
          && tail.includes(h + p) && !r.html.includes('Address');
      },
      description: 'Every disclaimer-matching element inside the removed footer is carried, in order, so an earlier heading cannot hide the full disclaimer.',
    },
    {
      label: 'Partner footer: a matching cell containing a matching paragraph is carried once',
      check() {
        const p = '<p>' + PC_DISC + '</p>';
        const r = buildPartnerNewsletter(PC_DOC(PC_FOOT('<table><tbody><tr><td>Attorney Advertising ' + p + '</td></tr></tbody></table>')), PC_PARTS);
        const tail = r.html.slice(r.html.lastIndexOf('</center>'));
        return r.error === '' && r.html.split(p).length - 1 === 1 && tail.includes(p);
      },
      description: 'A hit nested inside another hit element is not duplicated in the KP footer.',
    },
    {
      label: 'Partner footer: an &nbsp; disclaimer is carried alongside a short heading',
      check() {
        const h = '<p>ATTORNEY ADVERTISING</p>';
        const p = '<p>Attorney&nbsp;Advertising. Prior results do not guarantee a similar outcome.</p>';
        const r = buildPartnerNewsletter(PC_DOC('<p>Body</p>' + PC_FOOT('<p>Address</p>' + h + p)), PC_PARTS);
        const tail = r.html.slice(r.html.lastIndexOf('</center>'));
        return r.error === '' && tail.includes(h + p) && !r.html.includes('Address');
      },
      description: 'A disclaimer joined by a non-breaking space is matched, so a short heading cannot hide it.',
    },
    {
      label: 'Partner footer: a disclaimer split by <br> is found',
      check() {
        const p = '<p>Attorney<br>advertising. Prior results do not guarantee a similar outcome.</p>';
        const r = buildPartnerNewsletter(PC_DOC('<p>Body</p>' + PC_FOOT('<p>Address</p>' + p)), PC_PARTS);
        return r.error === '' && r.html.split(p).length - 1 === 1;
      },
      description: 'A line break between the two words no longer makes the disclaimer invisible to the matcher.',
    },
    {
      label: 'Partner footer: a disclaimer with a styled lead-in carries its whole sentence',
      check() {
        const cell = '<strong>Attorney Advertising.</strong> Prior results do not guarantee a similar outcome. SweetJames.com';
        const r = buildPartnerNewsletter(PC_DOC(PC_FOOT(cell)), PC_PARTS);
        const tail = r.html.slice(r.html.lastIndexOf('</center>'));
        return r.error === '' && tail.split(cell).length - 1 === 1;
      },
      description: 'A <strong> lead-in inside the cell must not cut the rest of the legally required sentence.',
    },
    {
      label: 'Partner: parts with only footer keys still get the real KP header',
      check() {
        const r = buildPartnerNewsletter(PC_DOC('<p>Body</p>' + PC_FOOT('<p>' + PC_DISC + '</p>')), { footerHtml: PC_FOOTER_STUB, footerError: '' });
        return r.error === '' && r.html.includes('class="kp-partner-header"') && !r.html.includes('undefined');
      },
      description: 'Missing header keys fall back to the memoized header instead of undefined.',
    },
    {
      label: "Partner footer: a '$&' inside the disclaimer survives the slot replacement",
      check() {
        const p = '<p>Attorney Advertising. Save $& and $1 and $$ and $`.</p>';
        const r = buildPartnerNewsletter(PC_DOC(PC_FOOT(p)), PC_PARTS);
        return r.error === '' && r.html.split(p).length - 1 === 1;
      },
      description: 'Replacement patterns in partner text are literal because the slot is filled with a function replacer.',
    },
    {
      label: 'Partner footer: standalone footer compiles with zero MJML warnings at 660px',
      check() {
        const mjml = buildPartnerFooterMjml(phTpl, SWEET_JAMES_PARTNER.contentWidth);
        const f = getPartnerFooterHtml();
        return mjml2html(mjml, { validationLevel: 'soft' }).errors.length === 0 && mjml.includes('width="660px"')
          && f.error === '' && !/<(html|head|body|style)\b/i.test(f.html)
          && f.html.includes(PARTNER_DISCLAIMER_SLOT) && f.html.includes('class="kp-partner-footer"');
      },
      description: 'The footer is its own MJML document at the partner layout width and its fragment is body-only with the slot token intact.',
    },
    {
      label: 'Partner footer: gray gutter, white 660px section, no top rule',
      check() {
        const f = getPartnerFooterHtml().html;
        return /^\s*<div\b[^>]*background-color:#f1f1f1/i.test(f)
          && f.includes('max-width:660px')
          && f.includes('background-color:#ffffff')
          && !f.includes('#C9D0DC')
          && !buildPartnerFooterMjml(phTpl, SWEET_JAMES_PARTNER.contentWidth).includes('border-top')
          && f.includes(PARTNER_DISCLAIMER_SLOT);
      },
      description: 'The footer wrapper div carries the gutter, the section stays white, and the top rule is gone.',
    },
    {
      label: 'Partner footer: missing mceFooterSection blocks',
      check() {
        const r = buildPartnerNewsletter(PC_DOC('<p>' + PC_DISC + '</p>'), PC_PARTS);
        return r.error === humanizePartnerError('footer-missing') && r.error.startsWith('Partner newsletter:') && !/[<>]/.test(r.error);
      },
      description: 'Without the Mailchimp footer there is no safe way to remove its unsubscribe links, so Copy is blocked with a plain-English error.',
    },
    {
      label: 'Partner footer: attorney-advertising text inside a comment or an attribute is not a disclaimer',
      check() {
        const sneaky = PN_C + ' Attorney Advertising ' + PN_E + '<img alt="Attorney Advertising" src="a.png">';
        const r = buildPartnerNewsletter(PC_DOC(sneaky + PC_FOOT('<p>Address</p>')), PC_PARTS);
        return r.error === humanizePartnerError('disclaimer-missing');
      },
      description: 'Only visible text counts: a comment or an alt attribute that mentions attorney advertising must not satisfy the compliance check.',
    },
    {
      label: 'Partner footer: missing disclaimer blocks',
      check() {
        const r = buildPartnerNewsletter(PC_DOC(PC_FOOT('<p>Address</p>')), PC_PARTS);
        return r.error === humanizePartnerError('disclaimer-missing') && r.error.startsWith('Partner newsletter:') && !/[<>]/.test(r.error);
      },
      description: 'The SJ attorney-advertising disclaimer is a compliance requirement, so its absence blocks.',
    },
  ]);

  // --- Section 21d: UTM rewriting and link report (IDEA-010, TASK-050) ---
  harnessSection(body, 'Partner newsletter — UTM rewriting and link report');
  const UT_K = 'kellerpostman_newsletter';
  const UT_TAGS = 'utm_source=' + UT_K + '&utm_medium=email&utm_campaign=' + UT_K;
  const UT_TAGS_AMP = UT_TAGS.split('&').join('&amp;');
  const UT_ROWS = [
    { label: 'UTM: untagged link gets all four tags', input: 'https://sweetjames.com/a', content: 'apply_today',
      expected: 'https://sweetjames.com/a?' + UT_TAGS_AMP + '&amp;utm_content=apply_today' },
    { label: 'UTM: existing utm_source overwritten, never duplicated', input: 'https://sweetjames.com/a?utm_source=newsletter&utm_medium=email',
      expected: 'https://sweetjames.com/a?utm_source=' + UT_K + '&utm_medium=email&utm_campaign=' + UT_K },
    { label: 'UTM: duplicate utm_source collapsed to one', input: 'https://sweetjames.com/a?utm_source=a&x=1&utm_source=b',
      expected: 'https://sweetjames.com/a?utm_source=' + UT_K + '&x=1&utm_medium=email&utm_campaign=' + UT_K },
    { label: 'UTM: partner utm_campaign kept', input: 'https://sweetjames.com/a?utm_campaign=Sep26',
      expected: 'https://sweetjames.com/a?utm_campaign=Sep26&amp;utm_source=' + UT_K + '&amp;utm_medium=email' },
    { label: 'UTM: empty utm_campaign filled with kellerpostman_newsletter', input: 'https://sweetjames.com/a?utm_campaign=&utm_source=x',
      expected: 'https://sweetjames.com/a?utm_campaign=' + UT_K + '&utm_source=' + UT_K + '&utm_medium=email' },
    { label: 'UTM: existing utm_content kept', input: 'https://sweetjames.com/a?utm_content=mine', content: 'heading',
      expected: 'https://sweetjames.com/a?utm_content=mine&amp;utm_source=' + UT_K + '&amp;utm_medium=email&amp;utm_campaign=' + UT_K },
    { label: 'UTM: other params (cpc=y) untouched and in place', input: 'https://sweetjames.com/a?x=1&cpc=y&utm_source=newsletter&utm_medium=email&utm_campaign=Sep26&z=%20q+r',
      expected: 'https://sweetjames.com/a?x=1&cpc=y&utm_source=' + UT_K + '&utm_medium=email&utm_campaign=Sep26&z=%20q+r' },
    { label: 'UTM: &amp; separators preserved', input: 'https://sweetjames.com/a?x=1&amp;utm_source=n',
      expected: 'https://sweetjames.com/a?x=1&amp;utm_source=' + UT_K + '&amp;utm_medium=email&amp;utm_campaign=' + UT_K },
    { label: 'UTM: raw & separators preserved', input: 'https://sweetjames.com/a?x=1&y=2',
      expected: 'https://sweetjames.com/a?x=1&y=2&utm_source=' + UT_K + '&utm_medium=email&utm_campaign=' + UT_K },
    { label: 'UTM: #fragment stays after the query', input: 'https://sweetjames.com/a?x=1#sec',
      expected: 'https://sweetjames.com/a?x=1&amp;' + UT_TAGS_AMP + '#sec' },
    { label: 'UTM: double slash in path preserved', input: 'https://sweetjames.com/2026//?utm_source=n',
      expected: 'https://sweetjames.com/2026//?utm_source=' + UT_K + '&amp;utm_medium=email&amp;utm_campaign=' + UT_K },
  ];
  renderHarnessRows(body, UT_ROWS, (f) => {
    const actual = rewritePartnerUtm(f.input, f.content || '');
    return { actual, pass: actual === f.expected, fields: [['Content label', f.content || '']] };
  }, { json: true });

  const UT_STRIP = (h) => { let o = '', p = 0; findPartnerHrefs(h).forEach(x => { o += h.slice(p, x.valueStart); p = x.valueEnd; }); return o + h.slice(p); };
  const UT_DOC = (inner) => '<!DOCTYPE html><html><head><title>T</title></head><body><center>' + inner + '</center></body></html>';
  const UT_LINK = 'https://sweetjames.com/x?a=1&amp;b=2';
  renderPredicateFixtures(body, [
    {
      label: 'UTM: allowlist accepts sweetjames.com and www.sweetjames.com',
      check() {
        return ['https://sweetjames.com/', 'https://www.sweetjames.com/x?a=1', 'HTTPS://SweetJames.com/', 'http://blog.sweetjames.com/p']
          .every(u => classifyPartnerHref(u) === 'rewrite');
      },
      description: 'The apex domain, www and other subdomains are rewritten, case-insensitively.',
    },
    {
      label: 'UTM: lookalike domains are not allowlisted',
      check() {
        return ['https://sweetjames.com.evil.test/', 'https://notsweetjames.com/', 'https://evil-sweetjames.com/', 'https://sweetjames.com@evil.test/', 'https://evil.test/?u=sweetjames.com']
          .every(u => classifyPartnerHref(u) === 'skipped: third-party');
      },
      description: 'Only the hostname decides; suffix tricks, userinfo and query mentions do not match.',
    },
    {
      label: 'UTM: host edge cases (port, encoded dot, javascript: tail) classify safely',
      check() {
        return classifyPartnerHref('https://WWW.SweetJames.com:8443/x') === 'rewrite'
          && classifyPartnerHref('https://sweetjames.com%2eevil.test/') !== 'rewrite'
          && classifyPartnerHref('javascript:alert(1)//sweetjames.com') === 'skipped: unreadable URL';
      },
      description: 'A port and uppercase still match, while an encoded-dot lookalike and a javascript: URL never reach the rewrite path.',
    },
    {
      label: 'UTM: rewriting an already-rewritten href is a no-op',
      check() {
        const inputs = ['https://sweetjames.com/a', 'https://sweetjames.com/a?x=1&utm_source=n#f', 'https://sweetjames.com/a?x=1&amp;y=2'];
        return inputs.every(u => { const once = rewritePartnerUtm(u, 'apply_today'); return rewritePartnerUtm(once, 'apply_today') === once; });
      },
      description: 'Running the rewrite twice (for example a second Copy) yields the same href, so tags never pile up.',
    },
    {
      label: 'UTM: skip statuses for social, tel:, mailto:, third-party, {{{unsubscribe}}} and #anchor',
      check() {
        const cases = [
          ['https://www.instagram.com/sj', 'skipped: social'], ['https://youtu.be/abc', 'skipped: social'],
          ['tel:+18005551212', 'skipped: phone'], ['mailto:a@b.co', 'skipped: mailto'],
          ['https://example.com/x?utm_source=n', 'skipped: third-party'], ['{{{unsubscribe}}}', 'skipped: unsubscribe'],
          ['{{{other}}}', 'skipped: merge field'], ['#top', 'skipped: anchor'], ['not a url', 'skipped: unreadable URL'], ['', 'skipped: unreadable URL'],
          ['sms:+18005551212', 'skipped: unreadable URL'],
        ];
        const doc = UT_DOC(cases.map(c => '<a href="' + c[0] + '">x</a>').join(''));
        const r = rewritePartnerLinks(doc);
        return cases.every(c => classifyPartnerHref(c[0]) === c[1])
          && r.html === doc && r.links.length === cases.length && r.links.every((l, i) => l.status === cases[i][1] && l.after === l.before);
      },
      description: 'Each non-allowlisted href gets its own reason and the document comes back byte for byte.',
    },
    {
      label: 'UTM: mso-comment and VML hrefs rewritten exactly like the HTML copy',
      check() {
        const doc = UT_DOC('<h2>Go now</h2>' + PN_C + '[if mso]><a href="' + UT_LINK + '">o</a><v:roundrect href="' + UT_LINK + '"></v:roundrect><![endif]' + PN_E
          + '<a href="' + UT_LINK + '">h</a>');
        const r = rewritePartnerLinks(doc);
        const afters = r.links.map(l => l.after);
        return r.links.length === 3 && afters[0] === afters[1] && afters[1] === afters[2] && afters[0] !== UT_LINK
          && r.links.map(l => l.where).join() === 'outlook-only,outlook-vml,email'
          && afters[0].includes('utm_content=go_now') && r.links.every(l => l.status === 'rewritten');
      },
      description: 'The Outlook-only copy, the VML button and the plain HTML link of one button end up with identical hrefs.',
    },
    {
      label: 'UTM: hrefs inside a plain comment are skipped',
      check() {
        const doc = UT_DOC(PN_C + ' <a href="' + UT_LINK + '">x</a> ' + PN_E + '<p>t</p>');
        const r = rewritePartnerLinks(doc);
        return r.html === doc && r.links.length === 1 && r.links[0].status === 'skipped: inside comment' && r.links[0].where === 'comment';
      },
      description: 'Commented-out markup is reported but never rewritten.',
    },
    {
      label: 'UTM: <link href> in the head is not reported',
      check() {
        const doc = '<!DOCTYPE html><html><head><link href="https://sweetjames.com/s.css" rel="stylesheet"></head><body><center><p>t</p></center></body></html>';
        const r = rewritePartnerLinks(doc);
        return r.html === doc && r.links.length === 0;
      },
      description: 'Stylesheet links are not clickable links, so they are neither rewritten nor listed.',
    },
    {
      label: 'UTM: utm_content slug from the nearest preceding heading',
      check() {
        const doc = UT_DOC('<h1>First</h1><a href="https://sweetjames.com/a">1</a><h2 style="x">Apply <b>Today</b>, it\'s free!</h2><a href="https://sweetjames.com/b">2</a>');
        const r = rewritePartnerLinks(doc);
        return r.links[0].label === 'first' && r.links[0].after.includes('utm_content=first')
          && r.links[1].label === 'apply_today_its_free' && r.links[1].after.includes('utm_content=apply_today_its_free')
          && slugifyPartnerLabel('A'.repeat(60)).length === 50 && slugifyPartnerLabel('  --Hi!! There--  ') === 'hi_there';
      },
      description: 'Each link takes the slug of the last heading above it: lowercase, apostrophes dropped, other runs become underscores, 50 characters at most.',
    },
    {
      label: 'UTM: no heading before the link means no utm_content',
      check() {
        const doc = UT_DOC('<a href="https://sweetjames.com/a">1</a><h2>Later</h2>');
        const r = rewritePartnerLinks(doc);
        return r.links[0].label === '' && !r.links[0].after.includes('utm_content');
      },
      description: 'A heading that comes after the link does not label it.',
    },
    {
      label: 'UTM: bytes outside href values are unchanged',
      check() {
        const doc = UT_DOC('<h2>H</h2><p style="a:b">t &amp; u</p><a  class="c" href=\'' + UT_LINK + '\'  >x</a>' + PN_C + '[if mso]><v:roundrect href="' + UT_LINK + '" arcsize="10%"></v:roundrect><![endif]' + PN_E + '<a href="tel:1">p</a>');
        const r = rewritePartnerLinks(doc);
        return r.html !== doc && UT_STRIP(r.html) === UT_STRIP(doc);
      },
      description: 'Cutting every href value out of the input and the output leaves identical strings.',
    },
    {
      label: 'Report: URLs are HTML-escaped and counts are correct',
      check() {
        const bad = 'https://sweetjames.com/?a=<b>"x"&amp;y';
        const rep = buildLinkReportHtml([
          { before: bad, after: bad + '&amp;utm_source=k', status: 'rewritten', where: 'email' },
          { before: 'https://example.com/', after: 'https://example.com/', status: 'skipped: third-party', where: 'outlook-only' },
          { before: 'https://x.list-manage.com/<i>', after: '', status: 'removed: Mailchimp', where: 'comment' },
        ]);
        return !rep.html.includes('<b>') && !rep.html.includes('<i>') && rep.html.includes('&lt;b&gt;&quot;x&quot;&amp;amp;y')
          && rep.html.includes('(removed)') && rep.html.includes('Outlook-only copy')
          && rep.summary === '3 links · 1 rewritten · 1 skipped · 1 removed'
          && (rep.html.match(/<tr/g) || []).length === 4;
      },
      description: 'Every URL cell is escaped (so markup in a URL cannot inject), removed items show (removed), and the summary counts match.',
    },
    {
      label: 'Report: #linkReportModal, #linkReportCopy and #linkReportCancel exist',
      check() {
        return !!document.getElementById('linkReportModal') && !!document.getElementById('linkReportCopy')
          && !!document.getElementById('linkReportCancel') && !!document.getElementById('linkReportBody');
      },
      description: 'The report modal and its buttons are in the page.',
    },
  ]);

  // --- Section 21e: source lint (IDEA-010, TASK-051) ---
  harnessSection(body, 'Partner newsletter — source lint');
  const LT_ISSUE = { year: 2026, month: 10, basis: 'test' };
  const LT_DOC = (inner) => '<!DOCTYPE html><html><head><title>T</title></head><body><center>' + inner + '</center></body></html>';
  const LT_LINT = (inner, out) => lintPartnerSource(LT_DOC(inner), out === undefined ? LT_DOC(inner) : out, LT_ISSUE);
  const LT_CODES = (list) => list.map(l => l.code).join();
  const LT_OPEN = '{' + '{';
  renderPredicateFixtures(body, [
    {
      label: 'Lint: dev storage host flagged; production host not',
      check() {
        const bad = LT_LINT('<img src="https://sawa-dev-2-storage-bucket.storage.googleapis.com/p.png">');
        const good = LT_LINT('<img src="https://storage.googleapis.com/sweetjames-prod/p.png"><img src="https://cdn.sweetjames.com/a.png">');
        return LT_CODES(bad) === 'dev-image' && bad[0].message.startsWith('Sweet James file: ') && bad[0].message.includes('sawa-dev-2-storage-bucket.storage.googleapis.com')
          && !good.some(l => l.code === 'dev-image');
      },
      description: 'A host label such as dev or staging flags an image src; ordinary hosts do not.',
    },
    {
      label: 'Lint: tiktok.com home flagged; a profile URL not',
      check() {
        const bad = LT_LINT('<a href="https://tiktok.com/">t</a><a href="https://www.tiktok.com">u</a>');
        const good = LT_LINT('<a href="https://www.tiktok.com/@sweetjames">t</a>');
        return bad.filter(l => l.code === 'generic-tiktok').length === 2 && !good.some(l => l.code === 'generic-tiktok');
      },
      description: 'A TikTok link with no path is flagged; one with a profile path is not.',
    },
    {
      label: 'Lint: campaign month mismatch flagged; matching month not',
      check() {
        const bad = LT_LINT('<a href="https://sweetjames.com/a?utm_campaign=Sep26">x</a><a href="https://sweetjames.com/b?utm_campaign=Sep26">y</a>');
        const good = LT_LINT('<a href="https://sweetjames.com/a?utm_campaign=Oct26">x</a><a href="https://sweetjames.com/a?utm_campaign=October2026">y</a><a href="https://sweetjames.com/a?utm_campaign=kellerpostman_newsletter">z</a><a href="https://sweetjames.com/a?utm_campaign=decision_time">w</a>');
        const yr = LT_LINT('<a href="https://sweetjames.com/a?utm_campaign=Oct25">x</a>');
        return bad.length === 1 && bad[0].code === 'campaign-month' && bad[0].message.includes('September 2026') && bad[0].message.includes('October 2026') && bad[0].message.includes('test')
          && good.length === 0 && yr.length === 1;
      },
      description: 'Sep26 in an October 2026 issue is flagged once per distinct value; Oct26, October2026, no month token and words that merely contain a month abbreviation are not; a wrong year alone is flagged.',
    },
    {
      label: 'Lint: double slash in path flagged; https:// not',
      check() {
        const bad = LT_LINT('<a href="https://sweetjames.com/blog/x//?a=1">x</a>');
        const good = LT_LINT('<a href="https://sweetjames.com/blog/x/?a=1&amp;u=https://e.com//y">x</a>');
        return LT_CODES(bad) === 'double-slash' && !good.some(l => l.code === 'double-slash');
      },
      description: 'A // after the host and before the query is flagged; the scheme and a // inside the query are not.',
    },
    {
      label: 'Lint: {{ in the source flagged',
      check() {
        const bad = LT_LINT('<p>Hi ' + LT_OPEN + 'name}}</p>');
        const good = LT_LINT('<p>Hi there</p>');
        return LT_CODES(bad) === 'handlebars-braces' && bad[0].message.includes('merge field') && LT_CODES(good) === '';
      },
      description: 'Handlebars-style braces in the partner file are flagged; plain text is not.',
    },
    {
      label: 'Lint: inOutput false when the URL was removed from the output',
      check() {
        const inner = '<a href="https://tiktok.com/">t</a><img src="https://dev.example.com/a.png">';
        const kept = LT_LINT(inner);
        const gone = LT_LINT(inner, LT_DOC('<p>nothing</p>'));
        return kept.length === 2 && kept.every(l => l.inOutput && !l.message.includes('Not in the Keller Postman'))
          && gone.length === 2 && gone.every(l => !l.inOutput && l.message.includes('Not in the Keller Postman version'))
          && gone.find(l => l.code === 'dev-image').message.includes('removed with the Mailchimp footer');
      },
      description: 'A warning for a URL missing from the final html says so; one still present does not.',
    },
    {
      label: 'Lint: inOutput survives UTM rewriting of the query',
      check() {
        const link = 'https://sweetjames.com/x//?utm_campaign=Sep26';
        const r = lintPartnerSource(LT_DOC('<a href="' + link + '">x</a>'), LT_DOC('<a href="' + rewritePartnerUtm(link, 'h') + '">x</a>'), LT_ISSUE);
        return r.length === 2 && r.every(l => l.inOutput);
      },
      description: 'URLs are matched in the output without their query, because the rewrite changes the query.',
    },
    {
      label: 'Lint: mso/VML duplicates of one href produce one warning',
      check() {
        const link = 'https://sweetjames.com/x//?utm_campaign=Sep26';
        const r = LT_LINT(PN_C + '[if mso]><a href="' + link + '">o</a><v:roundrect href="' + link + '"></v:roundrect><![endif]' + PN_E + '<a href="' + link + '">h</a>');
        return r.filter(l => l.code === 'double-slash').length === 1 && r.filter(l => l.code === 'campaign-month').length === 1;
      },
      description: 'Warnings are deduplicated by code and URL.',
    },
    {
      label: 'Lint: hrefs inside a plain comment are not linted',
      check() {
        return LT_LINT(PN_C + ' <a href="https://tiktok.com/">t</a> ' + PN_E + '<p>t</p>').length === 0;
      },
      description: 'Commented-out links are not shipped, so they raise no warning.',
    },
    {
      label: 'Lint: issue month from MMDDYY file name, else current month',
      check() {
        const now = new Date(2026, 0, 15);
        const a = partnerIssueDate('SJ-Newsletter-100126.html', now);
        const b = partnerIssueDate('', now);
        const c = partnerIssueDate('x-139926.html', now);
        const d = partnerIssueDate('x-103226.html', now);
        return a.month === 10 && a.year === 2026 && a.basis.includes('SJ-Newsletter-100126.html')
          && b.month === 1 && b.year === 2026 && b.basis.includes('current month')
          && c.month === 1 && d.month === 1;
      },
      description: 'A valid MMDDYY in the file name sets the issue month; an invalid month or day, or no name, falls back to the supplied date.',
    },
    {
      label: 'Report: source warnings list rendered only when lint is non-empty',
      check() {
        const links = [{ before: 'https://sweetjames.com/', after: 'https://sweetjames.com/', status: 'unchanged (already tagged)', where: 'email' }];
        const none = buildLinkReportHtml(links, []);
        const dflt = buildLinkReportHtml(links);
        const some = buildLinkReportHtml(links, [{ code: 'x', message: 'Sweet James file: <b>bad</b> thing', url: '', inOutput: true }]);
        return !none.html.includes('Source warnings') && !dflt.html.includes('Source warnings') && !none.summary.includes('warning')
          && some.html.startsWith('<h3>Source warnings</h3><ul><li>') && !some.html.includes('<b>') && some.html.includes('&lt;b&gt;')
          && some.html.indexOf('Source warnings') < some.html.indexOf('<table') && some.summary.endsWith('1 source warning');
      },
      description: 'The list sits above the table, escapes its text, adds to the summary, and is absent for an empty list.',
    },
    {
      label: 'Lint: never sets error or changes the html',
      check() {
        const doc = PC_DOC('<p>' + LT_OPEN + 'x}}</p><a href="https://tiktok.com/">t</a>' + PC_FOOT(PC_DISC));
        const withLint = buildPartnerNewsletter(doc, PC_PARTS, { issue: LT_ISSUE });
        return withLint.error === '' && withLint.lint.length > 0 && withLint.html.includes('https://tiktok.com/') && buildPartnerNewsletter('', PC_PARTS).lint.length === 0;
      },
      description: 'A source with warnings still builds, and the output keeps the flagged content.',
    },
  ]);

  // --- Partner copy gate: validatePartnerCopy via runPartnerCopyAction and openLinkReport ---
  harnessSection(body, 'Partner newsletter — copy gate (validatePartnerCopy)');
  (function () {
    const PASTE = 'Paste or upload the partner newsletter';
    const CANT = 'Can’t copy yet — see the message above the preview';
    // Runs `act` with the partner pipeline stubbed, then restores every piece
    // of touched state in finally so later rows are unaffected.
    function withGateState(setup, act) {
      const saved = { mode: state.partnerMode, src: els.partnerSource.value, lh: state.lastHtml, lpr: state.lastPartnerResult,
        err: copyErrorEl.textContent, vis: copyErrorEl.classList.contains('visible'),
        bpn: hooks.buildPartnerNewsletter, wplh: hooks.withPreviewLinkHandler, cttc: hooks.copyTextToClipboard, srcdoc: els.preview.srcdoc };
      const log = { copied: null, builds: 0 };
      try {
        state.partnerMode = true;
        hooks.copyTextToClipboard = (t) => { log.copied = t; return Promise.resolve('copied'); };
        const stub = setup.bpn;
        hooks.buildPartnerNewsletter = function () { log.builds++; return stub.apply(this, arguments); };
        if (setup.wplh) hooks.withPreviewLinkHandler = setup.wplh;
        els.partnerSource.value = setup.src;
        state.lastHtml = setup.lh ?? '';
        state.lastPartnerResult = setup.lpr ?? null;
        copyErrorEl.textContent = ''; clearAllInvalid();
        linkReportModal.classList.remove('visible');
        act();
        log.err = copyErrorEl.textContent;
        log.invalid = els.partnerSource.classList.contains('invalid');
        log.modal = linkReportModal.classList.contains('visible');
        log.lastHtml = state.lastHtml;
        return log;
      } finally {
        clearCopyErrorTimer(); clearAllInvalid(); linkReportModal.classList.remove('visible');
        hooks.buildPartnerNewsletter = saved.bpn; hooks.withPreviewLinkHandler = saved.wplh; hooks.copyTextToClipboard = saved.cttc;
        state.partnerMode = saved.mode; els.partnerSource.value = saved.src; state.lastHtml = saved.lh; state.lastPartnerResult = saved.lpr;
        copyErrorEl.textContent = saved.err; copyErrorEl.classList.toggle('visible', saved.vis); els.preview.srcdoc = saved.srcdoc;
      }
    }
    const okResult = () => ({ html: '<p>OKHTML</p>', notices: [], lint: [], links: [], unwrapped: false, sourceHtml: '', error: '', empty: false });
    const errResult = () => ({ html: '', notices: [], lint: [], links: [], unwrapped: false, sourceHtml: '<p>src</p>', error: 'boom', empty: false });
    const throwing = () => { throw new Error('x'); };
    const stale = { links: [], lint: [] };
    const actions = { copy: () => { runPartnerCopyAction().catch(() => {}); }, report: () => { openLinkReport(); } };
    const cases = [
      ['empty source with stale lastHtml', { src: '   ', lh: 'STALE', lpr: stale, bpn: okResult },
        l => l.err === PASTE && l.invalid && l.builds === 0 && l.copied === null && !l.modal],
      ['render error result', { src: 'x', bpn: errResult },
        l => l.err === CANT && !l.invalid && l.builds === 1 && l.copied === null && !l.modal && l.lastHtml === ''],
      ['build throws, stale lastHtml, no previous result', { src: 'x', lh: 'STALE', bpn: throwing },
        l => l.err === CANT && !l.invalid && l.copied === null && !l.modal && l.lastHtml === ''],
      ['build throws, stale lastHtml and stale result', { src: 'x', lh: 'STALE', lpr: stale, bpn: throwing },
        l => l.err === CANT && l.copied === null && !l.modal],
      ['throw after lastHtml is set', { src: 'x', bpn: okResult, wplh: throwing },
        l => l.err === CANT && l.copied === null && !l.modal && l.lastHtml === ''],
      ['success', { src: 'x', bpn: okResult },
        l => l.err === '' && !l.invalid && l.builds === 1],
    ];
    const rows = [];
    for (const [name, setup, pred] of cases) for (const which of ['copy', 'report']) {
      rows.push({
        label: 'Copy gate (' + which + '): ' + name,
        description: 'Both entry points share validatePartnerCopy: the same message, invalid mark and build count; nothing is copied or opened on failure.',
        check() {
          const l = withGateState(setup, actions[which]);
          if (!pred(l)) return false;
          if (name !== 'success') return true;
          return which === 'copy' ? l.copied === '<p>OKHTML</p>' : (l.modal && l.copied === null);
        },
      });
    }
    renderPredicateFixtures(body, rows);
  })();

  // --- Section 22: Sweet James fixture (async, must stay the LAST section) ---
  // Later partner-newsletter tasks insert their synthetic sections ABOVE this
  // one and push their fixture rows into the `fixtures` array below.
  harnessSection(body, 'Partner newsletter — Sweet James fixture');
  const partnerFixtureSection = document.createElement('div');
  body.appendChild(partnerFixtureSection);
  (async () => {
    const PARTNER_FIXTURE_PATH = 'fixtures/SJ-Newsletter-100126.html';
    let src;
    try {
      const res = await fetch(PARTNER_FIXTURE_PATH, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      src = await res.text();
    } catch {
      renderPredicateFixtures(partnerFixtureSection, [{
        label: 'Read the Sweet James fixture over HTTP',
        check() { return false; },
        description: 'Serve the app from the repo root over http:// and make sure ' + PARTNER_FIXTURE_PATH + ' is committed. The Mac bundle ships without fixtures, so this section SKIPs there by design.',
      }], 'SKIPPED — fixture not available');
      return;
    }
    try {
      const un = unwrapPartnerHtml(src);
      const built = buildPartnerNewsletter(src);
      const fixtures = [
        {
          label: 'Fixture: outer wrapper detected and removed',
          check() { return un.unwrapped === true && !un.html.includes('Untitled Document'); },
          description: 'The Dreamweaver shell must be detected and its title must not survive.',
        },
        {
          label: 'Fixture: unwrapped document is a byte-exact slice of the file',
          check() { return un.html.length > 0 && src.includes(un.html); },
          description: 'The result must occur verbatim inside the original file.',
        },
        {
          label: 'Fixture: exactly one <html> open tag remains and a <center> is present',
          check() { return (un.html.match(/<html\b/gi) || []).length === 1 && /<center\b/i.test(un.html); },
          description: 'One inner document, with the center wrapper intact.',
        },
        {
          label: 'Fixture: pipeline reports no error',
          check() { return built.error === '' && !built.empty; },
          description: 'buildPartnerNewsletter accepts the real fixture.',
        },
        {
          label: 'Fixture: KP header inserted once, after the preheader, before the first <center>',
          check() {
            const h = getPartnerHeaderHtml().html;
            const out = injectPartnerHeader(un.html, h);
            const i = un.html.search(/<center/i);
            const afterBody = un.html.search(/<body/i);
            const pre = un.html.indexOf('display:none', afterBody);
            return h !== '' && out.error === ''
              && out.html.split('class="kp-partner-header"').length - 1 === 1
              && i === out.html.indexOf(h)
              && pre >= 0 && i > pre;
          },
          description: 'The header lands exactly where the first center begins, behind the hidden preheader, and only once.',
        },
        {
          label: 'Fixture: header splice changes nothing else',
          check() {
            const h = getPartnerHeaderHtml().html;
            const out = injectPartnerHeader(un.html, h);
            const i = out.html.indexOf(h);
            return out.error === '' && i > 0 && out.html.slice(0, i) + out.html.slice(i + h.length) === un.html;
          },
          description: 'Cutting the header back out must restore the unwrapped fixture byte for byte.',
        },
        {
          label: 'Fixture: no Mailchimp artifacts or footer remain',
          check() {
            return built.error === ''
              && ['campaign-archive.com', 'forward-to-friend.com', 'list-manage.com', 'MCE_TRACKING_PIXEL', '[UNIQID]', 'mceFooterSection']
                .every(k => !built.html.includes(k));
          },
          description: 'None of the six Mailchimp markers survives anywhere in the output, including the footer CSS rule.',
        },
        {
          label: 'Fixture: KP footer present with address, partner line and {{{unsubscribe}}}',
          check() {
            const i = built.html.indexOf('class="kp-partner-footer"');
            return built.error === '' && i > built.html.lastIndexOf('</center>')
              && built.html.includes('Keller Postman LLC')
              && built.html.includes('150 North Riverside Plaza, Suite 4100, Chicago, IL 60606')
              && built.html.includes('Our partner firm: Sweet James Accident Attorneys')
              && built.html.includes('href="{{{unsubscribe}}}"');
          },
          description: 'The KP footer follows the partner layout and carries the unsubscribe token.',
        },
        {
          label: 'Fixture: SJ disclaimer present verbatim exactly once',
          check() {
            const d = pnFindDisclaimer(un.html, findHtmlCommentRanges(un.html));
            if (!d) return false;
            const el = un.html.slice(d.el.start, d.el.end);
            return el.length > 100 && built.html.split(el).length - 1 === 1;
          },
          description: 'The disclaimer element sliced from the source (same matcher and enclosing-element logic) occurs exactly once in the output.',
        },
        {
          label: 'Fixture: conditional comment openers and closers stay balanced',
          check() {
            const opens = built.html.split(PN_C + '[if').length - 1;
            const closes = built.html.split('<![endif]' + PN_E).length - 1;
            return opens > 0 && opens === closes;
          },
          description: 'Removal never leaves an Outlook conditional comment half cut.',
        },
        {
          label: 'Fixture: removed Mailchimp links are recorded',
          check() {
            const rec = (host) => built.links.some(l => l.status === 'removed: Mailchimp' && l.before.includes(host));
            return rec('campaign-archive.com') && rec('forward-to-friend.com');
          },
          description: 'Every removed link is recorded for the link report.',
        },
        {
          label: 'Fixture: every sweetjames.com href (email, outlook-only, VML) carries exactly one utm_source=kellerpostman_newsletter and utm_medium=email and a utm_campaign',
          check() {
            const hs = findPartnerHrefs(built.html).filter(h => h.where !== 'comment' && classifyPartnerHref(h.value) === 'rewrite');
            const keys = (v) => v.slice(Math.max(0, v.indexOf('?') + 1)).split('#')[0].split(/&amp;|&/).filter(p => p !== '');
            const get = (v, k) => keys(v).filter(p => p.toLowerCase().startsWith(k + '='));
            return built.error === '' && hs.length > 0 && ['email', 'outlook-only', 'outlook-vml'].every(w => hs.some(h => h.where === w))
              && hs.every(h => {
                const s = get(h.value, 'utm_source'), m = get(h.value, 'utm_medium'), c = get(h.value, 'utm_campaign');
                return s.length === 1 && s[0] === 'utm_source=kellerpostman_newsletter' && m.length === 1 && m[0] === 'utm_medium=email'
                  && c.length === 1 && c[0].length > 'utm_campaign='.length;
              });
          },
          description: 'All three placements of every allowlisted link are tagged once, and the partner utm_campaign survives where it existed.',
        },
        {
          label: 'Fixture: every non-sweetjames.com href is byte-identical to the source',
          check() {
            const known = new Set(findPartnerHrefs(un.html).map(h => h.value));
            const kp = new Set(findPartnerHrefs(getPartnerHeaderHtml().html).concat(findPartnerHrefs(getPartnerFooterHtml().html)).map(h => h.value));
            const others = findPartnerHrefs(built.html).filter(h => h.where === 'comment' || classifyPartnerHref(h.value) !== 'rewrite');
            return built.error === '' && others.length > 0 && others.every(h => known.has(h.value) || kp.has(h.value));
          },
          description: 'Social, phone, mailto, third-party and comment hrefs in the output occur verbatim in the source (or in the KP header and footer).',
        },
        {
          label: 'Fixture: report has one record per href in the output plus the removed items',
          check() {
            const hs = findPartnerHrefs(built.html);
            const removed = built.links.filter(l => l.status.startsWith('removed'));
            const kept = built.links.filter(l => !l.status.startsWith('removed'));
            return removed.length > 0 && kept.length === hs.length && kept.every((l, i) => l.after === hs[i].value && l.where === hs[i].where)
              && built.links.length === hs.length + removed.length;
          },
          description: 'The link report lists every href occurrence in document order, each with its final value, plus the Mailchimp items that were removed.',
        },
        {
          label: 'Fixture: params other than utm_* are preserved on every rewritten link',
          check() {
            const rw = built.links.filter(l => l.status === 'rewritten');
            const split = (v) => { const h = v.indexOf('#'); const b = h === -1 ? v : v.slice(0, h); const q = b.indexOf('?'); return { path: q === -1 ? b : b.slice(0, q), frag: h === -1 ? '' : v.slice(h), pairs: (q === -1 ? '' : b.slice(q + 1)).split(/&amp;|&/).filter(p => p !== '') }; };
            const other = (ps) => ps.filter(p => !/^utm_(source|medium|campaign|content)=/i.test(p));
            return rw.length > 0 && rw.every(l => {
              const a = split(l.before), b = split(l.after);
              return a.path === b.path && a.frag === b.frag && other(a.pairs).join('\n') === other(b.pairs).join('\n');
            });
          },
          description: 'Path, fragment and every non-utm parameter (such as cpc=y) match the source in value and order.',
        },
        {
          label: 'Fixture: lint flags the dev-bucket image, the generic tiktok.com link, the Sep26 campaign in an October 2026 issue, and the double slash',
          check() {
            const b = buildPartnerNewsletter(src, undefined, { issue: { year: 2026, month: 10, basis: 'test' } });
            const codes = b.lint.map(l => l.code);
            return b.error === '' && ['dev-image', 'generic-tiktok', 'campaign-month', 'double-slash'].every(c => codes.includes(c))
              && !codes.includes('handlebars-braces') && b.html === built.html;
          },
          description: 'The four problems named in the idea are found in the real file; the issue date is fixed so the row does not depend on today.',
        },
      ];
      renderPredicateFixtures(partnerFixtureSection, fixtures);
    } catch {
      renderPredicateFixtures(partnerFixtureSection, [{
        label: 'FAIL — fixture rows crashed',
        check() { return false; },
        description: 'An exception was thrown while building the fixture rows.',
      }]);
    }
  })();
}
