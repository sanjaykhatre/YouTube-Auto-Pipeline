import fs from "fs";
import { google } from "googleapis";
import { Metadata } from "./jobStore";

export async function uploadToYouTube(
  videoPath: string,
  thumbnailPath: string,
  metadata: Metadata,
  privacy = "public"
): Promise<string> {
  const oauth2 = new google.auth.OAuth2(
    process.env.YOUTUBE_CLIENT_ID,
    process.env.YOUTUBE_CLIENT_SECRET,
    "http://localhost:3000/oauth2callback"
  );
  oauth2.setCredentials({ refresh_token: process.env.YOUTUBE_REFRESH_TOKEN });

  const youtube = google.youtube({ version: "v3", auth: oauth2 });

  const uploadRes = await youtube.videos.insert({
    part: ["snippet", "status"],
    requestBody: {
      snippet: {
        title: metadata.title,
        description: metadata.description,
        tags: metadata.tags,
        categoryId: "22",
      },
      status: {
        privacyStatus: privacy,
        selfDeclaredMadeForKids: false,
      },
    },
    media: {
      mimeType: "video/mp4",
      body: fs.createReadStream(videoPath),
    },
  });

  const videoId = uploadRes.data.id;
  if (!videoId) throw new Error("YouTube upload returned no video ID");

  // Thumbnail upload requires channel verification — skip if it fails
  try {
    await youtube.thumbnails.set({
      videoId,
      media: {
        mimeType: "image/jpeg",
        body: fs.createReadStream(thumbnailPath),
      },
    });
  } catch (err: any) {
    console.warn("[youtube] Thumbnail upload failed (channel may need verification):", err?.message);
  }

  return `https://www.youtube.com/watch?v=${videoId}`;
}
