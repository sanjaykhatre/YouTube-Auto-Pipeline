export interface VideoScript {
  title: string;
  description: string;
  tags: string[];
  script: string;
}

export interface PipelineContext {
  topic: string;
  script: VideoScript;
  voiceoverPath: string;
  videoPath: string;
  thumbnailPath: string;
}

export interface Config {
  anthropicApiKey: string;
  youtubeClientId: string;
  youtubeClientSecret: string;
  youtubeRefreshToken: string;
  channelNiche: string;
  videoPrivacy: "public" | "unlisted" | "private";
  backgroundMusicEnabled: boolean;
}
