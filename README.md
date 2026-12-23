# 御风 Yufeng · 数字生活工作台

纯静态、零构建的个人数字生活工作台，可直接部署到 Cloudflare Pages / GitHub Pages，也能导出配置分享给别人改造。内置全网搜索（百度 / Google / Bing）、人设预制包多选、自定义卡片与 JSON 导入导出、6 套配色主题、中英双语，以及跨站共享侧栏。

本仓库同时是**跨站左侧栏的唯一维护点**：`rail.css` + `rail.js` 集中管理侧栏与站点清单，其他外链站点通过远程引用使用同一份侧栏；主页以 `data-data-only` 引入 `rail.js`，只取数据不渲染侧栏。

## 页面结构

- 顶栏：品牌标识 + 导航 + 中英文切换 + 配色主题下拉（均记忆到 `localStorage`，主题色同步地址栏 `theme-color`）
- Hero：单列居中主张 + 极光/颗粒背景 + 顶部滚动进度条
- 搜索区：搜索引擎下拉切换（`Ctrl/Cmd+K` 聚焦，新标签打开）+ 人设预制包 chips（多选叠加）
- 站点区：标题右侧实时显示可见数量；分类筛选 + 关键词搜索（中英文索引）+ 紧凑卡片网格
- 关于区：主页介绍与特性标签 + 联系卡片
- 页脚：版权 + 回到顶部

## 站点清单与扩展方式

站点数据只有一份，在 `rail.js` 的 `SITES` 数组里，主页与侧栏共用：

```js
{
  id: 'my-tool', zh: '我的工具', en: 'My Tool',
  url: 'https://xxx.pages.dev/', // 站内相对路径或外链；留空显示 Soon 且不可点击
  type: 'external',              // internal 站内 / external 外链
  status: 'online',              // online / pending
  tags: ['tool', 'demo'],        // 可多值，对应筛选分类
  color: '#7C9CFF', icon: '<rect x="3.5" y="5" width="17" height="14" rx="2"></rect>',
  descZh: '一句话简介', descEn: 'One-line intro'
}
```

`status: 'pending'` 的条目只在主页展示，不进入侧栏；含 `home: true` 的「全部站点」入口不作为卡片显示。有 `url` 的卡片整张可点击（新标签页）；站内链接跳转时自动附带 `?lang=zh|en&theme=dark|light`，实现语言与明暗主题的跨站接力。

个人自用卡片无需改代码：点工具栏「自定义」添加，或导入/导出 `yufeng-home-config.json` 在多设备同步、分享给别人改造。个人卡片优先级高于人设卡片，永久保留。

## 共享侧栏（外链仓库接入方式）

侧栏的样式、DOM 注入、分类入口与交互全部集中在本仓库的两个文件：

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

侧栏只渲染「品牌 + 一句整体介绍 + 4 个分类入口」，具体站点由主页按 `?tag=` 过滤展示。清单、文案、交互变更只改本仓库的 `rail.js` / `rail.css`，推送后所有外链站自动生效。注意：跨域 `<script>` / `<link>` 不受 CORS 限制；浏览器可能有缓存，强刷或用带版本号的 URL 可立即看到更新。

## 中英文切换

右上角 `EN / 中` 按钮切换整站语言，选择会记住。界面文案集中在 `index.html` 脚本顶部的 `I18N` 对象（`zh` / `en` 两组），卡片文案写在 `rail.js` 的 `en` / `descEn` 字段里；切换时会同步更新页面标题、描述、`<html lang>` 与主题菜单。地址栏带 `?lang=en` 时优先采用并记入本地。

## 主题与配色

右上角按钮打开配色菜单：`dark` 暗夜紫、`light` 极简白、`solar` 琥珀暖阳、`mint` 青瓷薄荷、`ocean` 深海蔚蓝、`rose` 樱粉暮色，选择会记住并同步地址栏 `theme-color`。外链与共享侧栏只接收 `dark|light` 明暗基调（`data-theme-mode`），避免外站收到不认识的配色名。配色集中在 `:root` 与各 `[data-theme="..."]` 的 CSS 变量里。

## 部署到 Cloudflare Pages

1. 把 `yufeng` 目录推送到 GitHub 仓库。
2. Cloudflare 控制台 → **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**。
3. 选仓库；构建命令留空，构建输出目录填 `.`。
4. 部署。之后更新 `index.html` / `rail.js` 并推送，Pages 自动重新部署。

主页无后端、数据库或环境变量依赖；个人配置只存在浏览器本地。
