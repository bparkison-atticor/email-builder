// Tests for js/testdata.js. The ASTs in inputs/testdata-asts.json were captured
// from Handlebars 4.7.8 Handlebars.parse() (loc removed); see the file's
// "captured" note. The harness re-runs the same source/expected pairs against
// the live library.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  collectTemplateDataPaths, scanTemplateDataPaths, isValidTestDataKey, getTestDataPath,
  setTestDataPath, removeTestDataPath, listTestDataLeafKeys, otherSavedKeys, withUnsetPaths, pruneUnsetLeaves,
} from '../../js/testdata.js';

const { cases } = JSON.parse(readFileSync(new URL('./inputs/testdata-asts.json', import.meta.url), 'utf8'));
const sample = () => ({ Client: { FirstName: 'James' }, Case: 'x', Items: [{ name: 'a' }], N: 5 });

for (const c of cases) {
  test('collectTemplateDataPaths: ' + c.name, () => {
    assert.deepEqual(collectTemplateDataPaths(c.ast), c.expected);
  });
  test('scanTemplateDataPaths ok: ' + c.name, () => {
    assert.deepEqual(scanTemplateDataPaths(c.source, () => c.ast), { ok: true, paths: c.expected });
  });
}

test('scanTemplateDataPaths returns ok:false for a throwing parse', () => {
  assert.deepEqual(scanTemplateDataPaths('x', () => { throw new Error('boom'); }), { ok: false, message: 'boom' });
});

test('collectTemplateDataPaths ignores null/undefined/unknown nodes', () => {
  assert.deepEqual(collectTemplateDataPaths(null), []);
  assert.deepEqual(collectTemplateDataPaths(undefined), []);
  assert.deepEqual(collectTemplateDataPaths({ type: 'Nope' }), []);
});

test('isValidTestDataKey', () => {
  assert.equal(isValidTestDataKey('a.b'), true);
  for (const k of ['', 'a..b', ' a', 'a ', '__proto__.x', 'a.constructor', 'prototype', 5, null]) {
    assert.equal(isValidTestDataKey(k), false, String(k));
  }
});

test('getTestDataPath statuses', () => {
  const d = sample();
  assert.deepEqual(getTestDataPath(d, 'Client.FirstName'), { status: 'value', value: 'James' });
  assert.deepEqual(getTestDataPath(d, 'Client.Phone'), { status: 'missing' });
  assert.deepEqual(getTestDataPath(d, 'Items'), { status: 'object' });
  assert.deepEqual(getTestDataPath(d, 'Case.CaseType'), { status: 'conflict', at: 'Case' });
  assert.deepEqual(getTestDataPath(d, 'Items.0.name'), { status: 'value', value: 'a' });
  assert.equal(getTestDataPath(d, 'Items.foo').status, 'conflict');
  assert.deepEqual(getTestDataPath(d, 'N'), { status: 'value', value: '5' });
  assert.equal(getTestDataPath(d, 'Client.toString').status, 'missing');
  assert.equal(getTestDataPath(d, 'a..b').status, 'missing');
  assert.equal(getTestDataPath({ A: null }, 'A').status, 'missing');
});

test('setTestDataPath', () => {
  const d = sample();
  const before = JSON.parse(JSON.stringify(d));
  const r = setTestDataPath(d, 'Request.UniqueUrl', 'u');
  assert.equal(r.ok, true);
  assert.equal(r.data.Request.UniqueUrl, 'u');
  assert.deepEqual(d, before);
  assert.equal(setTestDataPath(d, 'N2', 42).data.N2, '42');
  assert.deepEqual(setTestDataPath(d, 'Case.CaseType', 'y'), { ok: false, reason: 'conflict' });
  assert.deepEqual(setTestDataPath(d, 'Items', 'y'), { ok: false, reason: 'object' });
  assert.equal(setTestDataPath(d, 'Items.foo', 'y').reason, 'conflict');
  for (const k of ['', 'a..b', ' a', '__proto__.x', 'a.constructor']) {
    assert.deepEqual(setTestDataPath(d, k, 'v'), { ok: false, reason: 'invalid-key' }, k);
  }
  setTestDataPath(d, '__proto__.polluted', 'v');
  assert.equal(({}).polluted, undefined);
  assert.equal(setTestDataPath({ A: null }, 'A.b', 'v').data.A.b, 'v');
});

test('removeTestDataPath', () => {
  const d = sample();
  const r = removeTestDataPath(d, 'Client.FirstName');
  assert.equal('Client' in r, false);
  assert.deepEqual(d, sample());
  assert.deepEqual(removeTestDataPath({ C: { a: '1', b: '2' } }, 'C.a'), { C: { b: '2' } });
  assert.deepEqual(removeTestDataPath(d, 'Nope.x'), d);
  assert.deepEqual(removeTestDataPath(d, '__proto__.x'), d);
  assert.deepEqual(removeTestDataPath({ L: ['a'] }, 'L.0'), { L: ['a'] });
  assert.deepEqual(removeTestDataPath({ A: { B: { c: '1' } }, K: '1' }, 'A.B.c'), { K: '1' });
assert.deepEqual(removeTestDataPath({ Items: [{ name: 'a' }] }, 'Items.0.name'), { Items: [{}] });
  assert.deepEqual(removeTestDataPath({ A: [{ B: { c: '1' } }] }, 'A.0.B.c'), { A: [{}] });
});

