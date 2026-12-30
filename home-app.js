/* =========================================================
   主页界面层
   - 作品 / 导航双视图渲染与筛选
   - 导航标签与卡片管理、内置书签隐藏、导入导出、文案设置
   - 主题、语言、搜索、时钟等外壳交互
   数据读写统一走 window.YFStore（home-store.js），本文件只负责 DOM 与事件。
   ========================================================= */
(function () {
  'use strict';

  const I18N = window.YF_HOME_I18N;
  const THEMES = window.YF_HOME_THEMES;
  const ENGINES = window.YF_HOME_ENGINES;
  const C = window.YufengCommon;
  const Store = window.YFStore;
  const DEFAULTS = window.YF_HOME_DEFAULTS || { favorite: '常访问', defaultIcon: '' };
  const FAVORITE = DEFAULTS.favorite || '常访问';
  const OTHER = '其他';
  const urlParams = new URLSearchParams(location.search);
  const initialTool = urlParams.get('tool');
  let lang = C.resolveLang();

  const HEART_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.4s-7-4.5-7-9.7a4 4 0 0 1 7-2.6 4 4 0 0 1 7 2.6c0 5.2-7 9.7-7 9.7z"></path></svg>';
  const BRAND = { zh: '御风', en: 'yufeng' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function pad2(n) { return String(n).padStart(2, '0'); }

  /* ---------- DOM 引用 ---------- */
  const grid = document.querySelector('#site-grid');
  const filtersBox = document.querySelector('#filters');
  const searchInput = document.querySelector('#search-input');
  const countEl = document.querySelector('#site-count');
  const worksCountEl = document.querySelector('#works-count');
  const navCountEl = document.querySelector('#nav-count');
  const viewSwitch = document.querySelector('#view-switch');
  const getFilters = () => [...filtersBox.querySelectorAll('.filter')];
  const customOpenBtn = document.querySelector('#custom-open');
  const modal = document.querySelector('#cf-modal');
  const cardModal = document.querySelector('#card-modal');
  const form = document.querySelector('#cf-form');
  const tagsEl = document.querySelector('#cf-tags');
  const statusEl = document.querySelector('#cf-status');
  const cardStatusEl = document.querySelector('#card-status');
  const deleteBtn = document.querySelector('#cf-delete');
  const fileInput = document.querySelector('#cf-import');
  const brandForm = document.querySelector('#cf-brand-form');
  const brandStatus = document.querySelector('#cf-brand-status');
  const heroTitleEl = document.querySelector('#hero-title');
  const mottoEl = document.querySelector('#hero-aside-value');
  const hiddenField = document.querySelector('#cf-hidden-field');
  const hiddenCheck = document.querySelector('#cf-hidden');
  const tagsField = document.querySelector('#cf-tags-field');
  const colorField = document.querySelector('#cf-color-field');

  /* ---------- 视图与筛选状态 ---------- */
  let activeView = urlParams.get('view') === 'nav' ? 'nav' : 'works';
  if (initialTool) activeView = 'works';
  let activeWorkTag = 'all';
  let activeFilter = 'all';
  let tagManageMode = false;
  let cardManageMode = false;
  let editingId = null;
  let editingBuiltinHidden = false;
  let activeTab = 'brand';

  // 导航筛选：URL ?tag= 只使用稳定 id；兼容旧链接或手写的显示名
  const initialTag = Store.tagFromUrl(urlParams.get('tag'));
  if (initialTag) {
    activeFilter = initialTag;
    const key = Store.tagUrlKey(initialTag);
    if (key && key !== urlParams.get('tag')) {
      try {
        const u = new URL(location.href);
        u.searchParams.set('tag', key);
        history.replaceState(null, '', u.pathname + u.search + u.hash);
      } catch (e) { /* 忽略 */ }
    }
  }

  /* ---------- 卡片渲染 ---------- */
  function titleOf(p) { return lang === 'en' ? (p.en.title || p.title) : p.title; }
  function descOf(p) { return lang === 'en' ? (p.en.desc || p.desc) : p.desc; }

  function cardHTML(p, opts) {
    const t = I18N[lang];
    const manage = Boolean(opts && opts.manage);
    const title = esc(titleOf(p));
    const desc = esc(descOf(p));
    const search = esc([p.title, (p.tags || []).join(' '), p.desc, p.en.title, p.en.desc].join(' ').toLowerCase());
    const cardColor = /^#[0-9a-fA-F]{6}$/.test(p.color || '') ? p.color : '#a78bfa';
    const cls = ['card', 'reveal', 'is-' + p.kind];
    if (p.kind === 'nav') cls.push('is-builtin');
    if (p.kind === 'custom') cls.push('is-custom');
    if (p.kind === 'work') cls.push('is-work');
    if (p.kind === 'work' && p.status === 'pending') cls.push('is-pending');
    if (p.hidden) cls.push('is-hidden-bookmark');
    if (manage) cls.push('is-editable');

    const inner = `<h3>${title}</h3><p>${desc}</p>`;
    let link;
    if (p.url) {
      const isWork = p.kind === 'work';
      const isExternal = !isWork && (p.type === 'external' || /^(https?:)?\/\//i.test(p.url));
      const relayAttr = isWork || !isExternal ? ' data-relay="1"' : '';
      link = `<a class="card-link" href="${esc(p.url)}" data-url="${esc(p.url)}"${isExternal ? ' data-external="1"' : ''}${relayAttr} target="_blank" rel="noopener noreferrer" aria-label="${title}">${inner}</a>`;
    } else {
      link = `<div class="card-link">${inner}</div>`;
    }

    let heart = '';
    if (p.kind !== 'work') {
      const isFav = (p.tags || []).indexOf(FAVORITE) !== -1;
      const label = t[isFav ? 'heart.on' : 'heart.off'];
      heart = `<button class="heart" type="button" data-heart="${esc(p.id)}" aria-pressed="${isFav}" title="${esc(label)}" aria-label="${esc(label)}">${HEART_SVG}</button>`;
    }

    let badge = '';
    if (p.kind === 'work' && p.status === 'pending') {
      badge = `<span class="card-badge is-pending">${esc(t['work.pending'])}</span>`;
    } else if (p.hidden) {
      badge = `<span class="card-badge">${esc(t['custom.hiddenBadge'])}</span>`;
    }
    const hint = manage ? `<span class="card-edit-hint">${esc(t['custom.edit'])}</span>` : '';
    const draggable = manage ? ' draggable="true"' : '';
    return `<article class="${cls.join(' ')}" style="--card-color:${cardColor}" data-id="${esc(p.id)}" data-kind="${esc(p.kind)}" data-tags="${esc(JSON.stringify(p.tags || []))}" data-search="${search}"${draggable}>${link}${heart}${badge}${hint}</article>`;
  }
  function actionCardHTML(key, title, sub) {
    return `<article class="card is-action" data-action="${key}"><div class="card-link"><h3>${esc(title)}</h3><p>${esc(sub)}</p></div></article>`;
  }

  /* ---------- 筛选栏 ---------- */
  function syncFilterPressed() {
    const active = activeView === 'works' ? activeWorkTag : activeFilter;
    getFilters().forEach((f) => {
      if (f.dataset.filter && f.dataset.filter.indexOf('__') === 0) { f.setAttribute('aria-pressed', 'false'); return; }
      f.setAttribute('aria-pressed', String(f.dataset.filter === active));
    });
  }

  function renderFilters() {
    const t = I18N[lang];
    if (activeView === 'works') {
      const tags = Store.workTags();
      if (activeWorkTag !== 'all' && tags.indexOf(activeWorkTag) === -1) activeWorkTag = 'all';
      const items = [['all', esc(t['filter.all'])]].concat(tags.map((name) => [name, esc(name)]));
      filtersBox.innerHTML = items.map(([id, label]) =>
        `<button class="filter" type="button" data-filter="${esc(id)}" aria-pressed="${activeWorkTag === id}">${label}</button>`
      ).join('');
      syncFilterPressed();
      return;
    }

    const navTagState = Store.navTags();
    const tags = navTagState.tags;
    if (activeFilter !== 'all' && activeFilter !== FAVORITE && tags.indexOf(activeFilter) === -1) activeFilter = 'all';
    const movable = tags.filter((name) => name !== OTHER);
    const ct = (key) => t['custom.' + key];
    const items = [['all', esc(t['filter.all']), '', '']]
      .concat([[FAVORITE, esc(t['filter.frequent']), ' is-fav', '']])
      .concat(movable.map((name) => {
        const del = tagManageMode
          ? `<span class="tag-del" role="button" tabindex="0" data-tag-del="${esc(name)}" aria-label="${esc(ct('tagDelete'))}">×</span>` : '';
        const attrs = tagManageMode
          ? ` draggable="true" title="${esc(ct('tagManageTip'))}"`
          : '';
        return [name, `<span class="filter-label">${esc(name)}</span>${del}`, ' is-dynamic' + (tagManageMode ? ' is-draggable' : ''), attrs];
      }))
      .concat([[OTHER, esc(OTHER), ' is-dynamic', tagManageMode ? ` title="${esc(ct('tagFixed'))}"` : '']])
      .concat([['__add_tag', esc(ct('tagAddInline')), ' is-action', ''], ['__manage_tags', esc(tagManageMode ? ct('tagManageDone') : ct('tagManageInline')), ' is-action', '']]);
    filtersBox.innerHTML = items.map(([id, label, cls, attrs]) =>
      `<button class="filter${cls}" type="button" data-filter="${esc(id)}" aria-pressed="${activeFilter === id}"${id.indexOf('__') === 0 ? ' data-action="1"' : ''}${attrs}>${label}</button>`
    ).join('');
    syncFilterPressed();
  }

  /* ---------- 网格渲染与筛选 ---------- */
  function renderGrid() {
    const t = I18N[lang];
    if (activeView === 'works') {
      const works = Store.works();
      grid.innerHTML = works.map((p) => cardHTML(p, { manage: false })).join('');
    } else {
      let cards = Store.navProjects();
      if (!cardManageMode) cards = cards.filter((p) => !p.hidden);
      grid.innerHTML = cards.map((p) => cardHTML(p, { manage: cardManageMode })).join('')
        + actionCardHTML('__add_card', t['custom.add'], t['custom.addSub'])
        + actionCardHTML('__manage_cards', cardManageMode ? t['custom.cardManageDone'] : t['custom.cardManage'], cardManageMode ? '' : t['custom.cardManageSub']);
    }
    bindReveal(grid.querySelectorAll('.card'));
    updateCards();
  }

  function updateCards() {
    const query = (searchInput.value || '').trim().toLowerCase();
    const t = I18N[lang];
    const cards = [...grid.querySelectorAll('.card')];
    let visible = 0;
    cards.forEach((card) => {
      if (card.classList.contains('is-action')) {
        card.style.display = query ? 'none' : '';
        return;
      }
      let cardTags = [];
      try { cardTags = JSON.parse(card.dataset.tags || '[]'); }
      catch (e) { cardTags = (card.dataset.tags || '').split(' ').filter(Boolean); }
      const activeTag = activeView === 'works' ? activeWorkTag : activeFilter;
      // 「全部」永远显示所有卡片，不论标签是否存在；「常访问」即爱心筛选
      const matchTag = activeTag === 'all' || cardTags.indexOf(activeTag) !== -1;
      const matchSearch = !query || card.dataset.search.includes(query);
      const show = matchTag && matchSearch;
      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    countEl.textContent = `${pad2(visible)} ${activeView === 'works' ? 'WORKS' : 'NAV'}`;
    worksCountEl.textContent = String(Store.works().length);
    navCountEl.textContent = String(Store.navProjects().filter((p) => !p.hidden).length);

    let empty = grid.querySelector('.empty');
    if (visible === 0 && !empty) {
      empty = document.createElement('div');
      empty.className = 'empty';
      grid.append(empty);
    }
    if (empty) {
      if (visible === 0) empty.textContent = activeView === 'works' ? t['empty.works'] : t['empty.nav'];
      else empty.remove();
    }
  }

  function syncViewUI() {
    document.querySelectorAll('.view-tab').forEach((btn) => {
      const on = btn.dataset.view === activeView;
      btn.setAttribute('aria-selected', String(on));
      btn.classList.toggle('is-active', on);
    });
    const key = activeView === 'works' ? 'search.worksPlaceholder' : 'search.navPlaceholder';
    searchInput.setAttribute('data-i18n-placeholder', key);
    searchInput.placeholder = I18N[lang][key];
  }

  function syncTagUrl() {
    try {
      const u = new URL(location.href);
      if (activeFilter === 'all') u.searchParams.delete('tag');
      else {
        const key = Store.tagUrlKey(activeFilter);
        if (key) u.searchParams.set('tag', key);
        else u.searchParams.delete('tag');
      }
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (e) { /* 忽略 */ }
  }

  function setView(view) {
    if (view !== 'works' && view !== 'nav') return;
    if (view === activeView) return;
    activeView = view;
    tagManageMode = false;
    cardManageMode = false;
    try {
      const u = new URL(location.href);
      u.searchParams.delete('tool');
      if (view === 'nav') {
        u.searchParams.set('view', 'nav');
        if (activeFilter === 'all') u.searchParams.delete('tag');
        else {
          const key = Store.tagUrlKey(activeFilter);
          if (key) u.searchParams.set('tag', key);
          else u.searchParams.delete('tag');
        }
      } else {
        u.searchParams.delete('view');
        u.searchParams.delete('tag');
      }
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (e) { /* 忽略 */ }
    syncViewUI();
    renderFilters();
    renderGrid();
  }

  /* 侧栏精选作品落地：滚动到对应卡片并高亮 */
  let spotlightTimer = null;
  function spotlightTool(id) {
    if (!id) return;
    const card = grid.querySelector('.card[data-id="own_' + CSS.escape(id) + '"]');
    if (!card) return;
    card.classList.add('is-spotlight');
    clearTimeout(spotlightTimer);
    spotlightTimer = setTimeout(() => card.classList.remove('is-spotlight'), 4200);
    requestAnimationFrame(() => card.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  }

  /* ---------- 通知 ---------- */
  function notify(msg, isErr) {
    if (!msg) return;
    let el = document.querySelector('#home-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'home-toast';
      el.className = 'home-toast';
      document.body.append(el);
    }
    el.textContent = msg;
    el.classList.toggle('is-err', Boolean(isErr));
    el.classList.add('is-show');
    clearTimeout(notify._timer);
    notify._timer = setTimeout(() => el.classList.remove('is-show'), 2800);
  }
  function customStatus(msg, isErr) {
    statusEl.textContent = msg || '';
    statusEl.classList.toggle('is-err', Boolean(isErr));
  }
  function cardStatus(msg, isErr) {
    cardStatusEl.textContent = msg || '';
    cardStatusEl.classList.toggle('is-err', Boolean(isErr));
  }

  /* ---------- 导航标签管理 ---------- */
  function addTag(raw) {
    const t = I18N[lang];
    const res = Store.addTag(raw);
    if (!res.ok) {
      const msg = res.error === 'empty' ? t['custom.errName']
        : res.error === 'limit' ? (lang === 'en' ? 'Tag limit reached' : '用途标签已达上限')
        : (lang === 'en' ? 'Tag already exists' : '标签已存在');
      notify(msg, true);
      renderFilters();
      return false;
    }
    renderFilters();
    notify(t['custom.catAdded']);
    return true;
  }
  function renameTag(oldName, raw) {
    const res = Store.renameTag(oldName, raw);
    if (!res.ok) { renderFilters(); return; }
    if (activeFilter === oldName) activeFilter = res.name;
    syncTagUrl();
    renderFilters();
    renderGrid();
    notify(I18N[lang]['custom.renamed']);
  }
  function deleteTag(name, skipConfirm) {
    if (!name || name === FAVORITE || name === OTHER) return;
    if (!skipConfirm && !confirm(I18N[lang]['custom.confirmTagDelete'].replace('{name}', name))) return;
    const res = Store.deleteTag(name);
    if (!res.ok) return;
    if (activeFilter === name) activeFilter = 'all';
    syncTagUrl();
    renderFilters();
    renderGrid();
    notify(I18N[lang]['custom.tagArchived'].replace('{n}', res.archived));
  }
  function toggleTagManage() {
    if (activeView !== 'nav') return;
    tagManageMode = !tagManageMode;
    if (tagManageMode && cardManageMode) cardManageMode = false;
    renderFilters();
    renderGrid();
    if (tagManageMode) notify(I18N[lang]['custom.tagManageTip']);
  }
  function toggleCardManage() {
    if (activeView !== 'nav') return;
    cardManageMode = !cardManageMode;
    if (cardManageMode && tagManageMode) { tagManageMode = false; renderFilters(); }
    renderGrid();
  }

  function inlineInput(btn, initial, commit) {
    const input = document.createElement('input');
    input.className = 'filter-tag-input';
    input.type = 'text';
    input.maxLength = 16;
    input.value = initial || '';
    input.placeholder = lang === 'en' ? 'Tag name' : '新标签名称';
    btn.replaceWith(input);
    input.focus();
    if (initial) input.select();
    let done = false;
    function finish(ok) {
      if (done) return;
      done = true;
      const name = String(input.value || '').trim().slice(0, 16);
      if (ok && name) commit(name);
      else renderFilters();
    }
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); finish(true); }
      else if (e.key === 'Escape') { e.preventDefault(); finish(false); }
    });
    input.addEventListener('blur', () => finish(false));
  }
  function inlineAddTag() {
    const btn = filtersBox.querySelector('[data-filter="__add_tag"]');
    if (btn) inlineInput(btn, '', addTag);
  }
  function inlineRenameTag(name) {
    const btn = filtersBox.querySelector(`.filter[data-filter="${CSS.escape(name)}"]`);
    if (!btn || name === FAVORITE || name === OTHER || name === 'all') return;
    inlineInput(btn, name, (next) => renameTag(name, next));
  }

  /* ---------- 筛选栏事件 ---------- */
  filtersBox.addEventListener('click', (e) => {
    const del = e.target.closest('[data-tag-del]');
    if (del) {
      e.stopPropagation();
      deleteTag(del.dataset.tagDel, true);
      return;
    }
    const btn = e.target.closest('.filter');
    if (!btn) return;
    if (activeView === 'works') {
      activeWorkTag = btn.dataset.filter;
      syncFilterPressed();
      updateCards();
      return;
    }
    if (btn.dataset.filter === '__add_tag') { inlineAddTag(); return; }
    if (btn.dataset.filter === '__manage_tags') { toggleTagManage(); return; }
    activeFilter = btn.dataset.filter;
    syncFilterPressed();
    syncTagUrl();
    updateCards();
  });
  /* 「+管理」模式下双击标签文字改名 */
  filtersBox.addEventListener('dblclick', (e) => {
    if (activeView !== 'nav' || !tagManageMode) return;
    if (e.target.closest('[data-tag-del]')) return;
    const btn = e.target.closest('.filter.is-draggable');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    inlineRenameTag(btn.dataset.filter);
  });
  searchInput.addEventListener('input', updateCards);

  // 标签栏内联拖拽排序（仅导航视图「+管理」模式下生效）
  let dragTag = null;
  filtersBox.addEventListener('dragstart', (e) => {
    if (activeView !== 'nav' || !tagManageMode) return;
    const b = e.target.closest('.filter.is-draggable');
    if (!b || b.dataset.filter === FAVORITE || b.dataset.filter === OTHER) return e.preventDefault();
    dragTag = b.dataset.filter;
    e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/plain', dragTag); } catch (err) {}
    b.classList.add('is-dragging');
  });
  filtersBox.addEventListener('dragover', (e) => {
    if (activeView !== 'nav' || !tagManageMode || !dragTag) return;
    const b = e.target.closest('.filter.is-draggable');
    if (b && b.dataset.filter !== FAVORITE) { e.preventDefault(); b.classList.add('is-drag-over'); }
  });
  filtersBox.addEventListener('dragleave', (e) => {
    const b = e.target.closest('.filter.is-draggable');
    if (b) b.classList.remove('is-drag-over');
  });
  filtersBox.addEventListener('drop', (e) => {
    const b = e.target.closest('.filter.is-draggable');
    const target = b && b.dataset.filter;
    const fromName = dragTag;
    dragTag = null;
    filtersBox.querySelectorAll('.is-dragging,.is-drag-over').forEach((x) => x.classList.remove('is-dragging', 'is-drag-over'));
    if (activeView !== 'nav' || !tagManageMode || !fromName || !b || target === FAVORITE || target === OTHER) return;
    e.preventDefault();
    if (Store.reorderTags(fromName, target)) renderFilters();
  });
  filtersBox.addEventListener('dragend', () => {
    dragTag = null;
    filtersBox.querySelectorAll('.is-dragging,.is-drag-over').forEach((x) => x.classList.remove('is-dragging', 'is-drag-over'));
  });

  /* ---------- 卡片交互 ---------- */
  /* 爱心：独立点击区，切换「常访问」标签，不跳转链接 */
  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-heart]');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    const res = Store.toggleFavorite(btn.dataset.heart);
    if (!res) return;
    const el = grid.querySelector(`.card[data-id="${CSS.escape(btn.dataset.heart)}"]`);
    if (el) {
      el.dataset.tags = JSON.stringify(res.card.tags);
      const heart = el.querySelector('.heart');
      if (heart) {
        heart.setAttribute('aria-pressed', String(res.on));
        const label = I18N[lang][res.on ? 'heart.on' : 'heart.off'];
        heart.title = label;
        heart.setAttribute('aria-label', label);
      }
    }
    if (activeFilter === FAVORITE || activeFilter === 'all') updateCards();
  });

  /* 操作卡 + 卡片管理模式：拦截跳转，转交编辑弹窗 */
  grid.addEventListener('click', (e) => {
    const action = e.target.closest('.card.is-action');
    if (action) {
      e.preventDefault();
      if (activeView !== 'nav') return;
      if (action.dataset.action === '__add_card') {
        const defaults = activeFilter === 'all' ? [] : [activeFilter];
        openForm(null, defaults);
      } else if (action.dataset.action === '__manage_cards') {
        toggleCardManage();
      }
      return;
    }
    const card = e.target.closest('.card.is-editable');
    if (card) {
      e.preventDefault();
      e.stopPropagation();
      if (activeView !== 'nav') return;
      openEditCard(card.dataset.id);
    }
  });

  // 点击站内/自研作品卡片时按当前语言/主题拼接跳转参数（第三方外链保持原样）
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a.card-link');
    if (!a || !a.dataset.url || a.closest('.card.is-editable')) return;
    if (a.dataset.relay === '1' || !a.dataset.external) a.href = C.relayUrl(a.dataset.url);
  });

  let dragCardId = null;
  function clearDragMarks() {
    grid.querySelectorAll('.is-dragging,.is-drag-over').forEach((x) => x.classList.remove('is-dragging', 'is-drag-over'));
  }
  grid.addEventListener('dragstart', (e) => {
    if (activeView !== 'nav' || !cardManageMode) return;
    const c = e.target.closest('.card.is-editable');
    if (!c) return;
    dragCardId = c.dataset.id;
    e.dataTransfer.effectAllowed = 'move';
    try { e.dataTransfer.setData('text/plain', dragCardId); } catch (err) {}
    c.classList.add('is-dragging');
  });
  grid.addEventListener('dragover', (e) => {
    if (activeView !== 'nav' || !cardManageMode || !dragCardId) return;
    const c = e.target.closest('.card.is-editable');
    if (c) { e.preventDefault(); c.classList.add('is-drag-over'); }
  });
  grid.addEventListener('dragleave', (e) => {
    const c = e.target.closest('.card.is-editable');
    if (c) c.classList.remove('is-drag-over');
  });
  grid.addEventListener('drop', (e) => {
    if (activeView !== 'nav' || !cardManageMode || !dragCardId) return;
    const c = e.target.closest('.card.is-editable');
    if (!c) return;
    e.preventDefault();
    const fromId = dragCardId, toId = c.dataset.id;
    dragCardId = null;
    clearDragMarks();
    if (fromId === toId) return;
    if (Store.reorderCards(fromId, toId)) renderGrid();
  });
  grid.addEventListener('dragend', () => { dragCardId = null; clearDragMarks(); });

  /* ---------- 弹窗：站点设置（文案 + 导入导出） ---------- */
  function fillBrandForm() {
    const data = Store.brandData();
    document.querySelector('#cf-hero-zh').value = (data.heroTitle && data.heroTitle.zh) || Store.defaultHero('zh');
    document.querySelector('#cf-hero-en').value = (data.heroTitle && data.heroTitle.en) || Store.defaultHero('en');
    document.querySelector('#cf-motto-zh').value = (data.motto && data.motto.zh) || Store.defaultMotto('zh');
    document.querySelector('#cf-motto-en').value = (data.motto && data.motto.en) || Store.defaultMotto('en');
  }
  function titleHTML(k) {
    const data = Store.brandData();
    const b = BRAND[k];
    const raw = (data.heroTitle && data.heroTitle[k]) || Store.defaultHero(k);
    const eb = esc(b);
    const html = esc(raw).replace(/\{brand\}/g, eb);
    return eb && html.indexOf(eb) !== -1 ? html.replace(eb, '<span class="accent">' + eb + '</span>') : html;
  }
  function mottoHTML(k) {
    const data = Store.brandData();
    const raw = (data.motto && data.motto[k]) || Store.defaultMotto(k);
    return esc(String(raw).replace(/<br\s*\/?>/gi, '\n')).replace(/\n/g, '<br>');
  }
  function applyBrand() {
    heroTitleEl.innerHTML = titleHTML(lang);
    mottoEl.innerHTML = mottoHTML(lang);
  }
  function setTab(name) {
    activeTab = name;
    document.querySelectorAll('.cf-tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
    document.querySelector('#cf-panel-brand').hidden = name !== 'brand';
    document.querySelector('#cf-panel-config').hidden = name !== 'config';
    customStatus('');
    brandStatus.textContent = '';
  }
  function openSettings() {
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    fillBrandForm();
    setTab(activeTab);
    customStatus('');
  }
  function closeSettings() {
    modal.hidden = true;
    if (cardModal.hidden) document.body.style.overflow = '';
  }

  customOpenBtn.addEventListener('click', openSettings);
  document.querySelector('#cf-close').addEventListener('click', closeSettings);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeSettings(); });
  document.querySelectorAll('.cf-tab').forEach((b) => b.addEventListener('click', () => setTab(b.dataset.tab)));

  brandForm.addEventListener('submit', (e) => {
    e.preventDefault();
    Store.setBrand(
      { zh: document.querySelector('#cf-hero-zh').value, en: document.querySelector('#cf-hero-en').value },
      { zh: document.querySelector('#cf-motto-zh').value, en: document.querySelector('#cf-motto-en').value }
    );
    applyBrand();
    fillBrandForm();
    brandStatus.textContent = I18N[lang]['custom.brandSaved'];
  });
  document.querySelector('#cf-brand-reset').addEventListener('click', () => {
    Store.resetBrand();
    applyBrand();
    fillBrandForm();
    brandStatus.textContent = I18N[lang]['custom.brandSaved'];
  });

  document.querySelector('#cf-export').addEventListener('click', () => {
    const payload = Store.exportPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'yufeng-home-config.json';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    customStatus(I18N[lang]['custom.exported']);
  });

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const res = Store.replaceState(parsed);
      applyBrand();
      fillBrandForm();
      renderFilters();
      syncTagUrl();
      renderGrid();
      customStatus(I18N[lang]['custom.imported'].replace('{n}', res.cards));
    } catch (err) {
      customStatus(I18N[lang]['custom.errJson'], true);
    }
    fileInput.value = '';
  });

  document.querySelector('#cf-clear').addEventListener('click', () => {
    if (!confirm(I18N[lang]['custom.confirmClear'])) return;
    Store.clearCustom();
    renderGrid();
    customStatus(I18N[lang]['custom.cleared']);
  });

  /* ---------- 弹窗：导航卡片新增 / 编辑 ---------- */
  function renderFormTags(selected) {
    const sel = new Set(selected || []);
    const all = [FAVORITE].concat(Store.navTags().tags);
    tagsEl.innerHTML = all.map((name) =>
      `<label class="cf-tag-check"><input type="checkbox" value="${esc(name)}"${sel.has(name) ? ' checked' : ''}><span>${esc(name)}</span></label>`
    ).join('');
  }
  function openForm(card, defaultTags) {
    const t = I18N[lang];
    const builtin = Boolean(card && card.builtin);
    editingId = card ? card.id : null;
    document.querySelector('#cf-form-title').textContent = card ? t['custom.edit'] : t['custom.formAdd'];
    document.querySelector('#cf-title-zh').value = card ? card.title : '';
    document.querySelector('#cf-title-en').value = card ? card.titleEn : '';
    document.querySelector('#cf-desc-zh').value = card ? card.desc : '';
    document.querySelector('#cf-desc-en').value = card ? card.descEn : '';
    document.querySelector('#cf-url').value = card ? card.url : '';
    document.querySelector('#cf-color').value = card ? card.color : '#a78bfa';
    renderFormTags(card ? card.tags : (defaultTags || []));

    hiddenField.hidden = !builtin;
    hiddenCheck.checked = Boolean(card && card.hidden);
    editingBuiltinHidden = Boolean(card && card.hidden);
    tagsField.hidden = builtin;
    colorField.hidden = builtin;
    deleteBtn.hidden = !card || builtin;
    // 内置书签只禁用文本/标签/颜色输入，提交按钮保留用于保存隐藏状态
    form.querySelectorAll('input:not(#cf-hidden)').forEach((el) => { el.disabled = builtin; });
    cardStatus(builtin ? t['custom.builtinHidden'] : '');
    cardModal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (!builtin) document.querySelector('#cf-title-zh').focus();
  }
  function openEditCard(id) {
    const project = Store.navProjects().find((p) => p.id === id);
    if (project) openForm(project);
  }
  function closeCardForm() {
    cardModal.hidden = true;
    if (modal.hidden) document.body.style.overflow = '';
    cardStatus('');
  }
  document.querySelector('#card-close').addEventListener('click', closeCardForm);
  cardModal.addEventListener('click', (e) => { if (e.target === cardModal) closeCardForm(); });
  document.querySelector('#cf-cancel').addEventListener('click', closeCardForm);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!cardModal.hidden) closeCardForm();
    else if (!modal.hidden) closeSettings();
  });

  deleteBtn.addEventListener('click', () => {
    if (!editingId || !confirm(I18N[lang]['custom.confirmDelete'])) return;
    if (!Store.deleteCard(editingId)) return;
    closeCardForm();
    renderGrid();
    notify(I18N[lang]['custom.saved']);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const t = I18N[lang];
    const old = editingId ? Store.getCard(editingId) : null;
    if (old && old.kind === 'nav') {
      const hide = hiddenCheck.checked;
      const res = Store.setBuiltinHidden(old.id, hide);
      if (res === null) return cardStatus(t['custom.builtinReadonly'], true);
      closeCardForm();
      renderGrid();
      if (hide !== editingBuiltinHidden) notify(hide ? t['custom.hiddenSaved'] : t['custom.shownSaved']);
      return;
    }
    const title = document.querySelector('#cf-title-zh').value.trim().slice(0, 40);
    const titleEn = document.querySelector('#cf-title-en').value.trim().slice(0, 40);
    const url = document.querySelector('#cf-url').value.trim().slice(0, 500);
    if (!title && !titleEn) return cardStatus(t['custom.errName'], true);
    if (!Store.validUrl(url)) return cardStatus(t['custom.errUrl'], true);
    const checked = [...tagsEl.querySelectorAll('input:checked')].map((i) => i.value);
    const pickedColor = document.querySelector('#cf-color').value;
    const fields = {
      title: title, titleEn: titleEn,
      desc: document.querySelector('#cf-desc-zh').value.trim().slice(0, 120),
      descEn: document.querySelector('#cf-desc-en').value.trim().slice(0, 120),
      url: url,
      color: /^#[0-9a-fA-F]{6}$/.test(pickedColor) ? pickedColor : '#a78bfa',
      tags: checked
    };
    if (editingId) {
      const res = Store.updateCard(editingId, fields);
      if (!res.ok) return cardStatus(res.error === 'builtin' ? t['custom.builtinReadonly'] : t['custom.errUrl'], true);
    } else {
      const res = Store.addCard(fields);
      if (!res.ok) return cardStatus(lang === 'en' ? 'Card limit reached' : '卡片数量已达上限', true);
    }
    closeCardForm();
    renderGrid();
    notify(t['custom.saved']);
  });

  /* ---------- 中英文切换 ---------- */
  const langToggle = document.querySelector('#lang-toggle');
  function applyLanguage(next) {
    const t = I18N[next];
    C.applyI18n(I18N, next, { titleKey: 'meta.title', descKey: 'meta.desc' });
    langToggle.textContent = next === 'zh' ? 'EN' : '中';
    langToggle.setAttribute('aria-label', t['lang.aria']);
    if (window.YFTheme) window.YFTheme.onLangChange();
    applyBrand();
    fillBrandForm();
    syncViewUI();
    renderFilters();
    renderGrid();
    if (!cardModal.hidden && editingId) {
      const project = Store.navProjects().find((p) => p.id === editingId);
      if (project && !project.builtin) renderFormTags(project.tags);
    }
  }
  langToggle.addEventListener('click', () => {
    lang = C.saveLang(lang === 'zh' ? 'en' : 'zh');
    applyLanguage(lang);
  });

  /* ---------- 多配色主题 ---------- */
  const THEME_MAP = new Map(THEMES.map((t) => [t.id, t]));
  const themePicker = document.querySelector('#theme-picker');
  const themeToggle = document.querySelector('#theme-toggle');
  const themeMenu = document.querySelector('#theme-menu');
  const themeColor = document.querySelector('#theme-color');
  const root = document.documentElement;
  let currentTheme = 'dark';
  function renderThemeMenu() {
    themeMenu.innerHTML = THEMES.map((t) => {
      const on = t.id === currentTheme;
      return `<button class="theme-opt" type="button" role="menuitemradio" data-theme-id="${t.id}" aria-checked="${on}">` +
        `<span class="theme-swatch" style="background:${t.swatch}"></span><span>${lang === 'en' ? t.en : t.zh}</span>` +
        `<span class="theme-check" aria-hidden="true">✓</span></button>`;
    }).join('');
  }
  function setMenuOpen(open) {
    themeMenu.hidden = !open;
    themeToggle.setAttribute('aria-expanded', String(open));
  }
  function applyTheme(id) {
    const t = THEME_MAP.get(id) || THEME_MAP.get('dark');
    currentTheme = t.id;
    root.setAttribute('data-theme', t.id);
    root.setAttribute('data-theme-mode', C.themeMode(t.id));
    themeColor.setAttribute('content', t.meta);
    renderThemeMenu();
    try { localStorage.setItem('yf-theme', t.id); } catch (e) { /* 隐私模式下忽略 */ }
  }
  let savedTheme = null;
  try { savedTheme = localStorage.getItem('yf-theme'); } catch (e) { /* 隐私模式下忽略 */ }
  const urlTheme = urlParams.get('theme');
  applyTheme(THEME_MAP.has(urlTheme) ? urlTheme : (THEME_MAP.has(savedTheme) ? savedTheme : 'dark'));
  themeToggle.addEventListener('click', () => setMenuOpen(themeMenu.hidden));
  themeMenu.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-theme-id]');
    if (!btn) return;
    applyTheme(btn.dataset.themeId);
    setMenuOpen(false);
  });
  document.addEventListener('click', (e) => { if (!themePicker.contains(e.target)) setMenuOpen(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenuOpen(false); });
  window.YFTheme = { onLangChange: renderThemeMenu };

  /* ---------- 滚动进度条 ---------- */
  const progress = document.querySelector('#progress');
  const onScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    progress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 滚动揭示 ---------- */
  let revealObserver;
  function bindReveal(els) {
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { en.target.classList.add('in'); revealObserver.unobserve(en.target); }
        });
      }, { threshold: 0.12 });
    }
    els.forEach((e) => revealObserver.observe(e));
  }

  /* ---------- 搜索引擎聚合 ---------- */
  (function () {
    const KEY = 'yf-web-engine';
    const form = document.querySelector('#web-search-form');
    const input = document.querySelector('#web-search-input');
    const picker = document.querySelector('#web-picker');
    const trigger = document.querySelector('#web-engine-trigger');
    const name = document.querySelector('#web-engine-name');
    const menu = document.querySelector('#web-engine-menu');
    const byId = (id) => ENGINES.find((e) => e.id === id);
    let active = 'baidu';
    try { const saved = localStorage.getItem(KEY); if (saved && byId(saved)) active = saved; } catch (e) {}

    menu.innerHTML = ENGINES.map((e) =>
      `<button class="web-engine-option" type="button" role="option" data-engine="${e.id}" aria-selected="false" data-i18n="${e.labelKey}">${I18N[lang][e.labelKey]}</button>`
    ).join('');
    const options = [...menu.querySelectorAll('.web-engine-option')];

    function openMenu(v) {
      menu.hidden = !v;
      trigger.setAttribute('aria-expanded', String(v));
    }
    function selectEngine(id) {
      const eng = byId(id);
      if (!eng) return;
      active = id;
      form.action = eng.action;
      input.name = eng.param;
      trigger.dataset.engine = id;
      name.dataset.i18n = eng.labelKey;
      name.textContent = I18N[lang][eng.labelKey];
      options.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.engine === id)));
      try { localStorage.setItem(KEY, id); } catch (e) {}
      openMenu(false);
    }
    trigger.addEventListener('click', () => openMenu(menu.hidden));
    options.forEach((b) => b.addEventListener('click', () => selectEngine(b.dataset.engine)));
    document.addEventListener('click', (e) => { if (!picker.contains(e.target)) openMenu(false); });
    selectEngine(active);

    form.addEventListener('submit', (e) => {
      if (!(input.value || '').trim()) e.preventDefault();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') openMenu(false);
      // 作为浏览器主页时，Ctrl/Cmd+K 直接聚焦搜索
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        input.focus();
        input.select();
      }
    });
  })();

  /* ---------- 右上角实时时钟 ---------- */
  (function () {
    const el = document.querySelector('#clock');
    if (!el) return;
    function tick() {
      const d = new Date();
      const locale = lang === 'zh' ? 'zh-CN' : 'en-US';
      const time = pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds());
      const date = new Intl.DateTimeFormat(locale, { month: 'numeric', day: 'numeric', weekday: 'short' }).format(d);
      el.innerHTML = '<span class="clock-time">' + time + '</span><span class="clock-date">' + date + '</span>';
      el.title = new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeStyle: 'medium' }).format(d);
    }
    tick();
    setInterval(tick, 1000);
  })();

  /* ---------- 初始化 ---------- */
  viewSwitch.addEventListener('click', (e) => {
    const btn = e.target.closest('.view-tab');
    if (!btn) return;
    setView(btn.dataset.view);
  });

  document.querySelector('#year').textContent = new Date().getFullYear();
  applyLanguage(lang);
  bindReveal(document.querySelectorAll('.reveal'));
  if (initialTool) {
    // 侧栏精选作品落地：确保作品视图、清空筛选后定位
    activeWorkTag = 'all';
    searchInput.value = '';
    renderFilters();
    renderGrid();
    spotlightTool(initialTool);
  }
})();
