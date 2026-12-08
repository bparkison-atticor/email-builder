// Tests for js/proof-image.js. Importing the module under Node with no DOM is
// itself the evaluation-safety check.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  PROOF_IMAGE_LIBRARY_URL, PROOF_CANVAS_LIMITS, ProofImageError, proofClipboardSupport, proofLibraryUrl,
  collectProofImageUrls, proofImageHost, proofCaptureBox, proofCaptureScale, proofBackgroundColor,
  humanizeProofImageError,
} from '../../js/proof-image.js';

const CODES = ['partner-mode', 'no-preview', 'not-ready', 'unsupported', 'library-load', 'image-blocked', 'image-missing', 'image-timeout', 'too-large', 'empty-image'];

test('module has no import statements and pins the library', () => {
  const src = readFileSync(new URL('../../js/proof-image.js', import.meta.url), 'utf8');
  assert.equal(/^\s*import\b/m.test(src), false);
  assert.equal(PROOF_IMAGE_LIBRARY_URL, 'https://cdn.jsdelivr.net/npm/modern-screenshot@4.7.0/dist/index.mjs');
  assert.deepEqual({ ...PROOF_CANVAS_LIMITS }, { maxSide: 16384, maxArea: 16777216 });
  assert.ok(Object.isFrozen(PROOF_CANVAS_LIMITS));
});

test('ProofImageError carries code and detail', () => {
  const e = new ProofImageError('image-blocked', 'x.com');
  assert.ok(e instanceof Error);
  assert.equal(e.name, 'ProofImageError');
  assert.equal(e.code, 'image-blocked');
  assert.equal(e.detail, 'x.com');
  assert.equal(new ProofImageError('too-large').detail, '');
});

test('proofClipboardSupport', () => {
  const CI = Object.assign(function () {}, { supports: t => t === 'image/png' });
  const clipboard = { write() {} };
  assert.equal(proofClipboardSupport(), false);
  assert.equal(proofClipboardSupport({ ClipboardItem: CI }), false);
  assert.equal(proofClipboardSupport({ clipboard }), false);
  assert.equal(proofClipboardSupport({ ClipboardItem: CI, clipboard: {} }), false);
  assert.equal(proofClipboardSupport({ ClipboardItem: CI, clipboard }), true);
  assert.equal(proofClipboardSupport({ ClipboardItem: function () {}, clipboard }), true);
  const no = Object.assign(function () {}, { supports: () => false });
  assert.equal(proofClipboardSupport({ ClipboardItem: no, clipboard }), false);
  const boom = Object.assign(function () {}, { supports() { throw new Error('x'); } });
  assert.equal(proofClipboardSupport({ ClipboardItem: boom, clipboard }), false);
});

test('proofLibraryUrl retry URL', () => {
  assert.equal(proofLibraryUrl(), PROOF_IMAGE_LIBRARY_URL);
  assert.equal(proofLibraryUrl(0), PROOF_IMAGE_LIBRARY_URL);
  assert.equal(proofLibraryUrl(2), PROOF_IMAGE_LIBRARY_URL + '?retry=2');
  assert.equal(proofLibraryUrl(-1), PROOF_IMAGE_LIBRARY_URL);
  assert.equal(proofLibraryUrl(1.5), PROOF_IMAGE_LIBRARY_URL);
});

test('collectProofImageUrls', () => {
  const out = collectProofImageUrls([
    'https://a.com/1.png', ' http://b.com/2.png ', 'data:image/png;base64,AAA', 'blob:x', '', null, 5, undefined,
    'https://a.com/1.png', 'HTTPS://c.com/3.png', '/relative.png',
  ]);
  assert.deepEqual(out, ['https://a.com/1.png', 'http://b.com/2.png', 'HTTPS://c.com/3.png']);
  assert.deepEqual(collectProofImageUrls(new Set(['https://z.com/a'])), ['https://z.com/a']);
  assert.deepEqual(collectProofImageUrls([]), []);
});

