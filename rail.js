/* ============================================================
   rail.js —— 跨站共享的侧边栏（单一来源：yufeng 仓库）
   用法：
     <link rel="stylesheet" href="https://yufeng-8x3.pages.dev/rail.css">
     <script src="https://yufeng-8x3.pages.dev/rail.js" data-current="qr-art" defer></script>
   外链站只需：① 引入上面两行；② 提供设计令牌（--bg/--text/--accent 等）；
               ③ body 预留 padding-left（rail.css 已处理）。
   当前站由 data-current 指定（yufeng / img-cropper / qr-art / raptorqr / astro-blog）。
   语言/主题从 <html lang> 与 data-theme 读取，随宿主站切换自动同步。
   ============================================================ */
(function () {
  'use strict';

  var HOME_URL = 'https://yufeng-8x3.pages.dev/';
  var SITES = [
    { id: 'yufeng', zh: '御风主页', en: 'Yufeng Home', url: HOME_URL, type: 'internal',
      icon: '<path d="M4 10.5 12 4l8 6.5"></path><path d="M6 9.5V20h12V9.5"></path>' },
    { id: 'img-cropper', zh: '多平台配图裁剪', en: 'Image Cropper', url: 'https://img-cropper-1bm.pages.dev/', type: 'external',
      icon: '<rect x="3.5" y="5" width="17" height="14" rx="2"></rect><path d="M8 9h8M8 13h5"></path>' },
    { id: 'qr-art', zh: '艺术二维码生成器', en: 'Art QR Generator', url: 'https://qr-art.pages.dev/', type: 'external',
      icon: '<rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect><path d="M14 14h3v3h-3zM20 14v2M14 20h2M19 19h2v2h-2z"></path>' },
    { id: 'raptorqr', zh: '二维码文件传输', en: 'QR File Transfer', url: 'https://raptorqr-9ve.pages.dev/', type: 'external',
      icon: '<path d="M4 12a8 8 0 0 1 13.7-5.7L20 8"></path><path d="M20 4v4h-4"></path><path d="M20 12a8 8 0 0 1-13.7 5.7L4 16"></path><path d="M4 20v-4h4"></path>' },
    { id: 'astro-solar-3d', zh: '太阳系 3D 可视化', en: 'Solar System 3D', url: 'https://astro-solar-3d.pages.dev/', type: 'external',
      icon: '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"></path>' },
    { id: 'astro-blog', zh: '星野笔记', en: 'Starry Notes', url: 'https://astro-blog-eqt.pages.dev/', type: 'external',
      icon: '<circle cx="12" cy="12" r="7"></circle><path d="M12 2v4M12 18v4M4 12h4M16 12h4M5.5 5.5l2.8 2.8M15.7 15.7l2.8 2.8M18.5 5.5l-2.8 2.8M8.3 15.7l-2.8 2.8"></path>' },
  ];

  var I18N = {
    zh: { aria: '作品导航', collapse: '收起侧栏', expand: '展开侧栏', open: '打开作品导航', home: '御风 YUFENG', ext: '外链' },
    en: { aria: 'Site navigation', collapse: 'Collapse', expand: 'Expand', open: 'Open site navigation', home: 'YUFENG', ext: 'External' },
  };
  var RAIL_KEY = 'yf-rail-collapsed';
  var EXT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"></path><path d="M8 7h9v9"></path></svg>';
  var COLLAPSE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 6l-6 6 6 6"></path><path d="M19 6l-6 6 6 6"></path></svg>';
  var MENU_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"></path></svg>';

  function lang() {
    return /^en/i.test(document.documentElement.lang || '') ? 'en' : 'zh';
  }
  function theme() {
    return document.documentElement.getAttribute('data-theme') || 'dark';
  }
  function t(key) {
    return (I18N[lang()] || I18N.zh)[key];
  }
  function relayUrl(base) {
    var parts = String(base).split('#');
    var hash = parts.length > 1 ? '#' + parts.slice(1).join('#') : '';
    var url = parts[0];
    var sep = url.indexOf('?') === -1 ? '?' : '&';
    // 去掉旧的 lang/theme 参数，避免累积
    url = url.replace(/([?&])lang=[^&]*&?/g, function (m, p) { return p === '?' ? '?' : ''; })
             .replace(/([?&])theme=[^&]*&?/g, function (m, p) { return p === '?' ? '?' : ''; })
             .replace(/[?&]$/, '');
    return url + sep + 'lang=' + lang() + '&theme=' + theme() + hash;
  }
  function currentId() {
    var s = document.currentScript;
    if (!s) {
      var list = document.querySelectorAll('script[src*="rail.js"]');
      s = list[list.length - 1];
    }
    return s ? (s.getAttribute('data-current') || '') : '';
  }
  function iconSvg(paths) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + paths + '</svg>';
  }

  // 把汉堡按钮放进宿主的顶栏槽位；SPA 里顶栏可能晚于 rail.js 渲染，
  // 因此 init 里会挂 MutationObserver 反复尝试，成功后自动断开。
  function ensureHostSlot() {
    var open = document.getElementById('yf-rail-open');
    if (!open || !open.classList.contains('rail-open-btn--fixed')) return true;
    var hostSlot = document.querySelector('.topbar-brand, .home-actions, .topbar-nav');
    if (!hostSlot) return false;
    hostSlot.insertBefore(open, hostSlot.firstChild);
    open.classList.remove('rail-open-btn--fixed');
    return true;
  }

  function ensureDom() {
    if (document.getElementById('yf-rail')) return;

    var rail = document.createElement('aside');
    rail.id = 'yf-rail';
    rail.className = 'rail';
    rail.innerHTML =
      '<a class="rail-brand" id="yf-rail-brand" href="' + HOME_URL + '" aria-label="御风 YUFENG">' +
        '<span class="mark">Y</span><span class="rail-label" id="yf-rail-brand-label"></span>' +
      '</a>' +
      '<nav class="rail-nav" id="yf-rail-nav"></nav>' +
      '<button class="rail-collapse" id="yf-rail-collapse" type="button">' + COLLAPSE_ICON +
        '<span class="rail-label" id="yf-rail-collapse-label"></span></button>';
    document.body.insertBefore(rail, document.body.firstChild);

    var scrim = document.createElement('div');
    scrim.id = 'yf-rail-scrim';
    scrim.className = 'rail-scrim';
    document.body.appendChild(scrim);

    var open = document.createElement('button');
    open.id = 'yf-rail-open';
    open.className = 'rail-open-btn rail-open-btn--fixed';
    open.type = 'button';
    open.innerHTML = MENU_ICON;
    document.body.appendChild(open);
    // 若宿主站已有顶栏槽位则复用其位置；否则保持 fixed，并由 init 的
    // MutationObserver 在 SPA 顶栏渲染出来后再移动进去。
    ensureHostSlot();
  }

  function render() {
    ensureDom();
    var nav = document.getElementById('yf-rail-nav');
    var id = currentId();
    var L = lang();

    nav.innerHTML = SITES.map(function (s) {
      var label = L === 'zh' ? s.zh : s.en;
      var ico = '<span class="rail-icon">' + iconSvg(s.icon) + '</span>';
      if (s.id === id) {
        return '<span class="rail-item is-current" aria-current="page" title="' + label + '">' + ico +
          '<span class="rail-label">' + label + '</span><span class="rail-dot" aria-hidden="true"></span></span>';
      }
      return '<a class="rail-item" data-base="' + s.url + '" href="' + relayUrl(s.url) + '" title="' + label + '">' + ico +
        '<span class="rail-label">' + label + '</span>' +
        (s.type === 'external' ? '<span class="rail-ext" aria-hidden="true">' + EXT_ICON + '</span>' : '') + '</a>';
    }).join('');

    var rail = document.getElementById('yf-rail');
    rail.setAttribute('aria-label', t('aria'));
    var brandLabel = document.getElementById('yf-rail-brand-label');
    var brand = document.getElementById('yf-rail-brand');
    brandLabel.textContent = t('home');
    brand.href = relayUrl(HOME_URL);
    brand.setAttribute('aria-label', t('home'));

    var collapsed = document.body.classList.contains('rail-collapsed');
    var collapseLabel = t(collapsed ? 'expand' : 'collapse');
    var btn = document.getElementById('yf-rail-collapse');
    btn.setAttribute('aria-label', collapseLabel);
    btn.setAttribute('aria-expanded', String(!collapsed));
    document.getElementById('yf-rail-collapse-label').textContent = collapseLabel;
    document.getElementById('yf-rail-open').setAttribute('aria-label', t('open'));
  }

  function setCollapsed(v) {
    document.body.classList.toggle('rail-collapsed', v);
    try { localStorage.setItem(RAIL_KEY, v ? '1' : '0'); } catch (e) {}
    render();
  }
  function openDrawer() {
    document.body.classList.add('rail-open');
    document.getElementById('yf-rail-scrim').hidden = false;
  }
  function closeDrawer() {
    document.body.classList.remove('rail-open');
    document.getElementById('yf-rail-scrim').hidden = true;
  }

  function bind() {
    var collapse = document.getElementById('yf-rail-collapse');
    var open = document.getElementById('yf-rail-open');
    var scrim = document.getElementById('yf-rail-scrim');
    var nav = document.getElementById('yf-rail-nav');

    collapse.addEventListener('click', function () {
      setCollapsed(!document.body.classList.contains('rail-collapsed'));
    });
    open.addEventListener('click', openDrawer);
    scrim.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a.rail-item')) closeDrawer();
    });
    // 跨站链接点击瞬间重算参数，避免宿主切换语言/主题后 href 过期
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-base]');
      if (a && a.getAttribute('data-base')) a.href = relayUrl(a.getAttribute('data-base'));
    }, true);

    // 宿主切换语言/主题后重渲染（各站都是改 <html> 属性）
    var mo = new MutationObserver(function () { render(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-theme'] });
    window.addEventListener('langchange', render);
    window.addEventListener('themechange', render);
  }

  function init() {
    var collapsed = false;
    try { collapsed = localStorage.getItem(RAIL_KEY) === '1'; } catch (e) {}
    document.body.classList.toggle('rail-collapsed', collapsed);
    render();
    bind();

    // SPA 顶栏晚于 DOMContentLoaded 渲染时，等槽位出现再把汉堡按钮移进去
    if (!ensureHostSlot() && typeof MutationObserver !== 'undefined') {
      var slotObserver = new MutationObserver(function () {
        if (ensureHostSlot()) slotObserver.disconnect();
      });
      slotObserver.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
