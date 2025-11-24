# ImgBB API Key 获取指南

## 步骤 1：注册账号

1. 访问：https://imgbb.com/signup
2. 填写信息：
   - 用户名
   - 邮箱
   - 密码
3. 点击"创建账户"
4. 验证邮箱（检查收件箱）

## 步骤 2：获取 API Key

1. 登录后访问：https://api.imgbb.com/
2. 点击页面上的 "Get API Key" 按钮
3. 复制您的 API Key（格式类似：`a1b2c3d4e5f6g7h8i9j0`）

## 步骤 3：运行上传脚本

在终端中运行：

```bash
# 设置 API Key 并运行脚本
IMGBB_API_KEY=你的API_Key node scripts/upload-favicons.js
```

或者创建 `.env` 文件：

```bash
echo "IMGBB_API_KEY=你的API_Key" > .env
```

然后运行：

```bash
node scripts/upload-favicons.js
```

## 完成！

脚本会自动：

1. ✅ 抓取所有导航链接的 favicon
2. ✅ 上传到 imgbb 图床
3. ✅ 更新 navLinks.js 文件，添加 `iconUrl` 字段
4. ✅ 备份原文件到 `navLinks.js.backup`

## 注意事项

- 免费账号限制：32MB 单文件，无限存储
- API 请求限制：合理使用即可
- 上传的图片永久有效
