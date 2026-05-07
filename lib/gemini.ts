import Anthropic from "@anthropic-ai/sdk";
import { Metadata } from "./jobStore";

export interface GenerateParams {
  topic: string;
  style: string;
  audience: string;
  length: "short" | "medium" | "long";
  tone: string;
}

export interface Scene {
  text: string;
  videoQueries: string[];
}

const WORD_COUNT: Record<string, number> = {
  short: 300,
  medium: 600,
  long: 1200,
};

export async function generateScript(
  params: GenerateParams
): Promise<Metadata & { scenes: Scene[] }> {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });
  const words = WORD_COUNT[params.length] ?? 600;
  const sceneCount = params.length === "short" ? 4 : params.length === "long" ? 8 : 6;

  const prompt = `You are a professional YouTube content creator and video editor.

Topic: "${params.topic}"
Style: ${params.style}
Target Audience: ${params.audience}
Tone: ${params.tone}
Script Length: approximately ${words} words

Create a complete YouTube video package. Split the script into exactly ${sceneCount} scenes. For each scene, provide multiple very specific video search queries (one per 2-3 seconds of narration). Return ONLY valid JSON (no markdown fences, no extra text):
{
  "title": "YouTube title under 60 characters",
  "description": "150-200 word description with keywords and call-to-action",
  "tags": ["exactly 10 relevant SEO tag strings"],
  "script": "Full combined script for text-to-speech — no markdown, no bullet points, no special characters.",
  "scenes": [
    {
      "text": "The narration text for this scene segment",
      "videoQueries": ["very specific 2-4 word video query for each concept mentioned"]
    }
  ]
}

Rules for scenes:
- Each scene's "text" should be a portion of the full script (all scenes combined = full script)
- Each scene should have 3-6 videoQueries — one for every 2-3 seconds of narration
- videoQueries must be HIGHLY SPECIFIC and directly match what is being said (e.g. "pouring hot water kettle", "child sipping from cup", "honey dripping spoon")
- NEVER use generic queries like "background" or "abstract". Always describe a concrete visual action or object
- Think like a video editor: what B-roll footage would you cut to at each moment?
- Open with a strong hook. Close with a clear call-to-action.`;

  const message = await client.messages.create({
    model: "claude-sonnet-4-5-20250929",
    max_tokens: 4000,
    messages: [{ role: "user", content: prompt }],
  });

  const text = message.content[0].type === "text" ? message.content[0].text : "";
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Claude did not return valid JSON");

  const parsed = JSON.parse(jsonMatch[0]);
  if (!parsed.title || !parsed.description || !Array.isArray(parsed.tags) || !parsed.script || !Array.isArray(parsed.scenes)) {
    throw new Error("Claude response missing required fields");
  }

  return parsed;
}
