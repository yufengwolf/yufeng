/* ============================================================
   rail.js —— 跨站共享的侧边栏（单一来源：yufeng 仓库）
   用法：
     <link rel="stylesheet" href="https://yufeng-8x3.pages.dev/rail.css">
     <script src="https://yufeng-8x3.pages.dev/rail.js" data-current="qr-art" defer></script>
   外链站只需：① 引入上面两行；② 提供设计令牌（--bg/--text/--accent 等）；
               ③ body 预留 padding-left（rail.css 已处理）。
   当前站由 data-current 指定（yufeng / img-cropper / qr-art / raptorqr / astro-blog / lottery / size-of-space / cosmic-hanzi）。
   语言/主题从 <html lang> 与 data-theme 读取，随宿主站切换自动同步。

   ★ 侧栏渲染「行书品牌 + 一句定位 + 主按钮『全部作品』+ 精选作品（自动取 SITES 中 featured）」，
     不再固定展示抽象分类；点精选作品进入主页 ?tool=<id> 自动定位并高亮对应卡片。
     新增/调整作品 → 只改下面的 SITES（用 featured: true 指定精选），侧栏结构无需改动。
     主页以 <script src=".../rail.js" data-data-only> 引入，只取数据不渲染侧栏。
   ============================================================ */
(function () {
  'use strict';

  var HOME_URL = 'https://yufeng-8x3.pages.dev/';

  /* 侧栏不再展示固定分类：改为展示「全部作品」+ 从 SITES 在线作品池里定时随机挑出的发现作品，
     作品增减只需维护下面的 SITES，侧栏结构无需改动。 */

  /* ---------- 单一数据源：站点 / 作品（侧栏精选与主页作品视图共用） ----------
     字段：id | zh/en 标题 | url | type | icon | color
           tags  作品标签数组（可多值；主页作品视图据此筛选，独立于导航标签）
           status  'online' 在线 / 'pending' 待上线（在线作品进入侧栏随机展示池）
           descZh/descEn  引流文案（一句话说清价值）
     ★ 新增作品只改这里，侧栏结构与样式无需改动。
  */
  var SITES = [
    { id: 'yufeng', zh: '全部站点', en: 'All Sites', url: HOME_URL, type: 'internal', home: true, tags: ['home'],
      icon: '<path d="M4 10.5 12 4l8 6.5"></path><path d="M6 9.5V20h12V9.5"></path>' },

    { id: 'flow-analyzer', zh: '账单分析', en: 'Flow Analyzer', url: 'https://flow-analyzer.pages.dev/',
      type: 'external', status: 'online', tags: ['办公'], color: '#F09A7A',
      descZh: '导入账单与流水，本地完成分类、去重和对账，数据不上传', descEn: 'Import bills and bank flows — classify, dedupe and reconcile locally, nothing uploaded',
      icon: '<rect x="3.5" y="5" width="17" height="15" rx="2"></rect><path d="M7 9h10M7 13h6M7 17h8"></path>' },

    { id: 'img-cropper', zh: '多平台配图裁剪', en: 'Image Cropper', url: 'https://img-cropper-1bm.pages.dev/',
      type: 'external', status: 'online', tags: ['开发', '运营'], color: '#7C9CFF',
      descZh: '公众号、小红书、抖音封面，一键裁到刚好', descEn: 'Crop covers for WeChat, Xiaohongshu & Douyin in one click',
      icon: '<rect x="3.5" y="5" width="17" height="14" rx="2"></rect><path d="M8 9h8M8 13h5"></path>' },

    { id: 'qr-art', zh: '艺术二维码生成器', en: 'Art QR Generator', url: 'https://qr-art.pages.dev/',
      type: 'external', status: 'online', tags: ['开发'], color: '#64D6C1',
      descZh: '给二维码加上艺术背景、动图和 Logo，中英双语', descEn: 'Artistic QR codes — GIF, logo and backgrounds, bilingual UI',
      icon: '<rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect><path d="M14 14h3v3h-3zM20 14v2M14 20h2M19 19h2v2h-2z"></path>' },

    { id: 'raptorqr', zh: '二维码文件传输', en: 'QR File Transfer', url: 'https://raptorqr-9ve.pages.dev/',
      type: 'external', status: 'online', tags: ['开发'], color: '#64D6C1',
      descZh: '没网络也能传文件——把文件变成一串二维码', descEn: 'No network? Stream files from one screen to another via QR codes',
      icon: '<path d="M4 12a8 8 0 0 1 13.7-5.7L20 8"></path><path d="M20 4v4h-4"></path><path d="M20 12a8 8 0 0 1-13.7 5.7L4 16"></path><path d="M4 20v-4h4"></path>' },

    { id: 'astro-solar-3d', zh: '太阳系 3D 可视化', en: 'Solar System 3D', url: 'https://astro-solar-3d.pages.dev/',
      type: 'external', status: 'online', tags: ['学习', '娱乐'], color: '#F2A25C',
      descZh: '从可观测宇宙一路缩放到行星与卫星', descEn: 'Zoom from the observable universe all the way down to moons',
      icon: '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"></path>' },

    { id: '2048', zh: '2048', en: '2048', url: './2048/index.html',
      type: 'internal', status: 'online', tags: ['娱乐'], color: '#E8B87D',
      descZh: '经典数字合成小游戏，滑动合并方块，挑战 2048', descEn: 'Classic tile-merging puzzle — slide, combine and reach 2048',
      icon: '<rect x="4" y="4" width="7" height="7" rx="1"></rect><rect x="13" y="4" width="7" height="7" rx="1"></rect><rect x="4" y="13" width="7" height="7" rx="1"></rect><rect x="13" y="13" width="7" height="7" rx="1"></rect>' },

    { id: 'certificate', zh: '荣誉证书生成器', en: 'Certificate Maker', url: './certificate/index.html',
      type: 'internal', status: 'online', tags: ['办公'], color: '#8FB4DC',
      descZh: '输入文字实时生成荣誉证书，支持 PNG / PDF 导出与一键打印', descEn: 'Type your text to make a certificate — PNG / PDF export and one-click print',
      icon: '<rect x="4" y="3.5" width="16" height="17" rx="2"></rect><path d="M8 8h8M8 12h8M8 16h5"></path>' },

    { id: 'seal', zh: '印章生成器', en: 'Seal Maker', url: './seal/index.html',
      type: 'internal', status: 'online', tags: ['办公'], color: '#E4695E',
      descZh: '圆形/椭圆公章与个人私章在线生成，参数可调，导出透明 PNG', descEn: 'Generate round/oval official seals and personal name seals — adjustable, transparent PNG export',
      icon: '<circle cx="12" cy="12" r="9"></circle><circle cx="12" cy="12" r="4"></circle><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"></path>' },

    { id: 'signature', zh: '手写签名', en: 'Signature Pad', url: './signature/index.html',
      type: 'internal', status: 'online', tags: ['办公'], color: '#5B8CC4',
      descZh: '带笔锋的手写签名板，支持压感、撤销重做、做旧墨迹与透明 PNG 导出', descEn: 'Handwritten signature pad with speed/pressure-sensitive strokes, undo/redo and transparent PNG export',
      icon: '<path d="M3 17c3-1 5-9 8-9 1.5 0 1 6 2.5 6 1.2 0 2.5-4 4-4 1 0 1 2 3.5 2"></path><path d="M3 20h18"></path>' },

    { id: 'companion-survey', zh: '情侣关系健康度测评', en: 'Relationship Check', url: 'https://romantic-survey.pages.dev/',
      type: 'external', status: 'online', tags: ['娱乐'], color: '#F29EBE',
      descZh: '25 道题、5 个维度，各自作答后看看你们的默契差在哪', descEn: '25 questions, 5 dimensions — answer separately and see where you two differ',
      icon: '<path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z"></path>' },

    { id: 'lottery', zh: '年会抽奖', en: 'Annual Party Lottery', url: 'https://lottery-35j.pages.dev/',
      type: 'external', status: 'online', tags: ['娱乐', '办公'], color: '#EF6B5B',
      descZh: '3D 球体年会抽奖，支持 Excel 导入名单、奖品配置与中奖结果导出', descEn: '3D lucky draw for annual parties — Excel roster import, prize setup and winner export',
      icon: '<rect x="4" y="8" width="16" height="12" rx="2"></rect><path d="M12 8v12M4 12.5h16M8 8c-2.2 0-2.8-3.2 0-3.2S12 8 12 8s1.8-3.2 4-3.2 2.2 3.2 0 3.2"></path>' },

    { id: 'astro-blog', zh: '天体数据库', en: 'Celestial Database', url: 'https://astro-blog-eqt.pages.dev/',
      type: 'external', status: 'online', tags: ['学习', '运营'], color: '#8FB4FF',
      descZh: '1,799 个天体的结构化数据库：质量、直径、密度与温度，可搜索、筛选与对比', descEn: 'A structured database of 1,799 celestial objects — mass, diameter, density and temperature, searchable and comparable',
      icon: '<circle cx="12" cy="12" r="7"></circle><path d="M12 2v4M12 18v4M4 12h4M16 12h4M5.5 5.5l2.8 2.8M15.7 15.7l2.8 2.8M18.5 5.5l-2.8 2.8M8.3 15.7l-2.8 2.8"></path>' },

    { id: 'size-of-space', zh: '宇宙尺度漫游', en: 'Size of Space', url: 'https://size-of-space.pages.dev/',
      type: 'external', status: 'online', tags: ['学习', '娱乐'], color: '#8A7AFF',
      descZh: '从夸克、病毒、细胞到行星与 930 亿光年可观测宇宙，206 个对象横跨 45 个数量级，实时漫游与同屏对比', descEn: 'A real-time journey through 206 objects and 45 orders of magnitude — from quarks and viruses to the observable universe',
      icon: '<circle cx="7" cy="15" r="2.5"></circle><circle cx="15" cy="11" r="4.5"></circle><circle cx="21" cy="4.5" r="2.5"></circle>' },

    { id: 'cosmic-hanzi', zh: '星辰识字', en: 'Cosmic Hanzi', url: 'https://cosmic-hanzi.pages.dev/',
      type: 'external', status: 'online', tags: ['学习', '娱乐'], color: '#7FF0E4',
      descZh: '点字发音、听音识汉字，答对解锁 2037 张天体图鉴卡', descEn: 'Tap to hear characters and unlock 2037 celestial atlas cards',
      icon: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"></path><path d="M18.5 16.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"></path>' },

    /* --- 主页展示，不进侧栏（status: pending）--- */
    { id: 'resume', zh: '个人简历', en: 'Resume', url: '', type: 'internal', status: 'pending', tags: ['学习'], color: '#F0B36B',
      descZh: '经历、技能与正在关注的事情，慢慢整理成一页', descEn: 'Experience, skills and what I am exploring — in one page',
      icon: '<rect x="5" y="4" width="14" height="16" rx="2"></rect><path d="M8 8h8M8 12h8M8 16h5"></path>' },

    { id: 'words', zh: '一些文字', en: 'Some Words', url: '', type: 'internal', status: 'pending', tags: ['学习'], color: '#5FCFB0',
      descZh: '不定期写下的想法、记录和小小的发现', descEn: 'Occasional thoughts, notes and small discoveries',
      icon: '<path d="M5 4.5h9.5L19 9v10.5H5z"></path><path d="M14.5 4.5V9H19"></path><path d="M8 13h8M8 16h8"></path>' },

    { id: 'more', zh: '更多，正在路上', en: 'More on the Way', url: '', type: 'internal', status: 'pending', tags: ['其他'], color: '#D8C56B',
      descZh: '新的小项目会陆续放在这里，保持好奇，继续折腾', descEn: 'New small projects will land here — stay curious, keep tinkering',
      icon: '<path d="M12 5v14M5 12h14"></path>' }
  ];

  /* 暴露给 yufeng 主页（data-data-only 时用） */
  window.YF_RAIL_DATA = { sites: SITES, homeUrl: HOME_URL };

  /* 主页只需要数据：检测 data-data-only 后立即返回，不注入侧栏 */
  var selfScript = document.currentScript;
  if (!selfScript) {
    var scripts = document.querySelectorAll('script[src*="rail.js"]');
    selfScript = scripts[scripts.length - 1];
  }
  if (selfScript && selfScript.hasAttribute && selfScript.hasAttribute('data-data-only')) return;

  var I18N = {
    zh: { aria: '站点导航', collapse: '收起侧栏', expand: '展开侧栏', open: '打开站点导航',
          homeAria: '御风 · 免费在线小工具集', intro: '免费在线小工具 · 打开即用，数据留本地',
          all: '全部作品', featured: '发现作品', groupAria: '浏览作品' },
    en: { aria: 'Site navigation', collapse: 'Collapse', expand: 'Expand', open: 'Open site navigation',
          homeAria: 'Yufeng · Free online tools', intro: 'Free online tools — open and use, data stays local',
          all: 'All works', featured: 'Discover', groupAria: 'Browse works' }
  };
  var RAIL_KEY = 'yf-rail-collapsed';
  var COLLAPSE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 6l-6 6 6 6"></path><path d="M19 6l-6 6 6 6"></path></svg>';
  var MENU_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"></path></svg>';
  var ALL_ICON = '<path d="M4 6.5h16M4 12h16M4 17.5h16"></path>';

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
  var FEATURED_MAX = 6;           // 发现作品最多展示数量（按侧栏可用高度自适应减少）
  var FEATURED_INTERVAL = 60000;  // 发现作品轮换间隔（毫秒）
  var featuredPicks = null;
  var featuredSig = '';

  function works() {
    return SITES.filter(function (s) { return !s.home && s.status !== 'pending' && s.url; });
  }
  function workUrl(id) {
    return HOME_URL + '?tool=' + encodeURIComponent(id);
  }
  function shufflePool(pool) {
    var arr = pool.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }
  // 从在线作品池随机挑一组，并尽量避免与上一轮完全相同
  function pickFeatured(count) {
    var pool = works();
    count = Math.min(count, pool.length);
    var picks = [];
    var sig = '';
    for (var tries = 0; tries < 6; tries++) {
      picks = shufflePool(pool).slice(0, count);
      sig = picks.map(function (s) { return s.id; }).sort().join(',');
      if (sig !== featuredSig || pool.length <= count) break;
    }
    return picks;
  }
  function featuredHtml(list) {
    var L = lang();
    return '<div class="rail-featured-title">' + t('featured') + '</div>' +
      list.map(function (s) {
        var title = L === 'zh' ? s.zh : s.en;
        var desc = L === 'zh' ? (s.descZh || '') : (s.descEn || '');
        var url = workUrl(s.id);
        return '<a class="rail-work" data-base="' + url + '" href="' + relayUrl(url) + '" title="' + desc + '">' +
          '<span class="rail-work-icon" style="--work-color:' + (s.color || 'var(--accent)') + '">' + iconSvg(s.icon || '') + '</span>' +
          '<span class="rail-work-text">' +
            '<span class="rail-work-name">' + title + '</span>' +
            '<span class="rail-work-desc">' + desc + '</span>' +
          '</span></a>';
      }).join('');
  }
  // 按当前侧栏可用高度渲染发现作品：先铺满候选池，再逐条裁掉溢出项，避免文字显示不全或出现滚动条
  function renderFeatured(fresh) {
    var box = document.getElementById('yf-rail-featured');
    if (!box) return;
    var nav = document.getElementById('yf-rail-nav');
    var pool = works();
    var max = Math.min(FEATURED_MAX, pool.length);
    var picks;
    if (fresh || !featuredPicks || !featuredPicks.length) {
      picks = pickFeatured(max);
    } else {
      var kept = featuredPicks.filter(function (s) { return pool.indexOf(s) !== -1; });
      var rest = shufflePool(pool.filter(function (s) { return kept.indexOf(s) === -1; }));
      picks = kept.concat(rest).slice(0, max);
    }
    box.innerHTML = featuredHtml(picks);
    while (picks.length > 1 && nav && nav.clientHeight > 0 &&
           nav.scrollHeight > nav.clientHeight + 1) {
      picks = picks.slice(0, -1);
      box.innerHTML = featuredHtml(picks);
    }
    featuredPicks = picks;
    featuredSig = picks.map(function (s) { return s.id; }).sort().join(',');
  }
  function refreshFeatured() {
    renderFeatured(true);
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
        '<span class="rail-mark" aria-hidden="true"></span>' +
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

    var list = works();
    // 主入口：进主页全量作品（带在线作品数）
    parts.push('<a class="rail-all" data-base="' + HOME_URL + '" href="' + relayUrl(HOME_URL) + '" title="' + t('all') + '">' +
      '<span class="rail-all-icon">' + iconSvg(ALL_ICON) + '</span>' +
      '<span class="rail-label">' + t('all') + '</span>' +
      '<span class="rail-all-count rail-label">' + list.length + '</span>' +
      '<span class="rail-all-arrow rail-label" aria-hidden="true">→</span></a>');

    // 发现作品：从在线作品池定时随机轮换，数量按侧栏可用高度自适应（最多 FEATURED_MAX 个）
    if (works().length) {
      parts.push('<div class="rail-featured" id="yf-rail-featured"></div>');
    }

    nav.innerHTML = parts.join('');
    nav.setAttribute('aria-label', t('groupAria'));
    renderFeatured(false);

    var collapsed = document.body.classList.contains('rail-collapsed');
    var rail = document.getElementById('yf-rail');
    rail.setAttribute('aria-label', t('aria'));
    rail.setAttribute('data-collapsed', collapsed ? '1' : '0');
    var brand = document.getElementById('yf-rail-brand');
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
    open.addEventListener('click', openDrawer);
    scrim.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a.rail-all, a.rail-work')) closeDrawer();
    });
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-base]');
      if (a && a.getAttribute('data-base')) a.href = relayUrl(a.getAttribute('data-base'));
    }, true);

    var mo = new MutationObserver(function () { render(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'data-theme'] });
    window.addEventListener('langchange', render);
    window.addEventListener('themechange', render);

    // 视口高度/宽度变化时重新计算可容纳的发现作品数量
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { renderFeatured(false); }, 150);
    });
  }

  function init() {
    // 默认展开；只有用户手动收起过（存 '1'）才保持折叠
    var collapsed = false;
    try {
      var saved = localStorage.getItem(RAIL_KEY);
      if (saved === '1') collapsed = true;
    } catch (e) {}
    document.body.classList.toggle('rail-collapsed', collapsed);
    render();
    bind();
    // 定时从作品池重新随机挑选发现作品
    setInterval(function () {
      if (!document.hidden) refreshFeatured();
    }, FEATURED_INTERVAL);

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
