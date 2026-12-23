/**
 * 2048 玩家身份 + Appwrite 云端排行榜
 * 复用微信小游戏同款 Appwrite 项目与 leaderboard_2048 集合（schema 一致）。
 * 唯一标识 playerId 同时作为 openid 字段与文档 $id，天然一人一条记录。
 *
 * 榜单策略：每页 100 名，首次打开请求并写缓存；之后打开直接读缓存不请求。
 * 仅结算时提交成绩并刷新首页 100 名；榜单滚到底部自动加载下一页 100 名并缓存。
 */
(function () {
    'use strict';

    // 手机端仅展示原始棋盘，不加载玩家档案 / 云端榜，也不发起 Appwrite 请求
    if (window.YF2048IsDesktop === false) return;

    const APPWRITE = {
        endpoint: 'https://nyc.cloud.appwrite.io/v1',
        projectId: '69c7f22a00040e5b5f2a',
        databaseId: '69c7f347002fe9bdeb07',
        collectionId: 'leaderboard_2048',
        mode: 'classic'
    };
    const PROFILE_KEY = 'yf2048.profile';
    const BOARD_KEY = 'yf2048.board';
    const PAGE_SIZE = 100;
    const DOC_PATH = `${APPWRITE.endpoint}/databases/${APPWRITE.databaseId}/collections/${APPWRITE.collectionId}/documents`;
    const I18n = window.YF2048I18n;
    const t = (key, vars) => I18n ? I18n.t(key, vars) : key;

    function q(method, attribute, values) {
        const query = { method };
        if (attribute) query.attribute = attribute;
        if (values !== undefined) query.values = Array.isArray(values) ? values : [values];
        return JSON.stringify(query);
    }

    function uuid() {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') {
            return window.crypto.randomUUID().replace(/-/g, '');
        }
        return (Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)).slice(0, 32);
    }

    function randomNickname() {
        const prefixes = I18n ? I18n.nicknamePrefixes() : ['Player'];
        const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
        const suffix = I18n && I18n.lang === 'en'
            ? String(Math.floor(100 + Math.random() * 900))
            : String(Math.floor(1000 + Math.random() * 9000));
        return prefix + ' ' + suffix;
    }

    function loadProfile() {
        let saved = null;
        try {
            saved = JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null');
        } catch (_) {
            saved = null;
        }
        const profile = {
            playerId: saved && typeof saved.playerId === 'string' && /^[a-zA-Z][a-zA-Z0-9_]{4,35}$/.test(saved.playerId)
                ? saved.playerId
                : 'wf_' + uuid(),
            nickname: saved && typeof saved.nickname === 'string' && saved.nickname.trim()
                ? saved.nickname.trim().slice(0, 16)
                : randomNickname(),
            bestScore: Math.max(0, Number(saved && saved.bestScore) || 0),
            maxTile: Math.max(2, Number(saved && saved.maxTile) || 2),
            games: Math.max(0, Number(saved && saved.games) || 0),
            startedAt: Date.now(),
            cloudBestScore: Math.max(0, Number(saved && saved.cloudBestScore) || 0),
            hasDoc: Boolean(saved && saved.hasDoc)
        };
        saveProfile(profile);
        return profile;
    }

    function saveProfile(profile) {
        try {
            localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
        } catch (_) {
            // 隐私模式或存储满时仅内存运行
        }
    }

    function loadCache() {
        try {
            const data = JSON.parse(localStorage.getItem(BOARD_KEY) || 'null');
            if (data && data.v === 1 && data.mode === APPWRITE.mode && Array.isArray(data.docs) && data.docs.length) {
                return data;
            }
        } catch (_) {}
        return null;
    }

    function saveCache(docs, total, fetchedAt) {
        try {
            localStorage.setItem(BOARD_KEY, JSON.stringify({
                v: 1,
                mode: APPWRITE.mode,
                docs,
                total,
                fetchedAt: fetchedAt || Date.now()
            }));
        } catch (_) {}
    }

    const T = window.YF2048Titles;
    const profile = loadProfile();
    const el = {
        name: document.getElementById('player-name'),
        id: document.getElementById('player-id'),
        pTitle: document.getElementById('p-title'),
        best: document.getElementById('p-best'),
        tile: document.getElementById('p-tile'),
        games: document.getElementById('p-games'),
        rank: document.getElementById('p-rank'),
        status: document.getElementById('sync-status'),
        editBtn: document.getElementById('edit-name-btn'),
        nameInput: document.getElementById('player-name-input'),
        refreshBtn: document.getElementById('refresh-board'),
        rankList: document.getElementById('rank-list'),
        boardFoot: document.querySelector('.board-foot'),
        titleCurrent: document.getElementById('title-current'),
        titleProgress: document.getElementById('title-progress-bar'),
        titleList: document.getElementById('title-list')
    };

    let topDocs = [];
    let boardTotal = 0;
    let boardLoaded = false;
    let loadingPage = false;
    let lastState = { score: profile.bestScore, maxTile: profile.maxTile };
    let syncing = false;
    let pendingSync = false;

    let lastStatus = null;
    function setStatus(key, kind, vars) {
        lastStatus = { key, kind: kind || 'idle', vars };
        if (!el.status) return;
        el.status.textContent = t(key, vars);
        el.status.dataset.kind = kind || 'idle';
    }

    // 与微信端 renderer.js#formatLeaderboardPlayTime 一致：今天/1天前/3天前/7天前/1月前
    function formatPlayTime(ts) {
        const time = Number(ts) || 0;
        if (time <= 0) return '';
        const days = Math.max(0, (Date.now() - time) / 86400000);
        if (days < 1) return t('time.today');
        if (days < 3) return t('time.d1');
        if (days < 7) return t('time.d3');
        if (days < 30) return t('time.d7');
        return t('time.m1');
    }

    function renderTitleCard() {
        if (!T) return;
        const snap = T.buildSnapshot(profile.maxTile);
        const currentText = snap.current && I18n ? I18n.titleName(snap.current.id) : (snap.current ? snap.current.name : t('profile.noTitle'));
        if (el.titleCurrent) el.titleCurrent.textContent = currentText;
        if (el.pTitle) {
            el.pTitle.textContent = currentText;
            if (snap.current) el.pTitle.style.color = snap.current.color;
        }
        if (el.titleProgress) el.titleProgress.style.width = snap.progressPercent + '%';
        if (el.titleList) {
            el.titleList.innerHTML = snap.list.map((tier) => {
                const cls = 'title-row ' + (tier.isCurrent ? 'is-current' : tier.unlocked ? 'is-unlocked' : 'is-locked');
                const fullName = I18n ? I18n.titleName(tier.id) : tier.name;
                const shortName = I18n ? I18n.titleShort(tier.id) : tier.shortName;
                return `<div class="${cls}" title="${escapeHtml(fullName)}">
                    <span class="title-dot" style="color:${tier.color};background:${tier.color}"></span>
                    <span class="title-name">${escapeHtml(shortName)}</span>
                    <span class="title-threshold">${tier.threshold}</span>
                </div>`;
            }).join('');
        }
    }

    function renderProfile() {
        if (el.name) el.name.textContent = profile.nickname;
        if (el.id) el.id.textContent = 'ID ' + profile.playerId.slice(0, 8) + '…';
        if (el.best) el.best.textContent = Math.max(profile.bestScore, profile.cloudBestScore);
        if (el.tile) el.tile.textContent = profile.maxTile;
        if (el.games) el.games.textContent = profile.games;
        const me = topDocs.find((doc) => doc.openid === profile.playerId);
        if (el.rank) el.rank.textContent = me ? '#' + (topDocs.indexOf(me) + 1) : (boardLoaded ? t('profile.outside') : '--');
        renderTitleCard();
    }

    function renderBoard() {
        if (!el.rankList) return;
        const anon = t('rank.anonymous');
        if (!topDocs.length) {
            el.rankList.innerHTML = `<li class="rank-empty">${t('rank.empty')}</li>`;
        } else {
            el.rankList.innerHTML = topDocs.map((doc, i) => {
                const isMe = doc.openid === profile.playerId;
                const score = Number(doc.bestScore || doc.score || 0);
                const tile = Number(doc.maxTile || 0);
                const title = T ? T.resolveTitle(tile) : null;
                const titleName = I18n ? I18n.titleShortByTile(tile) : (title ? T.getTitleShortName(title.name) : '');
                const playTime = formatPlayTime(doc.lastPlayTime);
                return `<li class="rank-row${isMe ? ' is-me' : ''}">
                    <span class="rank-no">${i + 1}</span>
                    <span class="rank-name" title="${escapeHtml(doc.nickname || anon)}">${escapeHtml(doc.nickname || anon)}</span>
                    <span class="rank-title"${title ? ` style="color:${title.color}"` : ''}>${escapeHtml(titleName || '--')}</span>
                    <span class="rank-score">${score.toLocaleString(I18n && I18n.lang === 'en' ? 'en-US' : 'zh-CN')}</span>
                    <span class="rank-time">${playTime || ''}</span>
                </li>`;
            }).join('');
        }
        if (el.boardFoot) {
            const all = boardTotal && topDocs.length >= boardTotal;
            el.boardFoot.textContent = boardLoaded
                ? (all ? t('rank.all', { n: boardTotal || topDocs.length })
                    : t('rank.loaded', { a: topDocs.length, b: boardTotal || '…' }))
                : t('rank.foot');
        }
    }

    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, (c) => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[c]));
    }

    async function api(path, options) {
        const opts = options || {};
        const headers = {
            'X-Appwrite-Project': APPWRITE.projectId
        };
        if (opts.body) headers['Content-Type'] = 'application/json';
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 15000);
        let res;
        try {
            res = await fetch(path, {
                method: opts.method || 'GET',
                headers,
                body: opts.body ? JSON.stringify(opts.body) : undefined,
                cache: 'no-store',
                signal: ctrl.signal
            });
        } finally {
            clearTimeout(timer);
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            const err = new Error(data.message || `HTTP ${res.status}`);
            err.status = res.status;
            err.type = data.type || '';
            throw err;
        }
        return data;
    }

    function formatError(err) {
        const msg = String(err && err.message || err || t('err.unknown'));
        if (err && (err.type === 'general_unknown_origin' || msg.includes('Invalid Origin'))) {
            return t('err.origin');
        }
        if (err && !err.status) return t('err.network');
        return msg;
    }

    function boardParams(offset) {
        const params = new URLSearchParams();
        params.append('queries[]', q('equal', 'mode', APPWRITE.mode));
        params.append('queries[]', q('orderDesc', 'bestScore'));
        params.append('queries[]', q('limit', undefined, PAGE_SIZE));
        if (offset) params.append('queries[]', q('offset', undefined, offset));
        return params.toString();
    }

    function mergeDocs(list) {
        const seen = new Set(topDocs.map((doc) => doc.$id));
        list.forEach((doc) => {
            if (doc && doc.$id && !seen.has(doc.$id)) {
                seen.add(doc.$id);
                topDocs.push(doc);
            }
        });
    }

    // 首次打开（无缓存）或结算后刷新：取前 100 名
    async function loadBoard(options) {
        if (loadingPage) return;
        const opts = options || {};
        loadingPage = true;
        if (el.refreshBtn) el.refreshBtn.disabled = true;
        try {
            const data = await api(`${DOC_PATH}?${boardParams(0)}`);
            topDocs = Array.isArray(data.documents) ? data.documents.slice() : [];
            boardTotal = Number(data.total) || topDocs.length;
            boardLoaded = true;
            saveCache(topDocs, boardTotal);
            renderBoard();
            renderProfile();
            setStatus(opts.afterSync ? 'status.synced' : 'status.connected', 'ok');
        } catch (err) {
            setStatus(t('status.loadFail', { msg: formatError(err) }), 'err');
        } finally {
            loadingPage = false;
            if (el.refreshBtn) el.refreshBtn.disabled = false;
        }
    }

    // 滚到底部追加下一页 100 名，并写回缓存
    async function loadMore() {
        if (loadingPage || !boardLoaded) return;
        if (topDocs.length % PAGE_SIZE !== 0) return;
        if (boardTotal && topDocs.length >= boardTotal) return;
        loadingPage = true;
        const offset = topDocs.length;
        try {
            const data = await api(`${DOC_PATH}?${boardParams(offset)}`);
            const list = Array.isArray(data.documents) ? data.documents : [];
            boardTotal = Number(data.total) || boardTotal;
            mergeDocs(list);
            saveCache(topDocs, boardTotal);
            renderBoard();
            renderProfile();
            setStatus('status.more', 'ok', { a: topDocs.length, b: boardTotal || '…' });
        } catch (err) {
            setStatus(t('status.moreFail', { msg: formatError(err) }), 'err');
        } finally {
            loadingPage = false;
        }
    }

    async function loadSelf() {
        try {
            const doc = await api(`${DOC_PATH}/${encodeURIComponent(profile.playerId)}`);
            profile.hasDoc = true;
            profile.cloudBestScore = Math.max(profile.cloudBestScore, Number(doc.bestScore) || 0);
            profile.maxTile = Math.max(profile.maxTile, Number(doc.maxTile) || 2);
            profile.games = Math.max(profile.games, Number(doc.playCount) || 0);
            if (!localStorage.getItem(PROFILE_KEY + '.nameEdited') && doc.nickname) {
                profile.nickname = String(doc.nickname).slice(0, 16);
            }
            saveProfile(profile);
            renderProfile();
        } catch (err) {
            if (err.status !== 404) {
                setStatus(t('status.selfFail', { msg: formatError(err) }), 'err');
            }
        }
    }

    function buildPayload(state) {
        lastState = state || lastState;
        const score = Math.max(0, Number(state && state.score) || 0);
        const maxTile = Math.max(profile.maxTile, Number(state && state.maxTile) || 2);
        profile.bestScore = Math.max(profile.bestScore, score);
        profile.maxTile = maxTile;
        saveProfile(profile);
        return {
            openid: profile.playerId,
            nickname: profile.nickname,
            mode: APPWRITE.mode,
            score,
            bestScore: profile.bestScore,
            playCount: profile.games,
            playTime: profile.startedAt,
            lastPlayTime: Date.now(),
            maxTile
        };
    }

    // 仅结算（或改昵称）时提交；opts.refreshBoard=false 时只同步档案不重拉榜单
    async function pushRecord(state, opts) {
        if (syncing) {
            pendingSync = true;
            return;
        }
        const options = opts || {};
        syncing = true;
        if (options.refreshBoard !== false) setStatus('status.syncing', 'idle');
        const payload = buildPayload(state);
        try {
            if (!profile.hasDoc) {
                try {
                    await api(DOC_PATH, {
                        method: 'POST',
                        body: { documentId: profile.playerId, data: payload }
                    });
                    profile.hasDoc = true;
                    saveProfile(profile);
                } catch (err) {
                    if (err.status !== 409) throw err;
                    profile.hasDoc = true;
                    saveProfile(profile);
                    await api(`${DOC_PATH}/${encodeURIComponent(profile.playerId)}`, {
                        method: 'PATCH',
                        body: { data: payload }
                    });
                }
            } else {
                await api(`${DOC_PATH}/${encodeURIComponent(profile.playerId)}`, {
                    method: 'PATCH',
                    body: { data: payload }
                });
            }
            profile.cloudBestScore = Math.max(profile.cloudBestScore, payload.bestScore);
            saveProfile(profile);
            renderProfile();
            if (options.refreshBoard === false) {
                const me = topDocs.find((doc) => doc.openid === profile.playerId);
                if (me) me.nickname = profile.nickname;
                saveCache(topDocs, boardTotal);
                renderBoard();
                setStatus('status.nameSynced', 'ok');
            } else {
                await loadBoard({ afterSync: true });
            }
        } catch (err) {
            setStatus(t('status.syncFail', { msg: formatError(err) }), 'err');
        } finally {
            syncing = false;
            if (pendingSync) {
                pendingSync = false;
                pushRecord(state, opts);
            }
        }
    }

    function startEditName() {
        if (!el.nameInput || !el.name) return;
        el.name.style.display = 'none';
        el.nameInput.style.display = 'block';
        el.nameInput.value = profile.nickname;
        el.nameInput.focus();
        el.nameInput.select();
    }

    function commitName() {
        if (!el.nameInput || !el.name) return;
        const next = el.nameInput.value.trim().slice(0, 16);
        el.nameInput.style.display = 'none';
        el.name.style.display = '';
        if (!next || next === profile.nickname) {
            renderProfile();
            return;
        }
        profile.nickname = next;
        try { localStorage.setItem(PROFILE_KEY + '.nameEdited', '1'); } catch (_) {}
        saveProfile(profile);
        renderProfile();
        pushRecord(lastState, { refreshBoard: false });
    }

    if (el.editBtn) el.editBtn.addEventListener('click', startEditName);
    if (el.name) el.name.addEventListener('click', startEditName);
    if (el.nameInput) {
        el.nameInput.addEventListener('keydown', (ev) => {
            if (ev.key === 'Enter') { ev.preventDefault(); commitName(); }
            if (ev.key === 'Escape') {
                el.nameInput.style.display = 'none';
                el.name.style.display = '';
                renderProfile();
            }
        });
        el.nameInput.addEventListener('blur', commitName);
    }
    if (el.refreshBtn) el.refreshBtn.addEventListener('click', () => loadBoard());
    if (el.rankList) {
        el.rankList.addEventListener('scroll', () => {
            const node = el.rankList;
            if (node.scrollTop + node.clientHeight >= node.scrollHeight - 40) loadMore();
        }, { passive: true });
    }
    function renderIdTitle() {
        if (el.id) el.id.title = t('profile.idTitle') + '：' + profile.playerId;
    }
    if (el.id) {
        renderIdTitle();
        el.id.addEventListener('click', () => {
            if (navigator.clipboard) navigator.clipboard.writeText(profile.playerId).catch(() => {});
            el.id.textContent = t('profile.idCopied');
            setTimeout(renderProfile, 1200);
        });
    }
    if (I18n) I18n.onLangChange(() => {
        renderProfile();
        renderBoard();
        renderIdTitle();
        if (lastStatus) setStatus(lastStatus.key, lastStatus.kind, lastStatus.vars);
    });

    // 排行榜高度与左侧栏保持一致，不额外占满视口
    const leftCol = document.querySelector('.left-col');
    const boardPanel = document.querySelector('.board-panel');
    function syncBoardHeight() {
        if (leftCol && boardPanel) boardPanel.style.height = leftCol.offsetHeight + 'px';
    }
    if (window.ResizeObserver && leftCol) {
        new ResizeObserver(syncBoardHeight).observe(leftCol);
    }
    window.addEventListener('resize', syncBoardHeight);
    syncBoardHeight();

    renderProfile();
    const cached = loadCache();
    if (cached) {
        topDocs = cached.docs;
        boardTotal = Number(cached.total) || topDocs.length;
        boardLoaded = true;
        renderBoard();
        renderProfile();
        setStatus('status.cache', 'ok', { n: topDocs.length });
    } else {
        loadBoard();
        loadSelf();
    }

    window.YF2048Identity = {
        getProfile: () => profile,
        onGameStart: () => {
            profile.games += 1;
            profile.startedAt = Date.now();
            profile.bestScore = Math.max(profile.bestScore, Number(localStorage.getItem('2048MaxScore')) || 0);
            saveProfile(profile);
            renderProfile();
        },
        onScore: (state) => {
            if (state && state.score > profile.bestScore) {
                profile.bestScore = state.score;
                saveProfile(profile);
                renderProfile();
            }
            if (state && state.maxTile > profile.maxTile) {
                profile.maxTile = state.maxTile;
                saveProfile(profile);
                renderProfile();
            }
            lastState = state || lastState;
        },
        onGameOver: (state) => {
            pushRecord(state);
        }
    };
})();
