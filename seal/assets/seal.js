/* 印章绘制核心
 * 坐标约定：INIT_BEGIN=10，文字锚点=基线左端，rotate 正方向为屏幕顺时针。
 */
'use strict';

const INIT_BEGIN = 10;

const FONT_STACKS = {
  '宋体': '"SimSun","宋体","Songti SC","Noto Serif CJK SC",serif',
  '楷体': '"KaiTi","楷体","STKaiti","BiauKai",serif',
  '黑体': '"SimHei","黑体","Heiti SC","Microsoft YaHei",sans-serif',
  '仿宋': '"FangSong","仿宋","STFangsong",serif',
};

function fontCss(f, size) {
  const stack = FONT_STACKS[f.family] || FONT_STACKS['宋体'];
  return (f.bold ? 'bold ' : '') + size + 'px ' + stack;
}

/* 字体度量：基线偏移、行高、水平中心 */
function metrics(ctx, text, css, fallbackSize) {
  ctx.font = css;
  const m = ctx.measureText(text);
  const hasBox = typeof m.fontBoundingBoxAscent === 'number' && m.fontBoundingBoxAscent > 0;
  const asc = hasBox ? m.fontBoundingBoxAscent : fallbackSize * 0.88;
  const desc = hasBox ? m.fontBoundingBoxDescent : fallbackSize * 0.12;
  return {
    width: m.width,
    ascent: asc,
    descent: desc,
    height: asc + desc,
    centerY: (desc - asc) / 2,
    centerX: m.width / 2,
  };
}

