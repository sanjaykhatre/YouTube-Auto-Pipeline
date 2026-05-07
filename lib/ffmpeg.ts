import fs from "fs";
import path from "path";
import ffmpeg from "fluent-ffmpeg";
import { ClipInfo } from "./imageGen";

const MUSIC = path.join(process.cwd(), "assets", "music.mp3");
const CLIP_DURATION = 3; // seconds per clip
const CROSSFADE = 0.3; // fast transition between clips

export async function assembleVideo(
  voiceoverPath: string,
  videoPath: string,
  clips: ClipInfo[],
  useBgMusic = false
): Promise<void> {
  const totalDuration = await getAudioDuration(voiceoverPath);
  const clipCount = clips.length;

  // Calculate how long each clip should be to fill the audio
  const effectiveClipDuration = totalDuration / clipCount;

  return new Promise((resolve, reject) => {
    const cmd = ffmpeg();

    // Add each clip with loop (in case clip is shorter than needed) and trim
    for (const clip of clips) {
      cmd.input(clip.path).inputOptions([
        "-stream_loop", "-1",
        "-t", effectiveClipDuration.toFixed(2),
      ]);
    }

    // Voiceover
    cmd.input(voiceoverPath);
    if (useBgMusic && fs.existsSync(MUSIC)) {
      cmd.input(MUSIC);
    }

    const filters: string[] = [];
    const segments: string[] = [];

    // Scale and normalize each clip
    for (let i = 0; i < clipCount; i++) {
      filters.push(
        `[${i}:v]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,fps=30,setpts=PTS-STARTPTS,format=yuv420p[v${i}]`
      );
      segments.push(`[v${i}]`);
    }

    // Chain xfade transitions between all clips
    if (clipCount > 1) {
      const transitions = ["fade", "fadeblack", "slideleft", "slideright", "slideup", "slidedown", "dissolve", "wipeleft", "wiperight"];
      let prev = segments[0];

      for (let i = 1; i < clipCount; i++) {
        const out = i < clipCount - 1 ? `[cf${i}]` : "[vout]";
        const offset = effectiveClipDuration * i - CROSSFADE * i;
        const transition = transitions[i % transitions.length];
        filters.push(
          `${prev}${segments[i]}xfade=transition=${transition}:duration=${CROSSFADE}:offset=${offset.toFixed(2)}${out}`
        );
        prev = out;
      }
    } else {
      filters.push(`${segments[0]}copy[vout]`);
    }

    // Audio
    const audioIdx = clipCount;
    if (useBgMusic && fs.existsSync(MUSIC)) {
      const musicIdx = clipCount + 1;
      filters.push(
        `[${audioIdx}:a]aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo[voice]`,
        `[${musicIdx}:a]aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo,volume=0.12[music]`,
        `[voice][music]amix=inputs=2:duration=first[aout]`
      );
    } else {
      filters.push(
        `[${audioIdx}:a]aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo[aout]`
      );
    }

    cmd
      .complexFilter(filters)
      .outputOptions([
        "-map [vout]",
        "-map [aout]",
        "-c:v libx264",
        "-preset fast",
        "-crf 23",
        "-c:a aac",
        "-b:a 128k",
        "-shortest",
        "-movflags +faststart",
      ])
      .output(videoPath)
      .on("end", () => resolve())
      .on("error", (err) => reject(new Error(`FFmpeg: ${err.message}`)))
      .run();
  });
}

function getAudioDuration(filePath: string): Promise<number> {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err, metadata) => {
      if (err) return reject(err);
      resolve(metadata.format.duration ?? 60);
    });
  });
}
