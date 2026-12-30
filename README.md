# 御风 Yufeng · 数字生活工作台

纯静态、零构建的个人数字生活工作台，可直接部署到 Cloudflare Pages / GitHub Pages，也能导出配置分享给别人改造。内置全网搜索（百度 / Google / Bing）、「作品 / 导航」双视图（作品来自共享侧栏的 `SITES`，外链导航书签独立维护）、导航多标签筛选 + 手动爱心「常访问」、自定义导航卡片与标签管理、内置书签隐藏/恢复、JSON 导入导出、6 套配色主题、中英双语，以及跨站共享侧栏。

本仓库同时是**跨站左侧栏的唯一维护点**：`rail.css` + `rail.js` 集中管理侧栏与站点清单，其他外链站点通过远程引用使用同一份侧栏；主页以 `data-data-only` 引入 `rail.js`，只取数据不渲染侧栏。

## 页面结构

- 顶栏：品牌标识 + 导航 + 实时时钟 + 中英文切换 + 配色主题下拉
- Hero：双列布局（左侧主张，右侧座右铭）+ 极光/颗粒背景 + 顶部滚动进度条
- 搜索区：搜索引擎下拉切换（`Ctrl/Cmd+K` 聚焦，新标签打开），紧跟 Hero
- 作品与导航区：默认落地「作品」视图，「作品 / 导航」分段切换置顶于区块右侧并显示各自数量；支持 URL `?view=nav` 直达导航视图、`?tool=<作品 id>` 自动切到作品视图并滚动高亮对应卡片
  - **作品视图**（`kind=work`）：只展示 `rail.js` 的 `SITES` 自研作品（含 `pending` 待上线卡片，带「待上线」角标且不可点）；标签栏来自 `SITES` 的 `tags`，只读、独立于导航标签，无爱心、无卡片管理、无增删改入口；自研作品链接自动附带 `lang/theme` 接力参数
  - **导航视图**（`kind=nav` 内置外链 + `kind=custom` 自定义卡片）：标签栏固定顺序 `全部 → 常访问 → 可编辑导航标签 → 其他（固定末尾）→ +标签 → +管理`（单选筛选）+ 关键词搜索 +「站点设置」按钮 + 卡片网格
- 导航标签管理：`+标签` 内联输入名字即新增（插在「其他」之前）；`+管理` 进入标签管理模式，拖动标签换位置、双击文字改名、点 `×` 直接删除（无二次确认）；仅 `全部` / `常访问` 固定最前、`其他` 固定末尾不可改，其余内置标签（开发/娱乐/学习/办公/运营）与自建标签均可改名/删除；删除后受影响的导航卡片自动补「其他」兜底、卡片本身不删；导航标签改名/删除不会影响作品视图及作品标签
- 站点设置弹窗：只含「文案设置」与「导入 / 导出」两个页签；文案设置打开即填入当前默认值（主标题 `⌈ {brand} ⌋ 的空间`、`⌈ {brand} ⌋'s Space`，座右铭「心之所向，御风往之」/ 英文版），可直接修改，留空恢复默认；导入导出只涉及文案、导航标签、导航卡片与隐藏状态
- 卡片：只保留名称与描述（图标、外链提示/箭头、标签徽标均已移除）；卡片的 `color` 作为半透明背景色与边框微光；点击卡片跳转链接。导航卡片的右上角爱心为独立点击区，点击只切换「常访问」标签、不跳转；作品卡片没有爱心
- 导航卡片网格末尾两张操作卡：`+ 添加导航` 弹窗填表新增自定义卡片（自动带当前标签页标签，「全部」不带、「常访问」带「常访问」，可额外多选）；`+ 管理卡片` 进入卡片管理模式，右上角显示「编辑」、点卡片进编辑弹窗、支持拖拽排序。内置导航卡片（`ext_*`）文本只读且不可删除，但编辑弹窗内可勾选「在导航视图中隐藏这个书签」；隐藏后普通导航视图不显示，管理模式中仍以半透明「已隐藏」卡片展示，点开取消勾选即可恢复。自定义卡片（`c_*`）可改可删
- 关于区：主页介绍与特性标签 + 联系卡片
- 页脚：版权 + 回到顶部

