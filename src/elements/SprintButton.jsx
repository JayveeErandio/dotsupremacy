// src/elements/SprintButton.jsx
export default function SprintButton({
  sprintLevel = 100, // 0 to 100
  isExhausted = false, // Turns progress ring red during exhaustion lockout
  iconSrc, // Pass your own custom imported .svg icon here!
  onSprintStart, // Called when touch/mouse presses down
  onSprintEnd, // Called when touch/mouse releases or leaves
}) {
  // SVG circle geometry for the radial progress ring
  const radius = 43;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, sprintLevel));
  const strokeDashoffset = circumference * (1 - clamped / 100);

  return (
    <div className="fixed bottom-0 left-0 z-30 pointer-events-none select-none">
      {/* 1. Behind Quarter-Circle Backdrop */}
      <div className="w-20 h-20 rounded-tr-full bg-[#545454]/45 pointer-events-none" />

      {/* 2. Interactive Circular Sprint Button */}
      <button
        type="button"
        aria-label="Sprint"
        onPointerDown={(e) => {
          e.preventDefault();
          onSprintStart?.();
        }}
        onPointerUp={(e) => {
          e.preventDefault();
          onSprintEnd?.();
        }}
        onPointerLeave={() => onSprintEnd?.()}
        onPointerCancel={() => onSprintEnd?.()}
        onContextMenu={(e) => e.preventDefault()}
        className="pointer-events-auto touch-none absolute bottom-5 left-5 w-20 h-20 rounded-full flex items-center justify-center transition-transform duration-100 active:scale-95 cursor-pointer"
      >
        {/* Radial Progress Ring + Inner Dark Gray Circle */}
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
        >
          {/* Inner dark gray button fill */}
          <circle cx="50" cy="50" r="41" fill="#545454" />

          {/* Subtle dark track behind the green energy arc */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="#3a3a3a"
            strokeWidth="7"
          />

          {/* Dynamic Green (or Red when exhausted) Energy Ring */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={isExhausted ? "#ef4444" : "#44c749"}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-[stroke-dashoffset,stroke] duration-75"
          />
        </svg>

        {/* 3. Your Custom Sprint Icon */}
        {iconSrc && (
          <img
            src={iconSrc}
            alt="Sprint"
            className="relative z-10 w-10 h-10 object-contain pointer-events-none"
          />
        )}
      </button>
    </div>
  );
}
