/**
 * 移除所有 iconUrl 字段
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

// 移除所有 iconUrl 字段
const cleanedNavLinks = navLinks.map((category) => ({
  ...category,
  links: category.links.map((link) => {
    const { iconUrl, ...rest } = link;
    return rest;
  }),
}));

// 生成新的文件内容
const newContent = `/**
 * 导航链接数据
 * @type {Array<{title: string, links: Array<{name: string, url: string, icon: string, description?: string}>}>}
 */
export const navLinks = ${JSON.stringify(cleanedNavLinks, null, 2)};
`;

// 备份原文件
const backupPath = navLinksPath + ".backup-" + Date.now();
fs.copyFileSync(navLinksPath, backupPath);
console.log(`💾 已备份原文件到：${backupPath}`);

// 写入新文件
fs.writeFileSync(navLinksPath, newContent);
console.log(`✅ 已移除所有 iconUrl 字段！`);

// 统计
let removedCount = 0;
navLinks.forEach((category) => {
  category.links.forEach((link) => {
    if (link.iconUrl) removedCount++;
  });
});

console.log(`📊 共移除 ${removedCount} 个 iconUrl 字段\n`);
