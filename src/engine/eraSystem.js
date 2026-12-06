// src/engine/eraSystem.js
export const ERAS = [
  { name: "Unit Era", suffix: "", threshold: 1, fraction: 0.45 },
  { name: "Thousand Era", suffix: "K", threshold: 1e3, fraction: 0.32 },
  { name: "Million Era", suffix: "M", threshold: 1e6, fraction: 0.22 },
  { name: "Billion Era", suffix: "B", threshold: 1e9, fraction: 0.15 },
  { name: "Trillion Era", suffix: "T", threshold: 1e12, fraction: 0.1 },
  { name: "Quadrillion Era", suffix: "Qa", threshold: 1e15, fraction: 0.06 },
];

export function getEraIndex(score) {
  if (1000 > score) return 0;
  return Math.min(ERAS.length - 1, Math.floor(Math.log10(score) / 3));
}

export function calculateEraScoreGain(currentScore, preyScore) {
  const eraIdx = getEraIndex(currentScore);
  const currentEra = ERAS[eraIdx];

  // Next era threshold (e.g., 1K when in Unit Era, 1M when in Thousand Era)
  const nextThreshold = currentEra.threshold * 1000;
  const progress = currentScore / nextThreshold;

  // Apply extra tension resistance once past halfway (50% -> 100%) to the next era
  let milestoneResistance = 1.0;
  if (progress > 0.5) {
    const t = Math.min(1, (progress - 0.5) / 0.5);
    milestoneResistance = Math.max(0.45, 1 - t * 0.55);
  }

  return preyScore * currentEra.fraction * milestoneResistance;
}

export function formatEraScore(score) {
  const idx = getEraIndex(score);
  const era = ERAS[idx];
  if (idx === 0) return Math.floor(score).toString();
  return (score / era.threshold).toFixed(2) + era.suffix;
}
