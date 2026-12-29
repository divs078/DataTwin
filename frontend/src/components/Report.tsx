import type { AnalysisResult, PlatformReport } from "../types";
import { classifyPersona } from "../lib/personas";
import { TwinChart } from "./TwinChart";

const pct = (v: number) => `${Math.round(v * 100)}%`;

const MEASURES: { label: string; help: string; get: (r: PlatformReport) => string }[] = [
  { label: "Diversity", help: "How evenly your attention spreads across topics", get: (r) => pct(r.diversity_score) },
  { label: "Stability", help: "How consistently you stay on one topic", get: (r) => pct(r.stability_score) },
  { label: "Curiosity", help: "Share of items that introduced a new topic", get: (r) => pct(r.curiosity_score) },
  { label: "Rabbit hole", help: "Longest run of items on the same topic", get: (r) => String(r.rabbit_hole_depth) },
  { label: "Fragmentation", help: "How often the topic changes from one item to the next", get: (r) => pct(r.attention_fragmentation) },
  { label: "Drift", help: "How far your interests moved over time", get: (r) => pct(r.algorithmic_drift) },
  { label: "Commercial", help: "Share of content with signs you might buy something", get: (r) => pct(r.commercial_intensity) },
  { label: "Predictability", help: "How often your past predicts your next topic", get: (r) => pct(r.sequence_predictability) },
];

function headline(g: PlatformReport, t: PlatformReport) {
  const a = g.top_topics[0]?.topic;
  const b = t.top_topics[0]?.topic;
  if (a && b) {
    return a === b
      ? `On both platforms, it’s mostly ${a}.`
      : `On Google it’s ${a}. On TikTok it’s ${b}.`;
  }
  return a ? `On Google, it’s mostly ${a}.` : `On TikTok, it’s mostly ${b}.`;
}

