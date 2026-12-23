/**
 * 极简4096 · 中英文切换
 * 与 yufeng 主页同协议：URL ?lang= 优先，其次 localStorage['yf-lang']，默认 zh。
 * 动态文案通过 window.YF2048I18n.t(key) / onLangChange(cb) 获取与刷新。
 */
(function () {
    'use strict';

    const I18N = {
        zh: {
            'meta.title': '极简4096',
            'meta.desc': '极简4096 网页版 —— 桌面端合并数字挑战 2048，云端排行榜、称号与主题配色，与微信小游戏共用数据。',
            'lang.aria': '切换到英文',
            'board.title': '极简4096',
            'board.subtitle': '合并数字，挑战<span>2048</span>！',
            'board.score': '当前分',
            'board.best': '最高分',
            'profile.title': '玩家档案',
            'profile.editName': '改昵称',
            'profile.nameAria': '昵称',
            'profile.nameTitle': '点击修改昵称',
            'profile.idTitle': '点击复制唯一标识',
            'profile.idCopied': '已复制 ID',
            'profile.noTitle': '尚未获得称号',
            'profile.best': '历史最高',
            'profile.tile': '最大方块',
            'profile.games': '总局数',
            'profile.rank': '云端排名',
            'profile.outside': '榜外',
            'theme.title': '主题配色',
            'theme.randomBtn': '🎲 每次刷新随机',
            'theme.pinned': '已固定 · {name}',
            'theme.randomCurrent': '每次刷新随机 · 当前 {name}',
            'title.title': '称号段位',
            'wx.title': '微信小游戏',
            'wx.qrAlt': '极简4096 微信小程序码',
            'wx.qrTitle': '点击查看大图',
            'wx.cardTitle': '极简4096 · 完整版',
            'wx.cardDesc': '撤销 / 成就 / 称号 / 排行榜',
            'help.tag': '操作说明',
            'help.desc': '使用方向键 / WASD 滑动合并方块',
            'help.restart': '新开一局',
            'rank.title': '云端排行榜',
            'rank.refresh': '刷新',
            'rank.headPlayer': '玩家',
            'rank.headTitle': '称号',
            'rank.headScore': '最高分',
            'rank.headTime': '最近',
            'rank.loading': '加载中…',
            'rank.empty': '暂无榜单数据',
            'rank.anonymous': '匿名玩家',
            'rank.foot': '与微信小游戏共用 Appwrite 榜单',
            'rank.all': '已显示全部 {n} 名',
            'rank.loaded': '已加载 {a} / {b} 名 · 下滑加载更多',
            'rank.more': '已加载 {a} / {b} 名',
            'time.today': '今天',
            'time.d1': '1天前',
            'time.d3': '3天前',
            'time.d7': '7天前',
            'time.m1': '1月前',
            'status.connecting': '连接云端…',
            'status.connected': '云端已连接',
            'status.synced': '已同步云端',
            'status.cache': '已载入缓存榜单（{n} 名）',
            'status.syncing': '正在同步云端…',
            'status.nameSynced': '昵称已同步',
            'status.loadFail': '排行榜加载失败：{msg}',
            'status.moreFail': '加载更多失败：{msg}',
            'status.selfFail': '云端档案读取失败：{msg}',
            'status.syncFail': '同步失败：{msg}',
            'err.origin': '当前域名未加入 Appwrite Web 平台白名单',
            'err.network': '网络不可达或请求被拦截',
            'err.unknown': '未知错误',
            'game.win': '👍（。＾▽＾）厉害了 哥们儿',
            'game.over': '游戏结束 啊啦啦啦！/(ㄒoㄒ)/~~',
            'mobile.ctaTitle': '想玩完整版？去微信小游戏',
            'mobile.ctaDesc': '网页版仅供随手试玩；撤销、成就、称号、排行榜等完整玩法<br>都在微信小游戏《极简4096》里',
            'mobile.ctaBtn': '查看小程序码',
            'mobile.ctaHint': '点击可反复打开并长按保存二维码',
            'gate.aria': '前往微信小游戏',
            'gate.close': '关闭',
            'gate.title': '去微信玩《极简4096》',
            'gate.desc': '扫码体验撤销、成就、排行榜等完整功能<br>更多玩法都在微信小游戏里',
            'gate.tip': '长按二维码保存 · 或截图后在微信中识别',
            'lightbox.aria': '极简4096 小程序码大图',
            'lightbox.tip': '长按保存小程序码 · 在微信中扫码玩《极简4096》完整版'
        },
        en: {
            'meta.title': 'Mini 4096',
            'meta.desc': 'Mini 4096 on the web — merge tiles to 2048 with a shared cloud leaderboard, titles and themes.',
            'lang.aria': 'Switch to Chinese',
            'board.title': 'Mini 4096',
            'board.subtitle': 'Merge tiles to reach <span>2048</span>!',
            'board.score': 'Score',
            'board.best': 'Best',
            'profile.title': 'Player Profile',
            'profile.editName': 'Edit',
            'profile.nameAria': 'Nickname',
            'profile.nameTitle': 'Click to edit nickname',
            'profile.idTitle': 'Click to copy unique ID',
            'profile.idCopied': 'ID copied',
            'profile.noTitle': 'No title yet',
            'profile.best': 'Best',
            'profile.tile': 'Max Tile',
            'profile.games': 'Games',
            'profile.rank': 'Rank',
            'profile.outside': 'Unranked',
            'theme.title': 'Themes',
            'theme.randomBtn': '🎲 Randomize on reload',
            'theme.pinned': 'Pinned · {name}',
            'theme.randomCurrent': 'Random on reload · {name}',
            'title.title': 'Titles',
            'wx.title': 'WeChat Mini Game',
            'wx.qrAlt': 'Mini 4096 WeChat Mini Program QR code',
            'wx.qrTitle': 'Click to enlarge',
            'wx.cardTitle': 'Mini 4096 · Full Edition',
            'wx.cardDesc': 'Undo / Achievements / Titles / Ranks',
            'help.tag': 'Controls',
            'help.desc': 'Arrow keys / WASD to slide & merge tiles',
            'help.restart': 'New Game',
            'rank.title': 'Leaderboard',
            'rank.refresh': 'Refresh',
            'rank.headPlayer': 'Player',
            'rank.headTitle': 'Title',
            'rank.headScore': 'Best',
            'rank.headTime': 'Last',
            'rank.loading': 'Loading…',
            'rank.empty': 'No rankings yet',
            'rank.anonymous': 'Anonymous',
            'rank.foot': 'Shared Appwrite leaderboard with the WeChat game',
            'rank.all': 'All {n} players shown',
            'rank.loaded': 'Loaded {a} / {b} · scroll for more',
            'rank.more': 'Loaded {a} / {b}',
            'time.today': 'Today',
            'time.d1': '1d ago',
            'time.d3': '3d ago',
            'time.d7': '7d ago',
            'time.m1': '1mo ago',
            'status.connecting': 'Connecting…',
            'status.connected': 'Connected',
            'status.synced': 'Synced',
            'status.cache': 'Cached leaderboard ({n} players)',
            'status.syncing': 'Syncing…',
            'status.nameSynced': 'Nickname synced',
            'status.loadFail': 'Leaderboard failed: {msg}',
            'status.moreFail': 'Load more failed: {msg}',
            'status.selfFail': 'Profile load failed: {msg}',
            'status.syncFail': 'Sync failed: {msg}',
            'err.origin': 'Domain not whitelisted in Appwrite Web Platforms',
            'err.network': 'Network unreachable or request blocked',
            'err.unknown': 'Unknown error',
            'game.win': '👍 You did it! 2048 reached',
            'game.over': 'Game over — no moves left',
            'mobile.ctaTitle': 'Want the full game? Play on WeChat',
            'mobile.ctaDesc': 'This web page is just a quick taste. Undo, achievements, titles and leaderboards<br>are all in the WeChat Mini Game 极简4096',
            'mobile.ctaBtn': 'Show Mini Program QR',
            'mobile.ctaHint': 'Tap anytime to reopen · long-press to save',
            'gate.aria': 'Open WeChat Mini Game',
            'gate.close': 'Close',
            'gate.title': 'Play 极简4096 on WeChat',
            'gate.desc': 'Scan for undo, achievements and leaderboards<br>the full experience lives in the WeChat Mini Game',
            'gate.tip': 'Long-press to save · or screenshot and scan in WeChat',
            'lightbox.aria': 'Mini 4096 QR code',
            'lightbox.tip': 'Long-press to save · scan in WeChat for the full game'
        }
    };

    // 主题名称：[中文全名, 英文全名, 中文短名, 英文短名]
    const THEME_NAMES = {
        classic: ['极简白昼', 'Minimal Day', '白昼', 'Day'],
        sprout: ['松针花园', 'Pine Garden', '松针', 'Pine'],
        harbor: ['深海港湾', 'Deep Harbor', '深海', 'Harbor'],
        ember: ['余烬晚霞', 'Ember Sunset', '晚霞', 'Ember'],
        aurora: ['极光棱镜', 'Aurora Prism', '极光', 'Aurora'],
        citrus: ['晴空万里', 'Clear Sky', '晴空', 'Sky'],
        stellar: ['星空科技', 'Stellar Tech', '星空', 'Stellar']
    };

    // 12 档称号：[中文全名, 英文全名, 中文短名, 英文短名]
    const TITLE_NAMES = {
        rookie: ['🌱 萌新起步 · 512', '🌱 Fresh Start · 512', '萌新起步', 'Rookie'],
        intermediate: ['✨ 渐入佳境 · 1024', '✨ Getting There · 1024', '渐入佳境', 'Rising'],
        advanced: ['🎯 熟练玩家 · 2048', '🎯 Skilled Player · 2048', '熟练玩家', 'Skilled'],
        skilled: ['🚀 进阶高手 · 4096', '🚀 Advanced Player · 4096', '进阶高手', 'Advanced'],
        proficient: ['🔥 资深玩家 · 8192', '🔥 Veteran · 8192', '资深玩家', 'Veteran'],
        expert: ['🏆 顶尖高手 · 16384', '🏆 Top Player · 16384', '顶尖高手', 'Elite'],
        strategist: ['⚡ 策略大师 · 32768', '⚡ Strategy Master · 32768', '策略大师', 'Master'],
        elite: ['💎 合并宗师 · 65536', '💎 Merge Grandmaster · 65536', '合并宗师', 'Grandmaster'],
        ceiling: ['🧠 脑力巅峰 · 131072', '🧠 Peak Intellect · 131072', '脑力巅峰', 'Peak'],
        mythic: ['🌟 数字贤者 · 262144', '🌟 Number Sage · 262144', '数字贤者', 'Sage'],
        forbidden: ['♾️ 理论极限 · 524288', '♾️ Theoretical Limit · 524288', '理论极限', 'Limit'],
        mathgod: ['⚛️ 数字之神 · 1048576', '⚛️ Number God · 1048576', '数字之神', 'God']
    };

    const NAME_PREFIXES = {
        zh: ['星尘旅人', '御风棋手', '数字行者', '无声推演', '方块工匠', '暮色观测者', '纸上玩家', '微光旅者'],
        en: ['Stardust', 'Wind Player', 'Tile Walker', 'Quiet Mind', 'Block Smith', 'Dusk Watcher', 'Paper Player', 'Glow Wanderer']
    };

    let current = 'zh';
    const listeners = [];

    function t(key, vars) {
        const raw = (I18N[current] || I18N.zh)[key] || (I18N.zh[key]) || key;
        if (!vars) return raw;
        return String(raw).replace(/\{(\w+)\}/g, (m, k) => (vars[k] === undefined ? m : String(vars[k])));
    }

    function lookup(map, id, enIndex, zhIndex) {
        const row = map[id];
        if (!row) return '';
        return row[current === 'en' ? enIndex : zhIndex];
    }
    const themeName = (id) => lookup(THEME_NAMES, id, 1, 0);
    const themeShort = (id) => lookup(THEME_NAMES, id, 3, 2);
    const titleName = (id) => lookup(TITLE_NAMES, id, 1, 0);
    const titleShort = (id) => lookup(TITLE_NAMES, id, 3, 2);
    const titleShortByTile = (tile) => {
        const tier = window.YF2048Titles && window.YF2048Titles.resolveTitle(tile);
        return tier ? titleShort(tier.id) : '';
    };
    const nicknamePrefixes = () => NAME_PREFIXES[current];

    function applyLanguage(next) {
        current = next === 'en' ? 'en' : 'zh';
        const dict = I18N[current];
        document.documentElement.lang = current === 'zh' ? 'zh-CN' : 'en';
        document.title = dict['meta.title'];
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) metaDesc.setAttribute('content', dict['meta.desc']);
        document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = dict[el.dataset.i18n] || ''; });
        document.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = dict[el.dataset.i18nHtml] || ''; });
        document.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', dict[el.dataset.i18nAria] || ''); });
        document.querySelectorAll('[data-i18n-title]').forEach((el) => { el.setAttribute('title', dict[el.dataset.i18nTitle] || ''); });
        document.querySelectorAll('[data-i18n-alt]').forEach((el) => { el.setAttribute('alt', dict[el.dataset.i18nAlt] || ''); });
        const toggle = document.getElementById('lang-toggle');
        if (toggle) {
            toggle.textContent = current === 'zh' ? 'EN' : '中';
            toggle.setAttribute('aria-label', dict['lang.aria']);
        }
        listeners.forEach((fn) => fn(current));
        window.dispatchEvent(new Event('langchange'));
    }

    function setLang(next) {
        current = next === 'en' ? 'en' : 'zh';
        try { localStorage.setItem('yf-lang', current); } catch (_) {}
        applyLanguage(current);
    }

    // URL 参数优先（从 yufeng 主页接力），其次 localStorage
    const urlLang = new URLSearchParams(location.search).get('lang');
    if (urlLang === 'zh' || urlLang === 'en') {
        current = urlLang;
        try { localStorage.setItem('yf-lang', current); } catch (_) {}
    } else {
        try {
            const saved = localStorage.getItem('yf-lang');
            if (saved === 'zh' || saved === 'en') current = saved;
        } catch (_) {}
    }

    window.YF2048I18n = {
        t,
        get lang() { return current; },
        setLang,
        onLangChange: (fn) => listeners.push(fn),
        themeName, themeShort, titleName, titleShort, titleShortByTile, nicknamePrefixes
    };

    function bindToggle() {
        const toggle = document.getElementById('lang-toggle');
        if (toggle) {
            toggle.addEventListener('click', () => setLang(current === 'zh' ? 'en' : 'zh'));
        }
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => { applyLanguage(current); bindToggle(); });
    } else {
        applyLanguage(current);
        bindToggle();
    }
})();
