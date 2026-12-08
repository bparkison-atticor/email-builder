import { state, hooks } from './state.js';
import mjml2html from 'https://esm.sh/mjml-browser@4.15.3';
import { templates, tenants } from './templates.js';
import { buildStandardMjml, isPlaceholderAsset, serializePromoCard, humanizePromoError } from './compile.js';
import { sanitizeLinkUrl, wireSegControl, escapeHtml, phoneDigits, buildLinkHref, normalizeLinkTarget, hasRichHtml, plainTextLength, humanizeTemplateError, humanizeMjmlError, classifyTemplateError, textHasTemplateFault, readStoredValue, writeStoredValue, createModuleToggle, isValidPhone, isHttpsUrl, validatePromoFields } from './helpers.js';
import { isLetterheadLayout, isLetterheadSMLayout, buildLetterheadMjml, buildLetterheadSMMjml } from './layouts/letterhead.js';
import { isNewsletterLayout, templateDestination, DESTINATION_UI, moosendPreviewLinks, NEWSLETTER_BLOCK_TYPES, buildNewsletterMjml, newsletterWarnings, nlCreateBlock, nlMoveBlock, nlRemoveBlock, nlDuplicateBlock, NEWSLETTER_DRAFT_MAX_BYTES, serializeNewsletterDraft, parseNewsletterDraft, humanizeDraftError } from './layouts/newsletter.js';
import { isReferralLayout, referralModuleAvailability, referralSectionsShown, referralAssetUrls, buildReferralMjml } from './layouts/referral.js';
import { isTurndownLayout, turndownVariantDefaults, buildTurndownMjml } from './layouts/turndown.js';
import { humanizePartnerError, buildLinkReportHtml, partnerIssueDate } from './partner.js';
import { scanTemplateDataPaths, getTestDataPath, setTestDataPath, removeTestDataPath, otherSavedKeys, isValidTestDataKey, withUnsetPaths, pruneUnsetLeaves } from './testdata.js';
import { TEST_DATA_STORAGE_KEY, SAMPLE_TEST_DATA, buildTestDataContext, safeAttrHtml, DARK_MODE_TRANSFORMS, DARK_MODE_CLIENT_NOTES } from './preview.js';
import { TENANT_STORAGE_KEY, tenantOfTemplate, listTenants, tenantTemplateGroups, firstTemplateKey, filterTemplateGroups, filterTenants, templateLabel, resolveStoredTenant, isTransactionalTemplate } from './template-groups.js';
import { createUrlVariableStore, filterLibraryForBrand } from './url-variables.js';
import { createListboxPicker } from './listbox-picker.js';
import { createSettingsPanel } from './settings-panel.js';
import { URL_VARIABLES_SECTION_ID, renderUrlVariablesSection } from './url-variables-section.js';
import { PROOF_CANVAS_LIMITS, ProofImageError, proofClipboardSupport, proofLibraryUrl, collectProofImageUrls, proofImageHost, proofCaptureBox, proofCaptureScale, proofBackgroundColor, humanizeProofImageError } from './proof-image.js';

// Populate the hidden template select (driven by the Tenant / Template pickers), alphabetically by label. Sorting here rather than
// reordering the `templates` literal keeps the map grouped by how it is edited
// (siblings like parrishDevaughn/parrishDevaughnEs stay adjacent in source) and
// means a brand added anywhere in the literal still lands in the right slot.
// localeCompare so accented and cased labels sort the way a reader expects.
export const templateSelect = document.getElementById('template');
Object.entries(templates)
  .sort(([, a], [, b]) => a.name.localeCompare(b.name))
  .forEach(([key, tpl]) => {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = tpl.name;
    templateSelect.appendChild(opt);
  });

export const els = {
  template: templateSelect,
  scopeSeg: document.getElementById('scopeSeg'),
  recipientSeg: document.getElementById('recipientSeg'),
  promoSeg: document.querySelector('.seg-promo'),
  preheader: document.getElementById('preheader'),
  preheaderCount: document.getElementById('preheaderCount'),
  ctaText: document.getElementById('ctaText'),
  ctaBody: document.getElementById('ctaBody'),
  ctaDestination: document.getElementById('ctaDestination'),
  promoHeadline: document.getElementById('promoHeadline'),
  promoImageUrl: document.getElementById('promoImageUrl'),
  promoUrl: document.getElementById('promoUrl'),
  promoBody: document.getElementById('promoBody'),
  ctaDestinationLabel: document.getElementById('ctaDestinationLabel'),
  ctaDestinationHint: document.getElementById('ctaDestinationHint'),
  ctaVariable: document.getElementById('ctaVariable'),
  ctaVariableHelp: document.getElementById('ctaVariableHelp'),
  ctaManageVariables: document.getElementById('ctaManageVariables'),
  ctaMicrocopyCount: document.getElementById('ctaMicrocopyCount'),
  preview: document.getElementById('preview'),
  copyBtn: document.getElementById('copyBtn'),
  proofImageBtn: document.getElementById('proofImageBtn'),
  warn: document.getElementById('warn'),
  testData: document.getElementById('testData'),
  testDataHint: document.getElementById('testDataHint'),
  testDataFields: document.getElementById('testDataFields'),
  testDataRawField: document.getElementById('testDataRawField'),
  testDataRows: document.getElementById('testDataRows'),
  testDataOther: document.getElementById('testDataOther'),
  testDataOtherRows: document.getElementById('testDataOtherRows'),
  testDataAddKey: document.getElementById('testDataAddKey'),
  testDataAddValue: document.getElementById('testDataAddValue'),
  testDataAddBtn: document.getElementById('testDataAddBtn'),
  testDataAddHint: document.getElementById('testDataAddHint'),
  testDataFieldsHint: document.getElementById('testDataFieldsHint'),
  ctaSeg: document.querySelector('.seg-cta'),
  bodyAboveTag: document.getElementById('bodyAboveTag'),
  bodyBelowTag: document.getElementById('bodyBelowTag'),
  calloutSeg: document.getElementById('calloutSeg'),
  stepsSeg: document.getElementById('stepsSeg'),
  calloutSegBody: document.getElementById('calloutSegBody'),
  stepsSegBody: document.getElementById('stepsSegBody'),
  bodyBelowSeg: document.getElementById('bodyBelowSeg'),
  bodyAboveSeg: document.getElementById('bodyAboveSeg'),
  testDataSeg: document.getElementById('testDataSeg'),
  preheaderDestHint: document.getElementById('preheaderDestHint'),
  newsletterSeg: document.getElementById('newsletterSeg'),
  nlIssueLabel: document.getElementById('nlIssueLabel'),
  nlSpanishUrl: document.getElementById('nlSpanishUrl'),
  nlBlocks: document.getElementById('nlBlocks'),
  nlBlocksEmpty: document.getElementById('nlBlocksEmpty'),
  nlAddType: document.getElementById('nlAddType'),
  nlAddBtn: document.getElementById('nlAddBtn'),
  nlDraftSave: document.getElementById('nlDraftSave'),
  nlDraftLoad: document.getElementById('nlDraftLoad'),
  nlDraftFile: document.getElementById('nlDraftFile'),
  nlDraftStatus: document.getElementById('nlDraftStatus'),
  headlineSeg: document.getElementById('headlineSeg'),
  headline: document.getElementById('headline'),
  signoffSeg: document.getElementById('signoffSeg'),
  signoff: document.getElementById('signoff'),
  calloutHeadline: document.getElementById('calloutHeadline'),
  calloutBody: document.getElementById('calloutBody'),
  calloutNote: document.getElementById('calloutNote'),
  referralSteps: [1, 2, 3, 4].map(n => document.getElementById(`referralStep${n}`)),
  partnerSeg: document.getElementById('partnerSeg'),
  partnerSource: document.getElementById('partnerSource'),
  partnerFile: document.getElementById('partnerFile'),
  partnerStatus: document.getElementById('partnerStatus'),
  formPanel: document.querySelector('.form-panel')
};

els.preheader.addEventListener('input', () => {
  els.preheaderCount.textContent = els.preheader.value.length;
});

// --- Quill rich text editors ---
// Override the default link sanitizer so {{variable}} and {{{variable}}}
// Handlebars tokens, in-page "#" anchors, and the schemes in
// LINK_SCHEME_ALLOWLIST are accepted without being stripped or mangled —
// everything else (javascript:, data:, vbscript:, etc.) is rejected. See
// sanitizeLinkUrl (js/helpers.js) for the allowlist check itself.
export const QuillLink = Quill.import('formats/link');
export class PassthroughLink extends QuillLink {
  // Delegates to sanitizeLinkUrl (js/helpers.js), the pure allowlist check
  // that the newsletter link builder shares.
  static sanitize(url) { return sanitizeLinkUrl(url); }
}
Quill.register(PassthroughLink, true);

export const richToolbar = [['bold', 'italic', 'link'], [{ list: 'ordered' }, { list: 'bullet' }]];
// Whitelist only the formats our toolbar exposes. This also governs paste:
// anything pasted with other formats (color, headers, images, tables,
// base64 data URLs, etc.) still gets stripped to plain text on the way in.
export const allowedFormats = ['bold', 'italic', 'link', 'list'];

export const bodyAboveQuill = new Quill('#bodyAbove', {
  modules: { toolbar: [...richToolbar] },
  formats: [...allowedFormats],
  theme: 'snow',
  placeholder: 'Enter copy. Bold, italics, lists, and links supported.'
});
bodyAboveQuill.root.setAttribute('aria-labelledby', 'bodyAboveLabel');

export const bodyBelowQuill = new Quill('#bodyBelow', {
  modules: { toolbar: [...richToolbar] },
  formats: [...allowedFormats],
  theme: 'snow',
  placeholder: 'Optional.'
});
bodyBelowQuill.root.setAttribute('aria-labelledby', 'bodyBelowLabel');

// Microcopy toolbar deliberately omits lists: this is one or two sentences
// under the button, and the compiled output passes convertTypedBullets:
// false, so the typed-bullet conversion never runs — fine print is never
// checked against BULLET_PREFIX, regardless of what glyph it starts with.
export const microcopyToolbar = [['bold', 'italic', 'link']];
export const microcopyFormats = ['bold', 'italic', 'link'];

export const ctaMicrocopyQuill = new Quill('#ctaMicrocopy', {
  modules: { toolbar: [...microcopyToolbar] },
  formats: [...microcopyFormats],
  theme: 'snow',
  placeholder: 'Optional. One or two supporting sentences.'
});
ctaMicrocopyQuill.root.setAttribute('aria-labelledby', 'ctaMicrocopyLabel');

// --- Link insert modal state (TASK-001) ---
let ownerEditor = null;
// Read-only accessor for the dev harness: it may observe the dialog owner but, as with any
// module-private `let`, must not hold a live binding to it.
export function getOwnerEditor() { return ownerEditor; }
let ownerRange = null;        // captured in openLinkModal; used in applyLink
let linkFocusTimer = null;    // pending setTimeout id from openLinkModal's destination-focus hop
export const linkModal = document.getElementById('linkModal');
export const linkDestination = document.getElementById('linkDestination');
export const linkDestinationLabel = document.getElementById('linkDestinationLabel');
export const linkDestinationHint = document.getElementById('linkDestinationHint');
export const linkVariableOptions = document.getElementById('linkVariableOptions');
export const linkTypeButtons = linkModal.querySelectorAll('.seg-control button[data-link-type]');
export const linkApply = document.getElementById('linkApply');

export function getLinkType() {
  const active = linkModal.querySelector('.seg-control button[data-link-type].active');
  return active ? active.dataset.linkType : 'phone';
}

export function updateLinkFields() {
  const type = getLinkType();
  linkDestinationHint.classList.remove('error');
  linkDestination.classList.remove('invalid');
  if (type === 'phone') {
    linkDestinationLabel.textContent = 'Phone number';
    linkDestination.placeholder = '555-123-4567';
    linkDestinationHint.textContent = 'Any format — non-digits stripped for tel: link.';
    linkDestination.removeAttribute('list');
  } else {
    linkDestination.setAttribute('list', 'linkVariableOptions');
    linkDestinationLabel.textContent = 'URL or variable name';
    linkDestination.placeholder = 'https://example.com or eligibilityLink';
    linkDestinationHint.textContent = 'A full https://… address, or a variable name (eligibilityLink or {{eligibilityLink}}). Saved variables appear as you type.';
  }
}

wireSegControl(linkTypeButtons, () => updateLinkFields());
// Typing after a refusal restores the normal hint.
linkDestination.addEventListener('input', () => {
  if (linkDestinationHint.classList.contains('error')) updateLinkFields();
});

// Rebuilt on every open from the brand-filtered library (no store subscription needed).
export function renderLinkVariableOptions() {
  linkVariableOptions.textContent = '';
  for (const e of ctaVariableEntries()) {
    const o = document.createElement('option');
    o.value = e.name;
    if (e.label !== e.name) o.label = e.label;
    linkVariableOptions.appendChild(o);
  }
}

export function openLinkModal(quill) {
  ownerEditor = quill;

  // Step 1: capture current selection (true = focus the editor first)
  ownerRange = quill.getSelection(true);
  if (!ownerRange) {
    ownerRange = { index: quill.getLength() - 1, length: 0 };
  }

  // Step 3: if cursor with no selection, try to expand to cover the full link span
  if (ownerRange.length === 0) {
    const fmt = quill.getFormat(ownerRange.index, 1);
    if (fmt.link) {
      // Walk backward to find link start
      let start = ownerRange.index;
      while (start > 0 && quill.getFormat(start - 1, 1).link === fmt.link) {
        start--;
      }
      // Walk forward to find link end
      let end = ownerRange.index;
      const docLen = quill.getLength();
      while (end < docLen && quill.getFormat(end, 1).link === fmt.link) {
        end++;
      }
      ownerRange = { index: start, length: end - start };
    }
  }

  // Step 2: inspect existing link to pre-populate dialog
  const format = quill.getFormat(ownerRange.index, Math.max(ownerRange.length, 1));
  let segmentType = 'phone';
  let prefilledValue = '';
  if (format.link) {
    const href = format.link;
    if (href.startsWith('tel:')) {
      segmentType = 'phone';
      prefilledValue = phoneDigits(href.slice(4));
    } else {
      const tripleMatch = href.match(/^\{\{\{(.+)\}\}\}$/);
      const varMatch = tripleMatch ? null : href.match(/^\{\{(.+)\}\}$/);
      if (tripleMatch) {
        segmentType = 'url';
        prefilledValue = href;
      } else if (varMatch) {
        segmentType = 'url';
        prefilledValue = varMatch[1];
      } else if (href) {
        segmentType = 'url';
        prefilledValue = href;
      }
    }
  }

  // Apply segment choice
  linkTypeButtons.forEach(b => {
    const isActive = b.dataset.linkType === segmentType;
    b.classList.toggle('active', isActive);
    b.setAttribute('aria-pressed', String(isActive));
  });
  linkDestination.value = prefilledValue;
  renderLinkVariableOptions();
  updateLinkFields();
  linkModal.classList.add('visible');
  linkFocusTimer = setTimeout(() => { linkDestination.focus(); }, 50);
}

