import fs from "fs";
import { google } from "googleapis";
import { logger } from "../utils/logger.js";
import { VideoScript } from "../types/index.js";

interface UploadConfig {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  privacy: string;
}

export async function uploadToYouTube(
  videoPath: string,
  thumbnailPath: string,
  script: VideoScript,
  config: UploadConfig
): Promise<string> {
  const oauth2 = new google.auth.OAuth2(
    config.clientId,
    config.clientSecret,
    "http://localhost:3000/oauth2callback"
  );

  oauth2.setCredentials({ refresh_token: config.refreshToken });

  const youtube = google.youtube({ version: "v3", auth: oauth2 });

  logger.info("Uploading video to YouTube...");

  const uploadResponse = await youtube.videos.insert({
    part: ["snippet", "status"],
    requestBody: {
      snippet: {
        title: script.title,
        description: script.description,
        tags: script.tags,
        categoryId: "22",
      },
      status: {
        privacyStatus: config.privacy,
        selfDeclaredMadeForKids: false,
      },
    },
    media: {
      mimeType: "video/mp4",
      body: fs.createReadStream(videoPath),
    },
  });

  const videoId = uploadResponse.data.id;
  if (!videoId) throw new Error("YouTube upload returned no video ID");

  logger.info(`Video uploaded — ID: ${videoId}`);

  // Set thumbnail
  logger.info("Setting thumbnail...");
  await youtube.thumbnails.set({
    videoId,
    media: {
      mimeType: "image/jpeg",
      body: fs.createReadStream(thumbnailPath),
    },
  });

  logger.info(`Thumbnail set for video ${videoId}`);
  return videoId;
}
