// Pure half of Copy proof image. js/editor.js owns the DOM, the clipboard call and
// the dynamic import() of the capture library; everything here is plain data in,
// plain data out, so Node can import and test it. No imports, and no browser
// global is touched at evaluation time.

export const PROOF_IMAGE_LIBRARY_URL = 'https://cdn.jsdelivr.net/npm/modern-screenshot@4.7.0/dist/index.mjs';

// Conservative cross-browser canvas cap: iOS Safari's historical area limit.
// Chrome allows about 32767 px per side and about 268M px area.
export const PROOF_CANVAS_LIMITS = Object.freeze({ maxSide: 16384, maxArea: 16777216 });

export class ProofImageError extends Error {
  constructor(code, detail = '') {
    super(code);
    this.name = 'ProofImageError';
    this.code = code;
    this.detail = detail;
  }
}

export function proofClipboardSupport({ ClipboardItem, clipboard } = {}) {
  if (typeof ClipboardItem !== 'function') return false;
  if (!clipboard || typeof clipboard.write !== 'function') return false;
  if (typeof ClipboardItem.supports === 'function') {
    try { return ClipboardItem.supports('image/png') === true; } catch (e) { return false; }
  }
  return true;
}

// A failed module fetch stays cached in the document's module map, so a retry
// needs a distinct URL.
export function proofLibraryUrl(attempt = 0) {
  if (Number.isInteger(attempt) && attempt > 0) return PROOF_IMAGE_LIBRARY_URL + '?retry=' + attempt;
  return PROOF_IMAGE_LIBRARY_URL;
}

export function collectProofImageUrls(srcs) {
  const seen = new Set();
  const out = [];
  for (const s of srcs || []) {
    if (typeof s !== 'string') continue;
    const u = s.trim();
    if (!/^https?:\/\//i.test(u) || seen.has(u)) continue;
    seen.add(u);
    out.push(u);
  }
  return out;
}

export function proofImageHost(url) {
  try { return new URL(url).hostname; } catch (e) { return ''; }
}

export function proofCaptureBox({ clientWidth, scrollHeight, bodyScrollHeight } = {}) {
  const width = Math.ceil(clientWidth);
  const height = Math.ceil(Math.max(scrollHeight || 0, bodyScrollHeight || 0));
  if (!Number.isFinite(width) || width < 1 || !Number.isFinite(height) || height < 1) {
    throw new ProofImageError('no-preview');
  }
  return { width, height };
}

export function proofCaptureScale(dpr, width, height, limits = PROOF_CANVAS_LIMITS) {
  const cap = Math.min(limits.maxSide / width, limits.maxSide / height, Math.sqrt(limits.maxArea / (width * height)));
  if (!(cap >= 1)) throw new ProofImageError('too-large');
  const base = Number.isFinite(dpr) && dpr > 0 ? Math.max(dpr, 1) : 1;
  return Math.min(base, cap);
}

function isTransparentColor(c) {
  const s = c.trim().toLowerCase();
  if (s === 'transparent') return true;
  let m = /^rgba\(\s*[^,]+,[^,]+,[^,]+,\s*([\d.]+%?)\s*\)$/.exec(s);
  if (!m) m = /^rgba?\(\s*[^/]+\/\s*([\d.]+%?)\s*\)$/.exec(s);
  return !!m && parseFloat(m[1]) === 0;
}

export function proofBackgroundColor(bodyBg, htmlBg) {
  for (const c of [bodyBg, htmlBg]) {
    if (typeof c === 'string' && c.trim() !== '' && !isTransparentColor(c)) return c;
  }
  return '#ffffff';
}

const imageFrom = (host, rest) => (host ? 'An image from ' + host : 'An image in this email') + rest;

const PROOF_ERROR_MESSAGES = {
  'partner-mode': () => 'Copy proof image works in Template mode only. Switch Mode to Template, or take a screenshot of the partner preview.',
  'no-preview': () => 'There is no email preview to copy yet. Fix the message above the preview, then try again.',
  'not-ready': () => 'The preview is still loading. Wait a moment, then click Copy proof image again.',
  'unsupported': () => "This browser can't put images on the clipboard. Use Edge or Chrome, or take a screenshot of the preview.",
  'library-load': () => "The image tool couldn't be downloaded. Check your internet connection, then click Copy proof image again.",
  'image-blocked': (host) => imageFrom(host, " can't be copied into a picture: that site doesn't allow it, or you're offline. Host the image on the SendGrid CDN, or take a screenshot instead."),
  'image-missing': (host) => imageFrom(host, " didn't load (the link may be broken). Fix or replace that image URL, then try again."),
  'image-timeout': (host) => imageFrom(host, ' took too long to load. Check your connection, then try again.'),
  'too-large': () => 'This email is too long to copy as one image. Take screenshots of the preview in parts instead.',
  'empty-image': () => 'The proof image came out blank. Click Copy proof image again; if it keeps happening, take a screenshot instead.',
};

const UNSUPPORTED_TEXT = PROOF_ERROR_MESSAGES.unsupported();

const PROOF_DOM_MESSAGES = {
  NotAllowedError: 'The browser blocked the clipboard. Click Copy proof image again and keep this window in front until the button says Copied.',
  SecurityError: 'An image in this email blocks copying it as a picture. Host the image on the SendGrid CDN, or take a screenshot instead.',
  NotSupportedError: UNSUPPORTED_TEXT,
  DataError: UNSUPPORTED_TEXT,
  AbortError: 'Copying the proof image was interrupted. Try again.',
};

const GENERIC_PROOF_TEXT = 'The proof image could not be copied. Try again, or take a screenshot of the preview.';

// Never reads err.message, and only reads err.code for a ProofImageError:
// DOMException carries a numeric legacy .code.
export function humanizeProofImageError(err) {
  if (err instanceof ProofImageError || (err && err.name === 'ProofImageError')) {
    const fn = Object.prototype.hasOwnProperty.call(PROOF_ERROR_MESSAGES, err.code) ? PROOF_ERROR_MESSAGES[err.code] : null;
    return fn ? fn(typeof err.detail === 'string' ? err.detail : '') : GENERIC_PROOF_TEXT;
  }
  if (err && typeof err.name === 'string' && Object.prototype.hasOwnProperty.call(PROOF_DOM_MESSAGES, err.name)) {
    return PROOF_DOM_MESSAGES[err.name];
  }
  return GENERIC_PROOF_TEXT;
}
