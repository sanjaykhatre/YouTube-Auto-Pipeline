"use client";

import { useState } from "react";

export interface VideoFormData {
  topic: string;
  style: string;
  audience: string;
  length: "short" | "medium" | "long";
  voice: string;
  tone: string;
  backgroundStyle: string;
}

interface Props {
  onSubmit: (data: VideoFormData) => Promise<void>;
}

const STYLES = [
  "Educational",
  "Motivational",
  "Storytelling",
  "News Style",
  "Kids Friendly",
  "Documentary",
  "Tutorial",
];
const AUDIENCES = [
  "General",
  "Kids (5-10)",
  "Teenagers",
  "Young Adults",
  "Professionals",
  "Seniors",
];
const VOICES = [
  { label: "English US (Male)", value: "en-us-male" },
  { label: "English US (Female)", value: "en-us-female" },
  { label: "English US (Conversational)", value: "en-us-conversational" },
  { label: "English UK (Male)", value: "en-gb-male" },
  { label: "English UK (Female)", value: "en-gb-female" },
  { label: "English Australian (Male)", value: "en-au-male" },
  { label: "English Australian (Female)", value: "en-au-female" },
];
const TONES = ["Friendly", "Professional", "Energetic", "Calm", "Funny"];
const BG_STYLES = [
  "Realistic Photo",
  "Minimalist",
  "Colorful Abstract",
  "Dark Cinematic",
  "Bright and Clean",
];

const LENGTHS: { value: VideoFormData["length"]; label: string; desc: string }[] =
  [
    { value: "short", label: "Short", desc: "1–2 min" },
    { value: "medium", label: "Medium", desc: "3–5 min" },
    { value: "long", label: "Long", desc: "7–10 min" },
  ];

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider text-[#666] mb-2">
        {label}
      </label>
      {children}
    </div>
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[] | { label: string; value: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#ff0000] transition-colors appearance-none cursor-pointer"
    >
      {options.map((o) =>
        typeof o === "string" ? (
          <option key={o} value={o}>
            {o}
          </option>
        ) : (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        )
      )}
    </select>
  );
}

export default function VideoForm({ onSubmit }: Props) {
  const [form, setForm] = useState<VideoFormData>({
    topic: "",
    style: "Educational",
    audience: "General",
    length: "medium",
    voice: "en-us-male",
    tone: "Professional",
    backgroundStyle: "Dark Cinematic",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function set<K extends keyof VideoFormData>(key: K, val: VideoFormData[K]) {
    setForm((f) => ({ ...f, [key]: val }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.topic.trim()) {
      setError("Please enter a topic or idea for your video.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await onSubmit(form);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to start generation"
      );
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Create Your Video</h1>
        <p className="text-[#666] mt-2 text-sm">
          Describe your idea and we&apos;ll generate a complete YouTube-ready
          video with AI.
        </p>
      </div>

      {/* Topic — full width */}
      <div className="bg-[#1a1a1a] rounded-2xl p-6 border border-[#2a2a2a]">
        <Field label="Topic / Idea *">
          <textarea
            value={form.topic}
            onChange={(e) => set("topic", e.target.value)}
            placeholder="e.g. How to invest in index funds as a complete beginner"
            rows={3}
            className="w-full bg-[#0f0f0f] border border-[#2a2a2a] rounded-lg px-4 py-3 text-white placeholder-[#444] text-sm focus:outline-none focus:border-[#ff0000] resize-none transition-colors"
          />
        </Field>
      </div>

      {/* Two-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* LEFT */}
        <div className="space-y-5">
          <div className="bg-[#1a1a1a] rounded-2xl p-6 border border-[#2a2a2a] grid grid-cols-2 gap-4">
            <Field label="Video Style">
              <Select
                value={form.style}
                onChange={(v) => set("style", v)}
                options={STYLES}
              />
            </Field>
            <Field label="Target Audience">
              <Select
                value={form.audience}
                onChange={(v) => set("audience", v)}
                options={AUDIENCES}
              />
            </Field>
          </div>

          <div className="bg-[#1a1a1a] rounded-2xl p-6 border border-[#2a2a2a]">
            <Field label="Video Length">
              <div className="grid grid-cols-3 gap-3 mt-1">
                {LENGTHS.map(({ value, label, desc }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => set("length", value)}
                    className={`py-3 rounded-xl border text-sm font-medium transition-all ${
                      form.length === value
                        ? "bg-[#ff0000] border-[#ff0000] text-white shadow-lg shadow-red-900/30"
                        : "bg-[#0f0f0f] border-[#2a2a2a] text-[#888] hover:border-[#444] hover:text-white"
                    }`}
                  >
                    <div className="font-semibold">{label}</div>
                    <div className="text-xs opacity-70 mt-0.5">{desc}</div>
                  </button>
                ))}
              </div>
            </Field>
          </div>

          <div className="bg-[#1a1a1a] rounded-2xl p-6 border border-[#2a2a2a]">
            <Field label="Voice">
              <Select
                value={form.voice}
                onChange={(v) => set("voice", v)}
                options={VOICES}
              />
            </Field>
          </div>
        </div>

        {/* RIGHT */}
        <div className="space-y-5">
          <div className="bg-[#1a1a1a] rounded-2xl p-6 border border-[#2a2a2a]">
            <Field label="Tone">
              <div className="flex flex-wrap gap-2 mt-1">
                {TONES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => set("tone", t)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      form.tone === t
                        ? "bg-[#ff0000] text-white shadow-md shadow-red-900/30"
                        : "bg-[#0f0f0f] border border-[#2a2a2a] text-[#888] hover:border-[#444] hover:text-white"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </Field>
          </div>

          <div className="bg-[#1a1a1a] rounded-2xl p-6 border border-[#2a2a2a]">
            <Field label="Background Image Style">
              <Select
                value={form.backgroundStyle}
                onChange={(v) => set("backgroundStyle", v)}
                options={BG_STYLES}
              />
            </Field>
          </div>

          {/* Summary card */}
          <div className="bg-[#111] rounded-2xl p-5 border border-[#2a2a2a] text-sm space-y-2">
            <div className="text-[#555] text-xs font-semibold uppercase tracking-wider mb-3">
              Summary
            </div>
            {[
              ["Style", form.style],
              ["Audience", form.audience],
              [
                "Length",
                LENGTHS.find((l) => l.value === form.length)?.desc ?? "",
              ],
              ["Tone", form.tone],
              [
                "Voice",
                VOICES.find((v) => v.value === form.voice)?.label ?? "",
              ],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <span className="text-[#555]">{k}</span>
                <span className="text-[#aaa]">{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-950/60 border border-red-800 rounded-xl px-5 py-3 text-red-400 text-sm">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-[#ff0000] hover:bg-[#cc0000] active:bg-[#aa0000] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl text-lg transition-colors shadow-xl shadow-red-900/20"
      >
        {loading ? "Starting pipeline…" : "🎬 Generate Video"}
      </button>
    </form>
  );
}
