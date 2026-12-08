import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNewsletterDraft, humanizeDraftError } from '../../js/layouts/newsletter.js';

const draft = blocks => JSON.stringify({ version: 1, templateKey: 'lernerRoweNewsletter', blocks });

test('parseNewsletterDraft rejects a non-object block with a label-less block-props-invalid', () => {
  const r = parseNewsletterDraft(draft(['x']));
  assert.equal(r.ok, false);
  assert.equal(r.code, 'block-props-invalid');
  assert.deepEqual(r.detail, { index: 0, key: '', label: '' });
});

test('parseNewsletterDraft reports a missing block type with an empty type, not "undefined"', () => {
  const r = parseNewsletterDraft(draft([{ props: {} }]));
  assert.equal(r.code, 'block-type-unknown');
  assert.equal(r.detail.type, '');
  assert.match(humanizeDraftError(r.code, r.detail), /section 1 has no section type/);
});

test('parseNewsletterDraft carries the field label for a bad select value', () => {
  const r = parseNewsletterDraft(draft([{ type: 'article', props: { layout: 'bogus' } }]));
  assert.equal(r.code, 'block-props-invalid');
  assert.equal(r.detail.key, 'layout');
  assert.equal(r.detail.label, 'Layout');
  assert.match(humanizeDraftError(r.code, r.detail), /the Layout field in section 1 is damaged/);
});

test('parseNewsletterDraft carries the field label for a non-string prop', () => {
  const r = parseNewsletterDraft(draft([{ type: 'article', props: { imageAlt: 5 } }]));
  assert.equal(r.code, 'block-props-invalid');
  assert.equal(r.detail.key, 'imageAlt');
  assert.equal(typeof r.detail.label, 'string');
});

test('humanizeDraftError names the damaged setting by friendly label and never leaks the raw key', () => {
  const msg = humanizeDraftError('field-invalid', { field: 'spanishUrl' });
  assert.match(msg, /\(Ver en Español link\) is damaged/);
  assert.doesNotMatch(msg, /spanishUrl/);
  assert.doesNotMatch(humanizeDraftError('field-invalid', { field: 'zzz' }), /zzz|\(\)/);
});

test('humanizeDraftError messages are action-oriented and free of compiler tokens', () => {
  for (const [c, d] of [['blocks-invalid'], ['block-type-unknown', { index: 1, type: 'foo' }], ['block-props-invalid', { index: 2 }], ['field-invalid', { field: 'preheader' }]]) {
    const m = humanizeDraftError(c, d);
    assert.match(m, /^Newsletter draft: /);
    assert.match(m, /nothing was loaded/);
    assert.match(m, /(Re-save|Update|pick a different file)/);
  }
  assert.match(humanizeDraftError('block-type-unknown', { index: 1, type: 'foo' }), /section 2 is a "foo" section/);
  assert.match(humanizeDraftError('block-props-invalid', { index: 2 }), /section 3 is damaged/);
});
