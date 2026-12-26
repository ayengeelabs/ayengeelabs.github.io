/* Ayengee Labs — Shared 4-Mood Theme Switcher Controller */
(function () {
  const STORAGE_KEY = 'ayengee-theme';
  const THEMES = [
    { id: 'warm-slate', label: 'Warm Slate & Oatmeal', short: 'Warm Slate', desc: 'Default Light Mode', swatch: '#F8F9FA', ring: '#CBD5E1' },
    { id: 'cool-frost', label: 'Minimalist Cool Frost', short: 'Cool Frost', desc: 'Nordic Ice Light', swatch: '#F0F4F8', ring: '#93C5FD' },
    { id: 'editorial-sand', label: 'Warm Editorial Sand', short: 'Editorial Sand', desc: 'Warm Linen Light', swatch: '#FAF7F2', ring: '#D6D3D1' },
    { id: 'midnight-obsidian', label: 'Midnight Obsidian', short: 'Midnight', desc: 'Dark Mode', swatch: '#0B0D13', ring: '#475569' }
  ];

  const DEFAULT_THEME = 'warm-slate';
  const VALID_IDS = new Set(THEMES.map(function (t) { return t.id; }));

  function getSavedTheme() {
    try {
      var v = localStorage.getItem(STORAGE_KEY);
      if (v === 'default') return DEFAULT_THEME;
      return VALID_IDS.has(v) ? v : DEFAULT_THEME;
    } catch (e) {
      return DEFAULT_THEME;
    }
  }

  function getTranslatedThemeMeta(t) {
    var dict = window.AyengeeI18n && window.AyengeeI18n.getDict ? window.AyengeeI18n.getDict() : null;
    if (!dict) return t;
    return {
      id: t.id,
      label: dict['theme.' + t.id + '.label'] || t.label,
      short: dict['theme.' + t.id + '.short'] || t.short,
      desc: dict['theme.' + t.id + '.desc'] || t.desc,
      swatch: t.swatch,
      ring: t.ring
    };
  }

  function applyTheme(themeId) {
    var next = VALID_IDS.has(themeId) ? themeId : DEFAULT_THEME;
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (e) {}

    // Update every mounted switcher UI on the page
    var rawMeta = THEMES.find(function (t) { return t.id === next; }) || THEMES[0];
    var themeMeta = getTranslatedThemeMeta(rawMeta);
    document.querySelectorAll('[data-theme-label]').forEach(function (el) {
      el.textContent = themeMeta.short;
    });
    document.querySelectorAll('[data-theme-swatch-current]').forEach(function (el) {
      el.style.backgroundColor = themeMeta.swatch;
      el.style.borderColor = themeMeta.ring;
    });
    document.querySelectorAll('[data-theme-heading]').forEach(function (el) {
      var dict = window.AyengeeI18n && window.AyengeeI18n.getDict ? window.AyengeeI18n.getDict() : null;
      el.textContent = (dict && dict['theme.menuTitle']) || 'Visual Mood';
    });
    document.querySelectorAll('[data-theme-option]').forEach(function (btn) {
      var id = btn.getAttribute('data-theme-option');
      var active = id === next;
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
      var check = btn.querySelector('[data-theme-check]');
      if (check) check.classList.toggle('hidden', !active);
      var meta = getTranslatedThemeMeta(THEMES.find(function (t) { return t.id === id; }) || rawMeta);
      var lEl = btn.querySelector('[data-theme-opt-label]');
      var dEl = btn.querySelector('[data-theme-opt-desc]');
      if (lEl) lEl.textContent = meta.label;
      if (dEl) dEl.textContent = meta.desc;
    });

    // Update browser chrome theme-color meta tag if present
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', themeMeta.swatch);
    }
  }

  function buildSwitcherHTML() {
    var optionsHTML = THEMES.map(function (t) {
      return (
        '<button type="button" role="menuitemradio" aria-checked="false" data-theme-option="' + t.id + '" ' +
        'class="theme-option-btn w-full flex items-center justify-between px-3 py-2.5 min-h-[44px] rounded-xl text-left text-xs cursor-pointer">' +
          '<div class="flex items-center gap-2.5">' +
            '<span class="w-4 h-4 rounded-full inline-block flex-shrink-0 border" style="background:' + t.swatch + '; border-color:' + t.ring + ';"></span>' +
            '<div>' +
              '<div data-theme-opt-label class="font-semibold leading-tight">' + t.label + '</div>' +
              '<div data-theme-opt-desc class="text-[10px] text-t-muted leading-tight mt-0.5">' + t.desc + '</div>' +
            '</div>' +
          '</div>' +
          '<span data-theme-check class="text-brand font-bold hidden ml-2">&#10003;</span>' +
        '</button>'
      );
    }).join('');

    return (
      '<div class="relative inline-block" data-theme-switcher-root>' +
        '<button type="button" data-theme-toggle aria-haspopup="menu" aria-expanded="false" aria-label="Change color theme" ' +
        'class="theme-switcher-btn inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap">' +
          '<span data-theme-swatch-current class="w-3 h-3 rounded-full border inline-block flex-shrink-0"></span>' +
          '<span class="hidden sm:inline" data-theme-label>Warm Slate</span>' +
          '<svg class="w-3.5 h-3.5 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">' +
            '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>' +
          '</svg>' +
        '</button>' +
        '<div role="menu" data-theme-menu class="theme-dropdown-panel hidden absolute right-0 mt-2 w-[min(16rem,calc(100vw-2rem))] rounded-2xl p-2 z-50">' +
          '<div data-theme-heading class="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-t-muted">Visual Mood</div>' +
          optionsHTML +
        '</div>' +
      '</div>'
    );
  }

  function closeAllMenus() {
    document.querySelectorAll('[data-theme-menu]').forEach(function (menu) {
      menu.classList.add('hidden');
    });
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-expanded', 'false');
    });
  }

  function mountSwitchers() {
    document.querySelectorAll('[data-theme-switcher]').forEach(function (slot) {
      if (slot.getAttribute('data-mounted') === 'true') return;
      slot.innerHTML = buildSwitcherHTML();
      slot.setAttribute('data-mounted', 'true');

      var toggle = slot.querySelector('[data-theme-toggle]');
      var menu = slot.querySelector('[data-theme-menu]');

      toggle.addEventListener('click', function (e) {
        e.stopPropagation();
        var isHidden = menu.classList.contains('hidden');
        closeAllMenus();
        if (isHidden) {
          menu.classList.remove('hidden');
          toggle.setAttribute('aria-expanded', 'true');
        }
      });

      slot.querySelectorAll('[data-theme-option]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          applyTheme(btn.getAttribute('data-theme-option'));
          closeAllMenus();
        });
      });
    });

    applyTheme(getSavedTheme());
  }

  // Global close handlers
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('[data-theme-switcher-root]')) {
      closeAllMenus();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeAllMenus();
  });

  // Re-apply translated theme labels whenever language changes
  window.addEventListener('ayengee:langchange', function () {
    applyTheme(getSavedTheme());
  });

  // Expose minimal API
  window.AyengeeTheme = {
    set: applyTheme,
    get: getSavedTheme,
    refreshLabels: function () { applyTheme(getSavedTheme()); },
    themes: THEMES
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountSwitchers);
  } else {
    mountSwitchers();
  }
})();
