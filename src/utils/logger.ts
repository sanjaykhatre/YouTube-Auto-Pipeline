import fs from "fs";
import path from "path";

const LOG_FILE = path.resolve("pipeline.log");

function timestamp(): string {
  return new Date().toISOString().replace("T", " ").slice(0, 19);
}

function write(level: string, msg: string): void {
  const line = `[${timestamp()}] [${level}] ${msg}`;
  console.log(line);
  fs.appendFileSync(LOG_FILE, line + "\n");
}

export const logger = {
  info: (msg: string) => write("INFO", msg),
  error: (msg: string) => write("ERROR", msg),
  step: (n: number, total: number, msg: string) =>
    write(`STEP ${n}/${total}`, msg),
};