export function closeLinkModal() {
  // Closing within 50ms of opening otherwise lets the pending setTimeout above
  // fire after this function returns, yanking focus into a display:none input.
  clearTimeout(linkFocusTimer);
  linkFocusTimer = null;
  linkModal.classList.remove('visible');
  if (ownerEditor) ownerEditor.focus();
  ownerEditor = null;
  ownerRange = null;
}

// Toolbar override — must happen after both Quill instances are created
[bodyAboveQuill, bodyBelowQuill, ctaMicrocopyQuill].forEach(q => {
  q.getModule('toolbar').addHandler('link', () => openLinkModal(q));
});

// Shared factory for every new rich-text field. Mounting through
// clipboard.convert runs the formats whitelist and PassthroughLink over the
// initial HTML, so callers must read root.innerHTML back as the stored value.
// Teardown is dropping `host` from the DOM, because the snow toolbar is
// inserted inside `host`.
export function createRichEditor(host, opts = {}) {
  const mount = document.createElement('div');
  host.appendChild(mount);
  const q = new Quill(mount, {
    modules: { toolbar: [...(opts.toolbar || richToolbar)] },
    formats: [...(opts.formats || allowedFormats)],
    theme: 'snow',
    placeholder: opts.placeholder || '',
  });
  if (opts.labelledBy) q.root.setAttribute('aria-labelledby', opts.labelledBy);
  q.getModule('toolbar').addHandler('link', () => openLinkModal(q));
  setRichEditorHtml(q, opts.html, 'silent');
  return q;
}

// Sanitizing mount path for programmatic seeding (Quill's clipboard converter drops
// anything outside the editor's formats). `source` defaults to 'api' so text-change
// re-renders; createRichEditor's initial mount passes 'silent' (no re-render).
export function setRichEditorHtml(q, html, source = 'api') {
  q.setContents(q.clipboard.convert({ html: String(html || '') }), source);
}

export const turndownScopeQuill = createRichEditor(document.getElementById('scopeEditorWrap'), {
  placeholder: 'Optional. One short paragraph inside the panel.',
  labelledBy: 'scopeLabel',
  toolbar: microcopyToolbar,
  formats: microcopyFormats,
});

// Link modal close affordances
document.getElementById('linkModalClose').addEventListener('click', closeLinkModal);
document.getElementById('linkCancel').addEventListener('click', closeLinkModal);
linkModal.addEventListener('click', (e) => {
  if (e.target === linkModal) closeLinkModal();
});

// Apply link — inserts or updates a link over the captured range
export function applyLink() {
  const value = (linkDestination.value || '').trim();
  if (!value || !ownerEditor || !ownerRange) { closeLinkModal(); return; }
  // Capture editor + range into locals before closeLinkModal() nulls the
  // module-scoped refs. The microtask below runs after closeLinkModal() and
  // would otherwise read null.
  const editor = ownerEditor;
  const range = ownerRange;
  const type = getLinkType();
  let href;
  let linkText = value;
  if (type === 'phone') {
    href = buildLinkHref(type, value);
    if (href === 'tel:') { closeLinkModal(); return; }
  } else {
    const r = normalizeLinkTarget(value);
    if (!r.ok) {
      linkDestinationHint.textContent = r.message;
      linkDestinationHint.classList.add('error');
      linkDestination.classList.add('invalid');
      linkDestination.focus();
      return;
    }
    href = r.href;
    if (r.kind === 'variable') linkText = r.name;
  }
  // If selection length is 0 (cursor only, no existing link found in step 3),
  // insert the link text (the bare variable name for variables) and link it.
  if (range.length === 0) {
    editor.insertText(range.index, linkText, 'link', href, 'user');
  } else {
    editor.formatText(range.index, range.length, 'link', href, 'user');
  }
  // Tag phone links so richTextToMjText() can distinguish them from URL links.
  // Quill's link format renders the <a> on next DOM flush; tag via microtask.
  if (type === 'phone') {
    queueMicrotask(() => {
      editor.root.querySelectorAll('a:not([data-link-type])').forEach(a => {
        if (a.getAttribute('href') === href) {
          a.setAttribute('data-link-type', 'phone');
        }
      });
    });
  }
  closeLinkModal();
  scheduleRender();
}
linkApply.addEventListener('click', applyLink);

// --- URL variable library (IDEA-020) ---
export const urlVariableStore = createUrlVariableStore({ read: readStoredValue, write: writeStoredValue });

export const ctaTypeButtons = document.querySelectorAll('.seg-control button[data-cta-type]');
export function getCtaType() {
  const active = document.querySelector('.seg-control button[data-cta-type].active');
  return active ? active.dataset.ctaType : 'phone';
}

export function ctaFieldCopy(type) {
  if (type === 'variable') {
    return { label: 'URL variable', placeholder: '', hint: 'Output as {{name}} for SendGrid. The list shows this brand\'s URL variables.' };
  }
  if (type === 'web') {
    return { label: 'Web address', placeholder: 'https://example.com/page', hint: 'A full https://… address. For a SendGrid variable, choose URL variable.' };
  }
  return { label: 'Phone number', placeholder: '555-123-4567', hint: 'Any format — non-digits stripped for tel: link.' };
}

let ctaVariableValue = '';
export function getCtaVariableValue() { return ctaVariableValue; }
export function setCtaVariableValue(v) {
  ctaVariableValue = String(v || '');
  renderCtaVariableOptions();
  scheduleRender();
}

export function ctaVariableEntries() {
  return filterLibraryForBrand(urlVariableStore.entries(), tenantOfTemplate(templates, els.template.value));
}

function ctaVariableIsOrphan() {
  return !!ctaVariableValue && !ctaVariableEntries().some(e => e.name === ctaVariableValue);
}

export function syncCtaVariableHint() {
  if (getCtaType() !== 'variable') return;
  if (ctaVariableIsOrphan()) {
    els.ctaDestinationHint.textContent = `{{${ctaVariableValue}}} isn't in the URL variable library for this brand. Pick another, or add it in Settings.`;
    els.ctaDestinationHint.classList.add('error');
  } else {
    els.ctaDestinationHint.textContent = ctaFieldCopy('variable').hint;
    els.ctaDestinationHint.classList.remove('error');
  }
}

export function renderCtaVariableOptions() {
  const select = els.ctaVariable;
  const entries = ctaVariableEntries();
  select.textContent = '';
  const add = (value, text, orphan) => {
    const o = document.createElement('option');
    o.value = value;
    o.textContent = text;
    if (orphan) o.dataset.orphan = 'true';
    select.appendChild(o);
  };
  add('', 'Choose a variable…', false);
  if (ctaVariableValue && !entries.some(e => e.name === ctaVariableValue)) {
    add(ctaVariableValue, `{{${ctaVariableValue}}} — not in the library for this brand`, true);
  }
  for (const e of entries) {
    add(e.name, e.label === e.name ? `{{${e.name}}}` : `${e.label} — {{${e.name}}}`, false);
  }
  select.value = ctaVariableValue;
  syncCtaVariableHint();
}

let ctaFieldFadeTimer;
export function updateCtaFields() {
  const type = getCtaType();
  const copy = ctaFieldCopy(type);
  els.ctaDestination.hidden = type === 'variable';
  els.ctaVariable.hidden = type !== 'variable';
  els.ctaVariableHelp.hidden = type !== 'variable';
  els.ctaDestinationLabel.htmlFor = type === 'variable' ? 'ctaVariable' : 'ctaDestination';
  // Skip the fade when nothing changes (e.g. initial render or rapid double-
  // toggle of the active button) — fading identical content reads as a flicker.
  if (els.ctaDestinationLabel.textContent !== copy.label) {
    clearTimeout(ctaFieldFadeTimer);
    els.ctaDestinationLabel.classList.add('fading');
    els.ctaDestinationHint.classList.add('fading');
    ctaFieldFadeTimer = setTimeout(() => {
      els.ctaDestinationLabel.textContent = copy.label;
      if (type === 'variable') {
        syncCtaVariableHint();
      } else {
        els.ctaDestinationHint.textContent = copy.hint;
        els.ctaDestinationHint.classList.remove('error');
        els.ctaDestination.placeholder = copy.placeholder;
      }
      els.ctaDestinationLabel.classList.remove('fading');
      els.ctaDestinationHint.classList.remove('fading');
    }, 120);
  } else if (type === 'variable') {
    syncCtaVariableHint();
  } else {
    els.ctaDestinationHint.classList.remove('error');
  }
  scheduleRender();
}
wireSegControl(ctaTypeButtons, () => updateCtaFields());

els.ctaVariable.addEventListener('change', () => {
  ctaVariableValue = els.ctaVariable.value;
  renderCtaVariableOptions();
  els.ctaVariable.classList.remove('invalid');
  invalidEls.delete(els.ctaVariable);
  scheduleRender();
});
els.template.addEventListener('change', renderCtaVariableOptions);
urlVariableStore.subscribe(renderCtaVariableOptions);

export function buildCtaHref() {
  const type = getCtaType();
  if (type === 'phone') {
    const value = (els.ctaDestination.value || '').trim();
    if (!value) return '#';
    return buildLinkHref('phone', value) ?? '#';
  }
  if (type === 'variable') {
    const v = ctaVariableValue.trim();
    if (!v) return '#';
    return buildLinkHref('variable', v) ?? '#';
  }
  const v = (els.ctaDestination.value || '').trim();
  if (!v) return '#';
  const r = normalizeLinkTarget(v);
  return r.ok && r.kind !== 'variable' ? r.href : '#';
}

// Snapshot of the CTA module's form state — the shape buildCtaBlock renders.
// The only DOM read on the CTA path, so the block builder stays pure.
export function readCtaContent() {
  const on = ctaToggle.isOn();
  return {
    on,
    text: (els.ctaText.value || '').trim() || 'Click Here',
    href: buildCtaHref(),
    isPhone: getCtaType() === 'phone',
    microcopyHtml: on ? ctaMicrocopyQuill.root.innerHTML : '',
  };
}

// The only DOM read in the standard-layout path. buildPromoJsonLd() stages
// promoJsonError, so it must run exactly once per compile.
export function readStandardContent() {
  return {
    preheader: (els.preheader.value || '').trim(),
    promoJsonLd: buildPromoJsonLd(),
    cta: readCtaContent(),
    bodyAboveHtml: bodyAboveQuill.root.innerHTML,
    bodyBelowHtml: bodyBelowQuill.root.innerHTML,
  };
}

export function buildMjml() {
  const tpl = templates[els.template.value];
  if (!tpl) return '';
  if (isReferralLayout(tpl)) return buildReferralMjml(tpl, readReferralContent());
  if (isLetterheadSMLayout(tpl)) return buildLetterheadSMMjml(tpl, readLetterheadContent());
  if (isLetterheadLayout(tpl)) return buildLetterheadMjml(tpl, readLetterheadContent());
  if (isTurndownLayout(tpl)) return buildTurndownMjml(tpl, readTurndownContent());
  if (isNewsletterLayout(tpl)) return buildNewsletterMjml(tpl, readNewsletterContent());
  return buildStandardMjml(tpl, readStandardContent());
}

// Snapshot of the form state buildReferralMjml renders — the only DOM read
// in the referral path, so buildReferralMjml itself stays pure for the harness.
export function readReferralContent() {
  return {
    preheader: (els.preheader.value || '').trim(),
    promoJsonLd: buildPromoJsonLd(),
    bodyAboveHtml: bodyAboveQuill.root.innerHTML,
    bodyBelowHtml: bodyBelowQuill.root.innerHTML,
    calloutHeadline: els.calloutHeadline.value.trim(),
    calloutBody: els.calloutBody.value.trim(),
    calloutNote: els.calloutNote.value.trim(),
    steps: els.referralSteps.map(input => input.value.trim()),
    showCallout: state.calloutEnabled,
    showSteps: state.stepsEnabled,
  };
}

// Snapshot of the form state buildLetterheadMjml renders — the only DOM read
// in the letterhead path, so the builder itself stays pure for the harness.
export function readLetterheadContent() {
  return {
    preheader: (els.preheader.value || '').trim(),
    promoJsonLd: buildPromoJsonLd(),
    headline: (els.headline.value || '').trim(),
    signoff: (els.signoff.value || '').trim(),
    bodyAboveHtml: bodyAboveQuill.root.innerHTML,
    bodyBelowHtml: bodyBelowQuill.root.innerHTML,
    cta: readCtaContent(),
  };
}


// The only DOM read in the turn-down path.
export function readTurndownContent() {
  return {
    preheader: (els.preheader.value || '').trim(),
    signoff: (els.signoff.value || '').trim(),
    openingHtml: bodyAboveQuill.root.innerHTML,
    scopeHtml: turndownScopeQuill.root.innerHTML,
    closingHtml: bodyBelowQuill.root.innerHTML,
    onBehalf: state.turndownOnBehalf,
  };
}

// What each turn-down editor held right after its last seed or Recipient flip. Copy still equal
// to it is a default, not typed copy, so switching to another firm's turn-down replaces it
// instead of carrying the first firm's name into the second firm's letter.
export const turndownSeededHtml = new WeakMap();
export function setTurndownEditorHtml(q, html) {
  setRichEditorHtml(q, html);
  turndownSeededHtml.set(q, q.root.innerHTML);
}

// Always overwrites the opening, scope and closing editors with the variant's defaults
// (the Recipient toggle's flip; unlike seedTurndownDefaults it does not check for typed copy).
export function applyTurndownVariantDefaults(tpl, onBehalf) {
  const d = turndownVariantDefaults(tpl, onBehalf);
  setTurndownEditorHtml(bodyAboveQuill, d.openingHtml);
  setTurndownEditorHtml(turndownScopeQuill, d.scopeHtml);
  setTurndownEditorHtml(bodyBelowQuill, d.closingHtml);
  // Undo must not restore the other variant's wording under the new panel. Quill 2 records
  // 'silent' writes in history too, so the history.clear() below (not the write source) is
  // what keeps undo from bringing the other variant back.
  [bodyAboveQuill, turndownScopeQuill, bodyBelowQuill].forEach(q => q.history.clear());
}


