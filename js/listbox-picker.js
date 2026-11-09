// Reusable searchable listbox picker. createListboxPicker builds a button
// trigger plus a popover (search input, optional filter row, grouped listbox)
// and returns the elements; the caller inserts `element` into the page, as with
// createModuleToggle. Option rows exist only while the popover is open.
// The keyboard model keeps focus in the search input and points
// aria-activedescendant at the active row. No imports; the document is only
// touched inside functions so Node can import this file.

export function nextActiveIndex(current, key, count) {
  if (count <= 0) return -1;
  if (key === 'ArrowDown') return current < 0 ? 0 : Math.min(current + 1, count - 1);
  if (key === 'ArrowUp') return current < 0 ? count - 1 : Math.max(current - 1, 0);
  return Math.min(current, count - 1);
}

export function flattenOptions(sections) {
  const out = [];
  for (const s of sections) for (const o of s.options) out.push(o);
  return out;
}

export function initialActiveIndex(options) {
  const i = options.findIndex(o => o.selected);
  if (i >= 0) return i;
  return options.length ? 0 : -1;
}

export function createListboxPicker(opts) {
  const { idPrefix, labelId, listLabel, searchPlaceholder, emptyText, filters,
    getSections, renderOption, renderTrigger, onSelect } = opts;
  const el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };

  const root = el('div', 'lb');
  const trigger = el('button', 'lb-trigger');
  trigger.type = 'button';
  trigger.id = `${idPrefix}Trigger`;
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', `${idPrefix}Popover`);
  if (labelId) trigger.setAttribute('aria-labelledby', `${labelId} ${idPrefix}Trigger`);

  const popover = el('div', 'lb-popover');
  popover.id = `${idPrefix}Popover`;
  popover.setAttribute('role', 'dialog');
  popover.setAttribute('aria-label', listLabel || '');
  popover.hidden = true;

  const search = el('input', 'lb-search');
  search.type = 'text';
  search.id = `${idPrefix}Search`;
  search.placeholder = searchPlaceholder || '';
  search.setAttribute('aria-label', searchPlaceholder || listLabel || '');
  search.setAttribute('aria-controls', `${idPrefix}Listbox`);
  search.setAttribute('aria-autocomplete', 'list');
  search.setAttribute('autocomplete', 'off');
  search.spellcheck = false;
  popover.appendChild(search);

  let filterRow = null;
  if (filters && filters.length) {
    filterRow = el('div', 'seg-control lb-filters');
    filterRow.setAttribute('role', 'group');
    filterRow.setAttribute('aria-label', 'Language');
    for (const f of filters) {
      const b = el('button');
      b.type = 'button';
      b.setAttribute('data-lb-filter', f.value);
      b.textContent = f.label;
      filterRow.appendChild(b);
    }
    popover.appendChild(filterRow);
  }

  const list = el('div', 'lb-list');
  list.setAttribute('role', 'listbox');
  list.id = `${idPrefix}Listbox`;
  list.setAttribute('aria-label', listLabel || '');
  popover.appendChild(list);

  const empty = el('div', 'lb-empty');
  empty.setAttribute('role', 'status');
  empty.textContent = emptyText || '';
  empty.hidden = true;
  popover.appendChild(empty);

  root.appendChild(trigger);
  root.appendChild(popover);

  let query = '';
  let filterValue = filters && filters.length ? filters[0].value : null;
  let options = [];
  let rows = [];
  let active = -1;
  let opened = false;

  function syncFilterButtons() {
    if (!filterRow) return;
    for (const b of filterRow.querySelectorAll('button')) {
      const on = b.getAttribute('data-lb-filter') === filterValue;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    }
  }

  function applyActive() {
    rows.forEach((r, i) => r.classList.toggle('is-active', i === active));
    if (active >= 0 && rows[active]) {
      search.setAttribute('aria-activedescendant', rows[active].id);
      if (rows[active].scrollIntoView) rows[active].scrollIntoView({ block: 'nearest' });
    } else {
      search.removeAttribute('aria-activedescendant');
    }
  }

  function makeOption(option) {
    const row = el('div', 'lb-option');
    row.setAttribute('role', 'option');
    row.id = `${idPrefix}Option-${option.value}`;
    row.setAttribute('aria-selected', String(!!option.selected));
    row.setAttribute('data-value', option.value);
    renderOption(option, row);
    row.addEventListener('mousedown', e => e.preventDefault());
    row.addEventListener('click', () => select(option.value));
    row.addEventListener('mousemove', () => {
      const i = rows.indexOf(row);
      if (i >= 0 && i !== active) { active = i; applyActive(); }
    });
    return row;
  }

  function renderList() {
    list.textContent = '';
    rows = [];
    const sections = getSections(query, filterValue);
    options = flattenOptions(sections);
    sections.forEach((s, n) => {
      let host = list;
      if (s.heading) {
        const g = el('div', 'lb-group');
        g.setAttribute('role', 'group');
        const label = el('div', 'lb-group-label');
        label.setAttribute('role', 'presentation');
        label.id = `${idPrefix}Group-${n}`;
        label.textContent = s.heading;
        g.setAttribute('aria-labelledby', label.id);
        g.appendChild(label);
        list.appendChild(g);
        host = g;
      }
      for (const o of s.options) {
        const row = makeOption(o);
        host.appendChild(row);
        rows.push(row);
      }
    });
    empty.hidden = options.length > 0;
    if (active >= options.length) active = options.length - 1;
    applyActive();
  }

  function onDocPointerDown(e) {
    if (!root.contains(e.target)) close({ returnFocus: false });
  }

  // Focus moving into the preview iframe or another window never fires a
  // document pointerdown, so close on window blur too (no focus return).
  function onWindowBlur() {
    close({ returnFocus: false });
  }

  function open() {
    if (trigger.disabled || opened) return;
    opened = true;
    query = '';
    if (filters && filters.length) filterValue = filters[0].value;
    syncFilterButtons();
    search.value = '';
    renderList();
    active = initialActiveIndex(options);
    popover.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    document.addEventListener('pointerdown', onDocPointerDown, true);
    const win = document.defaultView;
    if (win) win.addEventListener('blur', onWindowBlur);
    applyActive();
    search.focus();
  }

  function close({ returnFocus = true } = {}) {
    if (!opened) return;
    opened = false;
    popover.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    document.removeEventListener('pointerdown', onDocPointerDown, true);
    const win = document.defaultView;
    if (win) win.removeEventListener('blur', onWindowBlur);
    list.textContent = '';
    rows = [];
    options = [];
    active = -1;
    empty.hidden = true;
    search.removeAttribute('aria-activedescendant');
    if (returnFocus) trigger.focus();
  }

  function select(value) {
    close({ returnFocus: true });
    onSelect(value);
  }

  trigger.addEventListener('click', () => { if (opened) close(); else open(); });
  trigger.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); }
  });

  search.addEventListener('input', () => {
    query = search.value;
    renderList();
    active = options.length ? 0 : -1;
    applyActive();
  });
  search.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      active = nextActiveIndex(active, e.key, options.length);
      applyActive();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (active >= 0 && options[active]) select(options[active].value);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close({ returnFocus: true });
    } else if (e.key === 'Tab') {
      close({ returnFocus: false });
    }
  });

  if (filterRow) {
    filterRow.addEventListener('click', e => {
      const b = e.target.closest ? e.target.closest('button[data-lb-filter]') : null;
      if (!b) return;
      filterValue = b.getAttribute('data-lb-filter');
      syncFilterButtons();
      renderList();
      active = options.length ? 0 : -1;
      applyActive();
      search.focus();
    });
  }

  function setDisabled(bool) {
    trigger.disabled = !!bool;
    if (bool) close({ returnFocus: false });
  }

  function refresh() {
    renderTrigger(trigger);
    if (opened) renderList();
  }

  renderTrigger(trigger);

  return { element: root, trigger, open, close, isOpen: () => opened, refresh, setDisabled };
}
