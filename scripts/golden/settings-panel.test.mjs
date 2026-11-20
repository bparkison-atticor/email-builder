// Tests for js/settings-panel.js. Importing the module under Node with no DOM is
// itself the evaluation-safety check.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSectionRegistry, createSettingsPanel, SETTINGS_EMPTY_TEXT } from '../../js/settings-panel.js';

const ok = { title: 'T', render() {} };

test('module exports', () => {
  assert.equal(typeof createSectionRegistry, 'function');
  assert.equal(typeof createSettingsPanel, 'function');
  assert.equal(SETTINGS_EMPTY_TEXT, 'No settings yet.');
});

test('registry keeps registration order and returns copies', () => {
  const r = createSectionRegistry();
  r.register({ id: 'b', ...ok });
  r.register({ id: 'a', ...ok });
  assert.deepEqual(r.list().map(s => s.id), ['b', 'a']);
  assert.equal(r.size(), 2);
  const l = r.list();
  l.pop();
  l.push({ id: 'zzz' });
  assert.deepEqual(r.list().map(s => s.id), ['b', 'a']);
  assert.equal(r.get('a').id, 'a');
  assert.equal(r.get('nope'), undefined);
  assert.ok(Object.isFrozen(r.get('a')));
});

test('registry refuses bad definitions', () => {
  const r = createSectionRegistry();
  r.register({ id: 'a', ...ok });
  assert.throws(() => r.register({ id: 'a', ...ok }));
  assert.throws(() => r.register({ id: '1bad', ...ok }));
  assert.throws(() => r.register({ id: 'has space', ...ok }));
  assert.throws(() => r.register({ id: 'c', title: '', render() {} }));
  assert.throws(() => r.register({ id: 'c', title: 'T', render: 'x' }));
  assert.throws(() => r.register());
  assert.equal(r.size(), 1);
});
