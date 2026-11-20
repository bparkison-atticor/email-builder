import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createModuleToggle } from '../../js/helpers.js';
import {
  URL_VARIABLE_DEFAULTS, URL_VARIABLE_STORAGE_KEY, URL_VARIABLE_FILE_MAX_BYTES,
  emptyOverrides, parseOverrides, serializeOverrides, mergeLibrary, filterLibraryForBrand,
  validateVariableName, upsertEntry, removeEntry, overridesFromList,
  serializeLibraryFile, parseLibraryFile, humanizeLibraryFileError, createUrlVariableStore
} from '../../js/url-variables.js';

const D = URL_VARIABLE_DEFAULTS;

test('shipped library is exactly one untagged eligibilityLink, frozen', () => {
  assert.deepEqual(D, [{ name: 'eligibilityLink', label: 'Eligibility link', brands: [] }]);
  assert.ok(Object.isFrozen(D));
  assert.ok(Object.isFrozen(D[0]));
  assert.ok(Object.isFrozen(D[0].brands));
  assert.equal(URL_VARIABLE_FILE_MAX_BYTES, 262144);
});

test('storage key reuses the module namespace and createModuleToggle refuses it', () => {
  assert.equal(URL_VARIABLE_STORAGE_KEY, 'emailBuilder.module.urlVariableLibrary');
  assert.throws(() => createModuleToggle('urlVariableLibrary', 'x', true, () => {}), /reserved/);
});

test('missing, corrupt and newer stored values fall back to the shipped list', () => {
  assert.equal(parseOverrides(null).status, 'absent');
  for (const raw of ['{oops', 'true', 'false', '[]', '{"version":2,"entries":[],"hidden":[]}']) {
    const p = parseOverrides(raw);
    assert.equal(p.status, 'corrupt', raw);
    assert.deepEqual(p.overrides, emptyOverrides());
    const merged = mergeLibrary(D, p.overrides);
    assert.deepEqual(merged, [{ name: 'eligibilityLink', label: 'Eligibility link', brands: [], origin: 'shipped' }]);
  }
});

test('sanitising drops bad names, dedupes, caps labels and cleans brands', () => {
  const raw = JSON.stringify({ version: 1, hidden: ['a', 'a', 5], entries: [
    { name: 'x', label: '  ', brands: ['LR', 'KP', 'LR', 'bad id', 7] },
    { name: 'x', label: 'dup' },
    { name: 'https://a.com', label: 'no' },
    { name: 'y', label: 'L'.repeat(200) }
  ] });
  const p = parseOverrides(raw);
  assert.equal(p.status, 'ok');
  assert.deepEqual(p.overrides.hidden, ['a']);
  assert.deepEqual(p.overrides.entries.map(e => e.name), ['x', 'y']);
  assert.deepEqual(p.overrides.entries[0], { name: 'x', label: 'x', brands: ['KP', 'LR'] });
  assert.equal(p.overrides.entries[1].label.length, 80);
});

test('upsert, remove and reset behave per the override model', () => {
  let o = upsertEntry(emptyOverrides(), D, { name: 'promoLink', label: 'Promo', brands: ['KP'] });
  let m = mergeLibrary(D, o);
  assert.equal(m.find(e => e.name === 'promoLink').origin, 'custom');

  o = upsertEntry(o, D, { name: 'eligibilityLink', label: 'Check eligibility', brands: [] });
  m = mergeLibrary(D, o);
  const edited = m.find(e => e.name === 'eligibilityLink');
  assert.equal(edited.origin, 'edited');
  assert.equal(edited.label, 'Check eligibility');

  const same = upsertEntry(emptyOverrides(), D, { name: 'eligibilityLink', label: 'Eligibility link', brands: [] });
  assert.deepEqual(same.entries, []);
  const reverted = upsertEntry(o, D, { name: 'eligibilityLink', label: 'Eligibility link', brands: [] });
  assert.deepEqual(reverted.entries.map(e => e.name), ['promoLink']);

  const hid = removeEntry(o, D, 'eligibilityLink');
  assert.deepEqual(hid.hidden, ['eligibilityLink']);
  assert.ok(!hid.entries.some(e => e.name === 'eligibilityLink'));
  assert.ok(!mergeLibrary(D, hid).some(e => e.name === 'eligibilityLink'));

  const del = removeEntry(o, D, 'promoLink');
  assert.ok(!del.entries.some(e => e.name === 'promoLink'));
  assert.deepEqual(del.hidden, []);

  assert.ok(mergeLibrary(D, emptyOverrides()).some(e => e.name === 'eligibilityLink'));

  const unhidden = upsertEntry(hid, D, { name: 'eligibilityLink', label: 'Eligibility link', brands: [] });
  assert.deepEqual(unhidden.hidden, []);
});

