import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const navLinksPath = path.join(__dirname, "src/lib/data/navLinks.js");

function main() {
  const content = fs.readFileSync(navLinksPath, "utf-8");

  // 简单的正则匹配来查找链接对象
  // 我们假设每个链接对象都包含 name: "..."
  const linkRegex = /{\s*name:\s*"([^"]+)"[^}]*}/g;
  let match;
  const missing = [];

  while ((match = linkRegex.exec(content)) !== null) {
    const linkBlock = match[0];
    const name = match[1];

    if (!linkBlock.includes("description:")) {
      missing.push(name);
    }
  }

  console.log(`Found ${missing.length} links without description:`);
  console.log(missing.join(", "));
}

main();
