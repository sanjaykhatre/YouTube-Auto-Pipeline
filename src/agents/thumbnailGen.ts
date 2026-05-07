import path from "path";
import sharp from "sharp";
import { logger } from "../utils/logger.js";

const BACKGROUND = path.resolve("assets/background.jpg");
const WIDTH = 1280;
const HEIGHT = 720;

export async function generateThumbnail(
  title: string,
  outputPath: string
): Promise<void> {
  // Wrap title text into lines of ~30 chars
  const words = title.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > 30) {
      if (current) lines.push(current.trim());
      current = word;
    } else {
      current = (current + " " + word).trim();
    }
  }
  if (current) lines.push(current.trim());

  const lineHeight = 80;
  const totalTextHeight = lines.length * lineHeight;
  const startY = (HEIGHT - totalTextHeight) / 2;

  // Build SVG overlay with semi-transparent dark band + white text
  const svgLines = lines
    .map(
      (line, i) =>
        `<text x="640" y="${startY + i * lineHeight + 60}" font-size="64" font-weight="bold"
          font-family="Arial, sans-serif" fill="white" text-anchor="middle"
          stroke="black" stroke-width="3">${escapeXml(line)}</text>`
    )
    .join("\n");

  const bandPad = 20;
  const bandY = startY - bandPad;
  const bandH = totalTextHeight + bandPad * 2 + 20;

  const svg = `<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="${bandY}" width="${WIDTH}" height="${bandH}" fill="rgba(0,0,0,0.55)" />
  ${svgLines}
</svg>`;

  await sharp(BACKGROUND)
    .resize(WIDTH, HEIGHT)
    .composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
    .jpeg({ quality: 90 })
    .toFile(outputPath);

  logger.info(`Thumbnail saved to ${outputPath}`);
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