test('listTestDataLeafKeys', () => {
  assert.deepEqual(
    listTestDataLeafKeys({ A: { b: '1', c: { d: '2' } }, L: [1], N: null, E: {}, S: 's' }),
    ['A.b', 'A.c.d', 'L', 'N', 'E', 'S']);
});

test('otherSavedKeys', () => {
  const d = { Client: { FirstName: 'J' }, Items: [1], Matter: { Note: 'n' }, Extra: { Deep: 'x' }, Other: '1' };
  assert.deepEqual(otherSavedKeys(d, ['Client.FirstName', 'Items.0.name', 'Matter']), ['Extra.Deep', 'Other']);
  assert.deepEqual(otherSavedKeys({ A: { b: '1' } }, ['A']), []);
  assert.deepEqual(otherSavedKeys({ A: { b: '1' } }, ['A.b.c']), []);
});

test('setTestDataPath overwrites a null intermediate and does not mutate a frozen input', () => {
  assert.deepEqual(setTestDataPath({ A: { B: null } }, 'A.B.c', 'v').data, { A: { B: { c: 'v' } } });
  const frozen = Object.freeze({ A: Object.freeze({ b: '1' }) });
  const r = setTestDataPath(frozen, 'A.c', '2');
  assert.deepEqual(r, { ok: true, data: { A: { b: '1', c: '2' } } });
  assert.deepEqual(frozen, { A: { b: '1' } });
});

test('removeTestDataPath keeps a parent that still has a sibling key', () => {
  assert.deepEqual(removeTestDataPath({ A: { B: { c: '1' }, s: '2' } }, 'A.B.c'), { A: { s: '2' } });
});

test('removeTestDataPath prunes empty objects but stops at an array boundary', () => {
  assert.deepEqual(removeTestDataPath({ A: [{ B: { C: { d: '1' } } }], K: '1' }, 'A.0.B.C.d'), { A: [{}], K: '1' });
});

test('listTestDataLeafKeys treats nested arrays as leaves and non-objects as empty', () => {
  assert.deepEqual(listTestDataLeafKeys({ A: [[1], [2]], B: { C: [{ d: 1 }] } }), ['A', 'B.C']);
  assert.deepEqual(listTestDataLeafKeys(null), []);
  assert.deepEqual(listTestDataLeafKeys([1]), []);
});

test('otherSavedKeys matches on whole segments, not string prefixes', () => {
  assert.deepEqual(otherSavedKeys({ AB: '1', A: { c: '2' } }, ['A']), ['AB']);
  assert.deepEqual(otherSavedKeys({ AB: '1' }, undefined), ['AB']);
});

test('withUnsetPaths sets unset scanned paths to null and leaves everything else alone', () => {
  const data = { Client: { FirstName: 'J' }, Case: 'x', Items: [{ name: 'a' }], Nul: null };
  const out = withUnsetPaths(data, ['Client.FirstName', 'Client.Phone', 'Request.UniqueUrl', 'Case.CaseType', 'Items', 'Items.foo', 'Nul', 'bad..key', '__proto__.x']);
  assert.deepEqual(out, {
    Client: { FirstName: 'J', Phone: null }, Case: 'x', Items: [{ name: 'a' }], Nul: null, Request: { UniqueUrl: null },
  });
  assert.deepEqual(data, { Client: { FirstName: 'J' }, Case: 'x', Items: [{ name: 'a' }], Nul: null });
  assert.equal(({}).x, undefined);
  assert.deepEqual(withUnsetPaths({ A: null }, ['A.b']), { A: { b: null } });
  assert.deepEqual(withUnsetPaths({}, undefined), {});
  assert.deepEqual(withUnsetPaths('x', ['a']), 'x');
});

test('pruneUnsetLeaves drops null leaves outside keepPaths, prunes empty parents, never touches arrays', () => {
  const data = { Zz: { Keep: 'k', Stale: null }, Old: null, Hold: null, Arr: [null, { x: null }], Deep: { A: { b: null } } };
  const out = pruneUnsetLeaves(data, ['Hold']);
  assert.deepEqual(out, { Zz: { Keep: 'k' }, Hold: null, Arr: [null, { x: null }] });
  assert.deepEqual(data, { Zz: { Keep: 'k', Stale: null }, Old: null, Hold: null, Arr: [null, { x: null }], Deep: { A: { b: null } } });
  assert.deepEqual(pruneUnsetLeaves({ A: null }, undefined), {});
  assert.deepEqual(pruneUnsetLeaves(null, []), {});
});

test('pruneUnsetLeaves then withUnsetPaths yields saved values plus the current fields', () => {
  const saved = { Zz: { Keep: 'k', Stale: null }, Old: null };
  const paths = ['Zz.Keep', 'Zz.Unset', 'New.Field'];
  assert.deepEqual(withUnsetPaths(pruneUnsetLeaves(saved, paths), paths), { Zz: { Keep: 'k', Unset: null }, New: { Field: null } });
});
