module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),
"[externals]/events [external] (events, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("events", () => require("events"));

module.exports = mod;
}),
"[project]/lib/jobStore.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "completeJob",
    ()=>completeJob,
    "createJob",
    ()=>createJob,
    "failJob",
    ()=>failJob,
    "getJob",
    ()=>getJob,
    "updateStep",
    ()=>updateStep
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$events__$5b$external$5d$__$28$events$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/events [external] (events, cjs)");
;
const jobs = /*TURBOPACK member replacement*/ __turbopack_context__.g.__jobStore ?? (/*TURBOPACK member replacement*/ __turbopack_context__.g.__jobStore = new Map());
const STEP_LABELS = [
    "Generating Script",
    "Generating Background Image",
    "Generating Voiceover",
    "Assembling Video",
    "Generating Thumbnail",
    "Preparing Preview",
    "Ready for Upload"
];
function createJob(id) {
    const job = {
        id,
        status: "running",
        steps: STEP_LABELS.map((label, i)=>({
                step: i + 1,
                label,
                status: "waiting"
            })),
        history: [],
        emitter: new __TURBOPACK__imported__module__$5b$externals$5d2f$events__$5b$external$5d$__$28$events$2c$__cjs$29$__["default"]()
    };
    job.emitter.setMaxListeners(100);
    jobs.set(id, job);
    return job;
}
function getJob(id) {
    return jobs.get(id);
}
function emit(job, event) {
    job.history.push(event);
    job.emitter.emit("event", event);
}
function updateStep(job, stepIndex, status) {
    const step = job.steps[stepIndex];
    step.status = status;
    if (status === "in_progress") step.startedAt = Date.now();
    if (status === "done" || status === "error") step.completedAt = Date.now();
    emit(job, {
        type: "progress",
        steps: job.steps
    });
}
function completeJob(job, metadata, videoPath, thumbnailPath) {
    job.status = "complete";
    job.metadata = metadata;
    job.videoPath = videoPath;
    job.thumbnailPath = thumbnailPath;
    emit(job, {
        type: "complete",
        metadata,
        videoUrl: `/api/preview/video?jobId=${job.id}`,
        thumbnailUrl: `/api/preview/thumbnail?jobId=${job.id}`
    });
}
function failJob(job, error) {
    job.status = "error";
    job.error = error;
    emit(job, {
        type: "error",
        error
    });
}
}),
"[externals]/path [external] (path, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),
"[externals]/fs [external] (fs, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("fs", () => require("fs"));

module.exports = mod;
}),
"[project]/lib/gemini.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "generateScript",
    ()=>generateScript
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$anthropic$2d$ai$2f$sdk$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@anthropic-ai/sdk/index.mjs [app-route] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$anthropic$2d$ai$2f$sdk$2f$client$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__Anthropic__as__default$3e$__ = __turbopack_context__.i("[project]/node_modules/@anthropic-ai/sdk/client.mjs [app-route] (ecmascript) <export Anthropic as default>");
;
const WORD_COUNT = {
    short: 300,
    medium: 600,
    long: 1200
};
async function generateScript(params) {
    const client = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$anthropic$2d$ai$2f$sdk$2f$client$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$export__Anthropic__as__default$3e$__["default"]({
        apiKey: process.env.ANTHROPIC_API_KEY
    });
    const words = WORD_COUNT[params.length] ?? 600;
    const sceneCount = params.length === "short" ? 4 : params.length === "long" ? 8 : 6;
    const prompt = `You are a professional YouTube content creator and video editor.

Topic: "${params.topic}"
Style: ${params.style}
Target Audience: ${params.audience}
Tone: ${params.tone}
Script Length: approximately ${words} words

Create a complete YouTube video package. Split the script into exactly ${sceneCount} scenes. For each scene, provide multiple very specific video search queries (one per 2-3 seconds of narration). Return ONLY valid JSON (no markdown fences, no extra text):
{
  "title": "YouTube title under 60 characters",
  "description": "150-200 word description with keywords and call-to-action",
  "tags": ["exactly 10 relevant SEO tag strings"],
  "script": "Full combined script for text-to-speech — no markdown, no bullet points, no special characters.",
  "scenes": [
    {
      "text": "The narration text for this scene segment",
      "videoQueries": ["very specific 2-4 word video query for each concept mentioned"]
    }
  ]
}

Rules for scenes:
- Each scene's "text" should be a portion of the full script (all scenes combined = full script)
- Each scene should have 3-6 videoQueries — one for every 2-3 seconds of narration
- videoQueries must be HIGHLY SPECIFIC and directly match what is being said (e.g. "pouring hot water kettle", "child sipping from cup", "honey dripping spoon")
- NEVER use generic queries like "background" or "abstract". Always describe a concrete visual action or object
- Think like a video editor: what B-roll footage would you cut to at each moment?
- Open with a strong hook. Close with a clear call-to-action.`;
    const message = await client.messages.create({
        model: "claude-sonnet-4-5-20250929",
        max_tokens: 4000,
        messages: [
            {
                role: "user",
                content: prompt
            }
        ]
    });
    const text = message.content[0].type === "text" ? message.content[0].text : "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("Claude did not return valid JSON");
    const parsed = JSON.parse(jsonMatch[0]);
    if (!parsed.title || !parsed.description || !Array.isArray(parsed.tags) || !parsed.script || !Array.isArray(parsed.scenes)) {
        throw new Error("Claude response missing required fields");
    }
    return parsed;
}
}),
"[externals]/util [external] (util, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("util", () => require("util"));

