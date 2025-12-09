# PWA 功能说明

本项目已完整集成 Progressive Web App (PWA) 功能，支持离线访问、桌面安装等特性。

## 📋 功能特性

### 1. **离线缓存**
- ✅ 自动缓存静态资源（CSS、JS、图片等）
- ✅ 网络优先策略，失败时使用缓存
- ✅ 后台自动更新缓存
- ✅ 离线状态提示

### 2. **桌面安装**
- ✅ 支持安装到桌面/主屏幕
- ✅ 独立窗口运行
- ✅ 自定义应用图标
- ✅ 智能安装提示（3秒后显示）

### 3. **自动更新**
- ✅ 检测新版本
- ✅ 后台下载更新
- ✅ 提示用户刷新
- ✅ 每小时自动检查更新

### 4. **网络状态监控**
- ✅ 实时显示在线/离线状态
- ✅ 网络状态变化提示
- ✅ 自适应网络质量

## 🎨 已生成的资源

### PWA 图标
位置：`static/icons/`

- icon-72x72.png
- icon-96x96.png
- icon-128x128.png
- icon-144x144.png
- icon-152x152.png
- icon-192x192.png
- icon-384x384.png
- icon-512x512.png

### 配置文件
- `static/manifest.json` - Web App Manifest
- `static/sw.js` - Service Worker
- `src/lib/pwa.js` - PWA 工具函数
- `src/lib/components/PWANotification.svelte` - PWA 通知组件

## 🚀 使用方法

### 在桌面浏览器安装

1. 访问网站
2. 等待 3 秒后会显示安装提示
3. 点击"安装"按钮
4. 应用将添加到桌面/应用列表

**手动安装：**
- Chrome/Edge: 地址栏右侧的"安装"图标
- Firefox: 地址栏右侧的"+"图标
- Safari: 分享菜单 → "添加到主屏幕"

### 在移动设备安装

#### iOS (Safari)
1. 点击底部分享按钮
2. 选择"添加到主屏幕"
3. 点击"添加"

#### Android (Chrome)
1. 点击菜单（三个点）
2. 选择"安装应用"或"添加到主屏幕"
3. 点击"安装"

## 🛠️ 开发指南

### 重新生成图标

如果更新了 `static/favicon.png`，运行以下命令重新生成 PWA 图标：

```bash
npm run pwa:icons
```

### 修改 Manifest

编辑 `static/manifest.json` 来自定义：
- 应用名称
- 主题颜色
- 显示模式
- 启动 URL
- 等等

### 自定义 Service Worker

编辑 `static/sw.js` 来：
- 修改缓存策略
- 添加自定义缓存资源
- 实现后台同步
- 添加推送通知

### 调整缓存策略

当前使用**网络优先**策略：
1. 优先从网络获取最新内容
2. 网络失败时使用缓存
3. 后台自动更新缓存

如需修改，编辑 `static/sw.js` 中的 `fetch` 事件处理。

## 🧪 测试 PWA

### Chrome DevTools

1. 打开开发者工具 (F12)
2. 切换到 "Application" 标签
3. 检查以下项目：
   - **Manifest**: 查看应用配置
   - **Service Workers**: 查看 SW 状态
   - **Cache Storage**: 查看缓存内容
   - **Offline**: 测试离线功能

### Lighthouse 审计

1. 打开 Chrome DevTools
2. 切换到 "Lighthouse" 标签
3. 选择 "Progressive Web App"
4. 点击 "Generate report"

目标分数：90+ / 100

## 📱 PWA 检查清单

- ✅ HTTPS 部署（或 localhost）
- ✅ 有效的 manifest.json
- ✅ Service Worker 注册
- ✅ 离线页面可访问
- ✅ 至少 192x192 和 512x512 图标
- ✅ 主题颜色配置
- ✅ viewport meta 标签
- ✅ Apple touch icon

## 🔧 故障排除

### Service Worker 未注册

1. 检查浏览器控制台是否有错误
2. 确保使用 HTTPS 或 localhost
3. 清除浏览器缓存后重试

### 安装提示不显示

1. 确保满足 PWA 安装条件
2. 检查是否已经安装过
3. 某些浏览器需要用户交互后才显示

### 缓存未更新

1. 在 Service Worker 中增加版本号
2. 手动注销旧的 Service Worker
3. 清除浏览器缓存

### 清除所有缓存

在浏览器控制台运行：
```javascript
navigator.serviceWorker.getRegistrations().then(registrations => {
  registrations.forEach(reg => reg.unregister());
});
caches.keys().then(keys => {
  keys.forEach(key => caches.delete(key));
});
```

## 📊 PWA 性能优化

### 减少缓存大小
- 只缓存必要的资源
- 定期清理旧缓存
- 使用压缩资源

### 提升加载速度
- 预缓存关键资源
- 使用 CDN
- 启用 HTTP/2

### 改善用户体验
- 显示加载状态
- 提供离线页面
- 平滑的过渡动画

## 🌐 浏览器支持

| 浏览器 | 版本 | 支持程度 |
|--------|------|----------|
| Chrome | 67+ | ✅ 完全支持 |
| Edge | 79+ | ✅ 完全支持 |
| Firefox | 44+ | ✅ 完全支持 |
| Safari | 11.1+ | ⚠️ 部分支持 |
| iOS Safari | 11.3+ | ⚠️ 部分支持 |
| Samsung Internet | 8.2+ | ✅ 完全支持 |

**注意：** Safari 对某些 PWA 功能支持有限，如推送通知。

## 📚 相关资源

- [MDN - Progressive Web Apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
- [web.dev - PWA](https://web.dev/progressive-web-apps/)
- [PWA Builder](https://www.pwabuilder.com/)
- [Workbox](https://developers.google.com/web/tools/workbox)

## 🎯 下一步

可以考虑添加的高级功能：

1. **推送通知** - 实时消息推送
2. **后台同步** - 离线时的数据同步
3. **分享 API** - 原生分享功能
4. **快捷方式** - 应用快捷操作
5. **徽章 API** - 显示未读数量

---

**提示：** 部署到生产环境后，PWA 功能将自动启用。在本地开发时，某些功能可能受限。
