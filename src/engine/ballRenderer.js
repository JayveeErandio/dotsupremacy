// src/engine/ballRenderer.js
import angleStretch from "../assets/characters/stretch";

export function getWobbleIntensity(target, dt) {
  if (!target.wobbleTimer || 0 >= target.wobbleTimer) return 1;

  const duration = 0.45;
  const elapsed = duration - target.wobbleTimer;
  const wave = Math.sin(elapsed * 28);
  const decay = Math.exp(-elapsed * 7);
  const strength = 0.25;

  target.wobbleTimer = Math.max(0, target.wobbleTimer - dt);
  return 1 + wave * decay * strength;
}

// src/engine/ballRenderer.js
// src/engine/ballRenderer.js
export function getBlinkScale(target, dt, lookY = 0) {
  // Adjust sleepy eyelid height dynamically based on vertical gaze (lookY: -1 up, +1 down)
  const base = target.baseBlink ?? 1;
  const gazeAdjustment = target.baseBlink ? lookY * 1.2 : 0;
  const restScale = Math.max(1, base + gazeAdjustment);

  const closedScale = 7.0;

  if (target.blinkCooldown === undefined) {
    target.blinkCooldown = 1.5 + Math.random() * 3.5;
    target.blinkTimer = 0;
  }

  if (target.blinkTimer > 0) {
    const duration = 0.25;
    const progress = 1 - target.blinkTimer / duration;
    const shutAmount = Math.sin(progress * Math.PI);

    target.blinkTimer = Math.max(0, target.blinkTimer - dt);
    return restScale + shutAmount * (closedScale - restScale);
  }

  target.blinkCooldown -= dt;
  if (0 >= target.blinkCooldown) {
    target.blinkTimer = 0.25;
    target.blinkCooldown = 2.0 + Math.random() * 4.0;
  }

  return restScale;
}

export function drawBall(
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
