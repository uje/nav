/**
 * 导航图标上传脚本 V2
 * 功能：抓取所有导航链接的 favicon/logo 并上传到 imgbb 图床
 *
 * 改进：
 * 1. 优先从官网抓取 logo
 * 2. 支持图片格式转换（转为 PNG）
 * 3. 多种 favicon 来源备选
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import https from "https";
import http from "http";
import sharp from "sharp";
import { load } from "cheerio";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 从环境变量获取 API key
const IMGBB_API_KEY =
  process.env.IMGBB_API_KEY || "f5beef9988141febe64bde338fb75f11";

// 导入导航数据
const navLinksPath = path.join(__dirname, "../../src/lib/data/navLinks.js");
const navLinksContent = fs.readFileSync(navLinksPath, "utf-8");

// 提取 navLinks 数组
const navLinksMatch = navLinksContent.match(
  /export const navLinks = (\[[\s\S]*\]);/
);
if (!navLinksMatch) {
  console.error("❌ 无法解析 navLinks.js");
  process.exit(1);
}

const navLinks = eval(navLinksMatch[1]);

/**
 * 获取域名
 */
function getDomain(url) {
  try {
    return new URL(url).hostname;
  } catch (e) {
    return "";
  }
}

/**
 * 下载图片到 Buffer
 */
function downloadImage(url, timeout = 10000) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith("https") ? https : http;

    const req = protocol.get(
      url,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
        },
      },
      (res) => {
        // 处理重定向
        if (res.statusCode === 301 || res.statusCode === 302) {
          const redirectUrl = res.headers.location;
          if (redirectUrl) {
            downloadImage(redirectUrl, timeout).then(resolve).catch(reject);
            return;
          }
        }

        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode}`));
          return;
        }

        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => resolve(Buffer.concat(chunks)));
        res.on("error", reject);
      }
    );

    req.on("error", reject);
    req.setTimeout(timeout, () => {
      req.destroy();
      reject(new Error("Timeout"));
    });
  });
}

/**
 * 从网页 HTML 中提取 logo/icon 链接
 */
async function extractLogoFromWebsite(url) {
  try {
    const html = await downloadImage(url);
    const $ = load(html.toString());

    const logoSources = [];

    // 1. 查找 og:image
    const ogImage = $('meta[property="og:image"]').attr("content");
    if (ogImage) logoSources.push(ogImage);

    // 2. 查找 twitter:image
    const twitterImage = $('meta[name="twitter:image"]').attr("content");
    if (twitterImage) logoSources.push(twitterImage);

    // 3. 查找 apple-touch-icon
    const appleTouchIcon = $('link[rel="apple-touch-icon"]').attr("href");
    if (appleTouchIcon) logoSources.push(appleTouchIcon);

    // 4. 查找各种 icon 链接
    $('link[rel*="icon"]').each((i, elem) => {
      const href = $(elem).attr("href");
      if (href) logoSources.push(href);
    });

    // 5. 查找 logo 图片
    $('img[class*="logo"], img[id*="logo"]').each((i, elem) => {
      const src = $(elem).attr("src");
      if (src) logoSources.push(src);
    });

    // 转换相对路径为绝对路径
    const baseUrl = new URL(url);
    return logoSources.map((src) => {
      if (src.startsWith("http")) return src;
      if (src.startsWith("//")) return "https:" + src;
      if (src.startsWith("/")) return baseUrl.origin + src;
      return new URL(src, url).href;
    });
  } catch (e) {
    return [];
  }
}

/**
 * 转换图片为 PNG 格式
 */
async function convertToPNG(imageBuffer) {
  try {
    // 使用 sharp 转换为 PNG，并调整大小
    const pngBuffer = await sharp(imageBuffer)
      .resize(128, 128, {
        fit: "contain",
        background: { r: 255, g: 255, b: 255, alpha: 0 },
      })
      .png()
      .toBuffer();

    return pngBuffer;
  } catch (e) {
    console.log(`   格式转换失败: ${e.message}`);
    return null;
  }
}

/**
 * 上传图片到 imgbb
 */
async function uploadToImgbb(imageBuffer, name) {
  // 先转换为 PNG
  const pngBuffer = await convertToPNG(imageBuffer);
  if (!pngBuffer) {
    throw new Error("图片转换失败");
  }

  const base64Image = pngBuffer.toString("base64");

  const formData = new URLSearchParams();
  formData.append("key", IMGBB_API_KEY);
  formData.append("image", base64Image);
  formData.append("name", name);

  const response = await fetch("https://api.imgbb.com/1/upload", {
    method: "POST",
    body: formData,
  });

  const data = await response.json();

  if (!data.success) {
    throw new Error(data.error?.message || "上传失败");
  }

  return data.data.url;
}

/**
 * 获取并上传 favicon
 */
async function fetchAndUploadFavicon(link) {
  const domain = getDomain(link.url);
  if (!domain) {
    console.log(`⚠️  跳过 ${link.name}：无效的 URL`);
    return null;
  }

  console.log(`📥 正在处理：${link.name} (${domain})`);

  try {
    // 1. 优先从官网抓取 logo
    console.log(`   正在从官网抓取 logo...`);
    const logoSources = await extractLogoFromWebsite(link.url);

    // 2. 添加其他 favicon 来源
    const faviconSources = [
      ...logoSources.slice(0, 3), // 只取前3个网页 logo
      `https://www.google.com/s2/favicons?domain=${domain}&sz=128`,
      `https://${domain}/favicon.ico`,
      `https://${domain}/apple-touch-icon.png`,
      `https://${domain}/favicon.png`,
      `https://www.google.com/s2/favicons?domain=${domain}&sz=64`,
    ];

    let imageBuffer = null;
    let successSource = null;

    for (const source of faviconSources) {
      try {
        console.log(`   尝试: ${source.substring(0, 60)}...`);
        imageBuffer = await downloadImage(source, 8000);

        // 检查图片大小（太小的可能是占位图）
        if (imageBuffer.length > 200) {
          successSource = source;
          console.log(
            `   ✓ 下载成功 (${(imageBuffer.length / 1024).toFixed(2)} KB)`
          );
          break;
        }
      } catch (e) {
        // 继续尝试下一个来源
        continue;
      }
    }

    if (!imageBuffer) {
      console.log(`⚠️  ${link.name}：无法下载任何图标`);
      return null;
    }

    // 上传到 imgbb
    const uploadedUrl = await uploadToImgbb(
      imageBuffer,
      domain.replace(/\./g, "_")
    );
    console.log(`✅ ${link.name}：上传成功`);
    console.log(`   URL: ${uploadedUrl}\n`);

    return uploadedUrl;
  } catch (error) {
    console.error(`❌ ${link.name}：失败 - ${error.message}\n`);
    return null;
  }
}

