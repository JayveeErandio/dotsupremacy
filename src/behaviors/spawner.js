// src/entities/spawner.js
import entityTypes from "./index";

const typeKeys = Object.keys(entityTypes);

/**
 * Picks a random world point just outside the visible camera rectangle
 */
function getPointOutsideCamera(
  camX,
  camY,
  canvasWidth,
  canvasHeight,
  zoom,
  entityRadius,
) {
  const halfW = canvasWidth / 2 / zoom;
  const halfH = canvasHeight / 2 / zoom;

  // Spawn buffer band outside the screen edge (e.g. 1 to 6 units past the edge)
  const minMargin = entityRadius + 0.5;
  const maxMargin = entityRadius + Math.max(halfW, halfH) * 0.6;
  const margin = minMargin + Math.random() * (maxMargin - minMargin);

  // Pick one of the 4 sides: 0=Top, 1=Bottom, 2=Left, 3=Right
  const side = Math.floor(Math.random() * 4);

  switch (side) {
    case 0: // Top
      return {
        x: camX + (Math.random() * 2 - 1) * (halfW + maxMargin),
        y: camY - halfH - margin,
      };
    case 1: // Bottom
      return {
        x: camX + (Math.random() * 2 - 1) * (halfW + maxMargin),
        y: camY + halfH + margin,
      };
    case 2: // Left
      return {
        x: camX - halfW - margin,
        y: camY + (Math.random() * 2 - 1) * (halfH + maxMargin),
      };
    default: // Right
      return {
        x: camX + halfW + margin,
        y: camY + (Math.random() * 2 - 1) * (halfH + maxMargin),
      };
  }
}

export function createEntityOutsideView(
  camX,
  camY,
  playerScore,
  canvasWidth,
  canvasHeight,
  zoom,
) {
  // 1. Pick random personality type
  const typeKey = typeKeys[Math.floor(Math.random() * typeKeys.length)];
  const behavior = entityTypes[typeKey];

  // 2. Randomize score relative to player (e.g. 0.2x smaller up to 2.5x larger)
  const scaleFactor = 0.2 + Math.random() * 2.3;
  const score = Math.max(0.2, playerScore * scaleFactor);
  const radius = Math.cbrt(score) * 0.5;

  // 3. Get spawn coordinates strictly outside the camera view
  const { x, y } = getPointOutsideCamera(
    camX,
    camY,
    canvasWidth,
    canvasHeight,
    zoom,
    radius,
  );

  const entity = {
    id: crypto.randomUUID(),
    type: typeKey,
    x,
    y,
    score,
    wobbleTimer: 0,
    wobbleAngle: 0,
  };

  behavior.init(entity);
  return entity;
}

export function updateAndMaintainEntities(
  entities,
  dt,
  player,
  canvasWidth,
  canvasHeight,
  zoom,
  targetCount = 20,
) {
  const halfW = canvasWidth / 2 / zoom;
  const halfH = canvasHeight / 2 / zoom;
  const despawnDistX = halfW * 2.5;
  const despawnDistY = halfH * 2.5;

  // Shared world snapshot passed to every entity personality
  const world = {
    player,
    entities,
  };

  // 1. Update each entity's personality & remove ones that are way too far off-screen
  for (let i = entities.length - 1; i >= 0; i--) {
    const ent = entities[i];
    entityTypes[ent.type].update(ent, dt, world);

    if (
      Math.abs(ent.x - player.posX) > despawnDistX ||
      Math.abs(ent.y - player.posY) > despawnDistY
    ) {
      entities.splice(i, 1);
    }
  }

  // 2. Spawn replacements outside the camera until we reach targetCount
  while (entities.length < targetCount) {
    entities.push(
      createEntityOutsideView(
        player.posX,
        player.posY,
        player.score,
        canvasWidth,
        canvasHeight,
        zoom,
      ),
    );
  }
}
