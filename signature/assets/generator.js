/* 签名生成器：内嵌书法字形轮廓（OFL 1.1 开源字体子集，二进制路径数据）
 * 字库覆盖 GB2312 全部 6763 汉字 + 拉丁数字标点；按片懒加载：
 *   - 常用热片（约 680 字，覆盖姓名 / 公司 / 品牌高频字）约 230KB
 *   - 其余汉字每 480 字一片，输入里的字落在哪片才请求哪片
 * 解码为 Path2D 后由本程序完成签名排版：错落、斜势、节奏、收笔长尾。
 * 不调用任何系统字体，字形数据随页面打包，跨设备渲染一致。 */
(function (root) {
  'use strict';

  var PACK_DIR = 'assets/glyphs/';
  var QUANT = 2;

  /* 风格参数：track 字距系数 / slant 右倾 / rise 行势上扬 / tilt 逐字倾角
   * wave 基线起伏 / scaleVar 字号涨落 / tail 收尾长尾强度 / widthF,heightF 版面占比 */
  var STYLES = {
    xing: {
      zh: '行书连笔', en: 'Running hand',
      pack: 'xing', color: '#151515',
      track: 0.88, slant: 0.10, rise: 0.045, tilt: 0.030, wave: 0.018,
      scaleVar: 0.10, tail: 0.95, widthF: 0.80, heightF: 0.58, seed: 3,
    },
    hard: {
      zh: '硬笔行楷', en: 'Pen regular',
      pack: 'hard', color: '#1a1a1a',
      track: 0.93, slant: 0.06, rise: 0.026, tilt: 0.020, wave: 0.010,
      scaleVar: 0.06, tail: 0.50, widthF: 0.80, heightF: 0.58, seed: 7,
    },
    brush: {
      zh: '毛笔行楷', en: 'Ink brush',
      pack: 'brush', color: '#111111',
      track: 0.86, slant: 0.08, rise: 0.036, tilt: 0.028, wave: 0.022,
      scaleVar: 0.12, tail: 1.15, widthF: 0.80, heightF: 0.60, seed: 11,
    },
    script: {
      zh: '英文花体', en: 'Latin script',
      pack: 'script', color: '#151515',
      track: 1.00, slant: 0.02, rise: 0.03, tilt: 0.012, wave: 0.006,
      scaleVar: 0.04, tail: 0, widthF: 0.80, heightF: 0.50, seed: 5,
    },
  };

  var HAS_CJK = /[\u2e80-\u9fff\uf900-\ufaff\u3400-\u4dbf]/;
  var SILENT_PUNCT = /[·・\-—–_'"“”‘’()（）\[\]【】,，.。、!！?？:：;；\/\\|]/;

  /* ---------- 字库索引与分片 ---------- */
  var INDEX = root.YufengGlyphIndex || { hot: 0, rest: 480, chars: '' };
  var CHARS = INDEX.chars || '';
  var HOT = INDEX.hot | 0;
  var REST = INDEX.rest | 0 || 480;
  var charPosMap = null;

  function charPos(ch) {
    if (!charPosMap) {
      charPosMap = Object.create(null);
      for (var i = 0; i < CHARS.length; i++) charPosMap[CHARS[i]] = i;
    }
    var p = charPosMap[ch];
    return p === undefined ? -1 : p;
  }

  function shardOf(packKey, ch) {
    if (packKey === 'script') return 0;
    var p = charPos(ch);
    if (p < 0) return -1;
    if (p < HOT) return 0;
    return 1 + Math.floor((p - HOT) / REST);
  }

  var store = {};          /* pack → { raw: { ch: {adv, bytes} } } */
  var doneShards = {};     /* 'pack/i' → true */
  var loadingShards = {};  /* 'pack/i' → Promise */
  var decodeCache = {};

  function readVarint(u8, state) {
    var b = u8[state.p++], n = b & 0x7f, shift = 7;
    while (b & 0x80) { b = u8[state.p++]; n |= (b & 0x7f) << shift; shift += 7; }
    return n;
  }

  function parseShard(packKey, u8) {
    var st = store[packKey] || (store[packKey] = { raw: Object.create(null) });
    var state = { p: 0 };
    var count = readVarint(u8, state);
    for (var i = 0; i < count; i++) {
      var cp = readVarint(u8, state);
      var adv = readVarint(u8, state);
      var len = readVarint(u8, state);
      var ch = String.fromCodePoint(cp);
      st.raw[ch] = { adv: adv, bytes: u8.subarray(state.p, state.p + len) };
      state.p += len;
    }
  }

  function gunzip(u8) {
    if (!(u8[0] === 0x1f && u8[1] === 0x8b)) return Promise.resolve(u8);
    if (typeof DecompressionStream !== 'function') {
      return Promise.reject(new Error('DecompressionStream unsupported'));
    }
    var stream = new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream).arrayBuffer().then(function (buf) { return new Uint8Array(buf); });
  }

  function loadShard(packKey, idx) {
    var key = packKey + '/' + idx;
    if (doneShards[key]) return Promise.resolve();
    if (loadingShards[key]) return loadingShards[key];
    loadingShards[key] = fetch(PACK_DIR + key + '.bin').then(function (r) {
      if (!r.ok) throw new Error('glyph shard ' + key + ' HTTP ' + r.status);
      return r.arrayBuffer();
    }).then(function (buf) {
      return gunzip(new Uint8Array(buf));
    }).then(function (u8) {
      parseShard(packKey, u8);
      doneShards[key] = true;
    }).catch(function (e) {
      delete loadingShards[key];
      throw e;
    });
    return loadingShards[key];
  }

  /* ---------- 二进制路径解码：op + zigzag varint（坐标量化 QUANT） ---------- */
  function decodeGlyph(packKey, ch) {
    var cache = decodeCache[packKey] || (decodeCache[packKey] = Object.create(null));
    if (ch in cache) return cache[ch];
    var pack = store[packKey];
    var entry = pack && pack.raw[ch];
    if (!entry) { cache[ch] = null; return null; }
    var u8 = entry.bytes;
    var state = { p: 0 };
    function z() { var n = readVarint(u8, state); return ((n >>> 1) ^ -(n & 1)) * QUANT; }
    var path;
    var x = 0, y = 0;
    try {
      path = new Path2D();
      while (state.p < u8.length) {
        var op = u8[state.p++];
        if (op === 0) {
          x = z(); y = z();
          path.moveTo(x, y);
        } else if (op === 1) {
          x += z(); y += z();
          path.lineTo(x, y);
        } else if (op === 2) {
          var cx = x + z(), cy = y + z();
          x = cx + z(); y = cy + z();
          path.quadraticCurveTo(cx, cy, x, y);
        } else if (op === 3) {
          var c1x = x + z(), c1y = y + z();
          var c2x = c1x + z(), c2y = c1y + z();
          x = c2x + z(); y = c2y + z();
          path.bezierCurveTo(c1x, c1y, c2x, c2y, x, y);
        } else if (op === 4) {
          path.closePath();
        } else {
          break;
        }
      }
    } catch (e) {
      cache[ch] = null;
      return null;
    }
    var res = { path: path, adv: entry.adv, upm: 1000 };
    cache[ch] = res;
    return res;
  }

  /* ---------- 工具 ---------- */
  function hashStr(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function makeRng(seed) {
    var s = (seed >>> 0) || 1;
    return function () {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  function cleanName(name) {
    return String(name == null ? '' : name).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  }

  /* 中文走所选风格字库，拉丁/数字走西文花体字库；纯英文自动按英文花体排版 */
  function effectiveStyle(raw, styleKey) {
    var cjk = HAS_CJK.test(raw);
    var latin = /[A-Za-z0-9]/.test(raw);
    if (cjk && styleKey === 'script') return 'xing';
    if (!cjk && latin && styleKey !== 'script') return 'script';
    return STYLES[styleKey] ? styleKey : 'xing';
  }

  function packForChar(st, ch) {
    if (HAS_CJK.test(ch)) return st.pack === 'script' ? 'xing' : st.pack;
    return 'script';
  }

  function requiredShards(name, styleKey) {
    var raw = cleanName(name);
    var st = STYLES[effectiveStyle(raw, styleKey)];
    var seen = {};
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var ch = raw[i];
      if (ch === ' ' || SILENT_PUNCT.test(ch)) continue;
      var pk = packForChar(st, ch);
      var si = shardOf(pk, ch);
      if (si < 0) continue;
      var key = pk + '/' + si;
      if (!seen[key]) { seen[key] = true; out.push([pk, si]); }
    }
    return out;
  }

  /* 按需加载：仅请求输入字符所在的分片 */
  function prepare(name, styleKey) {
    var req = requiredShards(name, styleKey);
    if (!req.length) return Promise.resolve();
    return Promise.all(req.map(function (it) { return loadShard(it[0], it[1]); }));
  }

  /* 加载热片 + 拉丁包（画廊示例用） */
  function loadAll() {
    return Promise.all([
      loadShard('xing', 0),
      loadShard('hard', 0),
      loadShard('brush', 0),
      loadShard('script', 0),
    ]);
  }

  /* ---------- 排版 + 生成 ----------
   * 返回 { strokes:[sig 笔画], missing:[未收录字符], style, size }
   * sig 笔画由 signature.js 渲染：parts 逐字按 affine 变换填充 Path2D，tail 为收笔长尾 */
  function generate(name, styleKey, box) {
    var raw = cleanName(name);
    box = box || { width: 900, height: 320 };
    var key = effectiveStyle(raw, styleKey);
    var st = STYLES[key];
    var chars = Array.from(raw);
    var missing = [];
    var seq = [];
    var unitEm = 0;
    var upmDefault = 1000;

    chars.forEach(function (ch) {
      if (ch === ' ') { seq.push({ space: true }); unitEm += 0.38; return; }
      if (SILENT_PUNCT.test(ch)) { seq.push({ gap: 0.3 }); unitEm += 0.3; return; }
      var pk = packForChar(st, ch);
      var info = decodeGlyph(pk, ch);
      if (!info) {
        missing.push(ch);
        seq.push({ gap: 0.85 });
        unitEm += 0.85 * st.track;
        return;
      }
      var upm = info.upm || upmDefault;
      seq.push({ info: info, upm: upm });
      unitEm += (info.adv / upm) * st.track;
    });

    if (!unitEm) return { strokes: [], missing: missing, style: key, size: 0 };

    var size = Math.min((box.width * st.widthF) / unitEm, box.height * st.heightF);
    var rng = makeRng(hashStr(raw + '|' + key) ^ Math.imul(st.seed, 2654435761));

    /* 先定每字缩放 / 倾角 / 落位微差，再算总宽 */
    var slots = [];
    var totalW = 0;
    var charIdx = 0;
    var charTotal = seq.filter(function (s) { return s.info; }).length || 1;
    seq.forEach(function (s) {
      if (s.space) { slots.push({ wide: 0.38 }); totalW += 0.38 * size; return; }
      if (s.gap) { slots.push({ wide: s.gap }); totalW += s.gap * size; return; }
      var t = charTotal > 1 ? charIdx / (charTotal - 1) : 0;
      var sc = 1 + (rng() - 0.5) * 2 * st.scaleVar * (charIdx === 0 ? 1.2 : 1);
      var dy = -size * st.rise * t
        + Math.sin(charIdx * 1.35 + st.seed) * size * st.wave
        + (rng() - 0.5) * size * 0.035;
      var rot = (rng() - 0.5) * 2 * st.tilt + st.slant * 0.32;
      var w = (s.info.adv / s.upm) * size * st.track * sc;
      slots.push({ info: s.info, upm: s.upm, sc: sc, dy: dy, rot: rot, w: w });
      totalW += w;
      charIdx++;
    });

    var padX = (box.width - totalW) / 2;
    if (padX < box.width * 0.04) padX = box.width * 0.04;
    var baseY = box.height * 0.52 + size * 0.22;

    var parts = [];
    var last = null;
    var x = padX;
    slots.forEach(function (sl) {
      if (sl.wide != null) { x += sl.wide * size; return; }
      var cx = x + sl.w * 0.5;
      var cy = baseY + sl.dy;
      var s = (size / sl.upm) * sl.sc;
      parts.push({ path: sl.info.path, x: cx, y: cy, sc: s, rot: sl.rot, adv: sl.info.adv });
      last = { right: x + sl.w, cy: cy, sc: sl.sc };
      x += sl.w;
    });

    /* 收笔长尾：末字右下方顺势带出的一笔，随风格强弱变化 */
    var tail = [];
    if (st.tail > 0.05 && last) {
      var len = size * (0.58 + 0.34 * st.tail);
      var x0 = last.right - size * 0.52;
      var limit = box.width * 0.96 - x0;
      if (limit < size * 0.18) { len = Math.min(len, Math.max(0, limit)); }
      if (len > size * 0.18) {
        var y0 = last.cy + size * 0.085;
        var N = 46;
        var prev = null;
        for (var k = 0; k <= N; k++) {
          var u = k / N;
          var px = x0 + len * u;
          var py = y0 + size * 0.11 * Math.sin(u * Math.PI * 1.15)
            - size * 0.30 * Math.pow(u, 2.3) * st.tail
            + size * 0.028 * Math.sin(u * 6.5);
          var wdt = size * 0.032 * (1 - u) * (0.55 + 0.45 * Math.sin(Math.min(1, u * 5) * Math.PI / 2)) + 0.9;
          var pt = { x: px, y: py, w: wdt, a: 0.92 - 0.25 * u };
          if (prev) {
            /* 相邻点太近的合并，减少渲染段数 */
            if (Math.abs(pt.x - prev.x) + Math.abs(pt.y - prev.y) < 0.6 && k < N) continue;
          }
          tail.push(pt);
          prev = pt;
        }
      }
    }

    var strokes = parts.length || tail.length
      ? [{ type: 'sig', parts: parts, tail: tail, style: key }]
      : [];
    return { strokes: strokes, missing: missing, style: key, size: size };
  }

  root.YufengSignatureGen = {
    styles: STYLES,
    generate: generate,
    prepare: prepare,
    loadAll: loadAll,
    hasShard: function (pack, idx) { return !!doneShards[pack + '/' + idx]; },
    decodeGlyph: decodeGlyph,
  };
})(window);
