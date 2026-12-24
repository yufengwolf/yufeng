/* =========================================================
   人设预制包（window.YF_HOME_PRESETS）
   首页默认展示 featured 身份的 3 张入口大卡，点选进入该身份的
   场景化站点清单；其余身份收进「更多身份」。
   扩展身份：往 personas 追加一项，并在 categories 里登记标签。
   字段：id / name / nameEn / icon / tagline / taglineEn
         shareTitle / shareTitleEn / desc / descEn / tag / featured
         scenes: [{ id, name, nameEn, when, whenEn, cards: [...] }]
   cards: { id, title, titleEn, desc, descEn, url, tags, color }
   ========================================================= */
window.YF_HOME_PRESETS = {
  categories: [
    { id: 'work',    zh: '办公协作', en: 'Work' },
    { id: 'dev',     zh: '开发资源', en: 'Dev' },
    { id: 'creator', zh: '创作工具', en: 'Creator' },
    { id: 'medical', zh: '医学资源', en: 'Medical' },
    { id: 'ops',     zh: '运维监控', en: 'Ops' },
    { id: 'parent',  zh: '育儿亲子', en: 'Parenting' }
  ],
  personas: [
    /* ---------------- 首批主推：独立开发者 ---------------- */
    {
      id: 'indie-dev', name: '独立开发者', nameEn: 'Indie Dev', icon: '🛠',
      tagline: '一个人，把想法做到上线', taglineEn: 'One person, from idea to launch',
      shareTitle: '独立开发者的 18 个常用入口：从写代码到收款',
      shareTitleEn: '18 everyday links for indie developers — code, ship, get paid',
      desc: '写代码、部署上线与发布收款', descEn: 'Code, ship and launch on your own',
      tag: 'dev', featured: true,
      scenes: [
        {
          id: 'code', name: '写代码与查文档', nameEn: 'Code & docs',
          when: '卡在 API、语法、正则时，第一站不是搜索引擎',
          whenEn: 'When an API, syntax or regex question hits — skip the search engine',
          cards: [
            { id: 'p_dev_github', title: 'GitHub', titleEn: 'GitHub', desc: '代码托管与开源社区', descEn: 'Code hosting and open source', url: 'https://github.com', tags: ['dev', 'frequent'], color: '#6e7681' },
            { id: 'p_dev_mdn', title: 'MDN Web Docs', titleEn: 'MDN Web Docs', desc: 'Web 标准与 API 文档', descEn: 'Web standards and API docs', url: 'https://developer.mozilla.org', tags: ['dev', 'frequent'], color: '#3b82f6' },
            { id: 'p_dev_so', title: 'Stack Overflow', titleEn: 'Stack Overflow', desc: '开发问答与排错', descEn: 'Developer Q&A', url: 'https://stackoverflow.com', tags: ['dev', 'frequent'], color: '#f48024' },
            { id: 'p_dev_npm', title: 'npm', titleEn: 'npm', desc: 'JavaScript 包检索', descEn: 'JavaScript package registry', url: 'https://www.npmjs.com', tags: ['dev', 'frequent'], color: '#cb3837' },
            { id: 'p_dev_regex101', title: 'Regex101', titleEn: 'Regex101', desc: '正则表达式调试与可视化解释', descEn: 'Test and explain regular expressions', url: 'https://regex101.com', tags: ['dev', 'frequent'], color: '#46a758' },
            { id: 'p_dev_caniuse', title: 'Can I use', titleEn: 'Can I use', desc: '浏览器兼容性速查', descEn: 'Browser feature support tables', url: 'https://caniuse.com', tags: ['dev', 'frequent'], color: '#d97706' }
          ]
        },
        {
          id: 'ship', name: '部署与后端', nameEn: 'Deploy & backend',
          when: '上线、配域名、接认证与数据库',
          whenEn: 'When you go live — domains, auth, databases',
          cards: [
            { id: 'p_dev_cf', title: 'Cloudflare', titleEn: 'Cloudflare', desc: '域名、Pages 与 CDN 管理', descEn: 'Domains, Pages and CDN', url: 'https://dash.cloudflare.com', tags: ['dev', 'frequent'], color: '#f38020' },
            { id: 'p_dev_vercel', title: 'Vercel', titleEn: 'Vercel', desc: '前端部署与预览环境', descEn: 'Frontend deploys and previews', url: 'https://vercel.com', tags: ['dev', 'frequent'], color: '#111111' },
            { id: 'p_dev_appwrite', title: 'Appwrite', titleEn: 'Appwrite', desc: '开源后端、认证与云数据库', descEn: 'Open-source backend and database', url: 'https://cloud.appwrite.io', tags: ['dev', 'frequent'], color: '#fd366e' },
            { id: 'p_dev_supabase', title: 'Supabase', titleEn: 'Supabase', desc: 'Postgres 后端与实时订阅', descEn: 'Postgres backend and realtime', url: 'https://supabase.com', tags: ['dev', 'frequent'], color: '#3ecf8e' },
            { id: 'p_dev_actions', title: 'GitHub Actions', titleEn: 'GitHub Actions', desc: 'CI/CD 自动化流水线', descEn: 'CI/CD automation pipelines', url: 'https://github.com/features/actions', tags: ['dev', 'frequent'], color: '#6e7681' },
            { id: 'p_dev_ssllabs', title: 'SSL Labs', titleEn: 'SSL Labs', desc: 'TLS 证书与安全评级检测', descEn: 'Certificate and TLS security rating', url: 'https://www.ssllabs.com/ssltest/', tags: ['dev', 'frequent'], color: '#0ea5e9' }
          ]
        },
        {
          id: 'launch', name: '发布与收款', nameEn: 'Launch & revenue',
          when: '找用户、收第一笔钱、看同行怎么做',
          whenEn: 'When you look for users, take the first payment or see what others ship',
          cards: [
            { id: 'p_dev_ph', title: 'Product Hunt', titleEn: 'Product Hunt', desc: '新品发布与产品发现', descEn: 'Product launches and discovery', url: 'https://www.producthunt.com', tags: ['dev', 'frequent'], color: '#da552f' },
            { id: 'p_dev_hn', title: 'Hacker News', titleEn: 'Hacker News', desc: '技术与创业资讯', descEn: 'Tech and startup news', url: 'https://news.ycombinator.com', tags: ['dev', 'frequent'], color: '#ff6600' },
            { id: 'p_dev_stripe', title: 'Stripe', titleEn: 'Stripe', desc: '收款、订阅与支付管理', descEn: 'Payments and subscriptions', url: 'https://dashboard.stripe.com', tags: ['dev', 'frequent'], color: '#635bff' },
            { id: 'p_dev_figma', title: 'Figma', titleEn: 'Figma', desc: '界面设计与交互原型', descEn: 'UI design and prototyping', url: 'https://www.figma.com', tags: ['dev', 'frequent'], color: '#a259ff' },
            { id: 'p_dev_v2ex', title: 'V2EX', titleEn: 'V2EX', desc: '中文开发者社区与节点', descEn: 'Chinese developer community', url: 'https://www.v2ex.com', tags: ['dev', 'frequent'], color: '#778087' },
            { id: 'p_dev_sspai', title: '少数派', titleEn: 'SSPAI', desc: '效率工具与数字生活文章', descEn: 'Productivity tools and digital-life essays', url: 'https://sspai.com', tags: ['dev', 'frequent'], color: '#d71a1b' }
          ]
        }
      ]
    },

    /* ---------------- 首批主推：内容创作者 ---------------- */
    {
      id: 'creator', name: '内容创作者', nameEn: 'Creator', icon: '✍️',
      tagline: '把想法写成作品，再送到该看的人面前', taglineEn: 'Turn ideas into posts and put them in front of readers',
      shareTitle: '内容创作者的 17 个常驻站点：选题、配图、排版、分发',
      shareTitleEn: '17 everyday links for creators — ideas, visuals, publishing',
      desc: '选题、写作配图与多平台分发', descEn: 'Ideas, visuals and publishing across platforms',
      tag: 'creator', featured: true,
      scenes: [
        {
          id: 'ideas', name: '选题与找热度', nameEn: 'Ideas & trends',
          when: '不知道写什么、先验证有没有人关心',
          whenEn: 'When you are unsure what to write — check if anyone cares',
          cards: [
            { id: 'p_cre_mp', title: '微信公众号后台', titleEn: 'WeChat Official Account', desc: '图文编辑、发布与数据', descEn: 'Write, publish and read stats', url: 'https://mp.weixin.qq.com/', tags: ['creator', 'frequent'], color: '#07c160' },
            { id: 'p_cre_baidu_index', title: '百度指数', titleEn: 'Baidu Index', desc: '关键词搜索热度与趋势', descEn: 'Keyword search interest and trends', url: 'https://index.baidu.com/', tags: ['creator', 'frequent'], color: '#2932e1' },
            { id: 'p_cre_gtrends', title: 'Google Trends', titleEn: 'Google Trends', desc: '全球话题热度趋势', descEn: 'Global topic trends', url: 'https://trends.google.com/', tags: ['creator', 'frequent'], color: '#4285f4' },
            { id: 'p_cre_zhihu', title: '知乎', titleEn: 'Zhihu', desc: '从问题与讨论里找选题角度', descEn: 'Questions and discussions for fresh angles', url: 'https://www.zhihu.com', tags: ['creator', 'frequent'], color: '#0066ff' },
            { id: 'p_cre_xhs', title: '小红书', titleEn: 'Xiaohongshu', desc: '生活方式话题与爆款参考', descEn: 'Lifestyle topics and viral references', url: 'https://www.xiaohongshu.com', tags: ['creator', 'frequent'], color: '#ff2442' },
            { id: 'p_cre_jike', title: '即刻', titleEn: 'Jike', desc: '中文互联网社区与风向', descEn: 'Chinese internet community and trends', url: 'https://web.okjike.com/', tags: ['creator', 'frequent'], color: '#ffe411' }
          ]
        },
        {
          id: 'make', name: '写稿与配图', nameEn: 'Draft & visuals',
          when: '起草、做封面、画流程图',
          whenEn: 'When drafting a post, making a cover or drawing a diagram',
          cards: [
            { id: 'p_cre_tdocs', title: '腾讯文档', titleEn: 'Tencent Docs', desc: '多人在线协作文档与表格', descEn: 'Collaborative docs and sheets', url: 'https://docs.qq.com', tags: ['creator', 'frequent'], color: '#4e6ef2' },
            { id: 'p_cre_feishu', title: '飞书', titleEn: 'Feishu', desc: '文档、表格与协同编辑', descEn: 'Docs, sheets and co-editing', url: 'https://www.feishu.cn', tags: ['creator', 'frequent'], color: '#3370ff' },
            { id: 'p_cre_processon', title: 'ProcessOn', titleEn: 'ProcessOn', desc: '流程图与思维导图', descEn: 'Flowcharts and mind maps', url: 'https://www.processon.com', tags: ['creator', 'frequent'], color: '#7c6cf0' },
            { id: 'p_cre_canva', title: 'Canva 可画', titleEn: 'Canva', desc: '封面、海报与社媒模板', descEn: 'Covers, posters and social templates', url: 'https://www.canva.cn', tags: ['creator', 'frequent'], color: '#00c4cc' },
            { id: 'p_cre_gaoding', title: '稿定设计', titleEn: 'Gaoding Design', desc: '封面配图与快速改图', descEn: 'Quick covers and image edits', url: 'https://www.gaoding.com', tags: ['creator', 'frequent'], color: '#ff5a5f' },
            { id: 'p_cre_excalidraw', title: 'Excalidraw', titleEn: 'Excalidraw', desc: '手绘风流程图与草图', descEn: 'Hand-drawn diagrams and sketches', url: 'https://excalidraw.com', tags: ['creator', 'frequent'], color: '#6965db' }
          ]
        },
        {
          id: 'publish', name: '发布与沉淀', nameEn: 'Publish & archive',
          when: '分发、复盘、攒选题库',
          whenEn: 'When you distribute, review or stock a topic library',
          cards: [
            { id: 'p_cre_channels', title: '视频号助手', titleEn: 'Channels Studio', desc: '视频号发布与数据', descEn: 'Publish and track WeChat Channels', url: 'https://channels.weixin.qq.com/', tags: ['creator', 'frequent'], color: '#fa9d3b' },
            { id: 'p_cre_juejin', title: '掘金', titleEn: 'Juejin', desc: '技术文章发布与阅读量', descEn: 'Tech posts and read counts', url: 'https://juejin.cn', tags: ['creator', 'frequent'], color: '#1e80ff' },
            { id: 'p_cre_sspai', title: '少数派', titleEn: 'SSPAI', desc: '效率与生活类长文投稿', descEn: 'Long-form productivity stories', url: 'https://sspai.com', tags: ['creator', 'frequent'], color: '#d71a1b' },
            { id: 'p_cre_notion', title: 'Notion', titleEn: 'Notion', desc: '选题库与长期笔记', descEn: 'Topic library and long-term notes', url: 'https://www.notion.so', tags: ['creator', 'frequent'], color: '#111111' },
            { id: 'p_cre_yuque', title: '语雀', titleEn: 'Yuque', desc: '中文知识库与写作', descEn: 'Chinese knowledge base and writing', url: 'https://www.yuque.com', tags: ['creator', 'frequent'], color: '#25b864' }
          ]
        }
      ]
    },

    /* ---------------- 首批主推：打工人 ---------------- */
    {
      id: 'worker', name: '打工人', nameEn: 'Office Worker', icon: '💼',
      tagline: '把重复的琐事交给工具，把时间留给自己', taglineEn: 'Let tools handle the busywork, keep the time for yourself',
      shareTitle: '打工人高频清单：15 个站点，覆盖协作、办事与看机会',
      shareTitleEn: '15 everyday links for office workers — collaborate, admin, next move',
      desc: '协作沟通、查资料与日常办事', descEn: 'Collaboration, research and everyday admin',
      tag: 'work', featured: true,
      scenes: [
        {
          id: 'align', name: '协作与对齐', nameEn: 'Align & collaborate',
          when: '开会、对需求、交文档',
          whenEn: 'When you meet, align on scope or hand off a doc',
          cards: [
            { id: 'p_worker_wecom', title: '企业微信', titleEn: 'WeCom', desc: '企业沟通与客户联系', descEn: 'Enterprise messaging and CRM', url: 'https://work.weixin.qq.com', tags: ['work', 'frequent'], color: '#2e8fff' },
            { id: 'p_worker_feishu', title: '飞书', titleEn: 'Feishu', desc: '即时沟通、日历与协同办公', descEn: 'Chat, calendar and team workspace', url: 'https://www.feishu.cn', tags: ['work', 'frequent'], color: '#3370ff' },
            { id: 'p_worker_docs', title: '腾讯文档', titleEn: 'Tencent Docs', desc: '多人在线协作文档与表格', descEn: 'Collaborative docs and sheets', url: 'https://docs.qq.com', tags: ['work', 'frequent'], color: '#4e6ef2' },
            { id: 'p_worker_kdocs', title: '金山文档', titleEn: 'WPS Docs', desc: '在线表格、文档与演示', descEn: 'Online sheets, docs and slides', url: 'https://www.kdocs.cn', tags: ['work', 'frequent'], color: '#ef6c4d' },
            { id: 'p_worker_tapd', title: 'TAPD', titleEn: 'TAPD', desc: '需求、迭代与项目管理', descEn: 'Agile requirements and project tracking', url: 'https://www.tapd.cn', tags: ['work', 'frequent'], color: '#0066ff' }
          ]
        },
        {
          id: 'research', name: '查资料与做图', nameEn: 'Research & visuals',
          when: '写汇报、画流程图、找参考',
          whenEn: 'When writing a report, drawing a flow or finding references',
          cards: [
            { id: 'p_worker_processon', title: 'ProcessOn', titleEn: 'ProcessOn', desc: '流程图与思维导图', descEn: 'Flowcharts and mind maps', url: 'https://www.processon.com', tags: ['work', 'frequent'], color: '#7c6cf0' },
            { id: 'p_worker_shimo', title: '石墨文档', titleEn: 'Shimo', desc: '轻量云端文档与协作', descEn: 'Lightweight cloud documents', url: 'https://shimo.im', tags: ['work', 'frequent'], color: '#5b8ff9' },
            { id: 'p_worker_zhihu', title: '知乎', titleEn: 'Zhihu', desc: '行业问答与资料检索', descEn: 'Industry Q&A and research', url: 'https://www.zhihu.com', tags: ['work', 'frequent'], color: '#0066ff' },
            { id: 'p_worker_baidupan', title: '百度网盘', titleEn: 'Baidu Netdisk', desc: '大文件传输与资料归档', descEn: 'Large-file transfer and archives', url: 'https://pan.baidu.com', tags: ['work', 'frequent'], color: '#06a7ff' },
            { id: 'p_worker_douban', title: '豆瓣读书', titleEn: 'Douban Books', desc: '书单与行业阅读参考', descEn: 'Book lists and reading references', url: 'https://book.douban.com', tags: ['work', 'frequent'], color: '#409d69' }
          ]
        },
        {
          id: 'admin', name: '办事与钱包', nameEn: 'Admin & money',
          when: '报税、出差、查公司、看机会',
          whenEn: 'When filing taxes, traveling, vetting a company or job hunting',
          cards: [
            { id: 'p_worker_tax', title: '个人所得税', titleEn: 'Individual Tax', desc: '个税申报与专项附加扣除', descEn: 'Tax filing and deductions', url: 'https://etax.chinatax.gov.cn', tags: ['work', 'frequent'], color: '#e09145' },
            { id: 'p_worker_gsxt', title: '企业信用信息公示', titleEn: 'Company Registry', desc: '企业工商与资质查询', descEn: 'Business registration lookup', url: 'https://www.gsxt.gov.cn', tags: ['work', 'frequent'], color: '#3b82f6' },
            { id: 'p_worker_boss', title: 'BOSS直聘', titleEn: 'BOSS Zhipin', desc: '求职招聘与薪资参考', descEn: 'Job search and salary insights', url: 'https://www.zhipin.com', tags: ['work', 'frequent'], color: '#00bebd' },
            { id: 'p_worker_12306', title: '铁路12306', titleEn: 'China Railway 12306', desc: '火车票查询与候补', descEn: 'Train tickets and waitlists', url: 'https://www.12306.cn', tags: ['work', 'frequent'], color: '#3b99fc' },
            { id: 'p_worker_gov', title: '国家政务服务平台', titleEn: 'Gov Service Portal', desc: '社保、公积金与政务办事', descEn: 'Social security and public services', url: 'https://gjzwfw.www.gov.cn', tags: ['work', 'frequent'], color: '#b02a2a' }
          ]
        }
      ]
    },

    /* ---------------- 更多身份（二级入口，原多选人设迁移） ---------------- */
    {
      id: 'doctor', name: '医生', nameEn: 'Doctor', icon: '🩺',
      tagline: '查指南、读文献、看用药', taglineEn: 'Guidelines, papers and drug info',
      shareTitle: '医生的 12 个常用入口：文献、指南与用药查询',
      shareTitleEn: '12 everyday links for doctors — literature, guidelines, drugs',
      desc: '临床指南、文献检索与用药资讯', descEn: 'Guidelines, literature and clinical info',
      tag: 'medical',
      scenes: [
        {
          id: 'core', name: '临床与文献', nameEn: 'Clinical & literature',
          when: '查指南、读文献、看用药与行业动态',
          whenEn: 'Guidelines, papers, drug info and industry news',
          cards: [
            { id: 'p_doc_dxy', title: '丁香园', titleEn: 'DXY', desc: '医生社区与病例讨论', descEn: 'Medical community and case discussions', url: 'https://www.dxy.cn', tags: ['medical', 'frequent'], color: '#37b6a9' },
            { id: 'p_doc_yxj', title: '医学界', titleEn: 'Medical World', desc: '临床资讯与继续教育', descEn: 'Clinical news and continuing education', url: 'https://www.yxj.org.cn', tags: ['medical', 'frequent'], color: '#e56b6f' },
            { id: 'p_doc_pubmed', title: 'PubMed', titleEn: 'PubMed', desc: '生物医学文献检索', descEn: 'Biomedical literature search', url: 'https://pubmed.ncbi.nlm.nih.gov', tags: ['medical', 'frequent'], color: '#2f6db3' },
            { id: 'p_doc_medlive', title: '医脉通', titleEn: 'Medlive', desc: '临床指南与诊疗规范', descEn: 'Clinical guidelines and protocols', url: 'https://www.medlive.cn', tags: ['medical', 'frequent'], color: '#4c9be8' },
            { id: 'p_doc_nmpa', title: '国家药监局', titleEn: 'NMPA', desc: '药品与医疗器械监管查询', descEn: 'Drug and device regulator', url: 'https://www.nmpa.gov.cn', tags: ['medical', 'frequent'], color: '#c8504a' },
            { id: 'p_doc_haodf', title: '好大夫在线', titleEn: 'Haodf', desc: '医生执业信息与患者咨询', descEn: 'Doctor profiles and consultation', url: 'https://www.haodf.com', tags: ['medical', 'frequent'], color: '#3aa394' },
            { id: 'p_doc_cma', title: '中华医学会', titleEn: 'CMA', desc: '学会期刊与学术会议', descEn: 'Medical journals and conferences', url: 'https://www.cma.org.cn', tags: ['medical', 'frequent'], color: '#8b5cf6' },
            { id: 'p_doc_uptodate', title: 'UpToDate', titleEn: 'UpToDate', desc: '循证临床决策支持', descEn: 'Evidence-based clinical decisions', url: 'https://www.uptodate.com', tags: ['medical', 'frequent'], color: '#0f766e' },
            { id: 'p_doc_cnki', title: '中国知网', titleEn: 'CNKI', desc: '中文学术论文检索', descEn: 'Chinese academic paper search', url: 'https://www.cnki.net', tags: ['medical', 'frequent'], color: '#d9453c' },
            { id: 'p_doc_nhc', title: '国家卫健委', titleEn: 'NHC', desc: '卫生政策与行业通知', descEn: 'Health policy and official notices', url: 'https://www.nhc.gov.cn', tags: ['medical', 'frequent'], color: '#2b7cb3' },
            { id: 'p_doc_dxycare', title: '丁香医生', titleEn: 'DXY Doctor', desc: '健康科普与患者教育', descEn: 'Health education for patients', url: 'https://dxy.com', tags: ['medical', 'frequent'], color: '#28b8a8' },
            { id: 'p_doc_guahao', title: '微医', titleEn: 'WeDoctor', desc: '预约挂号与在线问诊', descEn: 'Appointments and telehealth', url: 'https://www.guahao.com', tags: ['medical', 'frequent'], color: '#3fa96f' }
          ]
        }
      ]
    },
    {
      id: 'ops', name: '运维', nameEn: 'Ops / SRE', icon: '⚙️',
      tagline: '云控制台、监控告警与自动化', taglineEn: 'Cloud consoles, monitoring and automation',
      shareTitle: '运维的 12 个常用入口：云控制台、监控与 CI/CD',
      shareTitleEn: '12 everyday links for ops — clouds, monitoring, CI/CD',
      desc: '云控制台、监控告警与 CI/CD', descEn: 'Cloud consoles, monitoring and CI/CD',
      tag: 'ops',
      scenes: [
        {
          id: 'core', name: '云与控制台', nameEn: 'Cloud & consoles',
          when: '上云、监控告警、发布与排障',
          whenEn: 'Cloud resources, monitoring, releases and debugging',
          cards: [
            { id: 'p_ops_aliyun', title: '阿里云控制台', titleEn: 'Alibaba Cloud', desc: '云服务器与云资源编排', descEn: 'ECS and cloud resource management', url: 'https://ecs.console.aliyun.com', tags: ['ops', 'frequent'], color: '#ff6a00' },
            { id: 'p_ops_qcloud', title: '腾讯云控制台', titleEn: 'Tencent Cloud', desc: '云资源、域名与证书管理', descEn: 'Cloud resources, domains and SSL', url: 'https://console.cloud.tencent.com', tags: ['ops', 'frequent'], color: '#00a4ff' },
            { id: 'p_ops_cf', title: 'Cloudflare', titleEn: 'Cloudflare', desc: 'DNS、缓存与安全防护', descEn: 'DNS, caching and security', url: 'https://dash.cloudflare.com', tags: ['ops', 'frequent'], color: '#f38020' },
            { id: 'p_ops_actions', title: 'GitHub Actions', titleEn: 'GitHub Actions', desc: 'CI/CD 自动化流水线', descEn: 'CI/CD automation pipelines', url: 'https://github.com/features/actions', tags: ['ops', 'frequent'], color: '#6e7681' },
            { id: 'p_ops_grafana', title: 'Grafana', titleEn: 'Grafana', desc: '监控面板与指标可视化', descEn: 'Dashboards and metrics visualization', url: 'https://grafana.com', tags: ['ops', 'frequent'], color: '#f46800' },
            { id: 'p_ops_prom', title: 'Prometheus', titleEn: 'Prometheus', desc: '指标采集与告警规则', descEn: 'Metrics collection and alerting', url: 'https://prometheus.io', tags: ['ops', 'frequent'], color: '#e6522c' },
            { id: 'p_ops_docker', title: 'Docker Hub', titleEn: 'Docker Hub', desc: '容器镜像检索与拉取', descEn: 'Container image registry', url: 'https://hub.docker.com', tags: ['ops', 'frequent'], color: '#2496ed' },
            { id: 'p_ops_k8s', title: 'Kubernetes', titleEn: 'Kubernetes', desc: '容器编排官方文档', descEn: 'Container orchestration docs', url: 'https://kubernetes.io', tags: ['ops', 'frequent'], color: '#326ce5' },
            { id: 'p_ops_uptime', title: 'UptimeRobot', titleEn: 'UptimeRobot', desc: '站点可用性与心跳监控', descEn: 'Uptime and heartbeat monitoring', url: 'https://uptimerobot.com', tags: ['ops', 'frequent'], color: '#22a06b' },
            { id: 'p_ops_man', title: 'Linux 命令手册', titleEn: 'Linux Commands', desc: '常用命令速查', descEn: 'Linux command quick reference', url: 'https://man.linuxde.net', tags: ['ops', 'frequent'], color: '#4b5563' },
            { id: 'p_ops_cdnjs', title: 'cdnjs', titleEn: 'cdnjs', desc: '公共 CDN 与前端库检索', descEn: 'Public CDN library lookup', url: 'https://cdnjs.com', tags: ['ops', 'frequent'], color: '#a78bfa' },
            { id: 'p_ops_ssllabs', title: 'SSL Labs', titleEn: 'SSL Labs', desc: 'TLS 证书与安全评级检测', descEn: 'TLS certificate and security test', url: 'https://www.ssllabs.com/ssltest', tags: ['ops', 'frequent'], color: '#0ea5e9' }
          ]
        }
      ]
    },
    {
      id: 'parent', name: '奶爸奶妈', nameEn: 'Parent', icon: '🍼',
      tagline: '科学育儿、成长记录与儿科问诊', taglineEn: 'Science-based parenting and pediatrics',
      shareTitle: '奶爸奶妈的 12 个常用入口：育儿科普、记录与问诊',
      shareTitleEn: '12 everyday links for parents — guides, growth, pediatrics',
      desc: '育儿科普、成长记录与儿科问诊', descEn: 'Parenting guides, growth and pediatrics',
      tag: 'parent',
      scenes: [
        {
          id: 'core', name: '育儿与健康', nameEn: 'Parenting & health',
          when: '查科普、记成长、问诊与买用品',
          whenEn: 'Guides, growth tracking, consultations and supplies',
          cards: [
            { id: 'p_par_dxy', title: '丁香妈妈', titleEn: 'DXY Mama', desc: '科学育儿与孕产科普', descEn: 'Evidence-based parenting guides', url: 'https://www.dxy.com/mama', tags: ['parent', 'frequent'], color: '#f28b82' },
            { id: 'p_par_qbb', title: '亲宝宝', titleEn: 'Qinbaobao', desc: '成长记录与家庭相册', descEn: 'Growth journal and family album', url: 'https://www.qinbaobao.com', tags: ['parent', 'frequent'], color: '#ff9f43' },
            { id: 'p_par_babytree', title: '宝宝树', titleEn: 'Babytree', desc: '孕育知识与家长社区', descEn: 'Pregnancy and parenting community', url: 'https://www.babytree.com', tags: ['parent', 'frequent'], color: '#ff6b81' },
            { id: 'p_par_xhs', title: '小红书', titleEn: 'Xiaohongshu', desc: '育儿经验与好物分享', descEn: 'Parenting tips and product reviews', url: 'https://www.xiaohongshu.com', tags: ['parent', 'frequent'], color: '#ff2442' },
            { id: 'p_par_jd', title: '京东', titleEn: 'JD.com', desc: '奶粉尿裤与母婴用品', descEn: 'Baby supplies and essentials', url: 'https://www.jd.com', tags: ['parent', 'frequent'], color: '#e1251b' },
            { id: 'p_par_haodf', title: '好大夫在线', titleEn: 'Haodf', desc: '儿科医生咨询与就医参考', descEn: 'Pediatric consultation', url: 'https://www.haodf.com', tags: ['parent', 'frequent'], color: '#3aa394' },
            { id: 'p_par_cdc', title: '中国疾控中心', titleEn: 'China CDC', desc: '疫苗接种与传染病信息', descEn: 'Immunization and public health info', url: 'https://www.chinacdc.cn', tags: ['parent', 'frequent'], color: '#2b7cb3' },
            { id: 'p_par_who', title: 'WHO 儿童生长标准', titleEn: 'WHO Growth Standards', desc: '身高体重生长曲线参考', descEn: 'Child growth standards and charts', url: 'https://www.who.int/tools/child-growth-standards', tags: ['parent', 'frequent'], color: '#0093d3' },
            { id: 'p_par_cns', title: '中国营养学会', titleEn: 'Chinese Nutrition Society', desc: '膳食指南与营养建议', descEn: 'Dietary guidelines and nutrition', url: 'https://www.cnsoc.org', tags: ['parent', 'frequent'], color: '#52a447' },
            { id: 'p_par_zhihu', title: '知乎', titleEn: 'Zhihu', desc: '育儿问答与经验讨论', descEn: 'Parenting Q&A and discussions', url: 'https://www.zhihu.com', tags: ['parent', 'frequent'], color: '#0066ff' },
            { id: 'p_par_people', title: '人民网健康', titleEn: 'People Health', desc: '权威健康科普', descEn: 'Trusted health articles', url: 'https://health.people.com.cn', tags: ['parent', 'frequent'], color: '#c8362f' },
            { id: 'p_par_douban', title: '豆瓣读书', titleEn: 'Douban Books', desc: '绘本与亲子共读书单', descEn: 'Picture books and reading lists', url: 'https://book.douban.com', tags: ['parent', 'frequent'], color: '#409d69' }
          ]
        }
      ]
    }
  ]
};
