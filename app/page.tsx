"use client";

import { useState } from "react";
import VideoForm, { VideoFormData } from "@/components/VideoForm";
import ProgressTracker from "@/components/ProgressTracker";
import PreviewPanel from "@/components/PreviewPanel";
import UploadConfirm from "@/components/UploadConfirm";

export interface Metadata {
  title: string;
  description: string;
  tags: string[];
  script: string;
}

interface PreviewData {
  jobId: string;
  videoUrl: string;
  thumbnailUrl: string;
  metadata: Metadata;
}

type AppState = "form" | "progress" | "preview" | "upload";

export default function Home() {
  const [appState, setAppState] = useState<AppState>("form");
  const [jobId, setJobId] = useState("");
  const [preview, setPreview] = useState<PreviewData | null>(null);
  const [youtubeUrl, setYoutubeUrl] = useState("");

  async function handleGenerate(formData: VideoFormData) {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      throw new Error((d as { error?: string }).error ?? "Failed to start generation");
    }
    const { jobId: id } = (await res.json()) as { jobId: string };
    setJobId(id);
    setYoutubeUrl("");
    setAppState("progress");
  }

  function handleProgressComplete(data: {
    videoUrl: string;
    thumbnailUrl: string;
    metadata: Metadata;
  }) {
    setPreview({ jobId, ...data });
    setAppState("preview");
  }

  function handleProgressError(error: string) {
    console.error("Pipeline error:", error);
    setAppState("form");
  }

  function handleUploadRequest(finalMetadata: Metadata) {
    setPreview((p) => (p ? { ...p, metadata: finalMetadata } : p));
    setAppState("upload");
  }

  function handleUploadSuccess(url: string) {
    setYoutubeUrl(url);
  }

  function handleRegenerate() {
    setPreview(null);
    setJobId("");
    setAppState("form");
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      {/* Header */}
      <header className="border-b border-[#2a2a2a] bg-[#0f0f0f]/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#ff0000] rounded-lg flex items-center justify-center text-white font-bold text-base select-none">
              ▶
            </div>
            <div>
              <div className="font-semibold text-white leading-tight">
                YouTube Auto Pipeline
              </div>
            </div>
          </div>

          {/* Step breadcrumb */}
          <div className="hidden sm:flex items-center gap-2 text-sm">
            {(["form", "progress", "preview", "upload"] as AppState[]).map(
              (s, i) => {
                const labels = ["Setup", "Generating", "Preview", "Upload"];
                const active = s === appState;
                const done =
                  ["form", "progress", "preview", "upload"].indexOf(appState) >
                  i;
                return (
                  <div key={s} className="flex items-center gap-2">
                    {i > 0 && (
                      <span className="text-[#333] text-xs">›</span>
                    )}
                    <span
                      className={`transition-colors ${
                        active
                          ? "text-[#ff0000] font-medium"
                          : done
                          ? "text-[#555]"
                          : "text-[#333]"
                      }`}
                    >
                      {labels[i]}
                    </span>
                  </div>
                );
              }
            )}
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-5xl mx-auto px-6 py-10">
        {appState === "form" && <VideoForm onSubmit={handleGenerate} />}

        {appState === "progress" && (
          <ProgressTracker
            jobId={jobId}
            onComplete={handleProgressComplete}
            onError={handleProgressError}
          />
        )}

        {appState === "preview" && preview && (
          <PreviewPanel
            videoUrl={preview.videoUrl}
            thumbnailUrl={preview.thumbnailUrl}
            metadata={preview.metadata}
            onRegenerate={handleRegenerate}
            onUpload={handleUploadRequest}
          />
        )}

        {appState === "upload" && preview && (
          <UploadConfirm
            jobId={preview.jobId}
            metadata={preview.metadata}
            existingYoutubeUrl={youtubeUrl}
            onSuccess={handleUploadSuccess}
            onBack={() => setAppState("preview")}
            onCreateAnother={handleRegenerate}
          />
        )}
      </main>
    </div>
  );
}
