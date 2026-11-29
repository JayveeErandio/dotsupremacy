// src/entities/greenBehavior.js
import greenBall from "../assets/characters/green/loader";

const greenBehavior = {
  type: "green",
  assets: greenBall,

  init(entity) {
    entity.angle = Math.random() * Math.PI * 2;
    entity.turnTimer = 1 + Math.random() * 2;
    entity.baseSpeed = 1.6;
  },

  /**
   * @param {Object} entity - This green ball
   * @param {number} dt - Delta time in seconds
   * @param {{ player: Object, entities: Array }} world - Shared world snapshot
   */
  update(entity, dt, world) {
    const { player } = world;

    // Vector from this green entity to the player
    const dx = player.posX - entity.x;
    const dy = player.posY - entity.y;
    const dist = Math.hypot(dx, dy);

    const speed = entity.baseSpeed * Math.cbrt(entity.score);

    // 1. Smaller than player -> Ally sacrifice: move toward the player
    if (entity.score < player.score) {
      if (dist > 0.001) {
        entity.angle = Math.atan2(dy, dx);
        entity.x += (dx / dist) * speed * dt;
        entity.y += (dy / dist) * speed * dt;
      }
      return;
    }

    // 2. Larger than player -> Avoid the player if within personal space
    const playerRadius = Math.cbrt(player.score) * 0.5;
    const myRadius = Math.cbrt(entity.score) * 0.5;
    const avoidRange = (playerRadius + myRadius) * 3.5;

    if (dist < avoidRange && dist > 0.001) {
      // Steer directly away from the player
      entity.angle = Math.atan2(-dy, -dx);
      entity.x += (-dx / dist) * speed * dt;
      entity.y += (-dy / dist) * speed * dt;
      return;
    }

    // 3. Otherwise -> Gentle wandering
    entity.turnTimer -= dt;
    if (entity.turnTimer <= 0) {
      entity.angle += (Math.random() - 0.5) * 2;
      entity.turnTimer = 1.5 + Math.random() * 2;
    }

    entity.x += Math.cos(entity.angle) * (speed * 0.6) * dt;
    entity.y += Math.sin(entity.angle) * (speed * 0.6) * dt;
  },
};

export default greenBehavior;
