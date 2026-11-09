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
