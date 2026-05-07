import dotenv from "dotenv";
import { Config } from "./types/index.js";

dotenv.config();

function require(name: string): string {
  const val = process.env[name];
  if (!val) throw new Error(`Missing required env var: ${name}`);
  return val;
}

export function loadConfig(): Config {
  return {
    anthropicApiKey: require("ANTHROPIC_API_KEY"),
    youtubeClientId: require("YOUTUBE_CLIENT_ID"),
    youtubeClientSecret: require("YOUTUBE_CLIENT_SECRET"),
    youtubeRefreshToken: require("YOUTUBE_REFRESH_TOKEN"),
    channelNiche: process.env.YOUTUBE_CHANNEL_NICHE ?? "personal finance tips",
    videoPrivacy: (process.env.VIDEO_PRIVACY as Config["videoPrivacy"]) ?? "public",
    backgroundMusicEnabled: process.env.BACKGROUND_MUSIC_ENABLED === "true",
  };
}
