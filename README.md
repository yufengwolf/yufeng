# 御风 · 个人作品集

纯静态个人站，零构建，可直接部署到 Cloudflare Pages / GitHub Pages。主页由根目录 `index.html` 管理项目列表；简单工具可放在仓库内自己的目录中用相对路径引用，复杂或独立部署的项目（如艺术二维码生成器）则直接外链其 Cloudflare Pages 网址。暗色主题并内置亮/暗切换。

本仓库同时是**跨站左侧栏的唯一维护点**：`rail.css` + `rail.js` + 5 项站点清单都在这里，其他外链仓库通过远程引用使用同一份侧栏，不再各自维护副本。

## 页面结构

- 顶栏：品牌标识 + 导航 + 中英文切换 + 主题切换（均记忆到 `localStorage`，主题色同步地址栏 `theme-color`）
- Hero：个人主张 + 「CURRENTLY」侧栏 + 极光/颗粒背景 + 顶部滚动进度条
- 作品区：标题右侧实时显示可见数量；分类筛选（全部 / 工具 / 作品 / 关于）+ 关键词搜索（标题、简介、标签）+ 卡片网格
- 关于区：自我介绍 + 标签 + 联系方式卡片
- 页脚：版权 + 回到顶部

## 新增一个作品（扩展方式）

打开 `index.html`，找到脚本顶部的 `PROJECTS` 数组，往里加一条对象即可：

```js
{
  title: "作品名称",
  category: "工具",          // 工具 / 作品 / 关于
  status: "online",          // online 在线 / pending 待上线
  type: "external",          // internal 站内页面（放本仓库）/ external 独立部署外链
  url: "https://xxx.pages.dev/", // 外部链接或仓库内相对路径；留空则不跳转
  desc: "一句话简介。",
  tags: "搜索关键词 空格分隔",
  en: { title: "Work name", desc: "One-line intro.", tags: "search keywords" }, // 英文文案
  color: "#7C9CFF",          // 图标主题色
  icon: '<rect x="3.5" y="5" width="17" height="14" rx="2"></rect>' // 24x24 内联 SVG 路径
}
```

卡片会自动渲染、参与筛选与搜索（中英文索引都会参与，搜索范围为标题、简介和 `tags`），无需改任何 HTML 结构。有 `url` 的作品整张卡片可点击跳转（新标签页），无 `url` 的显示 `Soon` 且不可点击。仓库内的简单工具可用相对路径，例如 `tools/xxx/index.html`；复杂或独立部署的项目（如艺术二维码生成器）则填 Cloudflare Pages 完整网址。

`type` 决定卡片底部的小标签：`internal` 显示「站内」，`external` 显示「外链」（随语言切换）。外链跳转时会自动附带 `?lang=zh|en&theme=dark|light`，目标站启动时优先读取这两个参数并写入 `localStorage`，实现语言与主题的跨站接力。

## 共享侧栏（外链仓库接入方式）

侧栏的样式、DOM 注入、站点清单与交互全部集中在本仓库的两个文件：

- `rail.css`：侧栏视觉、折叠宽度变量 `--rail-w`、移动端抽屉
- `rail.js`：注入侧栏 DOM、渲染 5 项清单、折叠/抽屉、语言主题接力、当前站高亮

外链站只需两步：

```html
<!-- 放在 <head> -->
<link rel="stylesheet" href="https://yufeng-8x3.pages.dev/rail.css">
<script src="https://yufeng-8x3.pages.dev/rail.js" data-current="qr-art" defer></script>
```

宿主站职责（其余全部删除）：

1. `data-current` 填自己的 id：`yufeng` / `img-cropper` / `qr-art` / `raptorqr` / `astro-blog`。
2. 提供设计令牌：`--bg --surface --surface-hover --border --border-strong --text --text-soft --muted --grad-soft --accent --font-display`（各站已具备）。
3. 页面内容用 `padding-left: var(--rail-w)` 给侧栏留位（`rail.css` 已处理 body；若宿主 CSS 另设了 body padding 需移除）。
4. 删掉本地的侧栏 HTML 骨架、`SITES` 清单、折叠/抽屉/接力 JS 与 `.rail-*` 样式副本。

清单、文案、交互变更只改本仓库的 `rail.js` / `rail.css`，推送后所有外链站自动生效。注意：跨域 `<script>` / `<link>` 不受 CORS 限制；浏览器可能有缓存，强刷或用带版本号的 URL 可立即看到更新。

## 中英文切换

右上角 `EN / 中` 按钮切换整站语言，选择会记住。界面文案集中在脚本顶部的 `I18N` 对象（`zh` / `en` 两组），卡片文案写在各项目的 `en` 字段里；切换时会同步更新页面标题、描述和 `<html lang>`。若地址栏带有 `?lang=en`（来自其他站点的跳转），会优先采用该语言并记入本地。

艺术二维码生成器（独立仓库部署）位于 https://qr-art.pages.dev/ ，支持背景图融合、动态 GIF、Logo 叠加与中英双语，可下载 PNG/GIF。建议二维码只存链接，内容越短越易扫；低对比度或图案较密时会提示扫码风险，导出后最好用手机实扫确认。

## 主题与配色

- 默认暗色；右上角按钮可切换亮色，选择会记住。
- 配色集中在 `:root` 与 `[data-theme="light"]` 的 CSS 变量里，改 `--accent` / `--grad` 即可换主色。

## 部署到 Cloudflare Pages

1. 把 `yufeng` 目录推送到 GitHub 仓库。
2. Cloudflare 控制台 → **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**。
3. 选仓库；构建命令留空，构建输出目录填 `.`。
4. 部署。之后更新 `index.html` 并推送，Pages 自动重新部署。

主页无后端、数据库或环境变量依赖。
