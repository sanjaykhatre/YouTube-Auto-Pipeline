import fs from "fs";
import path from "path";
import ffmpeg from "fluent-ffmpeg";

const MAX_BYTES = 4500; // stay under 5000 byte limit

const VOICE_MAP: Record<string, { languageCode: string; name: string; ssmlGender: string }> = {
  'en-us-male': { languageCode: 'en-US', name: 'en-US-Neural2-D', ssmlGender: 'MALE' },
  'en-us-female': { languageCode: 'en-US', name: 'en-US-Neural2-F', ssmlGender: 'FEMALE' },
  'en-us-conversational': { languageCode: 'en-US', name: 'en-US-Neural2-J', ssmlGender: 'MALE' },
  'en-gb-male': { languageCode: 'en-GB', name: 'en-GB-Neural2-B', ssmlGender: 'MALE' },
  'en-gb-female': { languageCode: 'en-GB', name: 'en-GB-Neural2-A', ssmlGender: 'FEMALE' },
  'en-au-male': { languageCode: 'en-AU', name: 'en-AU-Neural2-B', ssmlGender: 'MALE' },
  'en-au-female': { languageCode: 'en-AU', name: 'en-AU-Neural2-A', ssmlGender: 'FEMALE' },
};

export async function generateVoiceover(
  script: string,
  outputPath: string,
  voiceKey: string = 'en-us-male'
): Promise<void> {
  const voice = VOICE_MAP[voiceKey] || VOICE_MAP['en-us-male'];
  const apiKey = process.env.GOOGLE_TTS_API_KEY;
  if (!apiKey) throw new Error('Missing GOOGLE_TTS_API_KEY env var');

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  const chunks = splitText(script, MAX_BYTES);

  if (chunks.length === 1) {
    const audio = await synthesize(chunks[0], voice, apiKey);
    fs.writeFileSync(outputPath, audio);
  } else {
    // Synthesize each chunk, then concatenate
    const dir = path.dirname(outputPath);
    const partPaths: string[] = [];

    for (let i = 0; i < chunks.length; i++) {
      const partPath = path.join(dir, `tts_part_${i}.mp3`);
      const audio = await synthesize(chunks[i], voice, apiKey);
      fs.writeFileSync(partPath, audio);
      partPaths.push(partPath);
    }

    await concatAudio(partPaths, outputPath);

    // Cleanup parts
    for (const p of partPaths) fs.unlinkSync(p);
  }

  console.log(`[tts] Voiceover saved to ${outputPath}`);
}

async function synthesize(
  text: string,
  voice: { languageCode: string; name: string; ssmlGender: string },
  apiKey: string
): Promise<Buffer> {
  const response = await fetch(
    `https://texttospeech.googleapis.com/v1/text:synthesize?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        input: { text },
        voice: { languageCode: voice.languageCode, name: voice.name, ssmlGender: voice.ssmlGender },
        audioConfig: { audioEncoding: 'MP3', speakingRate: 1.0, pitch: 0.0 },
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Google TTS API error: ${error}`);
  }

  const data = await response.json();
  return Buffer.from(data.audioContent, 'base64');
}

function splitText(text: string, maxBytes: number): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    const candidate = current ? current + " " + sentence.trim() : sentence.trim();
    if (Buffer.byteLength(candidate, "utf-8") > maxBytes) {
      if (current) chunks.push(current);
      current = sentence.trim();
    } else {
      current = candidate;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function concatAudio(parts: string[], outputPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const listFile = outputPath + ".txt";
    const content = parts.map((p) => `file '${p}'`).join("\n");
    fs.writeFileSync(listFile, content);

    ffmpeg()
      .input(listFile)
      .inputOptions(["-f", "concat", "-safe", "0"])
      .outputOptions(["-c", "copy"])
      .output(outputPath)
      .on("end", () => { fs.unlinkSync(listFile); resolve(); })
      .on("error", (err) => reject(new Error(`FFmpeg concat: ${err.message}`)))
      .run();
  });
}

export const AVAILABLE_VOICES = [
  { key: 'en-us-male', label: 'English US (Male)' },
  { key: 'en-us-female', label: 'English US (Female)' },
  { key: 'en-us-conversational', label: 'English US (Conversational)' },
  { key: 'en-gb-male', label: 'English UK (Male)' },
  { key: 'en-gb-female', label: 'English UK (Female)' },
  { key: 'en-au-male', label: 'English Australian (Male)' },
  { key: 'en-au-female', label: 'English Australian (Female)' },
];
