// src/behaviors/collision.js
import { calculateEraScoreGain } from "../engine/eraSystem";

export function resolveEating(player, entities) {
  let playerEaten = false;
  let scoreChanged = false;
  let eatAngle = null;

  const sizeAdvantage = 1.1;

  // 1. Player vs. Entities
  for (let i = entities.length - 1; i >= 0; i--) {
    const ent = entities[i];
    if (!ent) continue;

    const playerRadius = Math.cbrt(player.score) * 0.5;
    const entRadius = Math.cbrt(ent.score) * 0.5;

    const dx = ent.x - player.posX;
    const dy = ent.y - player.posY;
    const dist = Math.hypot(dx, dy);

    // Player eats smaller entity -> uses Era-based fraction absorption!
    if (player.score > ent.score * sizeAdvantage) {
      const eatThreshold = Math.max(
        playerRadius * 0.25,
        playerRadius - entRadius * 0.35,
      );
      if (eatThreshold >= dist) {
        player.score += calculateEraScoreGain(player.score, ent.score);
        entities.splice(i, 1);
        scoreChanged = true;
        eatAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
        continue;
      }
    }

    // Larger entity eats player
    if (ent.score > player.score * sizeAdvantage) {
      const eatThreshold = Math.max(
        entRadius * 0.25,
        entRadius - playerRadius * 0.35,
      );
      if (eatThreshold >= dist) {
        ent.score += player.score;
        ent.wobbleTimer = 0.45;
        ent.wobbleAngle = (Math.atan2(-dy, -dx) * 180) / Math.PI;
        playerEaten = true;
        break;
      }
    }
  }

  // 2. Entity vs. Entity
  for (let i = entities.length - 1; i >= 0; i--) {
    const entA = entities[i];
    if (!entA) continue;

    for (let j = i - 1; j >= 0; j--) {
      const entB = entities[j];
      if (!entB) continue;

      const radA = Math.cbrt(entA.score) * 0.5;
      const radB = Math.cbrt(entB.score) * 0.5;
      const dx = entB.x - entA.x;
      const dy = entB.y - entA.y;
      const dist = Math.hypot(dx, dy);

      // entA eats entB
      if (entA.score > entB.score * sizeAdvantage) {
        const eatThreshold = Math.max(radA * 0.25, radA - radB * 0.35);
        if (eatThreshold >= dist) {
          entA.score += entB.score;
          entA.wobbleTimer = 0.45;
          entA.wobbleAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
          entities.splice(j, 1);
          i--;
          continue;
        }
      }

      // entB eats entA
      if (entB.score > entA.score * sizeAdvantage) {
        const eatThreshold = Math.max(radB * 0.25, radB - radA * 0.35);
        if (eatThreshold >= dist) {
          entB.score += entA.score;
          entB.wobbleTimer = 0.45;
          entB.wobbleAngle = (Math.atan2(-dy, -dx) * 180) / Math.PI;
          entities.splice(i, 1);
          break;
        }
      }
    }
  }

  return { playerEaten, scoreChanged, eatAngle };
}
