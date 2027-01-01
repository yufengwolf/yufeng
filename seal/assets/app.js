/* UI 层：状态、表单、预览、导出；语言/主题接入 common.js 接力 */
(function () {
  'use strict';

  var canvas = document.getElementById('sealCanvas');
  var canvasCard = document.getElementById('canvasCard');
  var errEl = document.getElementById('err');
  var typeSeg = document.getElementById('typeSeg');
  var presetSel = document.getElementById('presetSel');
  var ctrlForm = document.getElementById('ctrlForm');

  var C = window.YufengCommon;
  var qs = new URLSearchParams(location.search);
  var lang = C.resolveLang();
  var theme = C.resolveThemeMode(qs.get('theme'), 'light');

  var I18N = {
    zh: {
      title: '印章生成器', subtitle: '圆形公章、椭圆公章与个人私章，实时预览，导出透明 PNG',
      presetLabel: '示例预设', preview: '实时预览',
      bgChecker: '透明', bgWhite: '白色', bgDark: '深色',
      png: '下载 PNG', copy: '复制图片', copied: '已复制到剪贴板', copyFail: '复制失败：{msg}',
      legal: 'PNG 为透明背景，可直接叠加到文档或图片上。仅供学习与平面设计用途，请勿用于伪造印章等违法行为。',
      typeName: '姓名（2-4 字）', namePh: '例如：张三',
      errName: '请输入姓名', errNameLen: '姓名需为 2-4 个字',
      auto: '自动',
      typeSealCircle: '圆形公章', typeSealOval: '椭圆公章', typePerson: '私章',
      gBasic: '基本', gMain: '主文字（上弧排列）', gVice: '副文字（下弧排列）',
      gCenter: '中心文字（支持换行）', gTitle: '抬头文字',
      gBorder: '外圈边线（半径X = 半径Y 时为正圆）', gBorderInner: '内边线圈', gInner: '内环线',
      gName: '姓名与边框',
      color: '印章颜色', imageSize: '图片尺寸(px)',
      mainText: '内容', viceText: '内容', centerText: '内容', titleText: '内容',
      family: '字体', size: '字号', space: '字距（空=自动）', margin: '离边线距离',
      titleOffset: '向下偏移', lineSize: '线粗', radiusX: '半径X', radiusY: '半径Y',
      name: '姓名（2-4 字）', add: '附加字（可选，如：印）', borderLine: '边框线粗'
    },
    en: {
      title: 'Seal Maker', subtitle: 'Round & oval official seals and personal name seals — live preview, transparent PNG export',
      presetLabel: 'Preset', preview: 'Live preview',
      bgChecker: 'Checker', bgWhite: 'White', bgDark: 'Dark',
      png: 'Download PNG', copy: 'Copy image', copied: 'Copied to clipboard', copyFail: 'Copy failed: {msg}',
      legal: 'The PNG has a transparent background and can be layered onto documents or images. For learning and graphic design only — do not use to counterfeit official seals.',
      typeName: 'Name (2-4 characters)', namePh: 'e.g. Alex Chen',
      errName: 'Please enter a name', errNameLen: 'Name must be 2-4 characters',
      auto: 'auto',
      typeSealCircle: 'Round Seal', typeSealOval: 'Oval Seal', typePerson: 'Name Seal',
      gBasic: 'Basic', gMain: 'Main text (top arc)', gVice: 'Vice text (bottom arc)',
      gCenter: 'Center text (multi-line)', gTitle: 'Title text',
      gBorder: 'Outer border (round when X = Y)', gBorderInner: 'Inner border ring', gInner: 'Inner ring',
      gName: 'Name & border',
      color: 'Seal color', imageSize: 'Image size (px)',
      mainText: 'Text', viceText: 'Text', centerText: 'Text', titleText: 'Text',
      family: 'Font', size: 'Font size', space: 'Spacing (empty = auto)', margin: 'Margin to border',
      titleOffset: 'Offset down', lineSize: 'Line width', radiusX: 'Radius X', radiusY: 'Radius Y',
      name: 'Name (2-4 characters)', add: 'Extra character (optional, e.g. 印)', borderLine: 'Border width'
    }
  };
  function t(k, vars) { return C.t(I18N, lang, k, vars); }

  var FONT_FAMILIES = ['宋体', '楷体', '黑体', '仿宋'];

  function sealFont(o) {
    return Object.assign({ text: '', family: '宋体', size: null, bold: true, space: null, marginSize: null }, o);
  }
  function border(o) {
    return Object.assign({ enabled: false, lineSize: 3, width: 140, height: 140 }, o);
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function circleState(p) {
    return Object.assign(clone({
      kind: 'seal',
      color: '#ff0000',
      imageSize: 300,
      mainFont: sealFont({ text: '欢乐无敌制图网淘宝店专用章', family: '宋体', size: 28, space: 38, marginSize: 10 }),
      viceFont: sealFont({ text: '', family: '宋体', size: 16, space: 12, marginSize: 6 }),
      centerFont: sealFont({ text: '★', family: '宋体', size: 100 }),
      titleFont: Object.assign(sealFont({ text: '', family: '宋体', size: 22, marginSize: 27 }), { enabled: false }),
      borderCircle: { lineSize: 3, width: 140, height: 140 },
      borderInnerCircle: border({ lineSize: 1, width: 135, height: 135 }),
      innerCircle: border({ enabled: true, lineSize: 2, width: 105, height: 105 }),
    }), p);
  }

  function ovalState(p) {
    return Object.assign(clone({
      kind: 'seal',
      color: '#ff0000',
      imageSize: 300,
      mainFont: sealFont({ text: '欢乐无敌制图网淘宝店专用章', family: '楷体', size: 25, space: 12, marginSize: 10 }),
      viceFont: sealFont({ text: '正版认证', family: '宋体', size: 22, space: 12, marginSize: 5 }),
      centerFont: sealFont({ text: '发货专用', family: '宋体', size: 25 }),
      titleFont: Object.assign(sealFont({ text: '', family: '宋体', size: 22, marginSize: 27 }), { enabled: false }),
      borderCircle: { lineSize: 3, width: 140, height: 100 },
      borderInnerCircle: border({ enabled: true, lineSize: 1, width: 135, height: 95 }),
      innerCircle: border({ enabled: true, lineSize: 2, width: 85, height: 45 }),
    }), p);
  }

  function personState(p) {
    return Object.assign(clone({
      kind: 'person',
      color: '#ff0000',
      imageSize: 300,
      lineSize: 16,
      name: '黎明',
      add: '',
      family: '宋体',
      size: 120,
    }), p);
  }

  var PRESETS = {
    'seal-circle': [
      { name: { zh: '经典 · 五角星', en: 'Classic · Star' }, make: function () { return circleState(); } },
      {
        name: { zh: '公司章 · 双线边', en: 'Company · Double ring' },
        make: function () {
          return circleState({
            mainFont: sealFont({ text: '某某市某某科技有限公司', family: '宋体', size: 24, space: 42, marginSize: 10 }),
            viceFont: sealFont({ text: '合同专用章', family: '宋体', size: 14, space: 22, marginSize: 6 }),
            centerFont: sealFont({ text: '', family: '宋体', size: 60 }),
            borderInnerCircle: border({ enabled: true, lineSize: 1, width: 135, height: 135 }),
            innerCircle: border({ enabled: false, lineSize: 2, width: 105, height: 105 }),
          });
        },
      },
      {
        name: { zh: '英文环形 · 编号', en: 'English arc · Serial' },
        make: function () {
          return circleState({
            mainFont: sealFont({ text: 'ZHITUWANG CO.LTD', family: '宋体', size: 20, space: 15, marginSize: 10 }),
            viceFont: sealFont({ text: '123456789012345', family: '宋体', size: 13, space: 12, marginSize: 6 }),
            centerFont: sealFont({ text: '', family: '宋体', size: 60 }),
            borderInnerCircle: border({ enabled: false, lineSize: 1, width: 135, height: 135 }),
            innerCircle: border({ enabled: false, lineSize: 2, width: 105, height: 105 }),
          });
        },
      },
    ],
    'seal-oval': [
      { name: { zh: '业务专用 · 三环椭圆', en: 'Business · Triple ring' }, make: function () { return ovalState(); } },
      {
        name: { zh: '简洁椭圆 · 编号', en: 'Simple oval · Serial' },
        make: function () {
          return ovalState({
            mainFont: sealFont({ text: '某某市某某科技有限公司', family: '宋体', size: 24, space: 12, marginSize: 10 }),
            viceFont: sealFont({ text: '123456789012345', family: '宋体', size: 13, space: 12, marginSize: 5 }),
            centerFont: sealFont({ text: '正版认证', family: '宋体', size: 22 }),
            borderInnerCircle: border({ enabled: false, lineSize: 1, width: 135, height: 95 }),
            innerCircle: border({ enabled: false, lineSize: 2, width: 85, height: 45 }),
          });
        },
      },
    ],
    'person': [
      { name: { zh: '二字名', en: 'Two characters' }, make: function () { return personState(); } },
      { name: { zh: '三字名 + 印', en: 'Three characters + 印' }, make: function () { return personState({ name: '王小明', add: '印' }); } },
      { name: { zh: '四字名', en: 'Four characters' }, make: function () { return personState({ name: '诸葛孔明', add: '' }); } },
    ],
  };

  var TYPES = [
    { id: 'seal-circle', kind: 'seal', labelKey: 'typeSealCircle' },
    { id: 'seal-oval', kind: 'seal', labelKey: 'typeSealOval' },
    { id: 'person', kind: 'person', labelKey: 'typePerson' },
  ];

  function L(zh, en) { return { zh: zh, en: en }; }

  var SEAL_SCHEMA = [
    {
      title: L('基本', 'Basic'), fields: [
        { key: 'color', label: L('印章颜色', 'Seal color'), type: 'color' },
        { key: 'imageSize', label: L('图片尺寸(px)', 'Image size (px)'), type: 'number' },
      ],
    },
    {
      title: L('主文字（上弧排列）', 'Main text (top arc)'), fields: [
        { key: 'mainFont.text', label: L('内容', 'Text'), type: 'text', span: 2 },
        { key: 'mainFont.family', label: L('字体', 'Font'), type: 'select', options: FONT_FAMILIES },
        { key: 'mainFont.size', label: L('字号', 'Font size'), type: 'number' },
        { key: 'mainFont.space', label: L('字距（空=自动）', 'Spacing (empty = auto)'), type: 'number', optional: true },
        { key: 'mainFont.marginSize', label: L('离边线距离', 'Margin to border'), type: 'number', optional: true },
      ],
    },
    {
      title: L('副文字（下弧排列）', 'Vice text (bottom arc)'), fields: [
        { key: 'viceFont.text', label: L('内容', 'Text'), type: 'text', span: 2 },
        { key: 'viceFont.family', label: L('字体', 'Font'), type: 'select', options: FONT_FAMILIES },
        { key: 'viceFont.size', label: L('字号', 'Font size'), type: 'number' },
        { key: 'viceFont.space', label: L('字距（空=自动）', 'Spacing (empty = auto)'), type: 'number', optional: true },
        { key: 'viceFont.marginSize', label: L('离边线距离', 'Margin to border'), type: 'number', optional: true },
      ],
    },
    {
      title: L('中心文字（支持换行）', 'Center text (multi-line)'), fields: [
        { key: 'centerFont.text', label: L('内容', 'Text'), type: 'textarea', span: 2 },
        { key: 'centerFont.family', label: L('字体', 'Font'), type: 'select', options: FONT_FAMILIES },
        { key: 'centerFont.size', label: L('字号', 'Font size'), type: 'number' },
      ],
    },
    {
      title: L('抬头文字', 'Title text'), check: 'titleFont.enabled', fields: [
        { key: 'titleFont.text', label: L('内容', 'Text'), type: 'text', span: 2 },
        { key: 'titleFont.family', label: L('字体', 'Font'), type: 'select', options: FONT_FAMILIES },
        { key: 'titleFont.size', label: L('字号', 'Font size'), type: 'number' },
        { key: 'titleFont.marginSize', label: L('向下偏移', 'Offset down'), type: 'number', optional: true },
      ],
    },
    {
      title: L('外圈边线（半径X = 半径Y 时为正圆）', 'Outer border (round when X = Y)'), fields: [
        { key: 'borderCircle.lineSize', label: L('线粗', 'Line width'), type: 'number' },
        { key: 'borderCircle.width', label: L('半径X', 'Radius X'), type: 'number' },
        { key: 'borderCircle.height', label: L('半径Y', 'Radius Y'), type: 'number' },
      ],
    },
    {
      title: L('内边线圈', 'Inner border ring'), check: 'borderInnerCircle.enabled', fields: [
        { key: 'borderInnerCircle.lineSize', label: L('线粗', 'Line width'), type: 'number' },
        { key: 'borderInnerCircle.width', label: L('半径X', 'Radius X'), type: 'number' },
        { key: 'borderInnerCircle.height', label: L('半径Y', 'Radius Y'), type: 'number' },
      ],
    },
    {
      title: L('内环线', 'Inner ring'), check: 'innerCircle.enabled', fields: [
        { key: 'innerCircle.lineSize', label: L('线粗', 'Line width'), type: 'number' },
        { key: 'innerCircle.width', label: L('半径X', 'Radius X'), type: 'number' },
        { key: 'innerCircle.height', label: L('半径Y', 'Radius Y'), type: 'number' },
      ],
    },
  ];

  var PERSON_SCHEMA = [
    {
      title: L('基本', 'Basic'), fields: [
        { key: 'color', label: L('印章颜色', 'Seal color'), type: 'color' },
        { key: 'imageSize', label: L('图片尺寸(px)', 'Image size (px)'), type: 'number' },
      ],
    },
    {
      title: L('姓名与边框', 'Name & border'), fields: [
        { key: 'name', label: L('姓名（2-4 字）', 'Name (2-4 characters)'), type: 'text', span: 2, ph: { zh: '例如：张三', en: 'e.g. Alex Chen' } },
        { key: 'add', label: L('附加字（可选，如：印）', 'Extra character (optional, e.g. 印)'), type: 'text', span: 2 },
        { key: 'family', label: L('字体', 'Font'), type: 'select', options: FONT_FAMILIES },
        { key: 'size', label: L('字号', 'Font size'), type: 'number' },
        { key: 'lineSize', label: L('边框线粗', 'Border width'), type: 'number' },
      ],
    },
  ];

  var SCHEMA_BY_KIND = { seal: SEAL_SCHEMA, person: PERSON_SCHEMA };

  /* ---------- 工具 ---------- */

  function getPath(obj, path) {
    return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, obj);
  }
  function setPath(obj, path, val) {
    var keys = path.split('.');
    var last = keys.pop();
    var o = obj;
    keys.forEach(function (k) { o = o[k]; });
    o[last] = val;
  }
  function pick(bi) { return lang === 'en' ? bi.en : bi.zh; }

  var toastTimer = null;
  function toast(msg) {
    var el = document.querySelector('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 1800);
  }

  /* ---------- 表单渲染 ---------- */

  var currentType = 'seal-circle';
  var typeStates = {}; // type -> state

  function buildForm() {
    var state = typeStates[currentType];
    var kind = TYPES.filter(function (x) { return x.id === currentType; })[0].kind;
    var schema = SCHEMA_BY_KIND[kind];
    ctrlForm.innerHTML = '';

    schema.forEach(function (section) {
      var details = document.createElement('details');
      details.className = 'group';
      details.open = section.check && !getPath(state, section.check) ? false : true;

      var summary = document.createElement('summary');
      var titleSpan = document.createElement('span');
      titleSpan.textContent = pick(section.title);
      summary.appendChild(titleSpan);
      if (section.check) {
        var cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = !!getPath(state, section.check);
        cb.addEventListener('click', function (e) { e.stopPropagation(); });
        cb.addEventListener('change', function () {
          setPath(state, section.check, cb.checked);
          details.classList.toggle('disabled', !cb.checked);
          draw();
        });
        summary.insertBefore(cb, titleSpan);
        details.classList.add('check-group');
        if (!cb.checked) details.classList.add('disabled');
      }
      details.appendChild(summary);

      var fields = document.createElement('div');
      fields.className = 'fields';
      section.fields.forEach(function (f) { fields.appendChild(createField(f, state)); });
      details.appendChild(fields);
      ctrlForm.appendChild(details);
    });
  }

  function createField(f, state) {
    var wrap = document.createElement('div');
    wrap.className = 'field' + (f.span ? ' span2' : '');
    var label = document.createElement('label');
    label.textContent = pick(f.label);
    wrap.appendChild(label);

    var input;
    if (f.type === 'select') {
      input = document.createElement('select');
      f.options.forEach(function (op) {
        var o = document.createElement('option');
        o.value = op;
        o.textContent = op;
        input.appendChild(o);
      });
      input.value = getPath(state, f.key) || f.options[0];
      input.addEventListener('change', function () { setPath(state, f.key, input.value); draw(); });
    } else if (f.type === 'textarea') {
      input = document.createElement('textarea');
      input.value = getPath(state, f.key) || '';
      input.addEventListener('input', function () { setPath(state, f.key, input.value); draw(); });
    } else if (f.type === 'color') {
      input = document.createElement('input');
      input.type = 'color';
      input.value = getPath(state, f.key) || '#ff0000';
      input.addEventListener('input', function () { setPath(state, f.key, input.value); draw(); });
    } else {
      input = document.createElement('input');
      input.type = 'text'; // text 便于留空表示“自动”
      input.inputMode = 'decimal';
      input.value = getPath(state, f.key) == null ? '' : getPath(state, f.key);
      if (f.optional) input.placeholder = t('auto');
      if (f.ph) input.placeholder = pick(f.ph);
      input.addEventListener('input', function () {
        var v = input.value.trim();
        var val;
        if (v === '') val = f.optional ? null : 0;
        else val = Number(v);
        if (val != null && Number.isNaN(val)) return;
        setPath(state, f.key, val);
        draw();
      });
    }
    wrap.appendChild(input);
    return wrap;
  }

  /* ---------- 绘制 ---------- */

  function draw() {
    var state = typeStates[currentType];
    errEl.textContent = '';
    try {
      if (state.kind === 'person') {
        if (!state.name.trim()) throw new Error(t('errName'));
        if (state.name.trim().length < 2 || state.name.trim().length > 4) throw new Error(t('errNameLen'));
        window.SealLib.buildPersonSeal(canvas, {
          imageSize: state.imageSize || 300,
          lineSize: state.lineSize || 16,
          font: { text: state.name, family: state.family, size: state.size || 120, bold: true },
          addString: state.add,
          color: state.color,
        });
      } else {
        window.SealLib.buildSeal(canvas, {
          imageSize: state.imageSize || 300,
          color: state.color,
          borderCircle: state.borderCircle,
          borderInnerCircle: state.borderInnerCircle.enabled ? state.borderInnerCircle : null,
          innerCircle: state.innerCircle.enabled ? state.innerCircle : null,
          mainFont: state.mainFont.text ? state.mainFont : null,
          viceFont: state.viceFont.text ? state.viceFont : null,
          centerFont: state.centerFont.text ? state.centerFont : null,
          titleFont: state.titleFont.enabled && state.titleFont.text ? state.titleFont : null,
        });
      }
      canvas.style.width = Math.min(state.imageSize || 300, 420) + 'px';
    } catch (e) {
      errEl.textContent = e.message || String(e);
    }
  }

  /* ---------- 类型切换 / 预设 ---------- */

  function renderTypeSeg() {
    typeSeg.innerHTML = '';
    TYPES.forEach(function (ty) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mini-btn' + (ty.id === currentType ? ' is-active' : '');
      b.textContent = t(ty.labelKey);
      b.dataset.type = ty.id;
      b.addEventListener('click', function () { switchType(ty.id); });
      typeSeg.appendChild(b);
    });
  }

  function switchType(id) {
    currentType = id;
    renderTypeSeg();
    if (!typeStates[id]) typeStates[id] = PRESETS[id][0].make();
    rebuildPresetSel();
    buildForm();
    draw();
  }

  function rebuildPresetSel() {
    presetSel.innerHTML = '';
    PRESETS[currentType].forEach(function (p, i) {
      var o = document.createElement('option');
      o.value = i;
      o.textContent = pick(p.name);
      presetSel.appendChild(o);
    });
    var cur = typeStates[currentType];
    var idx = -1;
    PRESETS[currentType].forEach(function (p, i) {
      if (JSON.stringify(p.make()) === JSON.stringify(cur)) idx = i;
    });
    presetSel.value = idx >= 0 ? idx : 0;
  }

  presetSel.addEventListener('change', function () {
    typeStates[currentType] = PRESETS[currentType][Number(presetSel.value)].make();
    buildForm();
    draw();
  });

  /* ---------- 预览背景 ---------- */

  document.getElementById('bgSeg').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    document.querySelectorAll('#bgSeg button').forEach(function (x) { x.classList.toggle('is-active', x === b); });
    canvasCard.className = 'canvas-card ' + b.dataset.bg;
  });

  /* ---------- 导出 ---------- */

  document.getElementById('downloadBtn').addEventListener('click', function () {
    canvas.toBlob(function (blob) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'seal-' + Date.now() + '.png';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    }, 'image/png');
  });

  document.getElementById('copyBtn').addEventListener('click', function () {
    var done = function () { toast(t('copied')); };
    var fail = function (e) { toast(t('copyFail', { msg: e && e.message || e })); };
    if (navigator.clipboard && window.ClipboardItem) {
      canvas.toBlob(function (blob) {
        navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]).then(done, fail);
      }, 'image/png');
    } else {
      fail(new Error('ClipboardItem unavailable'));
    }
  });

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
    renderTypeSeg();
    if (typeStates[currentType]) { rebuildPresetSel(); buildForm(); draw(); }
  }
  document.getElementById('lang-toggle').addEventListener('click', function () {
    lang = C.saveLang(lang === 'en' ? 'zh' : 'en');
    applyLang();
  });
  document.getElementById('theme-toggle').addEventListener('click', function () {
    theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme();
  });

  /* ---------- 启动（支持 ?type=&preset= 定位预设） ---------- */

  applyTheme();
  var tParam = qs.get('type');
  var pParam = Number(qs.get('preset') || 0);
  if (tParam && PRESETS[tParam]) {
    typeStates[tParam] = PRESETS[tParam][pParam] ? PRESETS[tParam][pParam].make() : PRESETS[tParam][0].make();
    currentType = tParam;
  } else {
    typeStates['seal-circle'] = PRESETS['seal-circle'][0].make();
  }
  applyLang();
  draw();
})();
