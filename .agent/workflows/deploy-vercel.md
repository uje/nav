---
description: 如何部署到 Vercel
---

# 部署到 Vercel

本项目已配置好 Vercel 适配器,可以轻松部署到 Vercel 平台。

## 方法一: 通过 Vercel CLI (推荐)

### 1. 安装 Vercel CLI

```bash
npm i -g vercel
```

### 2. 登录 Vercel

```bash
vercel login
```

### 3. 部署项目

在项目根目录执行:

```bash
vercel
```

首次部署时会询问一些配置问题:

- Set up and deploy? **Y**
- Which scope? 选择你的账号
- Link to existing project? **N**
- What's your project's name? **nav** (或自定义)
- In which directory is your code located? **./**
- Want to override the settings? **N**

### 4. 部署到生产环境

```bash
vercel --prod
```

## 方法二: 通过 Git 集成 (自动部署)

### 1. 推送代码到 Git 仓库

```bash
git init
git add .
git commit -m "Initial commit: SvelteKit navigation site"
git remote add origin <your-git-repo-url>
git push -u origin main
```

### 2. 在 Vercel 导入项目

1. 访问 [Vercel Dashboard](https://vercel.com/dashboard)
2. 点击 "Add New..." → "Project"
3. 选择你的 Git 仓库
4. Vercel 会自动检测到 SvelteKit 项目
5. 点击 "Deploy"

### 3. 自动部署

之后每次推送到 main 分支,Vercel 都会自动构建和部署。

## 环境变量配置

如果需要配置环境变量:

1. 在 Vercel Dashboard 中进入项目设置
2. 选择 "Environment Variables"
3. 添加所需的环境变量

## 自定义域名

1. 在 Vercel Dashboard 中进入项目设置
2. 选择 "Domains"
3. 添加你的自定义域名
4. 按照提示配置 DNS 记录

## 构建配置

项目已配置好以下文件:

- `svelte.config.js` - SvelteKit 配置,使用 Vercel 适配器
- `vercel.json` - Vercel 部署配置
- `.vercelignore` - 部署时忽略的文件

## 验证部署

部署成功后,Vercel 会提供一个 URL,访问该 URL 即可查看你的网站。

## 回滚部署

如果需要回滚到之前的版本:

1. 在 Vercel Dashboard 中进入项目
2. 选择 "Deployments"
3. 找到要回滚的版本
4. 点击 "..." → "Promote to Production"
