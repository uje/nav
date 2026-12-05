# 导航网站

基于 SvelteKit 构建的现代化导航网站,支持服务端渲染和 Vercel / Cloudflare Workers 部署。

## 技术栈

- **框架**: SvelteKit 3.x (Svelte 5)
- **构建工具**: Vite
- **部署平台**: Vercel / Cloudflare Workers
- **样式**: 原生 CSS + 响应式设计
- **图标**: Font Awesome 6.4.0

## 功能特性

- ✨ 现代化的 UI 设计,支持渐变色和动画效果
- 🔍 强大的搜索功能,支持键盘导航
- 📱 完全响应式设计,适配 PC 和移动端
- 🎨 波浪动画效果和卡片悬停效果
- ⚡ 基于 Svelte 5 的响应式状态管理
- 🚀 支持服务端渲染(SSR)和静态站点生成(SSG)
- 📲 **PWA 支持** - 可安装到桌面,支持离线访问
- 🔄 **自动更新** - Service Worker 自动检测和更新
- 🌐 **离线缓存** - 网络优先策略,离线可用

## 开发

需要 Node.js 24（见 `.node-version`）。Vercel 项目设置中的 Node.js 版本也应选择 24.x。

`@vercel/analytics` 暂时固定为支持 SvelteKit 3 的 `2.1.0-canary.6`；其当前稳定版的 peerDependencies 尚未包含 SvelteKit 3。

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 `http://localhost:5173` 查看网站。

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

### 生成 PWA 图标

```bash
npm run pwa:icons
```

> 从 `static/favicon.png` 生成不同尺寸的 PWA 图标

## 部署到 Vercel

### 方法一: 通过 Vercel CLI

1. 安装 Vercel CLI:

```bash
npm i -g vercel
```

2. 部署:

```bash
vercel
```

### 方法二: 通过 Git 集成

1. 将代码推送到 GitHub/GitLab/Bitbucket
2. 在 Vercel 控制台导入项目
3. Vercel 会自动检测 SvelteKit 并配置构建设置

## 部署到 Cloudflare Workers

项目同时安装两个 adapter，通过 `DEPLOY_TARGET` 选择构建目标，默认使用 Vercel（Node.js 24）。Cloudflare adapter 使用兼容 SvelteKit 3 的 8.x 版本。

在 Cloudflare Workers 导入仓库，并设置：

- 构建命令：`npm run build:cloudflare`
- 部署命令：`npm run deploy:cloudflare`
- 非生产分支部署命令（如启用）：`npx wrangler versions upload`
- Worker 名称：`nav`（与 `wrangler.jsonc` 保持一致）
- 构建环境变量：`NODE_VERSION=24`

`wrangler.jsonc` 定义 Worker 入口和静态资源目录，无需填写 Pages 输出目录。构建脚本会先运行 `wrangler types` 生成类型文件，再构建 Worker；类型文件不提交到 Git。不要再使用 `wrangler types --check && vite build`，因为干净检出中尚无类型文件可供检查。

如果平台之前自动生成过构建配置，请将构建命令替换为上面的 `npm run build:cloudflare`，并确认使用最新提交。

本地构建：

```bash
npm run build:cloudflare
npm run preview:cloudflare
```

Vercel 继续使用 `npm run build`，不要在 Vercel 设置 `DEPLOY_TARGET=cloudflare`。

## 项目结构

```
nav/
├── src/
│   ├── lib/
│   │   ├── components/      # Svelte 组件
│   │   │   ├── NavCard.svelte
│   │   │   ├── NavSection.svelte
│   │   │   ├── Search.svelte
│   │   │   ├── ThemeToggle.svelte
│   │   │   └── PWANotification.svelte  # PWA 通知组件
│   │   ├── data/            # 数据文件
│   │   │   └── navLinks.js  # 导航链接数据
│   │   └── pwa.js           # PWA 工具函数
│   ├── routes/              # 路由页面
│   │   ├── +layout.svelte   # 根布局
│   │   └── +page.svelte     # 首页
│   ├── app.html             # HTML 模板
│   └── app.scss             # 全局样式
├── static/                  # 静态资源
│   ├── icons/               # PWA 图标
│   ├── screenshots/         # PWA 截图
│   ├── images/
│   ├── manifest.json        # PWA Manifest
│   ├── sw.js                # Service Worker
│   └── index.css            # CSS 框架
├── scripts/
│   ├── generate-pwa-icons.js  # PWA 图标生成器
│   └── tools/               # 工具脚本（详见 scripts/tools/README.md）
│       ├── upload-favicons.js      # 批量上传图标到图床
│       ├── check-links.js          # 检查链接可访问性
│       ├── fetch-descriptions.js   # 抓取网站描述
│       └── ...
├── package.json
├── vite.config.js           # Vite 和 SvelteKit 配置
├── wrangler.jsonc           # Cloudflare Workers 部署配置
├── vercel.json              # Vercel 部署配置
└── PWA_GUIDE.md             # PWA 功能说明
```

## 自定义导航链接

编辑 `src/lib/data/navLinks.js` 文件来添加或修改导航链接:

```javascript
export const navLinks = [
  {
    title: "分类名称",
    links: [
      {
        name: "链接名称",
        url: "https://example.com",
        icon: "fa-solid fa-globe", // Font Awesome 图标类名
      },
    ],
  },
];
```

## 样式自定义

全局样式定义在 `src/app.css` 中,可以修改 CSS 变量来自定义主题:

```css
:root {
  --primary-color: #4facfe;
  --primary-gradient: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  --bg-color: #f0f2f5;
  /* ... 更多变量 */
}
```

## 浏览器支持

- Chrome (最新版)
- Firefox (最新版)
- Safari (最新版)
- Edge (最新版)

## PWA 功能

本项目已集成完整的 PWA 功能，支持：
- 📱 安装到桌面/主屏幕
- 🔄 离线访问和自动更新
- 🌐 网络状态监控
- 📲 原生应用体验

详细说明请查看 [PWA_GUIDE.md](./PWA_GUIDE.md)

## License

MIT
