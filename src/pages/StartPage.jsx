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
    sprintTimeLeft: 3.0,
    maxSprintTime: 3.0,
    sprintSpeed: 1.8,
    isExhausted: false,
    wobbleTimer: 0,
    wobbleAngle: 0,
    // Player eye tracking state
    lookX: 1,
    lookY: 0,
    idleLookX: 1,
    idleLookY: 0,
    idleLookTimer: 1.5,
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
    const isMoving = dirX !== 0 || dirY !== 0;

    // 2. Normalize diagonal movement so diagonal speed matches straight speed
    if (dirX !== 0 && dirY !== 0) {
      const invSqrt2 = 0.70710678; // 1 / Math.sqrt(2)
      dirX *= invSqrt2;
      dirY *= invSqrt2;
    }

    const regenRate = 0.6;
    if (!k.sprint && s.sprintTimeLeft >= s.maxSprintTime * 0.2) {
      s.isExhausted = false;
    }
    const canSprint =
      k.sprint && isMoving && !s.isExhausted && s.sprintTimeLeft > 0;

    if (canSprint) {
      // Drain fixed sprint time
      s.sprintTimeLeft = Math.max(0, s.sprintTimeLeft - dt);

      // Hit empty -> trigger exhaustion lockout!
      if (s.sprintTimeLeft === 0) {
        s.isExhausted = true;
      }
    } else if (!k.sprint) {
      // Regenerate ONLY when Shift is NOT being held down
      s.sprintTimeLeft = Math.min(
        s.maxSprintTime,
        s.sprintTimeLeft + regenRate * dt,
      );
    }

    // Update HTML Sprint Level UI (0 to 100) only when the whole percentage changes
    const newPercent = Math.round((s.sprintTimeLeft / s.maxSprintTime) * 100);
    setSprintLevel((prev) => (prev !== newPercent ? newPercent : prev));

    // 3. Move proportionally to character scale & delta time
    const baseSpeed = 3; // Units per second at score = 1
    const activeMultiplier = canSprint ? s.sprintSpeed : 1;
    const currentSpeed = baseSpeed * activeMultiplier * Math.cbrt(s.score);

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
      const entBlink = getBlinkScale(ent, dt);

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
        entBlink,
      );
    }

    // 3. Draw player using PLAYER'S wobbleTimer & wobbleAngle (and s.visualScore!)
    updatePlayerLook(s, dirX, dirY, isMoving, dt);
    const playerIntensity = getWobbleIntensity(s, dt);
    const playerBlink = getBlinkScale(s, dt);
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
      s.lookX,
      s.lookY,
      playerBlink,
    );

    // === TEMP DEBUG: Sprint Energy Bar ===
    const barWidth = 220;
    const barHeight = 16;
    const barX = 24;
    const barY = 24;
    const ratio = Math.max(0, Math.min(1, s.sprintTimeLeft / s.maxSprintTime));

    ctx.save();
    // 1. Filled energy bar (turns red when exhausted, green when ready)
    ctx.fillStyle = s.isExhausted ? "#ef4444" : "#22c55e";
    ctx.fillRect(barX, barY, barWidth * ratio, barHeight);

    // 2. Hollow outer border
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.strokeRect(barX, barY, barWidth, barHeight);
    ctx.restore();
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
    blinkScale = 1,
  ) {
    const ballDiameter = Math.cbrt(ballScore) * zoom;
    const svgFillRatio = 76 / 100;
    const renderSize = ballDiameter / svgFillRatio;
    const scaleRatio = renderSize / 400;

    const screenX =
      (worldX - camX) * zoom + ctx.canvas.width / 2 - renderSize / 2;
    const screenY =
      (worldY - camY) * zoom + ctx.canvas.height / 2 - renderSize / 2;

    const maxPupilOffset = 12 * scaleRatio;
    const pupilOffsetX = lookX * maxPupilOffset;
    const pupilOffsetY = lookY * maxPupilOffset;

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

    // Anchor at the top rim of the eyes (0.40) and stretch downward across the full eye
    const eyeLineRatio = 0.43;
    const eyePivotY = screenY + renderSize * eyeLineRatio;
    const eyelidHeight = renderSize * blinkScale;
    const eyelidY = eyePivotY - eyelidHeight * eyeLineRatio;

    angleStretch(
      ctx,
      assets.eyelid,
      screenX,
      eyelidY,
      renderSize,
      eyelidHeight,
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

  // Returns vertical eyelid stretch (1 = open, up to 3.5 = closed over eyes)
  function getBlinkScale(target, dt) {
    if (target.blinkCooldown === undefined) {
      target.blinkCooldown = 1.5 + Math.random() * 3.5;
      target.blinkTimer = 0;
    }

    // 0.22s smooth blink (~13 frames at 60 FPS so your eye clearly sees the lid sweep)
    if (target.blinkTimer > 0) {
      const duration = 0.25;
      const progress = 1 - target.blinkTimer / duration; // 0 -> 1
      const shutAmount = Math.sin(progress * Math.PI); // Smooth 0 -> 1 -> 0

      target.blinkTimer = Math.max(0, target.blinkTimer - dt);
      return 1 + shutAmount * 6.0; // Thickens the horizontal lid smoothly over the eyeballs
    }

    target.blinkCooldown -= dt;
    if (target.blinkCooldown <= 0) {
      target.blinkTimer = 0.22;
      target.blinkCooldown = 2.0 + Math.random() * 4.0;
    }

    return 1;
  }

  function updatePlayerLook(s, dirX, dirY, isMoving, dt) {
    const sizeAdvantage = 1.1;
    const playerRadius = Math.cbrt(s.score) * 0.5;
    const visionRange = playerRadius * 9.0; // Detection radius for edible targets

    // 1. Scan for the LARGEST edible entity within visionRange
    let bestTarget = null;
    let maxEdibleScore = -1;

    for (const ent of s.entities) {
      if (s.score > ent.score * sizeAdvantage) {
        const entRadius = Math.cbrt(ent.score) * 0.5;
        const dist = Math.hypot(ent.x - s.posX, ent.y - s.posY);

        if (visionRange + entRadius >= dist && ent.score > maxEdibleScore) {
          maxEdibleScore = ent.score;
          bestTarget = ent;
        }
      }
    }

    let targetX = 0;
    let targetY = 0;

    if (bestTarget) {
      // Condition A: Lock eyes onto the largest nearby edible entity!
      const dx = bestTarget.x - s.posX;
      const dy = bestTarget.y - s.posY;
      const dist = Math.hypot(dx, dy);

      if (dist > 0.001) {
        targetX = dx / dist;
        targetY = dy / dist;
      }
    } else {
      // Condition B: No edible nearby -> Mostly follow movement, occasionally glance randomly
      s.idleLookTimer -= dt;

      if (s.idleLookTimer <= 0) {
        if (isMoving) {
          // While moving: 75% chance to look straight ahead, 25% quick random glance
          if (0.25 >= Math.random()) {
            const randAngle = Math.random() * Math.PI * 2;
            s.idleLookX = Math.cos(randAngle);
            s.idleLookY = Math.sin(randAngle);
            s.idleLookTimer = 0.4 + Math.random() * 0.4; // Short glance (0.4s - 0.8s)
          } else {
            s.idleLookX = 0;
            s.idleLookY = 0;
            s.idleLookTimer = 1.8 + Math.random() * 2.2; // Look ahead longer
          }
        } else {
          // Standing still: look in random directions (or back to center)
          if (0.3 >= Math.random()) {
            s.idleLookX = 0;
            s.idleLookY = 0;
          } else {
            // Standing still: always look somewhere around the room (never dead-center at the player!)
            const randAngle = Math.random() * Math.PI * 2;
            const mag = 0.65 + Math.random() * 0.35; // Always off-center (65% to 100% rim)
            s.idleLookX = Math.cos(randAngle) * mag;
            s.idleLookY = Math.sin(randAngle) * mag;
            s.idleLookTimer = 1.0 + Math.random() * 1.8;
          }

          s.idleLookTimer = 1.0 + Math.random() * 1.8;
        }
      }

      if (isMoving && s.idleLookX === 0 && s.idleLookY === 0) {
        targetX = dirX;
        targetY = dirY;
      } else {
        targetX = s.idleLookX;
        targetY = s.idleLookY;
      }
    }

    // Smoothly glide pupils toward targetX, targetY (no harsh snapping)
    const smoothSpeed = Math.min(1, 14 * dt);
    s.lookX += (targetX - s.lookX) * smoothSpeed;
    s.lookY += (targetY - s.lookY) * smoothSpeed;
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
        case "ShiftLeft":
        case "ShiftRight":
          k.sprint = true;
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
        case "ShiftLeft":
        case "ShiftRight":
          k.sprint = false;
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
        sprint: false,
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
