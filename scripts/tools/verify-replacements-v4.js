/**
 * 验证第四批候选替代网站（剩余问题网站）
 */

import https from "https";
import http from "http";

// 候选替代网站列表
const candidates = [
  { name: "磁力天堂", url: "https://www.cilitianti.com", replaces: "磁力蜘蛛" },
  { name: "BTDB", url: "https://btdb.eu", replaces: "BT搜索" },
  {
    name: "Rutracker Mirror",
    url: "https://rutracker.net",
    replaces: "Rutracker",
  },
  { name: "Torrends.to", url: "https://torrends.to", replaces: "Torrentz2" },
  {
    name: "KickassTorrents",
    url: "https://katcr.to",
    replaces: "KickassTorrents",
  },
];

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
 * 主函数
 */
async function main() {
  console.log("🔍 验证第四批候选替代网站...\n");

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

    validCandidates.push({
      ...candidate,
      siteStatus: siteCheck.status,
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
      console.log(`  ${c.name} → 替代 ${c.replaces}`);
      console.log(`    URL: ${c.url}`);
      console.log(`    状态: 网站${c.siteStatus}\n`);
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
