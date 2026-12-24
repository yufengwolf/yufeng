/* =========================================================
   预置数据（window.YF_HOME_DEFAULTS）
   - tags: 用户自定义用途标签的默认顺序（可增删、改名、排序）
   - 自研项目卡片由 rail.js 的 SITES 自动生成，默认带「常访问」
   - external: 外部通用站点，默认不带「常访问」，按需绑定多个用途标签
   标签值直接使用显示名；「全部」是视图入口，不存进卡片 tags。
   ========================================================= */
(function () {
  'use strict';
  var FAVORITE = '常访问';
  var GLOBE = '<circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"></path>';
  var CODES = '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"></path>';
  var PLAY = '<path d="M8 5.5v13l10-6.5z"></path>';
  var BOOK = '<path d="M5 4.5h9.5L19 9v10.5H5z"></path><path d="M14.5 4.5V9H19"></path><path d="M8 13h8M8 16h6"></path>';
  var BRIEF = '<rect x="3.5" y="7" width="17" height="13" rx="2"></rect><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"></path>';
  var PEN = '<path d="M4 20h16"></path><path d="m6 16 10-10 3 3-10 10-4 1z"></path>';

  var sites = (window.YF_RAIL_DATA && window.YF_RAIL_DATA.sites) || [];
  var own = sites.filter(function (s) { return !s.home; }).map(function (s) {
    return {
      id: 'own_' + s.id,
      title: s.zh, titleEn: s.en,
      desc: s.descZh || '', descEn: s.descEn || '',
      url: s.url || '',
      type: s.type || 'external',
      status: s.status || 'online',
      color: s.color || '#a78bfa',
      icon: s.icon || GLOBE,
      tags: [FAVORITE].concat(s.tags && s.tags.length ? s.tags : ['其他'])
    };
  });

  // 外部通用站点：默认无「常访问」，一卡可绑多个用途标签
  var external = [
    { id: 'ext_github', title: 'GitHub', titleEn: 'GitHub', desc: '代码托管与开源社区', descEn: 'Code hosting and open source', url: 'https://github.com', color: '#6e7681', icon: CODES, tags: ['开发'] },
    { id: 'ext_mdn', title: 'MDN Web Docs', titleEn: 'MDN Web Docs', desc: 'Web 标准与 API 文档', descEn: 'Web standards and API docs', url: 'https://developer.mozilla.org', color: '#3b82f6', icon: BOOK, tags: ['开发', '学习'] },
    { id: 'ext_so', title: 'Stack Overflow', titleEn: 'Stack Overflow', desc: '开发问答与排错', descEn: 'Developer Q&A', url: 'https://stackoverflow.com', color: '#f48024', icon: CODES, tags: ['开发', '学习'] },
    { id: 'ext_npm', title: 'npm', titleEn: 'npm', desc: 'JavaScript 包检索', descEn: 'JavaScript package registry', url: 'https://www.npmjs.com', color: '#cb3837', icon: CODES, tags: ['开发'] },
    { id: 'ext_cf', title: 'Cloudflare', titleEn: 'Cloudflare', desc: '域名、Pages 与 CDN 管理', descEn: 'Domains, Pages and CDN', url: 'https://dash.cloudflare.com', color: '#f38020', icon: CODES, tags: ['开发', '办公'] },
    { id: 'ext_vercel', title: 'Vercel', titleEn: 'Vercel', desc: '前端部署与预览环境', descEn: 'Frontend deploys and previews', url: 'https://vercel.com', color: '#111111', icon: CODES, tags: ['开发'] },
    { id: 'ext_appwrite', title: 'Appwrite', titleEn: 'Appwrite', desc: '开源后端、认证与云数据库', descEn: 'Open-source backend and database', url: 'https://cloud.appwrite.io', color: '#fd366e', icon: CODES, tags: ['开发'] },
    { id: 'ext_supabase', title: 'Supabase', titleEn: 'Supabase', desc: 'Postgres 后端与实时订阅', descEn: 'Postgres backend and realtime', url: 'https://supabase.com', color: '#3ecf8e', icon: CODES, tags: ['开发'] },
    { id: 'ext_figma', title: 'Figma', titleEn: 'Figma', desc: '界面设计与交互原型', descEn: 'UI design and prototyping', url: 'https://www.figma.com', color: '#a259ff', icon: PEN, tags: ['开发', '运营'] },
    { id: 'ext_bilibili', title: '哔哩哔哩', titleEn: 'Bilibili', desc: '视频、课程与兴趣社区', descEn: 'Videos, courses and communities', url: 'https://www.bilibili.com', color: '#fb7299', icon: PLAY, tags: ['娱乐', '学习'] },
    { id: 'ext_xhs', title: '小红书', titleEn: 'Xiaohongshu', desc: '生活方式、话题与内容参考', descEn: 'Lifestyle, trends and content references', url: 'https://www.xiaohongshu.com', color: '#ff2442', icon: PLAY, tags: ['娱乐', '运营'] },
    { id: 'ext_zhihu', title: '知乎', titleEn: 'Zhihu', desc: '问答、行业讨论与资料检索', descEn: 'Q&A, discussions and research', url: 'https://www.zhihu.com', color: '#0066ff', icon: BOOK, tags: ['学习', '娱乐'] },
    { id: 'ext_douban', title: '豆瓣', titleEn: 'Douban', desc: '书影音记录与评分', descEn: 'Books, movies and music', url: 'https://www.douban.com', color: '#409d69', icon: PLAY, tags: ['娱乐', '学习'] },
    { id: 'ext_mp', title: '微信公众号后台', titleEn: 'WeChat Official Account', desc: '图文编辑、发布与数据', descEn: 'Write, publish and read stats', url: 'https://mp.weixin.qq.com/', color: '#07c160', icon: PEN, tags: ['运营', '办公'] },
    { id: 'ext_index', title: '百度指数', titleEn: 'Baidu Index', desc: '关键词搜索热度与趋势', descEn: 'Keyword search interest and trends', url: 'https://index.baidu.com/', color: '#2932e1', icon: PEN, tags: ['运营'] },
    { id: 'ext_trends', title: 'Google Trends', titleEn: 'Google Trends', desc: '全球话题热度趋势', descEn: 'Global topic trends', url: 'https://trends.google.com/', color: '#4285f4', icon: PEN, tags: ['运营', '学习'] },
    { id: 'ext_canva', title: 'Canva 可画', titleEn: 'Canva', desc: '封面、海报与社媒模板', descEn: 'Covers, posters and social templates', url: 'https://www.canva.cn', color: '#00c4cc', icon: PEN, tags: ['运营', '办公'] },
    { id: 'ext_tdocs', title: '腾讯文档', titleEn: 'Tencent Docs', desc: '多人在线协作文档与表格', descEn: 'Collaborative docs and sheets', url: 'https://docs.qq.com', color: '#4e6ef2', icon: BRIEF, tags: ['办公'] },
    { id: 'ext_feishu', title: '飞书', titleEn: 'Feishu', desc: '沟通、日历与协同办公', descEn: 'Chat, calendar and team workspace', url: 'https://www.feishu.cn', color: '#3370ff', icon: BRIEF, tags: ['办公'] },
    { id: 'ext_processon', title: 'ProcessOn', titleEn: 'ProcessOn', desc: '流程图与思维导图', descEn: 'Flowcharts and mind maps', url: 'https://www.processon.com', color: '#7c6cf0', icon: BRIEF, tags: ['办公', '学习'] },
    { id: 'ext_sspai', title: '少数派', titleEn: 'SSPAI', desc: '效率工具与数字生活文章', descEn: 'Productivity tools and digital-life essays', url: 'https://sspai.com', color: '#d71a1b', icon: BOOK, tags: ['学习', '办公'] },
    { id: 'ext_12306', title: '铁路12306', titleEn: 'China Railway 12306', desc: '火车票查询与候补', descEn: 'Train tickets and waitlists', url: 'https://www.12306.cn', color: '#3b99fc', icon: BRIEF, tags: ['其他'] },
    { id: 'ext_tax', title: '个人所得税', titleEn: 'Individual Tax', desc: '个税申报与专项附加扣除', descEn: 'Tax filing and deductions', url: 'https://etax.chinatax.gov.cn', color: '#e09145', icon: BRIEF, tags: ['其他'] }
  ].map(function (c) {
    c.type = 'external';
    c.status = 'online';
    return c;
  });

  window.YF_HOME_DEFAULTS = {
    tags: ['开发', '娱乐', '学习', '办公', '运营', '其他'],
    favorite: FAVORITE,
    defaultIcon: GLOBE,
    cards: own.concat(external)
  };
})();
