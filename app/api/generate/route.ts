import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { createJob } from "@/lib/jobStore";
import { runPipeline, PipelineParams } from "@/lib/pipeline";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  let params: PipelineParams;
  try {
    params = (await request.json()) as PipelineParams;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!params.topic?.trim()) {
    return NextResponse.json(
      { error: "topic is required" },
      { status: 400 }
    );
  }

  const jobId = randomUUID();
  createJob(jobId);

  // Fire-and-forget — pipeline runs async, progress streamed via SSE
  void runPipeline(jobId, params);

  return NextResponse.json({ jobId });
}
