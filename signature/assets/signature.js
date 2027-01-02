/* 手写签名引擎：速度 + 压感驱动笔锋，Pointer Events 统一输入，快照栈撤销重做 */
(function (root) {
  'use strict';

  var DEFAULTS = {
    width: 0,
    height: 0,
    scale: 0,
    color: '#1a1a1a',
    bgColor: '',
    openSmooth: true,
    minWidth: 2,
    maxWidth: 6,
    minSpeed: 1.5,
    maxWidthDiffRate: 20,
    usePressure: true,
    pressureWeight: 0.35,
    distress: 0,
    caption: '',
    showDate: false,
    onStart: null,
    onEnd: null,
    onChange: null,
  };

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function r1(v) { return Number(v.toFixed(1)); }

  /* 确定性 LCG 噪点：同一 seed 重绘结果完全一致，不闪烁 */
  function applyDistress(ctx, w, h, strength, seed) {
    var s = clamp(strength, 0, 100);
    if (s <= 0) return;
    var state = (seed || 1337) >>> 0;
    function rand() {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    }
    var count = Math.round((w * h / 900) * (s / 100));
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    for (var i = 0; i < count; i++) {
      var x = rand() * w;
      var y = rand() * h;
      var r = 0.35 + rand() * (1.2 + s * 0.035);
      ctx.globalAlpha = 0.18 + rand() * (0.35 + s * 0.005);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    /* 飞白：沿运笔方向（略上扬）的细长留白，模拟毛笔枯笔擦纸 */
    var scratches = Math.round((w * h / 1400) * (s / 100));
    for (var j = 0; j < scratches; j++) {
      var sx = rand() * w, sy = rand() * h;
      var len = 10 + rand() * 42;
      var ang = -0.22 + (rand() - 0.5) * 0.5;
      ctx.lineWidth = 0.35 + rand() * 0.9;
      ctx.globalAlpha = 0.12 + rand() * 0.28;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* 线段端点法向量：用于梯形填充，让相邻线宽过渡自然 */
  function radianData(x1, y1, x2, y2) {
    var dx = x2 - x1, dy = y2 - y1;
    if (dx === 0) return { val: 0, pos: -1 };
    if (dy === 0) return { val: 0, pos: 1 };
    var val = Math.abs(Math.atan(dy / dx));
    if ((x2 > x1 && y2 < y1) || (x2 < x1 && y2 > y1)) return { val: val, pos: 1 };
    return { val: val, pos: -1 };
  }

  function radianPoints(data, x, y, half) {
    if (data.val === 0) {
      return data.pos === 1
        ? [{ x: x, y: y + half }, { x: x, y: y - half }]
        : [{ x: x + half, y: y }, { x: x - half, y: y }];
    }
    var dx = Math.sin(data.val) * half;
    var dy = Math.cos(data.val) * half;
    return data.pos === 1
      ? [{ x: x + dx, y: y + dy }, { x: x - dx, y: y - dy }]
      : [{ x: x + dx, y: y - dy }, { x: x - dx, y: y + dy }];
  }

  function drawCurveLine(ctx, x1, y1, x2, y2, x3, y3, lineWidth) {
    ctx.lineWidth = r1(lineWidth);
    ctx.beginPath();
    ctx.moveTo(r1(x1), r1(y1));
    ctx.quadraticCurveTo(r1(x2), r1(y2), r1(x3), r1(y3));
    ctx.stroke();
  }

  function drawTrapezoid(ctx, p1, p2, p3, p4, color) {
    ctx.beginPath();
    ctx.moveTo(r1(p1.x), r1(p1.y));
    ctx.lineTo(r1(p2.x), r1(p2.y));
    ctx.lineTo(r1(p3.x), r1(p3.y));
    ctx.lineTo(r1(p4.x), r1(p4.y));
    ctx.fillStyle = color;
    ctx.fill();
  }

  /* 相邻两点构成的笔锋段：前段二次贝塞尔 + 中段梯形过渡 */
  function drawSegment(ctx, pre, cur, color) {
    if (typeof pre.lastX1 !== 'number' || typeof cur.lastX1 !== 'number') return;
    drawCurveLine(ctx, pre.lastX2, pre.lastY2, pre.x, pre.y, cur.lastX1, cur.lastY1, cur.perLineWidth);
    if (pre.first || (pre.lastX1 === pre.lastX2 && pre.lastY1 === pre.lastY2)) return;
    var data = radianData(pre.lastX1, pre.lastY1, pre.lastX2, pre.lastY2);
    var a = radianPoints(data, pre.lastX1, pre.lastY1, pre.perLineWidth / 2);
    var b = radianPoints(data, pre.lastX2, pre.lastY2, cur.perLineWidth / 2);
    drawTrapezoid(ctx, a[0], b[0], b[1], a[1], color);
  }

  /* 程序生成签名：逐字填充 Path2D 字形轮廓 + 收笔长尾 */
  function renderSigStroke(ctx, stroke, opts) {
    var col = opts.color || '#141414';
    ctx.save();
    ctx.fillStyle = col;
    stroke.parts.forEach(function (p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      if (p.rot) ctx.rotate(p.rot);
      ctx.scale(p.sc, p.sc);
      ctx.translate(-p.adv * 0.5, 0);
      ctx.fill(p.path);
      ctx.restore();
    });
    if (stroke.tail && stroke.tail.length > 1) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = col;
      for (var i = 1; i < stroke.tail.length; i++) {
        var a = stroke.tail[i - 1], b = stroke.tail[i];
        ctx.globalAlpha = b.a;
        ctx.lineWidth = b.w;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  /* 绘制单个笔画（点已预计算 lineWidth 与分段坐标） */
  function renderStroke(ctx, stroke, opts) {
    if (stroke && stroke.type === 'sig') { renderSigStroke(ctx, stroke, opts); return; }
    var pts = stroke.points;
    if (!pts.length) return;
    ctx.strokeStyle = stroke.color;
    ctx.fillStyle = stroke.color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (!opts.openSmooth || pts.length < 2) {
      /* 无笔锋：等宽平滑曲线 */
      ctx.lineWidth = opts.maxWidth;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (var i = 1; i < pts.length - 1; i++) {
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
      }
      if (pts.length > 1) ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      ctx.stroke();
      return;
    }
    for (var k = 1; k < pts.length; k++) {
      drawSegment(ctx, pts[k - 1], pts[k], stroke.color);
    }
  }

  /* 由裸坐标点 [{x,y,t?,pressure?}] 构造完整笔锋笔画（画廊/示例/自动化测试用） */
  function makeStroke(raw, opts) {
    var o = Object.assign({}, DEFAULTS, opts || {});
    var ms = clamp(o.minSpeed, 1, 10);
    var maxRate = clamp(o.maxWidthDiffRate / 100, 0.01, 1);
    var pts = raw.map(function (p, i) {
      return {
        x: p.x, y: p.y, t: p.t == null ? i * 16 : p.t,
        pressure: p.pressure || 0, speed: 0, smoothSpeed: 0, distance: 0,
        lineWidth: o.maxWidth, color: o.color,
      };
    });
    if (!pts.length) return { color: o.color, points: pts };
    pts[0].lastX1 = pts[0].lastX2 = pts[0].x;
    pts[0].lastY1 = pts[0].lastY2 = pts[0].y;
    pts[0].perLineWidth = pts[0].lineWidth;
    pts[0].first = true;
    for (var i = 1; i < pts.length; i++) {
      var pre = pts[i - 1], cur = pts[i];
      var dx = cur.x - pre.x, dy = cur.y - pre.y;
      cur.distance = Math.sqrt(dx * dx + dy * dy);
      cur.speed = cur.distance / Math.max(1, cur.t - pre.t);
      cur.smoothSpeed = pre.smoothSpeed ? pre.smoothSpeed * 0.55 + cur.speed * 0.45 : cur.speed;
      var drive = clamp(cur.smoothSpeed / ms, 0, 1);
      if (o.usePressure && o.pressureWeight > 0 && cur.pressure > 0 && Math.abs(cur.pressure - 0.5) > 0.001) {
        var pw = clamp(o.pressureWeight, 0, 1);
        drive = drive * (1 - pw) + (1 - clamp(cur.pressure, 0, 1)) * pw;
      }
      cur.lineWidth = clamp(o.maxWidth - (o.maxWidth - o.minWidth) * drive, o.minWidth, o.maxWidth);
      var rate = (cur.lineWidth - pre.lineWidth) / (pre.lineWidth || 1);
      if (Math.abs(rate) > maxRate) cur.lineWidth = pre.lineWidth * (1 + (rate > 0 ? maxRate : -maxRate));
      cur.perLineWidth = (pre.lineWidth + cur.lineWidth) / 2;
      var short = Math.abs(dx) + Math.abs(dy) <= (o.scale || 1);
      cur.lastX1 = pre.x + dx * (short ? 0.5 : 0.3);
      cur.lastY1 = pre.y + dy * (short ? 0.5 : 0.3);
      cur.lastX2 = pre.x + dx * (short ? 0.5 : 0.7);
      cur.lastY2 = pre.y + dy * (short ? 0.5 : 0.7);
    }
    return { color: o.color, points: pts };
  }

  /* 离线渲染示例笔迹（画廊/预览用） */
  function renderStrokes(canvas, strokes, opts) {
    var o = Object.assign({}, DEFAULTS, opts || {});
    var sc = o.scale || 1;
    canvas.width = o.width * sc;
    canvas.height = o.height * sc;
    var ctx = canvas.getContext('2d');
    ctx.scale(sc, sc);
    var ink = document.createElement('canvas');
    ink.width = canvas.width;
    ink.height = canvas.height;
    var ictx = ink.getContext('2d');
    ictx.scale(sc, sc);
    strokes.forEach(function (st) { renderStroke(ictx, st, o); });
    if (o.distress > 0) applyDistress(ictx, o.width, o.height, o.distress, o.seed || 1337);
    if (o.bgColor) {
      ctx.fillStyle = o.bgColor;
      ctx.fillRect(0, 0, o.width, o.height);
    }
    ctx.drawImage(ink, 0, 0, o.width, o.height);
  }

  function SignaturePad(canvas, options) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ink = document.createElement('canvas');
    this.inkCtx = this.ink.getContext('2d');
    this.opts = Object.assign({}, DEFAULTS, options || {});
    this.strokes = [];
    this.snapshots = [];
    this.redoStack = [];
    this.drawing = false;
    this.pointerId = null;
    this.current = null;
    this.resize();
    this.bind();
  }

  SignaturePad.prototype.resize = function () {
    var o = this.opts;
    o.width = o.width || this.canvas.clientWidth || 900;
    o.height = o.height || this.canvas.clientHeight || 320;
    o.scale = o.scale || root.devicePixelRatio || 1;
    this.canvas.width = Math.round(o.width * o.scale);
    this.canvas.height = Math.round(o.height * o.scale);
    this.canvas.style.width = o.width + 'px';
    this.canvas.style.height = o.height + 'px';
    this.ink.width = this.canvas.width;
    this.ink.height = this.canvas.height;
    this.ctx.setTransform(o.scale, 0, 0, o.scale, 0, 0);
    this.inkCtx.setTransform(o.scale, 0, 0, o.scale, 0, 0);
    this.ctx.lineCap = 'round';
    this.inkCtx.lineCap = 'round';
    this.snapshots = [this.snapshot()];
    this.redoStack = [];
    this.composite();
  };

  SignaturePad.prototype.setOptions = function (patch) {
    var needResize = (patch.width && patch.width !== this.opts.width)
      || (patch.height && patch.height !== this.opts.height)
      || (patch.scale && patch.scale !== this.opts.scale);
    Object.assign(this.opts, patch);
    if (needResize) { this.resize(); return; }
    this.renderAll();
    this.snapshots[this.snapshots.length - 1] = this.snapshot();
  };

  SignaturePad.prototype.bind = function () {
    var self = this;
    var el = this.canvas;
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', function (e) { self.onDown(e); });
    el.addEventListener('pointermove', function (e) { self.onMove(e); });
    el.addEventListener('pointerup', function (e) { self.onUp(e); });
    el.addEventListener('pointercancel', function (e) { self.onUp(e); });
  };

  SignaturePad.prototype.destroy = function () {
    /* 单页生命周期内通常不需销毁，保留接口 */
    this.canvas.style.touchAction = 'auto';
  };

  SignaturePad.prototype.pos = function (e) {
    var rect = this.canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (this.opts.width / rect.width),
      y: (e.clientY - rect.top) * (this.opts.height / rect.height),
    };
  };

  SignaturePad.prototype.getLineWidth = function (speed, pressure) {
    var o = this.opts;
    var ms = clamp(o.minSpeed, 1, 10);
    var speedDrive = clamp(speed / ms, 0, 1);
    var drive = speedDrive;
    if (o.usePressure && o.pressureWeight > 0 && pressure > 0 && Math.abs(pressure - 0.5) > 0.001) {
      var pw = clamp(o.pressureWeight, 0, 1);
      drive = speedDrive * (1 - pw) + (1 - clamp(pressure, 0, 1)) * pw;
    }
    return clamp(o.maxWidth - (o.maxWidth - o.minWidth) * drive, o.minWidth, o.maxWidth);
  };

  SignaturePad.prototype.makePoint = function (e, isFirst) {
    var p = this.pos(e);
    var o = this.opts;
    var now = performance.now();
    var pre = this.current && this.current.points[this.current.points.length - 1];
    var pt = {
      x: p.x, y: p.y, t: now,
      speed: 0, smoothSpeed: 0, distance: 0,
      lineWidth: isFirst ? o.maxWidth : 0,
      color: o.color,
    };
    if (pre && !isFirst) {
      var dx = pt.x - pre.x, dy = pt.y - pre.y;
      pt.distance = Math.sqrt(dx * dx + dy * dy);
      if (pt.distance < 0.5) return null;
      var dt = Math.max(1, now - pre.t);
      pt.speed = pt.distance / dt;
      pt.smoothSpeed = pre.smoothSpeed ? pre.smoothSpeed * 0.55 + pt.speed * 0.45 : pt.speed;
      pt.lineWidth = this.getLineWidth(pt.smoothSpeed, e.pressure || 0);
      var rate = (pt.lineWidth - pre.lineWidth) / (pre.lineWidth || 1);
      var maxRate = clamp(o.maxWidthDiffRate / 100, 0.01, 1);
      if (Math.abs(rate) > maxRate) {
        pt.lineWidth = pre.lineWidth * (1 + (rate > 0 ? maxRate : -maxRate));
      }
      pt.lineWidth = clamp(pt.lineWidth, o.minWidth, o.maxWidth);
    }
    return pt;
  };

  SignaturePad.prototype.computeSegments = function (pre, cur) {
    var dx = cur.x - pre.x, dy = cur.y - pre.y;
    var short = Math.abs(dx) + Math.abs(dy) <= this.opts.scale;
    cur.lastX1 = pre.x + dx * (short ? 0.5 : 0.3);
    cur.lastY1 = pre.y + dy * (short ? 0.5 : 0.3);
    cur.lastX2 = pre.x + dx * (short ? 0.5 : 0.7);
    cur.lastY2 = pre.y + dy * (short ? 0.5 : 0.7);
    cur.perLineWidth = (pre.lineWidth + cur.lineWidth) / 2;
  };

  SignaturePad.prototype.onDown = function (e) {
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
    e.preventDefault();
    if (this.drawing) return;
    this.drawing = true;
    this.pointerId = e.pointerId;
    try { this.canvas.setPointerCapture(e.pointerId); } catch (err) {}
    var p = this.makePoint(e, true);
    p.lastX1 = p.lastX2 = p.x;
    p.lastY1 = p.lastY2 = p.y;
    p.perLineWidth = p.lineWidth;
    p.first = true;
    this.current = { color: this.opts.color, points: [p] };
    if (this.opts.onStart) this.opts.onStart(e);
  };

  SignaturePad.prototype.onMove = function (e) {
    if (!this.drawing || e.pointerId !== this.pointerId) return;
    e.preventDefault();
    var pts = this.current.points;
    var pre = pts[pts.length - 1];
    var pt = this.makePoint(e, false);
    if (!pt) return;
    this.computeSegments(pre, pt);
    pts.push(pt);
    /* 增量绘制：与 renderStroke 共用 drawSegment，避免快移时 rAF 乱序 */
    drawSegment(this.inkCtx, pre, pt, this.current.color);
    this.composite();
    if (this.opts.onChange) this.opts.onChange();
  };

  SignaturePad.prototype.onUp = function (e) {
    if (!this.drawing || e.pointerId !== this.pointerId) return;
    this.drawing = false;
    this.pointerId = null;
    try { this.canvas.releasePointerCapture(e.pointerId); } catch (err) {}
    if (this.current && this.current.points.length > 1) {
      this.strokes.push(this.current);
      this.redoStack = [];
      this.renderAll();
      this.snapshots.push(this.snapshot());
    }
    this.current = null;
    if (this.opts.onChange) this.opts.onChange();
    if (this.opts.onEnd) this.opts.onEnd(e);
  };

  SignaturePad.prototype.snapshot = function () {
    return this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
  };

  SignaturePad.prototype.composite = function () {
    var o = this.opts;
    var ctx = this.ctx;
    ctx.clearRect(0, 0, o.width, o.height);
    if (o.bgColor) {
      ctx.fillStyle = o.bgColor;
      ctx.fillRect(0, 0, o.width, o.height);
    }
    ctx.drawImage(this.ink, 0, 0, o.width, o.height);
  };

  SignaturePad.prototype.renderAll = function () {
    var o = this.opts;
    this.inkCtx.clearRect(0, 0, o.width, o.height);
    this.strokes.forEach(function (st) {
      renderStroke(this.inkCtx, st, o);
    }, this);
    if (o.distress > 0) {
      applyDistress(this.inkCtx, o.width, o.height, o.distress, o.seed || 1337);
    }
    this.composite();
  };

  SignaturePad.prototype.clear = function () {
    this.strokes = [];
    this.snapshots = [];
    this.redoStack = [];
    this.inkCtx.clearRect(0, 0, this.opts.width, this.opts.height);
    this.composite();
    this.snapshots.push(this.snapshot());
    if (this.opts.onChange) this.opts.onChange();
  };

  SignaturePad.prototype.undo = function () {
    if (this.snapshots.length <= 1) return false;
    this.redoStack.push({ img: this.snapshots.pop(), stroke: this.strokes.pop() });
    this.ctx.putImageData(this.snapshots[this.snapshots.length - 1], 0, 0);
    if (this.opts.onChange) this.opts.onChange();
    return true;
  };

  SignaturePad.prototype.redo = function () {
    if (!this.redoStack.length) return false;
    var item = this.redoStack.pop();
    this.strokes.push(item.stroke);
    this.snapshots.push(item.img);
    this.ctx.putImageData(item.img, 0, 0);
    if (this.opts.onChange) this.opts.onChange();
    return true;
  };

  SignaturePad.prototype.canUndo = function () { return this.snapshots.length > 1; };
  SignaturePad.prototype.canRedo = function () { return this.redoStack.length > 0; };
  SignaturePad.prototype.isEmpty = function () { return this.strokes.length === 0; };

  /* 载入程序生成的笔画（可继续手写 / 撤销 / 导出），保留快照栈一致性 */
  SignaturePad.prototype.loadStrokes = function (strokes, opts) {
    if (opts) Object.assign(this.opts, opts);
    this.strokes = (strokes || []).slice();
    this.redoStack = [];
    this.renderAll();
    this.snapshots = [this.snapshots[0] || this.snapshot()];
    this.snapshots.push(this.snapshot());
    if (this.opts.onChange) this.opts.onChange();
  };
  SignaturePad.prototype.getStrokes = function () { return this.strokes.slice(); };

  /* 导出画布：透明底 / 裁边 / 旋转 / 落款，全部基于高分辨率物理像素 */
  SignaturePad.prototype.getExportCanvas = function (opts) {
    opts = opts || {};
    var o = this.opts;
    var sc = o.scale || 1;
    var src = document.createElement('canvas');
    src.width = this.canvas.width;
    src.height = this.canvas.height;
    var sctx = src.getContext('2d');
    if (!opts.transparent && o.bgColor) {
      sctx.fillStyle = o.bgColor;
      sctx.fillRect(0, 0, src.width, src.height);
    }
    sctx.drawImage(this.ink, 0, 0);

    var pad = (opts.padding == null ? 16 : opts.padding) * sc;
    if (opts.trim) {
      var data = this.inkCtx.getImageData(0, 0, this.ink.width, this.ink.height).data;
      var minX = this.ink.width, minY = this.ink.height, maxX = -1, maxY = -1;
      for (var y = 0; y < this.ink.height; y++) {
        for (var x = 0; x < this.ink.width; x++) {
          if (data[(y * this.ink.width + x) * 4 + 3] > 4) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxX < 0) {
        minX = minY = 0; maxX = this.ink.width - 1; maxY = this.ink.height - 1;
      }
      var crop = document.createElement('canvas');
      crop.width = Math.max(1, maxX - minX + 1 + pad * 2);
      crop.height = Math.max(1, maxY - minY + 1 + pad * 2);
      crop.getContext('2d').drawImage(src, minX, minY, maxX - minX + 1, maxY - minY + 1, pad, pad, maxX - minX + 1, maxY - minY + 1);
      src = crop;
    }

    var deg = opts.rotate || 0;
    var out = src;
    if (deg === 90 || deg === -90 || deg === 180) {
      var rot = document.createElement('canvas');
      var rctx = rot.getContext('2d');
      if (deg === 180) {
        rot.width = src.width; rot.height = src.height;
        rctx.translate(rot.width, rot.height);
        rctx.rotate(Math.PI);
      } else {
        rot.width = src.height; rot.height = src.width;
        if (deg === 90) { rctx.translate(rot.width, 0); rctx.rotate(Math.PI / 2); }
        else { rctx.translate(0, rot.height); rctx.rotate(-Math.PI / 2); }
      }
      rctx.drawImage(src, 0, 0);
      out = rot;
    }

    var caption = opts.caption != null ? opts.caption : o.caption;
    var dateStr = opts.showDate != null ? opts.showDate : o.showDate;
    var lines = [];
    if (caption) lines.push(caption);
    if (dateStr) {
      var d = new Date();
      lines.push(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'));
    }
    if (lines.length) {
      var cap = document.createElement('canvas');
      var fs = Math.round(14 * sc);
      var cctx = cap.getContext('2d');
      cctx.font = '500 ' + fs + 'px "PingFang SC", "Microsoft YaHei", sans-serif';
      var tw = 0;
      lines.forEach(function (l) { tw = Math.max(tw, cctx.measureText(l).width); });
      cap.width = Math.max(out.width, Math.ceil(tw + 24 * sc));
      cap.height = out.height + Math.round((lines.length * 20 + 10) * sc);
      var fctx = cap.getContext('2d');
      fctx.fillStyle = o.bgColor || '#ffffff';
      if (!opts.transparent && o.bgColor) fctx.fillRect(0, 0, cap.width, cap.height);
      fctx.drawImage(out, 0, 0);
      fctx.font = '500 ' + fs + 'px "PingFang SC", "Microsoft YaHei", sans-serif';
      fctx.fillStyle = o.color;
      fctx.textAlign = 'right';
      lines.forEach(function (l, i) {
        fctx.fillText(l, cap.width - 12 * sc, out.height + (i + 1) * 20 * sc);
      });
      out = cap;
    }
    return out;
  };

  SignaturePad.prototype.toDataURL = function (type, quality, opts) {
    return this.getExportCanvas(opts).toDataURL(type || 'image/png', quality);
  };
  SignaturePad.prototype.getPNG = function (opts) { return this.toDataURL('image/png', 1, opts); };
  SignaturePad.prototype.getJPG = function (quality, opts) { return this.toDataURL('image/jpeg', quality == null ? 0.9 : quality, Object.assign({ transparent: false }, opts)); };
  SignaturePad.prototype.getRotateCanvas = function (degree) { return this.getExportCanvas({ rotate: degree }); };

  root.YufengSignature = SignaturePad;
  root.YufengSignatureLib = {
    renderStrokes: renderStrokes,
    renderStroke: renderStroke,
    makeStroke: makeStroke,
    applyDistress: applyDistress,
  };
})(window);
