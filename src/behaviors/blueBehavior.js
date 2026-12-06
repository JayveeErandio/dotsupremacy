// src/behaviors/blueBehavior.js
import blueBall from "../assets/characters/blue/loader";

const blueBehavior = {
  type: "blue",
  assets: blueBall,

  init(entity) {
    entity.angle = Math.random() * Math.PI * 2;
    entity.turnTimer = 2.0 + Math.random() * 3.0;
    entity.baseSpeed = 0.9;
    entity.lookX = Math.cos(entity.angle);
    entity.lookY = Math.sin(entity.angle);
    entity.baseBlink = 3.5;
  },

  update(entity, dt) {
    entity.turnTimer -= dt;
    if (0 >= entity.turnTimer) {
      entity.angle += (Math.random() - 0.5) * 1.8;
      entity.turnTimer = 2.0 + Math.random() * 3.5;
    }

    const speed = entity.baseSpeed * Math.cbrt(entity.score);
    entity.lookX = Math.cos(entity.angle);
    entity.lookY = Math.sin(entity.angle);
    entity.x += entity.lookX * speed * dt;
    entity.y += entity.lookY * speed * dt;
  },
};

export default blueBehavior;
