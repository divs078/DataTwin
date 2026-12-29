import type { AnalysisResult } from "./types";
import demoData from "./demoData";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

/** Where uploaded files are sent, so the UI can say so accurately. */
export const API_HOST = new URL(API_BASE, window.location.href).hostname;
const isLocal = (host: string) => ["localhost", "127.0.0.1"].includes(host);
export const API_IS_LOCAL = isLocal(API_HOST);

/** False on a hosted site with no backend configured: uploads can't work there. */
export const CAN_UPLOAD = !API_IS_LOCAL || isLocal(window.location.hostname);

export async function analyzeFiles(
  googleFile?: File,
  tiktokFile?: File
): Promise<AnalysisResult> {
  const form = new FormData();
  if (googleFile) form.append("google_file", googleFile);
  if (tiktokFile) form.append("tiktok_file", tiktokFile);

  const res = await fetch(`${API_BASE}/analyze`, { method: "POST", body: form });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail ?? "Request failed");
  }
  return res.json();
}

export async function analyzeSynthetic(): Promise<AnalysisResult> {
  return Promise.resolve(demoData);
}
