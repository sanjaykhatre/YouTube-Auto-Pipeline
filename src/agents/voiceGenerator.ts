import gtts from "node-gtts";
import { logger } from "../utils/logger.js";

export async function generateVoiceover(
  text: string,
  outputPath: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    gtts("en").save(outputPath, text, (err: Error | null) => {
      if (err) {
        reject(new Error(`node-gtts error: ${err.message}`));
      } else {
        logger.info(`Voiceover saved to ${outputPath}`);
        resolve();
      }
    });
  });
}
