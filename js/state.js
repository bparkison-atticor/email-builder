import { buildPartnerNewsletter } from './partner.js';
import { withPreviewLinkHandler } from './preview.js';

// Cross-module mutable state. ES modules cannot assign an imported binding, so every
// value that is written in one module and read in another (or written by the dev
// harness) is a key of this one object, never an exported `let`. Read and write it as
// state.<key>; the object is shared by reference across every importer.
export const state = {
  // Last compiled HTML (pure: never carries preview-only transforms). Copy HTML and the
  // View HTML modal export exactly this.
  lastHtml: '',

  // Partner newsletter mode state. Session-only: never read from or written to
  // localStorage (email content is deliberately not persisted).
  partnerMode: false,
  partnerLoadNote: '',
  partnerFileName: '',      // uploaded file's name; feeds the issue month for lint; session-only
  lastPartnerResult: null,

  // Staged by buildPromoJsonLd's catch; folded into render()'s warnings.
  promoJsonError: '',

  // Parsed test-data JSON and its validity / toggle state.
  testData: {},
  testDataValid: true,
  testDataEnabled: true,

  // Set by applyTestData when Handlebars compile/render throws. render() picks it up and
  // folds it into the #warn banner alongside MJML warnings, so the error appears above
  // the preview where the marketer is already looking (the body copy is where the
  // syntax error came from; #testDataHint is the wrong place).
  templateError: '',

  // Dark-mode preview state. Deliberately NOT persisted to localStorage: this is a
  // review-time lens like the desktop/mobile viewport switcher, not a content decision
  // like testDataEnabled. Locked by IDEA-005.
  darkModeEnabled: false,
  darkModeClient: 'gmail',
  // Set by applyDarkMode when a transform throws; folded into #warn by render().
  // Same staging pattern as templateError.
  darkModeError: '',

  // In-memory ordered block list of { id, type, props }. Session-only, never written to
  // localStorage.
  newsletterBlocks: [],
  // Counter behind nlNextId().
  nlIdSeq: 0,

  // Referral Callout / Steps toggle state. createModuleToggle fires onChange during
  // construction, before the other toggle's const exists, so the shared form sync cannot
  // read calloutToggle/stepsToggle directly; it reads these mirrors instead.
  calloutEnabled: true,
  stepsEnabled: true,

  // Mirrors the Recipient toggle (same reason as calloutEnabled).
  turndownOnBehalf: false,
};

// Call-through seam for the three functions the dev harness stubs (Section 16 copy-gate
// rows). Those rows swap a function out and restore it in try/finally, but an imported
// binding is read-only, so the stubbed callers (render, the partner preview path and the
// copy actions in js/editor.js) call these as hooks.<name>(...) and the harness assigns
// hooks.<name>. Initialised to the real functions: the first two are imported here
// (partner.js and preview.js import nothing from state.js, so the layering stays acyclic);
// js/editor.js assigns copyTextToClipboard where it is defined. Kept apart from `state`
// because these are functions, not session data.
export const hooks = {
  buildPartnerNewsletter,
  withPreviewLinkHandler,
  copyTextToClipboard: null,
};
