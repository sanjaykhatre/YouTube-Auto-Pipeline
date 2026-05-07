import Anthropic from "@anthropic-ai/sdk";
import { VideoScript } from "../types/index.js";
import { logger } from "../utils/logger.js";

export async function generateScript(
  topic: string,
  niche: string,
  apiKey: string
): Promise<VideoScript> {
  const client = new Anthropic({ apiKey });

  const prompt = `You are a professional YouTube scriptwriter specializing in ${niche}.

Write a complete YouTube video script for the topic: "${topic}"

Requirements:
- Script length: 300-500 words
- Written specifically for text-to-speech (no markdown, no special characters, no bullet points, no asterisks)
- Start with a strong hook (first 15 seconds grabs attention)
- Body covers 3-4 key points clearly
- End with a call-to-action (like, subscribe, comment)
- Natural conversational tone, simple sentences
- Generate an SEO-optimized title (max 70 chars)
- Write a compelling description (150-200 words) with keywords
- Provide exactly 10 relevant SEO tags as an array of strings

Respond with ONLY valid JSON in this exact format:
{
  "title": "video title here",
  "description": "video description here",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5", "tag6", "tag7", "tag8", "tag9", "tag10"],
  "script": "full script text here"
}`;

  const message = await client.messages.create({
    model: "claude-haiku-4-5",
    max_tokens: 1500,
    messages: [{ role: "user", content: prompt }],
  });

  const raw =
    message.content[0].type === "text" ? message.content[0].text : "";

  // Extract JSON even if model adds surrounding text
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Claude did not return valid JSON in script response");
  }

  const parsed: VideoScript = JSON.parse(jsonMatch[0]);

  if (!parsed.title || !parsed.description || !parsed.tags || !parsed.script) {
    throw new Error("Script JSON is missing required fields");
  }
  if (!Array.isArray(parsed.tags) || parsed.tags.length !== 10) {
    throw new Error("Script JSON must contain exactly 10 tags");
  }

  logger.info(`Script generated — title: "${parsed.title}"`);
  return parsed;
}