// The only DOM read in the newsletter path. Blocks are snapshotted so the
// builder never sees later edits.
export function readNewsletterContent() {
  return {
    preheader: (els.preheader.value || '').trim(),
    promoJsonLd: buildPromoJsonLd(),
    issueLabel: (els.nlIssueLabel.value || '').trim(),
    spanishUrl: (els.nlSpanishUrl.value || '').trim(),
    year: new Date().getFullYear(),
    blocks: state.newsletterBlocks.map(b => ({ id: b.id, type: b.type, props: { ...b.props } })),
  };
}

export const PARTNER_STATUS_DEFAULT = els.partnerStatus.textContent;
export const PARTNER_SANDBOX_FLAGS = 'allow-scripts allow-popups allow-popups-to-escape-sandbox';

// Gated wrapper: returns the full <mj-raw>…</mj-raw> inner content string
// (just the <script> block, without the mj-raw wrapper — the caller adds
// the mj-raw tags). Returns '' when the toggle is off, fields are invalid,
// or serialisation fails (failure routed through humanizePromoError).
export function buildPromoJsonLd() {
  state.promoJsonError = '';
  if (!promoToggle.isOn()) return '';
  // The toggle state is global, so a hidden segment (Transactional entries) must not emit.
  if (templateFormLayout(templates[els.template.value], state.calloutEnabled, state.stepsEnabled).promoSegHidden) return '';
  const headline = (els.promoHeadline.value || '').trim();
  const imageUrl = (els.promoImageUrl.value || '').trim();
  const url = (els.promoUrl.value || '').trim();
  const { missing, formatErrors } = validatePromoFields({ headline, imageUrl, url });
  if (missing.length || formatErrors.length) return '';
  try {
    return serializePromoCard({ headline, imageUrl, url });
  } catch (e) {
    // Staged here instead of calling showWarn directly — render()'s
    // unconditional showWarn(warnings.join(' · ')) runs right after
    // buildMjml() and would otherwise clobber this message.
    state.promoJsonError = humanizePromoError(e.message);
    return '';
  }
}



// Sources humanizeTemplateError's caller can attribute a raw error message
// to (TASK-040). attributeTemplateError below tests every entry in this
// table and returns a label only when exactly one entry's rendered text
// contains the offending {{token}}; zero matches or two-or-more matches both
// fall back to 'Template'. Array order is cosmetic only and does not affect
// the result — e.g. an incidental substring match in body copy (a marketer
// pasting example markup that happens to echo a token typed elsewhere)
// produces a second hit and therefore a decline to 'Template', not a wrong
// field attribution.
//
// Quill entries' text() uses quillSearchText: root.innerHTML (the token as it
// sits in the editor's HTML, e.g. quote characters may be entity-escaped)
// concatenated with getText() (the plain-text form) so either representation
// of the needle can match.
export function quillSearchText(quill) { return [quill.root.innerHTML, quill.getText()].join('\n'); }
export const TEMPLATE_ERROR_SOURCES = [
  { label: 'Preheader', text: () => els.preheader.value },
  { label: 'CTA microcopy', text: () => quillSearchText(ctaMicrocopyQuill) },
  { label: 'CTA destination', text: () => getCtaType() === 'variable' ? ctaVariableValue : els.ctaDestination.value },
  { label: 'Body copy (above CTA)', text: () => quillSearchText(bodyAboveQuill) },
  { label: 'Body copy (below CTA)', text: () => quillSearchText(bodyBelowQuill) },
];

