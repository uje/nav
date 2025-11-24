/**
 * 验证第二批候选替代网站
 */

import https from "https";
import http from "http";

// 候选替代网站列表
const candidates = [
  // 影视替代
  { name: "爱奇艺国际版", url: "https://www.iq.com", replaces: "看剧吧" },
  { name: "WeTV", url: "https://wetv.vip", replaces: "看剧吧(备选)" },
  { name: "HDmoli Pro", url: "https://hdmoli.pro", replaces: "HDmoli" },
  {
    name: "奈飞工厂",
    url: "https://www.netflixgc.com",
    replaces: "HDmoli(备选)",
  },

  // BT下载替代
  {
    name: "LimeTorrents LOL",
    url: "https://www.limetorrents.lol",
    replaces: "LimeTorrents",
  },
  { name: "TorLock", url: "https://www.torlock.com", replaces: "Zooqle" },

  // 555影视替代
  { name: "555电影", url: "https://www.555dy.com", replaces: "555影视" },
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
  console.log("🔍 验证第二批候选替代网站...\n");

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
}

main().catch(console.error);
