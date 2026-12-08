// Pure tenant / type grouping for the brand templates. The templates map and the
// tenants table are passed in as arguments, so this module imports nothing and can be
// loaded by node tests. Its production callers are the Tenant and Template pickers in
// js/editor.js and templateFormLayout() there (isTransactionalTemplate).

export const TEMPLATE_TYPES = ['Promotional', 'Turn Down', 'Referral', 'Newsletter', 'Transactional'];
export const TEMPLATE_LANGS = ['ENG', 'ESP'];
export const TENANT_STORAGE_KEY = 'emailBuilder.lastTenant';

// A Transactional entry is case mail to a signed client: no Gmail Promo annotation,
// no unsubscribe link and no advertising copy. templateFormLayout() hides the Gmail
// Promo segment for it, which also keeps buildPromoJsonLd() from emitting JSON-LD.
export function isTransactionalTemplate(tpl) {
  return !!tpl && tpl.type === 'Transactional';
}

function hasOwn(obj, key) {
  return obj != null && typeof key === 'string' && Object.hasOwn(obj, key);
}

function isValidEntry(tpl, tenants) {
  return !!tpl
    && hasOwn(tenants, tpl.tenant)
    && TEMPLATE_LANGS.includes(tpl.lang)
    && TEMPLATE_TYPES.includes(tpl.type);
}

export function validateTemplateMeta(templates, tenants) {
  const problems = [];
  const seen = new Set();
  for (const [key, tpl] of Object.entries(templates)) {
    if (!tpl || typeof tpl.tenant !== 'string' || !tpl.tenant) {
      problems.push({ key, problem: 'missing tenant' });
    } else if (!hasOwn(tenants, tpl.tenant)) {
      problems.push({ key, problem: `unknown tenant "${tpl.tenant}"` });
    } else {
      seen.add(tpl.tenant);
    }
    if (!tpl || !TEMPLATE_LANGS.includes(tpl.lang)) {
      problems.push({ key, problem: `invalid lang "${tpl && tpl.lang}"` });
    }
    if (!tpl || !TEMPLATE_TYPES.includes(tpl.type)) {
      problems.push({ key, problem: `invalid type "${tpl && tpl.type}"` });
    }
  }
  for (const id of Object.keys(tenants)) {
    if (!seen.has(id)) problems.push({ key: id, problem: 'tenant has no templates' });
  }
  return problems;
}

export function templateLabel(tpl, tenant) {
  const canonical = `${tenant.name} (${tenant.abbr})`;
  const label = String(tpl.name)
    .split(' - ')
    .filter((seg) => seg !== canonical && seg !== tpl.lang)
    .join(' - ');
  return label || tpl.name;
}

export function listTenants(templates, tenants) {
  const counts = {};
  for (const tpl of Object.values(templates)) {
    if (isValidEntry(tpl, tenants)) counts[tpl.tenant] = (counts[tpl.tenant] || 0) + 1;
  }
  return Object.entries(tenants)
    .filter(([id]) => counts[id] > 0)
    .map(([id, t]) => ({
      id,
      name: t.name,
      abbr: t.abbr,
      color: t.color,
      textColor: t.textColor || '#ffffff',
      spanishLine: t.spanishLine ?? null,
      count: counts[id]
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function tenantTemplateGroups(templates, tenants, tenantId) {
  if (!hasOwn(tenants, tenantId)) return [];
  const tenant = tenants[tenantId];
  const byType = new Map(TEMPLATE_TYPES.map((t) => [t, []]));
  for (const [key, tpl] of Object.entries(templates)) {
    if (!isValidEntry(tpl, tenants) || tpl.tenant !== tenantId) continue;
    byType.get(tpl.type).push({ key, name: tpl.name, label: templateLabel(tpl, tenant), lang: tpl.lang });
  }
  const groups = [];
  for (const type of TEMPLATE_TYPES) {
    const rows = byType.get(type);
    if (!rows.length) continue;
    rows.sort((a, b) =>
      (TEMPLATE_LANGS.indexOf(a.lang) - TEMPLATE_LANGS.indexOf(b.lang)) || a.label.localeCompare(b.label));
    groups.push({ type, rows });
  }
  return groups;
}

export function firstTemplateKey(templates, tenants, tenantId) {
  const groups = tenantTemplateGroups(templates, tenants, tenantId);
  return groups.length ? groups[0].rows[0].key : null;
}

export function filterTemplateGroups(groups, query, lang) {
  const q = String(query || '').trim().toLowerCase();
  const out = [];
  for (const group of groups) {
    const rows = group.rows.filter((row) =>
      (lang === 'ENG' || lang === 'ESP' ? row.lang === lang : true)
      && `${row.label} ${row.lang}`.toLowerCase().includes(q));
    if (rows.length) out.push({ ...group, rows });
  }
  return out;
}

export function filterTenants(list, query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return list;
  return list.filter((t) => t.name.toLowerCase().includes(q) || t.abbr.toLowerCase().includes(q));
}

export function resolveStoredTenant(stored, list) {
  if (typeof stored !== 'string' || !stored) return null;
  return list.some((t) => t.id === stored) ? stored : null;
}

export function tenantOfTemplate(templates, key) {
  return hasOwn(templates, key) ? (templates[key]?.tenant ?? null) : null;
}
