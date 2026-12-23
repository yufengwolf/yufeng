/* 极简4096 · 主题配色（移植自微信端 config/theme.js，适配 Web 全局配色与满屏背景）
 * 背景图路径统一为 ./assets/bg/<id>.jpg，直接用新生成的高清图覆盖同名文件即可。
 * classic.jpg 为预留位，缺失时自动降级为纯色渐变。
 */
(function () {
    'use strict';

    if (!window.YF2048IsDesktop) {
        window.YF2048Theme = { apply: function () {}, getCurrent: function () { return null; } };
        return;
    }

    var STORAGE_KEY = 'yf2048.theme';
    var I18n = window.YF2048I18n;

    function hexToRgba(hex, alpha) {
        var h = String(hex || '').replace('#', '');
        if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
        if (!/^[0-9a-fA-F]{6}$/.test(h)) return hex;
        var r = parseInt(h.slice(0, 2), 16);
        var g = parseInt(h.slice(2, 4), 16);
        var b = parseInt(h.slice(4, 6), 16);
        return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha + ')';
    }

    function buildVars(theme) {
        var dark = theme.dark;
        var v = {
            '--theme-overlay': dark
                ? 'linear-gradient(180deg, rgba(7, 11, 22, .16), rgba(7, 11, 22, .32))'
                : 'linear-gradient(180deg, rgba(255, 255, 255, .18), rgba(255, 255, 255, .32))',
            '--theme-fallback': theme.fallback,
            '--panel-bg': dark ? 'rgba(16, 22, 36, .46)' : 'rgba(255, 252, 246, .48)',
            '--panel-border': dark ? 'rgba(255, 255, 255, .18)' : 'rgba(' + theme.border + ', .26)',
            '--panel-text': dark ? '#dbe4f0' : theme.text,
            '--panel-strong': dark ? '#f8fafc' : theme.strong,
            '--panel-muted': dark ? '#9aa8bd' : theme.muted,
            '--panel-row': dark ? 'rgba(255, 255, 255, .08)' : 'rgba(' + theme.border + ', .16)',
            '--panel-row-me': dark ? 'rgba(255, 255, 255, .18)' : theme.rowMe,
            '--accent': theme.accent,
            '--accent-soft': dark ? 'rgba(255, 255, 255, .12)' : 'rgba(' + theme.border + ', .14)',
            '--mini-border': dark ? 'rgba(255, 255, 255, .24)' : 'rgba(' + theme.border + ', .38)',
            '--container-bg': hexToRgba(theme.container, dark ? .50 : .54),
            '--board-title': theme.title,
            '--board-sub': dark ? '#c4d0e0' : theme.text,
            '--score-bg': hexToRgba(theme.scoreBg, .78),
            '--score-text': theme.scoreText,
            '--grid-bg': hexToRgba(theme.gridBg, dark ? .46 : .48),
            '--cell-bg': theme.cellBg,
            '--gameover-bg': dark ? 'rgba(12, 18, 30, .56)' : 'rgba(255, 255, 255, .50)',
            '--shadow': dark ? 'rgba(0, 0, 0, .28)' : 'rgba(72, 60, 50, .10)'
        };
        theme.tiles.forEach(function (bg, i) {
            v['--tile-bg-' + i] = hexToRgba(bg, .88);
            v['--tile-fg-' + i] = (i < 2 && theme.tileTextDark) ? theme.tileTextDark : theme.tileTextLight;
        });
        return v;
    }

    var THEMES = [
        {
            id: 'classic', name: '极简白昼', short: '白昼', dark: false,
            bg: './assets/bg/classic.jpg', fallback: 'linear-gradient(160deg, #faf5ec 0%, #e9dcc7 100%)',
            swatches: ['#f6f1e7', '#b99263', '#f2b179', '#3c3a32'],
            border: '168, 141, 102', text: '#634c2f', strong: '#4b3822', muted: '#9a8362',
            rowMe: 'rgba(242, 177, 121, .34)', accent: '#8f7a66', container: '#fcf4e9',
            title: '#a88d66', scoreBg: '#b99263', scoreText: '#faf3e0', gridBg: '#bbada0',
            cellBg: 'rgba(238, 228, 218, .35)', tileTextDark: '#776e65', tileTextLight: '#f9f6f2',
            tiles: ['#eee4da', '#ede0c8', '#f2b179', '#f59563', '#f67c5f', '#f65e3b',
                '#edcf72', '#edcc61', '#edc850', '#edc53f', '#edc22e', '#e6b82e', '#3c3a32']
        },
        {
            id: 'sprout', name: '松针花园', short: '松针', dark: false,
            bg: './assets/bg/sprout.jpg', fallback: 'linear-gradient(160deg, #eef6ef 0%, #c9dfc3 100%)',
            swatches: ['#eef6ef', '#5b7c4d', '#abd67d', '#1d5a24'],
            border: '91, 124, 77', text: '#3f5c44', strong: '#2f4c35', muted: '#6d876d',
            rowMe: 'rgba(158, 203, 122, .38)', accent: '#5b7c4d', container: '#f5faf1',
            title: '#5b7c4d', scoreBg: '#6f8f68', scoreText: '#f7fcf4', gridBg: '#8fae83',
            cellBg: 'rgba(238, 246, 234, .40)', tileTextDark: '#35513b', tileTextLight: '#f7fcf4',
            tiles: ['#f2f8ea', '#e3f0d3', '#c7e2a7', '#abd67d', '#8ec85e', '#71b148',
                '#5ea03d', '#4f8d36', '#3d7a2f', '#2d6928', '#1d5a24', '#165020', '#10461f']
        },
        {
            id: 'harbor', name: '深海港湾', short: '深海', dark: false,
            bg: './assets/bg/harbor.jpg', fallback: 'linear-gradient(160deg, #eef6fb 0%, #b8d8e8 100%)',
            swatches: ['#eef6fb', '#2e6f95', '#5bbad5', '#073854'],
            border: '46, 111, 149', text: '#2c5770', strong: '#17425a', muted: '#608298',
            rowMe: 'rgba(91, 186, 213, .34)', accent: '#2e6f95', container: '#f2f9fd',
            title: '#2e6f95', scoreBg: '#4b7c9a', scoreText: '#f6fbff', gridBg: '#7aa7bf',
            cellBg: 'rgba(238, 248, 253, .38)', tileTextDark: '#25526c', tileTextLight: '#f6fbff',
            tiles: ['#e7f5fb', '#d1edf8', '#b1def2', '#8ecfe9', '#68bedf', '#46add5',
                '#2c9ccc', '#158ac2', '#0679b0', '#0a6391', '#0c4d72', '#094360', '#073854']
        },
        {
            id: 'ember', name: '余烬晚霞', short: '晚霞', dark: false,
            bg: './assets/bg/ember.jpg', fallback: 'linear-gradient(160deg, #fff4ec 0%, #f6cfb5 100%)',
            swatches: ['#fff4ec', '#b65b3c', '#ff9b54', '#5d1714'],
            border: '182, 91, 60', text: '#7d4933', strong: '#6d3926', muted: '#a4715c',
            rowMe: 'rgba(255, 155, 84, .36)', accent: '#b65b3c', container: '#fff8f2',
            title: '#b65b3c', scoreBg: '#b66b4f', scoreText: '#fff7f2', gridBg: '#d19a7e',
            cellBg: 'rgba(255, 244, 236, .40)', tileTextDark: '#7c4631', tileTextLight: '#fff7f2',
            tiles: ['#fff0e2', '#ffe1c7', '#ffc89c', '#ffad75', '#ff935e', '#f57d4d',
                '#e46a3e', '#d35731', '#b84528', '#983321', '#7b251a', '#6a1f17', '#5d1714']
        },
        {
            id: 'aurora', name: '极光棱镜', short: '极光', dark: true,
            bg: './assets/bg/aurora.jpg', fallback: 'linear-gradient(160deg, #0f1724 0%, #1b2d4a 100%)',
            swatches: ['#0f1724', '#14b8a6', '#8b5cf6', '#f43f5e'],
            container: '#111b2b', title: '#5eead4', scoreBg: '#14b8a6', scoreText: '#f8fafc',
            gridBg: '#1e2b42', cellBg: 'rgba(148, 163, 184, .13)',
            tileTextDark: '#f8fafc', tileTextLight: '#f8fafc',
            tiles: ['#12314c', '#144e63', '#0f766e', '#0d9488', '#14b8a6', '#06b6d4',
                '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#e879f9', '#f43f5e']
        },
        {
            id: 'citrus', name: '晴空万里', short: '晴空', dark: false,
            bg: './assets/bg/citrus.jpg', fallback: 'linear-gradient(160deg, #eef6ff 0%, #bfdbfe 100%)',
            swatches: ['#eef6ff', '#2563eb', '#60a5fa', '#172554'],
            border: '37, 99, 235', text: '#2b4a86', strong: '#1e3a8a', muted: '#5d7ab0',
            rowMe: 'rgba(96, 165, 250, .34)', accent: '#2563eb', container: '#f5f9ff',
            title: '#2563eb', scoreBg: '#3b82f6', scoreText: '#ffffff', gridBg: '#93b8ee',
            cellBg: 'rgba(239, 246, 255, .45)', tileTextDark: '#1e3a8a', tileTextLight: '#ffffff',
            tiles: ['#eff6ff', '#dbeafe', '#bfdbfe', '#93c5fd', '#60a5fa', '#3b82f6',
                '#2563eb', '#1d4ed8', '#1e40af', '#1e3a8a', '#172554', '#12204a', '#0c1a3a']
        },
        {
            id: 'stellar', name: '星空科技', short: '星空', dark: true,
            bg: './assets/bg/stellar.jpg', fallback: 'linear-gradient(160deg, #0a0e1a 0%, #1a2240 100%)',
            swatches: ['#0a0e1a', '#4a9eff', '#8b5cf6', '#f43f5e'],
            container: '#121a2c', title: '#7bb8ff', scoreBg: '#4a9eff', scoreText: '#ffffff',
            gridBg: '#1e2942', cellBg: 'rgba(255, 255, 255, .09)',
            tileTextDark: '#ffffff', tileTextLight: '#ffffff',
            tiles: ['#1a2240', '#243056', '#2d3d70', '#364c8a', '#405ca4', '#4a9eff',
                '#5f7fff', '#7a6fff', '#8b5cf6', '#a855f7', '#d946ef', '#e83dbe', '#f43f5e']
        }
    ].map(function (t) {
        t.vars = buildVars(t);
        return t;
    });

    var byId = Object.create(null);
    THEMES.forEach(function (t) { byId[t.id] = t; });

    function loadState() {
        try {
            var s = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
            return { pinned: Boolean(s.pinned), id: byId[s.id] ? s.id : null, lastRandom: s.lastRandom || null };
        } catch (e) {
            return { pinned: false, id: null, lastRandom: null };
        }
    }

    function saveState(state) {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
    }

    function pickRandom(state) {
        var pool = THEMES.filter(function (t) { return t.id !== state.lastRandom; });
        if (!pool.length) pool = THEMES;
        var next = pool[Math.floor(Math.random() * pool.length)];
        state.lastRandom = next.id;
        return next;
    }

    var current = null;
    var tabsEl = null;
    var modeEl = null;

    function renderTabs(state) {
        if (!tabsEl) return;
        tabsEl.innerHTML = THEMES.map(function (t) {
            var active = current && current.id === t.id;
            var dots = t.swatches.map(function (c) {
                return '<i style="background:' + c + '"></i>';
            }).join('');
            var shortName = I18n ? I18n.themeShort(t.id) : t.short;
            return '<button class="theme-tab' + (active ? ' is-active' : '') + '" type="button" data-theme="' + t.id + '" aria-pressed="' + active + '">'
                + '<span class="theme-dots">' + dots + '</span><span class="theme-tab-name">' + shortName + '</span></button>';
        }).join('');

        if (modeEl) {
            var name = I18n ? I18n.themeName(current.id) : current.name;
            modeEl.textContent = I18n
                ? I18n.t(state.pinned ? 'theme.pinned' : 'theme.randomCurrent', { name: name })
                : (state.pinned ? '已固定 · ' + name : '每次刷新随机 · 当前 ' + name);
        }
        var randomBtn = document.getElementById('theme-random-btn');
        if (randomBtn) randomBtn.classList.toggle('is-active', !state.pinned);
    }

    function apply(id, pin) {
        var theme = byId[id] || THEMES[0];
        var state = loadState();
        if (pin) {
            state.pinned = true;
            state.id = theme.id;
        } else {
            state.pinned = false;
            state.lastRandom = theme.id; // 避免连续刷新抽到同一套
        }
        saveState(state);
        current = theme;

        var root = document.documentElement;
        Object.keys(theme.vars).forEach(function (k) { root.style.setProperty(k, theme.vars[k]); });
        root.setAttribute('data-theme', theme.id);
        root.setAttribute('data-theme-mode', theme.dark ? 'dark' : 'light');
        document.body.style.backgroundImage = theme.vars['--theme-overlay'] + ', url("' + theme.bg + '"), ' + theme.vars['--theme-fallback'];
        document.body.style.backgroundSize = 'cover, cover, cover';
        document.body.style.backgroundPosition = 'center';
        document.body.style.backgroundAttachment = 'fixed';
        renderTabs(state);
        return theme;
    }

    function init() {
        tabsEl = document.getElementById('theme-tabs');
        modeEl = document.getElementById('theme-mode');
        var state = loadState();
        if (state.pinned && state.id) {
            apply(state.id, true);
        } else {
            apply(pickRandom(state).id, false);
        }

        if (tabsEl) tabsEl.addEventListener('click', function (ev) {
            var btn = ev.target.closest('.theme-tab');
            if (!btn) return;
            apply(btn.getAttribute('data-theme'), true);
        });
        var randomBtn = document.getElementById('theme-random-btn');
        if (randomBtn) randomBtn.addEventListener('click', function () {
            apply(pickRandom(loadState()).id, false);
        });
    }

    if (I18n) I18n.onLangChange(function () {
        if (current) renderTabs(loadState());
    });

    window.YF2048Theme = {
        themes: THEMES,
        apply: apply,
        getCurrent: function () { return current; },
        getState: loadState
    };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
