import { NextRequest, NextResponse } from "next/server";
import { getJob } from "@/lib/jobStore";
import { uploadToYouTube } from "@/lib/youtube";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  let body: {
    jobId: string;
    title?: string;
    description?: string;
    tags?: string[];
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { jobId, title, description, tags } = body;
  if (!jobId)
    return NextResponse.json({ error: "Missing jobId" }, { status: 400 });

  const job = getJob(jobId);
  if (!job?.videoPath || !job.thumbnailPath || !job.metadata)
    return NextResponse.json(
      { error: "Job not found or not complete" },
      { status: 404 }
    );

  const metadata = {
    title: title ?? job.metadata.title,
    description: description ?? job.metadata.description,
    tags: tags ?? job.metadata.tags,
    script: job.metadata.script,
  };

  try {
    const youtubeUrl = await uploadToYouTube(
      job.videoPath,
      job.thumbnailPath,
      metadata,
      process.env.VIDEO_PRIVACY ?? "public"
    );
    return NextResponse.json({ youtubeUrl });
  } catch (err: any) {
    const error = err?.response?.data?.error?.message ?? err?.message ?? String(err);
    console.error("[upload] YouTube error:", JSON.stringify(err?.response?.data ?? err?.message ?? err));
    return NextResponse.json({ error }, { status: 500 });
  }
}