test('proofImageHost', () => {
  assert.equal(proofImageHost('https://img.example.com/a.png?x=1'), 'img.example.com');
  assert.equal(proofImageHost('not a url'), '');
  assert.equal(proofImageHost(undefined), '');
});

test('proofCaptureBox', () => {
  assert.deepEqual(proofCaptureBox({ clientWidth: 600.2, scrollHeight: 1000.1, bodyScrollHeight: 900 }), { width: 601, height: 1001 });
  assert.deepEqual(proofCaptureBox({ clientWidth: 600, scrollHeight: 100, bodyScrollHeight: 900.5 }), { width: 600, height: 901 });
  assert.deepEqual(proofCaptureBox({ clientWidth: 600, bodyScrollHeight: 50 }), { width: 600, height: 50 });
  for (const bad of [
    { clientWidth: 0, scrollHeight: 10, bodyScrollHeight: 10 },
    { clientWidth: NaN, scrollHeight: 10, bodyScrollHeight: 10 },
    { clientWidth: 600, scrollHeight: 0, bodyScrollHeight: 0 },
    { clientWidth: 600, scrollHeight: NaN, bodyScrollHeight: NaN },
    { clientWidth: undefined, scrollHeight: 10 },
    {},
  ]) {
    assert.throws(() => proofCaptureBox(bad), e => e instanceof ProofImageError && e.code === 'no-preview');
  }
});

test('proofCaptureScale basics', () => {
  assert.equal(proofCaptureScale(2, 600, 1000), 2);
  assert.equal(proofCaptureScale(0.5, 600, 1000), 1);
  assert.equal(proofCaptureScale(1, 600, 1000), 1);
  for (const bad of [NaN, 0, -2, undefined, null, Infinity]) assert.equal(proofCaptureScale(bad, 600, 1000), 1);
  // side cap: 16384 / 8192 = 2
  assert.equal(proofCaptureScale(3, 100, 8192), 2);
  // area cap: sqrt(16777216 / (4096*4096)) = 1 -> exactly 1
  assert.equal(proofCaptureScale(3, 4096, 4096), 1);
  assert.ok(proofCaptureScale(3, 3000, 3000) < 1.87);
  assert.throws(() => proofCaptureScale(2, 600, 20000), e => e instanceof ProofImageError && e.code === 'too-large');
  assert.throws(() => proofCaptureScale(2, 5000, 5000), e => e.code === 'too-large');
  const lim = { maxSide: 1000, maxArea: 1e6 };
  assert.equal(proofCaptureScale(5, 500, 500, lim), 2);
});

test('proofCaptureScale never exceeds limits over a grid', () => {
  const { maxSide, maxArea } = PROOF_CANVAS_LIMITS;
  for (const dpr of [0.5, 1, 1.5, 2, 3]) for (const w of [375, 600, 1400]) for (const h of [400, 3000, 8000, 12000]) {
    let s;
    try { s = proofCaptureScale(dpr, w, h); } catch (e) { assert.equal(e.code, 'too-large'); continue; }
    assert.ok(s >= 1, `${dpr}/${w}/${h}`);
    assert.ok(Math.round(w * s) <= maxSide, `side w ${dpr}/${w}/${h}`);
    assert.ok(Math.round(h * s) <= maxSide, `side h ${dpr}/${w}/${h}`);
    assert.ok(w * h * s * s <= maxArea * 1.0001, `area ${dpr}/${w}/${h}`);
  }
});

