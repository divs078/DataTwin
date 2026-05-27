import type { AnalysisResult } from "./types";

const demoData: AnalysisResult = {
  google: {
    item_count: 120,
    topic_distribution: {
      technology: 0.41,
      finance: 0.18,
      "self improvement": 0.14,
      health: 0.1,
      entertainment: 0.07,
      politics: 0.05,
      travel: 0.03,
      fashion: 0.02,
    },
    commercial_intensity: 0.22,
    diversity_score: 0.71,
    stability_score: 0.63,
    curiosity_score: 0.38,
    rabbit_hole_depth: 14,
    attention_fragmentation: 0.37,
    algorithmic_drift: 0.29,
    top_topics: [
      { topic: "technology", weight: 0.41 },
      { topic: "finance", weight: 0.18 },
      { topic: "self improvement", weight: 0.14 },
    ],
    sequence_predictability: 0.67,
    turning_points: [
      { index: 22, from_topic: "technology", to_topic: "finance", shift_magnitude: 0.61 },
      { index: 57, from_topic: "finance", to_topic: "health", shift_magnitude: 0.58 },
      { index: 91, from_topic: "health", to_topic: "technology", shift_magnitude: 0.63 },
    ],
  },
  tiktok: {
    item_count: 95,
    topic_distribution: {
      entertainment: 0.33,
      "self improvement": 0.22,
      health: 0.17,
      fashion: 0.12,
      technology: 0.08,
      travel: 0.05,
      finance: 0.02,
      politics: 0.01,
    },
    commercial_intensity: 0.41,
    diversity_score: 0.78,
    stability_score: 0.44,
    curiosity_score: 0.52,
    rabbit_hole_depth: 8,
    attention_fragmentation: 0.56,
    algorithmic_drift: 0.47,
    top_topics: [
      { topic: "entertainment", weight: 0.33 },
      { topic: "self improvement", weight: 0.22 },
      { topic: "health", weight: 0.17 },
    ],
    sequence_predictability: 0.48,
    turning_points: [
      { index: 18, from_topic: "entertainment", to_topic: "self improvement", shift_magnitude: 0.57 },
      { index: 64, from_topic: "self improvement", to_topic: "fashion", shift_magnitude: 0.6 },
    ],
  },
  cross_platform: {
    jsd: 0.52,
    cosine_similarity: 0.31,
    profilability_score: 0.575,
    persona_cluster: {
      id: "scholar",
      name: "The Scholar",
      description:
        "You seek depth and growth. High curiosity pulls you across topics, but you always return to learn more. Algorithms find you engaging but hard to fully pin down.",
      confidence: 0.74,
      distances: {
        scholar: 0.18,
        deep_diver: 0.41,
        butterfly: 0.53,
        loyalist: 0.6,
        trend_chaser: 0.64,
        ghost: 0.67,
        consumer: 0.72,
        algorithms_darling: 0.79,
      },
    },
  },
};

export default demoData;
