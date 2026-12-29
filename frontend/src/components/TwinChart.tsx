import type { PlatformReport } from "../types";

interface Props {
  google: PlatformReport;
  tiktok: PlatformReport;
  limit?: number;
}

const pct = (v: number) => `${Math.round(v * 100)}%`;

/** Topic share on both platforms, mirrored around a shared column of labels. */
export function TwinChart({ google, tiktok, limit }: Props) {
  const g = google.topic_distribution;
  const t = tiktok.topic_distribution;
  const rows = [...new Set([...Object.keys(g), ...Object.keys(t)])]
    .map((topic) => ({ topic, g: g[topic] ?? 0, t: t[topic] ?? 0 }))
    .sort((a, b) => b.g + b.t - (a.g + a.t))
    .slice(0, limit);
  const max = Math.max(0.01, ...rows.flatMap((r) => [r.g, r.t]));
  // Leave room beside the longest bar for its number.
  const width = (v: number) => `${(v / max) * 74}%`;

  const cols = "grid grid-cols-[minmax(0,1fr)_6.5rem_minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_9rem_minmax(0,1fr)] items-center";

  return (
    <div role="table" aria-label="Share of each topic on Google and TikTok">
      <div role="row" className={`${cols} pb-3 font-bold`}>
        <span role="columnheader" className="text-right text-google">Google</span>
        <span role="columnheader"><span className="sr-only">Topic</span></span>
        <span role="columnheader" className="text-tiktok">TikTok</span>
      </div>
      {rows.map((r) => (
        <div role="row" key={r.topic} className={`${cols} py-1`}>
          <div role="cell" className="flex items-center justify-end gap-2">
            <span className="text-sm tabular-nums">{pct(r.g)}</span>
            <span className="h-7 bg-google sm:h-8" style={{ width: width(r.g) }} />
          </div>
          <span role="rowheader" className="px-1 text-center text-sm leading-tight first-letter:uppercase">
            {r.topic}
          </span>
          <div role="cell" className="flex items-center gap-2">
            <span className="h-7 bg-tiktok sm:h-8" style={{ width: width(r.t) }} />
            <span className="text-sm tabular-nums">{pct(r.t)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