## 内置子页面

- `2048/index.html`：极简 4096 网页版（详见 `2048/`）
- `certificate/index.html`：荣誉证书生成器（源自 H5.Examples `022.证书生成器.html`）；底图模板名取仓库图片文件名，现有 4 套为「蓝纹荣誉证书.jpg / 蓝金荣誉证书.png / 粉花荣誉证书.png / 红金奖状.png」，由 `templates.json` 登记；往仓库加图后把文件名加进 `templates.json`（或按 `certificate-<6..20>.jpg/.png` 命名；1..5 为已改名旧编号，避开 CDN 旧缓存）即自动出现，无需改代码；自动发现会校验 `content-type` 为图片，避免 CF Pages 的 200 HTML 兜底页被误判成模板，另支持「导入自定义底图」本地图片临时使用；获奖人与正文整体在标题与落款之间垂直居中，下边界贴近落款；支持 10 套文案场景下拉预设（公司正式 / 创意达人 / 情侣温柔 / 好朋友搭子 / 自律成长 / 居家劳模 / 佛系开心 / 情绪后盾 / 学习精进 / 损友捧场，选中即填正文与颁发机构，选后可任意修改，编辑后自动切回「自定义」）、自由输入获奖人/正文/机构/日期、实时 2× 高清预览、自动换行、右下角落款参照原版 022 的红色圆章（粗外圈 + 五角星 + 环形大字）直接盖在颁发机构/日期之上（机构与日期上下紧挨、右对齐，日期动态跟在最后一行机构之后，各模板按角花与花带整体平移避开装饰）、导出 PNG / PDF（纯前端生成、无第三方依赖）、一键 A4 横向打印；另支持「批量生成」勾选（与「显示红色印章」并列，勾选后展开名单编辑框并替换下方 3 个按钮为批量操作：批量 PNG ZIP / 批量 PDF ZIP / 一键打印全部 / 合并下载单文件多页 PDF；名单可粘贴或导入 UTF-8/GBK 的 .txt，每行一名，单次最多 200 人，一键打印把所有证书合并成多页同一次打印任务）

## 主页文件结构

主页已按「结构 / 样式 / 数据 / 状态 / 界面」拆分为静态文件，`index.html` 只保留语义化 DOM 骨架与脚本引入顺序：

- `index.html`：页面结构与弹窗骨架
- `home.css`：主页全部样式（主题变量、布局、双视图、卡片与弹窗、响应式）
- `home-data.js`：中英文文案 `YF_HOME_I18N`、配色主题 `YF_HOME_THEMES`、搜索引擎 `YF_HOME_ENGINES`
- `home-store.js`：数据层 `YFStore`（localStorage 读写、旧配置迁移、作品派生、导航标签/卡片/隐藏状态/文案的增删改与导入导出）
- `home-app.js`：界面层（双视图渲染、筛选与搜索、标签/卡片管理、弹窗、主题语言、时钟与滚动交互）
- `rail.js` / `defaults.js` / `common.js`：跨站侧栏与作品数据、导航预置数据、语言主题接力

## 数据模型与扩展方式

导航相关配置统一存在 `localStorage['yf-home-config']`（v7），刷新保留，导出/导入 JSON 完整携带；自研作品本身不写入本地配置，而是每次从 `rail.js` 的 `SITES` 实时派生：

```json
{
  "app": "yufeng-home", "v": 7,
  "heroTitle": { "zh": "⌈ {brand} ⌋ 的空间", "en": "⌈ {brand} ⌋'s Space" },
  "motto": { "zh": "心之所向，\n御风往之", "en": "Where the heart leads,\nYufeng follows." },
  "tags": ["开发", "娱乐", "学习", "办公", "运营", "其他"],
  "tagIds": { "开发": "dev", "娱乐": "fun", "学习": "learn", "办公": "work", "运营": "ops", "其他": "other" },
  "hiddenBuiltin": ["ext_github"],
  "cards": [
    {
      "id": "ext_github", "kind": "nav",
      "title": "GitHub", "titleEn": "GitHub",
      "url": "https://github.com", "type": "external", "status": "online",
      "color": "#6e7681", "icon": "<svg path...>",
      "tags": ["开发"]
    },
    {
      "id": "c_xxx", "kind": "custom",
      "title": "我的导航", "titleEn": "My Bookmark",
      "url": "https://example.com", "type": "external", "status": "online",
      "color": "#a78bfa", "icon": "<svg path...>",
      "tags": ["办公"]
    }
  ]
}
```

