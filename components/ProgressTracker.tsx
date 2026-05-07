"use client";

import { useEffect, useRef, useState } from "react";
import { Metadata } from "@/app/page";

interface Step {
  step: number;
  label: string;
  status: "waiting" | "in_progress" | "done" | "error";
  startedAt?: number;
  completedAt?: number;
}

interface CompleteData {
  videoUrl: string;
  thumbnailUrl: string;
  metadata: Metadata;
}

interface Props {
  jobId: string;
  onComplete: (data: CompleteData) => void;
  onError: (error: string) => void;
}

const INITIAL_STEPS: Step[] = [
  "Generating Script",
  "Generating Background Image",
  "Generating Voiceover",
  "Assembling Video",
  "Generating Thumbnail",
  "Preparing Preview",
  "Ready for Upload",
].map((label, i) => ({ step: i + 1, label, status: "waiting" }));

function StepIcon({ status }: { status: Step["status"] }) {
  if (status === "done")
    return (
      <div className="w-8 h-8 rounded-full bg-green-500/15 border border-green-500/40 flex items-center justify-center">
        <svg
          className="w-4 h-4 text-green-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.5}
            d="M5 13l4 4L19 7"
          />
        </svg>
      </div>
    );
  if (status === "in_progress")
    return (
      <div className="w-8 h-8 rounded-full border-2 border-[#ff0000] border-t-transparent animate-spin" />
    );
  if (status === "error")
    return (
      <div className="w-8 h-8 rounded-full bg-red-500/15 border border-red-500/40 flex items-center justify-center text-red-400 font-bold text-sm">
        ✕
      </div>
    );
  return (
    <div className="w-8 h-8 rounded-full border-2 border-[#2a2a2a]" />
  );
}

function elapsed(ms: number) {
  return `${(ms / 1000).toFixed(1)}s`;
}

export default function ProgressTracker({
  jobId,
  onComplete,
  onError,
}: Props) {
  const [steps, setSteps] = useState<Step[]>(INITIAL_STEPS);
  const [tick, setTick] = useState(0);
  const startRef = useRef(Date.now());
  const onCompleteRef = useRef(onComplete);
  const onErrorRef = useRef(onError);
  onCompleteRef.current = onComplete;
  onErrorRef.current = onError;

  // Wall-clock ticker for elapsed time display
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const es = new EventSource(`/api/progress?jobId=${jobId}`);

    es.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data as string) as {
          type: string;
          steps?: Step[];
          videoUrl?: string;
          thumbnailUrl?: string;
          metadata?: Metadata;
          error?: string;
        };

        if (data.type === "progress" && data.steps) {
          setSteps(data.steps);
        } else if (
          data.type === "complete" &&
          data.videoUrl &&
          data.thumbnailUrl &&
          data.metadata
        ) {
          es.close();
          onCompleteRef.current({
            videoUrl: data.videoUrl,
            thumbnailUrl: data.thumbnailUrl,
            metadata: data.metadata,
          });
        } else if (data.type === "error") {
          es.close();
          onErrorRef.current(data.error ?? "An unknown error occurred");
        }
      } catch {
        /* ignore keepalive comments / parse errors */
      }
    };

    es.onerror = () => {
      es.close();
      onErrorRef.current("Connection lost. Please try again.");
    };

    return () => es.close();
  }, [jobId]);

  const totalElapsed = Math.floor((Date.now() - startRef.current) / 1000);
  const currentStep = steps.find((s) => s.status === "in_progress");

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white">
          Generating Your Video
        </h2>
        <p className="text-[#555] mt-2 text-sm">
          {currentStep
            ? `${currentStep.label}…`
            : "Starting pipeline…"}
        </p>
      </div>

      {/* Overall progress bar */}
      <div className="h-1 bg-[#1a1a1a] rounded-full overflow-hidden">
        <div
          className="h-full bg-[#ff0000] rounded-full transition-all duration-500"
          style={{
            width: `${
              (steps.filter((s) => s.status === "done").length /
                steps.length) *
              100
            }%`,
          }}
        />
      </div>

      {/* Steps list */}
      <div className="bg-[#1a1a1a] rounded-2xl border border-[#2a2a2a] overflow-hidden">
        {steps.map((step, i) => (
          <div
            key={step.step}
            className={`flex items-center gap-4 px-6 py-4 transition-colors ${
              i < steps.length - 1 ? "border-b border-[#222]" : ""
            } ${step.status === "in_progress" ? "bg-[#1f1519]" : ""}`}
          >
            <StepIcon status={step.status} />

            <div className="flex-1 min-w-0">
              <div
                className={`font-medium text-sm transition-colors ${
                  step.status === "done"
                    ? "text-white"
                    : step.status === "in_progress"
                    ? "text-white"
                    : step.status === "error"
                    ? "text-red-400"
                    : "text-[#444]"
                }`}
              >
                {step.label}
              </div>
              {step.status === "in_progress" && (
                <div className="text-[#ff0000] text-xs mt-0.5 animate-pulse">
                  In progress
                  {step.startedAt
                    ? ` · ${elapsed(Date.now() - step.startedAt)}`
                    : ""}
                </div>
              )}
              {step.status === "done" &&
                step.startedAt &&
                step.completedAt && (
                  <div className="text-[#444] text-xs mt-0.5">
                    Done in {elapsed(step.completedAt - step.startedAt)}
                  </div>
                )}
            </div>

            <span className="text-[#333] text-xs tabular-nums">
              {step.step}/{steps.length}
            </span>
          </div>
        ))}
      </div>

      <div className="text-center text-[#444] text-xs tabular-nums">
        {/* suppress unused tick warning */ void tick}
        Elapsed: {totalElapsed}s
      </div>
    </div>
  );
}
