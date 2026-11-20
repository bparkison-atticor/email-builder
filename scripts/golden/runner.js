// Browser-side golden runner. Loads the app in an iframe and drives it through
// the DOM only. Modes: list, capture (cases=a,b,c), harness.
import { applyCase, SPECIAL_KEY, SPECIALS, PARTNER_ID } from './cases.js';

const out = document.getElementById('golden-out');
const params = new URLSearchParams(location.search);
const mode = params.get('mode');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const settle = (ms = 500) => sleep(ms);
let frame = null;
let loadCount = 0;

async function loadApp() {
  localStorage.clear();
  if (!frame) {
    frame = document.createElement('iframe');
    frame.style.cssText = 'width:1400px;height:1000px;border:0;';
    document.body.appendChild(frame);
  }
  await new Promise(resolve => {
    frame.addEventListener('load', resolve, { once: true });
    frame.src = '/index.html?golden=' + (++loadCount);
  });
  const win = frame.contentWindow;
  const doc = frame.contentDocument;
  const ready = () => {
    const sel = doc.getElementById('template');
    const prev = doc.getElementById('preview');
    return !!(sel && sel.options.length && prev && prev.srcdoc);
  };
  for (let i = 0; i < 40 && !ready(); i++) await sleep(50);
  if (!ready()) throw new Error('app did not become ready within 2s');
  return { doc, win };
}

function makeHelpers({ doc, win }) {
  const byId = id => doc.getElementById(id);
  const h = {
    doc, win, settle,
    visible: id => !byId(id).hidden,
    visibleSel: sel => !doc.querySelector(sel).hidden,
    click: el => { if (!el) throw new Error('click target missing'); el.click(); },
    setInput(id, value) {
      const el = byId(id);
      if (!el) throw new Error('input missing: ' + id);
      el.value = value;
      el.dispatchEvent(new win.Event('input', { bubbles: true }));
      el.dispatchEvent(new win.Event('change', { bubbles: true }));
    },
    setToggle(label, wanted) {
      const t = Array.from(doc.querySelectorAll('span.module-toggle[role=switch]')).find(e => e.textContent.trim() === label);
      if (!t) throw new Error('toggle missing: ' + label);
      if ((t.getAttribute('aria-checked') === 'true') !== wanted) t.click();
    },
    setRich(el, html) {
      const q = win.Quill.find(el.closest('.ql-container') || el);
      if (!q) throw new Error('Quill instance missing for ' + (el.id || el.className));
      q.clipboard.dangerouslyPasteHTML(html);
    },
    async fetchText(url) {
      const r = await fetch(url);
      if (!r.ok) throw new Error('fetch failed: ' + url);
      return r.text();
    },
    async upload(inputId, statusId, name, text, type) {
      const input = byId(inputId);
      const status = byId(statusId);
      const before = status.textContent;
      const dt = new win.DataTransfer();
      dt.items.add(new win.File([text], name, { type }));
      input.files = dt.files;
      input.dispatchEvent(new win.Event('change', { bubbles: true }));
      for (let i = 0; i < 60 && status.textContent === before; i++) await sleep(50);
      if (status.textContent === before) throw new Error('upload status did not change: ' + inputId);
      await settle(300);
    },
  };
  return h;
}

async function listCases() {
  const app = await loadApp();
  const h = makeHelpers(app);
  const sel = app.doc.getElementById('template');
  const keys = Array.from(sel.options).map(o => o.value);
  const ids = [];
  for (const key of keys) {
    sel.value = key;
    sel.dispatchEvent(new app.win.Event('change', { bubbles: true }));
    await settle();
    ids.push(`${key}--default`, `${key}--full`);
    if (h.visible('recipientSeg')) ids.push(`${key}--onbehalf`);
    const c = h.visible('calloutSeg');
    const s = h.visible('stepsSeg');
    if (c) ids.push(`${key}--callout-off`);
    if (s) ids.push(`${key}--steps-off`);
    if (c && s) ids.push(`${key}--both-off`);
    if (key === SPECIAL_KEY) for (const v of SPECIALS) ids.push(`${key}--${v}`);
  }
  ids.push(PARTNER_ID);
  return { cases: ids };
}

function domPath(el, root) {
  const parts = [];
  for (let n = el; n && n !== root; n = n.parentElement) {
    const idx = Array.from(n.parentElement ? n.parentElement.children : []).indexOf(n);
    parts.unshift(n.tagName.toLowerCase() + '[' + idx + ']');
  }
  return parts.join('>');
}

