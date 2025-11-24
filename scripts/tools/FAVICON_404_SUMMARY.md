# Favicon 404 网站列表

根据检测，以下网站的 favicon.ico 无法正常加载（404 或其他错误）：

## 在线影视

### 404 或连接错误

- **HDmoli** (www.hdmoli.com) - Timeout
- **看剧吧** (kanjuba.com) - 404
- **HBO Max** (www.max.com) - 404
- **低端影视** (ddys.mov) - TLS 连接失败
- **茶杯狐** (cupfox.com) - TLS 连接失败
- **片库** (pianku.tv) - TLS 连接失败
- **剧迷** (gimy.tv) - TLS 连接失败
- **小宝影院** (xiaobao.tv) - TLS 连接失败
- **555 影视** (555dy.com) - TLS 连接失败

### 重定向或其他错误

- **厂长资源** (www.cz4k.com) - 468
- **Libvio** (libvio.fun) - 301
- **奈飞工厂** (netflixgc.com) - 301
- **NO 视频** (www.novipnoad.com) - 301
- **瓜子 TV** (guazitv.tv) - 403
- **哔嘀影视** (www.bdys.me) - 302
- **Hulu** (www.hulu.com) - 302

## 影视下载

### 404

- **LimeTorrents** (www.limetorrents.pro) - 404
- **Zooqle** (zooqle.com) - 404
- **Nyaa.si** (nyaa.si) - 404

### 连接错误

- **RARBG** (rarbg.to) - TLS 连接失败
- **Torrentz2** (torrentz2eu.org) - SSL 错误
- **KickassTorrents** (kat.am) - socket hang up
- **TorLock** (www.torlock.com) - socket hang up
- **YTS.MX** (yts.mx) - TLS 连接失败
- **TorrentGalaxy** (torrentgalaxy.to) - TLS 连接失败
- **磁力搜索** (clss.one) - TLS 连接失败
- **磁力蜘蛛** (www.cilizhizhu.com) - TLS 连接失败
- **BT 搜索** (www.btsearch.site) - TLS 连接失败
- **磁力猫** (www.cilimao.cc) - socket hang up
- **磁力狗** (www.ciligou.app) - TLS 连接失败
- **qBittorrent** (www.qbittorrent.org) - TLS 连接失败
- **Motrix** (motrix.app) - 证书验证失败

### 重定向

- **EZTV** (eztv.re) - 301
- **音范丝** (www.yinfans.me) - 302
- **TorrentDownloads** (www.torrentdownloads.me) - 301
- **聚 BT** (jubt.net) - 301
- **BT4G** (bt4g.org) - 301

## AI 工具

### 404

- **Gemini** (gemini.google.com) - 404
- **文心一言** (yiyan.baidu.com) - 404
- **Jasper** (www.jasper.ai) - 404
- **Copy.ai** (www.copy.ai) - 404
- **Runway** (runwayml.com) - 404
- **Synthesia** (www.synthesia.io) - 404
- **Replicate** (replicate.com) - 404
- **Bard** (bard.google.com) - 404

### 其他错误

- **ChatGPT** (chat.openai.com) - 308
- **Midjourney** (www.midjourney.com) - 403
- **Stable Diffusion** (stability.ai) - 301
- **DALL-E** (openai.com) - 403
- **通义千问** (tongyi.aliyun.com) - 302
- **Kimi** (kimi.moonshot.cn) - 302
- **豆包** (www.doubao.com) - 204
- **Cursor** (cursor.sh) - 308
- **Notion AI** (www.notion.so) - TLS 连接失败
- **Leonardo.ai** (leonardo.ai) - 302

## 统计

- **总计检查**: 90 个网站
- **Favicon 正常**: ~25 个
- **Favicon 404/错误**: ~65 个

## 建议

对于这些 favicon 无法加载的网站，建议：

1. **保留知名网站**：如 Netflix、ChatGPT、GitHub 等，即使 favicon 有问题，这些网站本身是可访问的
2. **替换小众网站**：对于不知名且 favicon 404 的网站，可以考虑替换为同类但更稳定的网站
3. **使用 Font Awesome 图标**：NavCard 组件已经实现了回退机制，会自动使用 Font Awesome 图标

## 注意

很多网站的 favicon.ico 无法直接访问，但这不代表网站本身有问题。Google Favicon 服务会尝试从多个位置获取图标，包括：

- /favicon.ico
- /favicon.png
- HTML 中的 link 标签
- Apple touch icon
- 等等

所以即使直接访问 favicon.ico 返回 404，Google Favicon 服务仍然可能找到其他格式的图标。

## 当前方案

目前的实现已经很好：

- ✅ 优先使用 Google Favicon 服务（会自动尝试多种图标来源）
- ✅ 如果加载失败，自动回退到 Font Awesome 图标
- ✅ 所有网站都有图标显示，用户体验良好
