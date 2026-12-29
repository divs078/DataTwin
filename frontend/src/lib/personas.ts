import type { AnalysisResult, PlatformReport } from "../types";

export interface Persona {
  id: string;
  name: string;
  tagline: string;
  description: string;
}

const PERSONAS: Persona[] = [
  {
    id: "deep_diver",
    name: "The Deep Diver",
    tagline: "You go all-in and stay there.",
    description:
      "Once something catches your eye, you don't just skim the surface — you go deep. You'll spend hours on one topic before even thinking about coming up for air.",
  },
  {
    id: "butterfly",
    name: "The Butterfly",
    tagline: "Always onto the next thing.",
    description:
      "Your attention hops between topics like it's allergic to staying still. You're endlessly curious — just never for too long.",
  },
  {
    id: "algorithms_darling",
    name: "The Algorithm's Darling",
    tagline: "The feed knows you better than your friends do.",
    description:
      "Your behavior is consistent and highly legible to recommendation engines. Every ad platform's dream — you're easy to profile and probably very well-served content.",
  },
  {
    id: "ghost",
    name: "The Ghost",
    tagline: "You're impossible to pin down.",
    description:
      "You're all over the place — in the best way. Your interests defy easy categorization and algorithms struggle to figure you out. That's actually a superpower.",
  },
  {
    id: "scholar",
    name: "The Scholar",
    tagline: "Always learning, always growing.",
    description:
      "Your consumption patterns lean toward knowledge-seeking. You gravitate toward new topics, educational content, and self-improvement. Your brain is basically a sponge.",
  },
  {
    id: "trend_chaser",
    name: "The Trend Chaser",
    tagline: "Whatever's hot, you're already on it.",
    description:
      "Your interests shift with the cultural tide. You're always riding the next wave — which means you're ahead of the curve, but rarely stay long enough to become an expert.",
  },
  {
    id: "loyalist",
    name: "The Loyalist",
    tagline: "You know what you like and you stick to it.",
    description:
      "Consistent, focused, unwavering. You've found your lane and you live in it. Your interests don't drift — they deepen over time.",
  },
  {
    id: "consumer",
    name: "The Consumer",
    tagline: "Your feed is basically a shopping mall.",
    description:
      "Purchase-intent signals are strong with this one. A significant chunk of what you browse has a commercial angle — reviews, products, deals, lifestyle content. Marketers love you.",
  },
  {
    id: "double_life",
    name: "The Double Life",
    tagline: "A completely different person on each platform.",
    description:
      "What you search for on Google and what you scroll on TikTok barely overlap. You wear different digital masks — and maybe that's exactly how you like it.",
  },
  {
    id: "echo",
    name: "The Echo",
    tagline: "Consistent, coherent, all the way through.",
    description:
      "Your interests are aligned across every platform you use. What you search for and what you watch tell the same story. No contradictions — just a very clear signal.",
  },
];

interface ScoredPersona {
  persona: Persona;
  score: number;
  reasons: string[];
}

export interface PersonaResult {
  primary: Persona;
  primaryReasons: string[];
  secondary: Persona | null;
  secondaryReasons: string[];
  /** True when the primary persona came from the k-means backend cluster */
  mlAssigned: boolean;
  /** Cluster confidence from the backend (0–1), or null if rule-based */
  mlConfidence: number | null;
}