function formValues(doc) {
  const root = doc.querySelector('.form-panel');
  return Array.from(root.querySelectorAll('input, select, textarea')).map(el => ({
    key: el.id || el.name || domPath(el, root),
    tag: el.tagName.toLowerCase(),
    type: el.type || '',
    value: el.type === 'file' ? '' : el.value,
    checked: !!el.checked,
    inHidden: !!el.closest('[hidden]'),
  }));
}

async function captureCase(id) {
  const app = await loadApp();
  const h = makeHelpers(app);
  const { doc } = app;
  await applyCase(h, id);
  await settle(600);
  const files = {};
  h.click(doc.getElementById('viewHtmlBtn'));
  files['compiled.html'] = doc.getElementById('rawHtml').value;
  h.click(doc.getElementById('htmlModalClose'));
  files['warn.txt'] = doc.getElementById('warn').textContent;
  if (id.endsWith('--default')) {
    files['form.html'] = doc.querySelector('.form-panel').outerHTML;
    files['form-values.json'] = JSON.stringify(formValues(doc), null, 2) + '\n';
  } else {
    files['preview.html'] = doc.getElementById('preview').getAttribute('srcdoc') || '';
  }
  if (id === PARTNER_ID) {
    h.click(doc.getElementById('copyBtn'));
    await settle(300);
    files['linkreport.html'] = doc.getElementById('linkReportBody').innerHTML + '\n' + doc.getElementById('linkReportMeta').textContent;
  }
  return { id, files };
}

async function runHarness() {
  const app = await loadApp();
  const { doc, win } = app;
  // The harness is lazily import()ed on the first Ctrl+Shift+T; record that it was not fetched before the keypress.
  const harnessPreloaded = win.performance.getEntriesByType('resource').some(e => /\/js\/dev\/harness\.js(?:[?#]|$)/.test(e.name));
  doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'T', ctrlKey: true, shiftKey: true, bubbles: true }));
  const rows = () => Array.from(doc.querySelectorAll('#testHarnessBody .harness-row'));
  // A skipped row is a FAIL-class row whose badge (current harness) or Result cell (the <code> in the '.harness-field'
  // whose <strong> is 'Result:'; older harness copies) starts with SKIPPED.
  const resultText = r => {
    for (const f of r.querySelectorAll('.harness-field')) {
      const st = f.querySelector('strong');
      if (st && /^\s*Result:/.test(st.textContent)) return (f.querySelector('code') || {}).textContent || '';
    }
    return '';
  };
  const badgeText = r => (r.querySelector('.harness-badge') || {}).textContent || '';
  // The Result-cell test stays only as a fallback so older harness copies (a bundle not yet refreshed) still settle.
  const skipped = r => r.classList.contains('fail') && (/^\s*SKIPPED/.test(badgeText(r)) || /^\s*SKIPPED/.test(resultText(r)));
  const rowLabel = r => ((r.querySelector('.harness-row-label > span:first-child') || r.querySelector('.harness-row-label') || r).textContent || '');
  let last = -1, stable = 0, settled = false;
  for (let t = 0; t < 120; t++) {
    await sleep(500);
    const rs = rows();
    stable = rs.length === last ? stable + 1 : 0;
    last = rs.length;
    const labels = rs.map(rowLabel);
    if (stable >= 6 && (labels.some(l => l.includes(' -> ')) || rs.some(skipped))) { settled = true; break; }
  }
  const rs = rows();
  const res = { harnessPreloaded, settled, total: rs.length, pass: 0, fail: 0, skip: 0, failing: [], skipped: [] };
  for (const r of rs) {
    const label = rowLabel(r).trim().slice(0, 200);
    if (skipped(r)) { res.skip++; res.skipped.push(label); }
    else if (r.classList.contains('fail')) { res.fail++; res.failing.push(label); }
    else res.pass++;
  }
  return res;
}

function emit(status, payload, error) {
  out.setAttribute('data-status', status);
  if (error) out.setAttribute('data-error', error);
  if (payload !== undefined) {
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    out.textContent = btoa(bin);
  }
}

(async () => {
  try {
    if (mode === 'list') emit('done', await listCases());
    else if (mode === 'capture') {
      const ids = (params.get('cases') || '').split(',').filter(Boolean);
      const results = [], errors = [];
      for (const id of ids) {
        try { results.push(await captureCase(id)); }
        catch (e) { errors.push({ id, message: String((e && e.message) || e) }); }
      }
      emit('done', { results, errors });
    } else if (mode === 'harness') emit('done', await runHarness());
    else emit('error', undefined, 'unknown mode: ' + mode);
  } catch (e) {
    emit('error', undefined, String((e && e.message) || e));
  }
})();
