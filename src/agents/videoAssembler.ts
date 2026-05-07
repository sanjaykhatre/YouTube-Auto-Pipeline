import fs from "fs";
import path from "path";
import ffmpeg from "fluent-ffmpeg";
import { logger } from "../utils/logger.js";

const BACKGROUND = path.resolve("assets/background.jpg");
const MUSIC = path.resolve("assets/music.mp3");

export async function assembleVideo(
  voiceoverPath: string,
  outputPath: string,
  useBgMusic: boolean
): Promise<void> {
  return new Promise((resolve, reject) => {
    const cmd = ffmpeg();

    // Loop background image
    cmd.input(BACKGROUND).inputOptions(["-loop", "1"]);

    // Main voiceover
    cmd.input(voiceoverPath);

    if (useBgMusic && fs.existsSync(MUSIC)) {
      // Mix voiceover with low-volume background music
      cmd.input(MUSIC);
      cmd
        .complexFilter([
          // Scale image to 1280x720
          "[0:v]scale=1280:720,format=yuv420p[v]",
          // Mix audio: voiceover at full + music at 10%
          "[1:a]aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo[voice]",
          "[2:a]aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo,volume=0.1[music]",
          "[voice][music]amix=inputs=2:duration=first[a]",
        ])
        .outputOptions([
          "-map [v]",
          "-map [a]",
          "-c:v libx264",
          "-c:a aac",
          "-b:a 128k",
          "-shortest",
          "-movflags +faststart",
        ]);
    } else {
      cmd
        .complexFilter([
          "[0:v]scale=1280:720,format=yuv420p[v]",
        ])
        .outputOptions([
          "-map [v]",
          "-map 1:a",
          "-c:v libx264",
          "-c:a aac",
          "-b:a 128k",
          "-shortest",
          "-movflags +faststart",
        ]);
    }

    cmd
      .output(outputPath)
      .on("start", (cmdLine) => logger.info(`FFmpeg started: ${cmdLine}`))
      .on("end", () => {
        logger.info(`Video assembled at ${outputPath}`);
        resolve();
      })
      .on("error", (err) => reject(new Error(`FFmpeg error: ${err.message}`)))
      .run();
  });
}
