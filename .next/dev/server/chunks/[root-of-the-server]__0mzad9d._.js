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
"[externals]/fs [external] (fs, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("fs", () => require("fs"));

module.exports = mod;
}),
"[project]/app/api/preview/thumbnail/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET,
    "runtime",
    ()=>runtime
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jobStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/jobStore.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/fs [external] (fs, cjs)");
;
;
const runtime = "nodejs";
async function GET(request) {
    const jobId = request.nextUrl.searchParams.get("jobId");
    if (!jobId) return new Response("Missing jobId", {
        status: 400
    });
    const job = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$jobStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getJob"])(jobId);
    if (!job?.thumbnailPath || !__TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(job.thumbnailPath)) return new Response("Thumbnail not found", {
        status: 404
    });
    const buffer = __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].readFileSync(job.thumbnailPath);
    return new Response(buffer, {
        headers: {
            "Content-Type": "image/jpeg",
            "Content-Length": String(buffer.length),
            "Cache-Control": "no-store"
        }
    });
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__0mzad9d._.js.map