// Tests for the pure helpers in js/listbox-picker.js. Importing the module under
// Node with no DOM is itself the evaluation-safety check.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextActiveIndex, flattenOptions, initialActiveIndex, createListboxPicker } from '../../js/listbox-picker.js';

test('module exports the factory', () => {
  assert.equal(typeof createListboxPicker, 'function');
});

test('nextActiveIndex clamps at both ends', () => {
  assert.equal(nextActiveIndex(-1, 'ArrowDown', 5), 0);
  assert.equal(nextActiveIndex(2, 'ArrowDown', 5), 3);
  assert.equal(nextActiveIndex(4, 'ArrowDown', 5), 4);
  assert.equal(nextActiveIndex(-1, 'ArrowUp', 5), 4);
  assert.equal(nextActiveIndex(0, 'ArrowUp', 5), 0);
  assert.equal(nextActiveIndex(3, 'ArrowUp', 0), -1);
  assert.equal(nextActiveIndex(0, 'ArrowDown', 0), -1);
  assert.equal(nextActiveIndex(7, 'a', 5), 4);
  assert.equal(nextActiveIndex(2, 'a', 5), 2);
});

test('flattenOptions keeps display order across headed and unheaded sections', () => {
  const sections = [
    { heading: 'A', options: [{ value: 'a1' }, { value: 'a2' }] },
    { heading: null, options: [{ value: 'b1' }] },
  ];
  assert.deepEqual(flattenOptions(sections).map(o => o.value), ['a1', 'a2', 'b1']);
  assert.deepEqual(flattenOptions([]), []);
});

test('initialActiveIndex prefers the selected option, else 0, else -1', () => {
  assert.equal(initialActiveIndex([{}, {}, { selected: true }, { selected: true }]), 2);
  assert.equal(initialActiveIndex([{}, {}]), 0);
  assert.equal(initialActiveIndex([]), -1);
});

// --- createListboxPicker lifecycle, against a minimal fake DOM ---
function makeFakeDom() {
  const state = { active: null, pd: [], blur: [] };
  class El {
    constructor(tag) {
      this.tagName = tag.toUpperCase(); this.children = []; this.parent = null;
      this.attrs = {}; this.listeners = {}; this.hidden = false; this.disabled = false;
      this.className = ''; this._text = '';
      const self = this;
      this.classList = { toggle(c, on) {
        const s = new Set(self.className.split(' ').filter(Boolean));
        if (on) s.add(c); else s.delete(c);
        self.className = [...s].join(' ');
      } };
    }
    setAttribute(k, v) { this.attrs[k] = String(v); }
    getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
    removeAttribute(k) { delete this.attrs[k]; }
    appendChild(c) { c.parent = this; this.children.push(c); return c; }
    set textContent(v) { this.children = []; this._text = v; }
    get textContent() { return this._text; }
    contains(n) { for (let x = n; x; x = x.parent) if (x === this) return true; return false; }
    addEventListener(t, f) { (this.listeners[t] ||= []).push(f); }
    dispatch(t, extra = {}) {
      const e = { type: t, target: this, preventDefault() {}, stopPropagation() {}, ...extra };
      for (const f of this.listeners[t] || []) f(e);
    }
    focus() { state.active = this; }
    scrollIntoView() {}
    querySelectorAll() { return []; }
  }
  const win = {
    addEventListener(t, f) { if (t === 'blur' && !state.blur.includes(f)) state.blur.push(f); },
    removeEventListener(t, f) { if (t === 'blur') state.blur = state.blur.filter(g => g !== f); },
  };
  const doc = {
    defaultView: win,
    createElement: t => new El(t),
    addEventListener(t, f) { if (t === 'pointerdown') state.pd.push(f); },
    removeEventListener(t, f) { if (t === 'pointerdown') state.pd = state.pd.filter(g => g !== f); },
  };
  return { state, doc, fireBlur: () => [...state.blur].forEach(f => f({ type: 'blur' })) };
}

function withPicker(fn) {
  const dom = makeFakeDom();
  const prev = globalThis.document;
  globalThis.document = dom.doc;
  try {
    const p = createListboxPicker({
      idPrefix: 't', listLabel: 'Things', emptyText: 'none',
      getSections: () => [{ heading: null, options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }] }],
      renderOption: (o, row) => { row.textContent = o.label; },
      renderTrigger: () => {}, onSelect: () => {},
    });
    const list = p.element.children[1].children[1];
    fn({ p, list, search: p.element.children[1].children[0], ...dom });
  } finally {
    globalThis.document = prev;
  }
}

test('picker rows exist only while open', () => {
  withPicker(({ p, list }) => {
    assert.equal(list.children.length, 0);
    p.open();
    assert.equal(list.children.length, 2);
    p.close();
    assert.equal(list.children.length, 0);
  });
});

test('Escape closes the picker and returns focus to the trigger', () => {
  withPicker(({ p, search, state }) => {
    p.open();
    assert.equal(state.active, search);
    search.dispatch('keydown', { key: 'Escape' });
    assert.equal(p.isOpen(), false);
    assert.equal(state.active, p.trigger);
  });
});

test('every close path removes the pointerdown and window blur listeners', () => {
  withPicker(({ p, list, search, state, fireBlur }) => {
    const clean = label => {
      assert.equal(p.isOpen(), false, label);
      assert.equal(state.pd.length, 0, `${label}: pointerdown leak`);
      assert.equal(state.blur.length, 0, `${label}: blur leak`);
    };
    const reopen = label => {
      p.open();
      assert.equal(state.pd.length, 1, `${label}: pointerdown count`);
      assert.equal(state.blur.length, 1, `${label}: blur count`);
    };
    reopen('escape'); search.dispatch('keydown', { key: 'Escape' }); clean('escape');
    reopen('tab'); search.dispatch('keydown', { key: 'Tab' }); clean('tab');
    reopen('enter'); search.dispatch('keydown', { key: 'Enter' }); clean('enter');
    reopen('click'); list.children[0].dispatch('click'); clean('row click');
    reopen('outside'); state.pd[0]({ target: { parent: null } }); clean('outside pointerdown');
    reopen('trigger'); p.trigger.dispatch('click'); clean('trigger click');
    reopen('disable'); p.setDisabled(true); clean('setDisabled'); p.setDisabled(false);
    reopen('blur'); fireBlur(); clean('blur');
    p.open(); p.open();
    assert.equal(state.blur.length, 1, 'double open adds one blur listener');
    p.close();
    clean('double open');
  });
});

test('window blur closes the picker without moving focus', () => {
  withPicker(({ p, state, fireBlur }) => {
    p.open();
    const other = { name: 'iframe' };
    state.active = other;
    fireBlur();
    assert.equal(p.isOpen(), false);
    assert.equal(state.active, other);
  });
});
