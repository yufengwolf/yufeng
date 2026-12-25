# 御风 Yufeng · 数字生活工作台

纯静态、零构建的个人数字生活工作台，可直接部署到 Cloudflare Pages / GitHub Pages，也能导出配置分享给别人改造。内置全网搜索（百度 / Google / Bing）、统一卡片池 + 多标签筛选 + 手动爱心「常访问」、自定义卡片与用途标签管理、JSON 导入导出、6 套配色主题、中英双语，以及跨站共享侧栏。

本仓库同时是**跨站左侧栏的唯一维护点**：`rail.css` + `rail.js` 集中管理侧栏与站点清单，其他外链站点通过远程引用使用同一份侧栏；主页以 `data-data-only` 引入 `rail.js`，只取数据不渲染侧栏。

## 页面结构

- 顶栏：品牌标识 + 导航 + 实时时钟 + 中英文切换 + 配色主题下拉
- Hero：双列布局（左侧主张，右侧座右铭）+ 极光/颗粒背景 + 顶部滚动进度条
- 搜索区：搜索引擎下拉切换（`Ctrl/Cmd+K` 聚焦，新标签打开），紧跟 Hero
- 站点区：标签栏固定顺序 `全部 → 常访问 → 用途标签`（单选筛选）+ 关键词搜索 +「布置空间」按钮 + 卡片网格
- 卡片：只保留名称与描述（图标、在线状态、外链提示/箭头、标签徽标均已移除）；卡片的 `color` 作为半透明背景色与边框微光，「布置空间」中可改色；点击卡片跳转链接，右上角爱心为独立点击区，点击只切换「常访问」标签、不跳转
- 关于区：主页介绍与特性标签 + 联系卡片
- 页脚：版权 + 回到顶部

## 内置子页面

- `2048/index.html`：极简 4096 网页版（详见 `2048/`）
- `certificate/index.html`：荣誉证书生成器（源自 H5.Examples `022.证书生成器.html`）；底图模板名取仓库图片文件名，现有 4 套为「蓝纹荣誉证书.jpg / 蓝金荣誉证书.png / 粉花荣誉证书.png / 红金奖状.png」，由 `templates.json` 登记；往仓库加图后把文件名加进 `templates.json`（或按 `certificate-<1..20>.jpg/.png` 命名）即自动出现，无需改代码，另支持「导入自定义底图」本地图片临时使用；获奖人与正文整体在标题与落款之间垂直居中，下边界贴近落款；支持 10 套文案场景下拉预设（公司正式 / 创意达人 / 情侣温柔 / 好朋友搭子 / 自律成长 / 居家劳模 / 佛系开心 / 情绪后盾 / 学习精进 / 损友捧场，选中即填正文与颁发机构，选后可任意修改，编辑后自动切回「自定义」）、自由输入获奖人/正文/机构/日期、实时 2× 高清预览、自动换行、右下角落款参照原版 022 的红色圆章（粗外圈 + 五角星 + 环形大字）直接盖在颁发机构/日期之上（机构与日期上下紧挨、右对齐，日期动态跟在最后一行机构之后，各模板按角花与花带整体平移避开装饰）、导出 PNG / PDF（纯前端生成、无第三方依赖）、一键 A4 横向打印；另支持「批量导入获奖人」（粘贴或导入 UTF-8/GBK 的 .txt，每行一名，单次最多 200 人）并打包下载 PNG/ZIP 或 PDF/ZIP

## 数据模型与扩展方式

所有卡片与标签顺序统一存在 `localStorage['yf-home-config']`（v6），刷新保留，导出/导入 JSON 完整携带：

```json
{
  "app": "yufeng-home", "v": 6,
  "heroTitle": { "zh": "⌈ {brand} ⌋ 的空间", "en": "⌈ {brand} ⌋'s Space" },
  "motto": { "zh": "心之所向，\n御风往之", "en": "Where the heart leads,\nYufeng follows." },
  "tags": ["开发", "娱乐", "学习", "办公", "运营", "其他"],
  "cards": [
    {
      "id": "own_2048", "title": "2048", "titleEn": "2048",
      "url": "./2048/index.html", "type": "internal", "status": "online",
      "color": "#E8B87D", "icon": "<svg path...>",
      "tags": ["常访问", "娱乐"]
    }
  ]
}
```