test('proofBackgroundColor', () => {
  assert.equal(proofBackgroundColor('rgb(10, 10, 10)', 'rgb(1, 1, 1)'), 'rgb(10, 10, 10)');
  assert.equal(proofBackgroundColor('rgba(0, 0, 0, 0)', 'rgb(1, 1, 1)'), 'rgb(1, 1, 1)');
  assert.equal(proofBackgroundColor('transparent', 'rgb(1, 1, 1)'), 'rgb(1, 1, 1)');
  assert.equal(proofBackgroundColor('rgb(0 0 0 / 0)', 'rgb(1, 1, 1)'), 'rgb(1, 1, 1)');
  assert.equal(proofBackgroundColor('', 'rgb(1, 1, 1)'), 'rgb(1, 1, 1)');
  assert.equal(proofBackgroundColor(undefined, null), '#ffffff');
  assert.equal(proofBackgroundColor('transparent', 'rgba(0, 0, 0, 0)'), '#ffffff');
  assert.equal(proofBackgroundColor('rgba(0, 0, 0, 0.5)', '#fff'), 'rgba(0, 0, 0, 0.5)');
});

test('humanizeProofImageError maps every code to a sentence', () => {
  const seen = new Set();
  for (const code of CODES) {
    const msg = humanizeProofImageError(new ProofImageError(code));
    assert.equal(typeof msg, 'string');
    assert.ok(msg.length > 20, code);
    seen.add(msg);
  }
  assert.equal(seen.size, CODES.length);
});

test('humanizeProofImageError names the host for image codes', () => {
  for (const code of ['image-blocked', 'image-missing', 'image-timeout']) {
    assert.match(humanizeProofImageError(new ProofImageError(code, 'cdn.example.com')), /cdn\.example\.com/);
    const bare = humanizeProofImageError(new ProofImageError(code));
    assert.match(bare, /^An image in this email/);
  }
  assert.equal(humanizeProofImageError(new ProofImageError('too-large', 'cdn.example.com')).includes('cdn.example.com'), false);
});

test('humanizeProofImageError maps DOMException names', () => {
  const names = ['NotAllowedError', 'SecurityError', 'NotSupportedError', 'DataError', 'AbortError'];
  const out = names.map(name => humanizeProofImageError({ name }));
  for (const m of out) assert.ok(m.length > 20);
  assert.equal(out[2], out[3]);
  assert.equal(out[2], humanizeProofImageError(new ProofImageError('unsupported')));
  assert.equal(new Set(out).size, 4);
  assert.match(out[0], /clipboard/);
});

test('humanizeProofImageError never echoes raw messages', () => {
  const SENT = 'RAW-SENTINEL CLOSE_BLOCK line 12';
  const inputs = [
    Object.assign(new ProofImageError('image-blocked', 'h.com'), { message: SENT }),
    Object.assign(new ProofImageError('nope'), { message: SENT }),
    { name: 'NotAllowedError', message: SENT },
    { name: 'SomethingElse', message: SENT },
    new Error(SENT),
    { message: SENT },
  ];
  for (const e of inputs) {
    const m = humanizeProofImageError(e);
    assert.equal(m.includes('RAW-SENTINEL'), false);
    assert.equal(/CLOSE_BLOCK|line 12/.test(m), false);
  }
});

test('humanizeProofImageError ignores a numeric legacy .code and falls back to generic', () => {
  const generic = humanizeProofImageError(null);
  assert.ok(generic.length > 20);
  assert.notEqual(humanizeProofImageError({ name: 'SecurityError', code: 18 }), generic);
  assert.equal(humanizeProofImageError({ name: 'SecurityError', code: 18 }), humanizeProofImageError({ name: 'SecurityError' }));
  assert.equal(humanizeProofImageError({ name: 'NotAllowedError', code: 0 }), humanizeProofImageError({ name: 'NotAllowedError' }));
  assert.equal(humanizeProofImageError({ name: 'Mystery', code: 18 }), generic);
  assert.equal(humanizeProofImageError('a string'), generic);
  assert.equal(humanizeProofImageError(undefined), generic);
  assert.equal(humanizeProofImageError(new ProofImageError('unknown-code')), generic);
  assert.equal(humanizeProofImageError({ name: 'ProofImageError', code: 'too-large' }), humanizeProofImageError(new ProofImageError('too-large')));
});
