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

// Add to src/engine/eraSystem.js

export function formatLeaderboardScore(score) {
  const safeScore = Math.max(0, score);
  if (1000 > safeScore) return Math.floor(safeScore).toString();

  const idx = getEraIndex(safeScore);
  const era = ERAS[idx];
  const scaled = safeScore / era.threshold;

  // Determine decimals for max 3 significant digits (floor so 1,001 -> 1.00 -> 1K)
  let decimals = 0;
  if (10 > scaled) {
    decimals = 2; // e.g. 1.01K
  } else if (100 > scaled) {
    decimals = 1; // e.g. 23.5K
  } else {
    decimals = 0; // e.g. 104K
  }

  const factor = Math.pow(10, decimals);
  const truncated = Math.floor(scaled * factor) / factor;

  // Strip trailing zeros after decimal (e.g. "1.00" -> "1", "56.0" -> "56")
  const cleanNum = truncated.toFixed(decimals).replace(/\.?0+$/, "");
  return cleanNum + era.suffix;
}

/**
 * Computes the exact 3 visible rows (Top / Middle / Bottom) around the current player
 * @param {Array<{ id?: string, username: string, score: number }>} otherPlayers
 * @param {number} playerScore
 * @param {string|null} accountUsername - Null/empty if guest, or string if logged in
 */
export function getLeaderboardRows(
  otherPlayers = [],
  playerScore = 1,
  accountUsername = null,
) {
  // Fallback defaults if server list has fewer than 2 other players
  const rivals =
    otherPlayers.length >= 2
      ? otherPlayers
      : [
          { id: "default-1", username: "CraigRandi", score: 20700000 },
          { id: "default-2", username: "CraigRandi", score: 20700 },
        ];

  const playerEntry = {
    id: "current-player",
    displayName: accountUsername ? `${accountUsername} (You)` : "You",
    score: playerScore,
    isPlayer: true,
  };

  // Combine and sort highest -> lowest
  const combined = [
    ...rivals.map((p, idx) => ({
      id: p.id ?? `rival-${idx}`,
      displayName: p.username,
      score: p.score,
      isPlayer: false,
    })),
    playerEntry,
  ].sort((a, b) => b.score - a.score);

  // Assign 1-based global rank across the entire list
  const ranked = combined.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
    formattedScore: formatLeaderboardScore(entry.score),
  }));

  const playerIdx = ranked.findIndex((entry) => entry.isPlayer);

  // Pick the 3-row window:
  // - Highest (index 0) -> [0, 1, 2] (Player at top)
  // - Lowest (last index) -> [last - 2, last - 1, last] (Player at bottom)
  // - Middle -> [playerIdx - 1, playerIdx, playerIdx + 1] (Immediate neighbor above & below)
  let startIdx = 0;
  if (playerIdx === 0) {
    startIdx = 0;
  } else if (playerIdx === ranked.length - 1) {
    startIdx = Math.max(0, ranked.length - 3);
  } else {
    startIdx = playerIdx - 1;
  }

  return ranked.slice(startIdx, startIdx + 3);
}
