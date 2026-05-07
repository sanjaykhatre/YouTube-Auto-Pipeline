/**
 * One-time script to obtain a YouTube OAuth2 refresh token.
 * Run: npm run setup-oauth
 * Then paste the printed refresh_token into your .env file.
 */
import http from "http";
import { google } from "googleapis";
import open from "open";
import dotenv from "dotenv";

dotenv.config();

const CLIENT_ID = process.env.YOUTUBE_CLIENT_ID;
const CLIENT_SECRET = process.env.YOUTUBE_CLIENT_SECRET;
const REDIRECT_URI = "http://localhost:3000/oauth2callback";

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error(
    "Error: YOUTUBE_CLIENT_ID and YOUTUBE_CLIENT_SECRET must be set in .env"
  );
  process.exit(1);
}

const oauth2 = new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI);

const SCOPES = [
  "https://www.googleapis.com/auth/youtube.upload",
  "https://www.googleapis.com/auth/youtube",
];

const authUrl = oauth2.generateAuthUrl({
  access_type: "offline",
  scope: SCOPES,
  prompt: "consent",
});

console.log("\nOpening browser for YouTube OAuth2 authorization...");
console.log("If browser does not open, visit this URL manually:\n");
console.log(authUrl, "\n");

open(authUrl);

const server = http.createServer(async (req, res) => {
  if (!req.url?.startsWith("/oauth2callback")) return;

  const url = new URL(req.url, "http://localhost:3000");
  const code = url.searchParams.get("code");

  if (!code) {
    res.end("No authorization code received.");
    return;
  }

  try {
    const { tokens } = await oauth2.getToken(code);
    res.end(
      "<h2>Authorization successful! You can close this tab.</h2>"
    );

    console.log("\n✅ Authorization successful!\n");
    console.log("Add this to your .env file:\n");
    console.log(`YOUTUBE_REFRESH_TOKEN=${tokens.refresh_token}\n`);

    if (!tokens.refresh_token) {
      console.warn(
        "Warning: No refresh_token returned. Make sure you revoked access first at:\n" +
          "https://myaccount.google.com/permissions\n" +
          "Then re-run this script.\n"
      );
    }
  } catch (err) {
    res.end("Error exchanging code for tokens.");
    console.error("Token exchange error:", err);
  } finally {
    server.close();
  }
});

server.listen(3000, () => {
  console.log("Listening on http://localhost:3000 for OAuth callback...");
});