// Best-effort attribution of a raw Handlebars error message to the field the
// offending {{token}} actually lives in, so humanizeTemplateError can point
// the marketer at the right place instead of always guessing "Body copy".
//
// Two paths. (1) Content scan: an EOF-shaped unclosed block or a Lexical
// stray-brace error carries no usable field text (Handlebars cuts its source
// excerpt to about 20 characters, which at EOF is the closing HTML of the
// document), so each field's own text is scanned with textHasTemplateFault
// (stack-balanced opener/closer scan, or a four-brace run) and the label is
// returned when exactly one field holds the fault. (2) Needle match: every
// other error is matched by the {{token}} quoted in the message excerpt.
//
// Design contract: this is deliberately biased toward giving up. A wrong
// field name sends the marketer hunting in a field with no error in it,
// which is worse than the neutral 'Template' prefix. The needle regex is
// conservative (under-match over over-match) and every text() lookup is
// wrapped in try/catch — a throwing getter must not escalate a syntax error
// into a broken preview. Known cases that fall through to 'Template' on
// purpose: the needle appearing HTML-escaped in a way text() doesn't
// normalize, a token split before its first word character by a formatting
// run (e.g. bold applied starting right after "{{", leaving a bare "{{" —
// see the /\w/ guard below; a split that lands mid-word, e.g. "{{uniq" +
// bold "ueToken", still attributes correctly since the needle only needs to
// match one field's text), and a token found verbatim in more than one
// field — attribution declines to 'Template' on ambiguity rather than
// guessing, since a wrong field name sends the marketer hunting somewhere
// with no error in it.
//
// Confirmed live (TASK-040 browser probes): microcopy and preheader tokens
// both attribute correctly through the innerHTML+getText() matching above.
// A possible future widening, if a new case ever needs it: getText()-only
// matching with whitespace normalization, alongside the current
// innerHTML+getText() concatenation.
export function attributeTemplateError(message) {
  if (!message) return 'Template';
  const kind = classifyTemplateError(message);
  if (kind === 'unclosed-block' || kind === 'stray-braces') {
    const faulty = TEMPLATE_ERROR_SOURCES.filter(source => {
      try {
        return textHasTemplateFault(source.text(), kind);
      } catch {
        return false;
      }
    });
    if (faulty.length === 1) return faulty[0].label;
    if (faulty.length > 1) return 'Template';
    // Zero hits: fall through to the needle logic below.
  }
  // [ \t] deliberately excludes \n: a real Handlebars message's source
  // excerpt is followed by its own line (the "-----^" caret pointer, all
  // hyphens — themselves in this class) and then the "Expecting …" line —
  // \s would happily walk across both and produce a needle several lines
  // long that never matches any field's actual text. Confirmed live: with
  // \s, {{uniqueMicrocopyToken typed into CTA microcopy produced a needle
  // trailing off into the caret line's dashes and failed to self-match.
  const tokenMatch = message.match(/\{\{[#\/]?[\w. \t"'-]*/);
  if (!tokenMatch) return 'Template';
  const needle = tokenMatch[0].trim();
  // A bare "{{" (nothing beyond the opening braces, e.g. when the parser
  // fails one character after the mustache opens — a real Handlebars shape,
  // confirmed live: a formatting run split right after the opening braces
  // stops the match here) is not a specific enough needle to attribute
  // against — it would match any field that happens to contain "{{" at
  // all, which is exactly the over-matching this function exists to avoid.
  if (!/\w/.test(needle.slice(2))) return 'Template';
  const hits = TEMPLATE_ERROR_SOURCES.filter(source => {
    try {
      const text = source.text();
      return !!text && text.includes(needle);
    } catch {
      return false;
    }
  });
  return hits.length === 1 ? hits[0].label : 'Template';
}

// Parses exactly the HTML Copy is about to write; '' when it parses, else the
// humanized, attributed message.
export function copySyntaxError(html) {
  try { Handlebars.parse(String(html || '')); return ''; }
  catch (e) { const m = (e && e.message) || ''; return humanizeTemplateError(m, attributeTemplateError(m)); }
}

export function applyTestData(html) {
  if (!state.testDataEnabled || !state.testDataValid) {
    state.templateError = '';
    return html;
  }
  // Pre-process: neutralise {{tokens}} inside attribute values so the missing-key
  // chip (which contains HTML with embedded quotes) cannot shatter attribute markup.
  // Only tokens that would NOT resolve from testData are replaced with #; resolved
  // tokens are left intact so Handlebars can substitute the real URL.
  // Body-text {{tokens}} (element-content position) are unaffected and still receive
  // the yellow chip from buildTestDataContext.
  //
  // Use the same seeded root that buildTestDataContext uses so that {{{unsubscribe}}}
  // (from DEFAULT_UNSUBSCRIBE) is recognised as a resolving token and kept intact
  // rather than collapsed to {#}.
  const seededData = Object.assign({}, state.testData, { unsubscribe: '#unsubscribe-preview' });
  const previewHtml = safeAttrHtml(html, seededData);
  let template;
  try {
    template = Handlebars.compile(previewHtml);
  } catch (e) {
    state.templateError = humanizeTemplateError(e.message, attributeTemplateError(e.message));
    return html;
  }
  const context = buildTestDataContext(state.testData);
  try {
    const out = template(context);
    state.templateError = '';
    return out;
  } catch (e) {
    state.templateError = humanizeTemplateError(e.message, attributeTemplateError(e.message));
    return html;
  }
}

// applyDarkMode(html) — preview-only step in the srcdoc transform chain.
// Returns `html` unchanged when dark mode is off or the selected client
// has no registered transform. Never applied to lastHtml (Copy HTML /
// View HTML source) — see render()'s wiring.
export function applyDarkMode(html) {
  // Both early returns below also clear darkModeError: without this, a
  // stale "could not be applied" warning from a previous transform throw
  // stayed pinned in #warn after the marketer switched dark mode back OFF
  // or picked a client with no registered transform, even though the
  // preview is the ordinary untransformed email and nothing is wrong.
  if (!state.darkModeEnabled) { state.darkModeError = ''; return html; }
  const transform = DARK_MODE_TRANSFORMS[state.darkModeClient];
  if (!transform) { state.darkModeError = ''; return html; }
  try {
    const result = transform(html);
    state.darkModeError = '';
    return result;
  } catch (e) {
    // Do not interpolate e.message — per CLAUDE.md, nothing raw reaches
    // the marketer, and this string is already action-neutral/complete.
    state.darkModeError = 'Dark-mode preview could not be applied — showing the untransformed email.';
    return html;
  }
}

export function setTestDataHint(text, kind) {
  els.testDataHint.textContent = text;
  els.testDataHint.classList.remove('error', 'success');
  if (kind) els.testDataHint.classList.add(kind);
}

export function loadTestData() {
  const stored = readStoredValue(TEST_DATA_STORAGE_KEY);
  if (stored !== null) {
    els.testData.value = stored;
  } else {
    els.testData.value = JSON.stringify(SAMPLE_TEST_DATA, null, 2);
  }
  parseTestData();
}

let testDataFieldPaths = [];
let testDataScanError = '';
export function getTestDataFieldPaths() { return testDataFieldPaths.slice(); }

function syncTestDataFieldsHint() {
  let text = '';
  if (!state.testDataValid) text = 'Fix the JSON in Raw JSON to edit these fields.';
  else if (testDataScanError) text = 'Field list not updated \u2014 ' + testDataScanError;
  else if (!testDataFieldPaths.length) text = 'This email has no {{tokens}} to fill.';
  els.testDataFieldsHint.textContent = text;
  els.testDataFieldsHint.hidden = !text;
}

// Rows are built with createElement/textContent only: keys come from marketer
// copy. A value row is <div.td-row><label.td-key for=id><input.td-input id>
// [<button.td-remove>]</div>, so the label names exactly its input and the
// Remove button never sits inside a label. Ids derive from the key so the
// golden form snapshots stay deterministic.
const testDataInputId = key => 'td-input-' + key.replace(/[^\w.-]/g, '_');
function buildTestDataRow(key, data, { removable = false } = {}) {
  const makeKey = forId => {
    const k = document.createElement(forId ? 'label' : 'span');
    k.className = 'td-key';
    // Long keys break after a dot, not mid-word; <wbr> adds nothing to textContent.
    const segs = key.split('.');
    segs.forEach((seg, i) => {
      k.appendChild(document.createTextNode(i < segs.length - 1 ? seg + '.' : seg));
      if (i < segs.length - 1) k.appendChild(document.createElement('wbr'));
    });
    if (forId) k.htmlFor = forId;
    return k;
  };
  const makeNoteRow = note => {
    const row = document.createElement('div');
    row.className = 'td-row td-row-note';
    row.dataset.tdKey = key;
    row.appendChild(makeKey());
    const cell = document.createElement('span');
    cell.className = 'td-note';
    cell.appendChild(document.createTextNode(note + ' '));
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'td-raw-link';
    b.textContent = 'Edit in Raw JSON';
    cell.appendChild(b);
    row.appendChild(cell);
    return row;
  };
  const st = getTestDataPath(data, key);
  if (st.status === 'object') return makeNoteRow('Holds a group or list.');
  if (st.status === 'conflict') return makeNoteRow(st.at + " already holds a value, so this field can't be filled here.");
  const id = testDataInputId(key);
  const row = document.createElement('div');
  row.className = 'td-row' + (st.status === 'missing' ? ' td-missing' : '') + (removable ? ' td-removable' : '');
  row.dataset.tdKey = key;
  row.appendChild(makeKey(id));
  const input = document.createElement('input');
  input.type = 'text';
  input.id = id;
  input.className = 'td-input';
  input.name = 'td:' + key;
  input.dataset.tdKey = key;
  input.spellcheck = false;
  input.placeholder = 'not set';
  input.value = st.status === 'value' ? st.value : '';
  input.disabled = !state.testDataValid;
  row.appendChild(input);
  if (removable) {
    const rm = document.createElement('button');
    rm.type = 'button';
    rm.className = 'td-remove';
    rm.dataset.tdRemove = key;
    rm.disabled = !state.testDataValid;
    rm.setAttribute('aria-label', 'Remove ' + key);
    rm.textContent = '×';
    row.appendChild(rm);
  }
  return row;
}

export function renderTestDataRows(paths = testDataFieldPaths, data = state.testData) {
  const active = document.activeElement;
  let focusKey = null, focusList = null, selStart = 0, selEnd = 0;
  if (active && active.classList && active.classList.contains('td-input')) {
    for (const list of [els.testDataRows, els.testDataOtherRows]) {
      if (list.contains(active)) { focusKey = active.dataset.tdKey; focusList = list; break; }
    }
    if (focusKey !== null) { selStart = active.selectionStart; selEnd = active.selectionEnd; }
  }
  els.testDataRows.textContent = '';
  paths.forEach(key => els.testDataRows.appendChild(buildTestDataRow(key, data, { removable: false })));
  // A null leaf is "not set" (the preview chips it), so it is not a saved value.
  const others = otherSavedKeys(data, paths).filter(k => getTestDataPath(data, k).status !== 'missing');
  els.testDataOtherRows.textContent = '';
  others.forEach(key => els.testDataOtherRows.appendChild(buildTestDataRow(key, data, { removable: true })));
  els.testDataOther.hidden = others.length === 0;
  const addOff = !state.testDataValid;
  els.testDataAddKey.disabled = addOff;
  els.testDataAddValue.disabled = addOff;
  els.testDataAddBtn.disabled = addOff;
  if (focusKey !== null) {
    const again = Array.from(focusList.querySelectorAll('.td-input')).find(i => i.dataset.tdKey === focusKey);
    if (again && !again.disabled) {
      again.focus();
      try { again.setSelectionRange(selStart, selEnd); } catch (e) { /* ignore */ }
    }
  }
  syncTestDataFieldsHint();
}

export function refreshTestDataFields(html) {
  const scan = scanTemplateDataPaths(html, src => Handlebars.parse(src));
  if (scan.ok) {
    testDataScanError = '';
    if (scan.paths.join('\n') !== testDataFieldPaths.join('\n')) {
      testDataFieldPaths = scan.paths;
      renderTestDataRows();
    } else {
      syncTestDataFieldsHint();
    }
  } else {
    testDataScanError = humanizeTemplateError(scan.message, attributeTemplateError(scan.message));
    syncTestDataFieldsHint();
  }
}

export function commitTestData(data) {
  state.testData = data;
  state.testDataValid = true;
  els.testData.value = JSON.stringify(data, null, 2);
  els.testData.classList.remove('invalid');
  setTestDataHint('JSON parsed \u00b7 preview substitution active.', 'success');
  writeStoredValue(TEST_DATA_STORAGE_KEY, els.testData.value);
  autoSizeTestData();
  scheduleRender();
}

export function onTestDataRowInput(key, value) {
  if (value === '') {
    commitTestData(removeTestDataPath(state.testData, key));
    return true;
  }
  const r = setTestDataPath(state.testData, key, value);
  if (!r.ok) { renderTestDataRows(); return false; }
  commitTestData(r.data);
  return true;
}

els.testDataFields.addEventListener('input', ev => {
  const input = ev.target;
  if (!input.classList || !input.classList.contains('td-input')) return;
  onTestDataRowInput(input.dataset.tdKey, input.value);
  const row = input.closest('.td-row');
  if (row) row.classList.toggle('td-missing', input.value === '');
});
els.testDataFields.addEventListener('click', ev => {
  if (!ev.target.closest) return;
  if (ev.target.closest('.td-raw-link')) { setTestDataView('raw'); els.testData.focus(); return; }
  const rm = ev.target.closest('[data-td-remove]');
  if (rm) {
    if (!state.testDataValid) return;
    commitTestData(removeTestDataPath(state.testData, rm.dataset.tdRemove));
    renderTestDataRows();
  }
});

function testDataAddRefusal(key, reason, at) {
  if (reason === 'invalid-key') return 'Use a field name like Client.FirstName \u2014 letters, numbers and dots, no empty parts.';
  if (reason === 'value') return key + ' already has a value \u2014 change it in its field.';
  if (reason === 'object') return key + ' holds a group or list \u2014 use Raw JSON.';
  return at + " already holds a value, so " + key + " can't be added here \u2014 use Raw JSON.";
}

export function addTestDataField(rawKey, rawValue) {
  const key = String(rawKey).trim();
  const refuse = message => {
    els.testDataAddHint.textContent = message;
    els.testDataAddHint.hidden = false;
    return { ok: false, message };
  };
  if (!state.testDataValid) return refuse('Fix the JSON in Raw JSON to add fields.');
  if (!isValidTestDataKey(key)) return refuse(testDataAddRefusal(key, 'invalid-key'));
  if (rawValue === '') return refuse('Type a value for the field.');
  const st = getTestDataPath(state.testData, key);
  if (st.status === 'value' || st.status === 'object') return refuse(testDataAddRefusal(key, st.status));
  if (st.status === 'conflict') return refuse(testDataAddRefusal(key, 'conflict', st.at));
  const r = setTestDataPath(state.testData, key, rawValue);
  if (!r.ok) return refuse(testDataAddRefusal(key, r.reason, key.split('.')[0]));
  commitTestData(r.data);
  renderTestDataRows();
  els.testDataAddKey.value = '';
  els.testDataAddValue.value = '';
  els.testDataAddHint.textContent = '';
  els.testDataAddHint.hidden = true;
  if (!testDataFieldPaths.includes(key)) els.testDataOther.open = true;
  return { ok: true };
}

const runTestDataAdd = () => addTestDataField(els.testDataAddKey.value, els.testDataAddValue.value);
els.testDataAddBtn.addEventListener('click', runTestDataAdd);
[els.testDataAddKey, els.testDataAddValue].forEach(inp => {
  inp.addEventListener('keydown', ev => {
    if (ev.key === 'Enter') { ev.preventDefault(); runTestDataAdd(); }
  });
  inp.addEventListener('input', () => { els.testDataAddHint.hidden = true; });
});

export const testDataViewButtons = document.querySelectorAll('.seg-control button[data-td-view]');
export function setTestDataView(view) {
  els.testDataFields.hidden = view === 'raw';
  els.testDataRawField.hidden = view !== 'raw';
  testDataViewButtons.forEach(b => {
    const on = b.dataset.tdView === view;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  if (view === 'raw') {
    // Raw JSON shows every field the email reads: unset ones as null (the same
    // "not set" the preview chips) with stale nulls dropped, so the textarea,
    // state and storage stay one object.
    if (state.testDataValid) {
      const next = withUnsetPaths(pruneUnsetLeaves(state.testData, testDataFieldPaths), testDataFieldPaths);
      if (JSON.stringify(next) !== JSON.stringify(state.testData)) commitTestData(next);
    }
    autoSizeTestData();
  } else {
    renderTestDataRows();
  }
}
wireSegControl(testDataViewButtons, btn => setTestDataView(btn.dataset.tdView));

export function parseTestData() {
  const raw = els.testData.value.trim();
  if (!raw) {
    state.testData = {};
    state.testDataValid = true;
    els.testData.classList.remove('invalid');
    setTestDataHint('Empty — preview will show raw {{tokens}}.', null);
    renderTestDataRows();
    return;
  }
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      throw new Error('Root must be a JSON object');
    }
    state.testData = parsed;
    state.testDataValid = true;
    els.testData.classList.remove('invalid');
    setTestDataHint('JSON parsed · preview substitution active.', 'success');
  } catch (e) {
    state.testDataValid = false;
    els.testData.classList.add('invalid');
    setTestDataHint(`Invalid JSON: ${e.message}`, 'error');
  }
  renderTestDataRows();
}

export function autoSizeTestData() {
  if (els.testDataRawField.hidden) return;
  els.testData.style.height = 'auto';
  els.testData.style.height = els.testData.scrollHeight + 'px';
}

els.testData.addEventListener('input', () => {
  autoSizeTestData();
  parseTestData();
  writeStoredValue(TEST_DATA_STORAGE_KEY, els.testData.value);
  scheduleRender();
});

export function showWarn(msg) {
  if (!msg) { els.warn.classList.remove('visible'); els.warn.textContent = ''; return; }
  els.warn.textContent = msg;
  els.warn.classList.add('visible');
}

// Last raw MJML compiler output sent to the console, so an unchanged set of
// warnings is not logged again on every keystroke-driven render().
let lastMjmlConsoleKey = '';

export function render() {
  if (state.partnerMode) { renderPartnerNewsletter(); return; }
  const mjml = buildMjml();
  try {
    const tpl = templates[els.template.value];
    const layout = templateFormLayout(tpl, state.calloutEnabled, state.stepsEnabled);
    const result = mjml2html(mjml, { validationLevel: 'soft' });
    state.lastHtml = result.html;
    // Preview gets test-data substitution; lastHtml stays pure for Copy HTML / modal.
    // Order: applyDarkMode runs after applyTestData so the marketer sees the
    // dark-mode result of the actual substituted copy, and before
    // withPreviewLinkHandler so the injected click-handler <script> is never
    // a target of any dark-mode transform. Moosend templates skip the Handlebars
    // pass (their tags are *|...|*) and only map the two Moosend tag hrefs to an
    // inert anchor; lastHtml keeps the raw tags either way.
    const moosend = templateDestination(tpl) === 'moosend';
    if (moosend) state.templateError = '';
    if (!moosend) refreshTestDataFields(result.html);
    const previewBase = moosend ? moosendPreviewLinks(result.html) : applyTestData(result.html);
    els.preview.srcdoc = hooks.withPreviewLinkHandler(applyDarkMode(previewBase));

    // Aggregate non-fatal warnings from template state + MJML compiler output.
    const warnings = [];
    if (tpl.bannerImageUrl && tpl.bannerImageUrl.startsWith('REPLACE_')) {
      warnings.push('Banner image URL is a placeholder — edit templates in index.html.');
    }
    if ((isLetterheadLayout(tpl) || isTurndownLayout(tpl)) && isPlaceholderAsset(tpl.letterhead.logoUrl)) {
      warnings.push('Header logo image is a placeholder — add a hosted image URL to this template in index.html.');
    }
    if (isReferralLayout(tpl)) {
      const pending = referralAssetUrls(tpl.referral, state.stepsEnabled).filter(isPlaceholderAsset).length;
      if (pending) warnings.push(`${pending} header logo / step icon image${pending === 1 ? ' is a' : 's are'} placeholder${pending === 1 ? '' : 's'} — add hosted image URLs to this template in index.html.`);
      const shownSections = referralSectionsShown(tpl.referral, state.calloutEnabled, state.stepsEnabled);
      if (!shownSections.callout && !shownSections.steps && hasRichHtml(bodyBelowQuill.root.innerHTML)) {
        const avail = referralModuleAvailability(tpl.referral);
        if (!avail.callout && !avail.steps) {
          warnings.push('This template uses one Body field — the second Body field’s copy is not included in this email. Move it into Body.');
        } else {
          warnings.push('The second Body field has copy that is hidden and not included in this email — the callout and steps are off, so only the first Body field is used. Move that copy into Body, or turn the callout or steps back on (or switch to a template that has them) to edit it.');
        }
      }
    }
    if (isNewsletterLayout(tpl)) warnings.push(...newsletterWarnings(tpl, readNewsletterContent()));
    if (result.errors && result.errors.length) {
      // MJML errors in 'soft' mode are warnings — compilation still succeeded.
      warnings.push(mjmlWarningLine(result.errors));
    } else {
      lastMjmlConsoleKey = '';
    }
    if (state.templateError) warnings.unshift(state.templateError);
    if (state.darkModeError) warnings.push(state.darkModeError);
    if (state.promoJsonError && !layout.promoSegHidden) warnings.push(state.promoJsonError);
    if (promoToggle.isOn() && !layout.promoSegHidden) {
      const promoUrlVal = els.promoUrl.value.trim();
      if (promoUrlVal && isHttpsUrl(promoUrlVal) && !promoUrlVal.includes('utm_')) {
        warnings.push('Promo card URL has no UTM params — Gmail does not click-track it, so add utm_source/utm_medium for attribution.');
      }
    }
    showWarn(warnings.join(' · '));
  } catch (e) {
    state.lastHtml = '';
    console.warn('Email build failed:', e);
    els.preview.srcdoc = `<pre style="color:#dc2626;padding:20px;font-family:monospace;white-space:pre-wrap;">${escapeHtml(humanizeMjmlError(e && e.message, { fatal: true }))}</pre>`;
    showWarn('The email could not be built — see the preview for what to do.');
  }
}

// Humanized, de-duplicated line for a soft-mode MJML errors array. The raw
// text goes to console.warn, only when the raw set changes.
export function mjmlWarningLine(errors) {
  const raw = errors.map(e => e.formattedMessage || e.message);
  const key = raw.join('\n');
  if (key !== lastMjmlConsoleKey) {
    console.warn('MJML compiler output:', raw);
    lastMjmlConsoleKey = key;
  }
  return [...new Set(errors.map(e => humanizeMjmlError(e.message)))].join(' ');
}

export function renderPartnerNewsletter() {
  try {
    const result = hooks.buildPartnerNewsletter(els.partnerSource.value, undefined, { issue: partnerIssueDate(state.partnerFileName, new Date()) });
    state.lastPartnerResult = result;
    if (result.empty) {
      state.lastHtml = '';
      els.preview.srcdoc = '<p style="font-family:Arial,sans-serif;color:#6b7280;padding:24px;">Paste or upload the Sweet James newsletter to preview it here.</p>';
      showWarn('');
    } else if (result.error) {
      state.lastHtml = '';
      els.preview.srcdoc = hooks.withPreviewLinkHandler(result.sourceHtml);
      showWarn(result.error);
    } else {
      state.lastHtml = result.html;
      refreshTestDataFields(result.html);
      els.preview.srcdoc = hooks.withPreviewLinkHandler(applyDarkMode(applyTestData(result.html)));
      const warnings = [];
      if (state.templateError) warnings.unshift(state.templateError);
      warnings.push(...result.notices);
      if (result.lint.length) warnings.push('Partner newsletter: ' + result.lint.length + ' thing' + (result.lint.length === 1 ? '' : 's') + ' in Sweet James\u2019s file look wrong. They\u2019re listed at the top of the link report (Copy HTML) and don\u2019t block copying.');
      if (state.darkModeError) warnings.push(state.darkModeError);
      showWarn(warnings.join(' · '));
    }
    const note = state.partnerLoadNote + (result.unwrapped ? ' Outer wrapper document removed.' : '');
    els.partnerStatus.textContent = note.trim() ? note.trim() : PARTNER_STATUS_DEFAULT;
  } catch (e) {
    state.lastHtml = '';
    showWarn(humanizePartnerError('internal'));
  }
}

// Mode switch. Session-only; render() runs last on purpose: sandbox flags only
// take effect on the next navigation, which the srcdoc assignment inside
// render() triggers. The template form is hidden by a CSS class (not the
// hidden attribute) so syncTemplateFormLayout()'s own hidden state survives.
export function setPartnerMode(on) {
  state.partnerMode = !!on;
  els.formPanel.classList.toggle('partner-mode', state.partnerMode);
  els.partnerSeg.hidden = !state.partnerMode;
  if (state.partnerMode) els.preview.setAttribute('sandbox', PARTNER_SANDBOX_FLAGS);
  else els.preview.removeAttribute('sandbox');
  els.proofImageBtn.hidden = state.partnerMode;
  if (state.partnerMode) els.copyBtn.setAttribute('title', 'Review links, then copy');
  syncDestinationUi();
  clearAllInvalid();
  render();
}
wireSegControl(document.querySelectorAll('.seg-control button[data-mode]'), btn => setPartnerMode(btn.dataset.mode === 'partner'));

els.partnerSource.addEventListener('input', () => {
  state.partnerLoadNote = '';
  state.partnerFileName = '';
  els.partnerSource.classList.remove('invalid');
  invalidEls.delete(els.partnerSource);
  scheduleRender();
});
els.partnerFile.addEventListener('change', () => {
  const input = els.partnerFile;
  const file = input.files && input.files[0];
  if (!file) return;
  if (!/\.html?$/i.test(file.name) && file.type !== 'text/html') {
    els.partnerStatus.textContent = humanizePartnerError('file-not-html');
    input.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    els.partnerSource.value = String(reader.result ?? '');
    state.partnerFileName = file.name;
    state.partnerLoadNote = 'Loaded ' + file.name + ' (' + (file.size / 1024).toFixed(1) + ' KB).';
    render();
  };
  reader.onerror = () => {
    els.partnerStatus.textContent = humanizePartnerError('file-read-failed');
  };
  reader.readAsText(file);
  input.value = '';
});

let renderTimer;
export function scheduleRender() {
  clearTimeout(renderTimer);
  renderTimer = setTimeout(render, 150);
}

['template', 'preheader', 'nlIssueLabel', 'nlSpanishUrl', 'headline', 'signoff', 'ctaText', 'ctaDestination', 'calloutHeadline', 'calloutBody', 'calloutNote',
 'referralStep1', 'referralStep2', 'referralStep3', 'referralStep4'].forEach(id => {
  const el = document.getElementById(id);
  el.addEventListener('input', scheduleRender);
  el.addEventListener('change', scheduleRender);
});

bodyAboveQuill.on('text-change', scheduleRender);
turndownScopeQuill.on('text-change', scheduleRender);
bodyBelowQuill.on('text-change', scheduleRender);

export function updateMicrocopyCount() {
  els.ctaMicrocopyCount.textContent = plainTextLength(ctaMicrocopyQuill.getText());
}
ctaMicrocopyQuill.on('text-change', () => {
  updateMicrocopyCount();
  scheduleRender();
});

// Viewport toggle (segmented control in the preview top bar)
export const viewportButtons = document.querySelectorAll('.seg-control button[data-vp]');
export const previewStage = document.getElementById('previewStage');
wireSegControl(viewportButtons, (btn) => {
  previewStage.classList.toggle('mobile', btn.dataset.vp === 'mobile');
});

// Preview header, left group. `.preview-header-left`'s static markup ends
// at the viewport .seg-control plus one <span class="divider">; every
// control after that divider is appended here at runtime, in source order:
//   1. Test data toggle          (appendChild, below)
//   2. dark-mode divider + client picker (insertAdjacentHTML, below)
//   3. Dark mode toggle          (insertBefore the picker, below)
export const previewHeaderLeft = document.querySelector('.preview-header-left');

// Test-data substitution toggle (preview only — never affects copied HTML).
// Built via the shared createModuleToggle() factory (js/helpers.js) rather than a
// hand-rolled switch (TASK-014 consolidation).
//
// One-time migration: preserve the pre-TASK-014 saved preference.
// Old key: emailBuilder.testDataEnabled ; new factory key: emailBuilder.module.testData
// Deliberately NOT using readStoredValue/writeStoredValue (the canonical path
// for everything else): the read-copy-remove sequence must be guarded as one
// unit, or a swallowed failed write would still be followed by a successful
// removeItem and destroy the legacy value.
try {
  if (localStorage.getItem('emailBuilder.module.testData') === null) {
    const legacy = localStorage.getItem('emailBuilder.testDataEnabled');
    if (legacy !== null) {
      localStorage.setItem('emailBuilder.module.testData', legacy);
      localStorage.removeItem('emailBuilder.testDataEnabled');
    }
  }
} catch {
  // Storage write blocked (quota exceeded, hardened profile, extension
  // stub) — degrade to createModuleToggle's own defaultOn value instead
  // of aborting the rest of module init.
}
export function onTestDataToggle(isOn) {
  state.testDataEnabled = isOn;
  scheduleRender();
}
export const testDataToggle = createModuleToggle('testData', 'Test data', true, onTestDataToggle);
testDataToggle.element.title = 'Substitute {{tokens}} in preview';
previewHeaderLeft.appendChild(testDataToggle.element);

// Dark-mode preview controls (IDEA-005 / TASK-021, migrated onto the shared
// factory in TASK-030). Runtime-inserted, same as the Test data toggle above.
//
// The client picker is inserted BEFORE the toggle is created, and the toggle
// element is then insertBefore'd ahead of it. That ordering is load-bearing:
// createModuleToggle fires onChange once during construction, and
// onDarkModeToggle reads darkClientControl — so the picker must already
// exist in the DOM when the factory runs.
previewHeaderLeft.insertAdjacentHTML('beforeend',
  '<span class="divider" aria-hidden="true"></span>' +
  '<div class="seg-control" role="group" aria-label="Dark mode client" id="darkClientControl" style="width:auto" hidden>' +
    '<button type="button" class="active" data-dm="gmail" aria-pressed="true">Gmail</button>' +
    '<button type="button" data-dm="outlook" aria-pressed="false">Outlook</button>' +
    '<button type="button" data-dm="applemail" aria-pressed="false">Apple Mail</button>' +
  '</div>'
);
export const darkClientControl = document.getElementById('darkClientControl');
// Titles and the caption both read DARK_MODE_CLIENT_NOTES — one source,
// no drift. The titles are supplementary hover detail only; the caption
// is the disclosure that actually has to work.
for (const btn of darkClientControl.querySelectorAll('button[data-dm]')) {
  btn.title = DARK_MODE_CLIENT_NOTES[btn.dataset.dm] || '';
}

export const darkNote = document.getElementById('darkNote');
export function syncDarkNote() {
  darkNote.hidden = !state.darkModeEnabled;
  darkNote.textContent = DARK_MODE_CLIENT_NOTES[state.darkModeClient] || '';
}

export function onDarkModeToggle(isOn) {
  state.darkModeEnabled = isOn;
  darkClientControl.hidden = !isOn;
  previewStage.classList.toggle('dark', isOn);
  syncDarkNote();
  scheduleRender();
}
// persist = false — dark mode is a review-time convenience, not a content
// decision; IDEA-005 locked it as non-persisting. See CODE-PATTERNS.md.
export const darkModeToggle = createModuleToggle('darkMode', 'Dark mode', false, onDarkModeToggle, false);
darkModeToggle.element.id = 'darkModeSwitch';
darkModeToggle.element.title = 'Simulate a dark-mode email client in the preview (preview only)';
previewHeaderLeft.insertBefore(darkModeToggle.element, darkClientControl);

wireSegControl(darkClientControl.querySelectorAll('button[data-dm]'), (btn) => {
  state.darkModeClient = btn.dataset.dm;
  syncDarkNote();
  scheduleRender();
});

// CTA preview chip — re-renders on CTA text edits and template switches so the
// dashed chip mirrors what the email button will look like.
export const ctaPreviewBtn = document.getElementById('ctaPreviewBtn');
export function updateCtaPreview() {
  const tpl = templates[els.template.value];
  const text = (els.ctaText.value || '').trim() || 'Click Here';
  ctaPreviewBtn.textContent = text;
  if (tpl && tpl.ctaBackgroundColor) ctaPreviewBtn.style.backgroundColor = tpl.ctaBackgroundColor;
  if (tpl && tpl.ctaTextColor) ctaPreviewBtn.style.color = tpl.ctaTextColor;
}
els.ctaText.addEventListener('input', updateCtaPreview);
els.template.addEventListener('change', updateCtaPreview);

// Pure: which form segments show and how the body editors are labelled,
// for a template and the two referral toggle states. A Transactional entry
// (isTransactionalTemplate) never shows the Gmail Promo segment, whatever its layout.
export function templateFormLayout(tpl, calloutOn, stepsOn) {
  const layout = layoutFormSegments(tpl, calloutOn, stepsOn);
  if (isTransactionalTemplate(tpl)) layout.promoSegHidden = true;
  return layout;
}

function layoutFormSegments(tpl, calloutOn, stepsOn) {
  // Turn-down: only opening / scope / closing / Sign-off / preheader are edited; the CTA,
  // Headline, Callout, Steps, Newsletter and Gmail Promo segments are hidden.
  if (isTurndownLayout(tpl)) {
    return { ctaSegHidden: true, calloutSegHidden: true, stepsSegHidden: true,
             headlineSegHidden: true, signoffSegHidden: false,
             bodyAboveSegHidden: false, bodyBelowSegHidden: false, newsletterSegHidden: true,
             scopeSegHidden: false, promoSegHidden: true, recipientSegHidden: false,
             bodyAboveTag: 'opening', bodyBelowTag: 'closing' };
  }
  if (isNewsletterLayout(tpl)) {
    return { ctaSegHidden: true, calloutSegHidden: true, stepsSegHidden: true,
             headlineSegHidden: true, signoffSegHidden: true,
             bodyAboveSegHidden: true, bodyBelowSegHidden: true, newsletterSegHidden: false,
             scopeSegHidden: true, promoSegHidden: false, recipientSegHidden: true,
             bodyAboveTag: 'above CTA', bodyBelowTag: 'below CTA' };
  }
  if (!isReferralLayout(tpl)) {
    // The Headline and Sign-off segments exist only for the letterhead
    // layout; standard templates otherwise share its form.
    return { ctaSegHidden: false, calloutSegHidden: true, stepsSegHidden: true,
             headlineSegHidden: !isLetterheadLayout(tpl), signoffSegHidden: !isLetterheadLayout(tpl),
             bodyAboveSegHidden: false, bodyBelowSegHidden: false, newsletterSegHidden: true,
             scopeSegHidden: true, promoSegHidden: false, recipientSegHidden: true,
             bodyAboveTag: 'above CTA', bodyBelowTag: 'below CTA' };
  }
  const avail = referralModuleAvailability(tpl.referral);
  const shown = referralSectionsShown(tpl.referral, calloutOn, stepsOn);
  return {
    ctaSegHidden: true,
    headlineSegHidden: true,
    signoffSegHidden: true,
    calloutSegHidden: !avail.callout,
    stepsSegHidden: !avail.steps,
    bodyAboveSegHidden: false,
    newsletterSegHidden: true,
    scopeSegHidden: true,
    promoSegHidden: false,
    recipientSegHidden: true,
    bodyBelowSegHidden: !shown.callout && !shown.steps,
    bodyAboveTag: shown.callout ? 'above callout' : shown.steps ? 'above steps' : 'above sign-off',
    bodyBelowTag: 'above sign-off',
  };
}

// Applies templateFormLayout to the live form. Called on template change and
// whenever a Callout / Steps toggle flips.
export function syncTemplateFormLayout() {
  const layout = templateFormLayout(templates[els.template.value], state.calloutEnabled, state.stepsEnabled);
  els.ctaSeg.hidden = layout.ctaSegHidden;
  els.headlineSeg.hidden = layout.headlineSegHidden;
  els.signoffSeg.hidden = layout.signoffSegHidden;
  els.calloutSeg.hidden = layout.calloutSegHidden;
  els.stepsSeg.hidden = layout.stepsSegHidden;
  els.bodyBelowSeg.hidden = layout.bodyBelowSegHidden;
  els.bodyAboveSeg.hidden = layout.bodyAboveSegHidden;
  els.newsletterSeg.hidden = layout.newsletterSegHidden;
  els.scopeSeg.hidden = layout.scopeSegHidden;
  els.recipientSeg.hidden = layout.recipientSegHidden;
  els.promoSeg.hidden = layout.promoSegHidden;
  els.bodyAboveTag.textContent = layout.bodyAboveTag;
  els.bodyBelowTag.textContent = layout.bodyBelowTag;
}

// Referral-layout templates swap the CTA module for separate Callout and
// Steps segments (each with its own display toggle) and relabel the body
// editors to match where they render. Sections the template's config omits
// are hidden. The CTA toggle's own state is left alone, so switching back to
// a standard template restores the CTA exactly as it was.
export function applyTemplateLayout() {
  const tpl = templates[els.template.value];
  syncTemplateFormLayout();
  if (isReferralLayout(tpl) && tpl.referral.defaults) seedReferralDefaults(tpl.referral.defaults);
  if (isLetterheadLayout(tpl)) seedLetterheadDefaults(tpl.letterhead);
  if (isTurndownLayout(tpl)) seedTurndownDefaults(tpl, state.turndownOnBehalf);
  syncDestinationUi();
}

// Applies the selected template's destination (DESTINATION_UI): the preheader
// hint, the Copy button title, and, for Moosend, hiding the Test data card and
// its preview toggle (the preview skips test data there). Partner mode keeps
// the Test data card and the Review-links title.
export function syncDestinationUi() {
  const dest = templateDestination(templates[els.template.value]);
  const ui = DESTINATION_UI[dest];
  els.preheaderDestHint.textContent = ui.subjectHint;
  const hideTest = !state.partnerMode && dest === 'moosend';
  els.testDataSeg.hidden = hideTest;
  testDataToggle.element.hidden = hideTest;
  if (!state.partnerMode) {
    if (ui.copyTitle) els.copyBtn.setAttribute('title', ui.copyTitle);
    else els.copyBtn.removeAttribute('title');
  }
}

// Seeds the Sign-off field from the template's default, only when the field
// is empty — same policy as seedReferralDefaults, so switching templates
// never overwrites a line the marketer has already typed.
export function seedLetterheadDefaults(l) {
  if (!els.signoff.value.trim()) els.signoff.value = l.signoff || '';
}

// Fills only the fields that are empty, so switching templates never
// overwrites copy the marketer has already typed.
export function seedReferralDefaults(defaults) {
  const fill = (el, value) => { if (!el.value.trim()) el.value = value || ''; };
  fill(els.calloutHeadline, defaults.calloutHeadline);
  fill(els.calloutBody, defaults.calloutBody);
  fill(els.calloutNote, defaults.calloutNote);
  els.referralSteps.forEach((el, i) => fill(el, (defaults.steps || [])[i]));
}
// Seeds the turn-down copy from the current variant's defaults (turndownVariantDefaults).
// Policy matches seedLetterheadDefaults: fill only what is empty, so a template switch never
// overwrites typed copy. The exceptions are copy that is still exactly what the last seed or
// Recipient flip wrote (turndownSeededHtml; another firm's default wording), and a Sign-off
// that still holds some template's seeded default (e.g. "Sincerely," from LR v2).
export function seedTurndownDefaults(tpl, onBehalf = false) {
  const t = tpl.turndown;
  const d = turndownVariantDefaults(tpl, onBehalf);
  [[bodyAboveQuill, d.openingHtml], [turndownScopeQuill, d.scopeHtml], [bodyBelowQuill, d.closingHtml]].forEach(([q, html]) => {
    if (!hasRichHtml(q.root.innerHTML) || q.root.innerHTML === turndownSeededHtml.get(q)) setTurndownEditorHtml(q, html);
  });
  const cur = els.signoff.value.trim();
  const known = Object.values(templates).map(x => x.letterhead && x.letterhead.signoff).filter(Boolean);
  if (!cur || (known.includes(cur) && cur !== tpl.letterhead.signoff)) els.signoff.value = tpl.letterhead.signoff || '';
  if (!els.preheader.value.trim()) {
    els.preheader.value = t.preheader || '';
    els.preheaderCount.textContent = els.preheader.value.length;
  }
}
els.template.addEventListener('change', applyTemplateLayout);

// Tenant and Template pickers. #template stays in the DOM as a hidden select;
// the pickers set its .value and dispatch 'change', and any 'change' (draft
// import, golden runner, harness) re-syncs both triggers without writing storage.
const tenantList = listTenants(templates, tenants);
let selectedTenant = null;
export function getSelectedTenant() { return selectedTenant; }

const tenantMono = (t) => {
  const m = document.createElement('span');
  m.className = 'tenant-mono';
  m.textContent = t.abbr;
  m.style.backgroundColor = t.color;
  m.style.color = t.textColor;
  return m;
};
const langPill = (lang) => {
  const p = document.createElement('span');
  p.className = 'tpl-pill tpl-pill-' + (lang === 'ESP' ? 'esp' : 'eng');
  p.textContent = lang;
  return p;
};
const textSpan = (cls, text) => {
  const s = document.createElement('span');
  s.className = cls;
  s.textContent = text;
  return s;
};

function paintTenantTrigger(btn) {
  btn.textContent = '';
  const t = tenantList.find(x => x.id === selectedTenant);
  if (!t) {
    btn.appendChild(textSpan('tenant-mono is-empty', '?'));
    btn.appendChild(textSpan('lb-trigger-main', 'Choose a tenant'));
    return;
  }
  btn.appendChild(tenantMono(t));
  const wrap = document.createElement('span');
  wrap.className = 'lb-trigger-text';
  wrap.appendChild(textSpan('lb-trigger-main', t.name));
  wrap.appendChild(textSpan('lb-trigger-sub',
    `${t.count} template${t.count === 1 ? '' : 's'}` + (t.spanishLine ? ` · Spanish line ${t.spanishLine}` : '')));
  btn.appendChild(wrap);
}
function paintTenantRow(opt, row) {
  row.appendChild(tenantMono(opt.data));
  row.appendChild(textSpan('lb-option-main', opt.data.name));
  row.appendChild(textSpan('lb-meta', String(opt.data.count)));
  if (opt.selected) {
    const c = textSpan('lb-check', '✓');
    c.setAttribute('aria-hidden', 'true');
    row.appendChild(c);
  }
}
function paintTemplateTrigger(btn) {
  btn.textContent = '';
  if (!selectedTenant) {
    btn.appendChild(textSpan('lb-trigger-main', 'Choose a tenant first'));
    return;
  }
  const tpl = templates[els.template.value];
  if (!tpl) return;
  if (tpl.tenant === selectedTenant) {
    btn.appendChild(textSpan('lb-trigger-main', templateLabel(tpl, tenants[tpl.tenant])));
    btn.appendChild(langPill(tpl.lang));
  } else {
    btn.appendChild(textSpan('lb-trigger-main', tpl.name));
  }
}
function paintTemplateRow(opt, row) {
  row.appendChild(textSpan('lb-option-main', opt.data.label));
  row.appendChild(langPill(opt.data.lang));
}

export const tenantPicker = createListboxPicker({
  idPrefix: 'tenant',
  labelId: 'tenantLabel',
  listLabel: 'Tenants',
  searchPlaceholder: 'Search tenants',
  emptyText: 'No tenants match',
  getSections: (q) => [{ heading: null, options: filterTenants(tenantList, q).map(t => ({ value: t.id, selected: t.id === selectedTenant, data: t })) }],
  renderOption: paintTenantRow,
  renderTrigger: paintTenantTrigger,
  onSelect: id => selectTenant(id)
});
export const templatePicker = createListboxPicker({
  idPrefix: 'template',
  labelId: 'templateLabel',
  listLabel: 'Templates',
  searchPlaceholder: 'Search templates',
  emptyText: 'No templates match',
  filters: [{ value: 'all', label: 'All' }, { value: 'ENG', label: 'ENG' }, { value: 'ESP', label: 'ESP' }],
  getSections: (q, lang) => selectedTenant
    ? filterTemplateGroups(tenantTemplateGroups(templates, tenants, selectedTenant), q, lang)
        .map(g => ({ heading: g.type, options: g.rows.map(r => ({ value: r.key, selected: r.key === els.template.value, data: r })) }))
    : [],
  renderOption: paintTemplateRow,
  renderTrigger: paintTemplateTrigger,
  onSelect: key => pickTemplate(key)
});
document.getElementById('tenantField').appendChild(tenantPicker.element);
document.getElementById('templateField').appendChild(templatePicker.element);

export function pickTemplate(key) {
  if (!Object.hasOwn(templates, key)) return;
  els.template.value = key;
  els.template.dispatchEvent(new Event('change'));
}
export function refreshPickers() {
  tenantPicker.refresh();
  templatePicker.setDisabled(!selectedTenant);
  templatePicker.refresh();
}
export function setSelectedTenant(id) {
  selectedTenant = tenantList.some(t => t.id === id) ? id : null;
  refreshPickers();
}
export function selectTenant(id) {
  if (!tenantList.some(t => t.id === id)) return false;
  const changed = id !== selectedTenant;
  writeStoredValue(TENANT_STORAGE_KEY, id);
  setSelectedTenant(id);
  if (changed) pickTemplate(firstTemplateKey(templates, tenants, id));
  return true;
}
export function syncPickersFromTemplate() {
  const tpl = templates[els.template.value];
  setSelectedTenant(tpl && tpl.tenant ? tpl.tenant : selectedTenant);
}
els.template.addEventListener('change', syncPickersFromTemplate);
export function restoreStoredTenant() {
  const id = resolveStoredTenant(readStoredValue(TENANT_STORAGE_KEY), tenantList);
  if (id) {
    els.template.value = firstTemplateKey(templates, tenants, id);
    setSelectedTenant(id);
  } else {
    refreshPickers();
  }
  return id;
}

// Newsletter block editor. The form is a pure function of newsletterBlocks:
// structural changes (add, move, duplicate, remove, draft load) rebuild every
// card; a select change only toggles that card's dependent (showWhen) fields;
// text edits write props in place.
export const nlEditors = new Map();
export function nlNextId() { return 'b' + (++state.nlIdSeq); }

export function teardownNewsletterEditors() {
  for (const list of nlEditors.values()) {
    for (const q of list) { if (ownerEditor === q) closeLinkModal(); }
  }
  nlEditors.clear();
}

export function renderNewsletterBlockForms() {
  teardownNewsletterEditors();
  els.nlBlocks.textContent = '';
  state.newsletterBlocks.forEach((block, i) => {
    els.nlBlocks.appendChild(buildNewsletterBlockCard(block, i, state.newsletterBlocks.length));
  });
  els.nlBlocksEmpty.hidden = state.newsletterBlocks.length > 0;
}

export function buildNewsletterBlockCard(block, index, total) {
  const def = NEWSLETTER_BLOCK_TYPES[block.type];
  const card = document.createElement('div');
  card.className = 'nl-block-card';
  card.dataset.blockId = block.id;
  const head = document.createElement('div');
  head.className = 'nl-block-head';
  const title = document.createElement('span');
  title.className = 'nl-block-title';
  title.textContent = `${index + 1}. ${def.label}`;
  head.appendChild(title);
  const actions = document.createElement('div');
  actions.className = 'nl-block-actions';
  const n = index + 1;
  [
    ['up', 'Move up', `Move section ${n} up`, index === 0],
    ['down', 'Move down', `Move section ${n} down`, index === total - 1],
    ['duplicate', 'Duplicate', `Duplicate section ${n}`, false],
    ['remove', 'Remove', `Remove section ${n}`, false],
  ].forEach(([action, text, aria, disabled]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.nlAction = action;
    b.textContent = text;
    b.setAttribute('aria-label', aria);
    b.disabled = disabled;
    actions.appendChild(b);
  });
  head.appendChild(actions);
  card.appendChild(head);

  const editors = [];
  def.fields.forEach(f => {
    const id = `nl-${block.id}-${f.key}`;
    const field = document.createElement('div');
    field.className = 'field';
    field.hidden = !!(f.showWhen && !f.showWhen(block.props));
    field.dataset.nlField = f.key;
    const label = document.createElement('label');
    label.id = id + '-label';
    label.textContent = f.label;
    field.appendChild(label);
    if (f.kind === 'rich') {
      const host = document.createElement('div');
      host.className = 'rich-editor-wrap';
      field.appendChild(host);
      const q = createRichEditor(host, { html: block.props[f.key], placeholder: f.placeholder, labelledBy: label.id });
      block.props[f.key] = q.root.innerHTML;
      q.on('text-change', () => { block.props[f.key] = q.root.innerHTML; scheduleRender(); });
      editors.push(q);
    } else if (f.kind === 'select') {
      label.htmlFor = id;
      const sel = document.createElement('select');
      sel.id = id;
      (f.options || []).forEach(([value, text]) => {
        const o = document.createElement('option');
        o.value = value;
        o.textContent = text;
        sel.appendChild(o);
      });
      sel.value = block.props[f.key];
      sel.addEventListener('change', () => {
        block.props[f.key] = sel.value;
        def.fields.forEach(g => {
          if (!g.showWhen) return;
          const el = card.querySelector(`[data-nl-field="${g.key}"]`);
          if (el) el.hidden = !g.showWhen(block.props);
        });
        scheduleRender();
      });
      field.appendChild(sel);
    } else {
      label.htmlFor = id;
      const input = document.createElement('input');
      input.type = 'text';
      input.id = id;
      input.value = block.props[f.key] ?? '';
      if (f.placeholder) input.placeholder = f.placeholder;
      input.addEventListener('input', () => { block.props[f.key] = input.value; scheduleRender(); });
      field.appendChild(input);
    }
    if (f.hint) {
      const h = document.createElement('div');
      h.className = 'hint';
      h.textContent = f.hint;
      field.appendChild(h);
    }
    card.appendChild(field);
  });
  if (editors.length) nlEditors.set(block.id, editors);
  return card;
}

export function nlFindIndex(id) { return state.newsletterBlocks.findIndex(b => b.id === id); }

export function moveNewsletterBlock(id, delta) {
  const i = nlFindIndex(id);
  if (i < 0) return;
  state.newsletterBlocks = nlMoveBlock(state.newsletterBlocks, i, delta);
  renderNewsletterBlockForms();
  scheduleRender();
  const card = els.nlBlocks.querySelector(`[data-block-id="${id}"]`);
  if (!card) return;
  const same = card.querySelector(`[data-nl-action="${delta < 0 ? 'up' : 'down'}"]`);
  const other = card.querySelector(`[data-nl-action="${delta < 0 ? 'down' : 'up'}"]`);
  const target = same && !same.disabled ? same : other;
  if (target) target.focus();
}

export function duplicateNewsletterBlock(id) {
  const i = nlFindIndex(id);
  if (i < 0) return;
  const newId = nlNextId();
  state.newsletterBlocks = nlDuplicateBlock(state.newsletterBlocks, i, newId);
  renderNewsletterBlockForms();
  scheduleRender();
  const copy = els.nlBlocks.querySelector(`[data-block-id="${newId}"]`);
  if (copy) nlFocusFirstField(copy);
}

export function removeNewsletterBlock(id) {
  const i = nlFindIndex(id);
  if (i < 0) return;
  state.newsletterBlocks = nlRemoveBlock(state.newsletterBlocks, i);
  renderNewsletterBlockForms();
  scheduleRender();
  const cards = els.nlBlocks.querySelectorAll('.nl-block-card');
  const card = cards[Math.min(i, cards.length - 1)];
  const target = card ? card.querySelector('[data-nl-action="remove"]') : els.nlAddType;
  if (target) target.focus();
}

export function nlFocusFirstField(card) {
  const first = card.querySelector('.field:not([hidden]) > input, .field:not([hidden]) > select, .field:not([hidden]) .ql-editor');
  if (first) first.focus();
}

export function addNewsletterBlock(type) {
  if (!NEWSLETTER_BLOCK_TYPES[type]) return;
  const block = nlCreateBlock(type, nlNextId());
  state.newsletterBlocks = state.newsletterBlocks.concat([block]);
  renderNewsletterBlockForms();
  const card = els.nlBlocks.querySelector(`[data-block-id="${block.id}"]`);
  if (card) {
    card.scrollIntoView({ block: 'nearest' });
    nlFocusFirstField(card);
  }
  scheduleRender();
}

export function populateNewsletterAddPicker() {
  els.nlAddType.textContent = '';
  Object.entries(NEWSLETTER_BLOCK_TYPES).forEach(([key, def]) => {
    const o = document.createElement('option');
    o.value = key;
    o.textContent = def.label;
    els.nlAddType.appendChild(o);
  });
}

els.nlBlocks.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-nl-action]');
  const card = btn && btn.closest('[data-block-id]');
  if (!btn || !card || btn.disabled) return;
  const id = card.dataset.blockId;
  const action = btn.dataset.nlAction;
  if (action === 'up') moveNewsletterBlock(id, -1);
  else if (action === 'down') moveNewsletterBlock(id, 1);
  else if (action === 'duplicate') duplicateNewsletterBlock(id);
  else if (action === 'remove') removeNewsletterBlock(id);
});
els.nlAddBtn.addEventListener('click', () => addNewsletterBlock(els.nlAddType.value));

// Replaces template, preheader, wrapper fields and the whole block list from
// a parsed draft. No confirm in here: the caller decides. The rich HTML from
// the file is untrusted and is cleaned only by the editor mount inside
// renderNewsletterBlockForms, so never render before that call. Ids are
// regenerated; the file's are never used.
export function applyNewsletterDraft(draft) {
  els.template.value = draft.templateKey;
  els.template.dispatchEvent(new Event('change'));
  els.preheader.value = draft.preheader;
  els.preheaderCount.textContent = els.preheader.value.length;
  els.nlIssueLabel.value = draft.wrapper.issueLabel;
  els.nlSpanishUrl.value = draft.wrapper.spanishUrl;
  state.newsletterBlocks = draft.blocks.map(b => ({ id: nlNextId(), type: b.type, props: { ...b.props } }));
  renderNewsletterBlockForms();
  render();
}

export function nlLocalDateStamp() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

els.nlDraftLoad.addEventListener('click', () => els.nlDraftFile.click());
els.nlDraftSave.addEventListener('click', () => {
  const text = serializeNewsletterDraft({
    templateKey: els.template.value,
    preheader: els.preheader.value.trim(),
    issueLabel: els.nlIssueLabel.value.trim(),
    spanishUrl: els.nlSpanishUrl.value.trim(),
    blocks: state.newsletterBlocks,
  });
  const name = `newsletter-draft-${els.template.value}-${nlLocalDateStamp()}.json`;
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
  els.nlDraftStatus.textContent = `Saved ${name}.`;
});

els.nlDraftFile.addEventListener('change', () => {
  const file = els.nlDraftFile.files && els.nlDraftFile.files[0];
  if (!file) return;
  if (file.size > NEWSLETTER_DRAFT_MAX_BYTES) {
    els.nlDraftStatus.textContent = humanizeDraftError('too-large');
    els.nlDraftFile.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onerror = () => {
    els.nlDraftStatus.textContent = humanizeDraftError('file-read-failed');
    els.nlDraftFile.value = '';
  };
  reader.onload = () => {
    const r = parseNewsletterDraft(String(reader.result || ''));
    if (!r.ok) {
      els.nlDraftStatus.textContent = humanizeDraftError(r.code, r.detail);
    } else if (state.newsletterBlocks.length && !window.confirm('Load this draft? It replaces the current sections, preheader, issue label and Spanish link.')) {
      // Cancelled: nothing changes.
    } else {
      applyNewsletterDraft(r.draft);
      els.nlDraftStatus.textContent = `Loaded ${file.name} (${r.draft.blocks.length} section${r.draft.blocks.length === 1 ? '' : 's'}).`;
    }
    els.nlDraftFile.value = '';
  };
  reader.readAsText(file);
});

// CTA module toggle — collapses the CTA fields and omits mj-button when OFF.
// Module-scope so buildMjml() can read ctaToggle.isOn().
export function onCtaToggle(isOn) {
  els.ctaBody.classList.toggle('collapsed', !isOn);
  scheduleRender();
}
export const ctaToggle = createModuleToggle('cta', 'Call to action', true, onCtaToggle);
document.querySelector('.seg-cta .seg-head').appendChild(ctaToggle.element);

// Promo module toggle — collapses the Gmail Promo Tab fields when OFF.
// Module-scope so TASK-017 and TASK-018 can read promoToggle.isOn().
export function onPromoToggle(isOn) {
  els.promoBody.classList.toggle('collapsed', !isOn);
  scheduleRender();
}
export const promoToggle = createModuleToggle('promo', 'Gmail Promo Tab', false, onPromoToggle);
document.querySelector('.seg-promo .seg-head').appendChild(promoToggle.element);

// Referral Callout / Steps display toggles — collapse their fields and drop
// the section from the email when OFF (persisted under emailBuilder.module.*).
// state.calloutEnabled / state.stepsEnabled mirror the toggle state (like testDataEnabled
// and darkModeEnabled): createModuleToggle fires onChange during construction,
// before the other toggle's const exists, so the shared form sync cannot read
// calloutToggle/stepsToggle directly. Both must be declared before either toggle.
export function onCalloutToggle(isOn) {
  state.calloutEnabled = isOn;
  els.calloutSegBody.classList.toggle('collapsed', !isOn);
  syncTemplateFormLayout();
  scheduleRender();
}
export const calloutToggle = createModuleToggle('callout', 'Callout', true, onCalloutToggle);
document.querySelector('#calloutSeg .seg-head').appendChild(calloutToggle.element);
export function onStepsToggle(isOn) {
  state.stepsEnabled = isOn;
  els.stepsSegBody.classList.toggle('collapsed', !isOn);
  syncTemplateFormLayout();
  scheduleRender();
}
export const stepsToggle = createModuleToggle('steps', 'Steps', true, onStepsToggle);
document.querySelector('#stepsSeg .seg-head').appendChild(stepsToggle.element);

// Turn-down Recipient toggle (A self / B on behalf). Non-persisting by decision (persist=false):
// the variant resets to A on every load and nothing is written to localStorage. The
// construction-time onChange call has changed === false, so it never overwrites copy; a real
// flip always replaces opening, scope and closing with the new variant's defaults.
export function onRecipientToggle(isOn) {
  const changed = isOn !== state.turndownOnBehalf;
  state.turndownOnBehalf = isOn;
  const tpl = templates[els.template.value];
  if (changed && isTurndownLayout(tpl)) applyTurndownVariantDefaults(tpl, isOn);
  scheduleRender();
}
export const recipientToggle = createModuleToggle('turndownOnBehalf', 'On behalf of someone else', false, onRecipientToggle, false);
document.querySelector('#recipientSeg .seg-head').appendChild(recipientToggle.element);

// clearPromoFields — empties the three promo inputs on every load.
// Toggle state (localStorage) is intentionally NOT touched — only field values reset.
export function clearPromoFields() {
  els.promoHeadline.value = '';
  els.promoImageUrl.value = '';
  els.promoUrl.value = '';
}

// Copy validation
export function hasRichContent(quill) {
  return hasRichHtml(quill.root.innerHTML);
}

// Invalid-field highlighting
export const bodyAboveWrap = document.getElementById('bodyAbove').closest('.rich-editor-wrap');
export const invalidEls = new Set();
export function markInvalid(el) {
  if (!el) return;
  el.classList.add('invalid');
  invalidEls.add(el);
}
export function clearAllInvalid() {
  invalidEls.forEach(el => el.classList.remove('invalid'));
  invalidEls.clear();
}
// Clear a field's invalid state the moment the user starts fixing it.
els.ctaText.addEventListener('input', () => {
  els.ctaText.classList.remove('invalid');
  invalidEls.delete(els.ctaText);
});
els.ctaDestination.addEventListener('input', () => {
  els.ctaDestination.classList.remove('invalid');
  invalidEls.delete(els.ctaDestination);
});
els.promoHeadline.addEventListener('input', () => {
  els.promoHeadline.classList.remove('invalid');
  invalidEls.delete(els.promoHeadline);
});
els.promoImageUrl.addEventListener('input', () => {
  els.promoImageUrl.classList.remove('invalid');
  invalidEls.delete(els.promoImageUrl);
});
els.promoUrl.addEventListener('input', () => {
  els.promoUrl.classList.remove('invalid');
  invalidEls.delete(els.promoUrl);
});
[els.calloutHeadline, els.calloutBody, ...els.referralSteps].forEach(el => {
  el.addEventListener('input', () => {
    el.classList.remove('invalid');
    invalidEls.delete(el);
  });
});
bodyAboveQuill.on('text-change', () => {
  bodyAboveWrap.classList.remove('invalid');
  invalidEls.delete(bodyAboveWrap);
});

export const copyErrorEl = document.getElementById('copyError');
let copyErrorTimer;
// Harness cleanup hook: cancels the pending copy-error auto-hide without exporting the `let`.
export function clearCopyErrorTimer() { clearTimeout(copyErrorTimer); }
let copyErrorBtn = null;
export function showCopyError(msg, holdMs = 4000, btn = els.copyBtn) {
  clearTimeout(copyErrorTimer);
  copyErrorEl.textContent = msg;
  copyErrorEl.classList.add('visible');
  if (copyErrorBtn && copyErrorBtn !== btn) copyErrorBtn.classList.remove('error');
  copyErrorBtn = btn;
  btn.classList.remove('error');
  // Force reflow so the shake re-triggers on repeated clicks.
  void btn.offsetWidth;
  btn.classList.add('error');
  copyErrorTimer = setTimeout(() => {
    copyErrorEl.classList.remove('visible');
    btn.classList.remove('error');
    clearAllInvalid();
  }, holdMs);
}

els.copyBtn.addEventListener('click', async () => {
  // Partner mode: the report gates the copy; only its own Copy button writes to the clipboard.
  if (state.partnerMode) { openLinkReport(); return; }
  const result = await runCopyAction();
  if (result === 'copied') flashCopyButton(els.copyBtn, 'Copied', 'copied');
  else if (result === 'copy-failed') flashCopyButton(els.copyBtn, 'Copy failed', null);
  // 'validation-failed' is already surfaced by showCopyError + field highlights
});

// Returns: 'copied' | 'validation-failed' | 'copy-failed' | 'no-html'
// Shared by the main Copy HTML button and the modal's Copy button.
export async function runCopyAction() {
  clearAllInvalid();
  if (state.partnerMode) return runPartnerCopyAction();
  const newsletter = isNewsletterLayout(templates[els.template.value]);
  const turndown = isTurndownLayout(templates[els.template.value]);
  const layout = templateFormLayout(templates[els.template.value], state.calloutEnabled, state.stepsEnabled);
  const missing = [];
  if (!newsletter && !hasRichContent(bodyAboveQuill)) {
    missing.push(turndown ? 'opening copy' : 'body copy');
    markInvalid(bodyAboveWrap);
  }

  // Referral layouts have no CTA button, so the (hidden) CTA fields are not
  // validated; callout headline/body and all four steps are required only when
  // that section renders (available and switched on).
  const referral = isReferralLayout(templates[els.template.value]);
  if (referral) {
    const shownSections = referralSectionsShown(templates[els.template.value].referral, state.calloutEnabled, state.stepsEnabled);
    if (shownSections.callout) {
      if (!els.calloutHeadline.value.trim()) {
        missing.push('callout headline');
        markInvalid(els.calloutHeadline);
      }
      if (!els.calloutBody.value.trim()) {
        missing.push('callout body');
        markInvalid(els.calloutBody);
      }
    }
    if (shownSections.steps) {
      els.referralSteps.forEach((el, i) => {
        if (!el.value.trim()) {
          missing.push(`step ${i + 1}`);
          markInvalid(el);
        }
      });
    }
  }

  const ctaOn = !layout.ctaSegHidden && ctaToggle.isOn();
  let phoneFormatError = false;
  let ctaLinkFormatMessage = '';
  if (ctaOn) {
    if (!els.ctaText.value.trim()) {
      missing.push('CTA text');
      markInvalid(els.ctaText);
    }

    if (getCtaType() === 'phone') {
      const ctaDest = els.ctaDestination.value.trim();
      if (!ctaDest) {
        missing.push('phone number');
        markInvalid(els.ctaDestination);
      } else if (!isValidPhone(ctaDest)) {
        phoneFormatError = true;
        markInvalid(els.ctaDestination);
      }
    } else if (getCtaType() === 'variable') {
      const v = ctaVariableValue.trim();
      if (!v) {
        missing.push('CTA variable');
        markInvalid(els.ctaVariable);
      } else {
        const r = normalizeLinkTarget(v);
        if (!r.ok) {
          ctaLinkFormatMessage = r.message;
          markInvalid(els.ctaVariable);
        }
      }
    } else {
      const v = els.ctaDestination.value.trim();
      if (!v) {
        missing.push('CTA web address');
        markInvalid(els.ctaDestination);
      } else {
        const r = normalizeLinkTarget(v);
        if (!r.ok) {
          ctaLinkFormatMessage = r.message;
          markInvalid(els.ctaDestination);
        } else if (r.kind === 'variable') {
          ctaLinkFormatMessage = 'That is a variable name. Choose URL variable and pick it from the list.';
          markInvalid(els.ctaDestination);
        }
      }
    }
  }

  let promoFormatError = false;
  let promoFormatMessage = '';
  if (promoToggle.isOn() && !layout.promoSegHidden) {
    const promoResult = validatePromoFields({
      headline: els.promoHeadline.value,
      imageUrl: els.promoImageUrl.value,
      url: els.promoUrl.value,
    });
    const fieldMap = {
      'promo headline': els.promoHeadline,
      'promo image URL': els.promoImageUrl,
      'promo destination URL': els.promoUrl,
    };
    for (const label of promoResult.missing) {
      missing.push(label);
      markInvalid(fieldMap[label]);
    }
    if (promoResult.formatErrors.length) {
      promoFormatError = true;
      promoFormatMessage = promoResult.formatErrors[0];
      // Mark every offending field invalid, even though only the first
      // message is shown — mirrors the missing[] loop above.
      for (const err of promoResult.formatErrors) {
        if (err.startsWith('promo image URL')) markInvalid(els.promoImageUrl);
        else markInvalid(els.promoUrl);
      }
    }
  }

  if (missing.length) {
    showCopyError(`Add ${missing.join(' and ')}`);
    return 'validation-failed';
  }
  if (phoneFormatError) {
    showCopyError('Check phone number format');
    return 'validation-failed';
  }
  if (ctaLinkFormatMessage) {
    showCopyError(ctaLinkFormatMessage);
    return 'validation-failed';
  }
  if (promoFormatError) {
    showCopyError(promoFormatMessage);
    return 'validation-failed';
  }

  if (!state.lastHtml) { render(); if (!state.lastHtml) return 'no-html'; }

  // SendGrid runs Handlebars over what we copy, so refuse HTML it cannot
  // parse, whatever the Test data toggle says. Moosend templates skip it.
  if (templateDestination(templates[els.template.value]) !== 'moosend') {
    const syntaxError = copySyntaxError(state.lastHtml);
    if (syntaxError) { showCopyError(syntaxError, 8000); return 'validation-failed'; }
  }

  return hooks.copyTextToClipboard(state.lastHtml);
}

// Returns: 'copied' | 'copy-failed'. Shared by the template and partner copy paths.
export async function copyTextToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    // Fallback for non-secure contexts (e.g. file:// in some browsers)
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch {}
    document.body.removeChild(ta);
    return ok ? 'copied' : 'copy-failed';
  }
}
hooks.copyTextToClipboard = copyTextToClipboard;

