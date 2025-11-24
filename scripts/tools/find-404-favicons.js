/**
 * 检查实际的 favicon 加载状态
 * 直接访问网站的 favicon.ico 来检测 404
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import https from "https";
import http from "http";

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
 * 检查 favicon 是否存在（直接访问网站的 favicon.ico）
 */
function checkFaviconDirect(url, timeout = 8000) {
  return new Promise((resolve) => {
    const domain = getDomain(url);
    const faviconUrl = `${
      url.startsWith("https") ? "https" : "http"
    }://${domain}/favicon.ico`;
    const protocol = faviconUrl.startsWith("https") ? https : http;

    const req = protocol.get(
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
          url,
          domain,
          faviconUrl,
          status: res.statusCode,
          ok: res.statusCode === 200,
        });
      }
    );

    req.on("error", (err) => {
      resolve({
        url,
        domain,
        faviconUrl,
        status: 0,
        ok: false,
        error: err.message,
      });
    });

    req.setTimeout(timeout, () => {
      req.destroy();
      resolve({
        url,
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
  console.log("🔍 检查网站 favicon.ico 是否存在...\n");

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

      const result = await checkFaviconDirect(link.url);

      if (!result.ok) {
        noIconCount++;
        console.log(`❌ ${result.status || result.error}`);
        noFaviconLinks.push({
          category: category.title,
          name: link.name,
          url: link.url,
          domain: domain,
          icon: link.icon,
          description: link.description,
          faviconUrl: result.faviconUrl,
          status: result.status,
          error: result.error,
        });
      } else {
        console.log(`✅ ${result.status}`);
      }

      // 延迟避免请求过快
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }

  console.log("\n" + "═".repeat(60));
  console.log(`总计检查：${totalChecked} 个`);
  console.log(`✅ 有 favicon：${totalChecked - noIconCount} 个`);
  console.log(`❌ 无 favicon (404)：${noIconCount} 个`);
  console.log("═".repeat(60) + "\n");

  if (noFaviconLinks.length > 0) {
    console.log("❌ Favicon 404 的网站：\n");

    // 按分类分组
    const byCategory = {};
    noFaviconLinks.forEach((link) => {
      if (!byCategory[link.category]) {
        byCategory[link.category] = [];
      }
      byCategory[link.category].push(link);
    });

    Object.entries(byCategory).forEach(([category, links]) => {
      console.log(`\n【${category}】 (${links.length} 个)`);
      links.forEach((link) => {
        console.log(`  - ${link.name}`);
        console.log(`    URL: ${link.url}`);
        console.log(`    Favicon: ${link.faviconUrl}`);
        console.log(`    状态: ${link.status || link.error}`);
      });
    });

    // 保存结果
    const outputPath = path.join(__dirname, "favicon-404-sites.json");
    fs.writeFileSync(outputPath, JSON.stringify(noFaviconLinks, null, 2));
    console.log(`\n📄 结果已保存到：${outputPath}\n`);

    console.log("💡 建议：");
    console.log("这些网站的 favicon 无法加载，建议：");
    console.log("1. 在 Google 搜索同类替代网站");
    console.log("2. 确保替代网站有清晰的 favicon");
    console.log("3. 更新 navLinks.js 中的链接\n");
  } else {
    console.log("🎉 所有网站都有 favicon！\n");
  }
}

main().catch(console.error);
