/* =========================================================
   人设预制包（window.YF_HOME_PRESETS）
   每个人设是一组「常用站点 + 专属标签」，可多选叠加；
   用户自己的卡片独立保存在 yf-home-config，永久保留不受影响。
   扩展人设：往 personas 追加一项，并在 categories 里登记标签即可。
   字段：id / name / nameEn / icon / desc / descEn / tag / cards
   cards: { id, title, titleEn, desc, descEn, url, tags, color }
   ========================================================= */
window.YF_HOME_PRESETS = {
  categories: [
    { id: 'work',    zh: '办公协作', en: 'Work' },
    { id: 'dev',     zh: '开发资源', en: 'Dev' },
    { id: 'medical', zh: '医学资源', en: 'Medical' },
    { id: 'ops',     zh: '运维监控', en: 'Ops' },
    { id: 'parent',  zh: '育儿亲子', en: 'Parenting' }
  ],
  personas: [
    {
      id: 'worker', name: '打工人', nameEn: 'Office Worker', icon: '💼',
      desc: '协作文档、沟通审批与职场效率', descEn: 'Docs, messaging and everyday work',
      tag: 'work',
      cards: [
        { id: 'p_worker_docs', title: '腾讯文档', titleEn: 'Tencent Docs', desc: '多人在线协作文档与表格', descEn: 'Collaborative docs and sheets', url: 'https://docs.qq.com', tags: ['work', 'frequent'], color: '#4e6ef2' },
        { id: 'p_worker_feishu', title: '飞书', titleEn: 'Feishu', desc: '即时沟通、日历与协同办公', descEn: 'Chat, calendar and team workspace', url: 'https://www.feishu.cn', tags: ['work', 'frequent'], color: '#3370ff' },
        { id: 'p_worker_wecom', title: '企业微信', titleEn: 'WeCom', desc: '企业沟通与客户联系', descEn: 'Enterprise messaging and CRM', url: 'https://work.weixin.qq.com', tags: ['work', 'frequent'], color: '#2e8fff' },
        { id: 'p_worker_dingtalk', title: '钉钉', titleEn: 'DingTalk', desc: '考勤审批与团队协同', descEn: 'Attendance, approvals and workflow', url: 'https://www.dingtalk.com', tags: ['work', 'frequent'], color: '#0089ff' },
        { id: 'p_worker_tapd', title: 'TAPD', titleEn: 'TAPD', desc: '需求、迭代与项目管理', descEn: 'Agile requirements and project tracking', url: 'https://www.tapd.cn', tags: ['work', 'frequent'], color: '#0066ff' },
        { id: 'p_worker_mail', title: 'QQ邮箱', titleEn: 'QQ Mail', desc: '日常邮件收发', descEn: 'Everyday email', url: 'https://mail.qq.com', tags: ['work', 'frequent'], color: '#f2a25c' },
        { id: 'p_worker_shimo', title: '石墨文档', titleEn: 'Shimo', desc: '轻量云端文档与协作', descEn: 'Lightweight cloud documents', url: 'https://shimo.im', tags: ['work', 'frequent'], color: '#5b8ff9' },
        { id: 'p_worker_kdocs', title: '金山文档', titleEn: 'WPS Docs', desc: '在线表格、文档与演示', descEn: 'Online sheets, docs and slides', url: 'https://www.kdocs.cn', tags: ['work', 'frequent'], color: '#ef6c4d' },
        { id: 'p_worker_processon', title: 'ProcessOn', titleEn: 'ProcessOn', desc: '流程图与思维导图', descEn: 'Flowcharts and mind maps', url: 'https://www.processon.com', tags: ['work', 'frequent'], color: '#7c6cf0' },
        { id: 'p_worker_gsxt', title: '企业信用信息公示', titleEn: 'Company Registry', desc: '企业工商与资质查询', descEn: 'Business registration lookup', url: 'https://www.gsxt.gov.cn', tags: ['work', 'frequent'], color: '#3b82f6' },
        { id: 'p_worker_tax', title: '个人所得税', titleEn: 'Individual Tax', desc: '个税申报与专项附加扣除', descEn: 'Tax filing and deductions', url: 'https://etax.chinatax.gov.cn', tags: ['work', 'frequent'], color: '#e09145' },
        { id: 'p_worker_boss', title: 'BOSS直聘', titleEn: 'BOSS Zhipin', desc: '求职招聘与薪资参考', descEn: 'Job search and salary insights', url: 'https://www.zhipin.com', tags: ['work', 'frequent'], color: '#00bebd' }
      ]
    },
    {
      id: 'indie-dev', name: '独立开发者', nameEn: 'Indie Dev', icon: '🛠',
      desc: '托管部署、后端服务与设计开发文档', descEn: 'Hosting, backends and dev resources',
      tag: 'dev',
      cards: [
        { id: 'p_dev_github', title: 'GitHub', titleEn: 'GitHub', desc: '代码托管与开源社区', descEn: 'Code hosting and open source', url: 'https://github.com', tags: ['dev', 'frequent'], color: '#6e7681' },
        { id: 'p_dev_cf', title: 'Cloudflare', titleEn: 'Cloudflare', desc: '域名、Pages 与 CDN 管理', descEn: 'Domains, Pages and CDN', url: 'https://dash.cloudflare.com', tags: ['dev', 'frequent'], color: '#f38020' },
        { id: 'p_dev_vercel', title: 'Vercel', titleEn: 'Vercel', desc: '前端部署与预览环境', descEn: 'Frontend deploys and previews', url: 'https://vercel.com', tags: ['dev', 'frequent'], color: '#111111' },
        { id: 'p_dev_appwrite', title: 'Appwrite', titleEn: 'Appwrite', desc: '开源后端、认证与云数据库', descEn: 'Open-source backend and database', url: 'https://cloud.appwrite.io', tags: ['dev', 'frequent'], color: '#fd366e' },
        { id: 'p_dev_supabase', title: 'Supabase', titleEn: 'Supabase', desc: 'Postgres 后端与实时订阅', descEn: 'Postgres backend and realtime', url: 'https://supabase.com', tags: ['dev', 'frequent'], color: '#3ecf8e' },
        { id: 'p_dev_stripe', title: 'Stripe', titleEn: 'Stripe', desc: '收款、订阅与支付管理', descEn: 'Payments and subscriptions', url: 'https://dashboard.stripe.com', tags: ['dev', 'frequent'], color: '#635bff' },
        { id: 'p_dev_figma', title: 'Figma', titleEn: 'Figma', desc: '界面设计与交互原型', descEn: 'UI design and prototyping', url: 'https://www.figma.com', tags: ['dev', 'frequent'], color: '#a259ff' },
        { id: 'p_dev_mdn', title: 'MDN Web Docs', titleEn: 'MDN Web Docs', desc: 'Web 标准与 API 文档', descEn: 'Web standards and API docs', url: 'https://developer.mozilla.org', tags: ['dev', 'frequent'], color: '#3b82f6' },
        { id: 'p_dev_so', title: 'Stack Overflow', titleEn: 'Stack Overflow', desc: '开发问答与排错', descEn: 'Developer Q&A', url: 'https://stackoverflow.com', tags: ['dev', 'frequent'], color: '#f48024' },
        { id: 'p_dev_ph', title: 'Product Hunt', titleEn: 'Product Hunt', desc: '新品发布与产品发现', descEn: 'Product launches and discovery', url: 'https://www.producthunt.com', tags: ['dev', 'frequent'], color: '#da552f' },
        { id: 'p_dev_hn', title: 'Hacker News', titleEn: 'Hacker News', desc: '技术与创业资讯', descEn: 'Tech and startup news', url: 'https://news.ycombinator.com', tags: ['dev', 'frequent'], color: '#ff6600' },
        { id: 'p_dev_npm', title: 'npm', titleEn: 'npm', desc: 'JavaScript 包检索', descEn: 'JavaScript package registry', url: 'https://www.npmjs.com', tags: ['dev', 'frequent'], color: '#cb3837' }
      ]
    },
    {
      id: 'doctor', name: '医生', nameEn: 'Doctor', icon: '🩺',
      desc: '临床指南、文献检索与用药资讯', descEn: 'Guidelines, literature and clinical info',
      tag: 'medical',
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
    },
    {
      id: 'ops', name: '运维', nameEn: 'Ops / SRE', icon: '⚙️',
      desc: '云控制台、监控告警与 CI/CD', descEn: 'Cloud consoles, monitoring and CI/CD',
      tag: 'ops',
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
    },
    {
      id: 'parent', name: '奶爸奶妈', nameEn: 'Parent', icon: '🍼',
      desc: '育儿科普、成长记录与儿科问诊', descEn: 'Parenting guides, growth and pediatrics',
      tag: 'parent',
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
};
