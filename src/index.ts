import { loadConfig } from "./config.js";
import { logger } from "./utils/logger.js";
import { pickTopic } from "./utils/topicPicker.js";
import { ensureOutputDir, outputPath, cleanup } from "./utils/fileManager.js";
import { generateScript } from "./agents/scriptWriter.js";
import { generateVoiceover } from "./agents/voiceGenerator.js";
import { assembleVideo } from "./agents/videoAssembler.js";
import { generateThumbnail } from "./agents/thumbnailGen.js";
import { uploadToYouTube } from "./agents/youtubeUploader.js";

const TOTAL_STEPS = 8;

async function run(): Promise<void> {
  logger.info("=== YouTube Auto-Upload Pipeline started ===");
  ensureOutputDir();

  const config = loadConfig();

  // STEP 1 — Pick topic
  logger.step(1, TOTAL_STEPS, "Picking topic...");
  const topic = await pickTopic(config.channelNiche, config.anthropicApiKey);

  // STEP 2 — Generate script
  logger.step(2, TOTAL_STEPS, "Generating script...");
  const script = await generateScript(
    topic,
    config.channelNiche,
    config.anthropicApiKey
  );

  // STEP 3 — Generate voiceover
  logger.step(3, TOTAL_STEPS, "Generating voiceover...");
  const voiceoverPath = outputPath("voiceover.mp3");
  await generateVoiceover(script.script, voiceoverPath);

  // STEP 4 — Assemble video
  logger.step(4, TOTAL_STEPS, "Assembling video with FFmpeg...");
  const videoPath = outputPath("final_video.mp4");
  await assembleVideo(voiceoverPath, videoPath, config.backgroundMusicEnabled);

  // STEP 5 — Generate thumbnail
  logger.step(5, TOTAL_STEPS, "Generating thumbnail...");
  const thumbnailPath = outputPath("thumbnail.jpg");
  await generateThumbnail(script.title, thumbnailPath);

  // STEP 6 — (Metadata already included in script from step 2)
  logger.step(6, TOTAL_STEPS, "Metadata ready (title, description, tags).");

  // STEP 7 — Upload to YouTube
  logger.step(7, TOTAL_STEPS, "Uploading to YouTube...");
  const videoId = await uploadToYouTube(videoPath, thumbnailPath, script, {
    clientId: config.youtubeClientId,
    clientSecret: config.youtubeClientSecret,
    refreshToken: config.youtubeRefreshToken,
    privacy: config.videoPrivacy,
  });
  logger.info(`Published: https://www.youtube.com/watch?v=${videoId}`);

  // STEP 8 — Cleanup
  logger.step(8, TOTAL_STEPS, "Cleaning up temporary files...");
  cleanup();

  logger.info("=== Pipeline completed successfully ===");
}

run().catch((err: Error) => {
  logger.error(`Pipeline failed: ${err.message}`);
  logger.error(err.stack ?? "");
  process.exit(1);
});
