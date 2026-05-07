"use client";

import { useState } from "react";
import { Metadata } from "@/app/page";

interface Props {
  videoUrl: string;
  thumbnailUrl: string;
  metadata: Metadata;
  onRegenerate: () => void;
  onUpload: (metadata: Metadata) => void;
}

export default function PreviewPanel({
  videoUrl,
  thumbnailUrl,
  metadata: initial,
  onRegenerate,
  onUpload,
}: Props) {
  const [meta, setMeta] = useState(initial);
  const [tagsStr, setTagsStr] = useState(initial.tags.join(", "));
  const [tab, setTab] = useState<"video" | "thumbnail">("video");

  function handleUpload() {
    const tags = tagsStr
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    onUpload({ ...meta, tags });
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">
            Preview &amp; Edit
          </h2>
          <p className="text-[#555] mt-1 text-sm">
            Review your video, tweak the metadata, then upload.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-green-950/40 border border-green-800/40 rounded-full px-4 py-1.5 text-green-400 text-sm font-medium">
          <svg
            className="w-4 h-4"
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
          Generation Complete
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Media preview */}
        <div className="space-y-4">
          {/* Tab switcher */}
          <div className="flex bg-[#1a1a1a] rounded-xl p-1 border border-[#2a2a2a] gap-1">
            {(["video", "thumbnail"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
                  tab === t
                    ? "bg-[#ff0000] text-white shadow"
                    : "text-[#666] hover:text-white"
                }`}
              >
                {t === "video" ? "🎬 Video" : "🖼 Thumbnail"}
              </button>
            ))}
          </div>

          <div className="bg-[#1a1a1a] rounded-2xl border border-[#2a2a2a] overflow-hidden">
            {tab === "video" ? (
              // eslint-disable-next-line jsx-a11y/media-has-caption
              <video
                src={videoUrl}
                controls
                className="w-full"
                style={{ aspectRatio: "16/9", background: "#000" }}
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={thumbnailUrl}
                alt="Thumbnail"
                className="w-full"
                style={{ aspectRatio: "16/9", objectFit: "cover" }}
              />
            )}
          </div>

          {/* Char counts */}
          <div className="flex justify-between text-xs text-[#444]">
            <span>Title: {meta.title.length}/60 chars</span>
            <span>Tags: {tagsStr.split(",").filter((t) => t.trim()).length}/10</span>
          </div>
        </div>

        {/* Metadata editor */}
        <div className="space-y-4">
          <div className="bg-[#1a1a1a] rounded-2xl border border-[#2a2a2a] p-5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#555] mb-2">
              Title
            </label>
            <input
              value={meta.title}
              onChange={(e) => setMeta({ ...meta, title: e.target.value })}
              maxLength={100}
              className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-[#ff0000] transition-colors"
            />
          </div>

          <div className="bg-[#1a1a1a] rounded-2xl border border-[#2a2a2a] p-5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#555] mb-2">
              Description
            </label>
            <textarea
              value={meta.description}
              onChange={(e) =>
                setMeta({ ...meta, description: e.target.value })
              }
              rows={6}
              className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-[#ff0000] resize-none transition-colors"
            />
          </div>

          <div className="bg-[#1a1a1a] rounded-2xl border border-[#2a2a2a] p-5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#555] mb-2">
              Tags{" "}
              <span className="normal-case font-normal">(comma separated)</span>
            </label>
            <input
              value={tagsStr}
              onChange={(e) => setTagsStr(e.target.value)}
              placeholder="investing, finance, stocks, beginners…"
              className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-[#ff0000] transition-colors"
            />
            <div className="flex flex-wrap gap-1.5 mt-3">
              {tagsStr
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean)
                .map((tag) => (
                  <span
                    key={tag}
                    className="bg-[#0f0f0f] border border-[#2a2a2a] text-[#888] text-xs px-2.5 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3">
            <button
              onClick={onRegenerate}
              className="flex-1 bg-[#1a1a1a] hover:bg-[#222] border border-[#2a2a2a] text-white font-medium py-3 rounded-xl transition-colors text-sm"
            >
              🔄 Regenerate
            </button>
            <button
              onClick={handleUpload}
              className="flex-1 bg-[#ff0000] hover:bg-[#cc0000] text-white font-bold py-3 rounded-xl transition-colors text-sm shadow-lg shadow-red-900/30"
            >
              🚀 Upload to YouTube
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
