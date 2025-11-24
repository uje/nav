/**
 * 检查 Google Favicon 是否返回 404
 * 找出 Google Favicon 加载失败的导航链接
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
 * 检查 Google Favicon 的 HTTP 状态
 */
function checkFaviconStatus(domain, timeout = 8000) {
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
          res.resume(); // 消耗响应数据
          resolve({
            domain,
            faviconUrl,
            status: res.statusCode,
            ok: res.statusCode === 200,
          });
        }
      )
      .on("error", (err) => {
        resolve({
          domain,
          faviconUrl,
          status: 0,
          ok: false,
          error: err.message,
        });
      })
      .setTimeout(timeout, function () {
        this.destroy();
        resolve({
          domain,
          faviconUrl,
          status: 0,
          ok: false,
          error: "Timeout",
        });
      });
  });
}

/**
 * 主函数
 */
async function main() {
  console.log("🔍 检查 Google Favicon 404 错误...\n");

  const failedFaviconLinks = [];
  let totalChecked = 0;
  let failedCount = 0;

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

      const result = await checkFaviconStatus(domain);

      if (!result.ok) {
        failedCount++;
        console.log(`❌ ${result.status || result.error}`);
        failedFaviconLinks.push({
          category: category.title,
          name: link.name,
          url: link.url,
          domain: domain,
          icon: link.icon,
          description: link.description,
          status: result.status,
          error: result.error,
        });
      } else {
        console.log(`✅ ${result.status}`);
      }

      // 延迟避免请求过快
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }

  console.log("\n" + "═".repeat(60));
  console.log(`总计检查：${totalChecked} 个`);
  console.log(`✅ 正常：${totalChecked - failedCount} 个`);
  console.log(`❌ 失败：${failedCount} 个`);
  console.log("═".repeat(60) + "\n");

  if (failedFaviconLinks.length > 0) {
    console.log("❌ Google Favicon 404 的链接：\n");

    // 按分类分组
    const byCategory = {};
    failedFaviconLinks.forEach((link) => {
      if (!byCategory[link.category]) {
        byCategory[link.category] = [];
      }
      byCategory[link.category].push(link);
    });

    Object.entries(byCategory).forEach(([category, links]) => {
      console.log(`\n【${category}】`);
      links.forEach((link) => {
        console.log(`  - ${link.name}`);
        console.log(`    URL: ${link.url}`);
        console.log(`    域名: ${link.domain}`);
      });
    });

    // 保存结果
    const outputPath = path.join(__dirname, "favicon-404-links.json");
    fs.writeFileSync(outputPath, JSON.stringify(failedFaviconLinks, null, 2));
    console.log(`\n📄 结果已保存到：${outputPath}\n`);

    console.log("💡 下一步：");
    console.log("1. 在 Google 搜索这些网站的同类替代品");
    console.log("2. 确保替代网站有清晰的 favicon");
    console.log("3. 更新 navLinks.js 中的链接\n");
  } else {
    console.log("🎉 所有链接的 Google Favicon 都正常！\n");
  }
}

main().catch(console.error);