// Shared copy gate for partner mode: true when the source is non-empty and the
// render produced output plus a partner result (lastPartnerResult is assigned
// before lastHtml, so a non-empty lastHtml implies it is set).
export function validatePartnerCopy() {
  if (!els.partnerSource.value.trim()) {
    markInvalid(els.partnerSource);
    showCopyError('Paste or upload the partner newsletter');
    return false;
  }
  render();
  if (!state.lastHtml || !state.lastPartnerResult) {
    showCopyError('Can\u2019t copy yet \u2014 see the message above the preview');
    return false;
  }
  return true;
}
// Partner-mode copy: exports exactly lastHtml (the partner output), no template validation.
export async function runPartnerCopyAction() {
  if (!validatePartnerCopy()) return 'validation-failed';
  return hooks.copyTextToClipboard(state.lastHtml);
}

export function flashCopyButton(btn, label, cls) {
  // Buttons may contain an inline <svg> icon plus a <span class="label">. Update
  // the label span if present (preserves the icon); otherwise fall back to
  // textContent for plain-text buttons (e.g. the modal's Copy button).
  const labelEl = btn.querySelector('.label');
  const original = labelEl ? labelEl.textContent : 'Copy HTML';
  if (labelEl) labelEl.textContent = label;
  else btn.textContent = label;
  if (cls) btn.classList.add(cls);
  setTimeout(() => {
    if (labelEl) labelEl.textContent = original;
    else btn.textContent = original;
    if (cls) btn.classList.remove(cls);
  }, 1500);
}

