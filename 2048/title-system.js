/**
 * 极简4096 称号体系（移植自微信小游戏 games/2048/title-system.js，v7.1）
 * 12 档：玩家段 6 档（512~16384）+ 极限段 6 档（32768~1048576）
 * 仅保留纯数据与纯函数，不依赖任何宿主环境。
 */
(function () {
    'use strict';

    const TIER_1 = Object.freeze([
        Object.freeze({ id: 'rookie',       name: '🌱 萌新起步 · 512',    threshold: 512,    rank: 1, color: '#22C55E', grade: 'player' }),
        Object.freeze({ id: 'intermediate', name: '✨ 渐入佳境 · 1024',   threshold: 1024,   rank: 2, color: '#10B981', grade: 'player' }),
        Object.freeze({ id: 'advanced',     name: '🎯 熟练玩家 · 2048',   threshold: 2048,   rank: 3, color: '#06B6D4', grade: 'player' }),
        Object.freeze({ id: 'skilled',      name: '🚀 进阶高手 · 4096',   threshold: 4096,   rank: 4, color: '#3B82F6', grade: 'player' }),
        Object.freeze({ id: 'proficient',   name: '🔥 资深玩家 · 8192',   threshold: 8192,   rank: 5, color: '#6366F1', grade: 'player' }),
        Object.freeze({ id: 'expert',       name: '🏆 顶尖高手 · 16384',  threshold: 16384,  rank: 6, color: '#8B5CF6', grade: 'player' })
    ]);
    const TIER_2 = Object.freeze([
        Object.freeze({ id: 'strategist',   name: '⚡ 策略大师 · 32768',   threshold: 32768,   rank: 100, color: '#F59E0B', grade: 'master' }),
        Object.freeze({ id: 'elite',        name: '💎 合并宗师 · 65536',   threshold: 65536,   rank: 101, color: '#FBBF24', grade: 'master' }),
        Object.freeze({ id: 'ceiling',      name: '🧠 脑力巅峰 · 131072',  threshold: 131072,  rank: 102, color: '#EAB308', grade: 'master' }),
        Object.freeze({ id: 'mythic',       name: '🌟 数字贤者 · 262144',  threshold: 262144,  rank: 103, color: '#A855F7', grade: 'transcendent' }),
        Object.freeze({ id: 'forbidden',    name: '♾️ 理论极限 · 524288',  threshold: 524288,  rank: 104, color: '#EC4899', grade: 'transcendent' }),
        Object.freeze({ id: 'mathgod',      name: '⚛️ 数字之神 · 1048576', threshold: 1048576, rank: 105, color: '#FFD700', grade: 'transcendent' })
    ]);
    const ALL = TIER_1.concat(TIER_2);

    function resolveTitle(maxTile) {
        const tile = Math.max(0, Number(maxTile) || 0);
        let result = null;
        for (let i = 0; i < ALL.length; i++) {
            if (tile >= ALL[i].threshold) result = ALL[i];
            else break;
        }
        return result ? Object.assign({}, result, { tier: tile >= TIER_2[0].threshold ? 2 : 1 }) : null;
    }

    function getNextTitle(maxTile) {
        const tile = Math.max(0, Number(maxTile) || 0);
        const current = resolveTitle(tile);
        let next = null;
        for (let i = 0; i < ALL.length; i++) {
            if (ALL[i].threshold > tile) { next = ALL[i]; break; }
        }
        let progressPercent = 0;
        if (next && current) {
            const span = next.threshold - current.threshold;
            progressPercent = span > 0 ? Math.min(100, Math.max(0, ((tile - current.threshold) / span) * 100)) : 0;
        } else if (next) {
            progressPercent = Math.min(100, (tile / next.threshold) * 100);
        } else {
            progressPercent = 100;
        }
        return { current, next, progressPercent: Math.round(progressPercent) };
    }

    // 从 "🌱 萌新起步 · 512" 提取中文短名，用于列宽受限的排行榜
    function getTitleShortName(fullName) {
        if (!fullName) return '';
        const beforeDot = String(fullName).split(' · ')[0];
        const stripped = beforeDot.replace(/^[^\u4e00-\u9fff]+/, '').trim();
        return stripped || String(fullName);
    }

    function buildSnapshot(maxTile) {
        const tile = Math.max(0, Number(maxTile) || 0);
        const info = getNextTitle(tile);
        const unlocked = ALL.filter((t) => tile >= t.threshold).map((t) => t.id);
        return {
            maxTile: tile,
            current: info.current,
            next: info.next,
            progressPercent: info.progressPercent,
            unlocked,
            list: ALL.map((t) => ({
                id: t.id,
                name: t.name,
                shortName: getTitleShortName(t.name),
                threshold: t.threshold,
                rank: t.rank,
                color: t.color,
                grade: t.grade,
                tier: t.threshold >= TIER_2[0].threshold ? 2 : 1,
                unlocked: tile >= t.threshold,
                isCurrent: Boolean(info.current && info.current.id === t.id)
            }))
        };
    }

    window.YF2048Titles = {
        TIER_1, TIER_2, ALL,
        resolveTitle,
        getNextTitle,
        getTitleShortName,
        buildSnapshot
    };
})();
