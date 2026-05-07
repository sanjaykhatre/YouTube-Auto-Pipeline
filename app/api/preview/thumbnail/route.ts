import { NextRequest } from "next/server";
import { getJob } from "@/lib/jobStore";
import fs from "fs";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const jobId = request.nextUrl.searchParams.get("jobId");
  if (!jobId) return new Response("Missing jobId", { status: 400 });

  const job = getJob(jobId);
  if (!job?.thumbnailPath || !fs.existsSync(job.thumbnailPath))
    return new Response("Thumbnail not found", { status: 404 });

  const buffer = fs.readFileSync(job.thumbnailPath);
  return new Response(buffer, {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(buffer.length),
      "Cache-Control": "no-store",
    },
  });
}
