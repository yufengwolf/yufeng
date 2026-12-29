/* =========================================================
   common.js —— yufeng 站内页面共用的语言 / 主题接力与文案绑定
   - 语言：URL ?lang= 优先 → localStorage['yf-lang'] → 默认 zh
   - 主题：主页 6 套配色 id → dark / light 明暗模式映射
   - 接力：relayUrl 先剥离已有 lang/theme 再拼接，保留 hash
   - 文案：applyI18n 统一绑定 data-i18n* 属性，t 支持 {var} 插值
   说明：外链站远程引用的 rail.js 需单文件自包含，不依赖本文件。
   ========================================================= */
(function () {
  'use strict';

  var LANG_KEY = 'yf-lang';
  var THEME_KEY = 'yf-theme';
  var THEME_MODES = {
    dark: 'dark', light: 'light',
    solar: 'light', mint: 'light',
    ocean: 'dark', rose: 'dark'
  };

  function normLang(v) {
    return v === 'en' ? 'en' : 'zh';
  }

  function saveLang(v) {
    var l = normLang(v);
    try { localStorage.setItem(LANG_KEY, l); } catch (e) {}
    return l;
  }

  function resolveLang() {
    var urlLang = null;
    try { urlLang = new URLSearchParams(location.search).get('lang'); } catch (e) {}
    if (urlLang === 'zh' || urlLang === 'en') return saveLang(urlLang);
    try {
      var saved = localStorage.getItem(LANG_KEY);
      if (saved === 'zh' || saved === 'en') return saved;
    } catch (e) {}
    return 'zh';
  }

  function themeMode(id) {
    return THEME_MODES[id] || 'dark';
  }

  function currentThemeMode() {
    var root = document.documentElement;
    var mode = root.getAttribute('data-theme-mode');
    if (mode === 'dark' || mode === 'light') return mode;
    return themeMode(root.getAttribute('data-theme'));
  }

  // 无 ?theme= 参数时回退读 localStorage['yf-theme']，都没有则用 fallback
  function resolveThemeMode(param, fallback) {
    if (param) return themeMode(param);
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    if (saved) return themeMode(saved);
    return fallback === 'dark' ? 'dark' : 'light';
  }

  function relayUrl(base, opts) {
    opts = opts || {};
    var l = opts.lang || (/^en/i.test(document.documentElement.lang || '') ? 'en' : 'zh');
    var mode = opts.theme || currentThemeMode();
    var parts = String(base).split('#');
    var hash = parts.length > 1 ? '#' + parts.slice(1).join('#') : '';
    var url = parts[0];
    url = url.replace(/([?&])lang=[^&]*&?/g, function (m, p) { return p === '?' ? '?' : ''; })
             .replace(/([?&])theme=[^&]*&?/g, function (m, p) { return p === '?' ? '?' : ''; })
             .replace(/[?&]$/, '');
    var sep = url.indexOf('?') === -1 ? '?' : '&';
    return url + sep + 'lang=' + l + '&theme=' + mode + hash;
  }

  function lookup(dict, lang, key) {
    var d = (dict && dict[lang]) || {};
    if (d[key] !== undefined) return d[key];
    var zh = (dict && dict.zh) || {};
    if (zh[key] !== undefined) return zh[key];
    return key;
  }

  function t(dict, lang, key, vars) {
    var raw = lookup(dict, lang, key);
    if (!vars) return raw;
    return String(raw).replace(/\{(\w+)\}/g, function (m, k) {
      return vars[k] === undefined ? m : String(vars[k]);
    });
  }

  function applyI18n(dict, lang, opts) {
    opts = opts || {};
    var d = (dict && (dict[lang] || dict.zh)) || {};
    var zh = (dict && dict.zh) || {};
    var get = function (key) {
      var v = d[key];
      if (v === undefined) v = zh[key];
      return v === undefined ? '' : v;
    };
    document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = get(el.getAttribute('data-i18n')); });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) { el.innerHTML = get(el.getAttribute('data-i18n-html')); });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) { el.placeholder = get(el.getAttribute('data-i18n-placeholder')); });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', get(el.getAttribute('data-i18n-aria'))); });
    document.querySelectorAll('[data-i18n-title]').forEach(function (el) { el.title = get(el.getAttribute('data-i18n-title')); });
    document.querySelectorAll('[data-i18n-alt]').forEach(function (el) { el.alt = get(el.getAttribute('data-i18n-alt')); });
    document.documentElement.lang = opts.htmlLang || (lang === 'en' ? 'en' : 'zh-CN');
    if (opts.titleKey) document.title = get(opts.titleKey);
    if (opts.descKey) {
      var meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', get(opts.descKey));
    }
    return d;
  }

  window.YufengCommon = {
    LANG_KEY: LANG_KEY,
    THEME_KEY: THEME_KEY,
    resolveLang: resolveLang,
    saveLang: saveLang,
    themeMode: themeMode,
    resolveThemeMode: resolveThemeMode,
    relayUrl: relayUrl,
    t: t,
    applyI18n: applyI18n
  };
})();
