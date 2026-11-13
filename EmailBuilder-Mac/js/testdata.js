// Preview-only test-data helpers: a Handlebars AST walker that lists the root
// data paths an email reads, plus dotted-key readers/writers for the nested
// test-data object. The parser is injected so this module runs under
// `node --test` without the Handlebars global. Imports nothing.

export const TEST_DATA_HELPER_NAMES = new Set([
  'if', 'unless', 'each', 'with', 'lookup', 'log', 'helperMissing', 'blockHelperMissing',
  'equals', 'notEquals', 'greaterThan', 'lessThan', 'and', 'or', 'insert', 'formatDate',
]);

// Root keys the preview context seeds itself.
export const TEST_DATA_SEEDED_KEYS = new Set(['unsubscribe']);

const FORBIDDEN_SEGMENTS = new Set(['__proto__', 'prototype', 'constructor']);
const CONTEXT_BLOCKS = new Set(['each', 'with']);
const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

function isHelperCall(node) {
  const path = node.path;
  if (node.params && node.params.length > 0) return true;
  if (node.hash && node.hash.pairs && node.hash.pairs.length > 0) return true;
  return !!(path && !path.data && path.depth === 0 && path.parts && path.parts.length === 1
    && TEST_DATA_HELPER_NAMES.has(path.parts[0]));
}

export function collectTemplateDataPaths(ast) {
  const out = [];
  const seen = new Set();

  function record(path, scope) {
    if (!path || !Array.isArray(path.parts)) return;
    let parts = path.parts;
    if (path.data) {
      if (!(parts[0] === 'root' && parts.length > 1)) return;
      parts = parts.slice(1);
    } else {
      if (scope - path.depth !== 0) return;
      if (parts.length === 0) return;
    }
    if (parts.some(p => FORBIDDEN_SEGMENTS.has(p))) return;
    const key = parts.join('.');
    if (TEST_DATA_SEEDED_KEYS.has(key) || seen.has(key)) return;
    seen.add(key);
    out.push(key);
  }

  function walkArgs(node, scope) {
    for (const p of node.params || []) walk(p, scope);
    if (node.hash && node.hash.pairs) for (const pair of node.hash.pairs) walk(pair.value, scope);
  }

  function walk(node, scope) {
    if (!node || typeof node !== 'object') return;
    switch (node.type) {
      case 'Program':
        for (const child of node.body || []) walk(child, scope);
        break;
      case 'MustacheStatement':
      case 'SubExpression':
        if (isHelperCall(node)) walkArgs(node, scope);
        else record(node.path, scope);
        break;
      case 'BlockStatement': {
        const helper = isHelperCall(node);
        if (helper) walkArgs(node, scope);
        else record(node.path, scope);
        const name = node.path && node.path.parts && node.path.parts.length === 1 ? node.path.parts[0] : null;
        const bodyScope = (!helper || (name && CONTEXT_BLOCKS.has(name))) ? scope + 1 : scope;
        if (node.program) walk(node.program, bodyScope);
        if (node.inverse) walk(node.inverse, scope);
        break;
      }
      case 'PathExpression':
        record(node, scope);
        break;
      default:
        break;
    }
  }

  walk(ast, 0);
  return out;
}

export function scanTemplateDataPaths(source, parse) {
  try {
    return { ok: true, paths: collectTemplateDataPaths(parse(String(source ?? ''))) };
  } catch (e) {
    return { ok: false, message: String((e && e.message) || e) };
  }
}

export function isValidTestDataKey(key) {
  if (typeof key !== 'string') return false;
  return key.split('.').every(seg => seg.length > 0 && seg === seg.trim() && !FORBIDDEN_SEGMENTS.has(seg));
}

const isObj = v => v !== null && typeof v === 'object';

export function getTestDataPath(data, key) {
  if (!isValidTestDataKey(key)) return { status: 'missing' };
  const segs = key.split('.');
  let cur = data;
  for (let i = 0; i < segs.length; i++) {
    const seg = segs[i];
    if (!isObj(cur)) {
      if (cur === null || cur === undefined) return { status: 'missing' };
      return { status: 'conflict', at: segs.slice(0, i).join('.') };
    }
    if (Array.isArray(cur) && !/^\d+$/.test(seg)) {
      return { status: 'conflict', at: segs.slice(0, i).join('.') };
    }
    if (!hasOwn(cur, seg)) return { status: 'missing' };
    cur = cur[seg];
  }
  if (cur === null || cur === undefined) return { status: 'missing' };
  if (isObj(cur)) return { status: 'object' };
  return { status: 'value', value: String(cur) };
}

const clone = data => JSON.parse(JSON.stringify(data ?? {}));

