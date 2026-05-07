import { NextRequest } from "next/server";
import { getJob } from "@/lib/jobStore";
import fs from "fs";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const jobId = request.nextUrl.searchParams.get("jobId");
  if (!jobId) return new Response("Missing jobId", { status: 400 });

  const job = getJob(jobId);
  if (!job?.videoPath || !fs.existsSync(job.videoPath))
    return new Response("Video not found", { status: 404 });

  const stat = fs.statSync(job.videoPath);
  const rangeHeader = request.headers.get("range");

  if (rangeHeader) {
    const [startStr, endStr] = rangeHeader.replace("bytes=", "").split("-");
    const start = parseInt(startStr, 10);
    const end = endStr ? parseInt(endStr, 10) : stat.size - 1;
    const chunkSize = end - start + 1;

    const buffer = Buffer.alloc(chunkSize);
    const fd = fs.openSync(job.videoPath, "r");
    fs.readSync(fd, buffer, 0, chunkSize, start);
    fs.closeSync(fd);

    return new Response(buffer, {
      status: 206,
      headers: {
        "Content-Type": "video/mp4",
        "Content-Range": `bytes ${start}-${end}/${stat.size}`,
        "Accept-Ranges": "bytes",
        "Content-Length": String(chunkSize),
      },
    });
  }

  const buffer = fs.readFileSync(job.videoPath);
  return new Response(buffer, {
    headers: {
      "Content-Type": "video/mp4",
      "Content-Length": String(stat.size),
      "Accept-Ranges": "bytes",
    },
  });
}