module.exports = mod;
}),
"[externals]/stream [external] (stream, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("stream", () => require("stream"));

module.exports = mod;
}),
"[externals]/http [external] (http, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("http", () => require("http"));

module.exports = mod;
}),
"[externals]/https [external] (https, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("https", () => require("https"));

module.exports = mod;
}),
"[externals]/url [external] (url, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("url", () => require("url"));

module.exports = mod;
}),
"[externals]/http2 [external] (http2, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("http2", () => require("http2"));

module.exports = mod;
}),
"[externals]/assert [external] (assert, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("assert", () => require("assert"));

module.exports = mod;
}),
"[externals]/tty [external] (tty, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("tty", () => require("tty"));

module.exports = mod;
}),
"[externals]/zlib [external] (zlib, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("zlib", () => require("zlib"));

module.exports = mod;
}),
"[project]/lib/imageGen.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "generateSceneVideos",
    ()=>generateSceneVideos
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/path [external] (path, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/fs [external] (fs, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/axios/lib/axios.js [app-route] (ecmascript)");
;
;
;
async function generateSceneVideos(scenes, outputDir) {
    __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].mkdirSync(outputDir, {
        recursive: true
    });
    const apiKey = process.env.PEXELS_API_KEY;
    if (!apiKey) throw new Error("Missing PEXELS_API_KEY env var");
    const clips = [];
    const usedIds = new Set();
    let clipIndex = 0;
    for (const scene of scenes){
        for (const query of scene.videoQueries){
            const outputPath = __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].join(outputDir, `clip_${clipIndex}.mp4`);
            const cleanQuery = query.replace(/["'.]/g, "");
            let downloaded = false;
            // Try exact query first
            downloaded = await tryDownload(cleanQuery, outputPath, apiKey, usedIds);
            // Retry with simplified query if failed
            if (!downloaded) {
                const simpleQuery = cleanQuery.split(" ").slice(0, 2).join(" ");
                downloaded = await tryDownload(simpleQuery, outputPath, apiKey, usedIds);
            }
            // Skip this clip if both attempts fail (ffmpeg will stretch others)
            if (downloaded) {
                clips.push({
                    path: outputPath,
                    duration: 3
                });
                clipIndex++;
            }
        }
    }
    if (clips.length === 0) {
        throw new Error("Failed to download any video clips from Pexels");
    }
    return clips;
}
async function tryDownload(query, outputPath, apiKey, usedIds) {
    try {
        const res = await __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].get("https://api.pexels.com/videos/search", {
            params: {
                query,
                per_page: 10,
                size: "medium",
                orientation: "landscape"
            },
            headers: {
                Authorization: apiKey
            },
            timeout: 10000
        });
        const videos = res.data?.videos ?? [];
        // Pick an unused video, prefer shorter ones (more relevant, faster download)
        const sorted = videos.filter((v)=>!usedIds.has(v.id)).sort((a, b)=>a.duration - b.duration);
        const video = sorted[0] ?? videos[0];
        if (!video) return false;
        usedIds.add(video.id);
        // Prefer HD landscape file
        const file = video.video_files.find((f)=>f.quality === "hd" && f.width >= 1280) ?? video.video_files.find((f)=>f.quality === "hd") ?? video.video_files.find((f)=>f.width >= 960) ?? video.video_files[0];
        if (!file?.link) return false;
        const videoRes = await __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].get(file.link, {
            responseType: "arraybuffer",
            timeout: 30000
        });
        if (videoRes.data?.byteLength > 5000) {
            __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].writeFileSync(outputPath, Buffer.from(videoRes.data));
            return true;
        }
    } catch  {
    // silent fail
    }
    return false;
}
}),
"[project]/lib/tts.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AVAILABLE_VOICES",
    ()=>AVAILABLE_VOICES,
    "generateVoiceover",
    ()=>generateVoiceover
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/fs [external] (fs, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/path [external] (path, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$fluent$2d$ffmpeg__$5b$external$5d$__$28$fluent$2d$ffmpeg$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$fluent$2d$ffmpeg$29$__ = __turbopack_context__.i("[externals]/fluent-ffmpeg [external] (fluent-ffmpeg, cjs, [project]/node_modules/fluent-ffmpeg)");
;
;
;
const MAX_BYTES = 4500; // stay under 5000 byte limit
const VOICE_MAP = {
    'en-us-male': {
        languageCode: 'en-US',
        name: 'en-US-Neural2-D',
        ssmlGender: 'MALE'
    },
    'en-us-female': {
        languageCode: 'en-US',
        name: 'en-US-Neural2-F',
        ssmlGender: 'FEMALE'
    },
    'en-us-conversational': {
        languageCode: 'en-US',
        name: 'en-US-Neural2-J',
        ssmlGender: 'MALE'
    },
    'en-gb-male': {
        languageCode: 'en-GB',
        name: 'en-GB-Neural2-B',
        ssmlGender: 'MALE'
    },
    'en-gb-female': {
        languageCode: 'en-GB',
        name: 'en-GB-Neural2-A',
        ssmlGender: 'FEMALE'
    },
    'en-au-male': {
        languageCode: 'en-AU',
        name: 'en-AU-Neural2-B',
        ssmlGender: 'MALE'
    },
    'en-au-female': {
        languageCode: 'en-AU',
        name: 'en-AU-Neural2-A',
        ssmlGender: 'FEMALE'
    }
};
async function generateVoiceover(script, outputPath, voiceKey = 'en-us-male') {
    const voice = VOICE_MAP[voiceKey] || VOICE_MAP['en-us-male'];
    const apiKey = process.env.GOOGLE_TTS_API_KEY;
    if (!apiKey) throw new Error('Missing GOOGLE_TTS_API_KEY env var');
    __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].mkdirSync(__TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].dirname(outputPath), {
        recursive: true
    });
    const chunks = splitText(script, MAX_BYTES);
    if (chunks.length === 1) {
        const audio = await synthesize(chunks[0], voice, apiKey);
        __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].writeFileSync(outputPath, audio);
    } else {
        // Synthesize each chunk, then concatenate
        const dir = __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].dirname(outputPath);
        const partPaths = [];
        for(let i = 0; i < chunks.length; i++){
            const partPath = __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].join(dir, `tts_part_${i}.mp3`);
            const audio = await synthesize(chunks[i], voice, apiKey);
            __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].writeFileSync(partPath, audio);
            partPaths.push(partPath);
        }
        await concatAudio(partPaths, outputPath);
        // Cleanup parts
        for (const p of partPaths)__TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].unlinkSync(p);
    }
    console.log(`[tts] Voiceover saved to ${outputPath}`);
}
async function synthesize(text, voice, apiKey) {
    const response = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${apiKey}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            input: {
                text
            },
            voice: {
                languageCode: voice.languageCode,
                name: voice.name,
                ssmlGender: voice.ssmlGender
            },
            audioConfig: {
                audioEncoding: 'MP3',
                speakingRate: 1.0,
                pitch: 0.0
            }
        })
    });
    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Google TTS API error: ${error}`);
    }
    const data = await response.json();
    return Buffer.from(data.audioContent, 'base64');
}
function splitText(text, maxBytes) {
    const sentences = text.match(/[^.!?]+[.!?]+/g) || [
        text
    ];
    const chunks = [];
    let current = "";
    for (const sentence of sentences){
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
function concatAudio(parts, outputPath) {
    return new Promise((resolve, reject)=>{
        const listFile = outputPath + ".txt";
        const content = parts.map((p)=>`file '${p}'`).join("\n");
        __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].writeFileSync(listFile, content);
        (0, __TURBOPACK__imported__module__$5b$externals$5d2f$fluent$2d$ffmpeg__$5b$external$5d$__$28$fluent$2d$ffmpeg$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$fluent$2d$ffmpeg$29$__["default"])().input(listFile).inputOptions([
            "-f",
            "concat",
            "-safe",
            "0"
        ]).outputOptions([
            "-c",
            "copy"
        ]).output(outputPath).on("end", ()=>{
            __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].unlinkSync(listFile);
            resolve();
        }).on("error", (err)=>reject(new Error(`FFmpeg concat: ${err.message}`))).run();
    });
}
const AVAILABLE_VOICES = [
    {
        key: 'en-us-male',
        label: 'English US (Male)'
    },
    {
        key: 'en-us-female',
        label: 'English US (Female)'
    },
    {
        key: 'en-us-conversational',
        label: 'English US (Conversational)'
    },
    {
        key: 'en-gb-male',
        label: 'English UK (Male)'
    },
    {
        key: 'en-gb-female',
        label: 'English UK (Female)'
    },
    {
        key: 'en-au-male',
        label: 'English Australian (Male)'
    },
    {
        key: 'en-au-female',
        label: 'English Australian (Female)'
    }
];
}),
"[project]/lib/ffmpeg.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "assembleVideo",
    ()=>assembleVideo
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/fs [external] (fs, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/path [external] (path, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$fluent$2d$ffmpeg__$5b$external$5d$__$28$fluent$2d$ffmpeg$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$fluent$2d$ffmpeg$29$__ = __turbopack_context__.i("[externals]/fluent-ffmpeg [external] (fluent-ffmpeg, cjs, [project]/node_modules/fluent-ffmpeg)");
;
;
;
const MUSIC = __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].join(process.cwd(), "assets", "music.mp3");
const CLIP_DURATION = 3; // seconds per clip
const CROSSFADE = 0.3; // fast transition between clips
async function assembleVideo(voiceoverPath, videoPath, clips, useBgMusic = false) {
    const totalDuration = await getAudioDuration(voiceoverPath);
    const clipCount = clips.length;
    // Calculate how long each clip should be to fill the audio
    const effectiveClipDuration = totalDuration / clipCount;
    return new Promise((resolve, reject)=>{
        const cmd = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$fluent$2d$ffmpeg__$5b$external$5d$__$28$fluent$2d$ffmpeg$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$fluent$2d$ffmpeg$29$__["default"])();
        // Add each clip with loop (in case clip is shorter than needed) and trim
        for (const clip of clips){
            cmd.input(clip.path).inputOptions([
                "-stream_loop",
                "-1",
                "-t",
                effectiveClipDuration.toFixed(2)
            ]);
        }
        // Voiceover
        cmd.input(voiceoverPath);
        if (useBgMusic && __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(MUSIC)) {
            cmd.input(MUSIC);
        }
        const filters = [];
        const segments = [];
        // Scale and normalize each clip
        for(let i = 0; i < clipCount; i++){
            filters.push(`[${i}:v]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,fps=30,setpts=PTS-STARTPTS,format=yuv420p[v${i}]`);
            segments.push(`[v${i}]`);
        }
        // Chain xfade transitions between all clips
        if (clipCount > 1) {
            const transitions = [
                "fade",
                "fadeblack",
                "slideleft",
                "slideright",
                "slideup",
                "slidedown",
                "dissolve",
                "wipeleft",
                "wiperight"
            ];
            let prev = segments[0];
            for(let i = 1; i < clipCount; i++){
                const out = i < clipCount - 1 ? `[cf${i}]` : "[vout]";
                const offset = effectiveClipDuration * i - CROSSFADE * i;
                const transition = transitions[i % transitions.length];
                filters.push(`${prev}${segments[i]}xfade=transition=${transition}:duration=${CROSSFADE}:offset=${offset.toFixed(2)}${out}`);
                prev = out;
            }
        } else {
            filters.push(`${segments[0]}copy[vout]`);
        }
        // Audio
        const audioIdx = clipCount;
        if (useBgMusic && __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(MUSIC)) {
            const musicIdx = clipCount + 1;
            filters.push(`[${audioIdx}:a]aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo[voice]`, `[${musicIdx}:a]aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo,volume=0.12[music]`, `[voice][music]amix=inputs=2:duration=first[aout]`);
        } else {
            filters.push(`[${audioIdx}:a]aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo[aout]`);
        }
        cmd.complexFilter(filters).outputOptions([
            "-map [vout]",
            "-map [aout]",
            "-c:v libx264",
            "-preset fast",
            "-crf 23",
            "-c:a aac",
            "-b:a 128k",
            "-shortest",
            "-movflags +faststart"
        ]).output(videoPath).on("end", ()=>resolve()).on("error", (err)=>reject(new Error(`FFmpeg: ${err.message}`))).run();
    });
}
function getAudioDuration(filePath) {
    return new Promise((resolve, reject)=>{
        __TURBOPACK__imported__module__$5b$externals$5d2f$fluent$2d$ffmpeg__$5b$external$5d$__$28$fluent$2d$ffmpeg$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$fluent$2d$ffmpeg$29$__["default"].ffprobe(filePath, (err, metadata)=>{
            if (err) return reject(err);
            resolve(metadata.format.duration ?? 60);
        });
    });
}
}),
"[project]/lib/thumbnail.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "generateThumbnail",
    ()=>generateThumbnail
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$sharp__$5b$external$5d$__$28$sharp$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$sharp$29$__ = __turbopack_context__.i("[externals]/sharp [external] (sharp, cjs, [project]/node_modules/sharp)");
;
async function generateThumbnail(title, outputPath, backgroundPath) {
    const words = title.split(" ");
    const lines = [];
    let current = "";
    for (const word of words){
        const candidate = current ? `${current} ${word}` : word;
        if (candidate.length > 28) {
            if (current) lines.push(current);
            current = word;
        } else {
            current = candidate;
        }
    }
    if (current) lines.push(current);
    const LINE_H = 80;
    const totalH = lines.length * LINE_H;
    const startY = (720 - totalH) / 2;
    const PAD = 24;
    const svgLines = lines.map((line, i)=>`<text x="640" y="${startY + i * LINE_H + 60}"
          font-size="66" font-weight="bold" font-family="Arial, sans-serif"
          fill="white" text-anchor="middle"
          stroke="black" stroke-width="3" paint-order="stroke">${esc(line)}</text>`).join("\n");
    const svg = `<svg width="1280" height="720" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="${startY - PAD}" width="1280" height="${totalH + PAD * 2 + 16}"
    fill="rgba(0,0,0,0.58)"/>
  ${svgLines}
