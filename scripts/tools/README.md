# 工具脚本说明

本目录包含项目的各种工具脚本，用于维护和管理导航网站。

## 📁 文件列表

### 图标管理

#### `upload-favicons.js`

**功能**：批量抓取导航链接的 favicon 并上传到 imgbb 图床

**使用方法**：

```bash
# 设置 API Key 并运行
IMGBB_API_KEY=你的API_Key node scripts/tools/upload-favicons.js

# 或使用环境变量文件
echo "IMGBB_API_KEY=你的API_Key" > .env
node scripts/tools/upload-favicons.js
```

**功能特性**：

- ✅ 优先从官网抓取 logo（通过解析网页元数据）
- ✅ 支持多种 favicon 来源备选
- ✅ 自动转换图片格式为 PNG（128x128）
- ✅ 上传到 imgbb 免费图床
- ✅ 自动更新 `navLinks.js` 文件，添加 `iconUrl` 字段
- ✅ 自动备份原文件

**输出文件**：

- `favicon-results.json` - 上传结果详情
- `src/lib/data/navLinks.js.backup` - 原文件备份

**相关文档**：

- `IMGBB_SETUP.md` - ImgBB API Key 获取指南

---

### 链接检查

#### `check-links.js`

**功能**：检查所有导航链接的可访问性

**使用方法**：

```bash
node scripts/tools/check-links.js
```

**功能特性**：

- 检测链接是否可访问
- 显示 HTTP 状态码
- 标记失效链接

---

#### `check-missing.js`

**功能**：检查缺失的导航数据

**使用方法**：

```bash
node scripts/tools/check-missing.js
```

---

#### `check-original-links.sh`

**功能**：检查原始链接（Shell 脚本版本）

**使用方法**：

```bash
bash scripts/tools/check-original-links.sh
```

---

### 内容管理

#### `fetch-descriptions.js`

**功能**：批量抓取网站描述信息

**使用方法**：

```bash
node scripts/tools/fetch-descriptions.js
```

**功能特性**：

- 自动抓取网站的 meta description
- 更新 `navLinks.js` 中的描述字段
- 使用 microlink.io API 获取元数据

---

## 🔧 依赖说明

这些脚本需要以下 npm 包：

```json
{
  "sharp": "图片处理",
  "cheerio": "HTML 解析",
  "node-fetch": "HTTP 请求"
}
```

安装依赖：

```bash
npm install sharp cheerio node-fetch
```

---

## 📝 注意事项

1. **API Key 安全**：

   - 不要将 API Key 提交到 Git
   - 使用环境变量或 `.env` 文件存储
   - `.env` 文件已添加到 `.gitignore`

2. **备份文件**：

   - 脚本会自动备份原文件
   - 备份文件命名格式：`原文件名.backup`

3. **网络限制**：

   - 某些网站可能有访问限制
   - 建议分批处理大量链接
   - 脚本已内置延迟避免请求过快

4. **图片格式**：
   - 所有图标统一转换为 PNG 格式
   - 尺寸统一为 128x128 像素
   - 支持透明背景

---

## 🚀 快速开始

### 首次使用图标上传功能

1. **注册 imgbb 账号**

   ```
   访问：https://imgbb.com/signup
   ```

2. **获取 API Key**

   ```
   访问：https://api.imgbb.com/
   点击 "Get API Key"
   ```

3. **运行上传脚本**

   ```bash
   IMGBB_API_KEY=你的key node scripts/tools/upload-favicons.js
   ```

4. **查看结果**
   - 成功上传的图标会自动添加到 `navLinks.js`
   - 详细结果保存在 `favicon-results.json`

---

## 📊 结果文件

### `favicon-results.json`

包含每个链接的上传结果：

```json
[
  {
    "category": "在线影视",
    "name": "低端影视",
    "url": "https://ddys.mov",
    "iconUrl": "https://i.ibb.co/Y4zSmjX9/ddys-mov.png",
    "originalIcon": "fa-solid fa-film"
  }
]
```

---

## 🤝 贡献

如果您有新的工具脚本想法，欢迎添加到此目录并更新本文档。
