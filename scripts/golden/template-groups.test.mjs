// Tests for js/template-groups.js and the tenant/lang/type keys in js/templates.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { templates, tenants } from '../../js/templates.js';
import {
  TEMPLATE_TYPES, TEMPLATE_LANGS, TENANT_STORAGE_KEY, validateTemplateMeta, templateLabel, listTenants,
  tenantTemplateGroups, firstTemplateKey, filterTemplateGroups, filterTenants, resolveStoredTenant, tenantOfTemplate,
} from '../../js/template-groups.js';

const MAP = `postmanLaw PL ENG Promotional
postmanLawTransactional PL ENG Transactional
nationalDisabilityCenter ND ENG Promotional
nationalDisabilityCenterV2 ND ENG Promotional
nationalDisabilityCenterTransactional ND ENG Transactional
ndcWkReferral WK ENG Referral
nationalDisabilityCenterTurnDown ND ENG Turn Down
nationalDisabilityCenterTurnDownEs ND ESP Turn Down
kellerPostman KP ENG Transactional
kellerPostmanLead KP ENG Promotional
kpSweetJamesReferral KP ENG Referral
kellerPostmanTurnDown KP ENG Turn Down
kellerPostmanTurnDownEs KP ESP Turn Down
wettermarkKeith WK ENG Promotional
wettermarkKeithV2 WK ENG Promotional
wettermarkKeithV2Es WK ESP Promotional
wettermarkKeithTransactional WK ENG Transactional
wettermarkKeithTurnDown WK ENG Turn Down
wettermarkKeithTurnDownEs WK ESP Turn Down
nationalJusticeCenter NJC ENG Promotional
nationalJusticeCenterTransactional NJC ENG Transactional
parrishDevaughn PDV ENG Promotional
parrishDevaughnEs PDV ESP Promotional
parrishDevaughnTransactional PDV ENG Transactional
parrishDevaughnTransactionalEs PDV ESP Transactional
parrishDevaughnTurnDown PDV ENG Turn Down
parrishDevaughnTurnDownEs PDV ESP Turn Down
kechesLead KLG ENG Promotional
kechesLeadEs KLG ESP Promotional
kechesLeadEsV2 KLG ESP Promotional
kechesTransactional KLG ENG Transactional
kechesTransactionalEs KLG ESP Transactional
kechesTurnDown KLG ENG Turn Down
kechesTurnDownEs KLG ESP Turn Down
lernerRowe LR ENG Promotional
lernerRoweEs LR ESP Promotional
lernerRoweV2 LR ENG Promotional
lernerRoweTransactional LR ENG Transactional
lernerRoweTransactionalEs LR ESP Transactional
lernerRoweTurnDown LR ENG Turn Down
lernerRoweTurnDownEs LR ESP Turn Down
lrNationalAdvocatesReferral LR ENG Referral
lernerRoweNewsletter LR ENG Newsletter
sweeneyMerrigan SM ENG Promotional
sweeneyMerriganEs SM ESP Promotional
sweeneyMerriganTransactional SM ENG Transactional
sweeneyMerriganTransactionalEs SM ESP Transactional
sweeneyMerriganTurnDown SM ENG Turn Down
sweeneyMerriganTurnDownEs SM ESP Turn Down
sweetJames SJ ENG Promotional
sweetJamesEs SJ ESP Promotional
sweetJamesTransactional SJ ENG Transactional
sweetJamesTransactionalEs SJ ESP Transactional
sweetJamesTurnDown SJ ENG Turn Down
sweetJamesTurnDownEs SJ ESP Turn Down`.split('\n').map((l) => {
  const [key, tenant, lang, ...t] = l.split(' ');
  return { key, tenant, lang, type: t.join(' ') };
});

const allGroups = () => listTenants(templates, tenants).flatMap((t) => tenantTemplateGroups(templates, tenants, t.id));
const rowKeys = (groups, type) => groups.find((g) => g.type === type).rows.map((r) => r.key);

test('constants', () => {
  assert.deepEqual(TEMPLATE_TYPES, ['Promotional', 'Turn Down', 'Referral', 'Newsletter', 'Transactional']);
  assert.deepEqual(TEMPLATE_LANGS, ['ENG', 'ESP']);
  assert.equal(TENANT_STORAGE_KEY, 'emailBuilder.lastTenant');
});