- 卡片 `kind` 明确区分三类：`work`（自研作品，由 `SITES` 派生，不入库）、`nav`（`defaults.js` 的内置外链书签）、`custom`（用户在导航视图新建的自定义卡片）。DOM 上对应 `data-kind` 与 `.is-work / .is-nav / .is-custom`。
- 作品视图：`rail.js` 的 `SITES` 中除 `home: true` 外的全部条目（含 `pending`）都会渲染为 `kind=work` 卡片；作品标签来自每个站点的 `tags`，只读且独立于 `tags` / `tagIds`，导航标签改名或删除不会波及作品。作品标签筛选仅在前端按显示名过滤，不写入 URL `?tag=`。
- `hiddenBuiltin` 数组：被隐藏的内置导航书签 id 列表。隐藏只影响普通导航视图，卡片仍保留在 `cards` 中；在导航视图「管理卡片」模式下仍会展示（半透明 +「已隐藏」角标），点开取消勾选即可恢复。作品卡片不可隐藏。
- `全部`：视图入口，不存进卡片 `tags`；无论卡片标签是否存在，全部卡片都显示。
- `常访问`：导航视图的系统内置标签，存进导航卡片 `tags`，由卡片右上角爱心手动切换；点亮 = 标记常访问，灰色 = 未标记，点爱心不跳转链接。作品卡片不参与「常访问」。
- `tagIds` 对象：导航标签名 → 稳定 id 映射，仅供 URL `?tag=` 与跨站链接使用。标签改名时 id 不变、旧链接继续有效；新增标签按名字哈希生成、删除标签同步移除。旧配置缺失 `tagIds` 时自动补齐（内置标签用 dev/fun/learn/work/ops/other，其余按名字哈希）；`?tag=` 仍兼容旧的显示名链接，`常访问` 对应 `fav`。
- `tags` 数组：导航标签顺序，可新增、改名、调整顺序、删除；一张导航卡片可绑定多个标签（如小红书同时标 `娱乐`、`运营`）。`其他` 固定末尾且不可删改，其余标签（含默认内置的开发/娱乐/学习/办公/运营）均可在 `+管理` 下拖动排序、双击改名、点 `×` 删除；删除标签时受影响导航卡片补「其他」兜底。`state.cards` 数组顺序即导航卡片排序，拖拽会写回该顺序。
- 预置规则：内置导航书签默认不带「常访问」（爱心灰色）；自研作品不再使用爱心与导航标签，其展示、标签与待上线状态全部以 `rail.js` 的 `SITES` 为准。
- 旧配置迁移：v4 配置（`categories` → 导航标签，`frequent` → `常访问`）与 v5 残缺配置继续兼容；v6 → v7 时自动移除曾持久化的 `own_*` 作品卡片（作品改由 `SITES` 实时派生，不会重复或丢失），保留用户的导航自定义卡片、标签、文案与隐藏状态，并在加载时立即写回 v7 结构。

顶栏品牌是固定的行书图 `yufeng-mark.png`（由 `yufeng.png` 抠去背景得到），通过 CSS mask 随主题渐变着色，不参与配置。Hero 主标题与右侧座右铭可在「文案设置」页签编辑，也支持直接改 JSON；`heroTitle` 支持 `{brand}` 占位符（替换固定的「御风」/ `yufeng`），`motto` 支持 `\n` 或 `<br>` 换行；留空恢复默认。

## 预置数据来源

- `rail.js` 的 `SITES`：自研作品单一数据源，侧栏发现作品与主页「作品」视图共用；新增/调整自研项目、作品标签与待上线状态只改这里。主页作品视图会渲染全部 `home !== true` 的条目（含 `pending`），每个条目的 `tags` 直接成为作品筛选标签；在线作品（`status !== 'pending'` 且有 `url`）自动进入侧栏随机作品池，每 15 秒随机轮换展示 3 个（尽量避免与上一轮相同）；含 `home: true` 的入口不作为作品卡片。
- `defaults.js`：导航标签默认顺序 + 内置外链导航书签清单（`kind: 'nav'`）；作品不再由 defaults.js 生成，也不预设「常访问」。

