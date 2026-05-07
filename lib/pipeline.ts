import path from "path";
import fs from "fs";
import ffmpeg from "fluent-ffmpeg";
import {
  getJob,
  updateStep,
  completeJob,
  failJob,
} from "./jobStore";
import { generateScript } from "./gemini";
import { generateSceneVideos } from "./imageGen";
import { generateVoiceover } from "./tts";
import { assembleVideo } from "./ffmpeg";
import { generateThumbnail } from "./thumbnail";

export interface PipelineParams {
  topic: string;
  style: string;
  audience: string;
  length: "short" | "medium" | "long";
  voice: string;
  tone: string;
  backgroundStyle: string;
}

function jobDir(jobId: string): string {
  const dir = path.join(process.cwd(), "output", jobId);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export async function runPipeline(
  jobId: string,
  params: PipelineParams
): Promise<void> {
  const job = getJob(jobId);
  if (!job) return;

  const dir = jobDir(jobId);

  try {
    // Step 1 — Script + Scenes
    updateStep(job, 0, "in_progress");
    const result = await generateScript({
      topic: params.topic,
      style: params.style,
      audience: params.audience,
      length: params.length,
      tone: params.tone,
    });
    const { scenes, ...metadata } = result;
    updateStep(job, 0, "done");

    // Step 2 — Scene video clips
    updateStep(job, 1, "in_progress");
    const clips = await generateSceneVideos(scenes, path.join(dir, "clips"));
    updateStep(job, 1, "done");

    // Step 3 — Voiceover
    updateStep(job, 2, "in_progress");
    const voiceoverPath = path.join(dir, "voiceover.mp3");
    await generateVoiceover(metadata.script, voiceoverPath, params.voice);
    updateStep(job, 2, "done");

    // Step 4 — Assemble video
    updateStep(job, 3, "in_progress");
    const videoPath = path.join(dir, "video.mp4");
    await assembleVideo(voiceoverPath, videoPath, clips, false);
    updateStep(job, 3, "done");

    // Step 5 — Thumbnail (extract frame from first clip)
    updateStep(job, 4, "in_progress");
    const thumbnailPath = path.join(dir, "thumbnail.jpg");
    const framePath = path.join(dir, "frame.jpg");
    await extractFrame(clips[0].path, framePath);
    await generateThumbnail(metadata.title, thumbnailPath, framePath);
    updateStep(job, 4, "done");

    // Step 6 — Prepare preview
    updateStep(job, 5, "in_progress");
    await new Promise((r) => setTimeout(r, 300));
    updateStep(job, 5, "done");

    // Step 7 — Ready
    updateStep(job, 6, "done");

    completeJob(job, metadata, videoPath, thumbnailPath);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    failJob(job, msg);
  }
}

function extractFrame(videoPath: string, outputPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    ffmpeg(videoPath)
      .screenshots({ count: 1, timemarks: ["00:00:01"], filename: path.basename(outputPath), folder: path.dirname(outputPath), size: "1280x720" })
      .on("end", () => resolve())
      .on("error", (err) => reject(err));
  });
}