function Shifts({ name, report, bar }: { name: string; report: PlatformReport; bar: string }) {
  const points = report.turning_points ?? [];
  if (points.length === 0) return null;
  const at = (index: number) =>
    report.item_count > 1 ? (index / (report.item_count - 1)) * 100 : 50;

  return (
    <div>
      <h3 className="font-bold">{name}, first item to last</h3>
      <div className="relative my-4 h-8 border-b-2 border-ink" aria-hidden="true">
        {points.map((p) => (
          <span
            key={p.index}
            className={`absolute bottom-0 w-1.5 -translate-x-1/2 ${bar}`}
            style={{ left: `${at(p.index)}%`, height: `${p.shift_magnitude * 100}%` }}
          />
        ))}
      </div>
      <ol className="space-y-2">
        {points.map((p) => (
          <li key={p.index} className="flex flex-wrap justify-between gap-x-4">
            <span>
              <span className="inline-block first-letter:uppercase">{p.from_topic}</span> to {p.to_topic}
            </span>
            <span className="text-muted">
              item {p.index}, {pct(p.shift_magnitude)} shift
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

interface Props {
  result: AnalysisResult;
  isSample: boolean;
}

export function Report({ result, isSample }: Props) {
  const { google, tiktok, cross_platform: cross } = result;
  const { primary, primaryReasons, secondary, mlAssigned, mlConfidence } = classifyPersona(result);
  const hasCross = cross && Object.keys(cross).length > 0;
  const hasShifts = Boolean(google.turning_points?.length || tiktok.turning_points?.length);
  const cell = (r: PlatformReport, get: (r: PlatformReport) => string) =>
    r.item_count > 0 ? get(r) : "n/a";

  return (
    <main>
      <section className="bg-blush">
        <div className="wrap grid gap-10 py-12 sm:py-16 lg:grid-cols-[3fr_2fr] lg:gap-16">
          <div>
            <p className="font-semibold">
              {isSample ? "Sample report: an algorithm would file this person under" : "An algorithm would file you under"}
            </p>
            <h1 className="mt-2 text-5xl leading-none sm:text-7xl">{primary.name}</h1>
            <p className="mt-5 text-xl font-semibold">{primary.tagline}</p>
            <p className="mt-3 max-w-[60ch]">{primary.description}</p>
          </div>
          <div className="self-end">
            {primaryReasons.length > 0 && (
              <>
                <h2 className="text-lg">Strongest signals</h2>
                <ul className="mt-2 border-t border-ink">
                  {primaryReasons.map((r) => (
                    <li key={r} className="border-b border-ink/30 py-3">{r}</li>
                  ))}
                </ul>
              </>
            )}
            {secondary && (
              <p className="mt-4">
                Runner-up: <strong>{secondary.name}</strong>
              </p>
            )}
            {mlAssigned && mlConfidence !== null && (
              <p className="mt-1">Cluster match: {pct(mlConfidence)}</p>
            )}
          </div>
        </div>
      </section>

      <section className="wrap py-14">
        <h2 className="text-3xl sm:text-4xl">{headline(google, tiktok)}</h2>
        <p className="mb-8 mt-3 text-muted">
          Share of each topic across {google.item_count} Google items and {tiktok.item_count} TikTok items.
        </p>
        <TwinChart google={google} tiktok={tiktok} />
      </section>

      {hasCross && (
        <section className="bg-google text-white">
          <div className="wrap grid gap-10 py-14 lg:grid-cols-[2fr_1fr_1fr] lg:gap-14">
            <div>
              <p className="text-7xl font-extrabold tracking-tight sm:text-8xl">{pct(cross.profilability_score)}</p>
              <h2 className="mt-2 text-2xl">Profilability</h2>
              <p className="mt-2 max-w-[48ch]">
                How easily an algorithm could predict what you’ll look at next. Lower is more private.
              </p>
            </div>
            <div className="lg:self-end">
              <p className="text-4xl font-extrabold">{pct(cross.cosine_similarity)}</p>
              <h3 className="mt-1 font-bold">Topic overlap</h3>
              <p className="mt-1">How closely your two topic mixes line up (cosine similarity).</p>
            </div>
            <div className="lg:self-end">
              <p className="text-4xl font-extrabold">{cross.jsd.toFixed(2)}</p>
              <h3 className="mt-1 font-bold">Divergence</h3>
              <p className="mt-1">0 is identical, 1 is nothing in common (Jensen-Shannon).</p>
            </div>
          </div>
        </section>
      )}

      <section className="wrap py-14">
        <h2 className="text-3xl">How you behave on each</h2>
        <table className="mt-6 w-full text-left">
          <thead>
            <tr className="border-b-2 border-ink">
              <th scope="col" className="py-3">Measure</th>
              <th scope="col" className="w-20 py-3 text-right text-google sm:w-32">Google</th>
              <th scope="col" className="w-20 py-3 text-right text-tiktok sm:w-32">TikTok</th>
            </tr>
          </thead>
          <tbody>
            {MEASURES.map((m) => (
              <tr key={m.label} className="border-b border-rule">
                <th scope="row" className="py-3 pr-4 font-normal sm:flex sm:gap-4">
                  <span className="block font-bold sm:w-36 sm:shrink-0">{m.label}</span>
                  <span className="text-sm text-muted sm:text-base">{m.help}</span>
                </th>
                <td className="text-right text-xl font-bold tabular-nums">{cell(google, m.get)}</td>
                <td className="text-right text-xl font-bold tabular-nums">{cell(tiktok, m.get)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {hasShifts && (
        <section className="wrap pb-20">
          <h2 className="text-3xl">When your interests turned</h2>
          <div className="mt-6 grid gap-12 md:grid-cols-2">
            <Shifts name="Google" report={google} bar="bg-google" />
            <Shifts name="TikTok" report={tiktok} bar="bg-tiktok" />
          </div>
        </section>
      )}
    </main>
  );
}
