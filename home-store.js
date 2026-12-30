/* =========================================================
   主页数据层（window.YFStore）
   - 作品：实时派生自 rail.js 的 SITES（kind=work，只读，标签独立于导航标签）
   - 导航：defaults.js 的内置外链书签（kind=nav，可隐藏）+ 用户自定义卡片（kind=custom）
   - 导航标签、卡片顺序、隐藏状态、文案统一持久化到 localStorage['yf-home-config']（v7）
   本文件不直接操作 DOM；界面层通过 YFStore 的方法读写数据。
   ========================================================= */
(function () {
  'use strict';

  var KEY = 'yf-home-config';
  var VERSION = 7;
  var MAX_CARDS = 400;
  var MAX_TAGS = 20;
  var clean = function (v, max) { return String(v == null ? '' : v).trim().slice(0, max); };

  var DEFAULTS = window.YF_HOME_DEFAULTS || { tags: [], favorite: '常访问', defaultIcon: '', cards: [] };
  var I18N = window.YF_HOME_I18N || { zh: {}, en: {} };
  var FAVORITE = DEFAULTS.favorite || '常访问';
  var DEFAULT_ICON = DEFAULTS.defaultIcon || '<circle cx="12" cy="12" r="9"></circle>';
  var OTHER = '其他';
  var DEFAULT_TAG_IDS = { 开发: 'dev', 娱乐: 'fun', 学习: 'learn', 办公: 'work', 运营: 'ops', 其他: 'other' };
  var TAG_ID_RE = /^[a-z0-9][a-z0-9_-]{0,31}$/i;
  var RESERVED = new Set(['全部', FAVORITE]);
  var FIXED_TAGS = new Set(['全部', FAVORITE, OTHER]);
  var BUILTIN_NAV_IDS = new Set((DEFAULTS.cards || []).map(function (c) { return c.id; }));

  var isBuiltinCard = function (c) { return Boolean(c && BUILTIN_NAV_IDS.has(c.id)); };
  var isEditableTag = function (name) { return !FIXED_TAGS.has(name); };

  var state = blankState();

  function defaultNavCards() {
    return (DEFAULTS.cards || []).map(function (c) {
      return Object.assign({}, c, { kind: 'nav', tags: (c.tags || []).slice() });
    });
  }
  function blankState() {
    var tags = (DEFAULTS.tags || []).slice();
    return {
      v: VERSION, heroTitle: {}, motto: {},
      tags: tags,
      tagIds: normTagIds(null, tags),
      cards: defaultNavCards(),
      hiddenBuiltin: []
    };
  }

  /* ---------- 作品：由 rail.js SITES 实时派生 ---------- */
  function workProjects() {
    var sites = (window.YF_RAIL_DATA && window.YF_RAIL_DATA.sites) || [];
    return sites.filter(function (s) { return s && !s.home; }).map(function (s) {
      var title = s.zh || s.en || s.id;
      var titleEn = s.en || s.zh || s.id;
      return {
        id: 'own_' + s.id, siteId: s.id, kind: 'work',
        builtin: true, custom: false, hidden: false,
        title: title, titleEn: titleEn,
        desc: s.descZh || '', descEn: s.descEn || '',
        en: { title: titleEn, desc: s.descEn || s.descZh || '' },
        tags: (s.tags || []).slice(),
        url: s.url || '', type: s.type || 'external', status: s.status || 'online',
        color: s.color || '#a78bfa', icon: s.icon || DEFAULT_ICON
      };
    });
  }
  function workTags() {
    var out = [];
    workProjects().forEach(function (p) {
      p.tags.forEach(function (tag) {
        if (tag !== FAVORITE && out.indexOf(tag) === -1) out.push(tag);
      });
    });
    return out;
  }

  /* ---------- 导航：内置书签 + 自定义卡片 ---------- */
  function navProjects() {
    var hidden = state.hiddenBuiltin || [];
    return state.cards.map(function (c) {
      var builtin = isBuiltinCard(c);
      return {
        id: c.id, kind: builtin ? 'nav' : 'custom',
        builtin: builtin, custom: !builtin,
        hidden: builtin && hidden.indexOf(c.id) !== -1,
        title: c.title || c.titleEn, titleEn: c.titleEn || c.title,
        desc: c.desc || c.descEn, descEn: c.descEn || c.desc,
        en: { title: c.titleEn || c.title, desc: c.descEn || c.desc },
        tags: (c.tags || []).slice(), url: c.url, color: c.color, icon: c.icon,
        type: c.type, status: c.status
      };
    });
  }

  /* ---------- 导航标签与稳定 URL id ---------- */
  function hashTagId(name) {
    var h = 2166136261;
    for (var i = 0; i < name.length; i++) { h ^= name.charCodeAt(i); h = Math.imul(h, 16777619); }
    return 't_' + (h >>> 0).toString(36);
  }
  function normTagIds(raw, tags) {
    var src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    var used = new Set(['all', 'fav']);
    var out = {};
    function claim(name, id) {
      if (!id || !TAG_ID_RE.test(id) || used.has(id)) return false;
      used.add(id);
      out[name] = id;
      return true;
    }
    tags.forEach(function (name) {
      if (claim(name, clean(src[name], 32))) return;
      if (DEFAULT_TAG_IDS[name] && claim(name, DEFAULT_TAG_IDS[name])) return;
      var base = hashTagId(name);
      var id = base;
      var n = 2;
      while (used.has(id)) id = base + '_' + n++;
      used.add(id);
      out[name] = id;
    });
    return out;
  }
  function allocTagId(name) {
    var used = Object.values(state.tagIds || {});
    var base = hashTagId(name);
    var id = base;
    var n = 2;
    while (used.indexOf(id) !== -1) id = base + '_' + n++;
    return id;
  }
  function tagUrlKey(name) {
    if (name === FAVORITE) return 'fav';
    return (state.tagIds && state.tagIds[name]) || '';
  }
  function tagFromUrl(key) {
    if (!key) return '';
    if (key === 'fav') return FAVORITE;
    var ids = state.tagIds || {};
    var names = Object.keys(ids);
    for (var i = 0; i < names.length; i++) if (ids[names[i]] === key) return names[i];
    if (key === FAVORITE || state.tags.indexOf(key) !== -1) return key;
    return '';
  }

  /* ---------- 校验与规范化 ---------- */
  // 允许 https 外链与站内相对路径（./、../、/），拒绝 javascript: 与协议相对 //
  function validUrl(u) {
    return /^(https?:\/\/|\.?\.?\/)/i.test(u) && !/^\/\//.test(u) && (function () {
      try { new URL(u, location.origin); return true; } catch (e) { return false; }
    })();
  }
  function newId() { return 'c_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  function normTags(arr, known) {
    var out = [];
    var seen = new Set();
    (Array.isArray(arr) ? arr : []).forEach(function (x) {
      var name = clean(x, 16);
      if (!name || name === '全部' || seen.has(name)) return;
      seen.add(name);
      out.push(name);
      if (known && known.indexOf(name) === -1 && !RESERVED.has(name)) known.push(name);
    });
    return out;
  }
  function normCards(arr) {
    var out = [];
    var seen = new Set();
    (Array.isArray(arr) ? arr : []).slice(0, MAX_CARDS).forEach(function (c) {
      if (!c || typeof c !== 'object') return;
      if (c.kind === 'work') return; // 作品由 rail.js SITES 实时派生，不接受持久化/导入的 work 卡片
      var title = clean(c.title, 40);
      var titleEn = clean(c.titleEn, 40);
      if (!title && !titleEn) return;
      var id = clean(c.id, 48);
      if (!/^[a-zA-Z0-9_-]{1,48}$/.test(id) || seen.has(id)) id = newId();
      seen.add(id);
      var url = clean(c.url, 500);
      var color = /^#[0-9a-fA-F]{6}$/.test(clean(c.color, 7)) ? clean(c.color, 7) : '#a78bfa';
      out.push({
        id: id, title: title, titleEn: titleEn,
        desc: clean(c.desc, 120), descEn: clean(c.descEn, 120),
        url: url && validUrl(url) ? url : '',
        type: c.type === 'internal' ? 'internal' : 'external',
        status: c.status === 'pending' ? 'pending' : 'online',
        kind: BUILTIN_NAV_IDS.has(id) ? 'nav' : 'custom',
        color: color, icon: clean(c.icon, 400) || DEFAULT_ICON,
        tags: normTags(c.tags, null)
      });
    });
    return out;
  }
  // 旧版 v4 配置迁移：categories 转用途标签，frequent 转「常访问」
  function migrateLegacy(obj) {
    var map = { frequent: FAVORITE, tool: '开发', demo: '娱乐', notes: '学习', service: '办公' };
    var tags = (DEFAULTS.tags || []).slice();
    (Array.isArray(obj.categories) ? obj.categories : []).forEach(function (c) {
      var name = clean(c && (c.zh || c.en), 16);
      if (name && !RESERVED.has(name) && tags.indexOf(name) === -1) tags.push(name);
    });
    var catMap = new Map((obj.categories || []).map(function (c) { return [c.id, clean(c.zh || c.en, 16)]; }));
    var cards = (Array.isArray(obj.cards) ? obj.cards : []).map(function (c) {
      var oldTags = (c && Array.isArray(c.tags)) ? c.tags : [];
      var mapped = oldTags.map(function (x) { return map[x] || catMap.get(x) || x; });
      return Object.assign({}, c, { tags: mapped });
    });
    return { tags: tags.slice(0, MAX_TAGS), cards: cards };
  }
  function withDefaults(custom) {
    var base = defaultNavCards();
    var seenIds = new Set(base.map(function (c) { return c.id; }));
    return base.concat(custom.filter(function (c) {
      if (seenIds.has(c.id)) return false;
      seenIds.add(c.id);
      return true;
    }));
  }
  function normHidden(arr, cards) {
    var present = new Set(cards.filter(isBuiltinCard).map(function (c) { return c.id; }));
    var out = [];
    (Array.isArray(arr) ? arr : []).forEach(function (id) {
      var key = clean(id, 48);
      if (present.has(key) && out.indexOf(key) === -1) out.push(key);
    });
    return out;
  }
  function normText(v) {
    if (typeof v === 'string') { var s = clean(v, 80); return s ? { zh: s, en: s } : {}; }
    if (!v || typeof v !== 'object') return {};
    var zh = clean(v.zh, 80), en = clean(v.en, 80);
    var out = {};
    if (zh) out.zh = zh;
    if (en) out.en = en;
    return out;
  }
  function normalize(raw) {
    var obj = Array.isArray(raw) ? { cards: raw } : (raw && typeof raw === 'object' ? raw : {});
    // 旧版配置只存自定义卡片，内置站点是固定渲染的；迁移时必须并回默认卡片池
    var legacy = !Array.isArray(obj.tags) && Boolean(obj.categories || (obj.v && obj.v < 5));
    var migrated = legacy ? migrateLegacy(obj) : null;
    var tags = [];
    if (Array.isArray(obj.tags)) normTags(obj.tags, tags);
    else if (migrated) tags = migrated.tags;
    else tags = (DEFAULTS.tags || []).slice();
    // 「其他」固定最后，不参与用户排序与改名删除
    tags = tags.filter(function (x) { return !RESERVED.has(x) && x !== OTHER; }).slice(0, MAX_TAGS - 1);
    tags.push(OTHER);

    var cards;
    if (legacy) {
      cards = withDefaults(normCards(migrated.cards));
    } else {
      cards = normCards(obj.cards);
      // 修复 v5 初次迁移丢失内置卡片：有自定义卡片但一个内置导航卡片都没有时补回默认池
      if (obj.v === 5 && cards.length && !cards.some(isBuiltinCard)) cards = withDefaults(cards);
    }
    // v7 起自研作品统一从 rail.js SITES 实时派生，旧配置里的 own_* 持久化卡片直接移除
    cards = cards.filter(function (c) { return !/^own_/.test(c.id); });
    // 修复旧版把站内相对路径清空的内置卡片
    var defaultById = new Map((DEFAULTS.cards || []).map(function (c) { return [c.id, c]; }));
    cards.forEach(function (c) {
      if (!c.url && defaultById.has(c.id)) c.url = defaultById.get(c.id).url || '';
    });
    // 导航卡片上出现但导航标签栏没有的标签补进标签栏，避免孤儿标签
    cards.forEach(function (c) {
      c.tags.forEach(function (name) {
        if (!RESERVED.has(name) && name !== OTHER && tags.indexOf(name) === -1 && tags.length < MAX_TAGS - 1) tags.push(name);
      });
    });
    // 重新保证「其他」在最后
    tags = tags.filter(function (x) { return x !== OTHER; }).slice(0, MAX_TAGS - 1);
    tags.push(OTHER);

    return {
      v: VERSION,
      heroTitle: normText(obj.heroTitle),
      motto: normText(obj.motto),
      tags: tags,
      tagIds: normTagIds(obj.tagIds, tags),
      cards: cards,
      hiddenBuiltin: normHidden(obj.hiddenBuiltin, cards)
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        state = normalize(JSON.parse(raw));
        save(); // 旧版本配置（v4/v5/v6）规范化后立即写回最新结构
      } else {
        state = blankState();
      }
    } catch (e) { state = blankState(); }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
    catch (e) { return false; }
  }

  /* ---------- 文案 ---------- */
  function defaultHero(k) { return k === 'zh' ? '⌈ {brand} ⌋ 的空间' : "⌈ {brand} ⌋'s Space"; }
  function defaultMotto(k) {
    var d = (I18N[k] || I18N.zh || {})['hero.asideValue'] || '';
    return d.replace(/<br\s*\/?>/gi, '\n');
  }
  function brandData() {
    return {
      heroTitle: Object.assign({}, state.heroTitle),
      motto: Object.assign({}, state.motto)
    };
  }
  function setBrand(heroTitleInput, mottoInput) {
    state.heroTitle = normText(heroTitleInput);
    state.motto = normText(mottoInput);
    save();
  }
  function resetBrand() {
    state.heroTitle = {};
    state.motto = {};
    save();
  }

  /* ---------- 导航标签操作（不影响作品及作品标签） ---------- */
  function navTags() {
    return { tags: state.tags.slice(), tagIds: Object.assign({}, state.tagIds) };
  }
  function addTag(raw) {
    var name = clean(raw, 16);
    if (!name) return { ok: false, error: 'empty' };
    if (!isEditableTag(name) || state.tags.indexOf(name) !== -1) return { ok: false, error: 'exists' };
    if (state.tags.length >= MAX_TAGS) return { ok: false, error: 'limit' };
    var otherIdx = state.tags.indexOf(OTHER);
    if (otherIdx === -1) state.tags.push(name);
    else state.tags.splice(otherIdx, 0, name); // 始终插在「其他」之前
    state.tagIds = state.tagIds || {};
    state.tagIds[name] = allocTagId(name);
    save();
    return { ok: true, name: name };
  }
  function renameTag(oldName, raw) {
    if (!isEditableTag(oldName)) return { ok: false };
    var next = clean(raw, 16);
    if (!next || next === oldName || !isEditableTag(next) || state.tags.indexOf(next) !== -1) return { ok: false };
    var idx = state.tags.indexOf(oldName);
    if (idx === -1) return { ok: false };
    state.tags[idx] = next;
    // 标签改名保留原稳定 id，URL ?tag= 无需变化，旧链接继续有效
    state.tagIds = state.tagIds || {};
    state.tagIds[next] = state.tagIds[oldName] || allocTagId(next);
    delete state.tagIds[oldName];
    state.cards.forEach(function (c) {
      c.tags = c.tags.map(function (x) { return x === oldName ? next : x; });
    });
    save();
    return { ok: true, name: next, oldName: oldName };
  }
  function deleteTag(name) {
    if (!isEditableTag(name)) return { ok: false, archived: 0 };
    var idx = state.tags.indexOf(name);
    if (idx === -1) return { ok: false, archived: 0 };
    state.tags.splice(idx, 1);
    if (state.tagIds) delete state.tagIds[name];
    var archived = 0;
    state.cards.forEach(function (c) {
      var i = c.tags.indexOf(name);
      if (i === -1) return;
      c.tags.splice(i, 1);
      // 兜底标签「其他」：被删标签替换为「其他」，卡片本身不删
      if (c.tags.indexOf(OTHER) === -1) c.tags.push(OTHER);
      archived++;
    });
    save();
    return { ok: true, archived: archived };
  }
  function reorderTags(fromName, toName) {
    if (!isEditableTag(fromName) || !isEditableTag(toName) || fromName === toName) return false;
    var from = state.tags.indexOf(fromName);
    var to = state.tags.indexOf(toName);
    if (from === -1 || to === -1 || from === to) return false;
    var item = state.tags.splice(from, 1)[0];
    state.tags.splice(to, 0, item);
    save();
    return true;
  }

  /* ---------- 导航卡片操作 ---------- */
  function toggleFavorite(id) {
    var c = state.cards.find(function (x) { return x.id === id; });
    if (!c) return null;
    var idx = c.tags.indexOf(FAVORITE);
    var on;
    if (idx === -1) { c.tags.push(FAVORITE); on = true; }
    else { c.tags.splice(idx, 1); on = false; }
    save();
    return { card: c, on: on };
  }
  function sanitizeCustom(input, id) {
    input = input || {};
    var title = clean(input.title, 40);
    var titleEn = clean(input.titleEn, 40);
    var url = clean(input.url, 500);
    var pickedColor = clean(input.color, 7);
    return {
      id: id, title: title, titleEn: titleEn,
      desc: clean(input.desc, 120), descEn: clean(input.descEn, 120),
      url: url,
      type: 'external', status: 'online', kind: 'custom',
      color: /^#[0-9a-fA-F]{6}$/.test(pickedColor) ? pickedColor : '#a78bfa',
      icon: clean(input.icon, 400) || DEFAULT_ICON,
      tags: normTags(input.tags, null)
    };
  }
  function addCard(input) {
    if (state.cards.length >= MAX_CARDS) return { ok: false, error: 'limit' };
    var card = sanitizeCustom(input, newId());
    state.cards.push(card);
    save();
    return { ok: true, card: card };
  }
  function updateCard(id, input) {
    var idx = state.cards.findIndex(function (c) { return c.id === id; });
    if (idx === -1 || isBuiltinCard(state.cards[idx])) return { ok: false, error: 'builtin' };
    var card = sanitizeCustom(input, id);
    state.cards[idx] = card;
    save();
    return { ok: true, card: card };
  }
  function deleteCard(id) {
    var card = state.cards.find(function (c) { return c.id === id; });
    if (!card || isBuiltinCard(card)) return false;
    state.cards = state.cards.filter(function (c) { return c.id !== id; });
    save();
    return true;
  }
  function clearCustom() {
    state.cards = state.cards.filter(isBuiltinCard);
    save();
  }
  function setBuiltinHidden(id, hidden) {
    var card = state.cards.find(function (c) { return c.id === id; });
    if (!card || !isBuiltinCard(card)) return null;
    var list = state.hiddenBuiltin || (state.hiddenBuiltin = []);
    var idx = list.indexOf(id);
    if (hidden && idx === -1) list.push(id);
    else if (!hidden && idx !== -1) list.splice(idx, 1);
    save();
    return Boolean(hidden);
  }
  function reorderCards(fromId, toId) {
    if (fromId === toId) return false;
    var from = state.cards.findIndex(function (x) { return x.id === fromId; });
    var to = state.cards.findIndex(function (x) { return x.id === toId; });
    if (from === -1 || to === -1 || from === to) return false;
    var item = state.cards.splice(from, 1)[0];
    state.cards.splice(to, 0, item);
    save();
    return true;
  }
  function getCard(id) {
    return state.cards.find(function (c) { return c.id === id; }) || null;
  }

  /* ---------- 导入 / 导出 ---------- */
  function exportPayload() {
    var zh = I18N.zh || {}, en = I18N.en || {};
    var heroTitle = {
      zh: (state.heroTitle && state.heroTitle.zh) || defaultHero('zh'),
      en: (state.heroTitle && state.heroTitle.en) || defaultHero('en')
    };
    var motto = {
      zh: (state.motto && state.motto.zh) || defaultMotto('zh'),
      en: (state.motto && state.motto.en) || defaultMotto('en')
    };
    return {
      app: 'yufeng-home', v: VERSION, exportedAt: new Date().toISOString(),
      heroTitle: heroTitle,
      motto: motto,
      favorite: FAVORITE,
      tags: state.tags.slice(),
      tagIds: Object.assign({}, state.tagIds),
      hiddenBuiltin: (state.hiddenBuiltin || []).slice(),
      note: 'Navigation tags, bookmark cards and hidden built-in bookmarks are editable; works come from rail.js SITES.',
      cards: state.cards.map(function (c) {
        return Object.assign({}, c, { kind: isBuiltinCard(c) ? 'nav' : 'custom', tags: (c.tags || []).slice() });
      })
    };
  }
  function replaceState(raw) {
    state = normalize(raw);
    save();
    return { cards: state.cards.length };
  }

  load();

  window.YFStore = {
    VERSION: VERSION,
    validUrl: validUrl,
    works: workProjects,
    workTags: workTags,
    navProjects: navProjects,
    navTags: navTags,
    brandData: brandData,
    defaultHero: defaultHero,
    defaultMotto: defaultMotto,
    setBrand: setBrand,
    resetBrand: resetBrand,
    tagUrlKey: tagUrlKey,
    tagFromUrl: tagFromUrl,
    toggleFavorite: toggleFavorite,
    addTag: addTag,
    renameTag: renameTag,
    deleteTag: deleteTag,
    reorderTags: reorderTags,
    getCard: getCard,
    addCard: addCard,
    updateCard: updateCard,
    deleteCard: deleteCard,
    clearCustom: clearCustom,
    setBuiltinHidden: setBuiltinHidden,
    reorderCards: reorderCards,
    exportPayload: exportPayload,
    replaceState: replaceState
  };
})();
