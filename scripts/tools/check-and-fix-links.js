/**
 * 检查并修复失效的导航链接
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
 * 检查 URL 是否可访问
 */
function checkUrl(url, timeout = 10000) {
  return new Promise((resolve) => {
    const protocol = url.startsWith("https") ? https : http;

    const req = protocol.get(
      url,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      },
      (res) => {
        resolve({
          url,
          status: res.statusCode,
          ok: res.statusCode >= 200 && res.statusCode < 400,
        });
        res.resume(); // 消耗响应数据
      }
    );

    req.on("error", (err) => {
      resolve({
        url,
        status: 0,
        ok: false,
        error: err.message,
      });
    });

    req.setTimeout(timeout, () => {
      req.destroy();
      resolve({
        url,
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
  console.log("🔍 开始检查导航链接...\n");

  const failedLinks = [];
  let totalChecked = 0;
  let failedCount = 0;

  for (const category of navLinks) {
    console.log(`\n📁 分类：${category.title}`);
    console.log("─".repeat(60));

    for (const link of category.links) {
      totalChecked++;
      process.stdout.write(`检查 ${link.name}... `);

      const result = await checkUrl(link.url);

      if (!result.ok) {
        failedCount++;
        console.log(`❌ 失败 (${result.status || result.error})`);
        failedLinks.push({
          category: category.title,
          name: link.name,
          url: link.url,
          status: result.status,
          error: result.error,
        });
      } else {
        console.log(`✅ 正常 (${result.status})`);
      }

      // 延迟避免请求过快
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  console.log("\n" + "═".repeat(60));
  console.log(`总计检查：${totalChecked} 个`);
  console.log(`✅ 正常：${totalChecked - failedCount} 个`);
  console.log(`❌ 失败：${failedCount} 个`);
  console.log("═".repeat(60) + "\n");

  if (failedLinks.length > 0) {
    console.log("❌ 失效链接列表：\n");
    failedLinks.forEach((link) => {
      console.log(`- [${link.category}] ${link.name}`);
      console.log(`  URL: ${link.url}`);
      console.log(`  状态: ${link.status || link.error}\n`);
    });

    // 保存结果
    const outputPath = path.join(__dirname, "failed-links.json");
    fs.writeFileSync(outputPath, JSON.stringify(failedLinks, null, 2));
    console.log(`📄 失效链接已保存到：${outputPath}\n`);
  } else {
    console.log("🎉 所有链接都正常！\n");
  }
}

main().catch(console.error);
