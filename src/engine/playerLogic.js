// src/engine/playerLogic.js

export function updatePlayer(s, dt, onSprintPercentChange) {
  const k = s.keys;
  const hasJoy = Math.hypot(s.joyX || 0, s.joyY || 0) > 0.05;

  // 1. Net direction
  let dirX = 0;
  let dirY = 0;

  if (hasJoy) {
    dirX = s.joyX;
    dirY = s.joyY;
  } else {
    dirX = (k.right ? 1 : 0) - (k.left ? 1 : 0);
    dirY = (k.down ? 1 : 0) - (k.up ? 1 : 0);

    if (dirX !== 0 && dirY !== 0) {
      const invSqrt2 = 0.70710678;
      dirX *= invSqrt2;
      dirY *= invSqrt2;
    }
  }
  const isMoving = dirX !== 0 || dirY !== 0;

  if (dirX !== 0 && dirY !== 0) {
    const invSqrt2 = 0.70710678;
    dirX *= invSqrt2;
    dirY *= invSqrt2;
  }

  // 2. Sprint & exhaustion
  const regenRate = 0.6;
  if (!k.sprint && s.sprintTimeLeft >= s.maxSprintTime * 0.2) {
    s.isExhausted = false;
  }

  const canSprint =
    k.sprint && isMoving && !s.isExhausted && s.sprintTimeLeft > 0;

  if (canSprint) {
    s.sprintTimeLeft = Math.max(0, s.sprintTimeLeft - dt);
    if (s.sprintTimeLeft === 0) s.isExhausted = true;
  } else if (!k.sprint) {
    s.sprintTimeLeft = Math.min(
      s.maxSprintTime,
      s.sprintTimeLeft + regenRate * dt,
    );
  }

  if (onSprintPercentChange) {
    const percent = Math.round((s.sprintTimeLeft / s.maxSprintTime) * 100);
    onSprintPercentChange(percent);
  }

  // 3. Apply movement
  const baseSpeed = 3;
  const activeMultiplier = canSprint ? s.sprintSpeed : 1;
  const currentSpeed = baseSpeed * activeMultiplier * Math.cbrt(s.score);

  s.posX += dirX * currentSpeed * dt;
  s.posY += dirY * currentSpeed * dt;

  // 4. Smooth visual growth
  s.visualScore += (s.score - s.visualScore) * Math.min(1, 8 * dt);

  // 5. Update player eye tracking
  updatePlayerLook(s, dirX, dirY, isMoving, dt);
}

function updatePlayerLook(s, dirX, dirY, isMoving, dt) {
  const sizeAdvantage = 1.1;
  const playerRadius = Math.cbrt(s.score) * 0.5;
  const visionRange = playerRadius * 9.0;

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
    const dx = bestTarget.x - s.posX;
    const dy = bestTarget.y - s.posY;
    const dist = Math.hypot(dx, dy);
    if (dist > 0.001) {
      targetX = dx / dist;
      targetY = dy / dist;
    }
  } else {
    s.idleLookTimer -= dt;
    if (0 >= s.idleLookTimer) {
      if (isMoving) {
        if (0.25 >= Math.random()) {
          const randAngle = Math.random() * Math.PI * 2;
          s.idleLookX = Math.cos(randAngle);
          s.idleLookY = Math.sin(randAngle);
          s.idleLookTimer = 0.4 + Math.random() * 0.4;
        } else {
          s.idleLookX = 0;
          s.idleLookY = 0;
          s.idleLookTimer = 1.8 + Math.random() * 2.2;
        }
      } else {
        const randAngle = Math.random() * Math.PI * 2;
        const mag = 0.65 + Math.random() * 0.35;
        s.idleLookX = Math.cos(randAngle) * mag;
        s.idleLookY = Math.sin(randAngle) * mag;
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

  const smoothSpeed = Math.min(1, 14 * dt);
  s.lookX += (targetX - s.lookX) * smoothSpeed;
  s.lookY += (targetY - s.lookY) * smoothSpeed;
}