// --- Copy proof image ---
// Pure helpers live in js/proof-image.js; this block owns the DOM, the clipboard
// call and the lazy import() of the capture library.
let proofBusy = false;
let proofLibAttempt = 0;
let proofLibPromise = null;
const PROOF_IMAGE_LABEL = els.proofImageBtn.querySelector('.label').textContent;

function loadProofLibrary() {
  if (proofLibPromise) return proofLibPromise;
  proofLibPromise = import(proofLibraryUrl(proofLibAttempt)).catch(() => {
    proofLibPromise = null;
    proofLibAttempt += 1;
    throw new ProofImageError('library-load');
  });
  return proofLibPromise;
}

// The capture library silently swaps a failed image for a blank placeholder, so
// every remote image is fetched first with the library's own fetch options.
async function precheckProofImages(urls) {
  await Promise.all(urls.map(async (url) => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      let res;
      try {
        res = await fetch(url, { mode: 'cors', cache: 'force-cache', signal: ctrl.signal });
      } catch (e) {
        if (e && e.name === 'AbortError') throw new ProofImageError('image-timeout', proofImageHost(url));
        throw new ProofImageError('image-blocked', proofImageHost(url));
      }
      if (!res.ok) throw new ProofImageError('image-missing', proofImageHost(url));
      await res.blob();
    } finally {
      clearTimeout(timer);
    }
  }));
}