test('merge sorts by label then name', () => {
  const o = { version: 1, hidden: [], entries: [
    { name: 'b', label: 'zeta', brands: [] }, { name: 'a', label: 'Zeta', brands: [] }, { name: 'c', label: 'alpha', brands: [] }
  ] };
  assert.deepEqual(mergeLibrary(D, o).map(e => e.name), ['c', 'eligibilityLink', 'a', 'b']);
});

test('brand filter keeps untagged plus active-brand entries in input order', () => {
  const entries = [
    { name: 'A', label: 'A', brands: [] },
    { name: 'B', label: 'B', brands: ['KP'] },
    { name: 'C', label: 'C', brands: ['LR'] }
  ];
  const names = r => r.map(e => e.name);
  assert.deepEqual(names(filterLibraryForBrand(entries, 'KP')), ['A', 'B']);
  assert.deepEqual(names(filterLibraryForBrand(entries, 'LR')), ['A', 'C']);
  assert.deepEqual(names(filterLibraryForBrand(entries, null)), ['A']);
});

test('validateVariableName table', () => {
  for (const v of ['eligibilityLink', 'Client.Link', '{{eligibilityLink}}', ' {{ Client.Link }} ']) {
    const r = validateVariableName(v);
    assert.equal(r.ok, true, v);
    assert.ok(!/[{}\s]/.test(r.name));
  }
  assert.equal(validateVariableName(' {{ Client.Link }} ').name, 'Client.Link');
  const codes = [
    ['', 'empty'], ['{{{unsubscribe}}}', 'triple-braces'],
    ['https://x.com', 'not-variable'], ['mailto:a@b.com', 'not-variable'],
    ['www.example.com', 'invalid'], ['example.com', 'invalid'], ['a b', 'invalid'], ['{{x', 'invalid']
  ];
  for (const [v, code] of codes) {
    const r = validateVariableName(v);
    assert.equal(r.ok, false, v);
    assert.equal(r.code, code, v);
    assert.doesNotMatch(r.message, /normalizeLinkTarget|undefined|\[object/);
  }
  const dup = validateVariableName('eligibilityLink', ['eligibilityLink']);
  assert.equal(dup.code, 'duplicate');
  assert.doesNotMatch(dup.message, /normalizeLinkTarget|undefined|\[object/);
  assert.equal(validateVariableName('EligibilityLink', ['eligibilityLink']).ok, true);
});

test('library file round-trips', () => {
  const list = [
    { name: 'a', label: 'Alpha', brands: ['KP', 'LR'] },
    { name: 'eligibilityLink', label: 'Eligibility link', brands: [] }
  ];
  const r = parseLibraryFile(serializeLibraryFile(list));
  assert.deepEqual(r, { ok: true, entries: list });
  assert.deepEqual(mergeLibrary(D, overridesFromList(list, D)).map(({ name, label, brands }) => ({ name, label, brands })), list);
  const hiddenCase = overridesFromList([{ name: 'z', label: 'Z', brands: [] }], D);
  assert.deepEqual(hiddenCase.hidden, ['eligibilityLink']);
  assert.deepEqual(mergeLibrary(D, hiddenCase).map(e => e.name), ['z']);
});

test('every import error code is produced and humanized', () => {
  const f = o => JSON.stringify({ format: 'emailBuilder.urlVariables', version: 1, entries: [], ...o });
  const cases = {
    'not-json': ['{oops', {}],
    'not-object': ['[]', {}],
    'format-wrong': [JSON.stringify({ format: 'x', version: 1, entries: [] }), {}],
    'version-missing': [f({ version: 'one' }), {}],
    'version-newer': [f({ version: 2 }), {}],
    'entries-invalid': [f({ entries: 'no' }), {}],
    'entry-invalid': [f({ entries: [{ name: 'a' }, 5] }), { index: 2 }],
    'name-invalid': [f({ entries: [{ name: 'https://x.com' }] }), { index: 1 }],
    'name-duplicate': [f({ entries: [{ name: 'a' }, { name: 'a' }] }), { name: 'a' }]
  };
  for (const [code, [text, detail]] of Object.entries(cases)) {
    const r = parseLibraryFile(text);
    assert.equal(r.ok, false, code);
    assert.equal(r.code, code);
    for (const [k, v] of Object.entries(detail)) assert.equal(r.detail[k], v, code + '.' + k);
  }
  for (const code of [...Object.keys(cases), 'too-large', 'file-read-failed', 'mystery']) {
    const msg = humanizeLibraryFileError(code, { index: 2, name: 'n'.repeat(100) });
    assert.ok(msg.startsWith('URL variables file: '), code);
    assert.doesNotMatch(msg, /JSON|Unexpected|token|undefined/);
  }
  assert.equal(humanizeLibraryFileError('entry-invalid', { index: 3 }),
    'URL variables file: entry 3 is damaged. Fix or remove it, then import again.');
  assert.ok(!humanizeLibraryFileError('name-invalid', { name: 'n'.repeat(100) }).includes('n'.repeat(61)));
});

test('store reads once, writes through, degrades to memory, notifies', () => {
  const reads = [];
  const writes = [];
  let stored = null;
  let writeOk = true;
  const store = createUrlVariableStore({
    read: k => { reads.push(k); return stored; },
    write: (k, v) => { writes.push([k, v]); if (writeOk) stored = v; return writeOk; }
  });
  assert.equal(reads.length, 1);
  assert.equal(store.status(), 'absent');
  assert.deepEqual(store.entries().map(e => e.name), ['eligibilityLink']);

  let calls = 0;
  const off = store.subscribe(() => { calls++; });
  const next = upsertEntry(store.overrides(), D, { name: 'x', label: 'X', brands: [] });
  assert.equal(store.set(next), true);
  assert.equal(writes.length, 1);
  assert.equal(writes[0][0], 'emailBuilder.module.urlVariableLibrary');
  assert.equal(writes[0][1], serializeOverrides(next));
  assert.equal(store.status(), 'ok');
  assert.equal(calls, 1);

  writeOk = false;
  const next2 = upsertEntry(store.overrides(), D, { name: 'y', label: 'Y', brands: [] });
  assert.equal(store.set(next2), false);
  assert.equal(store.status(), 'unsaved');
  assert.ok(store.entries().some(e => e.name === 'y'));
  assert.equal(calls, 2);

  writeOk = true;
  store.reset();
  assert.deepEqual(store.entries().map(e => e.name), ['eligibilityLink']);
  assert.equal(calls, 3);

  stored = serializeOverrides(next);
  store.reload();
  assert.equal(reads.length, 2);
  assert.ok(store.entries().some(e => e.name === 'x'));
  assert.equal(calls, 4);

  off();
  store.reset();
  assert.equal(calls, 4);

  const copy = store.entries();
  copy.length = 0;
  assert.ok(store.entries().length > 0);
});

test('a throwing subscriber does not stop others or escape set()', () => {
  let stored = null;
  const writes = [];
  const store = createUrlVariableStore({
    read: () => stored,
    write: (k, v) => { writes.push(v); stored = v; return true; }
  });
  const warn = console.warn;
  const warned = [];
  console.warn = (...a) => { warned.push(a); };
  let second = 0;
  try {
    store.subscribe(() => { throw new Error('boom'); });
    store.subscribe(() => { second++; });
    const next = upsertEntry(store.overrides(), D, { name: 'x', label: 'X', brands: [] });
    assert.equal(store.set(next), true);
    store.reload();
  } finally {
    console.warn = warn;
  }
  assert.equal(writes.length, 1);
  assert.equal(second, 2);
  assert.equal(warned.length, 2);
  assert.ok(store.entries().some(e => e.name === 'x'));
});

test('set() with malformed input returns false and changes nothing', () => {
  let stored = null;
  const writes = [];
  const store = createUrlVariableStore({
    read: () => stored,
    write: (k, v) => { writes.push(v); stored = v; return true; }
  });
  store.set(upsertEntry(store.overrides(), D, { name: 'x', label: 'X', brands: [] }));
  const before = stored;
  let calls = 0;
  store.subscribe(() => { calls++; });
  for (const bad of [null, undefined, 5, 'x', {}, { version: 2, entries: [], hidden: [] }, { version: 1 }]) {
    assert.equal(store.set(bad), false);
  }
  assert.equal(writes.length, 1);
  assert.equal(stored, before);
  assert.equal(calls, 0);
  assert.ok(store.entries().some(e => e.name === 'x'));
});
