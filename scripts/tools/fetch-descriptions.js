import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import https from "https";
import http from "http";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const navLinksPath = path.join(__dirname, "src/lib/data/navLinks.js");

// 简单的 HTML 解析，提取 meta description
function extractMetaDescription(html) {
  const match =
    html.match(/<meta\s+name="description"\s+content="([^"]*)"/i) ||
    html.match(/<meta\s+property="og:description"\s+content="([^"]*)"/i) ||
    html.match(/<meta\s+content="([^"]*)"\s+name="description"/i) ||
    html.match(/<meta\s+content="([^"]*)"\s+property="og:description"/i);
  return match ? match[1] : null;
}

// 直接抓取网页内容
function fetchDirect(url) {
  return new Promise((resolve) => {
    const client = url.startsWith("https") ? https : http;
    const req = client.get(
      url,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.114 Safari/537.36",
        },
        timeout: 5000,
      },
      (res) => {
        if (
          res.statusCode >= 300 &&
          res.statusCode < 400 &&
          res.headers.location
        ) {
          // 处理重定向
          resolve(fetchDirect(res.headers.location));
          return;
        }

        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => resolve(data));
      }
    );

    req.on("error", () => resolve(null));
    req.on("timeout", () => {
      req.destroy();
      resolve(null);
    });
  });
}

async function fetchDescription(url) {
  try {
    console.log(`Fetching description for: ${url}`);

    // 1. 尝试 microlink.io (模拟 Google 搜索结果的元数据)
    try {
      const apiUrl = `https://api.microlink.io?url=${encodeURIComponent(url)}`;
      const response = await fetch(apiUrl);
      const data = await response.json();

      if (data.status === "success" && data.data && data.data.description) {
        const desc = data.data.description;
        // 过滤无效描述
        if (
          !desc.includes("nginx") &&
          !desc.includes("Access Denied") &&
          desc.length > 5
        ) {
          console.log(`[Microlink] Got: ${desc.slice(0, 30)}...`);
          return desc;
        }
      }
    } catch (e) {
      console.log(`[Microlink] Failed: ${e.message}`);
    }

    // 2. 如果失败，尝试直接抓取
    console.log(`[Direct] Trying direct fetch...`);
    const html = await fetchDirect(url);
    if (html) {
      const desc = extractMetaDescription(html);
      if (desc && !desc.includes("nginx") && desc.length > 5) {
        console.log(`[Direct] Got: ${desc.slice(0, 30)}...`);
        return desc;
      }
    }

    return null;
  } catch (error) {
    console.error(`Error fetching ${url}:`, error.message);
    return null;
  }
}

async function main() {
  let content = fs.readFileSync(navLinksPath, "utf-8");

  // 提取所有链接信息
  const urlRegex = /url:\s*"([^"]+)"/g;
  let match;
  const urls = [];

  while ((match = urlRegex.exec(content)) !== null) {
    urls.push({
      url: match[1],
      index: match.index,
    });
  }

  console.log(`Found ${urls.length} links. Starting update...`);

  // 逐个处理
  for (let i = 0; i < urls.length; i++) {
    const urlItem = urls[i];
    const url = urlItem.url;

    const description = await fetchDescription(url);

    if (description) {
      // 重新读取文件，确保基于最新内容修改
      let currentContent = fs.readFileSync(navLinksPath, "utf-8");

      // 定位该 URL 所在的对象块
      const urlIndex = currentContent.indexOf(`url: "${url}"`);
      if (urlIndex === -1) continue;

      // 查找该对象的结束位置（下一个 }）
      const afterUrl = currentContent.slice(urlIndex);
      const braceIndex = afterUrl.indexOf("}");
      const objectContent = afterUrl.slice(0, braceIndex);

      // 检查是否已有 description
      if (objectContent.includes("description:")) {
        // 替换现有的 description
        // 使用正则替换该对象块内的 description
        // 注意：这里需要小心，不要替换到其他对象的 description

        // 构造一个新的正则，只匹配当前对象范围内的 description
        // 这是一个简化的处理，假设 description 格式为 description: "..."
        const descRegex = /description:\s*"([^"]*)"/;
        const match = objectContent.match(descRegex);

        if (match) {
          const oldDesc = match[1];
          // 只有当新描述不同且看起来有效时才替换
          if (description !== oldDesc) {
            const newObjectContent = objectContent.replace(
              descRegex,
              `description: "${description.replace(/"/g, '\\"')}"`
            );
            const newContent =
              currentContent.slice(0, urlIndex) +
              newObjectContent +
              currentContent.slice(urlIndex + braceIndex);
            fs.writeFileSync(navLinksPath, newContent);
            console.log(`Updated description for ${url}`);
          } else {
            console.log(`Description unchanged for ${url}`);
          }
        }
      } else {
        // 插入新的 description
        const insertPos = urlIndex + `url: "${url}"`.length;
        const hasComma = currentContent[insertPos] === ",";
        const insertString = `${
          hasComma ? "," : ""
        }\n        description: "${description.replace(/"/g, '\\"')}",${
          hasComma ? "" : ","
        }`;

        const newContent =
          currentContent.slice(0, insertPos) +
          insertString +
          currentContent.slice(insertPos + (hasComma ? 1 : 0));
        fs.writeFileSync(navLinksPath, newContent);
        console.log(`Added description for ${url}`);
      }
    } else {
      console.log(`No description found for ${url}`);
    }

    // 延迟 1 秒，避免速率限制
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  console.log("Done!");
}

main();
