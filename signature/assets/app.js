/* 手写签名页面 UI：笔触预设、参数整行布局、签名交互、导出、御风笔触示例画廊 */
(function () {
  'use strict';

  var C = window.YufengCommon;
  var L = window.YufengSignatureLib;
  var G = window.YufengSignatureGen;
  var qs = new URLSearchParams(location.search);
  var lang = C.resolveLang();
  var theme = C.resolveThemeMode(qs.get('theme'), 'light');

  var canvas = document.getElementById('signCanvas');
  var canvasCard = document.getElementById('canvasCard');
  var ctrlForm = document.getElementById('ctrlForm');
  var presetSel = document.getElementById('presetSel');
  var sizeSel = document.getElementById('sizeSel');
  var galleryGrid = document.getElementById('galleryGrid');
  var undoBtn = document.getElementById('undoBtn');
  var redoBtn = document.getElementById('redoBtn');
  var clearBtn = document.getElementById('clearBtn');
  var statusEl = document.getElementById('status');
  var captionPreview = document.getElementById('captionPreview');
  var enterBtn = document.getElementById('enterBtn');
  var exitWriteBtn = document.getElementById('exitWriteBtn');
  var rotateExitBtn = document.getElementById('rotateExitBtn');
  var writeOverlay = document.getElementById('writeOverlay');
  var writeCanvasCard = document.getElementById('writeCanvasCard');
  var wUndoBtn = document.getElementById('wUndoBtn');
  var wRedoBtn = document.getElementById('wRedoBtn');
  var wClearBtn = document.getElementById('wClearBtn');
  var genName = document.getElementById('genName');
  var genStyleSel = document.getElementById('genStyleSel');
  var genBtn = document.getElementById('genBtn');

  function t(key, vars) {
    var val = C.t(I18N, lang, key, vars);
    if (val === key && key.indexOf('.') > 0) {
      var parts = key.split('.');
      var dict = I18N[lang] || I18N.zh;
      var sub = dict[parts[0]] || (I18N.zh[parts[0]] || {});
      val = sub[parts[1]] !== undefined ? sub[parts[1]] : key;
      if (vars) {
        val = String(val).replace(/\{(\w+)\}/g, function (m, k) {
          return vars[k] === undefined ? m : String(vars[k]);
        });
      }
    }
    return val;
  }
  function pick(v) { return v && v[lang] ? v[lang] : (v && v.zh ? v.zh : ''); }

  var I18N = {
    zh: {
      title: '手写签名', subtitle: '带笔锋的手写签名板，支持鼠标 / 触摸 / 触控笔与压感，导出透明 PNG',
      presetLabel: '笔触预设', sizeLabel: '画布尺寸',
      genNameLabel: '姓名生成', genNamePh: '如：御风 / Yufeng', genStyleLabel: '生成风格', genBtn: '生成签名',
      genApplied: '已生成「{name}」的{style}签名，可继续手写或导出',
      genUnknown: '含生僻字，已用连笔占位，可继续手写补全',
      genEmpty: '请先输入要生成的姓名',
      rowBasic: '基本', rowBasicHint: '墨色与印泥做旧',
      rowStroke: '笔锋', rowStrokeHint: '速度决定粗细，快写变细出锋',
      rowCaption: '落款', rowCaptionHint: '导出时叠加在签名右下',
      color: '墨色', distress: '做旧', distressHint: '0-100，模拟纸面吃墨斑驳',
      openSmooth: '开启笔锋', minWidth: '最细(px)', maxWidth: '最粗(px)',
      minSpeed: '最小速度', maxWidthDiffRate: '过渡%', pressure: '压感权重',
      pressureHint: '触控笔有效；0 为纯速度',
      showCaption: '显示落款', captionText: '落款文字', showDate: '加日期',
      bgChecker: '透明', bgWhite: '白色', bgPaper: '米纸', bgDark: '深色',
      preview: '手写区', drawTip: '在此处手写签名 · 鼠标、手指或触控笔均可',
      enterTitle: '准备手写签名', enterSub: '点击进入全屏手写区，自动横屏，避免误触',
      enterWrite: '进入手写区', exitWrite: '退出手写区',
      rotateTip: '请将手机横过来手写',
      undo: '撤销', redo: '重做', clear: '清空',
      png: '下载 PNG', copy: '复制图片', trim: '裁边导出',
      jpg: '导出 JPG', rotate: '旋转 90° 导出',
      copied: '已复制到剪贴板', copyFail: '复制失败：{msg}',
      sizeWarn: '画布尺寸已变更，请重新手写',
      presetApplied: '已载入「{name}」笔触参数，请在画布上手写',
      galleryTitle: '御风笔迹示例',
      gallerySub: '输入姓名即可由程序生成带笔锋的签名；以下为御风品牌与常见姓名示例，点击载入画布后可继续手写或导出',
      styles: { brush: '毛笔行草', running: '行书连笔', bold: '商务重签', wild: '狂草飘逸', script: '英文花体' },
      legal: '所有书写均在浏览器本地完成，不上传任何数据。仅供学习与平面设计用途。',
      sizes: { wide: '横版 900×320', banner: '宽幅 1100×260', tall: '竖版 600×850', square: '方形 520×520' },
      presets: {
        classic: '经典钢笔', marker: '顺滑签字笔', fine: '细尖钢笔',
        brush: '重压毛笔', flat: '无笔锋', faded: '做旧墨迹',
      },
      rowLabelHint: '（勾选启用）',
    },
    en: {
      title: 'Handwritten Signature', subtitle: 'Pressure- and speed-sensitive pen strokes for mouse, touch and stylus — export transparent PNG',
      presetLabel: 'Pen preset', sizeLabel: 'Canvas size',
      genNameLabel: 'Generate name', genNamePh: 'e.g. Yufeng / 御风', genStyleLabel: 'Signature style', genBtn: 'Generate',
      genApplied: 'Generated "{name}" in {style} — keep writing or export',
      genUnknown: 'Rare characters replaced with cursive placeholders; you can write over them',
      genEmpty: 'Enter a name first',
      rowBasic: 'Basic', rowBasicHint: 'Ink color & aged stamp effect',
      rowStroke: 'Pen stroke', rowStrokeHint: 'Speed controls width: faster = thinner with tapered ends',
      rowCaption: 'Caption', rowCaptionHint: 'Added at bottom-right on export',
      color: 'Ink color', distress: 'Distress', distressHint: '0-100, paper grain & ink gaps',
      openSmooth: 'Tapered strokes', minWidth: 'Min (px)', maxWidth: 'Max (px)',
      minSpeed: 'Min speed', maxWidthDiffRate: 'Transition %', pressure: 'Pressure weight',
      pressureHint: 'Stylus only; 0 = speed only',
      showCaption: 'Add caption', captionText: 'Caption text', showDate: 'Add date',
      bgChecker: 'Transparent', bgWhite: 'White', bgPaper: 'Paper', bgDark: 'Dark',
      preview: 'Write here', drawTip: 'Sign here with mouse, finger or stylus',
      enterTitle: 'Ready to sign', enterSub: 'Tap to open the fullscreen writing area — auto landscape, no accidental touches',
      enterWrite: 'Start writing', exitWrite: 'Exit writing',
      rotateTip: 'Rotate your phone to landscape to sign',
      undo: 'Undo', redo: 'Redo', clear: 'Clear',
      png: 'Download PNG', copy: 'Copy image', trim: 'Trim & export',
      jpg: 'Export JPG', rotate: 'Rotate 90° & export',
      copied: 'Copied to clipboard', copyFail: 'Copy failed: {msg}',
      sizeWarn: 'Canvas resized — please sign again',
      presetApplied: 'Loaded "{name}" pen settings — sign on the canvas above',
      galleryTitle: 'Yufeng Signature Examples',
      gallerySub: 'Type any name to generate a tapered signature. Click an example below to load it onto the canvas, then refine or export',
      styles: { brush: 'Ink brush', running: 'Running script', bold: 'Bold business', wild: 'Wild cursive', script: 'Latin flourish' },
      legal: 'Everything is drawn locally in your browser — no data is uploaded. For learning and graphic design only.',
      sizes: { wide: 'Wide 900×320', banner: 'Banner 1100×260', tall: 'Tall 600×850', square: 'Square 520×520' },
      presets: {
        classic: 'Classic pen', marker: 'Smooth marker', fine: 'Fine nib',
        brush: 'Heavy brush', flat: 'No taper', faded: 'Aged ink',
      },
      rowLabelHint: '(toggle)',
    },
  };

  var SIZES = {
    wide: { w: 900, h: 320 },
    banner: { w: 1100, h: 260 },
    tall: { w: 600, h: 850 },
    square: { w: 520, h: 520 },
  };

  var PRESETS = {
    classic: { color: '#1a1a1a', distress: 0, openSmooth: true, minWidth: 2, maxWidth: 7, minSpeed: 1.5, maxWidthDiffRate: 20, pressureWeight: 0.35 },
    marker: { color: '#153d7a', distress: 0, openSmooth: true, minWidth: 3.5, maxWidth: 11, minSpeed: 1.2, maxWidthDiffRate: 22, pressureWeight: 0.3 },
    fine: { color: '#222222', distress: 0, openSmooth: true, minWidth: 0.8, maxWidth: 3.6, minSpeed: 1.8, maxWidthDiffRate: 18, pressureWeight: 0.25 },
    brush: { color: '#111111', distress: 8, openSmooth: true, minWidth: 1.5, maxWidth: 15, minSpeed: 1.0, maxWidthDiffRate: 16, pressureWeight: 0.55 },
    flat: { color: '#c23b2b', distress: 0, openSmooth: false, minWidth: 4, maxWidth: 4, minSpeed: 1.5, maxWidthDiffRate: 20, pressureWeight: 0 },
    faded: { color: '#8f2d24', distress: 52, openSmooth: true, minWidth: 2, maxWidth: 8, minSpeed: 1.4, maxWidthDiffRate: 20, pressureWeight: 0.35 },
  };

  var state = Object.assign(
    {
      preset: 'classic',
      size: 'wide',
      bgKey: theme === 'dark' ? 'white' : 'checker',
      caption: '御风软件设计工作室',
      showCaption: false,
      showDate: false,
    },
    PRESETS.classic
  );

  var BGS = {
    checker: '', white: '#ffffff', paper: '#fbf6ea', dark: '#262b33',
  };

  var pad = new window.YufengSignature(canvas, {
    width: SIZES.wide.w, height: SIZES.wide.h,
    color: state.color, bgColor: BGS[state.bgKey],
    openSmooth: state.openSmooth, minWidth: state.minWidth, maxWidth: state.maxWidth,
    minSpeed: state.minSpeed, maxWidthDiffRate: state.maxWidthDiffRate,
    pressureWeight: state.pressureWeight, distress: state.distress,
    caption: state.showCaption ? state.caption : '',
    showDate: state.showDate,
    onChange: updateButtons,
  });

  /* ---------- 御风品牌示例姓名（由生成器实时绘制笔画） ---------- */
  var EXAMPLES = [
    ['御风', 'brush'], ['御风', 'wild'], ['御风工作室', 'brush'], ['御风软件', 'bold'],
    ['御风科技', 'running'], ['御风设计', 'bold'], ['御风文化', 'wild'], ['御风影像', 'brush'],
    ['御风网络', 'brush'], ['御风传媒', 'bold'], ['御风软件设计工作室', 'running'], ['御风网络科技有限公司', 'bold'],
    ['Yufeng', 'script'], ['Yufeng Studio', 'script'], ['Yufeng Design', 'script'],
    ['王小明', 'brush'], ['李思远', 'running'], ['林清风', 'wild'], ['陈墨', 'bold'], ['张若曦', 'brush'],
  ].map(function (e) {
    var st = G.styles[e[1]];
    return {
      name: e[0], style: e[1],
      label: { zh: e[0] + ' · ' + st.zh, en: e[0] + ' · ' + st.en },
    };
  });

  /* ---------- 参数表单（整行布局，同 seal 风格） ---------- */
  function L2(zh, en) { return { zh: zh, en: en }; }

  function fText(key, label, opts) {
    opts = opts || {};
    return {
      key: key, label: label, type: opts.type || 'text',
      wide: opts.wide, ph: opts.ph, min: opts.min, max: opts.max, step: opts.step,
    };
  }

  var ROWS = [
    {
      title: L2('基本', 'Basic'), hint: L2('墨色与做旧', 'Ink color & distress'),
      fields: [
        fText('color', L2('墨色', 'Ink color'), { type: 'color' }),
        fText('distress', L2('做旧', 'Distress'), { type: 'range', min: 0, max: 100, step: 1 }),
      ],
    },
    {
      title: L2('笔锋', 'Pen stroke'), hint: L2('速度决定粗细，快写出锋', 'Speed controls width'),
      check: 'openSmooth',
      fields: [
        fText('minWidth', L2('最细', 'Min px'), { type: 'number', min: 0.5, max: 30, step: 0.5 }),
        fText('maxWidth', L2('最粗', 'Max px'), { type: 'number', min: 1, max: 40, step: 0.5 }),
        fText('minSpeed', L2('最小速度', 'Min speed'), { type: 'number', min: 1, max: 10, step: 0.1 }),
        fText('maxWidthDiffRate', L2('过渡%', 'Transition %'), { type: 'number', min: 1, max: 100, step: 1 }),
        fText('pressureWeight', L2('压感权重', 'Pressure'), { type: 'range', min: 0, max: 1, step: 0.05 }),
      ],
    },
    {
      title: L2('落款', 'Caption'), hint: L2('导出时叠加右下', 'Added on export'),
      check: 'showCaption',
      fields: [
        fText('caption', L2('落款文字', 'Caption text'), { wide: true, ph: L2('如：御风软件设计工作室', 'e.g. Yufeng Studio') }),
        { key: 'showDate', label: L2('加日期', 'Add date'), type: 'checkbox' },
      ],
    },
  ];

  function buildForm() {
    ctrlForm.innerHTML = '';
    ROWS.forEach(function (row) {
      var div = document.createElement('div');
      div.className = 'group-row';
      var lbl = document.createElement('div');
      lbl.className = 'row-label';
      var ttl = document.createElement('div');
      ttl.className = 'ttl';
      if (row.check) {
        var cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = !!state[row.check];
        cb.addEventListener('change', function () {
          state[row.check] = cb.checked;
          div.classList.toggle('disabled', !cb.checked);
          applyState();
        });
        ttl.appendChild(cb);
      }
      var name = document.createElement('span');
      name.textContent = pick(row.title);
      ttl.appendChild(name);
      lbl.appendChild(ttl);
      var hint = document.createElement('div');
      hint.className = 'row-hint';
      hint.textContent = pick(row.hint);
      lbl.appendChild(hint);
      div.appendChild(lbl);

      var fields = document.createElement('div');
      fields.className = 'row-fields';
      if (row.check) div.classList.toggle('disabled', !state[row.check]);
      row.fields.forEach(function (f) {
        var wrap = document.createElement('div');
        wrap.className = 'field' + (f.wide ? ' wide' : '');
        var el, val = state[f.key];
        if (f.type === 'checkbox') {
          el = document.createElement('input');
          el.type = 'checkbox';
          el.checked = !!val;
          el.addEventListener('change', function () {
            state[f.key] = el.checked;
            applyState();
          });
          wrap.appendChild(el);
          var lb = document.createElement('label');
          lb.textContent = pick(f.label);
          wrap.appendChild(lb);
        } else {
          var lab = document.createElement('label');
          lab.textContent = pick(f.label);
          wrap.appendChild(lab);
          el = document.createElement('input');
          el.type = f.type === 'range' ? 'range' : f.type;
          if (f.type === 'number') {
            el.min = f.min; el.max = f.max; el.step = f.step;
          } else if (f.type === 'range') {
            el.min = f.min; el.max = f.max; el.step = f.step;
          }
          if (f.type === 'text') el.placeholder = pick(f.ph || L2('', ''));
          if (f.type === 'color') el.value = val || '#1a1a1a';
          else el.value = val == null ? '' : val;
          el.addEventListener('input', function () {
            var v = el.value;
            if (f.type === 'number' || f.type === 'range') {
              v = Number(v);
              if (!isFinite(v)) return;
              if (f.min != null) v = Math.max(f.min, v);
              if (f.max != null) v = Math.min(f.max, v);
            }
            state[f.key] = v;
            applyState();
            if (f.type === 'range') {
              var out = wrap.querySelector('.range-val');
              if (out) out.textContent = f.type === 'range' && f.max === 1 ? v.toFixed(2) : String(v);
            }
          });
          wrap.appendChild(el);
          if (f.type === 'range') {
            var out = document.createElement('span');
            out.className = 'range-val';
            out.textContent = f.max === 1 ? Number(val).toFixed(2) : String(val);
            wrap.appendChild(out);
          }
        }
        fields.appendChild(wrap);
      });
      div.appendChild(fields);
      ctrlForm.appendChild(div);
    });
  }

  function renderPresets() {
    presetSel.innerHTML = '';
    Object.keys(PRESETS).forEach(function (k) {
      var o = document.createElement('option');
      o.value = k;
      o.textContent = t('presets.' + k);
      if (k === state.preset) o.selected = true;
      presetSel.appendChild(o);
    });
  }
  function renderSizes() {
    sizeSel.innerHTML = '';
    Object.keys(SIZES).forEach(function (k) {
      var o = document.createElement('option');
      o.value = k;
      o.textContent = t('sizes.' + k);
      if (k === state.size) o.selected = true;
      sizeSel.appendChild(o);
    });
  }
  function renderGenStyles() {
    var val = genStyleSel.value || 'brush';
    genStyleSel.innerHTML = '';
    Object.keys(G.styles).forEach(function (k) {
      var o = document.createElement('option');
      o.value = k;
      o.textContent = t('styles.' + k);
      genStyleSel.appendChild(o);
    });
    genStyleSel.value = val;
  }

  /* ---------- 程序写签名：由姓名生成笔锋笔画并载入画布 ---------- */
  function applyGenerated(name, styleKey, scrollTop) {
    name = String(name || '').trim();
    if (!name) { toast(t('genEmpty')); return; }
    var sz = SIZES[state.size];
    var g = G.generate(name, styleKey, { width: sz.w, height: sz.h });
    state.preset = g.preset;
    Object.assign(state, g.opts);
    presetSel.value = state.preset;
    buildForm();
    pad.loadStrokes(g.strokes, g.opts);
    applyState();
    toast(t('genApplied', { name: name, style: t('styles.' + styleKey) }) + (g.unknown ? ' · ' + t('genUnknown') : ''));
    if (scrollTop && !isPhone()) window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  genBtn.addEventListener('click', function () {
    applyGenerated(genName.value, genStyleSel.value, false);
  });
  genName.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') applyGenerated(genName.value, genStyleSel.value, false);
  });

  presetSel.addEventListener('change', function () {
    state.preset = presetSel.value;
    Object.assign(state, PRESETS[state.preset]);
    buildForm();
    applyState();
    toast(t('presetApplied', { name: t('presets.' + state.preset) }));
  });
  sizeSel.addEventListener('change', function () {
    state.size = sizeSel.value;
    var sz = SIZES[state.size];
    pad.setOptions({ width: sz.w, height: sz.h });
    toast(t('sizeWarn'));
  });

  function applyState() {
    pad.setOptions({
      color: state.color,
      bgColor: BGS[state.bgKey],
      openSmooth: state.openSmooth,
      minWidth: state.minWidth,
      maxWidth: state.maxWidth,
      minSpeed: state.minSpeed,
      maxWidthDiffRate: state.maxWidthDiffRate,
      pressureWeight: state.pressureWeight,
      distress: state.distress,
      caption: state.showCaption ? state.caption : '',
      showDate: state.showDate,
    });
    captionPreview.textContent = state.showCaption ? state.caption : '';
    updateButtons();
  }

  function updateButtons() {
    var canUndo = !pad.canUndo(), canRedo = !pad.canRedo(), empty = pad.isEmpty();
    undoBtn.disabled = wUndoBtn.disabled = canUndo;
    redoBtn.disabled = wRedoBtn.disabled = canRedo;
    clearBtn.disabled = wClearBtn.disabled = empty;
  }

  /* ---------- 预览背景 ---------- */
  function syncCardBg() {
    var cls = 'canvas-card ' + (state.bgKey === 'paper' ? 'white paper' : state.bgKey);
    canvasCard.className = cls;
    writeCanvasCard.className = cls;
  }
  document.getElementById('bgSeg').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    document.querySelectorAll('#bgSeg button').forEach(function (x) { x.classList.toggle('is-active', x === b); });
    state.bgKey = b.dataset.bg;
    syncCardBg();
    applyState();
  });

  /* ---------- 操作与导出 ---------- */
  function doUndo() { pad.undo(); }
  function doRedo() { pad.redo(); }
  function doClear() { pad.clear(); }
  undoBtn.addEventListener('click', doUndo);
  wUndoBtn.addEventListener('click', doUndo);
  redoBtn.addEventListener('click', doRedo);
  wRedoBtn.addEventListener('click', doRedo);
  clearBtn.addEventListener('click', doClear);
  wClearBtn.addEventListener('click', doClear);

  function downloadCanvas(cv, name) {
    cv.toBlob(function (blob) {
      if (!blob) return;
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    }, 'image/png');
  }
  function guardEmpty() {
    if (pad.isEmpty()) { toast(t('drawTip')); return false; }
    return true;
  }
  function doDownload() {
    if (!guardEmpty()) return;
    downloadCanvas(pad.getExportCanvas({ transparent: !BGS[state.bgKey] }), 'signature-' + Date.now() + '.png');
  }
  function doTrim() {
    if (!guardEmpty()) return;
    downloadCanvas(pad.getExportCanvas({ trim: true, transparent: true, padding: 20 }), 'signature-trim-' + Date.now() + '.png');
  }
  document.getElementById('downloadBtn').addEventListener('click', doDownload);
  document.getElementById('wDownloadBtn').addEventListener('click', doDownload);
  document.getElementById('trimBtn').addEventListener('click', doTrim);
  document.getElementById('wTrimBtn').addEventListener('click', doTrim);
  function doRotate() {
    if (!guardEmpty()) return;
    downloadCanvas(pad.getExportCanvas({ rotate: 90 }), 'signature-rot90-' + Date.now() + '.png');
  }
  function doJpg() {
    if (!guardEmpty()) return;
    var url = pad.getJPG(0.92);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'signature-' + Date.now() + '.jpg';
    a.click();
  }
  function doCopy() {
    if (!guardEmpty()) return;
    var cv = pad.getExportCanvas({ transparent: !BGS[state.bgKey] });
    var done = function () { toast(t('copied')); };
    var fail = function (e) { toast(t('copyFail', { msg: e && e.message || e })); };
    if (navigator.clipboard && window.ClipboardItem) {
      cv.toBlob(function (blob) {
        navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]).then(done, fail);
      }, 'image/png');
    } else {
      fail(new Error('ClipboardItem unavailable'));
    }
  }
  document.getElementById('rotateBtn').addEventListener('click', doRotate);
  document.getElementById('wRotateBtn').addEventListener('click', doRotate);
  document.getElementById('jpgBtn').addEventListener('click', doJpg);
  document.getElementById('wJpgBtn').addEventListener('click', doJpg);
  document.getElementById('copyBtn').addEventListener('click', doCopy);
  document.getElementById('wCopyBtn').addEventListener('click', doCopy);

  /* ---------- 画廊：程序生成的品牌姓名笔迹 ---------- */
  var galleryNodes = [];
  function buildGallery() {
    galleryGrid.innerHTML = '';
    galleryNodes = [];
    EXAMPLES.forEach(function (item) {
      var card = document.createElement('div');
      card.className = 'gal-item';
      var cv = document.createElement('canvas');
      cv.style.width = '100%';
      cv.style.height = 'auto';
      try {
        var gen = G.generate(item.name, item.style, { width: 400, height: 148 });
        var opts = Object.assign({}, gen.opts, { width: 400, height: 148, scale: 1.5, bgColor: '#ffffff' });
        L.renderStrokes(cv, gen.strokes, opts);
        var sc = cv.width / 400;
        var gctx = cv.getContext('2d');
        gctx.save();
        gctx.setTransform(1, 0, 0, 1, 0, 0);
        gctx.strokeStyle = 'rgba(90, 100, 120, .28)';
        gctx.lineWidth = sc;
        gctx.beginPath();
        gctx.moveTo(24 * sc, 124 * sc);
        gctx.lineTo(376 * sc, 124 * sc);
        gctx.stroke();
        gctx.fillStyle = 'rgba(80, 92, 112, .78)';
        gctx.font = (12 * sc) + 'px "PingFang SC", "Microsoft YaHei", sans-serif';
        gctx.textAlign = 'right';
        gctx.fillText('御风 · YUFENG', 376 * sc, 144 * sc);
        gctx.restore();
      } catch (e) {}
      var cap = document.createElement('div');
      cap.className = 'gal-label';
      cap.textContent = pick(item.label);
      card.appendChild(cv);
      card.appendChild(cap);
      card.addEventListener('click', function () {
        genName.value = item.name;
        genStyleSel.value = item.style;
        applyGenerated(item.name, item.style, true);
      });
      galleryGrid.appendChild(card);
      galleryNodes.push({ item: item, cap: cap });
    });
    renderGalleryLabels();
  }
  function renderGalleryLabels() {
    galleryNodes.forEach(function (n) { n.cap.textContent = pick(n.item.label); });
  }

  var toastTimer = null;
  function toast(msg) {
    var el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  /* ---------- 语言 / 主题 ---------- */
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-theme-mode', theme);
    document.getElementById('theme-toggle').textContent = theme === 'dark' ? '☀' : '☾';
  }
  function applyLang() {
    C.applyI18n(I18N, lang);
    var btn = document.getElementById('lang-toggle');
    btn.textContent = lang === 'en' ? '中' : 'EN';
    btn.setAttribute('aria-label', lang === 'en' ? '切换到中文' : 'Switch to English');
    document.title = t('title') + ' · 御风';
    renderPresets();
    renderSizes();
    renderGenStyles();
    buildForm();
    renderGalleryLabels();
    updateButtons();
  }
  document.getElementById('lang-toggle').addEventListener('click', function () {
    lang = C.saveLang(lang === 'en' ? 'zh' : 'en');
    applyLang();
  });
  document.getElementById('theme-toggle').addEventListener('click', function () {
    theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme();
  });

  var pParam = qs.get('preset');
  if (pParam && PRESETS[pParam]) {
    state.preset = pParam;
    Object.assign(state, PRESETS[pParam]);
  }
  var nameParam = qs.get('name');
  var styleParam = qs.get('style');
  if (nameParam) genName.value = nameParam;
  function syncBgButtons() {
    document.querySelectorAll('#bgSeg button').forEach(function (x) {
      x.classList.toggle('is-active', x.dataset.bg === state.bgKey);
    });
    syncCardBg();
  }

  /* ---------- 手机端手写区闸门 + 自动横屏（桌面端不启用） ---------- */
  var writeMode = false;
  var hadFullscreen = false;
  function isPhone() {
    var coarse = window.matchMedia('(pointer: coarse)').matches
      || (navigator.maxTouchPoints > 0 && window.matchMedia('(hover: none)').matches);
    return coarse && Math.min(window.innerWidth, window.innerHeight) <= 820;
  }
  function syncPhone() {
    document.body.classList.toggle('is-phone', isPhone());
  }
  function lockLandscape() {
    var req = null;
    if (writeOverlay.requestFullscreen) {
      try { req = writeOverlay.requestFullscreen({ navigationUI: 'hide' }); } catch (e) {}
    } else if (writeOverlay.webkitRequestFullscreen) {
      try { req = writeOverlay.webkitRequestFullscreen(); } catch (e) {}
    }
    Promise.resolve(req).then(function () {
      hadFullscreen = !!document.fullscreenElement;
      if (screen.orientation && screen.orientation.lock) {
        return Promise.resolve(screen.orientation.lock('landscape')).catch(function () {});
      }
    }).catch(function () {});
  }
  function enterWrite() {
    if (writeMode) return;
    writeMode = true;
    document.body.classList.add('is-writing');
    writeOverlay.setAttribute('aria-hidden', 'false');
    writeCanvasCard.appendChild(canvas);
    syncCardBg();
    updateButtons();
    void writeOverlay.offsetWidth;
    lockLandscape();
  }
  function exitWrite() {
    if (!writeMode) return;
    writeMode = false;
    document.body.classList.remove('is-writing');
    writeOverlay.setAttribute('aria-hidden', 'true');
    canvasCard.insertBefore(canvas, document.getElementById('enterGate'));
    if (document.exitFullscreen) {
      try { var p = document.exitFullscreen(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    }
    if (screen.orientation && screen.orientation.unlock) {
      try { screen.orientation.unlock(); } catch (e) {}
    }
    hadFullscreen = false;
    syncCardBg();
  }
  document.getElementById('phoneEnterBtn').addEventListener('click', enterWrite);
  enterBtn.addEventListener('click', enterWrite);
  exitWriteBtn.addEventListener('click', exitWrite);
  rotateExitBtn.addEventListener('click', exitWrite);
  window.addEventListener('resize', syncPhone);
  window.addEventListener('orientationchange', syncPhone);
  document.addEventListener('fullscreenchange', function () {
    if (writeMode && hadFullscreen && !document.fullscreenElement) exitWrite();
  });
  document.addEventListener('webkitfullscreenchange', function () {
    if (writeMode && hadFullscreen && !document.webkitFullscreenElement) exitWrite();
  });
  syncPhone();

  if (qs.has('debug')) {
    window.__sig = pad;
    window.__sigGen = G;
    window.__sigWrite = { enter: enterWrite, exit: exitWrite, isPhone: isPhone, isWriting: function () { return writeMode; } };
  }
  syncBgButtons();
  applyTheme();
  applyLang();
  applyState();
  updateButtons();
  buildGallery();
  if (styleParam && G.styles[styleParam]) genStyleSel.value = styleParam;
  if (nameParam) applyGenerated(nameParam, genStyleSel.value, false);
})();
