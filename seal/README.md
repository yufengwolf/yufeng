# 在线印章生成器

纯前端的中文印章生成工具：**圆形公章 / 椭圆公章 / 个人私章**，浏览器本地 Canvas 绘制，一键导出透明背景 PNG。零依赖、零构建，可直接部署到 Cloudflare Pages、GitHub Pages 等任意静态托管。

## 功能

- **圆形公章**：上弧主文字、下弧副文字、中心文字（支持多行）、抬头文字；外圈、内边线圈、内环线独立配置
- **椭圆公章**：弧形文字按椭圆弧长均分排布，自动跟随椭圆曲率旋转
- **私章**：2-4 字姓名，可附加"印"字，传统右起竖读版式（独字拉伸效果）
- 字体（宋体/楷体/黑体/仿宋）、字号、字距、颜色、边线粗细、半径全部可调
- 内置示例预设，参数改完实时预览
- 透明 PNG 下载 / 一键复制到剪贴板
- 所有绘制均在浏览器本地完成，不上传任何数据

## 目录结构

```
index.html        # 入口页面
assets/seal.js    # 印章绘制核心（弧形文字、椭圆弧长均分、私章版式）
assets/app.js     # UI：表单、预设、预览、导出
assets/style.css  # 样式
```

## 本地运行

无构建步骤，直接用浏览器打开 `index.html`，或起一个静态服务：

```bash
npx serve .
# 或
python -m http.server 8080
```

## 部署到 Cloudflare Pages

1. 仓库推送到 GitHub 后，Cloudflare Dashboard → Workers & Pages → Create → Pages → **Connect to Git**，选择本仓库
2. Framework preset 选 **None**；Build command 留空；Build output directory 填 `/`
3. Save and Deploy

或用 Wrangler 直接部署：`npx wrangler pages deploy .`

## 分享直达

支持 URL 参数定位类型与预设（预设序号从 0 开始）：

```
?type=seal-circle            # 圆形公章
?type=seal-oval&preset=1     # 椭圆公章第 2 个预设
?type=person                 # 私章
```

> 仅供学习与平面设计用途，请勿用于伪造印章等违法行为。
