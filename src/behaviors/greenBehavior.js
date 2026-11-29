// greenBehavior.js
import greenBall from "../assets/characters/green/loader";

const greenBehavior = {
  type: "green",
  assets: greenBall,

  init(entity) {
    entity.angle = Math.random() * Math.PI * 2;
    entity.turnTimer = 1 + Math.random() * 2;
    entity.baseSpeed = 1.6;
    entity.lookX = Math.cos(entity.angle);
    entity.lookY = Math.sin(entity.angle);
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

    // 1. Actually edible by player (player is > 1.1x larger) & within short vision range
    const noticeRange = (playerRadius + myRadius) * 4.5;

    if (player.score > entity.score * sizeAdvantage && dist < noticeRange) {
      if (dist > 0.001) {
        entity.angle = Math.atan2(dy, dx);
        entity.lookX = dx / dist;
        entity.lookY = dy / dist;
        entity.x += entity.lookX * speed * dt;
        entity.y += entity.lookY * speed * dt;
      }
      return;
    }

    // 2. Actually large enough to eat player (entity is > 1.1x larger) & within personal space
    const avoidRange = (playerRadius + myRadius) * 3.5;

    if (
      entity.score > player.score * sizeAdvantage &&
      dist < avoidRange &&
      dist > 0.001
    ) {
      entity.angle = Math.atan2(-dy, -dx);
      entity.lookX = Math.cos(entity.angle);
      entity.lookY = Math.sin(entity.angle);
      entity.x += entity.lookX * speed * dt;
      entity.y += entity.lookY * speed * dt;
      return;
    }

    // 3. Neutral size (within 1.1x) OR outside vision range -> Calm wandering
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

export default greenBehavior;
