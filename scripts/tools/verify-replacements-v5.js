/**
 * 验证第五批候选替代网站（用户指定）
 */

import https from "https";
import http from "http";

// 候选替代网站列表
const candidates = [
  { name: "泥视频", url: "https://www.nivod.cc", replaces: "泥巴影院" },
  { name: "Libvio", url: "https://www.libvio.la", replaces: "Libvio" },
  { name: "在线之家", url: "https://www.zxzj.pro", replaces: "在线之家" },
  { name: "厂长资源", url: "https://www.czzymovie.com", replaces: "厂长资源" },
  { name: "瓜子TV", url: "https://guazi.tv", replaces: "瓜子TV" },
  { name: "RARBG Proxy", url: "https://www.rarbgproxy.to", replaces: "RARBG" },
  { name: "磁力狗(App)", url: "https://ciligou.app", replaces: "磁力狗" },
  {
    name: "TorrentGalaxy",
    url: "https://torrentgalaxy.mx",
    replaces: "TorrentGalaxy",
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
  console.log("🔍 验证第五批候选替代网站...\n");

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
