/* 程序化艺术签名生成器：汉字 / 拉丁连笔骨架 + 笔锋引擎，按姓名生成可编辑笔画 */
(function (root) {
  'use strict';

  var L = root.YufengSignatureLib;

  /* 汉字行草笔画骨架：每字 0-100 方格，笔画为扁平坐标 [x,y,x,y,...] */
  var ZH = {
    '御': [
      [22, 10, 16, 24, 8, 38],
      [26, 30, 18, 48, 10, 62],
      [22, 48, 20, 70, 18, 88],
      [44, 18, 60, 15, 74, 14],
      [52, 10, 46, 28, 40, 44],
      [42, 30, 56, 28, 72, 28],
      [42, 44, 44, 66, 66, 64, 70, 44],
      [44, 66, 44, 84, 70, 82],
      [78, 20, 92, 18, 90, 50, 78, 52],
      [82, 22, 80, 62, 80, 88],
    ],
    '风': [
      [22, 18, 20, 50, 16, 84, 8, 94],
      [22, 18, 52, 14, 78, 18, 84, 52, 92, 86, 96, 94],
      [64, 34, 44, 66, 26, 84],
      [34, 42, 58, 70, 76, 86],
    ],
    '工': [[18, 28, 48, 24, 80, 22], [48, 26, 47, 72], [14, 78, 48, 75, 84, 72]],
    '作': [
      [24, 12, 14, 42, 8, 66], [22, 42, 20, 88],
      [42, 20, 64, 17, 86, 16], [64, 20, 56, 50, 42, 68],
      [46, 52, 66, 49, 86, 48], [48, 78, 68, 76, 88, 74],
    ],
    '室': [
      [16, 18, 50, 10, 84, 18], [50, 10, 48, 24],
      [24, 36, 50, 33, 76, 32], [62, 36, 46, 56, 36, 70],
      [40, 56, 60, 54, 76, 52], [20, 78, 50, 76, 82, 74], [50, 56, 50, 90],
    ],
    '软': [
      [14, 24, 32, 22, 48, 20], [30, 14, 26, 50, 16, 72],
      [18, 48, 34, 46, 48, 44], [18, 74, 34, 71, 48, 68],
      [58, 26, 86, 20, 74, 44, 58, 58], [62, 52, 80, 70, 88, 86], [84, 44, 70, 72, 56, 92],
    ],
    '件': [
      [24, 12, 14, 42, 8, 66], [22, 42, 20, 88],
      [44, 34, 66, 31, 86, 28], [62, 14, 60, 52, 58, 88], [38, 58, 64, 56, 88, 54],
    ],
    '科': [
      [14, 24, 30, 21, 46, 18], [30, 14, 24, 50, 12, 84],
      [30, 38, 40, 46, 46, 54], [32, 48, 22, 68, 14, 84],
      [58, 24, 74, 21, 88, 18], [72, 12, 71, 50, 70, 88], [54, 58, 74, 55, 92, 52],
    ],
    '技': [
      [22, 28, 36, 25, 48, 22], [34, 12, 33, 52, 32, 88, 22, 84],
      [14, 58, 32, 53, 50, 48],
      [58, 22, 74, 20, 88, 18], [72, 20, 64, 48, 48, 70],
      [58, 48, 76, 66, 92, 82], [56, 70, 70, 80, 84, 88],
    ],
    '设': [
      [14, 18, 22, 23, 28, 28], [12, 48, 20, 51, 28, 54], [20, 84, 26, 76, 30, 68],
      [44, 20, 64, 17, 80, 16, 76, 42, 48, 48], [54, 54, 72, 51, 86, 50, 78, 84, 56, 90],
    ],
    '计': [
      [14, 18, 22, 23, 28, 28], [12, 48, 20, 51, 28, 54], [20, 84, 26, 76, 30, 68],
      [42, 46, 66, 43, 88, 40], [66, 14, 65, 52, 64, 88],
    ],
    '文': [[16, 22, 50, 20, 84, 18], [54, 20, 42, 52, 18, 88], [34, 48, 56, 68, 86, 90]],
    '化': [
      [24, 12, 14, 42, 8, 66], [22, 42, 20, 88],
      [62, 18, 60, 50, 58, 74, 84, 80, 88, 58], [78, 34, 68, 54, 60, 66],
    ],
    '影': [
      [24, 16, 48, 14, 70, 12], [28, 28, 48, 26, 66, 24],
      [20, 42, 48, 40, 74, 38, 72, 58, 22, 60], [48, 58, 48, 84], [22, 84, 48, 82, 74, 80],
      [82, 18, 90, 26, 96, 34], [80, 44, 88, 52, 96, 60], [78, 70, 86, 78, 92, 86],
    ],
    '像': [
      [20, 12, 12, 42, 6, 64], [18, 42, 16, 88],
      [44, 18, 64, 16, 82, 14], [40, 34, 64, 32, 88, 30],
      [62, 30, 48, 50, 86, 48], [52, 50, 48, 84, 36, 90],
      [60, 60, 78, 74, 92, 88], [44, 72, 60, 82, 74, 88],
    ],
    '网': [
      [18, 20, 17, 54, 16, 88], [18, 20, 50, 18, 82, 16, 84, 88],
      [34, 38, 44, 50, 52, 62], [52, 38, 42, 52, 32, 64],
      [60, 38, 70, 50, 78, 62], [78, 38, 68, 52, 58, 64],
    ],
    '络': [
      [18, 18, 40, 14, 24, 36, 44, 34], [18, 48, 38, 44, 20, 70, 42, 66], [20, 88, 40, 80],
      [52, 20, 70, 18, 88, 16, 70, 40], [50, 48, 72, 46, 90, 44, 76, 68, 54, 84],
      [60, 62, 74, 76, 88, 86],
    ],
    '传': [
      [22, 12, 14, 42, 8, 66], [20, 42, 18, 88],
      [42, 26, 64, 23, 86, 20], [44, 48, 64, 46, 82, 44],
      [64, 14, 63, 44, 62, 72, 48, 86, 84, 84],
    ],
    '媒': [
      [22, 22, 14, 44, 10, 56, 32, 72], [36, 30, 26, 58, 16, 84], [10, 50, 26, 48, 40, 46],
      [48, 20, 70, 18, 90, 16], [50, 38, 70, 36, 88, 34], [68, 18, 67, 34, 66, 48],
      [46, 54, 68, 52, 90, 50], [68, 50, 66, 70, 64, 88],
    ],
    '有': [[18, 26, 52, 23, 86, 20], [48, 10, 40, 38, 34, 52, 14, 88], [42, 46, 64, 44, 84, 42, 78, 84, 66, 88]],
    '限': [
      [16, 18, 34, 14, 24, 40, 36, 56, 22, 74],
      [46, 20, 64, 18, 82, 16, 78, 48, 48, 54], [48, 36, 62, 36, 74, 36],
      [48, 54, 64, 52, 78, 50, 72, 86, 58, 90], [58, 68, 72, 78, 84, 88],
    ],
    '公': [[36, 22, 26, 40, 18, 56, 10, 70], [62, 22, 72, 40, 80, 56, 90, 70], [32, 66, 50, 64, 68, 62, 54, 88]],
    '司': [[20, 20, 54, 18, 86, 16, 82, 86, 68, 88], [24, 44, 46, 42, 66, 40], [46, 44, 44, 58, 42, 72]],
    '王': [[18, 24, 50, 21, 82, 18], [26, 52, 50, 50, 74, 48], [50, 24, 49, 56, 48, 88], [14, 86, 50, 83, 86, 80]],
    '小': [[50, 16, 49, 52, 48, 86, 38, 90], [26, 38, 20, 56, 14, 72], [74, 34, 80, 54, 86, 72]],
    '明': [
      [16, 20, 16, 86], [16, 20, 46, 18, 46, 86], [16, 52, 46, 50], [16, 86, 46, 84],
      [58, 18, 58, 88], [58, 18, 86, 16, 86, 86, 74, 90], [58, 50, 86, 48], [58, 74, 86, 72],
    ],
    '李': [
      [18, 24, 50, 22, 82, 20], [50, 12, 49, 34, 48, 54], [48, 36, 32, 50, 16, 62], [50, 38, 66, 48, 84, 60],
      [24, 64, 50, 62, 78, 60], [76, 60, 62, 74, 68, 88], [28, 78, 50, 76, 70, 74],
    ],
    '思': [
      [22, 16, 22, 56], [22, 16, 48, 14, 74, 12, 74, 56], [22, 56, 48, 55, 74, 54],
      [48, 16, 47, 56], [22, 36, 48, 35, 74, 34],
      [20, 76, 16, 86, 14, 90], [36, 72, 38, 86, 72, 88], [64, 70, 76, 80, 84, 88],
    ],
    '远': [
      [38, 18, 60, 16, 82, 14], [44, 36, 62, 34, 78, 32],
      [52, 36, 48, 56, 30, 70], [66, 36, 64, 62, 84, 66],
      [14, 26, 18, 32, 22, 36], [12, 58, 26, 54, 18, 82, 54, 86, 90, 82],
    ],
    '林': [
      [10, 28, 28, 26, 46, 24], [28, 14, 27, 52, 26, 88], [28, 40, 18, 52, 10, 62], [28, 42, 38, 50, 46, 58],
      [54, 26, 72, 23, 92, 20], [72, 12, 71, 52, 70, 90], [72, 40, 62, 52, 52, 64], [72, 42, 82, 52, 92, 62],
    ],
    '清': [
      [14, 20, 20, 24, 26, 28], [10, 48, 17, 52, 24, 56], [14, 86, 22, 78, 28, 70],
      [42, 18, 64, 16, 86, 14], [48, 32, 64, 30, 80, 28], [40, 46, 64, 44, 88, 42],
      [64, 46, 63, 68, 62, 88], [42, 62, 64, 60, 84, 58], [38, 76, 64, 74, 88, 72],
    ],
    '陈': [
      [14, 20, 30, 16, 20, 36, 32, 48, 20, 58], [16, 20, 15, 56, 14, 88],
      [44, 22, 66, 20, 88, 18], [64, 14, 63, 40, 64, 62, 50, 82],
      [48, 42, 66, 40, 84, 38], [46, 60, 66, 58, 84, 56, 76, 86], [52, 72, 44, 80, 38, 88],
    ],
    '墨': [
      [26, 14, 52, 12, 78, 10], [32, 24, 52, 22, 72, 20, 72, 44, 32, 46],
      [52, 24, 51, 46], [24, 54, 52, 52, 80, 50],
      [30, 64, 52, 62, 74, 60, 68, 78, 34, 80], [18, 88, 52, 86, 86, 84], [36, 94, 74, 92],
    ],
    '张': [
      [14, 18, 30, 16, 44, 14, 40, 34, 16, 36], [16, 36, 30, 34, 42, 32, 38, 52, 14, 54],
      [14, 54, 30, 52, 46, 50, 42, 84, 26, 88],
      [56, 24, 72, 22, 86, 20], [68, 14, 67, 52, 66, 88, 56, 90],
      [52, 52, 72, 49, 90, 46], [70, 52, 80, 70, 88, 86],
    ],
    '若': [
      [16, 20, 50, 18, 86, 16], [34, 10, 33, 20, 32, 28], [66, 10, 65, 20, 64, 28],
      [24, 44, 54, 42, 82, 40], [54, 34, 48, 56, 20, 84], [48, 58, 68, 56, 84, 54, 78, 86],
    ],
    '曦': [
      [14, 18, 14, 52, 40, 50, 40, 18, 14, 18], [26, 18, 26, 50],
      [50, 16, 70, 14, 90, 12], [56, 28, 72, 26, 88, 24], [48, 42, 70, 40, 92, 38],
      [70, 20, 66, 50, 64, 68, 46, 88], [54, 58, 72, 66, 88, 88], [42, 74, 60, 82, 76, 88],
    ],
    '一': [[14, 54, 50, 52, 86, 50]],
    '之': [[44, 16, 52, 28, 54, 42], [20, 46, 46, 44, 74, 42], [28, 66, 50, 76, 86, 82]],
    '云': [[24, 22, 50, 20, 76, 18], [18, 44, 50, 42, 82, 40], [50, 44, 38, 68, 22, 84], [36, 74, 58, 80, 88, 84]],
  };

  /* 拉丁连笔字母骨架（0-100 方格，宽度按 advance 缩放） */
  var LOWER = {
    a: [[46, 50, 32, 44, 16, 54, 12, 74, 24, 88, 42, 84, 48, 66, 46, 50, 48, 88]],
    b: [[12, 14, 12, 88], [12, 58, 28, 46, 44, 52, 46, 74, 32, 88, 14, 82]],
    c: [[46, 52, 30, 46, 14, 58, 14, 78, 32, 88, 48, 82]],
    d: [[48, 46, 46, 84, 30, 90, 14, 78, 16, 56, 34, 48, 48, 52, 48, 88]],
    e: [[14, 68, 32, 64, 46, 56, 42, 48, 24, 48, 12, 62, 18, 82, 40, 88]],
    f: [[48, 12, 32, 10, 24, 24, 24, 88], [10, 44, 26, 42, 44, 40]],
    g: [[48, 46, 46, 80, 32, 90, 14, 82, 16, 58, 34, 48, 48, 52, 48, 88, 36, 100, 14, 96]],
    h: [[12, 14, 12, 88], [12, 60, 28, 46, 44, 52, 46, 88]],
    i: [[24, 46, 22, 88], [26, 26, 28, 28]],
    j: [[34, 46, 32, 90, 20, 100, 8, 96], [36, 26, 38, 28]],
    k: [[12, 14, 12, 88], [46, 46, 14, 70], [24, 64, 48, 88]],
    l: [[22, 14, 20, 70, 26, 88, 44, 84]],
    m: [[10, 46, 10, 88], [10, 60, 24, 46, 36, 54, 36, 88], [36, 60, 50, 46, 64, 54, 66, 88]],
    n: [[10, 46, 10, 88], [10, 60, 26, 46, 44, 52, 46, 88]],
    o: [[30, 46, 14, 54, 12, 78, 28, 88, 46, 78, 46, 54, 30, 46]],
    p: [[12, 46, 12, 102], [12, 58, 28, 46, 46, 54, 44, 76, 26, 86, 12, 80]],
    q: [[48, 46, 46, 102], [48, 58, 32, 46, 14, 54, 16, 76, 34, 86, 48, 80]],
    r: [[12, 46, 12, 88], [12, 60, 28, 46, 44, 48]],
    s: [[46, 52, 30, 44, 14, 54, 26, 66, 44, 74, 36, 88, 14, 84]],
    t: [[26, 16, 24, 80, 38, 88], [10, 44, 44, 40]],
    u: [[10, 46, 10, 78, 24, 88, 44, 78, 48, 46, 48, 88]],
    v: [[10, 46, 28, 88, 48, 46]],
    w: [[8, 46, 18, 88, 32, 62, 44, 88, 58, 46]],
    x: [[12, 46, 46, 88], [46, 46, 12, 88]],
    y: [[10, 46, 26, 86, 48, 46, 44, 94, 28, 102, 12, 98]],
    z: [[12, 48, 46, 46, 12, 86, 48, 84]],
  };

  var UPPER = {
    Y: [[12, 16, 28, 44, 46, 56], [76, 12, 58, 42, 46, 56, 36, 88]],
    S: [[70, 20, 44, 12, 22, 24, 24, 44, 56, 58, 62, 78, 42, 92, 14, 84]],
    D: [[16, 16, 16, 88], [16, 16, 42, 14, 70, 28, 72, 60, 56, 84, 16, 88]],
    L: [[22, 14, 20, 86, 54, 84, 66, 76]],
    W: [[10, 16, 24, 88, 40, 46, 56, 88, 74, 16]],
    C: [[72, 22, 48, 12, 22, 26, 16, 56, 26, 84, 54, 90, 74, 78]],
    A: [[12, 88, 40, 14, 70, 88], [22, 62, 58, 60], [70, 88, 84, 80]],
    M: [[14, 88, 18, 16, 44, 62, 68, 16, 74, 88]],
    Z: [[16, 18, 74, 16, 16, 86, 78, 84]],
  };

  var STYLES = {
    brush: {
      zh: '毛笔行草', en: 'Ink brush',
      preset: 'brush', color: '#141414', minWidth: 0.9, maxWidth: 13,
      minSpeed: 1.2, maxWidthDiffRate: 34, pressureWeight: 0.95, distress: 10,
      slant: 0.16, wave: 3.5, ligature: true, flourish: 0.55, jitter: 1.0, font: true,
    },
    running: {
      zh: '行书连笔', en: 'Running script',
      preset: 'classic', color: '#1a1a1a', minWidth: 0.9, maxWidth: 7.5,
      minSpeed: 1.4, maxWidthDiffRate: 30, pressureWeight: 0.9, distress: 0,
      slant: 0.12, wave: 3, ligature: true, flourish: 0.65, jitter: 0.8, font: true,
    },
    bold: {
      zh: '商务重签', en: 'Bold business',
      preset: 'marker', color: '#153d7a', minWidth: 2.0, maxWidth: 8.5,
      minSpeed: 1.3, maxWidthDiffRate: 28, pressureWeight: 0.88, distress: 0,
      slant: 0.08, wave: 1.8, ligature: false, flourish: 0.45, jitter: 0.5, font: true,
    },
    wild: {
      zh: '狂草飘逸', en: 'Wild cursive',
      preset: 'brush', color: '#111111', minWidth: 0.9, maxWidth: 14,
      minSpeed: 1.0, maxWidthDiffRate: 36, pressureWeight: 0.96, distress: 16,
      slant: 0.24, wave: 8, ligature: true, flourish: 0.9, jitter: 2.0, font: true,
    },
    script: {
      zh: '英文花体', en: 'Latin flourish',
      preset: 'fine', color: '#1857a4', minWidth: 0.7, maxWidth: 5.0,
      minSpeed: 1.5, maxWidthDiffRate: 28, pressureWeight: 0.85, distress: 0,
      slant: 0.20, wave: 5, ligature: true, flourish: 1.0, jitter: 0.6, font: true,
    },
  };

  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function glyphOf(ch) {
    if (ZH[ch]) return { strokes: ZH[ch], adv: 100 };
    if (UPPER[ch]) return { strokes: UPPER[ch], adv: 78 };
    var low = ch.toLowerCase();
    if (LOWER[low]) return { strokes: LOWER[low], adv: 58 };
    return null;
  }

  function fallbackGlyph(ch) {
    var h = hash(ch) % 100;
    return {
      adv: 72,
      strokes: [
        [16, 22 + h % 18, 40, 16, 68, 30 + h % 12, 44, 62, 18, 84],
        [24, 52, 52, 46, 78, 66, 62, 88, 30, 86],
      ],
    };
  }

  /* Catmull-Rom 插值，把少量骨架点变成顺滑笔迹 */
  function smooth(pts, seg) {
    if (pts.length < 3) return pts.slice();
    var out = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i];
      var p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (var s = 0; s < seg; s++) {
        var u = s / seg, u2 = u * u, u3 = u2 * u;
        out.push([
          0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3),
          0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3),
        ]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  /* 运笔时间 + 提按压力：顿笔起 → 饱满行笔 → 出锋收，由压感直接驱动笔锋粗细 */
  function timed(xy, startT, minSpeed, speedBias, kind) {
    var n = xy.length - 1;
    var out = [{ x: xy[0][0], y: xy[0][1], t: startT, pressure: 0.94 }];
    var t = startT;
    var bias = speedBias || 1;
    for (var i = 1; i <= n; i++) {
      var dx = xy[i][0] - xy[i - 1][0], dy = xy[i][1] - xy[i - 1][1];
      var d = Math.sqrt(dx * dx + dy * dy);
      var u = i / n;
      var spd = Math.max(0.25, minSpeed * bias * (0.85 + 0.35 * u));
      t += d / spd;
      var pr;
      if (kind === 'hair') pr = 0.06;
      else if (kind === 'dot') pr = 0.94 - 0.28 * u;
      else {
        var hold = kind === 'tail' ? 0.68 : 0.56;
        if (u <= 0.08) pr = 0.88 + 0.10 * (u / 0.08);
        else if (u <= hold) pr = 0.97 - 0.05 * Math.sin(u * Math.PI * 3);
        else pr = 0.95 - 0.90 * Math.pow((u - hold) / (1 - hold), 1.45);
      }
      out.push({ x: xy[i][0], y: xy[i][1], t: t, pressure: pr });
    }
    return out;
  }

  function pathLength(xy) {
    var len = 0;
    for (var i = 1; i < xy.length; i++) {
      len += Math.sqrt(Math.pow(xy[i][0] - xy[i - 1][0], 2) + Math.pow(xy[i][1] - xy[i - 1][1], 2));
    }
    return len;
  }

  function hasUnknown(name) {
    for (var i = 0; i < name.length; i++) {
      var ch = name[i];
      if (/\s|·|-/.test(ch)) continue;
      if (!glyphOf(ch)) return true;
    }
    return false;
  }

  var FONT_STACK = '"STXingkai","华文行楷","STKaiti","华文楷体","KaiTi","楷体","Songti SC",serif';
  var SCRIPT_STACK = '"Monotype Corsiva","Segoe Script","Brush Script MT","Snell Roundhand","Bradley Hand ITC",cursive';
  var fontChecked = {};
  function hasCalligraphyFont(stack, sample) {
    if (fontChecked[stack] !== undefined) return fontChecked[stack];
    try {
      var shot = function (font) {
        var cv = document.createElement('canvas');
        cv.width = 64; cv.height = 64;
        var ctx = cv.getContext('2d');
        ctx.font = font; ctx.fillStyle = '#000'; ctx.textBaseline = 'top';
        ctx.fillText(sample, 2, 2);
        return ctx.getImageData(0, 0, 64, 64).data;
      };
      var a = shot('48px monospace');
      var b = shot('48px ' + stack);
      var diff = 0;
      for (var i = 3; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) > 20) diff++;
      fontChecked[stack] = diff > 60;
    } catch (e) { fontChecked[stack] = false; }
    return fontChecked[stack];
  }

  /* 系统书法字体渲染：华文行楷 / 花体 + 逐字错落与斜势，作为墨迹层载入后可继续手写 */
  function calligraphyLayer(name, st, box, color, stack) {
    var pr = 2;
    var cv = document.createElement('canvas');
    cv.width = Math.round(box.width * pr);
    cv.height = Math.round(box.height * pr);
    var ctx = cv.getContext('2d');
    ctx.scale(pr, pr);
    var targetW = box.width * 0.78;
    var size = Math.min(box.height * 0.58, 128);
    ctx.font = size + 'px ' + stack;
    var w = ctx.measureText(name).width;
    if (w > targetW) size *= targetW / w;
    ctx.font = size + 'px ' + stack;
    w = ctx.measureText(name).width;
    var x = (box.width - w) / 2;
    var baseline = box.height * 0.54 + size * 0.34;
    ctx.fillStyle = color;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    Array.prototype.forEach.call(name, function (ch, i) {
      var cw = ctx.measureText(ch).width;
      var dy = Math.sin(i * 1.35) * size * 0.025;
      var rot = (i % 2 ? 1 : -1) * 0.022;
      ctx.save();
      ctx.translate(x + cw / 2, baseline + dy);
      ctx.rotate(rot);
      ctx.transform(1, 0, -st.slant * 0.22, 1, 0, 0);
      ctx.fillText(ch, -cw / 2, 0);
      ctx.restore();
      x += cw * 1.02;
    });
    return cv;
  }

  /* 生成签名笔画，返回 { strokes, opts, unknown }；strokes 可直接交给 pad.loadStrokes */
  function generate(name, styleKey, box, extra) {
    var st = STYLES[styleKey] || STYLES.running;
    box = box || { width: 900, height: 320 };
    name = String(name || '御风').trim();
    if (st.font) {
      var isZh = /[\u4e00-\u9fa5]/.test(name);
      var stack = isZh ? FONT_STACK : SCRIPT_STACK;
      var sample = isZh ? '御' : 'Y';
      if (hasCalligraphyFont(stack, sample)) {
        var color = (extra && extra.color) || st.color;
        var pen = {
          color: color, openSmooth: true,
          minWidth: st.minWidth, maxWidth: st.maxWidth,
          minSpeed: st.minSpeed, maxWidthDiffRate: st.maxWidthDiffRate,
          pressureWeight: st.pressureWeight, distress: st.distress,
        };
        var strokes = [{ type: 'bitmap', canvas: calligraphyLayer(name, st, box, color, stack) }];
        if (st.flourish) {
          var yLine = box.height * 0.72;
          var x0 = box.width * 0.18, x1 = box.width * 0.80;
          var sc = box.height / 320;
          var curve = smooth([
            [x0, yLine + 2 * sc],
            [x0 + (x1 - x0) * 0.35, yLine + 6 * sc],
            [x0 + (x1 - x0) * 0.72, yLine + 1 * sc],
            [x1 + 6 * sc, yLine - 4 * sc],
            [x1 + 18 * sc, yLine - 14 * sc * st.flourish],
          ], 8);
          var pts = timed(curve, 0, st.minSpeed, 0.9, 'press');
          var fOpts = { minWidth: st.minWidth * 0.4 * sc, maxWidth: st.maxWidth * 0.30 * sc,
            minSpeed: st.minSpeed, maxWidthDiffRate: st.maxWidthDiffRate,
            color: color, scale: 1, usePressure: true, pressureWeight: st.pressureWeight };
          strokes.push(L.makeStroke(pts, fOpts));
        }
        return { strokes: strokes, opts: pen, preset: st.preset, unknown: hasUnknown(name) };
      }
    }
    var seed = hash(name + '|' + styleKey);
    function rnd(i) {
      var x = Math.sin(seed * 0.0001 + i * 12.9898) * 43758.5453;
      return x - Math.floor(x);
    }

    var items = [];
    for (var i = 0; i < name.length; i++) {
      var ch = name[i];
      if (/\s/.test(ch)) { items.push({ gap: true, adv: 34 }); continue; }
      if (/[·\-]/.test(ch)) { items.push({ gap: true, adv: 22 }); continue; }
      var g = glyphOf(ch) || fallbackGlyph(ch);
      items.push({ ch: ch, glyph: g, adv: g.adv });
    }
    var totalAdv = 0;
    items.forEach(function (it) { totalAdv += it.adv; });
    var long = totalAdv > 600;
    var fl = long ? 0 : st.flourish;
    var scale = Math.min(
      (box.width * (long ? 0.86 : 0.78)) / Math.max(1, totalAdv),
      (box.height * 0.55) / 100
    );
    var baseline = box.height * (fl ? 0.62 : 0.72);
    var originX = box.width * (long ? 0.06 : 0.12);

    var penOpts = {
      color: (extra && extra.color) || st.color,
      openSmooth: true,
      minWidth: st.minWidth,
      maxWidth: st.maxWidth,
      minSpeed: st.minSpeed,
      maxWidthDiffRate: st.maxWidthDiffRate,
      pressureWeight: st.pressureWeight,
      distress: st.distress,
    };
    var makeOpts = {
      minWidth: penOpts.minWidth, maxWidth: penOpts.maxWidth,
      minSpeed: penOpts.minSpeed, maxWidthDiffRate: penOpts.maxWidthDiffRate,
      color: penOpts.color, scale: 1, usePressure: true,
      pressureWeight: penOpts.pressureWeight,
    };

    var strokes = [];
    var t = 0;
    var cursor = 0;
    var charIndex = 0;
    var placed = [];
    var weightUnit = Math.max(24, scale * 78);
    var sizeK = Math.max(0.5, Math.min(1.8, scale));

    items.forEach(function (it) {
      var x0 = originX + cursor * scale;
      var wave = Math.sin(charIndex * 1.05 + (seed % 17) * 0.2) * st.wave * scale;
      var jitterX = (rnd(charIndex + 1) - 0.5) * st.jitter * scale;
      var jitterY = (rnd(charIndex + 31) - 0.5) * st.jitter * scale * 0.8;
      if (!it.glyph) { cursor += it.adv; charIndex++; return; }

      var charStrokes = [];
      it.glyph.strokes.forEach(function (flat, si) {
        var xy = [];
        for (var k = 0; k < flat.length; k += 2) {
          var gx = flat[k], gy = flat[k + 1];
          var shear = (100 - gy) * scale * st.slant * 0.55;
          xy.push([
            x0 + gx * scale * (it.adv / 100) + shear + jitterX,
            baseline - (100 - gy) * scale + wave + jitterY,
          ]);
        }
        var curve = smooth(xy, 6);
        var wf = Math.max(0.72, Math.min(1.0, pathLength(curve) / weightUnit)) * sizeK;
        var kind = (flat.length <= 4 || Math.abs(flat[flat.length - 2] - flat[0]) < 8 && Math.abs(flat[flat.length - 1] - flat[1]) < 8)
          ? 'dot' : (si === it.glyph.strokes.length - 1 && flat.length >= 8 ? 'tail' : 'press');
        var pts = timed(curve, t, penOpts.minSpeed, 0.9 + rnd(charIndex * 7 + si) * 0.25, kind);
        t = pts[pts.length - 1].t + 55;
        var stroke = L.makeStroke(pts, Object.assign({}, makeOpts, {
          minWidth: penOpts.minWidth * wf,
          maxWidth: penOpts.maxWidth * wf,
        }));
        charStrokes.push(stroke);
        strokes.push(stroke);
      });
      if (charStrokes.length) {
        var first = charStrokes[0].points;
        var last = charStrokes[charStrokes.length - 1].points;
        placed.push({
          entry: first[0],
          exit: last[last.length - 1],
          x0: x0,
          x1: x0 + it.adv * scale,
        });
      }
      cursor += it.adv + 10;
      charIndex++;
    });

    /* 字间牵丝：细若游丝，不抢主笔 */
    if (st.ligature && placed.length > 1) {
      for (var p = 1; p < placed.length; p++) {
        var a = placed[p - 1].exit, b = placed[p].entry;
        var dx = b.x - a.x;
        if (dx > box.width * 0.22 || dx < 0) continue;
        var mid = [
          [a.x, a.y],
          [a.x + dx * 0.35, Math.min(a.y, b.y) - 4 * scale],
          [a.x + dx * 0.72, Math.max(a.y, b.y) + 5 * scale],
          [b.x, b.y],
        ];
        var lpts = timed(smooth(mid, 6), t, penOpts.minSpeed, 2.4, 'hair');
        t = lpts[lpts.length - 1].t + 40;
        strokes.push(L.makeStroke(lpts, Object.assign({}, makeOpts, {
          minWidth: penOpts.minWidth * 0.7 * sizeK,
          maxWidth: penOpts.maxWidth * 0.2 * sizeK,
        })));
      }
    }

    /* 收尾一笔：短促上扬的书法收锋，替代通用下划线 */
    if (fl && placed.length) {
      var s = placed[0], e = placed[placed.length - 1];
      var yLine = baseline + 15 * scale;
      var sw = Math.max(0, e.x1 - s.x0);
      var flourish = [
        [s.x0 + sw * 0.18, yLine + 2 * scale],
        [s.x0 + sw * 0.58, yLine + 4 * scale],
        [e.x1 + 8 * scale * fl, yLine - 2 * scale],
        [e.x1 + 22 * scale * fl, yLine - 14 * scale * fl],
      ];
      var fpts = timed(smooth(flourish, 8), t, penOpts.minSpeed, 0.9, 'press');
      strokes.push(L.makeStroke(fpts, Object.assign({}, makeOpts, {
        minWidth: penOpts.minWidth * 0.6 * sizeK,
        maxWidth: penOpts.maxWidth * 0.32 * sizeK,
      })));
    }

    return {
      strokes: strokes,
      opts: penOpts,
      preset: st.preset,
      unknown: hasUnknown(name),
    };
  }

  root.YufengSignatureGen = {
    generate: generate,
    styles: STYLES,
    hasGlyph: function (ch) { return !!glyphOf(ch); },
    hasUnknown: hasUnknown,
  };
})(window);
