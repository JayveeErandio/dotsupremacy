import { useContext, useState, useEffect, useRef } from "react";
import { Global } from "../global";
import ButtonNavigate from "../elements/ButtonNavigate";
import greenBall from "../assets/characters/green/loader";
import angleStretch from "../assets/characters/stretch";
import maps from "../maps";

function StartPage() {
  const [isPaused, setIsPaused] = useState(false);
  const [sprintLevel, setSprintLevel] = useState(100);
  const [ctx, setCtx] = useState();
  const { setGameMode } = useContext(Global);
  const canvasRef = useRef(null);

  const stateRef = useRef({
    posX: 0,
    posY: 0,
    score: 1,
    keys: {
      up: false,
      down: false,
      left: false,
      right: false,
    },
  });

  // Functions ===============

  function render(dt) {
    if (!ctx) return;

    const s = stateRef.current;
    const k = s.keys;

    // 1. Net direction (-1, 0, or 1 on each axis)
    let dirX = (k.right ? 1 : 0) - (k.left ? 1 : 0);
    let dirY = (k.down ? 1 : 0) - (k.up ? 1 : 0);

    // 2. Normalize diagonal movement so diagonal speed matches straight speed
    if (dirX !== 0 && dirY !== 0) {
      const invSqrt2 = 0.70710678; // 1 / Math.sqrt(2)
      dirX *= invSqrt2;
      dirY *= invSqrt2;
    }

    // 3. Move proportionally to character scale & delta time
    const baseSpeed = 3; // Units per second at score = 1
    const currentSpeed = baseSpeed * Math.cbrt(s.score);

    s.posX += dirX * currentSpeed * dt;
    s.posY += dirY * currentSpeed * dt;

    // 4. Draw map & character
    maps.grid.draw(ctx, s.posX, s.posY, s.score);
    angleStretch(ctx, greenBall.body, 0, 0, 400, 400, 0, 1);
    ctx.drawImage(greenBall.eyeballs, 0, 0, 400, 400);
    ctx.drawImage(greenBall.pupils, 12, 0, 400, 400);
    ctx.drawImage(greenBall.eyelid, 0, 0, 400, 400);
    ctx.drawImage(greenBall.outline, 0, 0, 400, 400);
    ctx.drawImage(greenBall.eyebrows, 0, 0, 400, 400);
  }

  // Canvas Resize =================
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setCtx(canvas.getContext("2d"));

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // CTX Drawings
  useEffect(() => {
    if (!ctx || isPaused) return; // Stops the loop completely while paused!

    let animationFrameId;
    let lastTime = performance.now();

    const loop = (currentTime) => {
      const dt = Math.min((currentTime - lastTime) / 1000, 0.1);
      lastTime = currentTime;

      render(dt); // <-- Make sure dt is passed right here!

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [ctx, isPaused]);

  // Events
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.repeat) return;
      const k = stateRef.current.keys;

      switch (event.code) {
        case "Space":
          setIsPaused((prev) => !prev);
          break;
        case "KeyW":
        case "ArrowUp":
          k.up = true;
          break;
        case "KeyS":
        case "ArrowDown":
          k.down = true;
          break;
        case "KeyA":
        case "ArrowLeft":
          k.left = true;
          break;
        case "KeyD":
        case "ArrowRight":
          k.right = true;
          break;
      }
    };

    const handleKeyUp = (event) => {
      const k = stateRef.current.keys;

      switch (event.code) {
        case "KeyW":
        case "ArrowUp":
          k.up = false;
          break;
        case "KeyS":
        case "ArrowDown":
          k.down = false;
          break;
        case "KeyA":
        case "ArrowLeft":
          k.left = false;
          break;
        case "KeyD":
        case "ArrowRight":
          k.right = false;
          break;
      }
    };

    // Reset keys if the user switches tabs/windows while holding a key down
    const handleBlur = () => {
      stateRef.current.keys = {
        up: false,
        down: false,
        left: false,
        right: false,
      };
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="fixed inset-0 block -z-10"></canvas>
      <p>Sprint Level: {sprintLevel}</p>
      <div
        className={
          (isPaused
            ? "opacity-100 visible pointer-events-auto"
            : "opacity-0 invisible pointer-events-none") +
          " transition duration-200 fixed w-full h-full top-0 bg-black/50"
        }
      >
        <div className="absolute top-1/2 left-1/2 -translate-1/2 text-center gap-6 flex flex-col">
          <p className="text-3xl text-white">Paused</p>
          <div>
            <ButtonNavigate
              text="Resume"
              style="w-full"
              event={() => {
                setIsPaused(false);
              }}
            />
            <ButtonNavigate
              text="Main Menu"
              style="w-full"
              event={() => {
                setGameMode("mainMenu");
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
}

export default StartPage;
