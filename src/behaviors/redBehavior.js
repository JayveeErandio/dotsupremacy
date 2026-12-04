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
    entity.glanceTimer = Math.random() * 2.2; // Staggered so multiple reds don't glance in sync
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

    // 1. Larger than player -> Predator chase: pursue and lock eyes on player
    const chaseRange = (playerRadius + myRadius) * 5.0;

    if (entity.score > player.score * sizeAdvantage && dist < chaseRange) {
      if (dist > 0.001) {
        entity.angle = Math.atan2(dy, dx);
        entity.lookX = dx / dist;
        entity.lookY = dy / dist;
        entity.x += entity.lookX * speed * dt;
        entity.y += entity.lookY * speed * dt;
      }
      return;
    }

    // 2. Smaller than player -> Flee from player + nervous back-and-forth eye glance!
    const fleeRange = (playerRadius + myRadius) * 4.5;

    if (
      player.score > entity.score * sizeAdvantage &&
      dist < fleeRange &&
      dist > 0.001
    ) {
      // Escape direction (directly away from player)
      const escapeX = -dx / dist;
      const escapeY = -dy / dist;
      entity.angle = Math.atan2(escapeY, escapeX);

      // Move along escape direction
      entity.x += escapeX * (speed * 1.05) * dt;
      entity.y += escapeY * (speed * 1.05) * dt;

      // Nervous glance cycle: 1.7s looking forward -> 0.5s glancing back at player
      const cycleLength = 2.2;
      const forwardDuration = 1.7;
      entity.glanceTimer = (entity.glanceTimer + dt) % cycleLength;

      if (forwardDuration >= entity.glanceTimer) {
        // Longer phase: look where running
        entity.lookX = escapeX;
        entity.lookY = escapeY;
      } else {
        // Quick glance back at the player
        entity.lookX = dx / dist;
        entity.lookY = dy / dist;
      }
      return;
    }

    // 3. Neutral size OR out of range -> Calm wandering & looking forward
    entity.turnTimer -= dt;
    if (entity.turnTimer <= 0) {
      entity.angle += (Math.random() - 0.5) * 2;
      entity.turnTimer = 1.5 + Math.random() * 2;
    }

    entity.lookX = Math.cos(entity.angle);
    entity.lookY = Math.sin(entity.angle);
    entity.x += entity.lookX * (speed * 0.6) * dt;
    entity.y += entity.lookY * (speed * 0.6) * dt;
  },
};

export default redBehavior;
