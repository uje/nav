import puppeteer from "puppeteer";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, "..");

const TARGET_URL = "http://localhost:5173";

async function capture() {
  console.log("📷 Starting screenshot capture...");

  try {
    const browser = await puppeteer.launch({
      headless: "new",
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
    const page = await browser.newPage();

    // Check if server is running
    try {
      await page.goto(TARGET_URL, { waitUntil: "networkidle0", timeout: 5000 });
    } catch (e) {
      console.error(
        `❌ Could not connect to ${TARGET_URL}. Make sure 'npm run dev' is running.`
      );
      await browser.close();
      process.exit(1);
    }

    // Desktop Screenshot
    console.log("🖥️ Capturing desktop.png (1280x720)...");
    await page.setViewport({ width: 1280, height: 720 });
    await page.screenshot({
      path: join(projectRoot, "static/screenshots/desktop.png"),
    });

    // Mobile Screenshot
    console.log("📱 Capturing mobile.png (750x1334)...");
    await page.setViewport({
      width: 750,
      height: 1334,
      isMobile: true,
      hasTouch: true,
    });
    // Reload to ensure mobile styles are applied if necessary (though usually media queries work immediately)
    await page.reload({ waitUntil: "networkidle0" });
    await page.screenshot({
      path: join(projectRoot, "static/screenshots/mobile.png"),
    });

    await browser.close();
    console.log("✅ Screenshots captured successfully!");
  } catch (error) {
    console.error("❌ Error capturing screenshots:", error);
    process.exit(1);
  }
}

capture();
