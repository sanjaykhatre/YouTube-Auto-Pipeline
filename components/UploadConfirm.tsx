"use client";

import { useEffect, useRef, useState } from "react";
import { Metadata } from "@/app/page";

interface Props {
  jobId: string;
  metadata: Metadata;
  existingYoutubeUrl: string;
  onSuccess: (url: string) => void;
  onBack: () => void;
  onCreateAnother: () => void;
}

type UploadStatus = "uploading" | "success" | "error";

export default function UploadConfirm({
  jobId,
  metadata,
  existingYoutubeUrl,
  onSuccess,
  onBack,
  onCreateAnother,
}: Props) {
  const [status, setStatus] = useState<UploadStatus>(
    existingYoutubeUrl ? "success" : "uploading"
  );
  const [url, setUrl] = useState(existingYoutubeUrl);
  const [error, setError] = useState("");
  const [dots, setDots] = useState(".");
  const hasFetched = useRef(false);

  // Animated ellipsis while uploading
  useEffect(() => {
    if (status !== "uploading") return;
    const id = setInterval(
      () => setDots((d) => (d.length >= 3 ? "." : d + ".")),
      600
    );
    return () => clearInterval(id);
  }, [status]);

  useEffect(() => {
    if (existingYoutubeUrl || hasFetched.current) return;
    hasFetched.current = true;

    fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jobId,
        title: metadata.title,
        description: metadata.description,
        tags: metadata.tags,
      }),
    })
      .then(async (res) => {
        if (!res.ok) {
          const d = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(d.error ?? `Upload failed (${res.status})`);
        }
        return res.json() as Promise<{ youtubeUrl: string }>;
      })
      .then(({ youtubeUrl }) => {
        setUrl(youtubeUrl);
        setStatus("success");
        onSuccess(youtubeUrl);
      })
      .catch((err: Error) => {
        setError(err.message);
        setStatus("error");
      });
  }, [jobId, metadata, existingYoutubeUrl, onSuccess]);

  return (
    <div className="max-w-lg mx-auto">
      {status === "uploading" && (
        <div className="text-center space-y-8">
          {/* Spinner */}
          <div className="relative w-24 h-24 mx-auto">
            <div className="absolute inset-0 rounded-full border-4 border-[#1a1a1a]" />
            <div className="absolute inset-0 rounded-full border-4 border-[#ff0000] border-t-transparent animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center text-2xl">
              📤
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-white">
              Uploading to YouTube{dots}
            </h2>
            <p className="text-[#555] mt-2 text-sm">
              This can take a few minutes depending on video size.
              <br />
              Don&apos;t close this tab.
            </p>
          </div>

          <div className="bg-[#1a1a1a] rounded-2xl border border-[#2a2a2a] p-5 text-left space-y-3">
            <Row label="Title" value={metadata.title} />
            <Row
              label="Tags"
              value={metadata.tags.slice(0, 5).join(", ") + (metadata.tags.length > 5 ? "…" : "")}
            />
            <Row label="Privacy" value={process.env.NEXT_PUBLIC_VIDEO_PRIVACY ?? "public"} />
          </div>
        </div>
      )}

      {status === "success" && (
        <div className="text-center space-y-8">
          {/* Success icon */}
          <div className="w-24 h-24 mx-auto rounded-full bg-green-500/10 border-2 border-green-500/30 flex items-center justify-center">
            <svg
              className="w-12 h-12 text-green-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-white">
              Uploaded Successfully!
            </h2>
            <p className="text-[#555] mt-2 text-sm">
              Your video is now live on YouTube.
            </p>
          </div>

          <div className="bg-[#1a1a1a] rounded-2xl border border-[#2a2a2a] p-5 text-left">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#555] mb-2">
              YouTube URL
            </div>
            <div className="bg-[#0f0f0f] rounded-lg px-4 py-3 font-mono text-sm text-[#888] break-all select-all">
              {url}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-[#ff0000] hover:bg-[#cc0000] text-white font-bold py-4 rounded-xl transition-colors shadow-lg shadow-red-900/30"
            >
              <span>▶</span>
              View on YouTube
            </a>
            <button
              onClick={onCreateAnother}
              className="bg-[#1a1a1a] hover:bg-[#222] border border-[#2a2a2a] text-white font-medium py-3 rounded-xl transition-colors text-sm"
            >
              Create Another Video
            </button>
          </div>
        </div>
      )}

      {status === "error" && (
        <div className="text-center space-y-8">
          <div className="w-24 h-24 mx-auto rounded-full bg-red-500/10 border-2 border-red-500/30 flex items-center justify-center text-4xl">
            ✕
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Upload Failed</h2>
            <p className="text-red-400 mt-3 text-sm bg-red-950/30 border border-red-800/30 rounded-xl px-5 py-3">
              {error}
            </p>
          </div>
          <button
            onClick={onBack}
            className="w-full bg-[#1a1a1a] hover:bg-[#222] border border-[#2a2a2a] text-white font-medium py-3 rounded-xl transition-colors"
          >
            ← Back to Preview
          </button>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <span className="text-[#555] shrink-0">{label}</span>
      <span className="text-[#aaa] text-right truncate">{value}</span>
    </div>
  );
}