test('metadata: valid and matches the mapping table', () => {
  assert.deepEqual(validateTemplateMeta(templates, tenants), []);
  assert.equal(MAP.length, 55);
  assert.equal(Object.keys(templates).length, 55);
  for (const m of MAP) {
    const t = templates[m.key];
    assert.equal(t.tenant, m.tenant, m.key);
    assert.equal(t.lang, m.lang, m.key);
    assert.equal(t.type, m.type, m.key);
    assert.ok(t.name.includes(` - ${t.lang} - ${t.type}`), m.key);
    if (!['ndcWkReferral', 'lrNationalAdvocatesReferral'].includes(m.key)) {
      const ten = tenants[t.tenant];
      assert.ok(t.name.startsWith(`${ten.name} (${ten.abbr}) - `), m.key);
    }
  }
});

test('validateTemplateMeta reports problems', () => {
  const bad = { a: { tenant: 'X', lang: 'ENG', type: 'Promotional' }, b: { lang: 'FR', type: 'Nope' } };
  const p = validateTemplateMeta(bad, { Y: { name: 'Y', abbr: 'Y' } });
  assert.ok(p.some((x) => x.key === 'a' && /unknown tenant/.test(x.problem)));
  assert.ok(p.some((x) => x.key === 'b' && /missing tenant/.test(x.problem)));
  assert.ok(p.some((x) => x.key === 'b' && /lang/.test(x.problem)));
  assert.ok(p.some((x) => x.key === 'b' && /type/.test(x.problem)));
  assert.ok(p.some((x) => x.key === 'Y' && x.problem === 'tenant has no templates'));
});

test('WK / ND decision', () => {
  assert.equal(templates.ndcWkReferral.tenant, 'WK');
  const wk = tenantTemplateGroups(templates, tenants, 'WK').flatMap((g) => g.rows.map((r) => r.key));
  const nd = tenantTemplateGroups(templates, tenants, 'ND').flatMap((g) => g.rows.map((r) => r.key));
  assert.ok(wk.includes('ndcWkReferral'));
  assert.ok(!nd.includes('ndcWkReferral'));
  assert.equal(tenantOfTemplate(templates, 'ndcWkReferral'), 'WK');
});

test('coverage and counts', () => {
  const list = listTenants(templates, tenants);
  assert.equal(list.length, 10);
  assert.deepEqual(list.map((t) => t.name), [...list.map((t) => t.name)].sort((a, b) => a.localeCompare(b)));
  assert.equal(list.reduce((n, t) => n + t.count, 0), Object.keys(templates).length);
  assert.equal(list.find((t) => t.id === 'WK').count, 7);
  assert.equal(list.find((t) => t.id === 'ND').count, 5);
  assert.equal(list.find((t) => t.id === 'SJ').count, 6);
  assert.equal(list.find((t) => t.id === 'KP').count, 5);
  const keys = allGroups().flatMap((g) => g.rows.map((r) => r.key));
  assert.equal(new Set(keys).size, keys.length);
  assert.deepEqual(new Set(keys), new Set(Object.keys(templates)));
});

test('ordering', () => {
  const first = { KLG: 'kechesLead', KP: 'kellerPostmanLead', LR: 'lernerRowe', ND: 'nationalDisabilityCenter',
    NJC: 'nationalJusticeCenter', PDV: 'parrishDevaughn', PL: 'postmanLaw', SJ: 'sweetJames',
    SM: 'sweeneyMerrigan', WK: 'wettermarkKeith' };
  for (const [id, key] of Object.entries(first)) assert.equal(firstTemplateKey(templates, tenants, id), key, id);
  assert.equal(firstTemplateKey(templates, tenants, 'nope'), null);
  assert.deepEqual(tenantTemplateGroups(templates, tenants, 'KP').map((g) => g.type),
    ['Promotional', 'Turn Down', 'Referral', 'Transactional']);
  assert.deepEqual(rowKeys(tenantTemplateGroups(templates, tenants, 'LR'), 'Promotional'),
    ['lernerRowe', 'lernerRoweV2', 'lernerRoweEs']);
  assert.deepEqual(rowKeys(tenantTemplateGroups(templates, tenants, 'LR'), 'Referral'),
    ['lrNationalAdvocatesReferral']);
  assert.deepEqual(rowKeys(tenantTemplateGroups(templates, tenants, 'WK'), 'Promotional'),
    ['wettermarkKeith', 'wettermarkKeithV2', 'wettermarkKeithV2Es']);
  assert.deepEqual(rowKeys(tenantTemplateGroups(templates, tenants, 'ND'), 'Promotional'),
    ['nationalDisabilityCenter', 'nationalDisabilityCenterV2']);
  assert.deepEqual(rowKeys(tenantTemplateGroups(templates, tenants, 'KLG'), 'Promotional'),
    ['kechesLead', 'kechesLeadEs', 'kechesLeadEsV2']);
});

