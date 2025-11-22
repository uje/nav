#!/usr/bin/env node

/**
 * 检查导航链接的可访问性
 */

import { navLinks } from "./src/lib/data/navLinks.js";

const TIMEOUT = 10000; // 10秒超时
const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36";

/**
 * 检查单个链接
 */
async function checkLink(name, url) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT);

    const response = await fetch(url, {
      method: "HEAD",
      signal: controller.signal,
      headers: {
        "User-Agent": USER_AGENT,
      },
      redirect: "follow",
    });

    clearTimeout(timeoutId);

    return {
      name,
      url,
      status: response.status,
      ok: response.ok,
      accessible: response.ok,
    };
  } catch (error) {
    // 如果 HEAD 失败，尝试 GET
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), TIMEOUT);

      const response = await fetch(url, {
        method: "GET",
        signal: controller.signal,
        headers: {
          "User-Agent": USER_AGENT,
        },
        redirect: "follow",
      });

      clearTimeout(timeoutId);

      return {
        name,
        url,
        status: response.status,
        ok: response.ok,
        accessible: response.ok,
      };
    } catch (getError) {
      return {
        name,
        url,
        status: 0,
        ok: false,
        accessible: false,
        error: getError.message,
      };
    }
  }
}

/**
 * 主函数
 */
async function main() {
  console.log("🔍 开始检查导航链接可访问性...\n");

  const results = {
    total: 0,
    accessible: 0,
    inaccessible: 0,
    categories: {},
  };

  for (const category of navLinks) {
    console.log(`\n📂 检查分类: ${category.title}`);
    console.log("─".repeat(60));

    const categoryResults = {
      total: category.links.length,
      accessible: 0,
      inaccessible: 0,
      links: [],
    };

    for (const link of category.links) {
      const result = await checkLink(link.name, link.url);
      categoryResults.links.push(result);
      results.total++;

      if (result.accessible) {
        categoryResults.accessible++;
        results.accessible++;
        console.log(
          `✅ ${result.name.padEnd(20)} - ${result.url} (${result.status})`
        );
      } else {
        categoryResults.inaccessible++;
        results.inaccessible++;
        console.log(
          `❌ ${result.name.padEnd(20)} - ${result.url} (${
            result.error || result.status
          })`
        );
      }

      // 添加延迟避免请求过快
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    results.categories[category.title] = categoryResults;

    console.log(`\n📊 ${category.title} 统计:`);
    console.log(`   总计: ${categoryResults.total}`);
    console.log(
      `   可访问: ${categoryResults.accessible} (${(
        (categoryResults.accessible / categoryResults.total) *
        100
      ).toFixed(1)}%)`
    );
    console.log(
      `   不可访问: ${categoryResults.inaccessible} (${(
        (categoryResults.inaccessible / categoryResults.total) *
        100
      ).toFixed(1)}%)`
    );
  }

  // 打印总体统计
  console.log("\n" + "=".repeat(60));
  console.log("📊 总体统计");
  console.log("=".repeat(60));
  console.log(`总链接数: ${results.total}`);
  console.log(
    `可访问: ${results.accessible} (${(
      (results.accessible / results.total) *
      100
    ).toFixed(1)}%)`
  );
  console.log(
    `不可访问: ${results.inaccessible} (${(
      (results.inaccessible / results.total) *
      100
    ).toFixed(1)}%)`
  );

  // 列出所有不可访问的链接
  console.log("\n" + "=".repeat(60));
  console.log("❌ 不可访问的链接列表");
  console.log("=".repeat(60));

  for (const [categoryName, categoryData] of Object.entries(
    results.categories
  )) {
    const inaccessibleLinks = categoryData.links.filter(
      (link) => !link.accessible
    );
    if (inaccessibleLinks.length > 0) {
      console.log(`\n【${categoryName}】`);
      inaccessibleLinks.forEach((link) => {
        console.log(`  - ${link.name}: ${link.url}`);
        if (link.error) {
          console.log(`    错误: ${link.error}`);
        }
      });
    }
  }

  console.log("\n✨ 检查完成！\n");
}

main().catch(console.error);
