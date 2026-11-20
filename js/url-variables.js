// URL variable library data layer (IDEA-020).
//
// Pure module: the shipped list, local overrides (additions, edits, hidden
// shipped entries), brand filtering, name validation, the export/import file
// format and a small store over injected read/write functions. Imports only
// ./helpers.js. No DOM and no browser globals at evaluation, so Node tests can
// import it directly.
//
// Persistence key: emailBuilder.module.urlVariableLibrary (the module
// namespace, reserved in helpers.js so createModuleToggle can never use it).
import { normalizeLinkTarget, URL_VARIABLE_LIBRARY_MODULE_ID } from './helpers.js';

export const URL_VARIABLE_DEFAULTS = Object.freeze([
  Object.freeze({ name: 'eligibilityLink', label: 'Eligibility link', brands: Object.freeze([]) })
]);

export const URL_VARIABLE_STORAGE_KEY = 'emailBuilder.module.' + URL_VARIABLE_LIBRARY_MODULE_ID;
export const URL_VARIABLE_FILE_FORMAT = 'emailBuilder.urlVariables';
export const URL_VARIABLE_FILE_VERSION = 1;
export const URL_VARIABLE_FILE_MAX_BYTES = 256 * 1024;

const LABEL_MAX = 80;
const BRAND_ID = /^[A-Za-z0-9_-]{1,20}$/;

export function emptyOverrides() {
  return { version: 1, entries: [], hidden: [] };
}

const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);

function cleanLabel(label, name) {
  const l = typeof label === 'string' ? label.trim().slice(0, LABEL_MAX).trim() : '';
  return l || name;
}

function cleanBrands(brands) {
  const list = Array.isArray(brands) ? brands : [];
  return [...new Set(list.filter(b => typeof b === 'string' && BRAND_ID.test(b)))].sort();
}

// Validates a Handlebars-safe variable name (bare or wrapped in {{ }}).
export function validateVariableName(raw, existingNames = []) {
  const v = String(raw == null ? '' : raw).trim();
  if (!v) return { ok: false, code: 'empty', message: 'Type a variable name, for example eligibilityLink.' };
  const r = normalizeLinkTarget(v);
  if (!r.ok) {
    return { ok: false, code: 'invalid', message: 'Use a variable name made of letters, numbers, _ and dots, for example eligibilityLink or Client.Link.' };
  }
  if (r.kind !== 'variable') {
    return { ok: false, code: 'not-variable', message: 'Type a variable name, not a web address or phone link.' };
  }
  if (r.href.startsWith('{{{')) {
    return { ok: false, code: 'triple-braces', message: 'Type the name without braces, for example eligibilityLink.' };
  }
  if (existingNames.includes(r.name)) {
    return { ok: false, code: 'duplicate', message: `${r.name} is already in the library.` };
  }
  return { ok: true, name: r.name };
}

function sanitizeEntry(item) {
  if (!isObject(item) || typeof item.name !== 'string') return null;
  const v = validateVariableName(item.name);
  if (!v.ok) return null;
  return { name: v.name, label: cleanLabel(item.label, v.name), brands: cleanBrands(item.brands) };
}

const cloneOverrides = o => ({
  version: 1,
  entries: o.entries.map(e => ({ ...e, brands: [...e.brands] })),
  hidden: [...o.hidden]
});

// Returns a new overrides object, or null when the shape is wrong.
export function sanitizeOverrides(obj) {
  if (!isObject(obj) || obj.version !== 1) return null;
  if (!Array.isArray(obj.entries) || !Array.isArray(obj.hidden)) return null;
  const seen = new Set();
  const entries = [];
  for (const item of obj.entries) {
    const e = sanitizeEntry(item);
    if (!e || seen.has(e.name)) continue;
    seen.add(e.name);
    entries.push(e);
  }
  const hidden = [...new Set(obj.hidden.filter(h => typeof h === 'string'))];
  return { version: 1, entries, hidden };
}

export function parseOverrides(raw) {
  if (raw === null || raw === undefined) return { overrides: emptyOverrides(), status: 'absent' };
  let parsed;
  try { parsed = JSON.parse(raw); } catch { return { overrides: emptyOverrides(), status: 'corrupt' }; }
  const o = sanitizeOverrides(parsed);
  if (!o) return { overrides: emptyOverrides(), status: 'corrupt' };
  return { overrides: o, status: 'ok' };
}

export function serializeOverrides(o) {
  return JSON.stringify(sanitizeOverrides(o) || emptyOverrides());
}

