# YouTube Auto-Upload Pipeline

Fully automated pipeline that generates and uploads YouTube videos twice daily using Claude AI, Google TTS, FFmpeg, and the YouTube Data API — at near-zero cost.

---

## Prerequisites

- **Node.js 20+** — [nodejs.org](https://nodejs.org)
- **FFmpeg** — `brew install ffmpeg` (Mac) / `sudo apt-get install ffmpeg` (Linux)
- **Google Cloud project** with Text-to-Speech API enabled
- **YouTube Data API v3** enabled on the same (or another) Google Cloud project
- **Anthropic API key** — [console.anthropic.com](https://console.anthropic.com)

---

## Quick Start

```bash
git clone <your-repo>
cd youtube-auto-pipeline
npm install
cp .env.example .env
# Fill in your .env values (see below)
npm run setup-oauth   # one-time step — gets YouTube refresh token
npm run build && npm run start
```

---

## Step-by-Step Setup

### 1. Anthropic API Key
1. Go to [console.anthropic.com](https://console.anthropic.com) → API Keys
2. Create a key and paste it as `ANTHROPIC_API_KEY` in `.env`

### 2. Google TTS API Key
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a project (or use an existing one)
3. Enable **Cloud Text-to-Speech API**
4. Go to **APIs & Services → Credentials → Create API Key**
5. Paste the key as `GOOGLE_TTS_API_KEY` in `.env`
6. Free tier: **1 million characters/month** (Neural2 voices: 1M chars free, then $0.000016/char)

### 3. YouTube OAuth2 Setup (one-time)
1. In Google Cloud Console, enable **YouTube Data API v3**
2. Go to **APIs & Services → Credentials → Create OAuth 2.0 Client ID**
   - Application type: **Web application**
   - Authorized redirect URIs: `http://localhost:3000/oauth2callback`
3. Copy the **Client ID** and **Client Secret** into `.env`
4. Run the OAuth helper:
   ```bash
   npm run setup-oauth
   ```
5. A browser window will open — authorize your YouTube account
6. The script prints a `YOUTUBE_REFRESH_TOKEN` — paste it into `.env`

> If you don't get a refresh_token, revoke existing access at [myaccount.google.com/permissions](https://myaccount.google.com/permissions) and re-run.

### 4. Add a Background Image
Place a **1280×720** JPG image at `assets/background.jpg`. This is used as the video background and thumbnail base.

### 5. (Optional) Background Music
Place a royalty-free MP3 at `assets/music.mp3` and set `BACKGROUND_MUSIC_ENABLED=true` in `.env`.

---

## Populating topics.json

Edit `assets/topics.json` — it's a simple JSON array of topic strings:

```json
[
  "5 Money Habits That Will Make You Rich Before 30",
  "How to Save $1000 in 30 Days",
  ...
]
```

- Add at least 30 topics to avoid repeats for 2 weeks
- The pipeline selects topics deterministically by time-of-day slot, cycling through the list
- If the file is empty or missing, Claude generates a topic automatically

---

## Deploying to GitHub Actions

1. Push your repo to GitHub (`.env` is gitignored — never commit it)
2. Go to **Settings → Secrets and variables → Actions**
3. Add each key from `.env.example` as a **Repository Secret**
4. The workflow runs automatically at **8:00 AM and 8:00 PM UTC** daily
5. Trigger manually via **Actions → YouTube Auto Upload → Run workflow**

---

## Changing the Niche, Voice, or Schedule

| What | Where |
|------|-------|
| Channel niche | `YOUTUBE_CHANNEL_NICHE` in `.env` or GitHub Secret |
| TTS voice | Edit `voiceGenerator.ts` → change `name` field (see [voice list](https://cloud.google.com/text-to-speech/docs/voices)) |
| Upload schedule | Edit `.github/workflows/upload.yml` → `cron:` line |
| Video privacy | `VIDEO_PRIVACY=public/unlisted/private` in `.env` |
| Script length | Edit the prompt in `scriptWriter.ts` |

---

## Free Tier Limits

| Service | Free Tier | Estimated Monthly Usage (2x/day) |
|---------|-----------|----------------------------------|
| Anthropic Claude Haiku | ~$0.80/M input tokens | ~$0.50–$2/month |
| Google TTS Neural2 | 1M chars/month | ~300K chars/month |
| YouTube Data API v3 | 10,000 units/day | ~1,600 units/day |
| GitHub Actions | 2,000 min/month | ~600 min/month |

---

## Pipeline Steps

```
[STEP 1/8] Pick topic from topics.json (or generate via Claude)
[STEP 2/8] Generate script, title, description, tags via Claude Haiku
[STEP 3/8] Convert script to MP3 via Google TTS Neural2
[STEP 4/8] Assemble MP4 with FFmpeg (image loop + audio)
[STEP 5/8] Generate thumbnail (sharp SVG overlay on background)
[STEP 6/8] Metadata ready
[STEP 7/8] Upload video + thumbnail to YouTube via OAuth2
[STEP 8/8] Clean up output/ directory
```

---

## Troubleshooting

- **"Missing required env var"** — check all variables are set in `.env` or GitHub Secrets
- **"FFmpeg error"** — ensure FFmpeg is installed: `ffmpeg -version`
- **"No refresh_token"** — revoke app access and re-run `npm run setup-oauth`
- **YouTube quota exceeded** — each upload costs ~1,600 units; free quota is 10,000/day
- **Pipeline log** — check `pipeline.log` in the project root for timestamped step logs
