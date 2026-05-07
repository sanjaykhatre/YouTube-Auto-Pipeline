import fs from "fs";
import path from "path";
import { logger } from "./logger.js";

const OUTPUT_DIR = path.resolve("output");

export function ensureOutputDir(): void {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }
}

export function outputPath(filename: string): string {
  return path.join(OUTPUT_DIR, filename);
}

export function cleanup(): void {
  if (!fs.existsSync(OUTPUT_DIR)) return;
  const files = fs.readdirSync(OUTPUT_DIR);
  for (const file of files) {
    fs.rmSync(path.join(OUTPUT_DIR, file), { force: true });
  }
  logger.info(`Cleaned up ${files.length} file(s) from output/`);
}
