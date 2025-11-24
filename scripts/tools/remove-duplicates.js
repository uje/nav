/**
 * 检查并移除 navLinks.js 中的重复链接
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 导入导航数据路径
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

// 检查重复
const urlMap = new Map();
const nameMap = new Map();
const duplicates = [];
const uniqueLinks = [];

// 遍历并去重
const newNavLinks = navLinks.map((category) => {
  const uniqueCategoryLinks = [];

  category.links.forEach((link) => {
    // 规范化 URL (移除末尾斜杠，转小写)
    const normalizedUrl = link.url.replace(/\/$/, "").toLowerCase();

    // 检查 URL 重复
    if (urlMap.has(normalizedUrl)) {
      duplicates.push({
        type: "URL",
        name: link.name,
        url: link.url,
        category: category.title,
        conflictWith: urlMap.get(normalizedUrl),
      });
      return; // 跳过重复项
    }

    // 检查名称重复（可选，有些不同网站可能同名，但这里我们假设同名大概率是重复）
    // 这里只作为警告，不自动删除，除非 URL 也相同
    if (nameMap.has(link.name)) {
      // console.log(`⚠️  名称重复警告: ${link.name} (${link.url}) 与 ${nameMap.get(link.name).url} 重复`);
    }

    urlMap.set(normalizedUrl, { name: link.name, category: category.title });
    nameMap.set(link.name, { url: link.url, category: category.title });
    uniqueCategoryLinks.push(link);
  });

  return {
    ...category,
    links: uniqueCategoryLinks,
  };
});

// 输出结果
console.log("🔍 检查重复链接...\n");

if (duplicates.length > 0) {
  console.log(`⚠️  发现 ${duplicates.length} 个重复链接（将被移除）：\n`);
  duplicates.forEach((d) => {
    console.log(`  - [${d.category}] ${d.name} (${d.url})`);
    console.log(
      `    与 [${d.conflictWith.category}] ${d.conflictWith.name} 重复\n`
    );
  });

  // 更新文件
  const newContent = `/**
 * 导航链接数据
 * @type {Array<{title: string, links: Array<{name: string, url: string, icon: string, description?: string}>}>}
 */
export const navLinks = ${JSON.stringify(newNavLinks, null, 2)};
`;

  // 备份
  fs.copyFileSync(navLinksPath, navLinksPath + ".backup-dedupe");
  console.log(`💾 已备份原文件到：${navLinksPath}.backup-dedupe`);

  // 写入
  fs.writeFileSync(navLinksPath, newContent);
  console.log(`✅ 已移除重复链接并更新 navLinks.js`);
} else {
  console.log("✅ 未发现重复链接");
}
