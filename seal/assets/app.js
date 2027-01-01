/* UI 层：状态、表单、预览、示例画廊、导出；语言/主题接入 common.js 接力 */
(function () {
  'use strict';

  var canvas = document.getElementById('sealCanvas');
  var canvasCard = document.getElementById('canvasCard');
  var errEl = document.getElementById('err');
  var typeSel = document.getElementById('typeSel');
  var presetSel = document.getElementById('presetSel');
  var ctrlForm = document.getElementById('ctrlForm');
  var galleryGrid = document.getElementById('galleryGrid');

  var C = window.YufengCommon;
  var qs = new URLSearchParams(location.search);
  var lang = C.resolveLang();
  var theme = C.resolveThemeMode(qs.get('theme'), 'light');

  var I18N = {
    zh: {
      title: '印章生成器', subtitle: '选类型 → 改文字即实时预览；主文字沿上弧排列，副文字沿下弧排列，导出透明 PNG',
      presetLabel: '示例预设', preview: '实时预览',
      bgChecker: '透明', bgWhite: '白色', bgDark: '深色',
      png: '下载 PNG', copy: '复制图片', copied: '已复制到剪贴板', copyFail: '复制失败：{msg}',
      legal: 'PNG 为透明背景，可直接叠加到文档或图片上。仅供学习与平面设计用途，请勿用于伪造印章等违法行为。',
      errName: '请输入姓名', errNameLen: '姓名需为 2-4 个字',
      auto: '自动',
      typeSealCircle: '圆形公章', typeSealOval: '椭圆公章', typeRect: '长方形章',
      typeTriangle: '三角章', typeDiamond: '菱形章', typePerson: '私章', typeTable: '表格章（竣工图）',
      typeSignature: '授权签字章', typeRing: '环形文字章',
      typeLabel: '章类型',
      galleryTitle: '全部样式示例', gallerySub: '以下为支持的印章样式一览（御风系列示例），点击任意示例可载入上方编辑器继续修改',
    },
    en: {
      title: 'Seal Maker', subtitle: 'Pick a type, edit the text — preview updates live. Main text follows the top arc, vice text the bottom arc. Transparent PNG export',
      presetLabel: 'Preset', preview: 'Live preview',
      bgChecker: 'Checker', bgWhite: 'White', bgDark: 'Dark',
      png: 'Download PNG', copy: 'Copy image', copied: 'Copied to clipboard', copyFail: 'Copy failed: {msg}',
      legal: 'The PNG has a transparent background and can be layered onto documents or images. For learning and graphic design only — do not use to counterfeit official seals.',
      errName: 'Please enter a name', errNameLen: 'Name must be 2-4 characters',
      auto: 'auto',
      typeSealCircle: 'Round Seal', typeSealOval: 'Oval Seal', typeRect: 'Rect Seal',
      typeTriangle: 'Triangle Seal', typeDiamond: 'Diamond Seal', typePerson: 'Name Seal', typeTable: 'Table Seal',
      typeSignature: 'Signature Strip', typeRing: 'Ring Text Seal',
      typeLabel: 'Seal type',
      galleryTitle: 'Style Gallery', gallerySub: 'All supported seal styles (Yufeng brand examples) — click any example to load it into the editor',
    }
  };
  function t(k, vars) { return C.t(I18N, lang, k, vars); }

  var FONT_FAMILIES = ['宋体', '楷体', '黑体', '仿宋'];

  function sealFont(o) {
    return Object.assign({ text: '', family: '宋体', size: null, bold: true, space: null, marginSize: null }, o);
  }
  function border(o) {
    return Object.assign({ enabled: false, lineSize: 3, width: 140, height: 140, style: 'solid' }, o);
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function circleState(p) {
    return Object.assign(clone({
      kind: 'seal',
      color: '#ff0000', distress: 0,
      imageSize: 300,
      mainFont: sealFont({ text: '御风网络科技有限公司', family: '宋体', size: 26, space: 36, marginSize: 10 }),
      mainFont2: sealFont({ text: '', family: '宋体', size: 14, space: null, marginSize: null }),
      viceFont: sealFont({ text: '', family: '宋体', size: 16, space: 22, marginSize: 6 }),
      viceFont2: sealFont({ text: '', family: '宋体', size: 12, space: null, marginSize: null, inset: null }),
      centerFont: sealFont({ text: '★', family: '宋体', size: 100 }),
      titleFont: Object.assign(sealFont({ text: '', family: '宋体', size: 22, marginSize: 27 }), { enabled: false }),
      borderCircle: { lineSize: 3, width: 140, height: 140, style: 'solid' },
      borderInnerCircle: border({ lineSize: 1, width: 135, height: 135 }),
      innerCircle: border({ enabled: true, lineSize: 2, width: 105, height: 105 }),
    }), p);
  }

  function ovalState(p) {
    return Object.assign(clone({
      kind: 'seal',
      color: '#ff0000', distress: 0,
      imageSize: 300,
      mainFont: sealFont({ text: '御风电子商务有限公司', family: '楷体', size: 25, space: 12, marginSize: 10 }),
      mainFont2: sealFont({ text: '', family: '宋体', size: 14, space: null, marginSize: null }),
      viceFont: sealFont({ text: '正版认证', family: '宋体', size: 22, space: 12, marginSize: 5 }),
      viceFont2: sealFont({ text: '', family: '宋体', size: 12, space: null, marginSize: null, inset: null }),
      centerFont: sealFont({ text: '发货专用', family: '宋体', size: 25 }),
      titleFont: Object.assign(sealFont({ text: '', family: '宋体', size: 22, marginSize: 27 }), { enabled: false }),
      borderCircle: { lineSize: 3, width: 140, height: 100, style: 'solid' },
      borderInnerCircle: border({ enabled: true, lineSize: 1, width: 135, height: 95 }),
      innerCircle: border({ enabled: true, lineSize: 2, width: 85, height: 45 }),
    }), p);
  }

  function rectState(p) {
    return Object.assign(clone({
      kind: 'rect',
      color: '#ff0000', distress: 0,
      width: 430, height: 240, lineSize: 4, gap: null,
      lines: [
        { text: '御风建设工程勘察设计出图御风', size: 26 },
        { text: '单位名称：御风建筑设计有限公司', size: 18 },
        { text: '业务范围：建筑装饰工程设计专项甲级', size: 18 },
        { text: '资质证书编号：A144007233-6/1', size: 18 },
        { text: '有效期至：2027年07月03日', size: 18 },
      ],
    }), p);
  }

  function triangleState(p) {
    return Object.assign(clone({
      kind: 'triangle',
      color: '#ff0000', distress: 0,
      width: 320, height: 280, lineSize: 6,
      lines: [
        { text: '检验', size: 42 },
        { text: '合格', size: 38 },
      ],
    }), p);
  }

  function diamondState(p) {
    return Object.assign(clone({
      kind: 'diamond',
      color: '#ff0000', distress: 0,
      width: 300, height: 300, lineSize: 6,
      lines: [
        { text: '合格', size: 64 },
        { text: '', size: 44 },
      ],
    }), p);
  }

  function tableState(p) {
    return Object.assign(clone({
      kind: 'table',
      color: '#ff0000', distress: 0,
      width: 440, height: 300, lineSize: 4, innerLineSize: null,
      rows: [
        { cells: [{ text: '御风建设工程有限公司', size: 22, span: 2 }] },
        { cells: [{ text: '编 制 人', size: 18 }, { text: '', size: 18 }] },
        { cells: [{ text: '技术负责人', size: 18 }, { text: '张御风', size: 18 }] },
        { cells: [{ text: '御风工程监理咨询有限公司', size: 20, span: 2 }] },
        { cells: [{ text: '总监理工程师', size: 18 }, { text: '', size: 18 }] },
      ],
    }), p);
  }

  function personState(p) {
    return Object.assign(clone({
      kind: 'person',
      color: '#ff0000', distress: 0,
      imageSize: 300,
      lineSize: 16,
      name: '林御风',
      add: '',
      layout: 'columns',
      family: '宋体',
      size: 120,
    }), p);
  }

  function signatureState(p) {
    return Object.assign(clone({
      kind: 'signature',
      color: '#1e56b0', distress: 0,
      width: 480, height: 280, lineSize: 3,
      dotted: true, signLine: true, signText: 'Authorized Signature(s)', signSize: 16,
      headLines: [
        { text: 'FOR AND ON BEHALF OF', size: 12 },
        { text: 'YUFENG TECHNOLOGY (K.K) LIMITED', size: 20 },
        { text: '御风科技有限公司', size: 22 },
      ],
      footLines: [
        { text: '御风软件设计工作室', size: 14 },
        { text: 'YUFENG SOFTWARE DESIGN STUDIO', size: 11 },
      ],
    }), p);
  }

  function ringState(p) {
    return Object.assign(clone({
      kind: 'ring',
      color: '#ff0000', distress: 0,
      imageSize: 300, radius: 137, lineSize: 4, borderStyle: 'solid',
      size: 26, family: '宋体', inset: null, gapDeg: 4, startAngle: -90,
      innerCircle: { enabled: false, gap: 12, lineSize: 2 },
      centerText: '★', centerSize: 90, centerFamily: '宋体',
      segments: [
        { text: '御风', size: 28 },
        { text: '软件设计工作室', size: 24 },
        { text: '通信', size: 28 },
        { text: '专用章', size: 24 },
      ],
    }), p);
  }

  var PRESETS = {
    'seal-circle': [
      { name: { zh: '经典 · 五角星', en: 'Classic · Star' }, make: function () { return circleState(); } },
      {
        name: { zh: '双行弧名 · 编号', en: 'Two-line arc · Serial' },
        make: function () {
          return circleState({
            mainFont: sealFont({ text: '御风网络科技有限公司', family: '宋体', size: 24, space: 36, marginSize: 10 }),
            mainFont2: sealFont({ text: 'YUFENG NETWORK TECHNOLOGY', family: '宋体', size: 13, space: null }),
            viceFont: sealFont({ text: '1234567890123', family: '宋体', size: 12, space: 14, marginSize: 6 }),
            centerFont: sealFont({ text: '★', family: '宋体', size: 78 }),
            borderInnerCircle: border({ enabled: false, lineSize: 1, width: 135, height: 135 }),
            innerCircle: border({ enabled: false, lineSize: 2, width: 105, height: 105 }),
          });
        },
      },
      {
        name: { zh: '分公司章 · 中央多行', en: 'Branch · Multi-line center' },
        make: function () {
          return circleState({
            mainFont: sealFont({ text: '御风软件设计工作室', family: '宋体', size: 26, space: 26, marginSize: 10 }),
            mainFont2: sealFont({ text: '广东省御风产业服务有限公司', family: '宋体', size: 14, space: null }),
            viceFont: sealFont({ text: '', family: '宋体', size: 14 }),
            centerFont: sealFont({ text: '北方分公司\n样品专用章', family: '宋体', size: 26 }),
            innerCircle: border({ enabled: false, lineSize: 2, width: 105, height: 105 }),
          });
        },
      },
      {
        name: { zh: '印泥做旧 · 斑驳', en: 'Distressed ink' },
        make: function () {
          return circleState({
            distress: 45,
            mainFont: sealFont({ text: '御风电子商务有限公司', family: '宋体', size: 25, space: 34, marginSize: 10 }),
            viceFont: sealFont({ text: '1234567890', family: '宋体', size: 13, space: 16, marginSize: 6 }),
            centerFont: sealFont({ text: '★', family: '宋体', size: 84 }),
            borderInnerCircle: border({ enabled: false, lineSize: 1, width: 135, height: 135 }),
            innerCircle: border({ enabled: false, lineSize: 2, width: 105, height: 105 }),
          });
        },
      },
      {
        name: { zh: '防伪波纹边线', en: 'Anti-counterfeit wave' },
        make: function () {
          return circleState({
            mainFont: sealFont({ text: '御风软件设计工作室', family: '宋体', size: 24, space: 30, marginSize: 10 }),
            viceFont: sealFont({ text: '1234567890', family: '宋体', size: 13, space: 16, marginSize: 6 }),
            centerFont: sealFont({ text: '检验', family: '宋体', size: 62 }),
            borderCircle: { lineSize: 4, width: 140, height: 140, style: 'wave' },
            borderInnerCircle: border({ enabled: true, lineSize: 1, width: 130, height: 130, style: 'dashed' }),
            innerCircle: border({ enabled: false, lineSize: 2, width: 105, height: 105 }),
          });
        },
      },
      {
        name: { zh: '双行下弧 · 中英对照', en: 'Two bottom arcs' },
        make: function () {
          return circleState({
            mainFont: sealFont({ text: '御风翻译服务有限公司', family: '宋体', size: 24, space: 32, marginSize: 10 }),
            viceFont: sealFont({ text: 'YUFENG TRANSLATION SERVICE', family: '宋体', size: 12, space: null, marginSize: 6 }),
            viceFont2: sealFont({ text: '翻译业务专用章 3711234567890', family: '宋体', size: 12, space: null }),
            centerFont: sealFont({ text: '★', family: '宋体', size: 76 }),
            borderInnerCircle: border({ enabled: true, lineSize: 1, width: 135, height: 135 }),
            innerCircle: border({ enabled: false, lineSize: 2, width: 105, height: 105 }),
          });
        },
      },
    ],
    'seal-oval': [
      { name: { zh: '业务专用 · 三环椭圆', en: 'Business · Triple ring' }, make: function () { return ovalState(); } },
      {
        name: { zh: '编号椭圆 · 双环', en: 'Serial oval · Double ring' },
        make: function () {
          return ovalState({
            color: '#1e56b0',
            mainFont: sealFont({ text: '御风数据服务有限公司', family: '宋体', size: 24, space: 12, marginSize: 10 }),
            viceFont: sealFont({ text: '123456789012345', family: '宋体', size: 13, space: 12, marginSize: 5 }),
            centerFont: sealFont({ text: '御风专用', family: '宋体', size: 24 }),
            innerCircle: border({ enabled: false, lineSize: 2, width: 85, height: 45 }),
          });
        },
      },
      {
        name: { zh: '蓝色双环 · 双下弧', en: 'Blue double ring · 2 bottom arcs' },
        make: function () {
          return ovalState({
            color: '#1e56b0',
            mainFont: sealFont({ text: 'YUFENG NETWORK (USSON)', family: '宋体', size: 18, space: 9, marginSize: 10 }),
            viceFont: sealFont({ text: '御风网络科技有限公司', family: '宋体', size: 15, space: 9, marginSize: 5 }),
            viceFont2: sealFont({ text: '123456*789012 123456789012', family: '宋体', size: 12, space: null }),
            centerFont: sealFont({ text: '某某有限公司', family: '宋体', size: 22 }),
            innerCircle: border({ enabled: false, lineSize: 2, width: 85, height: 45 }),
          });
        },
      },
      {
        name: { zh: '印泥做旧 · 椭圆', en: 'Distressed oval' },
        make: function () {
          return ovalState({ distress: 38, viceFont: sealFont({ text: '1234567890', family: '宋体', size: 13, space: 12, marginSize: 5 }), centerFont: sealFont({ text: '质量检验', family: '宋体', size: 24 }) });
        },
      },
    ],
    'seal-rect': [
      { name: { zh: '资质出图章 · 红', en: 'Qualification · Red' }, make: function () { return rectState(); } },
      {
        name: { zh: '咨询备案章 · 蓝', en: 'Filing · Blue' },
        make: function () {
          return rectState({
            color: '#1e56b0', width: 430, height: 210,
            lines: [
              { text: '御风佳工程造价咨询有限公司', size: 24 },
              { text: '工程造价咨询企业专用章某', size: 20 },
              { text: '编号：甲002141005555', size: 20 },
              { text: '有效期至：2027年01月12日', size: 20 },
            ],
          });
        },
      },
    ],
    'seal-triangle': [
      { name: { zh: '检验合格', en: 'Inspected & Passed' }, make: function () { return triangleState(); } },
    ],
    'seal-diamond': [
      { name: { zh: '合格 · 单行', en: 'Passed · Single' }, make: function () { return diamondState(); } },
      { name: { zh: '检验合格 · 双行', en: 'Two lines' }, make: function () { return diamondState({ lines: [{ text: '检验', size: 44 }, { text: '合格', size: 44 }] }); } },
    ],
    'seal-table': [
      { name: { zh: '竣工图审核章', en: 'As-built review' }, make: function () { return tableState(); } },
      {
        name: { zh: '变更洽商记录章', en: 'Change record' },
        make: function () {
          return tableState({
            color: '#c2483c', height: 240,
            rows: [
              { cells: [{ text: '御风装饰工程有限公司', size: 20, span: 2 }] },
              { cells: [{ text: '工程名称', size: 16 }, { text: '御风大厦三层办公室装修', size: 16 }] },
              { cells: [{ text: '变更内容', size: 16 }, { text: '隔墙位置按现场调整', size: 16 }] },
              { cells: [{ text: '经 办 人', size: 16 }, { text: '李御风', size: 16 }] },
            ],
          });
        },
      },
    ],
    'person': [
      { name: { zh: '竖排 · 二字名', en: 'Columns · 2 chars' }, make: function () { return personState(); } },
      { name: { zh: '竖排 · 三字名 + 印', en: 'Columns · 3 chars + 印' }, make: function () { return personState({ name: '王小明', add: '印' }); } },
      { name: { zh: '田字格 · 四字', en: 'Grid · 4 chars' }, make: function () { return personState({ name: '御风', add: '之印', layout: 'grid', size: 100 }); } },
      { name: { zh: '横排 · 四字', en: 'Row · 4 chars' }, make: function () { return personState({ name: '御风之印', layout: 'row', size: 90 }); } },
    ],
    'seal-signature': [
      { name: { zh: '授权签字条 · 蓝', en: 'Signature strip · Blue' }, make: function () { return signatureState(); } },
      {
        name: { zh: '授权签字条 · 红', en: 'Signature strip · Red' },
        make: function () {
          return signatureState({
            color: '#c2483c',
            signText: '授权签字 / Authorized Signature',
            headLines: [
              { text: '御风网络科技有限公司', size: 22 },
              { text: 'YUFENG NETWORK TECHNOLOGY CO., LTD.', size: 15 },
            ],
            footLines: [{ text: '御风软件设计工作室 · 版权所有', size: 13 }],
          });
        },
      },
    ],
    'seal-ring': [
      { name: { zh: '四象限环形 · 五角星', en: 'Quadrant ring · Star' }, make: function () { return ringState(); } },
      {
        name: { zh: '环形文字 · 双环', en: 'Ring text · Double ring' },
        make: function () {
          return ringState({
            innerCircle: { enabled: true, gap: 14, lineSize: 2 },
            centerText: '御风\n专用', centerSize: 42,
            segments: [
              { text: '御风网络科技有限公司', size: 22 },
              { text: '1234567890', size: 20 },
            ],
          });
        },
      },
    ],
  };

  var TYPES = [
    { id: 'seal-circle', kind: 'seal', labelKey: 'typeSealCircle' },
    { id: 'seal-oval', kind: 'seal', labelKey: 'typeSealOval' },
    { id: 'seal-rect', kind: 'rect', labelKey: 'typeRect' },
    { id: 'seal-triangle', kind: 'triangle', labelKey: 'typeTriangle' },
    { id: 'seal-diamond', kind: 'diamond', labelKey: 'typeDiamond' },
    { id: 'seal-table', kind: 'table', labelKey: 'typeTable' },
    { id: 'seal-ring', kind: 'ring', labelKey: 'typeRing' },
    { id: 'seal-signature', kind: 'signature', labelKey: 'typeSignature' },
    { id: 'person', kind: 'person', labelKey: 'typePerson' },
  ];

  function L(zh, en) { return { zh: zh, en: en }; }

  var BORDER_STYLES = [
    { v: 'solid', label: L('实线', 'Solid') },
    { v: 'dashed', label: L('虚线', 'Dashed') },
    { v: 'wave', label: L('波纹防伪', 'Wave') },
    { v: 'serrated', label: L('齿纹防伪', 'Serrated') },
  ];
  var DISTRESS_FIELD = { key: 'distress', label: L('印泥做旧(0-100)', 'Ink distress (0-100)'), type: 'number', optional: true };

  var SEAL_SCHEMA = [
    {
      title: L('基本', 'Basic'), fields: [
        { key: 'color', label: L('印章颜色', 'Seal color'), type: 'color' },
        { key: 'imageSize', label: L('图片尺寸(px)', 'Image size (px)'), type: 'number' },
        DISTRESS_FIELD,
      ],
    },
    {
      title: L('主文字（上弧）', 'Main text (top arc)'), fields: [
        { key: 'mainFont.text', label: L('内容', 'Text'), type: 'text', wide: true, ph: L('如：御风网络科技有限公司', 'e.g. Yufeng Network Tech Co., Ltd.') },
        { key: 'mainFont.family', label: L('字体', 'Font'), type: 'select', options: FONT_FAMILIES },
        { key: 'mainFont.size', label: L('字号', 'Font size'), type: 'number' },
        { key: 'mainFont.space', label: L('字距', 'Spacing'), type: 'number', optional: true },
        { key: 'mainFont.marginSize', label: L('离边距', 'Margin'), type: 'number', optional: true },
      ],
    },
    {
      title: L('主文字第二行（上弧内圈）', 'Main text line 2 (inner arc)'), fields: [
        { key: 'mainFont2.text', label: L('内容', 'Text'), type: 'text', wide: true, ph: L('可留空，如公司英文名', 'Optional, e.g. company name in English') },
        { key: 'mainFont2.size', label: L('字号', 'Font size'), type: 'number' },
        { key: 'mainFont2.space', label: L('字距', 'Spacing'), type: 'number', optional: true },
        { key: 'mainFont2.marginSize', label: L('内距', 'Inset'), type: 'number', optional: true },
      ],
    },
    {
      title: L('副文字（下弧）', 'Vice text (bottom arc)'), fields: [
        { key: 'viceFont.text', label: L('内容', 'Text'), type: 'text', wide: true, ph: L('可留空，如：专用章 / 编号', 'Optional, e.g. serial number') },
        { key: 'viceFont.family', label: L('字体', 'Font'), type: 'select', options: FONT_FAMILIES },
        { key: 'viceFont.size', label: L('字号', 'Font size'), type: 'number' },
        { key: 'viceFont.space', label: L('字距', 'Spacing'), type: 'number', optional: true },
        { key: 'viceFont.marginSize', label: L('离边距', 'Margin'), type: 'number', optional: true },
      ],
    },
    {
      title: L('副文字第二行（下弧内圈）', 'Vice text line 2 (inner bottom arc)'), fields: [
        { key: 'viceFont2.text', label: L('内容', 'Text'), type: 'text', wide: true, ph: L('可留空，如英文/编号', 'Optional, e.g. English or serial') },
        { key: 'viceFont2.size', label: L('字号', 'Font size'), type: 'number' },
        { key: 'viceFont2.space', label: L('字距', 'Spacing'), type: 'number', optional: true },
        { key: 'viceFont2.inset', label: L('内距', 'Inset'), type: 'number', optional: true },
      ],
    },
    {
      title: L('中心文字', 'Center text'), fields: [
        { key: 'centerFont.text', label: L('内容', 'Text'), type: 'textarea', wide: true, ph: L('印章中间的文字，可换行，如：★ 或 发货专用', 'Center of the seal, line breaks OK, e.g. ★') },
        { key: 'centerFont.family', label: L('字体', 'Font'), type: 'select', options: FONT_FAMILIES },
        { key: 'centerFont.size', label: L('字号', 'Font size'), type: 'number' },
      ],
    },
    {
      title: L('抬头文字', 'Title text'), check: 'titleFont.enabled', fields: [
        { key: 'titleFont.text', label: L('内容', 'Text'), type: 'text', wide: true, ph: L('中心上方的附加小字，可留空', 'Small text above center, optional') },
        { key: 'titleFont.family', label: L('字体', 'Font'), type: 'select', options: FONT_FAMILIES },
        { key: 'titleFont.size', label: L('字号', 'Font size'), type: 'number' },
        { key: 'titleFont.marginSize', label: L('向下偏移', 'Offset down'), type: 'number', optional: true },
      ],
    },
    {
      title: L('外圈边线', 'Outer border'), hint: L('半径X = 半径Y 时为正圆；可选防伪波纹/齿纹', 'Round when Radius X = Radius Y; wave/serrated for anti-counterfeit'), fields: [
        { key: 'borderCircle.style', label: L('线型', 'Style'), type: 'select', options: BORDER_STYLES },
        { key: 'borderCircle.lineSize', label: L('线粗', 'Line width'), type: 'number' },
        { key: 'borderCircle.width', label: L('半径X', 'Radius X'), type: 'number' },
        { key: 'borderCircle.height', label: L('半径Y', 'Radius Y'), type: 'number' },
      ],
    },
    {
      title: L('内边线圈', 'Inner border ring'), check: 'borderInnerCircle.enabled', fields: [
        { key: 'borderInnerCircle.style', label: L('线型', 'Style'), type: 'select', options: BORDER_STYLES },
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

  function rectLineRow(n, zh, en) {
    return {
      title: L(zh, en), fields: [
        { key: 'lines.' + n + '.text', label: L('内容', 'Text'), type: 'text', wide: true, ph: L('可留空', 'Optional') },
        { key: 'lines.' + n + '.size', label: L('字号', 'Font size'), type: 'number' },
      ],
    };
  }

  var RECT_SCHEMA = [
    {
      title: L('基本', 'Basic'), fields: [
        { key: 'color', label: L('印章颜色', 'Seal color'), type: 'color' },
        DISTRESS_FIELD,
      ],
    },
    {
      title: L('边框与行距', 'Border & spacing'), hint: L('每行文字左对齐，留空的行不绘制', 'Lines are left-aligned; empty lines are skipped'), fields: [
        { key: 'width', label: L('宽(px)', 'Width (px)'), type: 'number' },
        { key: 'height', label: L('高(px)', 'Height (px)'), type: 'number' },
        { key: 'lineSize', label: L('线粗', 'Line width'), type: 'number' },
        { key: 'gap', label: L('行距', 'Line gap'), type: 'number', optional: true },
      ],
    },
    rectLineRow(0, '行1（标题）', 'Line 1 (title)'),
    rectLineRow(1, '行2', 'Line 2'),
    rectLineRow(2, '行3', 'Line 3'),
    rectLineRow(3, '行4', 'Line 4'),
    rectLineRow(4, '行5', 'Line 5'),
  ];

  var TRIANGLE_SCHEMA = [
    {
      title: L('基本', 'Basic'), fields: [
        { key: 'color', label: L('印章颜色', 'Seal color'), type: 'color' },
        DISTRESS_FIELD,
      ],
    },
    {
      title: L('边框', 'Border'), fields: [
        { key: 'width', label: L('宽(px)', 'Width (px)'), type: 'number' },
        { key: 'height', label: L('高(px)', 'Height (px)'), type: 'number' },
        { key: 'lineSize', label: L('线粗', 'Line width'), type: 'number' },
      ],
    },
    {
      title: L('上格文字', 'Upper text'), fields: [
        { key: 'lines.0.text', label: L('内容', 'Text'), type: 'text', wide: true, ph: L('如：检验', 'e.g. Inspected') },
        { key: 'lines.0.size', label: L('字号', 'Font size'), type: 'number' },
      ],
    },
    {
      title: L('下格文字', 'Lower text'), fields: [
        { key: 'lines.1.text', label: L('内容', 'Text'), type: 'text', wide: true, ph: L('如：合格', 'e.g. Passed') },
        { key: 'lines.1.size', label: L('字号', 'Font size'), type: 'number' },
      ],
    },
  ];

  var DIAMOND_SCHEMA = [
    {
      title: L('基本', 'Basic'), fields: [
        { key: 'color', label: L('印章颜色', 'Seal color'), type: 'color' },
        DISTRESS_FIELD,
      ],
    },
    {
      title: L('边框', 'Border'), fields: [
        { key: 'width', label: L('宽(px)', 'Width (px)'), type: 'number' },
        { key: 'height', label: L('高(px)', 'Height (px)'), type: 'number' },
        { key: 'lineSize', label: L('线粗', 'Line width'), type: 'number' },
      ],
    },
    {
      title: L('文字行1', 'Text line 1'), fields: [
        { key: 'lines.0.text', label: L('内容', 'Text'), type: 'text', wide: true, ph: L('如：合格', 'e.g. Passed') },
        { key: 'lines.0.size', label: L('字号', 'Font size'), type: 'number' },
      ],
    },
    {
      title: L('文字行2', 'Text line 2'), fields: [
        { key: 'lines.1.text', label: L('内容', 'Text'), type: 'text', wide: true, ph: L('可留空', 'Optional') },
        { key: 'lines.1.size', label: L('字号', 'Font size'), type: 'number' },
      ],
    },
  ];

  var PERSON_SCHEMA = [
    {
      title: L('基本', 'Basic'), fields: [
        { key: 'color', label: L('印章颜色', 'Seal color'), type: 'color' },
        { key: 'imageSize', label: L('图片尺寸(px)', 'Image size (px)'), type: 'number' },
        DISTRESS_FIELD,
      ],
    },
    {
      title: L('姓名与边框', 'Name & border'), fields: [
        { key: 'name', label: L('姓名（2-4 字）', 'Name (2-4 chars)'), type: 'text', wide: true, ph: { zh: '例如：张三', en: 'e.g. 陈小明 (2-4 chars)' } },
        { key: 'add', label: L('附加字', 'Extra char'), type: 'text', wide: true, ph: L('可留空，如：印', 'Optional, e.g. 印') },
        { key: 'layout', label: L('版式', 'Layout'), type: 'select', options: [
          { v: 'columns', label: L('竖排（右起）', 'Columns (RTL)') },
          { v: 'grid', label: L('田字格', 'Grid 2×2') },
          { v: 'row', label: L('横排', 'Horizontal') },
        ] },
        { key: 'family', label: L('字体', 'Font'), type: 'select', options: FONT_FAMILIES },
        { key: 'size', label: L('字号', 'Font size'), type: 'number' },
        { key: 'lineSize', label: L('边框线粗', 'Border width'), type: 'number' },
      ],
    },
  ];

  /* 表格章：按当前行数/格数动态生成表单 */
  function tableSchema(state) {
    var sections = [
      {
        title: L('基本', 'Basic'), hint: L('每格文字格内居中，留空的格不填字（打印后可手写）', 'Cell text is centered; empty cells stay blank for handwriting'), fields: [
          { key: 'color', label: L('印章颜色', 'Seal color'), type: 'color' },
          DISTRESS_FIELD,
          { key: 'width', label: L('宽(px)', 'Width (px)'), type: 'number' },
          { key: 'height', label: L('高(px)', 'Height (px)'), type: 'number' },
          { key: 'lineSize', label: L('外框线粗', 'Border width'), type: 'number' },
          { key: 'innerLineSize', label: L('内格线粗', 'Inner line'), type: 'number', optional: true },
        ],
      },
    ];
    (state.rows || []).forEach(function (row, r) {
      var fields = [];
      (row.cells || []).forEach(function (c, ci) {
        var tag = L('格' + (ci + 1), 'Cell ' + (ci + 1));
        fields.push({ key: 'rows.' + r + '.cells.' + ci + '.text', label: tag, type: 'text', wide: true, ph: L('可留空', 'Optional') });
        fields.push({ key: 'rows.' + r + '.cells.' + ci + '.size', label: L('格' + (ci + 1) + '字号', 'Cell ' + (ci + 1) + ' size'), type: 'number' });
      });
      sections.push({ title: L('行' + (r + 1), 'Row ' + (r + 1)), fields: fields });
    });
    return sections;
  }

  var SIGNATURE_SCHEMA = [
    {
      title: L('基本', 'Basic'), fields: [
        { key: 'color', label: L('印章颜色', 'Seal color'), type: 'color' },
        DISTRESS_FIELD,
        { key: 'width', label: L('宽(px)', 'Width (px)'), type: 'number' },
        { key: 'height', label: L('高(px)', 'Height (px)'), type: 'number' },
        { key: 'lineSize', label: L('外框线粗', 'Border width'), type: 'number' },
      ],
    },
    {
      title: L('抬头文字（3 行）', 'Header lines (3)'), fields: [
        { key: 'headLines.0.text', label: L('抬头1', 'Header 1'), type: 'text', wide: true, ph: L('如：FOR AND ON BEHALF OF', 'e.g. FOR AND ON BEHALF OF') },
        { key: 'headLines.0.size', label: L('字号', 'Font size'), type: 'number' },
        { key: 'headLines.1.text', label: L('抬头2', 'Header 2'), type: 'text', wide: true, ph: L('公司英文名', 'Company name in English') },
        { key: 'headLines.1.size', label: L('字号', 'Font size'), type: 'number' },
        { key: 'headLines.2.text', label: L('抬头3', 'Header 3'), type: 'text', wide: true, ph: L('公司中文名', 'Company name in Chinese') },
        { key: 'headLines.2.size', label: L('字号', 'Font size'), type: 'number' },
      ],
    },
    {
      title: L('签字行与底注', 'Signature & footer'), fields: [
        { key: 'signText', label: L('签字提示', 'Signature label'), type: 'text', wide: true, ph: L('如：Authorized Signature(s)', 'e.g. Authorized Signature(s)') },
        { key: 'signSize', label: L('提示字号', 'Label size'), type: 'number' },
        { key: 'footLines.0.text', label: L('底注1', 'Footer 1'), type: 'text', wide: true, ph: L('可留空', 'Optional') },
        { key: 'footLines.0.size', label: L('字号', 'Font size'), type: 'number' },
        { key: 'footLines.1.text', label: L('底注2', 'Footer 2'), type: 'text', wide: true, ph: L('可留空', 'Optional') },
        { key: 'footLines.1.size', label: L('字号', 'Font size'), type: 'number' },
      ],
    },
  ];

  var RING_SCHEMA = [
    {
      title: L('基本', 'Basic'), fields: [
        { key: 'color', label: L('印章颜色', 'Seal color'), type: 'color' },
        DISTRESS_FIELD,
        { key: 'imageSize', label: L('图片尺寸(px)', 'Image size (px)'), type: 'number' },
        { key: 'radius', label: L('外圈半径', 'Outer radius'), type: 'number' },
        { key: 'lineSize', label: L('外圈线粗', 'Border width'), type: 'number' },
        { key: 'borderStyle', label: L('外圈线型', 'Border style'), type: 'select', options: BORDER_STYLES },
        { key: 'inset', label: L('文字内距', 'Text inset'), type: 'number', optional: true },
        { key: 'gapDeg', label: L('段间隔(°)', 'Gap between segments (°)'), type: 'number', optional: true },
        { key: 'startAngle', label: L('起始角(°)', 'Start angle (°)'), type: 'number', optional: true },
      ],
    },
    {
      title: L('环形文字（4 段均布）', 'Ring text (4 segments)'), hint: L('四段按字长自动均分整圈 360°，可留空', 'Segments share the full 360° by character count; empty segments allowed'), fields: [
        { key: 'segments.0.text', label: L('段1', 'Seg 1'), type: 'text', wide: true, ph: L('如：通信', 'e.g. 通信') },
        { key: 'segments.0.size', label: L('字号', 'Font size'), type: 'number' },
        { key: 'segments.1.text', label: L('段2', 'Seg 2'), type: 'text', wide: true, ph: L('可留空', 'Optional') },
        { key: 'segments.1.size', label: L('字号', 'Font size'), type: 'number' },
        { key: 'segments.2.text', label: L('段3', 'Seg 3'), type: 'text', wide: true, ph: L('可留空', 'Optional') },
        { key: 'segments.2.size', label: L('字号', 'Font size'), type: 'number' },
        { key: 'segments.3.text', label: L('段4', 'Seg 4'), type: 'text', wide: true, ph: L('可留空', 'Optional') },
        { key: 'segments.3.size', label: L('字号', 'Font size'), type: 'number' },
      ],
    },
    {
      title: L('中心文字', 'Center text'), fields: [
        { key: 'centerText', label: L('内容', 'Text'), type: 'textarea', wide: true, ph: L('可换行，如：★', 'Line breaks OK, e.g. ★') },
        { key: 'centerSize', label: L('字号', 'Font size'), type: 'number' },
      ],
    },
  ];

  var SCHEMA_BY_KIND = { seal: SEAL_SCHEMA, rect: RECT_SCHEMA, triangle: TRIANGLE_SCHEMA, diamond: DIAMOND_SCHEMA, person: PERSON_SCHEMA, table: tableSchema, signature: SIGNATURE_SCHEMA, ring: RING_SCHEMA };

  /* ---------- 示例画廊（御风品牌） ---------- */

  var GALLERY = [
    {
      label: L('圆形公章 · 五角星', 'Round · star'), type: 'seal-circle',
      make: function () {
        return circleState({
          mainFont: sealFont({ text: '御风网络科技有限公司', size: 24, space: 36, marginSize: 10 }),
          viceFont: sealFont({ text: '专用章', size: 14, space: 26, marginSize: 6 }),
          centerFont: sealFont({ text: '★', size: 84 }),
          borderInnerCircle: border({ enabled: true, lineSize: 1, width: 135, height: 135 }),
          innerCircle: border({ enabled: false, lineSize: 2, width: 105, height: 105 }),
        });
      },
    },
    {
      label: L('圆形公章 · 双行弧名 + 编号', 'Round · two-line arc + serial'), type: 'seal-circle',
      make: function () { return PRESETS['seal-circle'][1].make(); },
    },
    {
      label: L('圆形公章 · 分公司中央多行', 'Round · branch multi-line'), type: 'seal-circle',
      make: function () { return PRESETS['seal-circle'][2].make(); },
    },
    {
      label: L('椭圆公章 · 三环', 'Oval · triple ring'), type: 'seal-oval',
      make: function () { return ovalState(); },
    },
    {
      label: L('椭圆公章 · 双环编号', 'Oval · double ring serial'), type: 'seal-oval',
      make: function () { return PRESETS['seal-oval'][1].make(); },
    },
    {
      label: L('长方形章 · 资质出图', 'Rect · qualification'), type: 'seal-rect',
      make: function () { return rectState(); },
    },
    {
      label: L('长方形章 · 备案编号', 'Rect · filing'), type: 'seal-rect',
      make: function () { return PRESETS['seal-rect'][1].make(); },
    },
    {
      label: L('三角章 · 检验合格', 'Triangle · inspected'), type: 'seal-triangle',
      make: function () { return triangleState(); },
    },
    {
      label: L('菱形章 · 合格', 'Diamond · passed'), type: 'seal-diamond',
      make: function () { return diamondState(); },
    },
    {
      label: L('表格章 · 竣工图审核', 'Table · as-built review'), type: 'seal-table',
      make: function () { return tableState(); },
    },
    {
      label: L('表格章 · 变更洽商', 'Table · change record'), type: 'seal-table',
      make: function () { return PRESETS['seal-table'][1].make(); },
    },
    {
      label: L('私章 · 竖排三字 + 印', 'Name seal · columns + 印'), type: 'person',
      make: function () { return personState({ name: '林御风', add: '印' }); },
    },
    {
      label: L('私章 · 田字格四字', 'Name seal · grid'), type: 'person',
      make: function () { return personState({ name: '御风', add: '之印', layout: 'grid', size: 100 }); },
    },
    {
      label: L('私章 · 横排', 'Name seal · row'), type: 'person',
      make: function () { return personState({ name: '御风之印', layout: 'row', size: 90 }); },
    },
    {
      label: L('印泥做旧 · 圆形斑驳', 'Distressed round'), type: 'seal-circle',
      make: function () { return PRESETS['seal-circle'][3].make(); },
    },
    {
      label: L('防伪波纹边线 · 检验', 'Wave border · inspected'), type: 'seal-circle',
      make: function () { return PRESETS['seal-circle'][4].make(); },
    },
    {
      label: L('防伪齿纹边线 · 样品', 'Serrated border · sample'), type: 'seal-circle',
      make: function () {
        return circleState({
          borderCircle: { lineSize: 4, width: 140, height: 140, style: 'serrated' },
          borderInnerCircle: border({ enabled: true, lineSize: 1, width: 132, height: 132, style: 'dashed' }),
          innerCircle: border({ enabled: false, lineSize: 2, width: 105, height: 105 }),
          mainFont: sealFont({ text: '御风软件设计工作室', size: 24, space: 30, marginSize: 10 }),
          viceFont: sealFont({ text: '1234567890', size: 13, space: 16, marginSize: 6 }),
          centerFont: sealFont({ text: '样品章', size: 46 }),
        });
      },
    },
    {
      label: L('双行下弧 · 中英对照', 'Two bottom arcs · bilingual'), type: 'seal-circle',
      make: function () { return PRESETS['seal-circle'][5].make(); },
    },
    {
      label: L('蓝色双环 · 双下弧编号', 'Blue double ring · 2 bottom arcs'), type: 'seal-oval',
      make: function () { return PRESETS['seal-oval'][2].make(); },
    },
    {
      label: L('印泥做旧 · 椭圆', 'Distressed oval'), type: 'seal-oval',
      make: function () { return PRESETS['seal-oval'][3].make(); },
    },
    {
      label: L('长方形章 · 做旧备案', 'Rect · distressed filing'), type: 'seal-rect',
      make: function () {
        var s = PRESETS['seal-rect'][1].make();
        s.distress = 35;
        return s;
      },
    },
    {
      label: L('表格章 · 做旧竣工图', 'Table · distressed review'), type: 'seal-table',
      make: function () { return tableState({ distress: 30 }); },
    },
    {
      label: L('环形文字 · 四象限五角星', 'Ring text · quadrant'), type: 'seal-ring',
      make: function () { return PRESETS['seal-ring'][0].make(); },
    },
    {
      label: L('环形文字 · 双环专用', 'Ring text · double ring'), type: 'seal-ring',
      make: function () { return PRESETS['seal-ring'][1].make(); },
    },
    {
      label: L('授权签字条 · 蓝', 'Signature strip · Blue'), type: 'seal-signature',
      make: function () { return PRESETS['seal-signature'][0].make(); },
    },
    {
      label: L('授权签字条 · 红', 'Signature strip · Red'), type: 'seal-signature',
      make: function () { return PRESETS['seal-signature'][1].make(); },
    },
  ];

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

  /* ---------- 渲染（编辑器与画廊共用） ---------- */

  function renderState(target, state) {
    if (state.kind === 'person') {
      if (!state.name.trim()) throw new Error(t('errName'));
      if (state.name.trim().length < 2 || state.name.trim().length > 4) throw new Error(t('errNameLen'));
      window.SealLib.buildPersonSeal(target, {
        imageSize: state.imageSize || 300,
        lineSize: state.lineSize || 16,
        font: { text: state.name, family: state.family, size: state.size || 120, bold: true },
        addString: state.add,
        layout: state.layout,
        color: state.color,
        distress: state.distress,
      });
    } else if (state.kind === 'rect') {
      window.SealLib.buildRectSeal(target, {
        color: state.color, distress: state.distress,
        width: state.width, height: state.height,
        lineSize: state.lineSize, gap: state.gap,
        lines: state.lines,
      });
    } else if (state.kind === 'triangle') {
      window.SealLib.buildTriangleSeal(target, {
        color: state.color, distress: state.distress,
        width: state.width, height: state.height,
        lineSize: state.lineSize,
        lines: state.lines,
      });
    } else if (state.kind === 'diamond') {
      window.SealLib.buildDiamondSeal(target, {
        color: state.color, distress: state.distress,
        width: state.width, height: state.height,
        lineSize: state.lineSize,
        lines: state.lines,
      });
    } else if (state.kind === 'table') {
      window.SealLib.buildTableSeal(target, {
        color: state.color, distress: state.distress,
        width: state.width, height: state.height,
        lineSize: state.lineSize,
        innerLineSize: state.innerLineSize,
        rows: state.rows,
      });
    } else if (state.kind === 'signature') {
      window.SealLib.buildSignatureSeal(target, {
        color: state.color, distress: state.distress,
        width: state.width, height: state.height, lineSize: state.lineSize,
        dotted: state.dotted, signLine: state.signLine,
        signText: state.signText, signSize: state.signSize,
        headLines: state.headLines, footLines: state.footLines,
      });
    } else if (state.kind === 'ring') {
      window.SealLib.buildRingSeal(target, {
        color: state.color, distress: state.distress,
        imageSize: state.imageSize, radius: state.radius,
        lineSize: state.lineSize, borderStyle: state.borderStyle,
        size: state.size, inset: state.inset, gapDeg: state.gapDeg, startAngle: state.startAngle,
        innerCircle: state.innerCircle.enabled ? state.innerCircle : null,
        centerText: state.centerText, centerSize: state.centerSize,
        segments: state.segments,
      });
    } else {
      window.SealLib.buildSeal(target, {
        imageSize: state.imageSize || 300,
        color: state.color,
        distress: state.distress,
        borderCircle: state.borderCircle,
        borderInnerCircle: state.borderInnerCircle.enabled ? state.borderInnerCircle : null,
        innerCircle: state.innerCircle.enabled ? state.innerCircle : null,
        mainFont: state.mainFont.text ? state.mainFont : null,
        mainFont2: state.mainFont2.text ? state.mainFont2 : null,
        viceFont: state.viceFont.text ? state.viceFont : null,
        viceFont2: state.viceFont2 && state.viceFont2.text ? state.viceFont2 : null,
        centerFont: state.centerFont.text ? state.centerFont : null,
        titleFont: state.titleFont.enabled && state.titleFont.text ? state.titleFont : null,
      });
    }
  }

  /* ---------- 表单渲染（每类一行） ---------- */

  var currentType = 'seal-circle';
  var typeStates = {}; // type -> state

  function buildForm() {
    var state = typeStates[currentType];
    var kind = TYPES.filter(function (x) { return x.id === currentType; })[0].kind;
    var schemaDef = SCHEMA_BY_KIND[kind];
    var schema = typeof schemaDef === 'function' ? schemaDef(state) : schemaDef;
    ctrlForm.innerHTML = '';

    schema.forEach(function (section) {
      var row = document.createElement('div');
      row.className = 'group-row';

      var label = document.createElement('div');
      label.className = 'row-label';
      var ttl = document.createElement('span');
      ttl.className = 'ttl';
      if (section.check) {
        var cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = !!getPath(state, section.check);
        cb.addEventListener('change', function () {
          setPath(state, section.check, cb.checked);
          row.classList.toggle('disabled', !cb.checked);
          draw();
        });
        ttl.appendChild(cb);
        if (!cb.checked) row.classList.add('disabled');
      }
      ttl.appendChild(document.createTextNode(pick(section.title)));
      label.appendChild(ttl);
      if (section.hint) {
        var hint = document.createElement('span');
        hint.className = 'row-hint';
        hint.textContent = pick(section.hint);
        label.appendChild(hint);
      }
      row.appendChild(label);

      var fields = document.createElement('div');
      fields.className = 'row-fields';
      section.fields.forEach(function (f) { fields.appendChild(createField(f, state)); });
      row.appendChild(fields);
      ctrlForm.appendChild(row);
    });
  }

  function createField(f, state) {
    var wrap = document.createElement('div');
    wrap.className = 'field' + (f.wide ? ' wide' : '');
    var label = document.createElement('label');
    label.textContent = pick(f.label);
    wrap.appendChild(label);

    var input;
    if (f.type === 'select') {
      input = document.createElement('select');
      f.options.forEach(function (op) {
        var o = document.createElement('option');
        var isObj = op && typeof op === 'object';
        o.value = isObj ? op.v : op;
        o.textContent = isObj ? pick(op.label) : op;
        input.appendChild(o);
      });
      var first = f.options[0];
      input.value = getPath(state, f.key) || (first && typeof first === 'object' ? first.v : first);
      input.addEventListener('change', function () { setPath(state, f.key, input.value); draw(); });
    } else if (f.type === 'textarea') {
      input = document.createElement('textarea');
      input.value = getPath(state, f.key) || '';
      if (f.ph) input.placeholder = pick(f.ph);
      input.addEventListener('input', function () { setPath(state, f.key, input.value); draw(); });
    } else if (f.type === 'color') {
      input = document.createElement('input');
      input.type = 'color';
      input.value = getPath(state, f.key) || '#ff0000';
      input.addEventListener('input', function () { setPath(state, f.key, input.value); draw(); });
    } else if (f.type === 'text') {
      input = document.createElement('input');
      input.type = 'text';
      input.value = getPath(state, f.key) == null ? '' : getPath(state, f.key);
      if (f.ph) input.placeholder = pick(f.ph);
      input.addEventListener('input', function () { setPath(state, f.key, input.value); draw(); });
    } else { // number：留空 = 自动（optional）或 0
      input = document.createElement('input');
      input.type = 'text';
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
      renderState(canvas, state);
      canvas.style.width = Math.min(canvas.width, 420) + 'px';
      canvas.style.height = 'auto';
    } catch (e) {
      errEl.textContent = e.message || String(e);
    }
  }

  /* ---------- 类型切换 / 预设 ---------- */

  function renderTypeSel() {
    typeSel.innerHTML = '';
    TYPES.forEach(function (ty) {
      var o = document.createElement('option');
      o.value = ty.id;
      o.textContent = t(ty.labelKey);
      typeSel.appendChild(o);
    });
    typeSel.value = currentType;
  }

  function switchType(id) {
    currentType = id;
    renderTypeSel();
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

  typeSel.addEventListener('change', function () { switchType(typeSel.value); });

  /* ---------- 示例画廊 ---------- */

  var galleryNodes = [];

  function buildGallery() {
    galleryGrid.innerHTML = '';
    galleryNodes = [];
    GALLERY.forEach(function (g) {
      var cell = document.createElement('div');
      cell.className = 'gal-item';
      var cv = document.createElement('canvas');
      var cap = document.createElement('span');
      cap.className = 'gal-label';
      cell.appendChild(cv);
      cell.appendChild(cap);
      cell.addEventListener('click', function () {
        switchType(g.type);
        typeStates[g.type] = g.make();
        rebuildPresetSel();
        buildForm();
        draw();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      galleryGrid.appendChild(cell);
      galleryNodes.push({ item: g, cap: cap, cv: cv });
      try {
        renderState(cv, g.make());
        cv.style.width = Math.min(cv.width, 170) + 'px';
        cv.style.height = 'auto';
      } catch (e) { /* 单个示例失败不影响其它 */ }
    });
    renderGalleryLabels();
  }

  function renderGalleryLabels() {
    galleryNodes.forEach(function (n) { n.cap.textContent = pick(n.item.label); });
  }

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
    renderTypeSel();
    renderGalleryLabels();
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
  buildGallery();
})();
