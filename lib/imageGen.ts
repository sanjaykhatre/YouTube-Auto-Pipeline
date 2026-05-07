import path from "path";
import fs from "fs";
import axios from "axios";
import { Scene } from "./gemini";

export interface ClipInfo {
  path: string;
  duration: number; // max 3 seconds
}

/**
 * Downloads multiple short stock video clips per scene from Pexels.
 * Each clip corresponds to one videoQuery and will be shown for ~3 seconds.
 */
export async function generateSceneVideos(
  scenes: Scene[],
  outputDir: string
): Promise<ClipInfo[]> {
  fs.mkdirSync(outputDir, { recursive: true });
  const apiKey = process.env.PEXELS_API_KEY;
  if (!apiKey) throw new Error("Missing PEXELS_API_KEY env var");

  const clips: ClipInfo[] = [];
  const usedIds = new Set<number>();
  let clipIndex = 0;

  for (const scene of scenes) {
    for (const query of scene.videoQueries) {
      const outputPath = path.join(outputDir, `clip_${clipIndex}.mp4`);
      const cleanQuery = query.replace(/["'.]/g, "");

      let downloaded = false;

      // Try exact query first
      downloaded = await tryDownload(cleanQuery, outputPath, apiKey, usedIds);

      // Retry with simplified query if failed
      if (!downloaded) {
        const simpleQuery = cleanQuery.split(" ").slice(0, 2).join(" ");
        downloaded = await tryDownload(simpleQuery, outputPath, apiKey, usedIds);
      }

      // Skip this clip if both attempts fail (ffmpeg will stretch others)
      if (downloaded) {
        clips.push({ path: outputPath, duration: 3 });
        clipIndex++;
      }
    }
  }

  if (clips.length === 0) {
    throw new Error("Failed to download any video clips from Pexels");
  }

  return clips;
}

async function tryDownload(
  query: string,
  outputPath: string,
  apiKey: string,
  usedIds: Set<number>
): Promise<boolean> {
  try {
    const res = await axios.get("https://api.pexels.com/videos/search", {
      params: { query, per_page: 10, size: "medium", orientation: "landscape" },
      headers: { Authorization: apiKey },
      timeout: 10000,
    });

    const videos = res.data?.videos ?? [];
    // Pick an unused video, prefer shorter ones (more relevant, faster download)
    const sorted = videos
      .filter((v: any) => !usedIds.has(v.id))
      .sort((a: any, b: any) => a.duration - b.duration);

    const video = sorted[0] ?? videos[0];
    if (!video) return false;

    usedIds.add(video.id);

    // Prefer HD landscape file
    const file =
      video.video_files.find((f: any) => f.quality === "hd" && f.width >= 1280) ??
      video.video_files.find((f: any) => f.quality === "hd") ??
      video.video_files.find((f: any) => f.width >= 960) ??
      video.video_files[0];

    if (!file?.link) return false;

    const videoRes = await axios.get(file.link, {
      responseType: "arraybuffer",
      timeout: 30000,
    });

    if (videoRes.data?.byteLength > 5000) {
      fs.writeFileSync(outputPath, Buffer.from(videoRes.data));
      return true;
    }
  } catch {
    // silent fail
  }
  return false;
}
