/**
 * 验证候选替代网站的可访问性和 favicon
 */

import https from "https";
import http from "http";

// 候选替代网站列表
const candidates = [
  // 在线影视替代
  { name: "ZRF影视", url: "https://zrf.me", replaces: "低端影视" },
  { name: "茶杯狐(新)", url: "https://cupfox.app", replaces: "茶杯狐" },
  { name: "片库网", url: "https://pianku.li", replaces: "片库" },
  { name: "CN影院", url: "https://cnys.tv", replaces: "剧迷" },
  { name: "黑夜影视", url: "https://darkvod.com", replaces: "小宝影院" },
  { name: "追剧网", url: "https://www.zhuiju.vip", replaces: "看剧吧" },
  { name: "4K影院", url: "https://www.4kyy.com", replaces: "HDmoli" },
  { name: "555电影", url: "https://555dyy.com", replaces: "555影视" },

  // BT下载替代
  {
    name: "TorrentDownload",
    url: "https://www.torrentdownload.info",
    replaces: "TorrentDownloads",
  },
  {
    name: "Magnetdl",
    url: "https://www.magnetdl.com",
    replaces: "LimeTorrents",
  },
  { name: "Torrent9", url: "https://www.torrent9.uno", replaces: "Zooqle" },

  // AI工具替代
  { name: "DeepSeek", url: "https://www.deepseek.com", replaces: "文心一言" },
  { name: "Writesonic", url: "https://writesonic.com", replaces: "Jasper" },
  { name: "Rytr", url: "https://rytr.me", replaces: "Copy.ai" },
  { name: "Pictory", url: "https://pictory.ai", replaces: "Runway" },
  { name: "Descript", url: "https://www.descript.com", replaces: "Synthesia" },
  {
    name: "Hugging Face",
    url: "https://huggingface.co",
    replaces: "Replicate",
  },
];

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
 * 检查网站是否可访问
 */
function checkWebsite(url, timeout = 10000) {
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
        res.resume();
        resolve({
          url,
          status: res.statusCode,
          ok: res.statusCode >= 200 && res.statusCode < 400,
        });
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
 * 检查 favicon
 */
function checkFavicon(url, timeout = 8000) {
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
        res.resume();
        resolve({
          faviconUrl,
          status: res.statusCode,
          ok: res.statusCode === 200,
        });
      }
    );

    req.on("error", () => {
      resolve({
        faviconUrl,
        status: 0,
        ok: false,
      });
    });

    req.setTimeout(timeout, function () {
      this.destroy();
      resolve({
        faviconUrl,
        status: 0,
        ok: false,
      });
    });
  });
}

/**
 * 主函数
 */
async function main() {
  console.log("🔍 验证候选替代网站...\n");

  const validCandidates = [];
  const invalidCandidates = [];

  for (const candidate of candidates) {
    console.log(`\n📝 检查: ${candidate.name} (替代 ${candidate.replaces})`);
    console.log(`   URL: ${candidate.url}`);

    // 检查网站可访问性
    process.stdout.write("   网站访问... ");
    const siteCheck = await checkWebsite(candidate.url);

    if (!siteCheck.ok) {
      console.log(`❌ ${siteCheck.status || siteCheck.error}`);
      invalidCandidates.push({
        ...candidate,
        reason: `网站无法访问: ${siteCheck.status || siteCheck.error}`,
      });
      continue;
    }
    console.log(`✅ ${siteCheck.status}`);

    // 检查 favicon
    process.stdout.write("   Favicon... ");
    const faviconCheck = await checkFavicon(candidate.url);

    if (!faviconCheck.ok) {
      console.log(`⚠️  ${faviconCheck.status || "Failed"} (但网站可访问)`);
    } else {
      console.log(`✅ ${faviconCheck.status}`);
    }

    validCandidates.push({
      ...candidate,
      siteStatus: siteCheck.status,
      faviconStatus: faviconCheck.status,
      hasFavicon: faviconCheck.ok,
    });

    // 延迟
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  console.log("\n" + "═".repeat(60));
  console.log(`✅ 有效候选: ${validCandidates.length} 个`);
  console.log(`❌ 无效候选: ${invalidCandidates.length} 个`);
  console.log("═".repeat(60) + "\n");

  if (validCandidates.length > 0) {
    console.log("✅ 可以使用的替代网站:\n");
    validCandidates.forEach((c) => {
      const faviconStatus = c.hasFavicon ? "✅ 有favicon" : "⚠️  无favicon";
      console.log(`  ${c.name} → 替代 ${c.replaces}`);
      console.log(`    URL: ${c.url}`);
      console.log(`    状态: 网站${c.siteStatus} | ${faviconStatus}\n`);
    });
  }

  if (invalidCandidates.length > 0) {
    console.log("\n❌ 无法使用的候选:\n");
    invalidCandidates.forEach((c) => {
      console.log(`  ${c.name} (${c.url})`);
      console.log(`    原因: ${c.reason}\n`);
    });
  }

  console.log("\n💡 建议:");
  console.log('1. 使用上面"有效候选"列表中的网站进行替换');
  console.log("2. 对于无 favicon 的网站，NavCard 会自动使用 Font Awesome 图标");
  console.log("3. 对于无效候选，需要寻找其他替代品\n");
}

main().catch(console.error);
