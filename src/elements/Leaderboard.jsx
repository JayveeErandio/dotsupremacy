// src/elements/LeaderboardHud.jsx
import { useEffect, useRef, useState } from "react";
import { getLeaderboardRows } from "../engine/eraSystem";

function LeaderboardRow({ row }) {
  const [isPopping, setIsPopping] = useState(false);
  const prevScoreRef = useRef(row.formattedScore);

  useEffect(() => {
    // Only trigger pop if the formatted score actually changed (and isn't the initial mount)
    if (prevScoreRef.current !== row.formattedScore) {
      prevScoreRef.current = row.formattedScore;
      setIsPopping(true);

      const timer = setTimeout(() => {
        setIsPopping(false);
      }, 240);

      return () => clearTimeout(timer);
    }
  }, [row.formattedScore]);

  const isFirst = row.rank === 1;
  const isPlayer = row.isPlayer;

  let bgGradient = "from-neutral-600/75 via-neutral-700/40 to-transparent";
  if (isFirst && !isPlayer) {
    bgGradient = "from-amber-700/85 via-amber-800/45 to-transparent";
  } else if (isPlayer) {
    bgGradient = "from-slate-500/85 via-slate-600/50 to-transparent";
  }

  return (
    <div
      className={`relative flex items-center bg-gradient-to-r ${bgGradient} transition-all duration-200 ${
        isPlayer
          ? "left-2 h-5 sm:h-7 pr-6 pl-8 text-white font-bold"
          : "h-4 sm:h-5 pr-6 pl-7 text-white/95 font-semibold"
      }`}
    >
      {/* Column 1: Overlapping Italic Rank Number */}
      <span
        className={`absolute -left-2.5 italic text-neutral-300/50 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] ${
          isPlayer ? "text-4xl" : "text-2xl"
        }`}
      >
        {row.rank}
      </span>

      {/* Column 2: Username */}
      <span
        className={`truncate flex-1 ${isPlayer ? "text-xs sm:text-base" : "text-[10px] sm:text-xs"}`}
      >
        {row.displayName}
      </span>

      {/* Column 3: Formatted Score with Pop + Rotate Animation */}
      <span
        className={`ml-3 shrink-0 inline-block origin-center transition-all duration-200 ease-out ${
          isPlayer ? "text-base sm:text-lg" : "text-xs sm:text-sm"
        } ${
          isPopping
            ? "scale-125 -rotate-6 text-amber-300 drop-shadow-[0_0_8px_rgba(252,211,77,0.7)]"
            : "scale-100 rotate-0"
        }`}
      >
        {row.formattedScore}
      </span>
    </div>
  );
}

export default function Leaderboard({
  otherPlayers = [],
  playerScore = 1,
  accountUsername = null,
}) {
  const rows = getLeaderboardRows(otherPlayers, playerScore, accountUsername);

  return (
    <div className="fixed top-4 left-4 z-20 pointer-events-none select-none flex flex-col gap-1 w-50 sm:w-76">
      {rows.map((row) => (
        <LeaderboardRow key={row.id} row={row} />
      ))}
    </div>
  );
}
