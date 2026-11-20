// Settings drawer: a section registry plus a small DOM factory. No imports and no
// browser globals at evaluation, so it loads under Node. Every string that reaches
// the DOM goes through createElement/textContent, never innerHTML.

export const SETTINGS_EMPTY_TEXT = 'No settings yet.';

const SECTION_ID_PATTERN = /^[a-z][A-Za-z0-9]*$/;
const SECTION_FAILED_TEXT = 'This section could not be shown. Close Settings and open it again; if it keeps happening, reload the page.';

export function createSectionRegistry() {
  const sections = [];
  return {
    register(def) {
      if (!def || typeof def.id !== 'string' || !SECTION_ID_PATTERN.test(def.id)) {
        throw new Error('Settings section id must start with a lowercase letter and contain only letters and digits.');
      }
      if (sections.some(s => s.id === def.id)) {
        throw new Error('Settings section "' + def.id + '" is already registered.');
      }
      if (typeof def.title !== 'string' || !def.title.trim()) {
        throw new Error('Settings section "' + def.id + '" needs a title.');
      }
      if (typeof def.render !== 'function') {
        throw new Error('Settings section "' + def.id + '" needs a render function.');
      }
      sections.push(Object.freeze({ id: def.id, title: def.title, render: def.render }));
    },
    list() { return sections.slice(); },
    get(id) { return sections.find(s => s.id === id); },
    size() { return sections.length; },
  };
}

export function createSettingsPanel({ overlay, body, closeButton, doc }) {
  const registry = createSectionRegistry();
  let returnTarget = null;

  function open(sectionId) {
    if (!overlay.classList.contains('visible')) returnTarget = doc.activeElement || null;
    body.textContent = '';
    const defs = registry.list();
    let focusTarget = null;
    if (defs.length === 0) {
      const p = doc.createElement('p');
      p.className = 'settings-empty';
      p.textContent = SETTINGS_EMPTY_TEXT;
      body.appendChild(p);
    } else {
      for (const def of defs) {
        const section = doc.createElement('section');
        section.className = 'settings-section';
        section.id = 'settingsSection-' + def.id;
        section.setAttribute('aria-labelledby', 'settingsSection-' + def.id + '-title');
        const h = doc.createElement('h3');
        h.className = 'settings-section-title';
        h.id = 'settingsSection-' + def.id + '-title';
        h.setAttribute('tabindex', '-1');
        h.textContent = def.title;
        const content = doc.createElement('div');
        content.className = 'settings-section-content';
        section.append(h, content);
        body.appendChild(section);
        try {
          def.render(content);
        } catch (e) {
          content.textContent = SECTION_FAILED_TEXT;
          console.warn('Settings section failed:', def.id, e);
        }
        if (def.id === sectionId) focusTarget = h;
      }
    }
    overlay.classList.add('visible');
    (focusTarget || closeButton).focus();
  }

  function close() {
    overlay.classList.remove('visible');
    body.textContent = '';
    const target = returnTarget;
    returnTarget = null;
    if (target && target.isConnected && typeof target.focus === 'function') target.focus();
  }

  return {
    registerSection(def) { registry.register(def); },
    open,
    close,
    isOpen() { return overlay.classList.contains('visible'); },
    sectionIds() { return registry.list().map(s => s.id); },
  };
}
