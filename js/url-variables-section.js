// URL variables settings section (IDEA-020). Imports only ./url-variables.js and
// touches document/window/URL/FileReader only inside functions, so Node can import
// it. Every string from the store reaches the DOM through createElement/textContent.
import {
  URL_VARIABLE_DEFAULTS, URL_VARIABLE_FILE_MAX_BYTES, overridesFromList, upsertEntry, removeEntry,
  validateVariableName, serializeLibraryFile, parseLibraryFile, humanizeLibraryFileError
} from './url-variables.js';

export const URL_VARIABLES_SECTION_ID = 'urlVariables';

const CORRUPT_TEXT = 'Your saved URL variables could not be read, so the shipped list is shown. Your next change replaces the saved copy.';
const UNSAVED_TEXT = 'This browser is not saving settings. Changes last until you reload; use Export to keep them.';
const NOT_SAVING_SUFFIX = ' This browser is not saving settings, so they last until you reload.';

const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);

function localDateStamp(d) {
  const p = n => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

export function exportUrlVariablesText(store, now = new Date()) {
  return { name: 'url-variables-' + localDateStamp(now) + '.json', text: serializeLibraryFile(store.entries()) };
}

const hasLocalChanges = o => o.entries.length > 0 || o.hidden.length > 0;

export function importUrlVariablesText(store, text, { confirm } = {}) {
  if (new TextEncoder().encode(String(text)).length > URL_VARIABLE_FILE_MAX_BYTES) {
    return { ok: false, message: humanizeLibraryFileError('too-large') };
  }
  const r = parseLibraryFile(text);
  if (!r.ok) return { ok: false, message: humanizeLibraryFileError(r.code, r.detail) };
  const n = r.entries.length;
  if (hasLocalChanges(store.overrides())) {
    const q = 'Replace your URL variables with the ' + n + ' in this file? Export first if you want to keep the current list.';
    if (!(typeof confirm === 'function' && confirm(q))) return { ok: false, cancelled: true, message: '' };
  }
  const saved = store.set(overridesFromList(r.entries, URL_VARIABLE_DEFAULTS));
  return { ok: true, message: 'Imported ' + plural(n, 'variable', 'variables') + '.' + (saved ? '' : NOT_SAVING_SUFFIX) };
}

export function renderUrlVariablesSection(container, { store, brands }) {
  const doc = container.ownerDocument;
  const brandList = Array.isArray(brands) ? brands : [];
  const abbrOf = id => { const b = brandList.find(x => x.id === id); return b ? (b.abbr || b.name || id) : id; };
  const el = (tag, props = {}, text) => {
    const n = doc.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'className') n.className = v; else n.setAttribute(k, v);
    }
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const button = (label, props) => el('button', { type: 'button', ...props }, label);

  container.textContent = '';
  const intro = el('p', { className: 'hint', id: 'urlVarIntro' },
    "Variables marketers pick for the CTA's URL variable and in the link dialog. Each one is output as {{name}}. Changes are saved in this browser only; use Export to copy them to another browser.");
  const status = el('div', { className: 'hint', id: 'urlVarStatus', role: 'status' });
  const list = el('ul', { id: 'urlVarList' });
  const hiddenLine = el('p', { className: 'hint', id: 'urlVarHidden' });
  const add = el('div', { id: 'urlVarAdd' });
  const actions = el('div', { id: 'urlVarActions' });
  container.append(intro, status, list, hiddenLine, add, actions);

  function say(text, isError) {
    status.textContent = text;
    status.classList.toggle('error', !!isError);
  }
  function baseStatus() {
    const s = store.status();
    if (s === 'corrupt') say(CORRUPT_TEXT, true);
    else if (s === 'unsaved') say(UNSAVED_TEXT, true);
    else say('', false);
  }
  // Call after a store.set: an unsaved write overrides any success message.
  function afterWrite(ok, message) {
    if (ok === false) say(UNSAVED_TEXT, true); else say(message, false);
  }

  function brandFieldset(prefix, selected, hintText) {
    const fs = el('fieldset', { className: 'urlvar-brands' });
    fs.appendChild(el('legend', {}, 'Brands'));
    if (hintText) fs.appendChild(el('p', { className: 'hint' }, hintText));
    const grid = el('div', { className: 'urlvar-brand-grid' });
    for (const b of brandList) {
      const lab = el('label');
      const cb = el('input', { type: 'checkbox', id: prefix + b.id, value: b.id });
      cb.checked = selected.includes(b.id);
      lab.append(cb, doc.createTextNode(' ' + (b.abbr || b.name || b.id)));
      grid.appendChild(lab);
    }
    fs.appendChild(grid);
    return fs;
  }
  const readBrands = (scope, prefix, extra = []) => {
    const ids = brandList.filter(b => scope.querySelector('#' + prefix + b.id)?.checked).map(b => b.id);
    return [...ids, ...extra];
  };
  const tagText = origin => (origin === 'custom' ? 'Custom' : origin === 'edited' ? 'Shipped, edited' : 'Shipped');
  const escName = name => (typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(name) : name.replace(/"/g, '\\"'));

  function renderRow(entry) {
    const li = el('li', { className: 'urlvar-row', 'data-name': entry.name });
    const editBtn = button('Edit', { 'data-action': 'edit' });
    const removeBtn = button(entry.origin === 'custom' ? 'Remove' : 'Hide', { 'data-action': 'remove' });
    li.append(
      el('span', { className: 'urlvar-label' }, entry.label),
      el('code', {}, '{{' + entry.name + '}}'),
      el('span', { className: 'urlvar-brand-text' }, entry.brands.length ? entry.brands.map(abbrOf).join(', ') : 'All brands'),
      el('span', { className: 'urlvar-tag' }, tagText(entry.origin)),
      editBtn,
      removeBtn
    );
    editBtn.addEventListener('click', () => startEdit(li, entry));
    removeBtn.addEventListener('click', () => removeRow(entry));
    return li;
  }

  function redrawList(focusName) {
    list.textContent = '';
    const entries = store.entries();
    if (entries.length === 0) list.appendChild(el('li', { className: 'hint' }, 'No variables yet. Add one below.'));
    for (const e of entries) list.appendChild(renderRow(e));
    const o = store.overrides();
    const shipped = new Set(URL_VARIABLE_DEFAULTS.map(d => d.name));
    const hiddenCount = o.hidden.filter(h => shipped.has(h)).length;
    hiddenLine.hidden = hiddenCount === 0;
    hiddenLine.textContent = hiddenCount === 0 ? '' :
      plural(hiddenCount, 'shipped variable', 'shipped variables') + ' hidden. Reset to shipped list shows them again.';
    resetBtn.disabled = !hasLocalChanges(o);
    if (focusName) list.querySelector('[data-name="' + escName(focusName) + '"] [data-action=edit]')?.focus();
  }

  function startEdit(li, entry) {
    for (const other of list.querySelectorAll('.urlvar-row.editing')) {
      const e = store.entries().find(x => x.name === other.dataset.name);
      if (e) other.replaceWith(renderRow(e));
    }
    const row = el('li', { className: 'urlvar-row editing', 'data-name': entry.name });
    const label = el('input', { type: 'text', id: 'urlVarEditLabel', maxlength: '80', 'aria-label': 'Label for ' + entry.name });
    label.value = entry.label;
    const known = new Set(brandList.map(b => b.id));
    const unknown = entry.brands.filter(b => !known.has(b));
    const fs = brandFieldset('urlVarEditBrand-', entry.brands, 'Leave all unticked to offer it for every brand.');
    const save = button('Save', { 'data-action': 'save' });
    const cancel = button('Cancel', { 'data-action': 'cancel' });
    row.append(el('code', {}, '{{' + entry.name + '}}'), label, fs, save, cancel);
    const finish = () => redrawList(entry.name);
    save.addEventListener('click', () => {
      const ok = store.set(upsertEntry(store.overrides(), URL_VARIABLE_DEFAULTS, {
        name: entry.name, label: label.value.trim() || entry.name, brands: readBrands(row, 'urlVarEditBrand-', unknown)
      }));
      finish();
      afterWrite(ok, 'Saved {{' + entry.name + '}}.');
    });
    cancel.addEventListener('click', finish);
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); finish(); }
    });
    li.replaceWith(row);
    label.focus();
  }

  function removeRow(entry) {
    const q = entry.origin === 'custom'
      ? 'Remove {{' + entry.name + '}}? This cannot be undone.'
      : 'Hide {{' + entry.name + '}}? Reset to shipped list brings it back.';
    if (!window.confirm(q)) return;
    const names = store.entries().map(e => e.name);
    const next = names[names.indexOf(entry.name) + 1];
    const ok = store.set(removeEntry(store.overrides(), URL_VARIABLE_DEFAULTS, entry.name));
    redrawList();
    afterWrite(ok, (entry.origin === 'custom' ? 'Removed ' : 'Hidden ') + '{{' + entry.name + '}}.');
    const target = next && list.querySelector('[data-name="' + escName(next) + '"] [data-action=remove]');
    (target || doc.getElementById('urlVarAddName')).focus();
  }

  // Add form
  const nameIn = el('input', { type: 'text', id: 'urlVarAddName', placeholder: 'e.g. eligibilityLink', spellcheck: 'false', autocomplete: 'off', 'aria-label': 'Variable name' });
  const labelIn = el('input', { type: 'text', id: 'urlVarAddLabel', placeholder: 'e.g. Eligibility link', maxlength: '80', 'aria-label': 'Label' });
  const addFs = brandFieldset('urlVarAddBrand-', [], 'Leave all unticked to offer it for every brand.');
  const addBtn = button('Add variable', { id: 'urlVarAddBtn' });
  const addHint = el('div', { className: 'hint', id: 'urlVarAddHint' });
  add.append(nameIn, labelIn, addFs, addBtn, addHint);
  nameIn.addEventListener('input', () => { addHint.classList.remove('error'); addHint.textContent = ''; });
  addBtn.addEventListener('click', () => {
    const v = validateVariableName(nameIn.value, store.entries().map(e => e.name));
    if (!v.ok) {
      addHint.textContent = v.message;
      addHint.classList.add('error');
      nameIn.focus();
      return;
    }
    const ok = store.set(upsertEntry(store.overrides(), URL_VARIABLE_DEFAULTS, {
      name: v.name, label: labelIn.value.trim() || v.name, brands: readBrands(add, 'urlVarAddBrand-')
    }));
    nameIn.value = '';
    labelIn.value = '';
    for (const cb of addFs.querySelectorAll('input')) cb.checked = false;
    addHint.classList.remove('error');
    addHint.textContent = '';
    redrawList();
    afterWrite(ok, 'Added {{' + v.name + '}}.');
    nameIn.focus();
  });

  // Actions
  const exportBtn = button('Export…', { id: 'urlVarExport' });
  const importBtn = button('Import…', { id: 'urlVarImport' });
  const importFile = el('input', { type: 'file', id: 'urlVarImportFile', accept: '.json,application/json' });
  importFile.hidden = true;
  const resetBtn = button('Reset to shipped list', { id: 'urlVarReset' });
  for (const b of [exportBtn, importBtn, resetBtn]) b.classList.add('btn-secondary');
  actions.append(exportBtn, importBtn, importFile, resetBtn);

  exportBtn.addEventListener('click', () => {
    const { name, text } = exportUrlVariablesText(store);
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const a = doc.createElement('a');
    a.href = url;
    a.download = name;
    doc.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
    say('Exported ' + plural(store.entries().length, 'variable', 'variables') + '.', false);
  });

  importBtn.addEventListener('click', () => importFile.click());
  importFile.addEventListener('change', () => {
    const file = importFile.files && importFile.files[0];
    if (!file) return;
    if (file.size > URL_VARIABLE_FILE_MAX_BYTES) {
      importFile.value = '';
      say(humanizeLibraryFileError('too-large'), true);
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => { importFile.value = ''; say(humanizeLibraryFileError('file-read-failed'), true); };
    reader.onload = () => {
      importFile.value = '';
      const r = importUrlVariablesText(store, String(reader.result), { confirm: (m) => window.confirm(m) });
      if (r.cancelled) return;
      say(r.message, !r.ok);
      redrawList();
    };
    reader.readAsText(file);
  });

  resetBtn.addEventListener('click', () => {
    const o = store.overrides();
    const shipped = new Set(URL_VARIABLE_DEFAULTS.map(d => d.name));
    const custom = o.entries.filter(e => !shipped.has(e.name)).length;
    const q = 'Reset URL variables to the shipped list? This removes ' + plural(custom, 'custom variable', 'custom variables')
      + ' and your edits, and shows hidden ones again. Export first if you want to keep them.';
    if (!window.confirm(q)) return;
    const ok = store.reset();
    redrawList();
    afterWrite(ok, 'Reset to the shipped list.');
  });

  redrawList();
  baseStatus();
}