- `全部`：视图入口，不存进卡片 `tags`；无论卡片标签是否存在，全部卡片都显示。
- `常访问`：系统内置标签，存进卡片 `tags`，由卡片右上角爱心手动切换；点亮 = 标记常访问，灰色 = 未标记，点爱心不跳转链接。任何人拿到配置都可自由点爱心。
- `tags` 数组：用户自定义用途标签的顺序，可新增、改名、调整顺序、删除；改名或删除会同步更新所有卡片。一张卡片可绑定多个用途标签（如小红书同时标 `娱乐`、`运营`）。
- 预置规则：自研项目卡片默认带 `常访问`（爱心点亮），外部通用站点默认不带（爱心灰色）。
- 旧版 v4 配置导入时自动迁移（`categories` → 用途标签，`frequent` → `常访问`），并补回旧版固定渲染的内置站点卡片；v5 残缺配置（内置卡片丢失）刷新时也会自动补齐。

顶栏品牌是固定的行书图 `yufeng-mark.png`（由 `yufeng.png` 抠去背景得到），通过 CSS mask 随主题渐变着色，不参与配置。Hero 主标题与右侧座右铭可在「文案设置」页签编辑，也支持直接改 JSON；`heroTitle` 支持 `{brand}` 占位符（替换固定的「御风」/ `yufeng`），`motto` 支持 `\n` 或 `<br>` 换行；留空恢复默认。

## 预置数据来源

- `rail.js` 的 `SITES`：自研项目单一数据源，侧栏分类与主页预置卡片共用；新增/调整自研项目只改这里。`status: 'pending'` 的条目只在主页展示，不进侧栏；含 `home: true` 的入口不作为卡片。
- `defaults.js`：用途标签默认顺序 + 外部通用站点清单；自研项目由 `SITES` 自动生成并默认带上 `常访问`。

站内链接跳转时自动附带 `?lang=zh|en&theme=dark|light`，实现语言与明暗主题的跨站接力。

## 共享侧栏（外链仓库接入方式）

侧栏的样式、DOM 注入、用途入口与交互全部集中在本仓库的两个文件：

- `rail.css`：侧栏视觉、折叠宽度变量 `--rail-w`、移动端抽屉
- `rail.js`：注入侧栏 DOM、默认折叠与点任意入口展开、语言主题接力、当前站高亮

外链站只需两步：

```html
<!-- 放在 <head> -->
<link rel="stylesheet" href="https://yufeng-8x3.pages.dev/rail.css">
<script src="https://yufeng-8x3.pages.dev/rail.js" data-current="qr-art" defer></script>
```

宿主站职责（其余全部删除）：

1. `data-current` 填自己的 id：`yufeng` / `img-cropper` / `qr-art` / `raptorqr` / `flow-analyzer` / `astro-blog` 等。
2. 提供设计令牌：`--bg --surface --surface-hover --border --border-strong --text --text-soft --muted --grad-soft --accent --font-display`（各站已具备）。
3. 页面内容用 `padding-left: var(--rail-w)` 给侧栏留位（`rail.css` 已处理 body；若宿主 CSS 另设了 body padding 需移除）。
4. 删掉本地的侧栏 HTML 骨架、`SITES` 清单、折叠/抽屉/接力 JS 与 `.rail-*` 样式副本。

侧栏只渲染「品牌 + 一句整体介绍 + 4 个用途入口（开发 / 娱乐 / 学习 / 办公）」，具体站点由主页按 `?tag=<用途标签>` 过滤展示。清单、文案、交互变更只改本仓库的 `rail.js` / `rail.css`，推送后所有外链站自动生效。注意：跨域 `<script>` / `<link>` 不受 CORS 限制；浏览器可能有缓存，强刷或用带版本号的 URL 可立即看到更新。

## 中英文切换

右上角 `EN / 中` 按钮切换整站语言，选择会记住。界面文案集中在 `index.html` 脚本顶部的 `I18N` 对象（`zh` / `en` 两组），卡片文案写在 `rail.js` 与 `defaults.js` 里；用途标签名称保持自定义原样。地址栏带 `?lang=en` 时优先采用并记入本地。

## 主题与配色

右上角按钮打开配色菜单：`dark` 暗夜紫、`light` 极简白、`solar` 琥珀暖阳、`mint` 青瓷薄荷、`ocean` 深海蔚蓝、`rose` 樱粉暮色，选择会记住并同步地址栏 `theme-color`。外链与共享侧栏只接收 `dark|light` 明暗基调（`data-theme-mode`），避免外站收到不认识的配色名。配色集中在 `:root` 与各 `[data-theme="..."]` 的 CSS 变量里。

## 部署到 Cloudflare Pages

1. 把 `yufeng` 目录推送到 GitHub 仓库。
2. Cloudflare 控制台 → **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**。
3. 选仓库；构建命令留空，构建输出目录填 `.`。
4. 部署。之后更新 `index.html` / `rail.js` / `defaults.js` 并推送，Pages 自动重新部署。

主页无后端、数据库或环境变量依赖；个人配置只存在浏览器本地。
