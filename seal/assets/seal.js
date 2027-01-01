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

/* 画圆/椭圆（描边跨线居中） */
function strokeEllipse(ctx, circle, x, y) {
  const lineSize = circle.lineSize == null ? Math.floor(circle.height * 2 / 35) : circle.lineSize;
  ctx.save();
  ctx.lineWidth = lineSize;
  ctx.beginPath();
  ctx.ellipse(x + circle.width, y + circle.height, circle.width, circle.height, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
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
  /* 弧形半径 = 外圈半径 - 字高 - 离边线距离 */
  const newRadius = circleRadius - rect.ascent - marginSize;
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
      x += h * minRat * Math.cos(fxang) - w / 2 * Math.cos(qxang);
      y += h * minRat * Math.sin(fxang) - w / 2 * Math.sin(qxang);
    } else {
      x += h * minRat * Math.cos(fxang) + w / 2 * Math.cos(qxang);
      y += h * minRat * Math.sin(fxang) + w / 2 * Math.sin(qxang);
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

  if (bh !== bw) {
    drawArcFont4Oval(ctx, B, conf.mainFont, true);
    drawArcFont4Oval(ctx, B, conf.viceFont, false);
  } else {
    drawArcFont4Circle(ctx, bh, conf.mainFont, true);
    drawArcFont4Circle(ctx, bh, conf.viceFont, false);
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

/* 私章：姓名 2-4 字，可选附加字（如“印”） */
function buildPersonSeal(canvas, opts) {
  const { imageSize, lineSize, font, addString, color } = opts;
  const text = font.text;
  if (!text || text.length < 2 || text.length > 4) {
    throw new Error('姓名需为 2-4 个字');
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

window.SealLib = { buildSeal, buildPersonSeal };
