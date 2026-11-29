import { useContext, useState, useEffect, useRef } from "react";
import { Global } from "../global";
import ButtonNavigate from "../elements/ButtonNavigate";
import greenBall from "../assets/characters/green/loader";
import grayBall from "../assets/characters/gray/loader";
import angleStretch from "../assets/characters/stretch";
import maps from "../maps";
import { updateAndMaintainEntities } from "../behaviors/spawner";
import entityTypes from "../behaviors";
import { resolveEating } from "../behaviors/collision";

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
    visualScore: 1,
    cameraZoom: 1,
    keys: {
      up: false,
      down: false,
      left: false,
      right: false,
    },
    wobbleTimer: 0,
    wobbleAngle: 0,
    entities: [],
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
    const zoom = (100 / Math.cbrt(s.visualScore)) * s.cameraZoom;

    // Smooth visual growth
    s.visualScore += (s.score - s.visualScore) * Math.min(1, 8 * dt);

    updateAndMaintainEntities(
      s.entities,
      dt,
      s,
      ctx.canvas.width,
      ctx.canvas.height,
      zoom,
      8,
    );

    const { playerEaten, scoreChanged, eatAngle } = resolveEating(
      s,
      s.entities,
    );

    if (eatAngle !== null) {
      s.wobbleTimer = 0.45;
      s.wobbleAngle = eatAngle;
    }

    if (playerEaten) {
      s.score = 1;
      s.visualScore = 1;
      s.posX = 0;
      s.posY = 0;
    }

    // 1. Draw map
    maps.grid.draw(ctx, s.posX, s.posY, s.visualScore, s.cameraZoom);

    // 2. Draw all spawned entities using THEIR OWN wobbleTimer & wobbleAngle
    // 2. Draw all spawned entities with pupils looking toward the player
    // 2. Draw all spawned entities using their own lookX & lookY
    for (const ent of s.entities) {
      const behavior = entityTypes[ent.type];
      const entIntensity = getWobbleIntensity(ent, dt);

      drawBall(
        ctx,
        behavior.assets,
        ent.x,
        ent.y,
        ent.score,
        s.posX,
        s.posY,
        zoom,
        ent.wobbleAngle,
        entIntensity,
        ent.lookX ?? 0,
        ent.lookY ?? 0,
      );
    }

    // 3. Draw player using PLAYER'S wobbleTimer & wobbleAngle (and s.visualScore!)
    const playerIntensity = getWobbleIntensity(s, dt);
    drawBall(
      ctx,
      grayBall,
      s.posX,
      s.posY,
      s.visualScore,
      s.posX,
      s.posY,
      zoom,
      s.wobbleAngle,
      playerIntensity,
    );
  }
  function drawBall(
    ctx,
    assets,
    worldX,
    worldY,
    ballScore,
    camX,
    camY,
    zoom,
    angle = 0,
    intensity = 1,
    lookX = 0,
    lookY = 0,
  ) {
    // 1. Exact desired diameter of the ball itself in screen pixels
    const ballDiameter = Math.cbrt(ballScore) * zoom;

    // 2. Compensate for the SVG's inner circle ratio (rx="38" -> diameter 76 out of 100)
    const svgFillRatio = 76 / 100; // 0.76
    const renderSize = ballDiameter / svgFillRatio;

    const scaleRatio = renderSize / 400;

    // 3. Center using renderSize so the circle's center still lands at (worldX, worldY)
    const screenX =
      (worldX - camX) * zoom + ctx.canvas.width / 2 - renderSize / 2;
    const screenY =
      (worldY - camY) * zoom + ctx.canvas.height / 2 - renderSize / 2;

    // 4. Calculate pupil offset based on look direction (12px max travel at 400px scale)
    const maxPupilOffset = 12 * scaleRatio;
    const pupilOffsetX = lookX * maxPupilOffset;
    const pupilOffsetY = lookY * maxPupilOffset;

    // 5. Stretch all layers together so the outline and face stay locked to the body
    angleStretch(
      ctx,
      assets.body,
      screenX,
      screenY,
      renderSize,
      renderSize,
      angle,
      intensity,
    );
    angleStretch(
      ctx,
      assets.eyeballs,
      screenX,
      screenY,
      renderSize,
      renderSize,
      angle,
      intensity,
    );
    angleStretch(
      ctx,
      assets.pupils,
      screenX + pupilOffsetX,
      screenY + pupilOffsetY,
      renderSize,
      renderSize,
      angle,
      intensity,
    );
    angleStretch(
      ctx,
      assets.eyelid,
      screenX,
      screenY,
      renderSize,
      renderSize,
      angle,
      intensity,
    );
    angleStretch(
      ctx,
      assets.outline,
      screenX,
      screenY,
      renderSize,
      renderSize,
      angle,
      intensity,
    );
    if (assets.eyebrows) {
      angleStretch(
        ctx,
        assets.eyebrows,
        screenX,
        screenY,
        renderSize,
        renderSize,
        angle,
        intensity,
      );
    }
  }

  function getWobbleIntensity(target, dt) {
    if (!target.wobbleTimer || target.wobbleTimer <= 0) return 1;

    const duration = 0.45;
    const elapsed = duration - target.wobbleTimer;
    const wave = Math.sin(elapsed * 28);
    const decay = Math.exp(-elapsed * 7);
    const strength = 0.25;

    target.wobbleTimer = Math.max(0, target.wobbleTimer - dt);
    return 1 + wave * decay * strength;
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

    const handleAutoPause = () => {
      stateRef.current.keys = {
        up: false,
        down: false,
        left: false,
        right: false,
      };
      setIsPaused(true);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        handleAutoPause();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("blur", handleAutoPause);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("blur", handleAutoPause);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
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
