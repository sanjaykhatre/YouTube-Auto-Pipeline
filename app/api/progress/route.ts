import { NextRequest } from "next/server";
import { getJob, SSEEvent } from "@/lib/jobStore";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const jobId = request.nextUrl.searchParams.get("jobId");
  if (!jobId)
    return new Response("Missing jobId", { status: 400 });

  const job = getJob(jobId);
  if (!job)
    return new Response("Job not found", { status: 404 });

  // Capture into a const so TypeScript knows it's non-null inside the closure
  const resolvedJob = job;
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      function send(data: SSEEvent | object) {
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
          );
        } catch {
          /* controller already closed */
        }
      }

      // Replay all historical events so late subscribers catch up
      for (const event of resolvedJob.history) {
        send(event);
      }

      // If already finished, close immediately
      if (resolvedJob.status !== "running") {
        controller.close();
        return;
      }

      const onEvent = (event: SSEEvent) => {
        send(event);
        if (event.type === "complete" || event.type === "error") {
          cleanup();
          try {
            controller.close();
          } catch {
            /* already closed */
          }
        }
      };

      resolvedJob.emitter.on("event", onEvent);

      // Keepalive comment every 15s to prevent proxy timeouts
      const keepalive = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": keepalive\n\n"));
        } catch {
          clearInterval(keepalive);
        }
      }, 15_000);

      function cleanup() {
        clearInterval(keepalive);
        resolvedJob.emitter.off("event", onEvent);
      }

      request.signal.addEventListener("abort", () => {
        cleanup();
        try {
          controller.close();
        } catch {
          /* already closed */
        }
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
