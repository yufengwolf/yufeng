/* ============================================================
   rail.js —— 跨站共享的侧边栏（单一来源：yufeng 仓库）
   用法：
     <link rel="stylesheet" href="https://yufeng-8x3.pages.dev/rail.css">
     <script src="https://yufeng-8x3.pages.dev/rail.js" data-current="qr-art" defer></script>
   外链站只需：① 引入上面两行；② 提供设计令牌（--bg/--text/--accent 等）；
               ③ body 预留 padding-left（rail.css 已处理）。
   当前站由 data-current 指定（yufeng / img-cropper / qr-art / raptorqr / astro-blog）。
   语言/主题从 <html lang> 与 data-theme 读取，随宿主站切换自动同步。

   ★ 侧栏只渲染「品牌 + 一句整体介绍 + 4 个分类入口」，不列任何具体项目。
     所有具体项目由 yufeng 主页从 SITES 读取、按 ?tag= 过滤展示。
     新增/调整作品 → 只改下面的 SITES，侧栏永远不用动。
     主页以 <script src=".../rail.js" data-data-only> 引入，只取数据不渲染侧栏。
   ============================================================ */
(function () {
  'use strict';

  var HOME_URL = 'https://yufeng-8x3.pages.dev/';

  /* ---------- 单一数据源：分类（侧栏只显示这 4 个入口） ---------- */
  var CATEGORIES = [
    { id: 'tool', zh: '实用工具', en: 'Tools',
      zhDesc: '打开就能用的小工具，省下你的时间', enDesc: 'Little tools you can use right away',
      icon: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-3 3-3-3z"></path>' },
    { id: 'demo', zh: '互动演示', en: 'Demos',
      zhDesc: '能动手玩的可视化，看看能做到什么', enDesc: 'Interactive pieces — see what is possible',
      icon: '<path d="M4 12s3.5-6 8-6 8 6 8 6-3.5 6-8 6-8-6-8-6z"></path><circle cx="12" cy="12" r="2.5"></circle>' },
    { id: 'notes', zh: '笔记文章', en: 'Notes',
      zhDesc: '写下过程与想法，慢慢积累', enDesc: 'Notes on the process and the ideas',
      icon: '<path d="M6 3.5h9l4 4V20H6z"></path><path d="M14.5 3.5V8H19"></path><path d="M9 12h7M9 16h7"></path>' },
    { id: 'service', zh: '定制服务', en: 'Services',
      zhDesc: '有想法？我们可以一起做', enDesc: 'Have an idea? Let us build it together',
      icon: '<path d="M20 12a8 8 0 0 1-8 8H5l2-3a8 8 0 1 1 13-5z"></path><path d="M9 11h7M9 14h4"></path>' }
  ];

  /* ---------- 单一数据源：站点 / 作品（仅供 yufeng 主页过滤展示） ----------
     字段：id | zh/en 标题 | url | type | icon | color
           tags  分类数组（可多值：既是工具也是演示）
           status  'online' 在线 / 'pending' 待上线
           descZh/descEn  引流文案（一句话说清价值）
     ★ 侧栏不读取这里的条目；新增作品只改这里，侧栏无需改动。
  */
  var SITES = [
    { id: 'yufeng', zh: '全部站点', en: 'All Sites', url: HOME_URL, type: 'internal', home: true, tags: ['home'],
      icon: '<path d="M4 10.5 12 4l8 6.5"></path><path d="M6 9.5V20h12V9.5"></path>' },

    { id: 'flow-analyzer', zh: '账单分析', en: 'Flow Analyzer', url: 'https://flow-analyzer.pages.dev/',
      type: 'external', status: 'online', tags: ['tool'], color: '#F09A7A',
      descZh: '导入账单与流水，本地完成分类、去重和对账，数据不上传', descEn: 'Import bills and bank flows — classify, dedupe and reconcile locally, nothing uploaded',
      icon: '<rect x="3.5" y="5" width="17" height="15" rx="2"></rect><path d="M7 9h10M7 13h6M7 17h8"></path>' },

    { id: 'img-cropper', zh: '多平台配图裁剪', en: 'Image Cropper', url: 'https://img-cropper-1bm.pages.dev/',
      type: 'external', status: 'online', tags: ['tool'], color: '#7C9CFF',
      descZh: '公众号、小红书、抖音封面，一键裁到刚好', descEn: 'Crop covers for WeChat, Xiaohongshu & Douyin in one click',
      icon: '<rect x="3.5" y="5" width="17" height="14" rx="2"></rect><path d="M8 9h8M8 13h5"></path>' },

    { id: 'qr-art', zh: '艺术二维码生成器', en: 'Art QR Generator', url: 'https://qr-art.pages.dev/',
      type: 'external', status: 'online', tags: ['tool', 'demo'], color: '#64D6C1',
      descZh: '给二维码加上艺术背景、动图和 Logo，中英双语', descEn: 'Artistic QR codes — GIF, logo and backgrounds, bilingual UI',
      icon: '<rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect><path d="M14 14h3v3h-3zM20 14v2M14 20h2M19 19h2v2h-2z"></path>' },

    { id: 'raptorqr', zh: '二维码文件传输', en: 'QR File Transfer', url: 'https://raptorqr-9ve.pages.dev/',
      type: 'external', status: 'online', tags: ['tool', 'demo'], color: '#64D6C1',
      descZh: '没网络也能传文件——把文件变成一串二维码', descEn: 'No network? Stream files from one screen to another via QR codes',
      icon: '<path d="M4 12a8 8 0 0 1 13.7-5.7L20 8"></path><path d="M20 4v4h-4"></path><path d="M20 12a8 8 0 0 1-13.7 5.7L4 16"></path><path d="M4 20v-4h4"></path>' },

    { id: 'astro-solar-3d', zh: '太阳系 3D 可视化', en: 'Solar System 3D', url: 'https://astro-solar-3d.pages.dev/',
      type: 'external', status: 'online', tags: ['demo'], color: '#F2A25C',
      descZh: '从可观测宇宙一路缩放到行星与卫星', descEn: 'Zoom from the observable universe all the way down to moons',
      icon: '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"></path>' },

    { id: '2048', zh: '2048', en: '2048', url: './2048/index.html',
      type: 'internal', status: 'online', tags: ['demo'], color: '#E8B87D',
      descZh: '经典数字合成小游戏，滑动合并方块，挑战 2048', descEn: 'Classic tile-merging puzzle — slide, combine and reach 2048',
      icon: '<rect x="4" y="4" width="7" height="7" rx="1"></rect><rect x="13" y="4" width="7" height="7" rx="1"></rect><rect x="4" y="13" width="7" height="7" rx="1"></rect><rect x="13" y="13" width="7" height="7" rx="1"></rect>' },

    { id: 'companion-survey', zh: '情侣关系健康度测评', en: 'Relationship Check', url: 'https://romantic-survey.pages.dev/',
      type: 'external', status: 'online', tags: ['demo'], color: '#F29EBE',
      descZh: '25 道题、5 个维度，各自作答后看看你们的默契差在哪', descEn: '25 questions, 5 dimensions — answer separately and see where you two differ',
      icon: '<path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z"></path>' },

    { id: 'astro-blog', zh: '星野笔记', en: 'Starry Notes', url: 'https://astro-blog-eqt.pages.dev/',
      type: 'external', status: 'online', tags: ['notes'], color: '#8FB4FF',
      descZh: '关于星空、宇宙，和一些慢慢写下的想法', descEn: 'Notes about the night sky, the universe, and slow thinking',
      icon: '<circle cx="12" cy="12" r="7"></circle><path d="M12 2v4M12 18v4M4 12h4M16 12h4M5.5 5.5l2.8 2.8M15.7 15.7l2.8 2.8M18.5 5.5l-2.8 2.8M8.3 15.7l-2.8 2.8"></path>' },

    /* --- 主页展示，不进侧栏（status: pending）--- */
    { id: 'resume', zh: '个人简历', en: 'Resume', url: '', type: 'internal', status: 'pending', tags: ['notes'], color: '#F0B36B',
      descZh: '经历、技能与正在关注的事情，慢慢整理成一页', descEn: 'Experience, skills and what I am exploring — in one page',
      icon: '<rect x="5" y="4" width="14" height="16" rx="2"></rect><path d="M8 8h8M8 12h8M8 16h5"></path>' },

    { id: 'words', zh: '一些文字', en: 'Some Words', url: '', type: 'internal', status: 'pending', tags: ['notes'], color: '#5FCFB0',
      descZh: '不定期写下的想法、记录和小小的发现', descEn: 'Occasional thoughts, notes and small discoveries',
      icon: '<path d="M5 4.5h9.5L19 9v10.5H5z"></path><path d="M14.5 4.5V9H19"></path><path d="M8 13h8M8 16h8"></path>' },

    { id: 'more', zh: '更多，正在路上', en: 'More on the Way', url: '', type: 'internal', status: 'pending', tags: ['service'], color: '#D8C56B',
      descZh: '新的小项目会陆续放在这里，保持好奇，继续折腾', descEn: 'New small projects will land here — stay curious, keep tinkering',
      icon: '<path d="M12 5v14M5 12h14"></path>' }
  ];

  /* 暴露给 yufeng 主页（data-data-only 时用） */
  window.YF_RAIL_DATA = { categories: CATEGORIES, sites: SITES, homeUrl: HOME_URL };

  /* 主页只需要数据：检测 data-data-only 后立即返回，不注入侧栏 */
  var selfScript = document.currentScript;
  if (!selfScript) {
    var scripts = document.querySelectorAll('script[src*="rail.js"]');
    selfScript = scripts[scripts.length - 1];
  }
  if (selfScript && selfScript.hasAttribute && selfScript.hasAttribute('data-data-only')) return;

  var I18N = {
    zh: { aria: '站点导航', collapse: '收起侧栏', expand: '展开侧栏', open: '打开站点导航',
          home: 'yufeng', homeAria: '御风 yufeng · 数字生活工作台', intro: '探索数字生活', all: '全部站点',
          roles: '按身份找工具', groupAria: '按分类浏览' },
    en: { aria: 'Site navigation', collapse: 'Collapse', expand: 'Expand', open: 'Open site navigation',
          home: 'yufeng', homeAria: 'yufeng · Digital Workbench', intro: 'Exploring digital life', all: 'All Sites',
          roles: 'Browse by role', groupAria: 'Browse by category' }
  };
  var RAIL_KEY = 'yf-rail-collapsed';
  var COLLAPSE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 6l-6 6 6 6"></path><path d="M19 6l-6 6 6 6"></path></svg>';
  var MENU_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"></path></svg>';
  var ALL_ICON = '<path d="M4 6.5h16M4 12h16M4 17.5h16"></path>';
  var ROLE_ICON = '<circle cx="12" cy="8" r="3.2"></circle><path d="M5.5 19.5c.8-3.2 3.3-5 6.5-5s5.7 1.8 6.5 5"></path>';

  function lang() {
    return /^en/i.test(document.documentElement.lang || '') ? 'en' : 'zh';
  }
  function theme() {
    var mode = document.documentElement.getAttribute('data-theme-mode');
    return mode === 'dark' || mode === 'light'
      ? mode
      : (document.documentElement.getAttribute('data-theme') || 'dark');
  }
  function t(key) {
    return (I18N[lang()] || I18N.zh)[key];
  }
  function relayUrl(base) {
    var parts = String(base).split('#');
    var hash = parts.length > 1 ? '#' + parts.slice(1).join('#') : '';
    var url = parts[0];
    var sep = url.indexOf('?') === -1 ? '?' : '&';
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
  function catUrl(id) {
    return HOME_URL + '?tag=' + encodeURIComponent(id);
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
      '<a class="rail-brand" id="yf-rail-brand" href="' + HOME_URL + '">' +
        '<span class="mark" aria-hidden="true">Y</span><span class="rail-brand-name" id="yf-rail-brand-label"></span>' +
      '</a>' +
      '<p class="rail-intro" id="yf-rail-intro"></p>' +
      '<nav class="rail-nav" id="yf-rail-nav" aria-label="' + t('groupAria') + '"></nav>' +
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
    ensureHostSlot();
  }

  function render() {
    ensureDom();
    var nav = document.getElementById('yf-rail-nav');
    var L = lang();
    var parts = [];

    // 按身份找工具：进主页默认态（3 张身份大卡）
    parts.push('<a class="rail-all rail-role" data-base="' + HOME_URL + '" href="' + relayUrl(HOME_URL) + '" title="' + t('roles') + '">' +
      '<span class="rail-cat-icon">' + iconSvg(ROLE_ICON) + '</span>' +
      '<span class="rail-label">' + t('roles') + '</span></a>');

    // 全部站点：进主页默认态并展示内置全部站点（不带 persona）
    parts.push('<a class="rail-all" data-base="' + HOME_URL + '?tag=all" href="' + relayUrl(HOME_URL + '?tag=all') + '" title="' + t('all') + '">' +
      '<span class="rail-cat-icon">' + iconSvg(ALL_ICON) + '</span>' +
      '<span class="rail-label">' + t('all') + '</span></a>');

    // 仅 4 个分类入口：分类标题 + 一句整体介绍；具体项目由主页 ?tag= 过滤展示
    CATEGORIES.forEach(function (cat) {
      var label = L === 'zh' ? cat.zh : cat.en;
      var desc = L === 'zh' ? cat.zhDesc : cat.enDesc;
      var url = catUrl(cat.id);
      parts.push('<a class="rail-cat" data-base="' + url + '" href="' + relayUrl(url) + '" title="' + desc + '">' +
        '<span class="rail-cat-icon">' + iconSvg(cat.icon) + '</span>' +
        '<span class="rail-cat-text">' +
          '<span class="rail-cat-name">' + label + '<span class="rail-cat-en">' + cat.en + '</span></span>' +
          '<span class="rail-cat-desc">' + desc + '</span>' +
        '</span></a>');
    });

    nav.innerHTML = parts.join('');
    nav.setAttribute('aria-label', t('groupAria'));

    var collapsed = document.body.classList.contains('rail-collapsed');
    var rail = document.getElementById('yf-rail');
    rail.setAttribute('aria-label', t('aria'));
    rail.setAttribute('data-collapsed', collapsed ? '1' : '0');
    var brandLabel = document.getElementById('yf-rail-brand-label');
    var brand = document.getElementById('yf-rail-brand');
    brandLabel.textContent = t('home');
    brand.href = relayUrl(HOME_URL);
    brand.setAttribute('aria-label', t('homeAria'));
    document.getElementById('yf-rail-intro').textContent = t('intro');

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
    // 折叠态下点击侧栏任意入口/图标都直接展开，不跳转；展开后再点才进入
    var rail = document.getElementById('yf-rail');
    rail.addEventListener('click', function (e) {
      if (!document.body.classList.contains('rail-collapsed')) return;
      if (e.target.closest('#yf-rail-collapse')) return;
      if (e.target.closest('a')) e.preventDefault();
      setCollapsed(false);
    });
    open.addEventListener('click', openDrawer);
    scrim.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a.rail-all, a.rail-cat')) closeDrawer();
    });
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-base]');
      if (a && a.getAttribute('data-base')) a.href = relayUrl(a.getAttribute('data-base'));
    }, true);

    var mo = new MutationObserver(function () { render(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-theme'] });
    window.addEventListener('langchange', render);
    window.addEventListener('themechange', render);
  }

  function init() {
    // 默认折叠；只有用户手动展开过（存 '0'）才保持展开
    var collapsed = true;
    try {
      var saved = localStorage.getItem(RAIL_KEY);
      if (saved === '0') collapsed = false;
    } catch (e) {}
    document.body.classList.toggle('rail-collapsed', collapsed);
    render();
    bind();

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