</svg>`;
    await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$sharp__$5b$external$5d$__$28$sharp$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$sharp$29$__["default"])(backgroundPath).resize(1280, 720).composite([
        {
            input: Buffer.from(svg),
            top: 0,
            left: 0
        }
    ]).jpeg({
        quality: 90
    }).toFile(outputPath);
}
function esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
}),
"[project]/lib/pipeline.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "runPipeline",
    ()=>runPipeline
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/path [external] (path, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/fs [external] (fs, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$fluent$2d$ffmpeg__$5b$external$5d$__$28$fluent$2d$ffmpeg$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$fluent$2d$ffmpeg$29$__ = __turbopack_context__.i("[externals]/fluent-ffmpeg [external] (fluent-ffmpeg, cjs, [project]/node_modules/fluent-ffmpeg)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jobStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/jobStore.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$gemini$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/gemini.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$imageGen$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/imageGen.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tts$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/tts.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$ffmpeg$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/ffmpeg.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$thumbnail$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/thumbnail.ts [app-route] (ecmascript)");
;
;
;
;
;
;
;
;
;
function jobDir(jobId) {
    const dir = __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].join(process.cwd(), "output", jobId);
    __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].mkdirSync(dir, {
        recursive: true
    });
    return dir;
}
async function runPipeline(jobId, params) {
    const job = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jobStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getJob"])(jobId);
    if (!job) return;
    const dir = jobDir(jobId);
    try {
        // Step 1 — Script + Scenes
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jobStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["updateStep"])(job, 0, "in_progress");
        const result = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$gemini$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["generateScript"])({
            topic: params.topic,
            style: params.style,
            audience: params.audience,
            length: params.length,
            tone: params.tone
        });
        const { scenes, ...metadata } = result;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jobStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["updateStep"])(job, 0, "done");
        // Step 2 — Scene video clips
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jobStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["updateStep"])(job, 1, "in_progress");
        const clips = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$imageGen$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["generateSceneVideos"])(scenes, __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].join(dir, "clips"));
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jobStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["updateStep"])(job, 1, "done");
        // Step 3 — Voiceover
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jobStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["updateStep"])(job, 2, "in_progress");
        const voiceoverPath = __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].join(dir, "voiceover.mp3");
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$tts$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["generateVoiceover"])(metadata.script, voiceoverPath, params.voice);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jobStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["updateStep"])(job, 2, "done");
        // Step 4 — Assemble video
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jobStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["updateStep"])(job, 3, "in_progress");
        const videoPath = __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].join(dir, "video.mp4");
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$ffmpeg$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["assembleVideo"])(voiceoverPath, videoPath, clips, false);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jobStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["updateStep"])(job, 3, "done");
        // Step 5 — Thumbnail (extract frame from first clip)
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jobStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["updateStep"])(job, 4, "in_progress");
        const thumbnailPath = __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].join(dir, "thumbnail.jpg");
        const framePath = __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].join(dir, "frame.jpg");
        await extractFrame(clips[0].path, framePath);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$thumbnail$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["generateThumbnail"])(metadata.title, thumbnailPath, framePath);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jobStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["updateStep"])(job, 4, "done");
        // Step 6 — Prepare preview
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jobStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["updateStep"])(job, 5, "in_progress");
        await new Promise((r)=>setTimeout(r, 300));
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jobStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["updateStep"])(job, 5, "done");
        // Step 7 — Ready
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jobStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["updateStep"])(job, 6, "done");
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jobStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["completeJob"])(job, metadata, videoPath, thumbnailPath);
    } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jobStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["failJob"])(job, msg);
    }
}
function extractFrame(videoPath, outputPath) {
    return new Promise((resolve, reject)=>{
        (0, __TURBOPACK__imported__module__$5b$externals$5d2f$fluent$2d$ffmpeg__$5b$external$5d$__$28$fluent$2d$ffmpeg$2c$__cjs$2c$__$5b$project$5d2f$node_modules$2f$fluent$2d$ffmpeg$29$__["default"])(videoPath).screenshots({
            count: 1,
            timemarks: [
                "00:00:01"
            ],
            filename: __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].basename(outputPath),
            folder: __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].dirname(outputPath),
            size: "1280x720"
        }).on("end", ()=>resolve()).on("error", (err)=>reject(err));
    });
}
}),
"[project]/app/api/generate/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST,
    "runtime",
    ()=>runtime
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/crypto [external] (crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jobStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/jobStore.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$pipeline$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/pipeline.ts [app-route] (ecmascript)");
;
;
;
;
const runtime = "nodejs";
async function POST(request) {
    let params;
    try {
        params = await request.json();
    } catch  {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Invalid JSON body"
        }, {
            status: 400
        });
    }
    if (!params.topic?.trim()) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "topic is required"
        }, {
            status: 400
        });
    }
    const jobId = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["randomUUID"])();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jobStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["createJob"])(jobId);
    // Fire-and-forget — pipeline runs async, progress streamed via SSE
    void (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$pipeline$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["runPipeline"])(jobId, params);
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        jobId
    });
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__09oci0g._.js.map