/* 画圆/椭圆（描边跨线居中）；style: solid 实线 / dashed 虚线 / wave 波纹 / serrated 齿纹 */
function strokeEllipse(ctx, circle, x, y) {
  const lineSize = circle.lineSize == null ? Math.floor(circle.height * 2 / 35) : circle.lineSize;
  const style = circle.style || 'solid';
  const cx = x + circle.width;
  const cy = y + circle.height;
  const rx = circle.width;
  const ry = circle.height;
  ctx.save();
  ctx.lineWidth = lineSize;
  if (style === 'dashed') ctx.setLineDash([lineSize * 2.6, lineSize * 1.6]);
  ctx.beginPath();
  if (style === 'wave' || style === 'serrated') {
    const steps = Math.max(180, Math.round((rx + ry) * 2));
    const amp = style === 'wave' ? lineSize * 0.55 : lineSize * 1.1;
    const cycles = style === 'wave' ? 42 : 96;
    const half = Math.max(1, Math.round(steps / cycles / 2));
    for (let i = 0; i <= steps; i++) {
      const th = i / steps * Math.PI * 2;
      const d = style === 'wave'
        ? Math.sin(th * cycles) * amp
        : ((Math.floor(i / half) % 2 === 0) ? amp : -amp);
      const px = cx + (rx + d) * Math.cos(th);
      const py = cy + (ry + d) * Math.sin(th);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else {
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  }
  ctx.stroke();
  ctx.restore();
}

/* 印泥做旧：确定性伪随机噪点遮罩，强度 0-100；同一参数每次重绘结果一致 */
function applyDistress(canvas, amount) {
  const strength = Math.max(0, Math.min(100, Number(amount) || 0));
  if (strength <= 0) return;
  const w = canvas.width;
  const h = canvas.height;
  if (!w || !h) return;
  const mask = document.createElement('canvas');
  mask.width = w;
  mask.height = h;
  const g = mask.getContext('2d');
  let seed = 2166136261;
  const key = String(strength) + ':' + w + 'x' + h;
  for (let i = 0; i < key.length; i++) {
    seed ^= key.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  function rnd() {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const k = strength / 100;
  g.fillStyle = '#000';
  /* 细碎斑驳：擦除小点 */
  const dots = Math.floor(w * h / 55 * k);
  for (let i = 0; i < dots; i++) {
    const r = 0.35 + rnd() * (1.4 + k * 1.4);
    g.beginPath();
    g.arc(rnd() * w, rnd() * h, r, 0, Math.PI * 2);
    g.fill();
  }
  /* 较大 ink-gap 斑块 */
  const blobs = Math.floor(18 * k);
  for (let i = 0; i < blobs; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = (6 + rnd() * 18) * (0.5 + k);
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, 'rgba(0,0,0,' + (0.35 + 0.45 * k) + ')');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#000';
  }
  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.globalAlpha = 0.45 + 0.55 * k;
  ctx.drawImage(mask, 0, 0);
  ctx.restore();
}

/* 统一入口包装：所有章型绘制完成后叠加印泥做旧 */
function withDistress(fn) {
  return function (canvas, conf) {
    fn(canvas, conf || {});
    applyDistress(canvas, conf && conf.distress);
  };
}

/* 圆形弧形文字（isTop 上弧正读，否则下弧倒读） */
function drawArcFont4Circle(ctx, circleRadius, font, isTop) {
  if (!font || !font.text) return;
  const text = font.text;
  const len = text.length;
  const fontSize = font.size == null ? 55 - len * 2 : font.size;
  const css = fontCss(font, fontSize);
  ctx.font = css;
  const rect = metrics(ctx, text, css, fontSize);

  let fontSpace;
  if (font.space != null) {
    fontSpace = font.space;
  } else if (len === 1) {
    fontSpace = 0;
  } else {
    fontSpace = rect.width / (len - 1) * 0.9;
  }

  const marginSize = font.marginSize == null ? INIT_BEGIN : font.marginSize;
  const inset = font.inset == null ? 0 : font.inset;
  /* 弧形半径 = 外圈半径 - 字高 - 离边线距离 - 内移（第二行弧文用） */
  const newRadius = circleRadius - rect.ascent - marginSize - inset;
  if (newRadius <= 0) return;
  if (len > 1 && fontSpace / (2 * newRadius) >= 1) return; // asin 定义域保护

  const radianPerInterval = 2 * Math.asin(fontSpace / (2 * newRadius));
  const fix = isTop ? 0.18 : 0.04;
  let firstAngle;
  if (!isTop) {
    firstAngle = len % 2 === 1
      ? Math.PI * 1.5 - (len - 1) * radianPerInterval / 2 - fix
      : Math.PI * 1.5 - (len / 2 - 0.5) * radianPerInterval - fix;
  } else {
    firstAngle = len % 2 === 1
      ? (len - 1) * radianPerInterval / 2 + Math.PI / 2 + fix
      : (len / 2 - 0.5) * radianPerInterval + Math.PI / 2 + fix;
  }

  const cx = circleRadius + INIT_BEGIN;
  const cy = circleRadius + INIT_BEGIN;
  for (let i = 0; i < len; i++) {
    const theta = isTop ? firstAngle - i * radianPerInterval : firstAngle + i * radianPerInterval;
    const thetaX = newRadius * Math.sin(Math.PI / 2 - theta);
    const thetaY = newRadius * Math.cos(theta - Math.PI / 2);
    const rot = isTop ? Math.PI / 2 - theta + 8 * Math.PI / 180 : Math.PI * 1.5 - theta;
    ctx.save();
    ctx.translate(cx + thetaX, cy - thetaY);
    ctx.rotate(rot);
    ctx.fillText(text[i], 0, 0);
    ctx.restore();
  }
}

/* 椭圆弧形文字（弧长均分，逐字符查表定位） */
function drawArcFont4Oval(ctx, circle, font, isTop) {
  if (!font || !font.text) return;
  const radiusX = circle.width;
  const radiusY = circle.height;
  const radiusWidth = radiusX + circle.lineSize;
  const radiusHeight = radiusY + circle.lineSize;

  const text = font.text;
  const len = text.length;
  const fontSize = font.size == null ? 25 + Math.floor((10 - len) / 2) : font.size;
  const css = fontCss(font, fontSize);
  ctx.font = css;

  const totalArcAng = (font.space == null ? 12 : font.space) * len;
  const minRat = 0.90;
  const startAngle = isTop ? -90 - totalArcAng / 2 : 90 - totalArcAng / 2;
  const step = 0.5;
  const alCount = Math.ceil(totalArcAng / step) + 1;
  const angleArr = new Array(alCount);
  const arcLenArr = new Array(alCount);
  let accArcLen = 0;
  let num = 1;
  angleArr[0] = startAngle;
  arcLenArr[0] = 0;
  let angR = startAngle * Math.PI / 180;
  let lastX = radiusX * Math.cos(angR) + radiusWidth;
  let lastY = radiusY * Math.sin(angR) + radiusHeight;
  for (let i = startAngle + step; num < alCount; i += step, num++) {
    angR = i * Math.PI / 180;
    const x = radiusX * Math.cos(angR) + radiusWidth;
    const y = radiusY * Math.sin(angR) + radiusHeight;
    accArcLen += Math.hypot(lastX - x, lastY - y);
    angleArr[num] = i;
    arcLenArr[num] = accArcLen;
    lastX = x;
    lastY = y;
  }
  const arcPer = accArcLen / len;
  const h = metrics(ctx, '中', css, fontSize).height;
  const inset = font.inset == null ? 0 : font.inset;

  for (let i = 0; i < len; i++) {
    const arcL = i * arcPer + arcPer / 2;
    let ang = 0;
    for (let p = 0; p < alCount - 1; p++) {
      if (arcLenArr[p] <= arcL && arcL <= arcLenArr[p + 1]) {
        ang = arcL >= (arcLenArr[p] + arcLenArr[p + 1]) / 2 ? angleArr[p + 1] : angleArr[p];
        break;
      }
    }
    angR = ang * Math.PI / 180;
    let x = radiusX * Math.cos(angR) + radiusWidth;
    let y = radiusY * Math.sin(angR) + radiusHeight;
    const qxang = Math.atan2(radiusY * Math.cos(angR), -radiusX * Math.sin(angR));
    const fxang = qxang + Math.PI / 2;
    const subIndex = isTop ? i : len - 1 - i;
    const c = text[subIndex];
    const w = ctx.measureText(c).width;

    if (isTop) {
      x += (h * minRat + inset) * Math.cos(fxang) - w / 2 * Math.cos(qxang);
      y += (h * minRat + inset) * Math.sin(fxang) - w / 2 * Math.sin(qxang);
    } else {
      x += (h * minRat + inset) * Math.cos(fxang) + w / 2 * Math.cos(qxang);
      y += (h * minRat + inset) * Math.sin(fxang) + w / 2 * Math.sin(qxang);
    }

    /* 先旋转后横向压缩（0.8），使文字贴合椭圆曲率 */
    const rotDeg = isTop ? fxang * 180 / Math.PI - 90 : fxang * 180 / Math.PI + 180 - 90;
    ctx.save();
    ctx.translate(INIT_BEGIN + x, INIT_BEGIN + y);
    ctx.scale(0.8, 1);
    ctx.rotate(rotDeg * Math.PI / 180);
    ctx.fillText(c, 0, 0);
    ctx.restore();
  }
}

/* 中心/抬头文字（支持换行多行） */
function drawCenterFont(ctx, circleWidth, circleHeight, font) {
  if (!font || !font.text) return;
  const text = font.text;
  const fontSize = font.size == null ? 55 - text.length * 2 : font.size;
  const css = fontCss(font, fontSize);
  ctx.font = css;
  const lines = text.split('\n');
  if (lines.length > 1) {
    const lineMetrics = lines.map(l => metrics(ctx, l, css, fontSize));
    let y = 0;
    lineMetrics.forEach(m => { y += m.height; });
    let marginSize = INIT_BEGIN + circleHeight / 2 - y / 2;
    lines.forEach((line, idx) => {
      const m = lineMetrics[idx];
      ctx.fillText(line, circleWidth / 2 - m.centerX + 1, marginSize);
      marginSize += m.height;
    });
  } else {
    const rect = metrics(ctx, text, css, fontSize);
    const marginSize = font.marginSize == null
      ? circleHeight / 2 - rect.centerY
      : circleHeight / 2 - rect.centerY + font.marginSize;
    ctx.fillText(text, circleWidth / 2 - rect.centerX + 1, marginSize);
  }
}

/* 公章：圆/椭圆由 borderCircle 宽高是否相等自动区分 */
function buildSeal(canvas, conf) {
  const size = conf.imageSize;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = conf.color;
  ctx.strokeStyle = conf.color;

  const B = conf.borderCircle;
  if (!B) throw new Error('外圈边线不能为空');
  strokeEllipse(ctx, B, INIT_BEGIN, INIT_BEGIN);
  const bw = B.width;
  const bh = B.height;

  if (conf.borderInnerCircle) {
    strokeEllipse(ctx, conf.borderInnerCircle,
      INIT_BEGIN + bw - conf.borderInnerCircle.width,
      INIT_BEGIN + bh - conf.borderInnerCircle.height);
  }
  if (conf.innerCircle) {
    strokeEllipse(ctx, conf.innerCircle,
      INIT_BEGIN + bw - conf.innerCircle.width,
      INIT_BEGIN + bh - conf.innerCircle.height);
  }

  /* 主文字第二行（上弧内圈）：marginSize/inset 留空时按主文字字高自动排到第一行内侧 */
  let mf2 = null;
  if (conf.mainFont2 && conf.mainFont2.text) {
    mf2 = Object.assign({}, conf.mainFont2);
    const mf = conf.mainFont || {};
    const mfSize = mf.size == null ? 28 : mf.size;
    const mfCss = fontCss(mf, mfSize);
    ctx.font = mfCss;
    const mfMet = metrics(ctx, '中', mfCss, mfSize);
    if (mf2.marginSize == null) {
      /* 圆形：第二行离边距 > 主文字离边距 + 主文字上延，才能不压主弧 */
      mf2.marginSize = (mf.marginSize == null ? INIT_BEGIN : mf.marginSize) + mfMet.ascent + 6;
    }
    if (mf2.inset == null) {
      /* 椭圆：第二行外移量 ≤ 主文字基线外移量 - 第二行字高，保证两行弧不重叠 */
      const f2Size = mf2.size == null ? 14 : mf2.size;
      const f2Css = fontCss(mf2, f2Size);
      ctx.font = f2Css;
      const m2 = metrics(ctx, '中', f2Css, f2Size);
      const insetAuto = mfMet.height * 0.9 - m2.height * 0.9 - m2.ascent - 4;
      mf2.inset = insetAuto > 0 ? insetAuto : 0;
    }
  }

  /* 副文字第二行（下弧内圈）：inset 为正表示向内移 */
  let vf2 = null;
  if (conf.viceFont2 && conf.viceFont2.text) {
    vf2 = Object.assign({}, conf.viceFont2);
    const vf = conf.viceFont || {};
    const vSize = vf.size == null ? 16 : vf.size;
    const vCss = fontCss(vf, vSize);
    ctx.font = vCss;
    const vAsc = metrics(ctx, '中', vCss, vSize).ascent;
    if (vf2.marginSize == null) vf2.marginSize = vf.marginSize == null ? INIT_BEGIN : vf.marginSize;
    if (vf2.inset == null) vf2.inset = vAsc + 12;
  }

  if (bh !== bw) {
    drawArcFont4Oval(ctx, B, conf.mainFont, true);
    drawArcFont4Oval(ctx, B, mf2, true);
    drawArcFont4Oval(ctx, B, conf.viceFont, false);
    if (vf2) drawArcFont4Oval(ctx, B, Object.assign({}, vf2, { inset: -(vf2.inset || 0) }), false);
  } else {
    drawArcFont4Circle(ctx, bh, conf.mainFont, true);
    drawArcFont4Circle(ctx, bh, mf2, true);
    drawArcFont4Circle(ctx, bh, conf.viceFont, false);
    drawArcFont4Circle(ctx, bh, vf2, false);
  }

  drawCenterFont(ctx, (bw + INIT_BEGIN) * 2, (bh + INIT_BEGIN) * 2, conf.centerFont);
  drawCenterFont(ctx, (bw + INIT_BEGIN) * 2, (bh + INIT_BEGIN) * 2, conf.titleFont);
}

/* ---------- 私章 ---------- */

function stretchAndBorder(bi, imageSize, lineSize, color) {
  const nbi = document.createElement('canvas');
  nbi.width = imageSize;
  nbi.height = imageSize;
  const n = nbi.getContext('2d');
  n.drawImage(bi, 0, 0, imageSize, imageSize); // 半高画布纵向拉伸 2 倍
  n.strokeStyle = color;
  n.lineWidth = lineSize;
  n.strokeRect(0, 0, imageSize, imageSize);
  return nbi;
}

/* 二字无“印”：横排两字（半高画布绘制后拉伸） */
function drawTwoFont(imageSize, lineSize, font, fixH, fixW, color) {
  const half = document.createElement('canvas');
  half.width = imageSize;
  half.height = imageSize / 2;
  const g = half.getContext('2d');
  const css = fontCss(font, font.size);
  g.fillStyle = color;
  const marginW = fixW + lineSize;
  const rect = metrics(g, font.text[0], css, font.size);
  const marginH = -rect.centerY * 2 + marginW + fixH - 4;
  g.fillText(font.text[0], marginW, marginH);
  const advance = rect.centerX * 2 + (font.space == null ? INIT_BEGIN : font.space);
  g.fillText(font.text[1], marginW + advance, marginH);
  return stretchAndBorder(half, imageSize, lineSize, color);
}

/* 三字（可选带“印”）：带印 = 左列“印”+右列两字；不带 = 右列一字+左列两字 */
function drawThreeFont(imageSize, lineSize, font, fixH, fixW, isWithYin, color) {
  fixH -= 9;
  const half = document.createElement('canvas');
  half.width = imageSize;
  half.height = imageSize / 2;
  const g = half.getContext('2d');
  const css = fontCss(font, font.size);
  g.fillStyle = color;
  let marginW = fixW + lineSize;
  const rect = metrics(g, font.text[0], css, font.size);
  let marginH = -rect.centerY * 2 + marginW + fixH;
  const oldW = marginW;

  if (isWithYin) {
    g.fillText(font.text[2], marginW, marginH);
    marginW += rect.centerX * 2 + (font.space == null ? INIT_BEGIN : font.space);
  } else {
    marginW += rect.centerX * 2 + (font.space == null ? INIT_BEGIN : font.space);
    g.fillText(font.text[0], marginW, marginH);
  }

  const nbi = stretchAndBorder(half, imageSize, lineSize, color);
  const n = nbi.getContext('2d');
  n.fillStyle = color;
  marginH += fixH;
  const rectAll = metrics(n, font.text, css, font.size);
  if (isWithYin) {
    n.fillText(font.text[0], marginW, marginH);
    marginH += rectAll.height;
    n.fillText(font.text[1], marginW, marginH);
  } else {
    n.fillText(font.text[1], oldW, marginH);
    marginH += rectAll.height;
    n.fillText(font.text[2], oldW, marginH);
  }
  return nbi;
}

/* 四字：右列上=第1字 下=第2字，左列上=第3字 下=第4字（先拉伸画框再写字） */
function drawFourFont(imageSize, lineSize, font, fixH, fixW, color) {
  const half = document.createElement('canvas');
  half.width = imageSize;
  half.height = imageSize / 2;
  const nbi = stretchAndBorder(half, imageSize, lineSize, color);
  const g = nbi.getContext('2d');
  const css = fontCss(font, font.size);
  g.fillStyle = color;
  const marginW = fixW + lineSize;
  const rect = metrics(g, font.text[0], css, font.size);
  let marginH = -rect.centerY * 2 + marginW + fixH;

  g.fillText(font.text[2], marginW, marginH);
  const oldW = marginW;
  const advance = Math.abs(rect.centerX) * 2 + (font.space == null ? INIT_BEGIN : font.space);
  g.fillText(font.text[0], marginW + advance, marginH);
  marginH += Math.abs(rect.height);
  g.fillText(font.text[3], oldW, marginH);
  g.fillText(font.text[1], marginW + advance, marginH);
  return nbi;
}

/* 私章：姓名 2-4 字，可选附加字（如“印”）；layout = columns 竖排 / grid 田字格 / row 横排 */
function buildPersonSeal(canvas, opts) {
  const { imageSize, lineSize, font, addString, color, layout } = opts;
  const text = font.text;
  if (!text || text.length < 2 || text.length > 4) {
    throw new Error('姓名需为 2-4 个字');
  }
  const layoutMode = layout || 'columns';
  const full = text + (addString && addString.trim() ? addString.trim() : '');
  if (layoutMode === 'grid' || layoutMode === 'row') {
    drawPersonFlat(canvas, imageSize, lineSize, font, full, color, layoutMode);
    return;
  }
  const fixH = 18;
  const fixW = 2;
  const f = Object.assign({}, font, { text });
  let bi;

  if (text.length === 2) {
    if (addString && addString.trim()) {
      f.text = text + addString.trim();
      bi = drawThreeFont(imageSize, lineSize, f, fixH, fixW, true, color);
    } else {
      bi = drawTwoFont(imageSize, lineSize, f, fixH, fixW, color);
    }
  } else if (text.length === 3) {
    if (addString && addString.trim()) {
      f.text = text + addString.trim();
      bi = drawFourFont(imageSize, lineSize, f, fixH, fixW, color);
    } else {
      bi = drawThreeFont(imageSize, lineSize, f, fixH, fixW, false, color);
    }
  } else {
    bi = drawFourFont(imageSize, lineSize, f, fixH, fixW, color);
  }

  canvas.width = imageSize;
  canvas.height = imageSize;
  canvas.getContext('2d').drawImage(bi, 0, 0);
}

/* 方章平排版式：grid 田字格（4字：右上→右下→左上→左下；2字对角），row 横排（自动缩字） */
function drawPersonFlat(canvas, imageSize, lineSize, font, text, color, layout) {
  canvas.width = imageSize;
  canvas.height = imageSize;
  const ctx = canvas.getContext('2d');
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineSize;
  ctx.strokeRect(lineSize / 2, lineSize / 2, imageSize - lineSize, imageSize - lineSize);

  const chars = text.split('');
  let size = font.size || 120;
  let css = fontCss(font, size);
  ctx.font = css;

  if (layout === 'row') {
    const gap = imageSize * 0.06;
    let widths = chars.map(function (c) { return ctx.measureText(c).width; });
    let total = widths.reduce(function (s, w) { return s + w; }, 0) + gap * (chars.length - 1);
    const maxW = imageSize - lineSize * 2 - imageSize * 0.12;
    if (total > maxW) {
      size = Math.max(20, Math.floor(size * maxW / total));
      css = fontCss(font, size);
      ctx.font = css;
      widths = chars.map(function (c) { return ctx.measureText(c).width; });
      total = widths.reduce(function (s, w) { return s + w; }, 0) + gap * (chars.length - 1);
    }
    let x = (imageSize - total) / 2;
    chars.forEach(function (c, i) {
      const m = metrics(ctx, c, css, size);
      ctx.fillText(c, x, imageSize / 2 + (m.ascent - m.descent) / 2);
      x += widths[i] + gap;
    });
  } else { // grid
    const positions = chars.length === 4
      ? [[0.75, 0.28], [0.75, 0.74], [0.25, 0.28], [0.25, 0.74]]
      : chars.length === 3
        ? [[0.75, 0.28], [0.75, 0.74], [0.25, 0.28]]
        : [[0.3, 0.28], [0.7, 0.74]];
    const gsize = Math.min(size, imageSize * 0.34);
    css = fontCss(font, gsize);
    ctx.font = css;
    chars.forEach(function (c, i) {
      const m = metrics(ctx, c, css, gsize);
      const p = positions[i];
      if (!p) return;
      ctx.fillText(c, imageSize * p[0] - m.width / 2, imageSize * p[1] + (m.ascent - m.descent) / 2);
    });
  }
}

/* 单行文字度量，超宽自动缩小字号以适配可用宽度 */
function fitLine(ctx, text, size, family, bold, avail) {
  let s = size;
  let css = (bold === false ? '' : 'bold ') + s + 'px ' + (FONT_STACKS[family] || FONT_STACKS['宋体']);
  ctx.font = css;
  let m = metrics(ctx, text, css, s);
  if (m.width > avail && m.width > 0) {
    s = Math.max(10, Math.floor(s * avail / m.width));
    css = (bold === false ? '' : 'bold ') + s + 'px ' + (FONT_STACKS[family] || FONT_STACKS['宋体']);
    ctx.font = css;
    m = metrics(ctx, text, css, s);
  }
  return { css: css, w: m.width, asc: m.ascent, h: m.height, size: s };
}

/* 长方形多行章：每行文字左对齐，纵向均布，超宽自动缩字 */
function buildRectSeal(canvas, conf) {
  const PAD = 10;
  const w = conf.width || 420;
  const h = conf.height || 230;
  const ls = conf.lineSize == null ? 4 : conf.lineSize;
  canvas.width = w + PAD * 2;
  canvas.height = h + PAD * 2;
  const ctx = canvas.getContext('2d');
  ctx.strokeStyle = conf.color;
  ctx.fillStyle = conf.color;
  ctx.lineWidth = ls;
  ctx.strokeRect(PAD + ls / 2, PAD + ls / 2, w - ls, h - ls);

  const lines = (conf.lines || []).filter(function (l) { return l && l.text; });
  if (!lines.length) return;
  const leftX = PAD + ls + 8;
  const metas = lines.map(function (l) {
    return fitLine(ctx, l.text, l.size || 20, l.family, l.bold !== false, w - ls * 2 - 12);
  });
  const gap = conf.gap == null ? Math.max(6, h * 0.05) : conf.gap;
  const total = metas.reduce(function (s, m) { return s + m.h; }, 0) + gap * (metas.length - 1);
  let yy = PAD + Math.max(ls, (h - total) / 2);
  lines.forEach(function (l, i) {
    ctx.font = metas[i].css;
    ctx.fillText(l.text, leftX, yy + metas[i].asc);
    yy += metas[i].h + gap;
  });
}

/* 三角章：上格/下格文字 + 中间分隔线 */
function buildTriangleSeal(canvas, conf) {
  const PAD = 10;
  const w = conf.width || 320;
  const h = conf.height || 280;
  const ls = conf.lineSize == null ? 5 : conf.lineSize;
  canvas.width = w + PAD * 2;
  canvas.height = h + PAD * 2;
  const ctx = canvas.getContext('2d');
  ctx.strokeStyle = conf.color;
  ctx.fillStyle = conf.color;
  ctx.lineWidth = ls;
  const apexX = PAD + w / 2;
  ctx.beginPath();
  ctx.moveTo(apexX, PAD + ls / 2);
  ctx.lineTo(PAD + w - ls / 2, PAD + h - ls / 2);
  ctx.lineTo(PAD + ls / 2, PAD + h - ls / 2);
  ctx.closePath();
  ctx.stroke();

  const lines = (conf.lines || []).filter(function (l) { return l && l.text; });
  if (!lines.length) return;
  const DIVIDER_T = 0.54;
  if (lines.length > 1) {
    const dy = PAD + h * DIVIDER_T;
    const half = (w / 2) * DIVIDER_T - ls * 2.2;
    ctx.beginPath();
    ctx.moveTo(apexX - half, dy);
    ctx.lineTo(apexX + half, dy);
    ctx.stroke();
  }
  const zoneT = lines.length === 1 ? [0.58] : [0.34, 0.76];
  const cx = PAD + w / 2;
  lines.forEach(function (l, i) {
    const t = zoneT[i] != null ? zoneT[i] : 0.5;
    /* 该高度处三角宽度 × 安全系数作为可用宽度 */
    const avail = w * Math.min(0.85, t + 0.25) * 0.9;
    const fit = fitLine(ctx, l.text, l.size || 40, l.family, l.bold !== false, avail);
    ctx.font = fit.css;
    ctx.fillText(l.text, cx - fit.w / 2, PAD + h * t + (fit.asc - (fit.h - fit.asc)) / 2);
  });
}

/* 菱形章：旋转 45° 方形边框 + 居中文字（1-2 行） */
function buildDiamondSeal(canvas, conf) {
  const PAD = 10;
  const w = conf.width || 300;
  const h = conf.height || 300;
  const ls = conf.lineSize == null ? 5 : conf.lineSize;
  canvas.width = w + PAD * 2;
  canvas.height = h + PAD * 2;
  const ctx = canvas.getContext('2d');
  ctx.strokeStyle = conf.color;
  ctx.fillStyle = conf.color;
  ctx.lineWidth = ls;
  const cx = PAD + w / 2;
  const cy = PAD + h / 2;
  ctx.beginPath();
  ctx.moveTo(cx, PAD + ls / 2);
  ctx.lineTo(PAD + w - ls / 2, cy);
  ctx.lineTo(cx, PAD + h - ls / 2);
  ctx.lineTo(PAD + ls / 2, cy);
  ctx.closePath();
  ctx.stroke();

  const lines = (conf.lines || []).filter(function (l) { return l && l.text; });
  if (!lines.length) return;
  const zoneT = lines.length === 1 ? [0.5] : [0.34, 0.66];
  lines.forEach(function (l, i) {
    const t = zoneT[i] != null ? zoneT[i] : 0.5;
    /* 该高度处菱形水平宽度 × 安全系数作为可用宽度 */
    const avail = w * (1 - 2 * Math.abs(t - 0.5)) * 0.85;
    const fit = fitLine(ctx, l.text, l.size || 56, l.family, l.bold !== false, avail);
    ctx.font = fit.css;
    ctx.fillText(l.text, cx - fit.w / 2, PAD + h * t + (fit.asc - (fit.h - fit.asc)) / 2);
  });
}

/* 表格章：行×列网格 + 单元格文字（竣工图审核章等），span 跨列 */
function buildTableSeal(canvas, conf) {
  const PAD = 10;
  const w = conf.width || 440;
  const h = conf.height || 300;
  const ls = conf.lineSize == null ? 4 : conf.lineSize;
  const inner = conf.innerLineSize == null ? Math.max(2, Math.round(ls * 0.7)) : conf.innerLineSize;
  canvas.width = w + PAD * 2;
  canvas.height = h + PAD * 2;
  const ctx = canvas.getContext('2d');
  ctx.strokeStyle = conf.color;
  ctx.fillStyle = conf.color;

  const rows = (conf.rows || []).filter(function (r) { return r && r.cells && r.cells.length; });
  if (!rows.length) return;
  const totalCols = rows.reduce(function (m, r) {
    return Math.max(m, r.cells.reduce(function (s, c) { return s + (c.span || 1); }, 0));
  }, 1);
  const rowH = h / rows.length;

  /* 外框 */
  ctx.lineWidth = ls;
  ctx.strokeRect(PAD + ls / 2, PAD + ls / 2, w - ls, h - ls);
  /* 行间横线 */
  ctx.lineWidth = inner;
  for (let r = 1; r < rows.length; r++) {
    const y = PAD + r * rowH;
    ctx.beginPath();
    ctx.moveTo(PAD, y);
    ctx.lineTo(PAD + w, y);
    ctx.stroke();
  }
  /* 行内竖线（按各格 span 累计比例定位） */
  rows.forEach(function (row, r) {
    let acc = 0;
    for (let k = 0; k < row.cells.length - 1; k++) {
      acc += row.cells[k].span || 1;
      const x = PAD + w * acc / totalCols;
      ctx.beginPath();
      ctx.moveTo(x, PAD + r * rowH);
      ctx.lineTo(x, PAD + (r + 1) * rowH);
      ctx.stroke();
    }
  });
  /* 单元格文字：格内水平垂直居中，超宽自动缩字 */
  rows.forEach(function (row, r) {
    let before = 0;
    row.cells.forEach(function (c) {
      const span = c.span || 1;
      if (c.text) {
        const cx0 = PAD + w * before / totalCols;
        const cw = w * span / totalCols;
        const avail = cw - ls * 2 - 10;
        const fit = fitLine(ctx, c.text, c.size || 18, c.family, c.bold !== false, avail);
        ctx.font = fit.css;
        ctx.fillText(c.text, cx0 + (cw - fit.w) / 2,
          PAD + r * rowH + rowH / 2 + (fit.asc - (fit.h - fit.asc)) / 2);
      }
      before += span;
    });
  });
}

/* 授权签字条章：抬头多行 + 虚线分隔 + 签字行 + 底部小字 */
function buildSignatureSeal(canvas, conf) {
  const PAD = 10;
  const w = conf.width || 480;
  const h = conf.height || 280;
  const ls = conf.lineSize == null ? 4 : conf.lineSize;
  canvas.width = w + PAD * 2;
  canvas.height = h + PAD * 2;
  const ctx = canvas.getContext('2d');
  ctx.strokeStyle = conf.color;
  ctx.fillStyle = conf.color;
  if (conf.border !== false) {
    ctx.lineWidth = ls;
    ctx.strokeRect(PAD + ls / 2, PAD + ls / 2, w - ls, h - ls);
  }

  function drawBlock(list, top, bottom, fallbackSize) {
    const lines = (list || []).filter(function (l) { return l && l.text; });
    if (!lines.length) return;
    const metas = lines.map(function (l) {
      return fitLine(ctx, l.text, l.size || fallbackSize, l.family, true, w - ls * 2 - 16);
    });
    const zone = bottom - top;
    const gap = Math.max(4, (zone - metas.reduce(function (s, m) { return s + m.h; }, 0)) / Math.max(1, lines.length + 1));
    const total = metas.reduce(function (s, m) { return s + m.h; }, 0) + gap * (lines.length - 1);
    let y = PAD + top + Math.max(0, (zone - total) / 2);
    metas.forEach(function (m, i) {
      ctx.font = m.css;
      ctx.fillText(lines[i].text, PAD + (w - m.w) / 2, y + m.asc);
      y += m.h + gap;
    });
    return metas;
  }

  drawBlock(conf.headLines, h * 0.04, h * 0.46, 20);

  if (conf.dotted !== false) {
    ctx.save();
    ctx.lineWidth = Math.max(1.5, ls * 0.6);
    ctx.setLineDash([Math.max(3, ls), Math.max(3, ls)]);
    ctx.beginPath();
    ctx.moveTo(PAD + ls + 4, PAD + h * 0.52);
    ctx.lineTo(PAD + w - ls - 4, PAD + h * 0.52);
    ctx.stroke();
    ctx.restore();
  }

  if (conf.signText) {
    const fit = fitLine(ctx, conf.signText, conf.signSize || 18, conf.family, true, w * 0.85);
    ctx.font = fit.css;
    ctx.fillText(conf.signText, PAD + (w - fit.w) / 2, PAD + h * 0.68);
  }
  if (conf.signLine !== false) {
    ctx.save();
    ctx.lineWidth = Math.max(1.5, ls * 0.6);
    ctx.beginPath();
    ctx.moveTo(PAD + w * 0.13, PAD + h * 0.78);
    ctx.lineTo(PAD + w * 0.87, PAD + h * 0.78);
    ctx.stroke();
    ctx.restore();
  }

  drawBlock(conf.footLines, h * 0.80, h * 0.97, 14);
}

/* 整圈环形文字章：分段文字沿 360° 均布（四象限/环绕排字），可配中心字 */
function buildRingSeal(canvas, conf) {
  const size = conf.imageSize || 300;
  const PAD = 10;
  const cx = size / 2;
  const cy = size / 2;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.strokeStyle = conf.color;
  ctx.fillStyle = conf.color;

  const R = conf.radius == null ? size / 2 - PAD - 3 : conf.radius;
  const ls = conf.lineSize == null ? 4 : conf.lineSize;
  ctx.lineWidth = ls;
  if (conf.borderStyle === 'dashed') ctx.setLineDash([ls * 2.6, ls * 1.6]);
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  if (conf.innerCircle) {
    ctx.lineWidth = conf.innerCircle.lineSize == null ? 2 : conf.innerCircle.lineSize;
    ctx.beginPath();
    ctx.arc(cx, cy, R - (conf.innerCircle.gap || 10), 0, Math.PI * 2);
    ctx.stroke();
  }

  const segs = (conf.segments || []).filter(function (s) { return s && s.text; });
  const totalChars = segs.reduce(function (s, x) { return s + x.text.length; }, 0);
  if (totalChars > 0) {
    const startDeg = conf.startAngle == null ? -90 : conf.startAngle;
    const gapDeg = conf.gapDeg == null ? 3 : conf.gapDeg;
    const usable = 360 - gapDeg * segs.length;
    let cursor = startDeg;
    segs.forEach(function (seg) {
      const chars = seg.text.split('');
      const span = usable * chars.length / totalChars;
      const step = span / chars.length;
      const fSize = seg.size || conf.size || 26;
      const css = fontCss({ family: seg.family || conf.family, bold: seg.bold !== false }, fSize);
      ctx.font = css;
      const m = metrics(ctx, '中', css, fSize);
      const rad = R - (conf.inset == null ? m.ascent + 6 : conf.inset);
      chars.forEach(function (c, i) {
        const th = (cursor + step * (i + 0.5)) * Math.PI / 180;
        ctx.save();
        ctx.translate(cx + rad * Math.cos(th), cy + rad * Math.sin(th));
        ctx.rotate(th + Math.PI / 2);
        const cw = ctx.measureText(c).width;
        ctx.fillText(c, -cw / 2, 0);
        ctx.restore();
      });
      cursor += span + gapDeg;
    });
  }

  const centerLines = (conf.centerText || '').split('\n').filter(function (l) { return l; });
  if (centerLines.length) {
    const cSize = conf.centerSize || 80;
    const css = fontCss({ family: conf.centerFamily || conf.family, bold: true }, cSize);
    ctx.font = css;
    const met = centerLines.map(function (l) { return metrics(ctx, l, css, cSize); });
    const gap = 8;
    const totalH = met.reduce(function (s, m) { return s + m.height; }, 0) + gap * (centerLines.length - 1);
    let y = cy - totalH / 2;
    centerLines.forEach(function (l, i) {
      ctx.fillText(l, cx - met[i].centerX, y + met[i].ascent);
      y += met[i].height + gap;
    });
  }
}

window.SealLib = {
  buildSeal: withDistress(buildSeal),
  buildPersonSeal: withDistress(buildPersonSeal),
  buildRectSeal: withDistress(buildRectSeal),
  buildTriangleSeal: withDistress(buildTriangleSeal),
  buildDiamondSeal: withDistress(buildDiamondSeal),
  buildTableSeal: withDistress(buildTableSeal),
  buildSignatureSeal: withDistress(buildSignatureSeal),
  buildRingSeal: withDistress(buildRingSeal),
};