export function setTestDataPath(data, key, value) {
  if (!isValidTestDataKey(key)) return { ok: false, reason: 'invalid-key' };
  const next = clone(data);
  const segs = key.split('.');
  let cur = next;
  for (let i = 0; i < segs.length - 1; i++) {
    const seg = segs[i];
    if (Array.isArray(cur) && !/^\d+$/.test(seg)) return { ok: false, reason: 'conflict' };
    if (!hasOwn(cur, seg) || cur[seg] === null || cur[seg] === undefined) cur[seg] = {};
    else if (!isObj(cur[seg])) return { ok: false, reason: 'conflict' };
    cur = cur[seg];
  }
  const leaf = segs[segs.length - 1];
  if (Array.isArray(cur) && !/^\d+$/.test(leaf)) return { ok: false, reason: 'conflict' };
  if (hasOwn(cur, leaf) && isObj(cur[leaf])) return { ok: false, reason: 'object' };
  cur[leaf] = String(value);
  return { ok: true, data: next };
}

export function removeTestDataPath(data, key) {
  const next = clone(data);
  if (!isValidTestDataKey(key)) return next;
  const segs = key.split('.');
  const chain = [next];
  let cur = next;
  for (let i = 0; i < segs.length - 1; i++) {
    if (!isObj(cur) || !hasOwn(cur, segs[i]) || !isObj(cur[segs[i]])) return next;
    cur = cur[segs[i]];
    chain.push(cur);
  }
  const leaf = segs[segs.length - 1];
  if (!isObj(cur) || !hasOwn(cur, leaf)) return next;
  if (Array.isArray(cur)) return next;
  delete cur[leaf];
  for (let i = chain.length - 1; i > 0; i--) {
    const node = chain[i];
    if (Array.isArray(node) || Array.isArray(chain[i - 1]) || Object.keys(node).length > 0) break;
    delete chain[i - 1][segs[i - 1]];
  }
  return next;
}

export function listTestDataLeafKeys(data) {
  const keys = [];
  const walk = (node, prefix) => {
    for (const k of Object.keys(node)) {
      const v = node[k];
      const full = prefix ? prefix + '.' + k : k;
      if (isObj(v) && !Array.isArray(v) && Object.keys(v).length > 0) walk(v, full);
      else keys.push(full);
    }
  };
  if (isObj(data) && !Array.isArray(data)) walk(data, '');
  return keys;
}

export function otherSavedKeys(data, paths) {
  const list = Array.isArray(paths) ? paths : [];
  return listTestDataLeafKeys(data).filter(leaf =>
    !list.some(p => p === leaf || leaf.startsWith(p + '.') || p.startsWith(leaf + '.')));
}

// Returns a clone in which every valid `paths` entry that is currently unset
// (absent at any step, or a null leaf) holds null, creating {} intermediates
// the way setTestDataPath does. Paths that conflict with a primitive, or that
// already hold a value, group or list, are left alone. The Raw JSON view uses
// this so the fields an email reads are visible even before they have a value.
export function withUnsetPaths(data, paths) {
  const next = clone(data);
  if (!isObj(next) || Array.isArray(next)) return next;
  const list = Array.isArray(paths) ? paths : [];
  for (const key of list) {
    if (!isValidTestDataKey(key)) continue;
    if (getTestDataPath(next, key).status !== 'missing') continue;
    const segs = key.split('.');
    let cur = next;
    let ok = true;
    for (let i = 0; i < segs.length - 1; i++) {
      const seg = segs[i];
      if (Array.isArray(cur) && !/^\d+$/.test(seg)) { ok = false; break; }
      if (!hasOwn(cur, seg) || cur[seg] === null || cur[seg] === undefined) cur[seg] = {};
      else if (!isObj(cur[seg])) { ok = false; break; }
      cur = cur[seg];
    }
    if (!ok) continue;
    const leaf = segs[segs.length - 1];
    if (Array.isArray(cur) && !/^\d+$/.test(leaf)) continue;
    cur[leaf] = null;
  }
  return next;
}

// Returns a clone with every null leaf whose dotted key is not in `keepPaths`
// removed, pruning now-empty plain-object parents and never touching arrays.
// Together with withUnsetPaths this keeps the Raw JSON view to the saved
// values plus the current email's fields: a null is "not set", so dropping one
// loses nothing.
export function pruneUnsetLeaves(data, keepPaths) {
  let next = clone(data);
  if (!isObj(next) || Array.isArray(next)) return next;
  const keep = new Set(Array.isArray(keepPaths) ? keepPaths : []);
  const nulls = [];
  const walk = (node, prefix) => {
    for (const k of Object.keys(node)) {
      const v = node[k];
      const full = prefix ? prefix + '.' + k : k;
      if (v === null) { if (!keep.has(full)) nulls.push(full); }
      else if (isObj(v) && !Array.isArray(v)) walk(v, full);
    }
  };
  walk(next, '');
  for (const key of nulls) next = removeTestDataPath(next, key);
  return next;
}
