// Tests for the lrNationalAdvocatesReferral config against the pure parts of
// js/layouts/referral.js. buildReferralMjml needs a DOM (richTextToMjText), so the
// compiled-output checks live in the Ctrl+Shift+T harness.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { referralModuleAvailability, referralAssetUrls } from '../../js/layouts/referral.js';
import { templates } from '../../js/templates.js';

const tpl = templates.lrNationalAdvocatesReferral;

test('LR x National Advocates referral has steps but no callout', () => {
  assert.deepEqual(referralModuleAvailability(tpl.referral), { callout: false, steps: true });
  assert.equal(tpl.referral.defaults.steps.length, tpl.referral.stepIcons.length);
});

test('LR x National Advocates referral footer: partner line, no CaseType', () => {
  assert.match(tpl.disclosureHtml, /Our partner firm: National Advocates/);
  assert.doesNotMatch(tpl.disclosureHtml, /CaseType/);
});

test('LR x National Advocates referral: every image is hosted; step icons are ndcWkReferral\'s', () => {
  assert.equal(referralAssetUrls(tpl.referral).filter(u => u.startsWith('REPLACE_')).length, 0);
  assert.equal(tpl.referral.partnerLogoHeight, 15);
  assert.deepEqual(tpl.referral.stepIcons.map(i => i.url), templates.ndcWkReferral.referral.stepIcons.map(i => i.url));
});

test('referral entries carry no unsubscribe link', () => {
  const refs = Object.entries(templates).filter(([, t]) => t.layout === 'referral');
  assert.deepEqual(refs.map(([k]) => k).sort(), ['kpSweetJamesReferral', 'lrNationalAdvocatesReferral', 'ndcWkReferral']);
  for (const [k, t] of refs) {
    assert.ok(!('unsubscribeHtml' in t), k);
    assert.doesNotMatch(t.disclosureHtml, /unsubscribe/i, k);
  }
});

test('LR x National Advocates referral is named LR NA - ENG - Referral', () => {
  assert.equal(tpl.name, 'LR NA - ENG - Referral');
});
