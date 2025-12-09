#!/usr/bin/env node

/**
 * PWA Icon Generator
 * 从 favicon.png 生成不同尺寸的 PWA 图标
 */

import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const projectRoot = join(__dirname, '..');
const inputImage = join(projectRoot, 'static', 'favicon.png');
const outputDir = join(projectRoot, 'static', 'icons');

// PWA 图标尺寸
const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

async function generateIcons() {
    if (!existsSync(inputImage)) {
        console.error('❌ 找不到源图片:', inputImage);
        console.log('💡 请确保 static/favicon.png 存在');
        process.exit(1);
    }

    console.log('🎨 开始生成 PWA 图标...\n');

    try {
        for (const size of sizes) {
            const outputPath = join(outputDir, `icon-${size}x${size}.png`);

            await sharp(inputImage)
                .resize(size, size, {
                    fit: 'contain',
                    background: { r: 255, g: 255, b: 255, alpha: 0 }
                })
                .png()
                .toFile(outputPath);

            console.log(`✅ 生成 ${size}x${size} 图标`);
        }

        console.log('\n🎉 所有图标生成完成！');
        console.log(`📁 输出目录: ${outputDir}`);
    } catch (error) {
        console.error('❌ 生成图标时出错:', error);
        process.exit(1);
    }
}

generateIcons();
