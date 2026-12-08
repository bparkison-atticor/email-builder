// Classic Outlook (Word engine) ignores max-width and lets CSS `width:100%` override the width
// attribute, stretching fluid images to their whole cell. Fluid images must carry their px width in CSS.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { referralImage } from '../../js/compile.js';
import { buildLetterheadHeaderTable } from '../../js/layouts/letterhead.js';
import { buildReferralHeaderTable } from '../../js/layouts/referral.js';
import { templates } from '../../js/templates.js';

const BARE_FULL_WIDTH = /(^|[;"\s])width:100%/;

test('fluid referralImage sizes by CSS px width with max-width:100%', () => {
  const html = referralImage('https://example.com/a.png', 'Alt', 200, 71, true);
  const style = html.match(/style="([^"]*)"/)[1];
  assert.match(style, /(^|;)width:200px;/);
  assert.match(style, /max-width:100%;/);
  assert.doesNotMatch(style, BARE_FULL_WIDTH);
});

test('fluid referralImage keeps width and height attributes', () => {
  const html = referralImage('https://example.com/a.png', 'Alt', 200, 71, true);
  assert.match(html, / width="200" height="71" /);
});

test('non-fluid referralImage is unchanged', () => {
  const html = referralImage('https://example.com/a.png', 'Alt', 200, 71);
  assert.match(html, /style="display:block;width:200px;height:71px;border:0;"/);
});

const letterheads = Object.entries(templates).filter(([, t]) => t.letterhead && t.letterhead.colors);
const referrals = Object.entries(templates).filter(([, t]) => t.layout === 'referral');

test('there are header templates to check', () => {
  assert.ok(letterheads.length > 0);
  assert.ok(referrals.length > 0);
});

function assertNoFullWidthImgs(html, label) {
  const imgs = html.match(/<img\b[^>]*>/g) || [];
  for (const img of imgs) {
    const style = (img.match(/style="([^"]*)"/) || [, ''])[1];
    assert.doesNotMatch(style, BARE_FULL_WIDTH, `${label}: ${img}`);
  }
}

for (const [key, t] of letterheads) {
  test(`${key}: letterhead header images have no width:100%`, () => {
    assertNoFullWidthImgs(buildLetterheadHeaderTable(t), key);
  });
}
for (const [key, t] of referrals) {
  test(`${key}: referral header images have no width:100%`, () => {
    assertNoFullWidthImgs(buildReferralHeaderTable(t), key);
  });
}