async function captureProofBlob() {
  const readDoc = () => { try { return els.preview.contentDocument; } catch (e) { return null; } };
  let doc = readDoc();
  if (doc && doc.readyState !== 'complete') {
    await new Promise((resolve) => {
      const t = setTimeout(resolve, 5000);
      els.preview.addEventListener('load', () => { clearTimeout(t); resolve(); }, { once: true });
    });
    doc = readDoc();
  }
  if (!doc || doc.readyState !== 'complete' || !doc.body) throw new ProofImageError('not-ready');
  const lib = await loadProofLibrary();
  await precheckProofImages(collectProofImageUrls([...doc.images].map(i => i.currentSrc || i.src)));
  doc = readDoc();
  if (!doc || !doc.body) throw new ProofImageError('not-ready');
  const box = proofCaptureBox({
    clientWidth: doc.documentElement.clientWidth,
    scrollHeight: doc.documentElement.scrollHeight,
    bodyScrollHeight: doc.body.scrollHeight,
  });
  const scale = proofCaptureScale(window.devicePixelRatio, box.width, box.height, PROOF_CANVAS_LIMITS);
  const view = doc.defaultView;
  const backgroundColor = proofBackgroundColor(
    view.getComputedStyle(doc.body).backgroundColor,
    view.getComputedStyle(doc.documentElement).backgroundColor
  );
  const blob = await lib.domToBlob(doc.body, { width: box.width, height: box.height, scale, backgroundColor, type: 'image/png' });
  if (!blob || !blob.size) throw new ProofImageError('empty-image');
  return blob;
}

