/* Ayengee Labs — Zero-Build Multi-Language Engine (11 Languages) + Globe Switcher */
(function () {
  var STORAGE_KEY = 'ayengee-lang';
  var DEFAULT_LANG = 'en';

  var LANGUAGES = [
    { code: 'en', native: 'English', english: 'English', short: 'EN' },
    { code: 'de', native: 'Deutsch', english: 'German', short: 'DE' },
    { code: 'fr', native: 'Français', english: 'French', short: 'FR' },
    { code: 'es', native: 'Español', english: 'Spanish', short: 'ES' },
    { code: 'it', native: 'Italiano', english: 'Italian', short: 'IT' },
    { code: 'ja', native: '日本語', english: 'Japanese', short: 'JA' },
    { code: 'ko', native: '한국어', english: 'Korean', short: 'KO' },
    { code: 'zh', native: '简体中文', english: 'Chinese', short: 'ZH' },
    { code: 'ru', native: 'Русский', english: 'Russian', short: 'RU' },
    { code: 'pt', native: 'Português', english: 'Portuguese', short: 'PT' },
    { code: 'hi', native: 'हिन्दी', english: 'Hindi', short: 'HI' }
  ];

  var VALID_CODES = new Set(LANGUAGES.map(function (l) { return l.code; }));
  var cache = {};
  var originals = new WeakMap();
  var origMeta = { title: document.title, description: '' };
  var currentLang = DEFAULT_LANG;
  var currentDict = null;

  var descTag = document.querySelector('meta[name="description"]');
  if (descTag) origMeta.description = descTag.getAttribute('content') || '';

  function getLangFromURL() {
    try {
      var params = new URLSearchParams(window.location.search);
      var q = (params.get('lang') || '').toLowerCase().slice(0, 2);
      return VALID_CODES.has(q) ? q : null;
    } catch (e) {
      return null;
    }
  }

  function getSavedLang() {
    var fromURL = getLangFromURL();
    if (fromURL) return fromURL;
    try {
      var saved = (localStorage.getItem(STORAGE_KEY) || '').toLowerCase();
      return VALID_CODES.has(saved) ? saved : DEFAULT_LANG;
    } catch (e) {
      return DEFAULT_LANG;
    }
  }

  function loadDict(lang) {
    if (cache[lang]) return Promise.resolve(cache[lang]);
    return fetch('/assets/i18n/' + lang + '.json')
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (json) {
        cache[lang] = json;
        return json;
      });
  }

  function snapshotOriginal(el, mode) {
    if (!originals.has(el)) {
      originals.set(el, mode === 'html' ? el.innerHTML : el.textContent);
    }
    return originals.get(el);
  }

  function applyDictToDOM(lang, dict) {
    currentLang = lang;
    currentDict = dict;
    document.documentElement.setAttribute('lang', lang);

    // Apply plain-text nodes
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var orig = snapshotOriginal(el, 'text');
      if (lang === DEFAULT_LANG) {
        el.textContent = (dict && dict[key]) ? dict[key] : orig;
      } else {
        el.textContent = (dict && dict[key]) ? dict[key] : orig;
      }
    });

    // Apply inline-HTML nodes
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-html');
      var orig = snapshotOriginal(el, 'html');
      el.innerHTML = (dict && dict[key]) ? dict[key] : orig;
    });

    // Apply page meta title/description if keyed
    var titleKey = document.documentElement.getAttribute('data-i18n-title');
    if (titleKey) {
      document.title = (dict && dict[titleKey]) ? dict[titleKey] : origMeta.title;
    }
    var descKey = document.documentElement.getAttribute('data-i18n-desc');
    if (descKey && descTag) {
      descTag.setAttribute('content', (dict && dict[descKey]) ? dict[descKey] : origMeta.description);
    }

    // Show/hide legal translation disclaimer banner on non-English pages
    document.querySelectorAll('[data-legal-notice]').forEach(function (banner) {
      if (lang === DEFAULT_LANG) {
        banner.classList.add('hidden');
      } else {
        var msg = (dict && dict['legal.translationNotice']) ||
          'This translation is provided for convenience. In the event of any discrepancy, the English version governs.';
        banner.textContent = msg;
        banner.classList.remove('hidden');
      }
    });

    // Update switcher button UI & active checkmark
    var meta = LANGUAGES.find(function (l) { return l.code === lang; }) || LANGUAGES[0];
    document.querySelectorAll('[data-lang-label-short]').forEach(function (el) {
      el.textContent = meta.short;
    });
    document.querySelectorAll('[data-lang-label-full]').forEach(function (el) {
      el.textContent = meta.native;
    });
    document.querySelectorAll('[data-lang-heading]').forEach(function (el) {
      el.textContent = (dict && dict['lang.menuTitle']) || 'Language';
    });
    document.querySelectorAll('[data-lang-option]').forEach(function (btn) {
      var active = btn.getAttribute('data-lang-option') === lang;
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
      var check = btn.querySelector('[data-lang-check]');
      if (check) check.classList.toggle('hidden', !active);
    });

    // Notify theme switcher and listeners
    try {
      window.dispatchEvent(new CustomEvent('ayengee:langchange', { detail: { lang: lang } }));
    } catch (e) {}
  }

  function setLang(lang, persist) {
    var next = VALID_CODES.has(lang) ? lang : DEFAULT_LANG;
    if (persist !== false) {
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch (e) {}
    }

    // Fast path for English with no dict loaded yet
    if (next === DEFAULT_LANG && !cache.en) {
      applyDictToDOM(DEFAULT_LANG, null);
      return Promise.resolve();
    }

    return loadDict(next)
      .then(function (dict) {
        applyDictToDOM(next, dict);
      })
      .catch(function () {
        // Graceful fallback to original English DOM on offline/file:// error
        applyDictToDOM(DEFAULT_LANG, cache.en || null);
      });
  }

  function buildSwitcherHTML() {
    var optionsHTML = LANGUAGES.map(function (l) {
      return (
        '<button type="button" role="menuitemradio" aria-checked="false" data-lang-option="' + l.code + '" ' +
        'class="theme-option-btn w-full flex items-center justify-between px-3 py-2 min-h-[42px] rounded-xl text-left text-xs cursor-pointer">' +
          '<div class="flex items-center gap-2.5">' +
            '<span class="w-7 text-[10px] font-mono font-semibold text-center px-1 py-0.5 rounded chip-neutral flex-shrink-0">' + l.short + '</span>' +
            '<div>' +
              '<div class="font-semibold leading-tight">' + l.native + '</div>' +
              '<div class="text-[10px] text-t-muted leading-tight mt-0.5">' + l.english + '</div>' +
            '</div>' +
          '</div>' +
          '<span data-lang-check class="text-brand font-bold hidden ml-2">&#10003;</span>' +
        '</button>'
      );
    }).join('');

    return (
      '<div class="relative inline-block" data-lang-switcher-root>' +
        '<button type="button" data-lang-toggle aria-haspopup="menu" aria-expanded="false" aria-label="Change language" ' +
        'class="theme-switcher-btn inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap">' +
          '<svg class="w-3.5 h-3.5 text-brand flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">' +
            '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 21a9 9 0 100-18 9 9 0 000 18z"></path>' +
            '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M3.6 9h16.8M3.6 15h16.8M12 3a14.5 14.5 0 014 9 14.5 14.5 0 01-4 9 14.5 14.5 0 01-4-9 14.5 14.5 0 014-9z"></path>' +
          '</svg>' +
          '<span class="sm:hidden font-mono text-[11px]" data-lang-label-short>EN</span>' +
          '<span class="hidden sm:inline" data-lang-label-full>English</span>' +
          '<svg class="w-3 h-3 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">' +
            '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>' +
          '</svg>' +
        '</button>' +
        '<div role="menu" data-lang-menu class="lang-dropdown-panel hidden absolute right-0 mt-2 w-[min(16rem,calc(100vw-2rem))] rounded-2xl p-2 z-50">' +
          '<div data-lang-heading class="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-t-muted">Language</div>' +
          optionsHTML +
        '</div>' +
      '</div>'
    );
  }

  function closeAllMenus() {
    document.querySelectorAll('[data-lang-menu]').forEach(function (menu) {
      menu.classList.add('hidden');
    });
    document.querySelectorAll('[data-lang-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-expanded', 'false');
    });
  }

  function mountSwitchers() {
    document.querySelectorAll('[data-lang-switcher]').forEach(function (slot) {
      if (slot.getAttribute('data-mounted') === 'true') return;
      slot.innerHTML = buildSwitcherHTML();
      slot.setAttribute('data-mounted', 'true');

      var toggle = slot.querySelector('[data-lang-toggle]');
      var menu = slot.querySelector('[data-lang-menu]');

      toggle.addEventListener('click', function (e) {
        e.stopPropagation();
        var isHidden = menu.classList.contains('hidden');
        closeAllMenus();
        if (isHidden) {
          document.querySelectorAll('[data-theme-menu]').forEach(function (m) { m.classList.add('hidden'); });
          document.querySelectorAll('[data-theme-toggle]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
          menu.classList.remove('hidden');
          toggle.setAttribute('aria-expanded', 'true');
        }
      });

      slot.querySelectorAll('[data-lang-option]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          setLang(btn.getAttribute('data-lang-option'), true);
          closeAllMenus();
        });
      });
    });

    var initial = getSavedLang();
    if (getLangFromURL()) {
      try { localStorage.setItem(STORAGE_KEY, initial); } catch (e) {}
    }
    setLang(initial, false);
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('[data-lang-switcher-root]')) {
      closeAllMenus();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeAllMenus();
  });

  window.AyengeeI18n = {
    set: setLang,
    get: function () { return currentLang; },
    getDict: function () { return currentDict; },
    languages: LANGUAGES
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountSwitchers);
  } else {
    mountSwitchers();
  }
})();