站内链接跳转时自动附带 `?lang=zh|en&theme=dark|light`，实现语言与明暗主题的跨站接力。

## 共享侧栏（外链仓库接入方式）

侧栏的样式、DOM 注入、作品入口与交互全部集中在本仓库的两个文件：

- `rail.css`：侧栏视觉、折叠宽度变量 `--rail-w`、移动端抽屉
- `rail.js`：注入侧栏 DOM、默认展开（手动收起后记忆）、语言主题接力、当前站高亮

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

侧栏渲染「行书品牌（`yufeng-mark.png`，CSS mask 随宿主 `--grad` 着色）+ 一句定位 + 主按钮『全部作品』（带在线作品数，进主页作品视图）+ 发现作品（从 `SITES` 在线作品池每 15 秒随机轮换 3 个，带图标、名称与一句说明）」，不再固定展示抽象分类。发现作品链接到主页 `?tool=<id>`，主页会自动切到「作品」视图、滚动并高亮对应卡片（`?view=nav&tag=<稳定导航标签 id>` 负责直达导航视图的标签筛选）。清单、文案、交互变更只改本仓库的 `rail.js` / `rail.css`，推送后所有外链站自动生效。注意：跨域 `<script>` / `<link>` 不受 CORS 限制；浏览器可能有缓存，强刷或用带版本号的 URL 可立即看到更新。

## 公共脚本 common.js

站内页面共用的语言 / 主题接力逻辑集中在根目录 `common.js`（暴露 `window.YufengCommon`）：

- 语言：`resolveLang()` / `saveLang()` 统一「`?lang=` 优先 → `localStorage['yf-lang']` → 默认 `zh`」并持久化
- 主题：`themeMode(id)` / `resolveThemeMode(param, fallback)` 统一主页 6 套配色 id → `dark|light` 映射；证书页无 `?theme=` 时回退读 `yf-theme`
- 接力：`relayUrl(base, opts)` 剥离已有 `lang/theme` 后拼接，保留 hash
- 文案：`applyI18n(dict, lang, opts)` 统一绑定 `data-i18n*` 属性、`html lang`、标题与描述；`t(dict, lang, key, vars)` 支持 `{var}` 插值

`index.html`、`certificate/index.html`、`2048/i18n.js` 共用它（2048 只接入语言，不接入主题，仍用自身 7 套主题）；`rail.js` 因被外链站单独远程引用，保持自包含不依赖 `common.js`。

## 中英文切换

右上角 `EN / 中` 按钮切换整站语言，选择会记住。界面文案集中在 `home-data.js` 的 `YF_HOME_I18N` 对象（`zh` / `en` 两组），配色主题与搜索引擎清单也在同文件；作品文案写在 `rail.js` 的 `SITES` 里，导航书签文案写在 `defaults.js` 与本地自定义卡片里；导航标签名称保持自定义原样。地址栏带 `?lang=en` 时优先采用并记入本地。

## 主题与配色

右上角按钮打开配色菜单：`dark` 暗夜紫、`light` 极简白、`solar` 琥珀暖阳、`mint` 青瓷薄荷、`ocean` 深海蔚蓝、`rose` 樱粉暮色，选择会记住并同步地址栏 `theme-color`。外链与共享侧栏只接收 `dark|light` 明暗基调（`data-theme-mode`），避免外站收到不认识的配色名。配色集中在 `:root` 与各 `[data-theme="..."]` 的 CSS 变量里。

## 部署到 Cloudflare Pages

1. 把 `yufeng` 目录推送到 GitHub 仓库。
2. Cloudflare 控制台 → **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**。
3. 选仓库；构建命令留空，构建输出目录填 `.`。
4. 部署。之后更新 `index.html` / `home.css` / `home-data.js` / `home-store.js` / `home-app.js` / `rail.js` / `defaults.js` 并推送，Pages 自动重新部署。

主页无后端、数据库或环境变量依赖；个人配置只存在浏览器本地。
