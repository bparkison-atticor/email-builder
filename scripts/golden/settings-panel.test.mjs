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

// Minimal fake DOM for the panel lifecycle (the Ctrl+Shift+T harness covers real Edge).
function fakeDoc() {
  const doc = { activeElement: null };
  function el(tag) {
    const classes = new Set();
    const e = {
      tag, id: '', className: '', attrs: {}, children: [], _text: '', isConnected: true,
      classList: {
        add: c => classes.add(c), remove: c => classes.delete(c), contains: c => classes.has(c),
      },
      setAttribute(k, v) { this.attrs[k] = v; },
      appendChild(c) { this.children.push(c); return c; },
      append(...cs) { cs.forEach(c => this.children.push(c)); },
      focus() { doc.activeElement = this; },
      get textContent() { return this._text; },
      set textContent(v) { this._text = v; this.children = []; },
    };
    return e;
  }
  doc.createElement = el;
  return doc;
}

function makePanel() {
  const doc = fakeDoc();
  const overlay = doc.createElement('div');
  const body = doc.createElement('div');
  const closeButton = doc.createElement('button');
  const panel = createSettingsPanel({ overlay, body, closeButton, doc });
  return { doc, overlay, body, closeButton, panel };
}

test('panel with no sections shows the empty text and focuses close', () => {
  const { panel, body, overlay, closeButton, doc } = makePanel();
  panel.open();
  assert.ok(panel.isOpen());
  assert.ok(overlay.classList.contains('visible'));
  assert.equal(body.children.length, 1);
  assert.equal(body.children[0].textContent, SETTINGS_EMPTY_TEXT);
  assert.equal(doc.activeElement, closeButton);
});

test('panel renders sections in order and open(id) focuses that heading', () => {
  const { panel, body, doc } = makePanel();
  panel.registerSection({ id: 'one', title: 'One', render(c) { c.textContent = 'a'; } });
  panel.registerSection({ id: 'two', title: 'Two', render(c) { c.textContent = 'b'; } });
  assert.deepEqual(panel.sectionIds(), ['one', 'two']);
  panel.open('two');
  assert.deepEqual(body.children.map(s => s.id), ['settingsSection-one', 'settingsSection-two']);
  assert.equal(body.children[1].children[0].textContent, 'Two');
  assert.equal(body.children[1].children[1].textContent, 'b');
  assert.equal(doc.activeElement, body.children[1].children[0]);
});

test('a throwing section is replaced by a message and later sections still render', () => {
  const { panel, body } = makePanel();
  const warn = console.warn;
  console.warn = () => {};
  try {
    panel.registerSection({ id: 'bad', title: 'Bad', render() { throw new Error('boom'); } });
    panel.registerSection({ id: 'good', title: 'Good', render(c) { c.textContent = 'fine'; } });
    panel.open();
  } finally { console.warn = warn; }
  const badText = body.children[0].children[1].textContent;
  assert.ok(badText.length > 0);
  assert.ok(!badText.includes('boom'));
  assert.equal(body.children[1].children[1].textContent, 'fine');
});

test('close hides, clears the body and restores focus to the opener', () => {
  const { panel, body, doc, overlay } = makePanel();
  const opener = doc.createElement('a');
  opener.focus();
  panel.open();
  panel.open(); // reopening while visible must not overwrite the return target
  panel.close();
  assert.ok(!panel.isOpen());
  assert.ok(!overlay.classList.contains('visible'));
  assert.equal(body.children.length, 0);
  assert.equal(doc.activeElement, opener);
});
