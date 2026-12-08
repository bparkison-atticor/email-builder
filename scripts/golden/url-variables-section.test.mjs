import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  URL_VARIABLES_SECTION_ID, renderUrlVariablesSection, importUrlVariablesText, exportUrlVariablesText
} from '../../js/url-variables-section.js';
import {
  URL_VARIABLE_DEFAULTS, URL_VARIABLE_FILE_MAX_BYTES, createUrlVariableStore, upsertEntry, parseLibraryFile,
  serializeLibraryFile, emptyOverrides
} from '../../js/url-variables.js';

const D = URL_VARIABLE_DEFAULTS;

function makeStore(initial = null, writeOk = true) {
  let stored = initial;
  const writes = [];
  const store = createUrlVariableStore({
    read: () => stored,
    write: (k, v) => { writes.push(v); if (writeOk) stored = v; return writeOk; }
  });
  return { store, writes };
}
const fakeConfirm = (answer) => {
  const calls = [];
  const fn = (m) => { calls.push(m); return answer; };
  fn.calls = calls;
  return fn;
};
const fileText = (entries) => serializeLibraryFile(entries);

test('exports the section id and functions', () => {
  assert.equal(URL_VARIABLES_SECTION_ID, 'urlVariables');
  for (const f of [renderUrlVariablesSection, importUrlVariablesText, exportUrlVariablesText]) assert.equal(typeof f, 'function');
});

test('export: dated name and text that parses back to the entries', () => {
  const { store } = makeStore();
  store.set(upsertEntry(store.overrides(), D, { name: 'customLink', label: 'Custom link', brands: ['KP'] }));
  const out = exportUrlVariablesText(store, new Date(2026, 10, 5));
  assert.equal(out.name, 'url-variables-2026-11-05.json');
  assert.match(exportUrlVariablesText(store).name, /^url-variables-\d{4}-\d{2}-\d{2}\.json$/);
  const r = parseLibraryFile(out.text);
  assert.equal(r.ok, true);
  assert.deepEqual(r.entries, store.entries().map(({ name, label, brands }) => ({ name, label, brands })));
});

test('import: no local overrides applies without confirm', () => {
  const { store } = makeStore();
  const confirm = fakeConfirm(true);
  const text = fileText([{ name: 'eligibilityLink', label: 'Eligibility link', brands: [] }, { name: 'a', label: 'A', brands: ['LR'] }]);
  const r = importUrlVariablesText(store, text, { confirm });
  assert.equal(r.ok, true);
  assert.equal(r.message, 'Imported 2 variables.');
  assert.equal(confirm.calls.length, 0);
  assert.deepEqual(store.entries().map(e => e.name).sort(), ['a', 'eligibilityLink']);
});

test('import: local overrides prompt once; cancel leaves store unchanged; accept replaces', () => {
  const { store } = makeStore();
  store.set(upsertEntry(store.overrides(), D, { name: 'mine', label: 'Mine', brands: [] }));
  const before = JSON.stringify(store.overrides());
  const text = fileText([{ name: 'eligibilityLink', label: 'Eligibility link', brands: [] }, { name: 'a', label: 'A', brands: [] }]);

  const no = fakeConfirm(false);
  const r1 = importUrlVariablesText(store, text, { confirm: no });
  assert.deepEqual(r1, { ok: false, cancelled: true, message: '' });
  assert.equal(no.calls.length, 1);
  assert.match(no.calls[0], /^Replace your URL variables with the 2 in this file\?/);
  assert.equal(JSON.stringify(store.overrides()), before);

  const yes = fakeConfirm(true);
  const r2 = importUrlVariablesText(store, text, { confirm: yes });
  assert.equal(r2.ok, true);
  assert.equal(yes.calls.length, 1);
  assert.deepEqual(store.entries().map(e => e.name).sort(), ['a', 'eligibilityLink']);
});

test('import: hidden shipped entries count as local changes', () => {
  const { store } = makeStore();
  store.set({ version: 1, entries: [], hidden: ['eligibilityLink'] });
  const confirm = fakeConfirm(false);
  const r = importUrlVariablesText(store, fileText([]), { confirm });
  assert.equal(r.cancelled, true);
  assert.equal(confirm.calls.length, 1);
});

test('import: invalid file is explained and leaves the store unchanged', () => {
  const { store, writes } = makeStore();
  for (const text of ['not json', '{"format":"other","version":1,"entries":[]}', '{"format":"emailBuilder.urlVariables","version":1,"entries":[{"name":"www.example.com"}]}']) {
    const r = importUrlVariablesText(store, text, { confirm: fakeConfirm(true) });
    assert.equal(r.ok, false);
    assert.ok(r.message.startsWith('URL variables file: '), r.message);
  }
  assert.equal(writes.length, 0);
  assert.deepEqual(store.overrides(), emptyOverrides());
});

test('import: oversized text returns the too-large sentence', () => {
  const { store, writes } = makeStore();
  const r = importUrlVariablesText(store, ' '.repeat(URL_VARIABLE_FILE_MAX_BYTES + 1), { confirm: fakeConfirm(true) });
  assert.equal(r.ok, false);
  assert.equal(r.message, 'URL variables file: the file is larger than 256 KB. Choose a file saved with Export.');
  assert.equal(writes.length, 0);
});

test('import: blocked storage still applies in memory and says so', () => {
  const { store } = makeStore(null, false);
  const r = importUrlVariablesText(store, fileText([{ name: 'a', label: 'A', brands: [] }]), { confirm: fakeConfirm(true) });
  assert.equal(r.ok, true);
  assert.match(r.message, /not saving settings/);
  assert.ok(store.entries().some(e => e.name === 'a'));
});
