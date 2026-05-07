import fs from "fs";
import path from "path";
import Anthropic from "@anthropic-ai/sdk";
import { logger } from "./logger.js";

const TOPICS_FILE = path.resolve("assets/topics.json");

export async function pickTopic(
  niche: string,
  apiKey: string
): Promise<string> {
  if (fs.existsSync(TOPICS_FILE)) {
    const topics: string[] = JSON.parse(fs.readFileSync(TOPICS_FILE, "utf-8"));
    if (topics.length > 0) {
      // Rotate deterministically by day so each run gets a different topic
      const dayIndex = Math.floor(Date.now() / 86_400_000);
      // Use two topics per day (morning / evening) based on half-day index
      const halfDayIndex = Math.floor(Date.now() / 43_200_000);
      const topic = topics[halfDayIndex % topics.length];
      logger.info(`Picked topic from topics.json: "${topic}"`);
      return topic;
    }
  }

  logger.info("topics.json not found or empty — generating topic via Claude");
  const client = new Anthropic({ apiKey });
  const message = await client.messages.create({
    model: "claude-haiku-4-5",
    max_tokens: 100,
    messages: [
      {
        role: "user",
        content: `Generate one specific, engaging YouTube video topic for the niche: "${niche}".
Return ONLY the topic title, nothing else. Make it clickable and specific.`,
      },
    ],
  });

  const topic =
    message.content[0].type === "text"
      ? message.content[0].text.trim()
      : "5 Money Habits That Will Change Your Life";

  logger.info(`Claude generated topic: "${topic}"`);
  return topic;
}
