# PWA 截图说明

## 截图用途

PWA manifest 中的截图用于：
1. 应用商店展示
2. 安装提示预览
3. 增强用户信任度

## 需要的截图

### 桌面版 (desktop.png)
- **尺寸**: 1280x720 或更大
- **宽高比**: 16:9
- **格式**: PNG 或 JPEG
- **内容**: 网站在桌面浏览器中的完整截图

### 移动版 (mobile.png)
- **尺寸**: 750x1334 或更大
- **宽高比**: 9:16
- **格式**: PNG 或 JPEG
- **内容**: 网站在移动设备中的完整截图

## 如何生成截图

### 方法 1: 浏览器截图
1. 打开网站
2. 按 F12 打开开发者工具
3. 点击设备工具栏图标（或按 Ctrl+Shift+M）
4. 选择设备尺寸
5. 右键 → "Capture screenshot"

### 方法 2: 使用截图工具
- Windows: Snipping Tool / Snip & Sketch
- macOS: Command + Shift + 4
- Linux: GNOME Screenshot / Spectacle

### 方法 3: 自动化脚本
可以使用 Puppeteer 或 Playwright 自动生成：

```javascript
import puppeteer from 'puppeteer';

const browser = await puppeteer.launch();
const page = await browser.newPage();

// 桌面截图
await page.setViewport({ width: 1280, height: 720 });
await page.goto('http://localhost:5173');
await page.screenshot({ path: 'static/screenshots/desktop.png' });

// 移动截图
await page.setViewport({ width: 750, height: 1334 });
await page.screenshot({ path: 'static/screenshots/mobile.png' });

await browser.close();
```

## 注意事项

- 截图是可选的，不影响 PWA 基本功能
- 如果不需要截图，可以从 manifest.json 中删除 screenshots 字段
- 截图会影响首次加载时间，建议优化文件大小
- 使用真实的应用界面，避免误导用户

## 当前状态

⚠️ 截图文件尚未生成，请按照上述方法创建后放置在 `static/screenshots/` 目录下。

或者，如果不需要截图功能，可以从 `static/manifest.json` 中删除 `screenshots` 字段。