test('templateLabel', () => {
  const label = (k) => templateLabel(templates[k], tenants[templates[k].tenant]);
  assert.equal(label('lernerRoweV2'), 'Promotional v2');
  assert.equal(label('nationalDisabilityCenterV2'), 'Promotional v2');
  assert.equal(label('wettermarkKeithTurnDownEs'), 'Turn Down');
  assert.equal(label('ndcWkReferral'), 'ND WK - Referral');
  assert.equal(label('lrNationalAdvocatesReferral'), 'LR NA - Referral');
  assert.equal(templateLabel({ name: 'ENG', lang: 'ENG' }, tenants.WK), 'ENG');
});

test('filters', () => {
  const nd = tenantTemplateGroups(templates, tenants, 'ND');
  const esp = filterTemplateGroups(nd, '', 'ESP');
  assert.equal(esp.length, 1);
  assert.equal(esp[0].type, 'Turn Down');
  assert.deepEqual(esp[0].rows.map((r) => r.key), ['nationalDisabilityCenterTurnDownEs']);
  assert.deepEqual(filterTemplateGroups(nd, 'zzz', 'all'), []);
  assert.deepEqual(filterTemplateGroups(nd, 'TURN', 'all').map((g) => g.type), ['Turn Down']);
  assert.equal(nd.flatMap((g) => g.rows).length, 5);
  const list = listTenants(templates, tenants);
  assert.deepEqual(filterTenants(list, 'lerner').map((t) => t.id), ['LR']);
  assert.deepEqual(filterTenants(list, 'klg').map((t) => t.id), ['KLG']);
  assert.equal(filterTenants(list, '').length, 10);
  assert.equal(filterTenants(list, '   ').length, 10);
});

test('resolveStoredTenant', () => {
  const list = listTenants(templates, tenants);
  assert.equal(resolveStoredTenant('LR', list), 'LR');
  for (const v of [null, '', 'XX', '__proto__', undefined, 5]) assert.equal(resolveStoredTenant(v, list), null);
  assert.equal(tenantOfTemplate(templates, '__proto__'), null);
  assert.equal(tenantOfTemplate(templates, 'nope'), null);
});

function lum(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test('tenants table', () => {
  assert.deepEqual(Object.keys(tenants).sort(), ['KLG', 'KP', 'LR', 'ND', 'NJC', 'PDV', 'PL', 'SJ', 'SM', 'WK']);
  const lines = { LR: '(520) 357-9776', KLG: '(508) 715-8819', PDV: '(405) 877-5533' };
  for (const [id, t] of Object.entries(tenants)) {
    assert.match(t.color, /^#[0-9a-fA-F]{6}$/, id);
    if (t.textColor) assert.match(t.textColor, /^#[0-9a-fA-F]{6}$/, id);
    assert.ok(contrast(t.color, t.textColor || '#ffffff') >= 3, id);
    assert.equal(t.spanishLine, lines[id] ?? null, id);
  }
});

const digitsOf = (s) => s.replace(/\D/g, '');
const phonesIn = (t) => (JSON.stringify(t).match(/\(?\d{3}\)?[ -.]?\d{3}[-.]\d{4}/g) || []).map(digitsOf);

test('spanishLine matches the phone used by the tenant\'s ESP templates', () => {
  const seen = new Set();
  for (const [key, t] of Object.entries(templates)) {
    if (t.lang !== 'ESP') continue;
    const line = tenants[t.tenant].spanishLine;
    const phones = phonesIn(t);
    if (line) {
      // some ESP layouts carry no phone field at all (e.g. parrishDevaughnEs)
      if (phones.length) seen.add(t.tenant + ':phone');
      assert.ok(phones.every((p) => p === digitsOf(line)), `${key}: ${phones} vs ${line}`);
    } else {
      // No Spanish line: the ESP template must not use any other tenant's Spanish line.
      const others = Object.values(tenants).map((x) => x.spanishLine).filter(Boolean).map(digitsOf);
      assert.ok(phones.every((p) => !others.includes(p)), key);
    }
  }
  for (const [id, t] of Object.entries(tenants)) if (t.spanishLine) assert.ok(seen.has(id + ':phone'), id);
});
