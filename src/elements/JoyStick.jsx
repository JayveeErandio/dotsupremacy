// src/elements/TouchJoystick.jsx
import { useEffect, useRef, useState } from "react";

/**
 * Mobile-only Virtual Joystick with custom back & thumb SVGs
 * @param {number} maxDistance - Max pixel radius the thumb knob can travel from center
 * @param {string} baseClassName - Tailwind size classes for the outer back ring (e.g. "w-36 h-36")
 * @param {string} knobClassName - Tailwind size classes for the inner thumb knob (e.g. "w-14 h-14")
 * @param {React.ReactNode} backSvg - Custom SVG element for the joystick base
 * @param {React.ReactNode} frontSvg - Custom SVG element for the movable thumb knob
 * @param {Function} onMove - Callback receiving normalized { x, y } (-1 to 1)
 */
export default function Joystick({
  maxDistance = 42,
  baseClassName = "w-25 h-25",
  knobClassName = "w-12 h-12",
  backSvg,
  frontSvg,
  onMove,
}) {
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });

  const baseRef = useRef(null);
  const activePointerId = useRef(null);

  // 1. Detect if the device supports touch (hides automatically on desktop mouse-only PCs)
  useEffect(() => {
    const checkTouch = () => {
      const hasTouch =
        "ontouchstart" in window ||
        navigator.maxTouchPoints > 0 ||
        window.matchMedia("(pointer: coarse)").matches;
      setIsTouchDevice(hasTouch);
    };

    checkTouch();
    window.addEventListener("resize", checkTouch);
    return () => window.removeEventListener("resize", checkTouch);
  }, []);

  //if (!isTouchDevice) return null;

  const updateKnob = (clientX, clientY) => {
    const base = baseRef.current;
    if (!base) return;

    const rect = base.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const dist = Math.hypot(dx, dy);

    // Clamp movement within maxDistance circle
    const clampedDist = Math.min(dist, maxDistance);
    const angle = Math.atan2(dy, dx);

    const clampedX = dist > 0.001 ? Math.cos(angle) * clampedDist : 0;
    const clampedY = dist > 0.001 ? Math.sin(angle) * clampedDist : 0;

    setKnobPos({ x: clampedX, y: clampedY });

    // Send normalized (-1 to 1) vector to game state
    onMove?.({
      x: maxDistance > 0 ? clampedX / maxDistance : 0,
      y: maxDistance > 0 ? clampedY / maxDistance : 0,
    });
  };

  const resetKnob = () => {
    activePointerId.current = null;
    setKnobPos({ x: 0, y: 0 });
    onMove?.({ x: 0, y: 0 });
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    if (activePointerId.current !== null) return; // Ignore extra fingers on same joystick

    activePointerId.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateKnob(e.clientX, e.clientY);
  };

  const handlePointerMove = (e) => {
    if (e.pointerId !== activePointerId.current) return;
    updateKnob(e.clientX, e.clientY);
  };

  const handlePointerUp = (e) => {
    if (e.pointerId !== activePointerId.current) return;
    resetKnob();
  };

  return (
    <div
      ref={baseRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onContextMenu={(e) => e.preventDefault()}
      className={`fixed bottom-8 right-8 z-30 touch-none select-none flex items-center justify-center rounded-full ${baseClassName}`}
    >
      {/* 1. Back (Base) Custom SVG */}
      <div className="absolute inset-0 w-full h-full pointer-events-none flex items-center justify-center">
        {backSvg || (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="#545454"
              fillOpacity="0.45"
              stroke="#A6A6A6"
              strokeOpacity="0.6"
              strokeWidth="4"
            />
          </svg>
        )}
      </div>

      {/* 2. Front (Thumb Knob) Custom SVG */}
      <div
        style={{
          transform: `translate3d(${knobPos.x}px, ${knobPos.y}px, 0)`,
        }}
        className={`relative z-10 pointer-events-none flex items-center justify-center ${knobClassName}`}
      >
        {frontSvg || (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="#737373"
              stroke="#FFFFFF"
              strokeWidth="5"
            />
          </svg>
        )}
      </div>
    </div>
  );
}