/**
 * 主函数
 */
async function main() {
  console.log("🚀 开始抓取并上传导航图标...\n");

  const results = [];
  let successCount = 0;
  let failCount = 0;

  // 处理所有分类
  for (const category of navLinks) {
    console.log(`\n📁 分类：${category.title}`);
    console.log("═".repeat(60));

    for (const link of category.links) {
      const iconUrl = await fetchAndUploadFavicon(link);

      results.push({
        category: category.title,
        name: link.name,
        url: link.url,
        iconUrl: iconUrl,
        originalIcon: link.icon,
      });

      if (iconUrl) {
        successCount++;
      } else {
        failCount++;
      }

      // 避免请求过快，延迟 1 秒
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }

  console.log("\n" + "═".repeat(60));
  console.log(`✅ 成功：${successCount} 个`);
  console.log(`❌ 失败：${failCount} 个`);
  console.log("═".repeat(60) + "\n");

  // 保存结果到 JSON 文件
  const outputPath = path.join(__dirname, "favicon-results.json");
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`📄 结果已保存到：${outputPath}\n`);

  // 生成更新后的 navLinks.js
  await updateNavLinks(results);
}

/**
 * 更新 navLinks.js 文件
 */
async function updateNavLinks(results) {
  console.log("📝 正在更新 navLinks.js...\n");

  // 创建一个映射：url -> iconUrl
  const iconUrlMap = new Map();
  results.forEach((item) => {
    if (item.iconUrl) {
      iconUrlMap.set(item.url, item.iconUrl);
    }
  });

  // 重新构建 navLinks
  const updatedNavLinks = navLinks.map((category) => ({
    ...category,
    links: category.links.map((link) => {
      const iconUrl = iconUrlMap.get(link.url);
      if (iconUrl) {
        return {
          name: link.name,
          url: link.url,
          description: link.description,
          icon: link.icon,
          iconUrl: iconUrl,
        };
      }
      return link;
    }),
  }));

  // 生成新的文件内容
  const newContent = `/**
 * 导航链接数据
 * @type {Array<{title: string, links: Array<{name: string, url: string, icon: string, iconUrl?: string, description?: string}>}>}
 */
export const navLinks = ${JSON.stringify(updatedNavLinks, null, 2)};
`;

  // 备份原文件
  const backupPath = navLinksPath + ".backup";
  fs.copyFileSync(navLinksPath, backupPath);
  console.log(`💾 已备份原文件到：${backupPath}`);

  // 写入新文件
  fs.writeFileSync(navLinksPath, newContent);
  console.log(`✅ navLinks.js 已更新！\n`);

  console.log(
    "🎉 完成！现在您可以修改 NavCard.svelte 组件来使用 iconUrl 字段。"
  );
}

// 运行主函数
main().catch(console.error);
