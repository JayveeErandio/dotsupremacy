// src/engine/GameWorld.jsx
import { useContext, useEffect, useRef, useState } from "react";
import { Global } from "../global";
import ButtonNavigate from "../elements/ButtonNavigate";
import Joystick from "../elements/JoyStick";
import pauseIcon from "../assets/icons/pauseIcon.svg";

/**
 * Reusable fullscreen game canvas + pause system + built-in touch joystick
 * @param {Function} onTick - Called every frame with (ctx, dt) when unpaused
 * @param {Function} onPause - Optional callback when game pauses
 * @param {Function} onJoystickMove - Receives normalized { x, y } (-1 to 1) from built-in TouchJoystick
 * @param {Object} joystickProps - Optional overrides for TouchJoystick (maxDistance, backSvg, frontSvg, etc.)
 * @param {React.ReactNode} children - Mode-specific HUD overlays (SprintButton, Score, Timer, etc.)
 */
export default function GameWorld({
  onTick,
  onPause,
  onJoystickMove,
  joystickProps = {},
  children,
}) {
  const [isPaused, setIsPaused] = useState(false);
  const { setGameMode } = useContext(Global);
  const canvasRef = useRef(null);

  const onTickRef = useRef(onTick);
  const onPauseRef = useRef(onPause);
  useEffect(() => {
    onTickRef.current = onTick;
    onPauseRef.current = onPause;
  }, [onTick, onPause]);

  // 1. Canvas Resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // 2. Spacebar & Tab/Window Auto-Pause
  useEffect(() => {
    const triggerPause = () => {
      setIsPaused(true);
      onJoystickMove?.({ x: 0, y: 0 });
      onPauseRef.current?.();
    };

    const handleKeyDown = (event) => {
      if (event.repeat) return;
      if (event.code === "Space") {
        event.preventDefault();
        setIsPaused((prev) => {
          const next = !prev;
          if (next) {
            onJoystickMove?.({ x: 0, y: 0 });
            onPauseRef.current?.();
          }
          return next;
        });
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) triggerPause();
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("blur", triggerPause);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("blur", triggerPause);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [onJoystickMove]);

  // 3. Main Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || isPaused) return;
    const ctx = canvas.getContext("2d");

    let animationFrameId;
    let lastTime = performance.now();

    const loop = (currentTime) => {
      const dt = Math.min((currentTime - lastTime) / 1000, 0.1);
      lastTime = currentTime;

      onTickRef.current?.(ctx, dt);

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPaused]);

  return (
    <>
      {/* Fullscreen Game Canvas */}
      <canvas ref={canvasRef} className="fixed inset-0 block -z-10" />

      {/* Built-in Touch Joystick (automatically shows only on touch devices) */}
      <Joystick onMove={onJoystickMove} {...joystickProps} />

      {/* Mode-Specific HUD (SprintButton, Score, Timer, etc.) */}
      {children}

      {/* Built-in Top-Right Pause Button */}
      <button
        onClick={() => {
          setIsPaused(true);
          onJoystickMove?.({ x: 0, y: 0 });
          onPauseRef.current?.();
        }}
        aria-label="Pause"
        className="fixed top-4 right-4 z-30 w-12 h-12 transition-transform duration-150 hover:scale-105 active:scale-95 cursor-pointer"
      >
        <img
          src={pauseIcon}
          alt="Pause"
          className="w-full h-full pointer-events-none"
        />
      </button>

      {/* Built-in Pause Modal */}
      <div
        className={
          (isPaused
            ? "opacity-100 visible pointer-events-auto"
            : "opacity-0 invisible pointer-events-none") +
          " transition duration-200 fixed inset-0 z-40 bg-black/50"
        }
      >
        <div className="absolute top-1/2 left-1/2 -translate-1/2 text-center gap-6 flex flex-col">
          <p className="text-3xl text-white">Paused</p>
          <div className="flex flex-col gap-2">
            <ButtonNavigate
              text="Resume"
              style="w-full"
              event={() => setIsPaused(false)}
            />
            <ButtonNavigate
              text="Main Menu"
              style="w-full"
              event={() => setGameMode("mainMenu")}
            />
          </div>
        </div>
      </div>
    </>
  );
}
