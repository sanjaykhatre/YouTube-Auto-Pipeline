import EventEmitter from "events";

export type StepStatus = "waiting" | "in_progress" | "done" | "error";

export interface Step {
  step: number;
  label: string;
  status: StepStatus;
  startedAt?: number;
  completedAt?: number;
}

export interface Metadata {
  title: string;
  description: string;
  tags: string[];
  script: string;
}

export interface SSEEvent {
  type: "progress" | "complete" | "error";
  [key: string]: unknown;
}

export interface Job {
  id: string;
  status: "running" | "complete" | "error";
  steps: Step[];
  metadata?: Metadata;
  videoPath?: string;
  thumbnailPath?: string;
  error?: string;
  history: SSEEvent[];
  emitter: EventEmitter;
}

// Survive Next.js hot-module replacement in dev
declare global {
  // eslint-disable-next-line no-var
  var __jobStore: Map<string, Job> | undefined;
}

const jobs: Map<string, Job> =
  global.__jobStore ?? (global.__jobStore = new Map());

const STEP_LABELS = [
  "Generating Script",
  "Generating Background Image",
  "Generating Voiceover",
  "Assembling Video",
  "Generating Thumbnail",
  "Preparing Preview",
  "Ready for Upload",
];

export function createJob(id: string): Job {
  const job: Job = {
    id,
    status: "running",
    steps: STEP_LABELS.map((label, i) => ({
      step: i + 1,
      label,
      status: "waiting",
    })),
    history: [],
    emitter: new EventEmitter(),
  };
  job.emitter.setMaxListeners(100);
  jobs.set(id, job);
  return job;
}

export function getJob(id: string): Job | undefined {
  return jobs.get(id);
}

function emit(job: Job, event: SSEEvent): void {
  job.history.push(event);
  job.emitter.emit("event", event);
}

export function updateStep(
  job: Job,
  stepIndex: number,
  status: StepStatus
): void {
  const step = job.steps[stepIndex];
  step.status = status;
  if (status === "in_progress") step.startedAt = Date.now();
  if (status === "done" || status === "error") step.completedAt = Date.now();
  emit(job, { type: "progress", steps: job.steps });
}

export function completeJob(
  job: Job,
  metadata: Metadata,
  videoPath: string,
  thumbnailPath: string
): void {
  job.status = "complete";
  job.metadata = metadata;
  job.videoPath = videoPath;
  job.thumbnailPath = thumbnailPath;
  emit(job, {
    type: "complete",
    metadata,
    videoUrl: `/api/preview/video?jobId=${job.id}`,
    thumbnailUrl: `/api/preview/thumbnail?jobId=${job.id}`,
  });
}

export function failJob(job: Job, error: string): void {
  job.status = "error";
  job.error = error;
  emit(job, { type: "error", error });
}