// Deliberately not async: navigator.clipboard.write must run in the click turn
// (before any await) so Safari keeps user activation; the whole capture lives
// inside the ClipboardItem's Promise.
export function copyProofImage() {
  const fail = (err) => {
    console.warn('Copy proof image failed:', err);
    showCopyError(humanizeProofImageError(err), 8000, els.proofImageBtn);
    flashCopyButton(els.proofImageBtn, 'Copy failed', null);
    return 'failed';
  };
  if (proofBusy) return Promise.resolve('busy');
  if (state.partnerMode) return Promise.resolve(fail(new ProofImageError('partner-mode')));
  if (!proofClipboardSupport({ ClipboardItem: typeof ClipboardItem === 'function' ? ClipboardItem : undefined, clipboard: navigator.clipboard })) {
    return Promise.resolve(fail(new ProofImageError('unsupported')));
  }
  if (!state.lastHtml) return Promise.resolve(fail(new ProofImageError('no-preview')));
  let hasBody = false;
  try { hasBody = !!(els.preview.contentDocument && els.preview.contentDocument.body); } catch (e) { hasBody = false; }
  if (!hasBody) return Promise.resolve(fail(new ProofImageError('no-preview')));

  proofBusy = true;
  els.proofImageBtn.disabled = true;
  const label = els.proofImageBtn.querySelector('.label');
  label.textContent = 'Copying…';
  let captureError = null;
  const blobPromise = captureProofBlob().catch((e) => { captureError = e; throw e; });
  blobPromise.catch(() => {});
  let writePromise;
  try {
    writePromise = navigator.clipboard.write([new ClipboardItem({ 'image/png': blobPromise })]);
  } catch (e) {
    writePromise = Promise.reject(e);
  }
  return writePromise.then(() => null, (e) => captureError || e).then((err) => {
    proofBusy = false;
    els.proofImageBtn.disabled = false;
    label.textContent = PROOF_IMAGE_LABEL;
    if (err) return fail(err);
    flashCopyButton(els.proofImageBtn, 'Copied', 'copied');
    return 'copied';
  });
}
els.proofImageBtn.addEventListener('click', () => { copyProofImage(); });

// --- Raw HTML inspection modal ---
export const htmlModal = document.getElementById('htmlModal');
export const htmlModalClose = document.getElementById('htmlModalClose');
export const rawHtmlEl = document.getElementById('rawHtml');
export const htmlMeta = document.getElementById('htmlMeta');
export const viewHtmlBtn = document.getElementById('viewHtmlBtn');
export const copyFromModal = document.getElementById('copyFromModal');

export function openHtmlModal() {
  const html = state.lastHtml || '';
  rawHtmlEl.value = html;
  const kb = (new Blob([html]).size / 1024).toFixed(1);
  const lines = html ? html.split('\n').length : 0;
  htmlMeta.textContent = `${kb} KB · ${html.length.toLocaleString()} chars · ${lines.toLocaleString()} lines`;
  htmlModal.classList.add('visible');
  setTimeout(() => { rawHtmlEl.focus(); rawHtmlEl.setSelectionRange(0, 0); }, 50);
}
export function closeHtmlModal() {
  htmlModal.classList.remove('visible');
}
// --- Link report (partner mode) ---
// Copy HTML in partner mode opens this instead of copying; #linkReportCopy is
// the only control that calls runCopyAction() for a partner newsletter.
export const linkReportModal = document.getElementById('linkReportModal');
export const linkReportBody = document.getElementById('linkReportBody');
export const linkReportMeta = document.getElementById('linkReportMeta');
export const linkReportCopy = document.getElementById('linkReportCopy');

export function openLinkReport() {
  clearAllInvalid();
  if (!validatePartnerCopy()) return;
  const rep = buildLinkReportHtml(state.lastPartnerResult.links, state.lastPartnerResult.lint);
  linkReportBody.innerHTML = rep.html;
  linkReportMeta.textContent = rep.summary;
  linkReportModal.classList.add('visible');
  setTimeout(() => linkReportCopy.focus(), 50);
}
export function closeLinkReport() {
  linkReportModal.classList.remove('visible');
}
document.getElementById('linkReportClose').addEventListener('click', closeLinkReport);
document.getElementById('linkReportCancel').addEventListener('click', closeLinkReport);
linkReportModal.addEventListener('click', (e) => {
  if (e.target === linkReportModal) closeLinkReport();
});
linkReportCopy.addEventListener('click', async () => {
  const result = await runCopyAction();
  if (result === 'copied') flashCopyButton(linkReportCopy, 'Copied', 'copied');
  else if (result === 'copy-failed') flashCopyButton(linkReportCopy, 'Copy failed', null);
  else closeLinkReport();
});

viewHtmlBtn.addEventListener('click', openHtmlModal);
htmlModalClose.addEventListener('click', closeHtmlModal);
htmlModal.addEventListener('click', (e) => {
  if (e.target === htmlModal) closeHtmlModal();
});
document.getElementById('testHarnessClose').addEventListener('click', () => {
  document.getElementById('testHarness').classList.remove('visible');
});
export const testHarnessEl = document.getElementById('testHarness');
testHarnessEl.addEventListener('click', (e) => {
  if (e.target === testHarnessEl) testHarnessEl.classList.remove('visible');
});
copyFromModal.addEventListener('click', async () => {
  if (state.partnerMode) { closeHtmlModal(); openLinkReport(); return; }
  const result = await runCopyAction();
  if (result === 'copied') flashCopyButton(copyFromModal, 'Copied', 'copied');
  else if (result === 'copy-failed') flashCopyButton(copyFromModal, 'Copy failed', null);
  else if (result === 'validation-failed') closeHtmlModal();
});

// Settings drawer. Sections are registered with settingsPanel.registerSection({ id, title, render }).
export const settingsPanel = createSettingsPanel({
  overlay: document.getElementById('settingsModal'),
  body: document.getElementById('settingsBody'),
  closeButton: document.getElementById('settingsClose'),
  doc: document,
});
settingsPanel.registerSection({
  id: URL_VARIABLES_SECTION_ID,
  title: 'URL variables',
  render: (container) => renderUrlVariablesSection(container, { store: urlVariableStore, brands: listTenants(templates, tenants) }),
});
document.getElementById('settingsOpen').addEventListener('click', () => settingsPanel.open());
els.ctaManageVariables.addEventListener('click', () => settingsPanel.open(URL_VARIABLES_SECTION_ID));
document.getElementById('settingsClose').addEventListener('click', () => settingsPanel.close());
// Close on a backdrop click only when the press also started on the backdrop, so a
// drag-select that begins in a drawer input and ends over the backdrop keeps the drawer.
let settingsPressOnBackdrop = false;
document.getElementById('settingsModal').addEventListener('mousedown', (e) => {
  settingsPressOnBackdrop = e.target === e.currentTarget;
});
document.getElementById('settingsModal').addEventListener('click', (e) => {
  const startedOnBackdrop = settingsPressOnBackdrop || e.detail === 0;
  settingsPressOnBackdrop = false;
  if (e.target === e.currentTarget && startedOnBackdrop) settingsPanel.close();
});

// Dev harness (Ctrl+Shift+T) is loaded lazily: import() fetches js/dev/harness.js on the
// first press so marketers never download it. Never import it statically (the Section 16
// guard treats the static-import closure of index.html as production source).
// If the import fails, the catch renders a plain-English FAIL row instead of an empty panel.
let harnessLoading = false;
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && (e.key === 'T' || e.key === 't')) {
    e.preventDefault();
    const panel = document.getElementById('testHarness');
    if (panel.classList.contains('visible')) {
      panel.classList.remove('visible');
    } else if (!harnessLoading) {
      harnessLoading = true;
      import('./dev/harness.js').then((m) => {
        m.renderTestHarness();
        panel.classList.add('visible');
        // renderTestHarness() runs before .visible is added, so #testHarnessClose
        // is inside a display:none subtree until this point — focus() only takes
        // effect once the panel is actually visible. Without this, focus is left
        // wherever it was (often the hidden CTA microcopy Quill editor, via the
        // MICROCOPY_DOM_GUARDS link-handler guard) and a stray keystroke types
        // into the compiled email behind the overlay.
        document.getElementById('testHarnessClose').focus();
      }).catch((err) => {
        const body = document.getElementById('testHarnessBody');
        body.textContent = '';
        const row = document.createElement('div');
        row.className = 'harness-row fail';
        const label = document.createElement('div');
        label.className = 'harness-row-label';
        const text = document.createElement('span');
        text.textContent = 'Load the test harness -> js/dev/harness.js did not load';
        const badge = document.createElement('span');
        badge.className = 'harness-badge';
        badge.textContent = 'FAIL';
        label.append(text, badge);
        const field = document.createElement('div');
        field.className = 'harness-field';
        field.textContent = 'The test harness could not start. Reload the page and press Ctrl+Shift+T again. If it keeps failing, the app\'s own code did not finish loading; open the browser console for details. (' + String((err && err.message) || err) + ')';
        row.append(label, field);
        body.appendChild(row);
        panel.classList.add('visible');
        document.getElementById('testHarnessClose').focus();
      }).finally(() => { harnessLoading = false; });
    }
    return;
  }
  if (e.key === 'Escape') {
    if (linkModal.classList.contains('visible')) { closeLinkModal(); }
    else if (linkReportModal.classList.contains('visible')) { closeLinkReport(); }
    else if (htmlModal.classList.contains('visible')) { closeHtmlModal(); }
    else if (settingsPanel.isOpen()) { settingsPanel.close(); }
    // #testHarness is a dev-only overlay (Ctrl+Shift+T) that never stacks with
    // linkModal, linkReportModal, htmlModal or the settings drawer, so handling it
    // last in this else chain is intentional.
    else {
      const harness = document.getElementById('testHarness');
      if (harness.classList.contains('visible')) { harness.classList.remove('visible'); }
    }
  }
});

restoreStoredTenant();
loadTestData();
autoSizeTestData();
updateCtaPreview();
populateNewsletterAddPicker();
applyTemplateLayout();
renderCtaVariableOptions();
updateMicrocopyCount();
clearPromoFields();
render();