export function mergeLibrary(defaults, overrides) {
  const ov = overrides || emptyOverrides();
  const hidden = new Set(ov.hidden);
  const byName = new Map(ov.entries.map(e => [e.name, e]));
  const out = [];
  const defaultNames = new Set();
  for (const d of defaults) {
    defaultNames.add(d.name);
    if (hidden.has(d.name)) continue;
    const o = byName.get(d.name);
    out.push(o
      ? { name: d.name, label: o.label, brands: [...o.brands], origin: 'edited' }
      : { name: d.name, label: d.label, brands: [...d.brands], origin: 'shipped' });
  }
  for (const e of ov.entries) {
    if (defaultNames.has(e.name)) continue;
    out.push({ name: e.name, label: e.label, brands: [...e.brands], origin: 'custom' });
  }
  return out.sort((a, b) =>
    a.label.localeCompare(b.label, 'en', { sensitivity: 'base' }) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}

export function filterLibraryForBrand(entries, brandId) {
  return entries.filter(e => e.brands.length === 0 || (!!brandId && e.brands.includes(brandId)));
}

const sameList = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

export function upsertEntry(overrides, defaults, entry) {
  const base = cloneOverrides(overrides);
  const e = sanitizeEntry(entry);
  if (!e) return base;
  base.hidden = base.hidden.filter(h => h !== e.name);
  const def = defaults.find(d => d.name === e.name);
  if (def && def.label === e.label && sameList(cleanBrands(def.brands), e.brands)) {
    base.entries = base.entries.filter(x => x.name !== e.name);
    return base;
  }
  const idx = base.entries.findIndex(x => x.name === e.name);
  if (idx >= 0) base.entries[idx] = e; else base.entries.push(e);
  return base;
}

export function removeEntry(overrides, defaults, name) {
  const base = cloneOverrides(overrides);
  base.entries = base.entries.filter(x => x.name !== name);
  if (defaults.some(d => d.name === name) && !base.hidden.includes(name)) base.hidden.push(name);
  return base;
}

export function overridesFromList(list, defaults) {
  let acc = emptyOverrides();
  const inList = new Set(list.map(e => e.name));
  for (const d of defaults) if (!inList.has(d.name)) acc.hidden.push(d.name);
  for (const item of list) acc = upsertEntry(acc, defaults, item);
  return acc;
}

export function serializeLibraryFile(entries) {
  return JSON.stringify({
    format: URL_VARIABLE_FILE_FORMAT,
    version: URL_VARIABLE_FILE_VERSION,
    entries: entries.map(({ name, label, brands }) => ({ name, label, brands }))
  }, null, 2) + '\n';
}

export function parseLibraryFile(text) {
  let data;
  try { data = JSON.parse(text); } catch { return { ok: false, code: 'not-json', detail: {} }; }
  if (!isObject(data)) return { ok: false, code: 'not-object', detail: {} };
  if (data.format !== URL_VARIABLE_FILE_FORMAT) return { ok: false, code: 'format-wrong', detail: {} };
  if (!Number.isInteger(data.version)) return { ok: false, code: 'version-missing', detail: {} };
  if (data.version > URL_VARIABLE_FILE_VERSION) return { ok: false, code: 'version-newer', detail: {} };
  if (!Array.isArray(data.entries)) return { ok: false, code: 'entries-invalid', detail: {} };
  const entries = [];
  const seen = [];
  for (let i = 0; i < data.entries.length; i++) {
    const item = data.entries[i];
    const index = i + 1;
    if (!isObject(item)
      || (item.label !== undefined && typeof item.label !== 'string')
      || (item.brands !== undefined && !Array.isArray(item.brands))) {
      return { ok: false, code: 'entry-invalid', detail: { index } };
    }
    const rawName = typeof item.name === 'string' ? item.name : '';
    const v = validateVariableName(rawName, seen);
    if (!v.ok && v.code === 'duplicate') return { ok: false, code: 'name-duplicate', detail: { name: rawName.trim() } };
    if (!v.ok) return { ok: false, code: 'name-invalid', detail: { index, name: rawName } };
    seen.push(v.name);
    entries.push({ name: v.name, label: cleanLabel(item.label, v.name), brands: cleanBrands(item.brands) });
  }
  return { ok: true, entries };
}

export function humanizeLibraryFileError(code, detail = {}) {
  const P = 'URL variables file: ';
  const d = detail || {};
  const name = String(d.name || '').slice(0, 60);
  switch (code) {
    case 'not-json':
    case 'not-object':
    case 'format-wrong':
      return P + 'this is not a URL variables file. Choose a file saved with Export.';
    case 'version-missing':
      return P + 'the file has no version number. Choose a file saved with Export.';
    case 'version-newer':
      return P + 'this file was saved by a newer version of the builder. Update this copy, then import it again.';
    case 'entries-invalid':
    case 'entry-invalid':
      return P + (d.index ? 'entry ' + d.index : 'an entry') + ' is damaged. Fix or remove it, then import again.';
    case 'name-invalid':
      return P + '"' + name + '" is not a valid variable name. Fix it in the file, then import again.';
    case 'name-duplicate':
      return P + '"' + name + '" appears more than once. Keep one, then import again.';
    case 'too-large':
      return P + 'the file is larger than 256 KB. Choose a file saved with Export.';
    case 'file-read-failed':
      return P + 'the file could not be read. Try again or choose another file.';
    default:
      return P + 'the file could not be imported. Choose a file saved with Export.';
  }
}

export function createUrlVariableStore({ read, write, defaults = URL_VARIABLE_DEFAULTS }) {
  let overrides;
  let status;
  const subs = new Set();
  const notify = () => {
    for (const fn of [...subs]) {
      try { fn(); } catch (err) { console.warn('URL variable subscriber failed:', err); }
    }
  };
  const load = () => {
    const p = parseOverrides(read(URL_VARIABLE_STORAGE_KEY));
    overrides = p.overrides;
    status = p.status;
  };
  load();
  const store = {
    entries: () => mergeLibrary(defaults, overrides),
    overrides: () => cloneOverrides(overrides),
    status: () => status,
    set(next) {
      const clean = sanitizeOverrides(next);
      if (!clean) return false;
      overrides = clean;
      const ok = write(URL_VARIABLE_STORAGE_KEY, serializeOverrides(overrides)) === true;
      status = ok ? 'ok' : 'unsaved';
      notify();
      return ok;
    },
    reset() { return store.set(emptyOverrides()); },
    reload() { load(); notify(); },
    subscribe(fn) { subs.add(fn); return () => { subs.delete(fn); }; }
  };
  return store;
}
