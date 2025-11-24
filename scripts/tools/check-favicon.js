/**
 * 检查 Google Favicon 是否可用
 * 找出 favicon 404 的导航链接
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import https from "https";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
 * 检查 Google Favicon 是否可用
 */
function checkFavicon(domain, timeout = 8000) {
  return new Promise((resolve) => {
    const faviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;

    https
      .get(
        faviconUrl,
        {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          },
        },
        (res) => {
          const chunks = [];
          res.on("data", (chunk) => chunks.push(chunk));
          res.on("end", () => {
            const buffer = Buffer.concat(chunks);
            // Google 返回的默认图标很小（通常小于 200 字节）
            const isDefault = buffer.length < 200;
            resolve({
              domain,
              faviconUrl,
              status: res.statusCode,
              size: buffer.length,
              hasIcon: !isDefault && res.statusCode === 200,
            });
          });
          res.on("error", () => {
            resolve({
              domain,
              faviconUrl,
              status: 0,
              size: 0,
              hasIcon: false,
            });
          });
        }
      )
      .on("error", () => {
        resolve({
          domain,
          faviconUrl,
          status: 0,
          size: 0,
          hasIcon: false,
        });
      })
      .setTimeout(timeout, function () {
        this.destroy();
        resolve({
          domain,
          faviconUrl,
          status: 0,
          size: 0,
          hasIcon: false,
        });
      });
  });
}

/**
 * 主函数
 */
async function main() {
  console.log("🔍 开始检查 Google Favicon 可用性...\n");

  const noFaviconLinks = [];
  let totalChecked = 0;
  let noIconCount = 0;

  for (const category of navLinks) {
    console.log(`\n📁 分类：${category.title}`);
    console.log("─".repeat(60));

    for (const link of category.links) {
      const domain = getDomain(link.url);
      if (!domain) {
        console.log(`⚠️  ${link.name}：无效的 URL`);
        continue;
      }

      totalChecked++;
      process.stdout.write(`检查 ${link.name} (${domain})... `);

      const result = await checkFavicon(domain);

      if (!result.hasIcon) {
        noIconCount++;
        console.log(`❌ 无图标 (${result.size} bytes)`);
        noFaviconLinks.push({
          category: category.title,
          name: link.name,
          url: link.url,
          domain: domain,
          icon: link.icon,
          description: link.description,
        });
      } else {
        console.log(`✅ 有图标 (${result.size} bytes)`);
      }

      // 延迟避免请求过快
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }

  console.log("\n" + "═".repeat(60));
  console.log(`总计检查：${totalChecked} 个`);
  console.log(`✅ 有图标：${totalChecked - noIconCount} 个`);
  console.log(`❌ 无图标：${noIconCount} 个`);
  console.log("═".repeat(60) + "\n");

  if (noFaviconLinks.length > 0) {
    console.log("❌ 无 Favicon 的链接列表：\n");
    noFaviconLinks.forEach((link) => {
      console.log(`- [${link.category}] ${link.name}`);
      console.log(`  URL: ${link.url}`);
      console.log(`  域名: ${link.domain}\n`);
    });

    // 保存结果
    const outputPath = path.join(__dirname, "no-favicon-links.json");
    fs.writeFileSync(outputPath, JSON.stringify(noFaviconLinks, null, 2));
    console.log(`📄 无图标链接已保存到：${outputPath}\n`);

    console.log("💡 建议：");
    console.log("1. 在 Google 搜索这些网站的替代品");
    console.log("2. 确保替代网站有清晰的 favicon");
    console.log("3. 更新 navLinks.js 中的链接\n");
  } else {
    console.log("🎉 所有链接都有 favicon！\n");
  }
}

main().catch(console.error);
