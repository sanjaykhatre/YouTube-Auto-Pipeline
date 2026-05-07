import sharp from "sharp";

export async function generateThumbnail(
  title: string,
  outputPath: string,
  backgroundPath: string
): Promise<void> {
  const words = title.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > 28) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);

  const LINE_H = 80;
  const totalH = lines.length * LINE_H;
  const startY = (720 - totalH) / 2;
  const PAD = 24;

  const svgLines = lines
    .map(
      (line, i) =>
        `<text x="640" y="${startY + i * LINE_H + 60}"
          font-size="66" font-weight="bold" font-family="Arial, sans-serif"
          fill="white" text-anchor="middle"
          stroke="black" stroke-width="3" paint-order="stroke">${esc(line)}</text>`
    )
    .join("\n");

  const svg = `<svg width="1280" height="720" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="${startY - PAD}" width="1280" height="${totalH + PAD * 2 + 16}"
    fill="rgba(0,0,0,0.58)"/>
  ${svgLines}
</svg>`;

  await sharp(backgroundPath)
    .resize(1280, 720)
    .composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
    .jpeg({ quality: 90 })
    .toFile(outputPath);
}

function esc(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
