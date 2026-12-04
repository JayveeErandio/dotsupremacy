// src/behaviors/redBehavior.js
import redBall from "../assets/characters/red/loader";

const redBehavior = {
  type: "red",
  assets: redBall,

  init(entity) {
    entity.angle = Math.random() * Math.PI * 2;
    entity.turnTimer = 1 + Math.random() * 2;
    entity.baseSpeed = 1.75;
    entity.lookX = Math.cos(entity.angle);
    entity.lookY = Math.sin(entity.angle);
    entity.glanceTimer = Math.random() * 2.3;
  },

  update(entity, dt, world) {
    const { player } = world;
    const sizeAdvantage = 1.1; // Matches collision.js eating threshold

    const dx = player.posX - entity.x;
    const dy = player.posY - entity.y;
    const dist = Math.hypot(dx, dy);

    const speed = entity.baseSpeed * Math.cbrt(entity.score);
    const playerRadius = Math.cbrt(player.score) * 0.5;
    const myRadius = Math.cbrt(entity.score) * 0.5;

    // 1. Larger than player: Predator chase
    const chaseRange = (playerRadius + myRadius) * 5.0;

    if (entity.score > player.score * sizeAdvantage && chaseRange > dist) {
      if (dist > 0.001) {
        entity.angle = Math.atan2(dy, dx);
        entity.lookX = dx / dist;
        entity.lookY = dy / dist;
        entity.x += entity.lookX * speed * dt;
        entity.y += entity.lookY * speed * dt;
      }
      return;
    }

    // 2. Smaller than player: Flee from player + nervous back-and-forth eye glance
    const fleeRange = (playerRadius + myRadius) * 4.5;

    if (
      player.score > entity.score * sizeAdvantage &&
      fleeRange > dist &&
      dist > 0.001
    ) {
      const escapeX = -dx / dist;
      const escapeY = -dy / dist;
      entity.angle = Math.atan2(escapeY, escapeX);

      entity.x += escapeX * (speed * 1.05) * dt;
      entity.y += escapeY * (speed * 1.05) * dt;

      // Nervous glance: 1.7s looking forward, then 0.5s glancing back at player
      const cycleLength = 2.2;
      const forwardDuration = 1.7;
      entity.glanceTimer = (entity.glanceTimer + dt) % cycleLength;

      if (forwardDuration >= entity.glanceTimer) {
        entity.lookX = escapeX;
        entity.lookY = escapeY;
      } else {
        entity.lookX = dx / dist;
        entity.lookY = dy / dist;
      }
      return;
    }

    // 3. Neutral size (within 1.1x) OR out of range: Calm wandering
    entity.turnTimer -= dt;
    if (0 >= entity.turnTimer) {
      entity.angle += (Math.random() - 0.5) * 2;
      entity.turnTimer = 1.5 + Math.random() * 2;
    }

    const moveX = Math.cos(entity.angle);
    const moveY = Math.sin(entity.angle);
    entity.x += moveX * (speed * 0.6) * dt;
    entity.y += moveY * (speed * 0.6) * dt;

    // If same level (within 1.1x) AND within range: Side-eye stare at player most of the time
    const isSameLevel =
      player.score * sizeAdvantage >= entity.score &&
      entity.score * sizeAdvantage >= player.score;
    const sideEyeRange = (playerRadius + myRadius) * 5.0;

    if (isSameLevel && sideEyeRange > dist && dist > 0.001) {
      const cycleLength = 2.3;
      const stareDuration = 1.8; // Spends ~78% of the time glaring at you
      entity.glanceTimer = (entity.glanceTimer + dt) % cycleLength;

      if (stareDuration >= entity.glanceTimer) {
        entity.lookX = dx / dist;
        entity.lookY = dy / dist;
      } else {
        entity.lookX = moveX;
        entity.lookY = moveY;
      }
    } else {
      entity.lookX = moveX;
      entity.lookY = moveY;
    }
  },
};

export default redBehavior;
