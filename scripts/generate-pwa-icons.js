#!/usr/bin/env node

/**
 * PWA Icon Generator
 * 从 static/favicon.svg 生成不同尺寸的 PWA 图标及 favicon.png, images/ico.png
 */

import sharp from "sharp";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { existsSync, mkdirSync } from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const projectRoot = join(__dirname, "..");
const inputImage = join(projectRoot, "static", "favicon.svg");
const outputDir = join(projectRoot, "static", "icons");
const imagesDir = join(projectRoot, "static", "images");

// PWA 图标尺寸
const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

async function generateIcons() {
  if (!existsSync(inputImage)) {
    console.error("❌ 找不到源图片:", inputImage);
    console.log("💡 请确保 static/favicon.svg 存在");
    process.exit(1);
  }

  // 确保输出目录存在
  if (!existsSync(outputDir)) mkdirSync(outputDir, { recursive: true });
  if (!existsSync(imagesDir)) mkdirSync(imagesDir, { recursive: true });

  console.log("🎨 开始生成 PWA 图标...\n");

  try {
    // 生成 favicon.png (32x32)
    console.log("Generating favicon.png...");
    await sharp(inputImage)
      .resize(32, 32)
      .png()
      .toFile(join(projectRoot, "static", "favicon.png"));
    console.log("✅ 生成 favicon.png (32x32)");

    // 生成 images/ico.png (64x64)
    console.log("Generating images/ico.png...");
    await sharp(inputImage)
      .resize(64, 64)
      .png()
      .toFile(join(imagesDir, "ico.png"));
    console.log("✅ 生成 images/ico.png (64x64)");

    // 生成 PWA icons
    for (const size of sizes) {
      const outputPath = join(outputDir, `icon-${size}x${size}.png`);

      // 为了避免在安卓首屏或 Maskable Icon 模式下被裁剪，
      // 我们将实际内容缩小到 80%，留出 20% 的安全边距
      const contentSize = Math.floor(size * 0.8);
      const padding = Math.floor((size - contentSize) / 2);
      // 确保 padding 后尺寸匹配（处理奇数情况）
      const extraPadding = size - contentSize - padding;

      await sharp(inputImage)
        .resize(contentSize, contentSize, {
          fit: "contain",
          background: { r: 255, g: 255, b: 255, alpha: 0 },
        })
        .extend({
          top: padding,
          bottom: extraPadding,
          left: padding,
          right: extraPadding,
          background: { r: 255, g: 255, b: 255, alpha: 0 },
        })
        .png()
        .toFile(outputPath);

      console.log(
        `✅ 生成 ${size}x${size} 图标 (内容尺寸: ${contentSize}x${contentSize})`
      );
    }

    console.log("\n🎉 所有图标生成完成！");
    console.log(`📁 输出目录: ${outputDir}`);
  } catch (error) {
    console.error("❌ 生成图标时出错:", error);
    process.exit(1);
  }
}

generateIcons();