export function classifyPersona(result: AnalysisResult): PersonaResult {
  const g = result.google;
  const t = result.tiktok;
  const c = result.cross_platform;

  // If the backend returned a k-means cluster, use it as the primary persona.
  // The rule-based scoring below still runs for the secondary persona.
  const backendCluster = c?.persona_cluster;
  const backendPersona = backendCluster
    ? PERSONAS.find((p) => p.id === backendCluster.id) ?? null
    : null;

  // Average only the platforms that have data, so a missing file doesn't count as zeros.
  const reports = [g, t].filter((r) => r.item_count > 0);
  const avg = (get: (r: PlatformReport) => number) =>
    reports.reduce((sum, r) => sum + get(r), 0) / Math.max(reports.length, 1);

  const avgDiversity = avg((r) => r.diversity_score);
  const avgStability = avg((r) => r.stability_score);
  const avgCuriosity = avg((r) => r.curiosity_score);
  const avgRabbitHole = avg((r) => r.rabbit_hole_depth);
  const avgFragmentation = avg((r) => r.attention_fragmentation);
  const avgDrift = avg((r) => r.algorithmic_drift);
  const avgCommercial = avg((r) => r.commercial_intensity);

  const knowledgeTopics = new Set(["self improvement", "technology"]);
  const hasKnowledgeFocus = [...g.top_topics, ...t.top_topics].some((entry) =>
    knowledgeTopics.has(entry.topic)
  );

  const pct = (v: number) => `${(v * 100).toFixed(0)}%`;

  const scores: ScoredPersona[] = [
    {
      persona: PERSONAS.find((p) => p.id === "deep_diver")!,
      score:
        (avgRabbitHole > 8 ? 2 : avgRabbitHole > 4 ? 1 : 0) +
        (avgDiversity < 0.4 ? 2 : avgDiversity < 0.55 ? 1 : 0),
      reasons: [
        avgRabbitHole > 4
          ? `Rabbit hole depth of ${avgRabbitHole.toFixed(0)} — you binge deep`
          : "",
        avgDiversity < 0.55
          ? `Low diversity score (${pct(avgDiversity)}) — you stay hyper-focused`
          : "",
      ].filter(Boolean),
    },
    {
      persona: PERSONAS.find((p) => p.id === "butterfly")!,
      score:
        (avgFragmentation > 0.65 ? 2 : avgFragmentation > 0.5 ? 1 : 0) +
        (avgDiversity > 0.65 ? 2 : avgDiversity > 0.5 ? 1 : 0),
      reasons: [
        avgFragmentation > 0.5
          ? `High fragmentation (${pct(avgFragmentation)}) — your attention hops constantly`
          : "",
        avgDiversity > 0.5
          ? `High diversity (${pct(avgDiversity)}) — you're all over the place`
          : "",
      ].filter(Boolean),
    },
    {
      persona: PERSONAS.find((p) => p.id === "algorithms_darling")!,
      score:
        (c.profilability_score > 0.65 ? 3 : c.profilability_score > 0.5 ? 1 : 0) +
        (avgStability > 0.6 ? 1 : 0),
      reasons: [
        c.profilability_score > 0.5
          ? `Profilability score of ${pct(c.profilability_score)} — your patterns are very legible`
          : "",
        avgStability > 0.6
          ? `High stability (${pct(avgStability)}) — consistent, predictable behavior`
          : "",
      ].filter(Boolean),
    },
    {
      persona: PERSONAS.find((p) => p.id === "ghost")!,
      score:
        (c.profilability_score < 0.35 ? 3 : c.profilability_score < 0.5 ? 1 : 0) +
        (avgDiversity > 0.6 ? 1 : 0),
      reasons: [
        c.profilability_score < 0.5
          ? `Low profilability (${pct(c.profilability_score)}) — hard to categorize`
          : "",
        avgDiversity > 0.6 ? `High diversity (${pct(avgDiversity)}) — no clear pattern` : "",
      ].filter(Boolean),
    },
    {
      persona: PERSONAS.find((p) => p.id === "scholar")!,
      score:
        (avgCuriosity > 0.6 ? 2 : avgCuriosity > 0.45 ? 1 : 0) + (hasKnowledgeFocus ? 2 : 0),
      reasons: [
        avgCuriosity > 0.45
          ? `Curiosity score of ${pct(avgCuriosity)} — you constantly seek new topics`
          : "",
        hasKnowledgeFocus ? "Self-improvement or technology dominates your top topics" : "",
      ].filter(Boolean),
    },
    {
      persona: PERSONAS.find((p) => p.id === "trend_chaser")!,
      score: avgDrift > 0.6 ? 3 : avgDrift > 0.45 ? 2 : avgDrift > 0.3 ? 1 : 0,
      reasons: [
        avgDrift > 0.3
          ? `High algorithmic drift (${pct(avgDrift)}) — your interests shift frequently`
          : "",
      ].filter(Boolean),
    },
    {
      persona: PERSONAS.find((p) => p.id === "loyalist")!,
      score:
        (avgStability > 0.7 ? 2 : avgStability > 0.55 ? 1 : 0) +
        (avgDrift < 0.3 ? 2 : avgDrift < 0.45 ? 1 : 0),
      reasons: [
        avgStability > 0.55
          ? `High stability (${pct(avgStability)}) — you know exactly what you like`
          : "",
        avgDrift < 0.45
          ? `Low algorithmic drift (${pct(avgDrift)}) — your interests don't wander`
          : "",
      ].filter(Boolean),
    },
    {
      persona: PERSONAS.find((p) => p.id === "consumer")!,
      score: avgCommercial > 0.5 ? 3 : avgCommercial > 0.35 ? 2 : avgCommercial > 0.2 ? 1 : 0,
      reasons: [
        avgCommercial > 0.2
          ? `Commercial intensity of ${pct(avgCommercial)} — lots of purchase-intent content`
          : "",
      ].filter(Boolean),
    },
    {
      persona: PERSONAS.find((p) => p.id === "double_life")!,
      score: c.jsd > 0.6 ? 3 : c.jsd > 0.45 ? 2 : c.jsd > 0.3 ? 1 : 0,
      reasons: [
        c.jsd > 0.3
          ? `Platform divergence of ${pct(c.jsd)} — very different across Google vs. TikTok`
          : "",
      ].filter(Boolean),
    },
    {
      persona: PERSONAS.find((p) => p.id === "echo")!,
      score:
        (c.cosine_similarity > 0.75 ? 2 : c.cosine_similarity > 0.6 ? 1 : 0) +
        (c.jsd < 0.25 ? 2 : c.jsd < 0.4 ? 1 : 0),
      reasons: [
        c.cosine_similarity > 0.6
          ? `Topic overlap of ${pct(c.cosine_similarity)} — same interests everywhere`
          : "",
        c.jsd < 0.4 ? `Low platform divergence (${pct(c.jsd)}) — consistent across platforms` : "",
      ].filter(Boolean),
    },
  ];

  const sorted = scores
    .filter((s) => s.score > 0 && s.reasons.length > 0)
    .sort((a, b) => b.score - a.score);

  const ruleBasedPrimary = sorted[0] ?? {
    persona: PERSONAS.find((p) => p.id === "butterfly")!,
    reasons: ["Your usage patterns are wonderfully unique."],
  };

  // Use backend k-means cluster as primary if available; fall back to rule-based
  const usingML = backendPersona !== null;
  const primaryPersona = backendPersona ?? ruleBasedPrimary.persona;
  // Reasons must describe the persona shown, even when the backend cluster picked it.
  const primaryReasons = backendPersona
    ? scores.find((s) => s.persona.id === backendPersona.id)?.reasons ?? []
    : ruleBasedPrimary.reasons;

  // Secondary: best rule-based result that isn't the primary
  const secondaryCandidate = sorted.find(
    (s) => s.score >= 1 && s.persona.id !== primaryPersona.id
  ) ?? null;

  return {
    primary: primaryPersona,
    primaryReasons,
    secondary: secondaryCandidate?.persona ?? null,
    secondaryReasons: secondaryCandidate?.reasons ?? [],
    mlAssigned: usingML,
    mlConfidence: usingML ? (backendCluster?.confidence ?? null) : null,
  };
}
