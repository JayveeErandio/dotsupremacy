// src/maps/gridMap.js
const gridMap = {
  id: "grid",
  name: "Infinite Grid",

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} posX - Camera world X
   * @param {number} posY - Camera world Y
   * @param {number} score - Player 3D score
   * @param {number} cameraZoom - Camera zoom preference (1 = default, 0.5 = zoomed out, 2 = zoomed in)
   */
  draw(ctx, posX = 0, posY = 0, score = 1, cameraZoom = 1) {
    const { width, height } = ctx.canvas;

    // 1. Combine player scale + camera zoom preference
    const safeScore = Math.max(1, score);
    const unitScale = Math.cbrt(safeScore);
    const responsiveBasePx = Math.min(
      120,
      Math.max(48, Math.min(width, height) * 0.13),
    );
    const zoom = (responsiveBasePx / unitScale) * cameraZoom;

    // 2. Background fill
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, width, height);

    // 3. Calculate power-of-10 grid spacing
    const minScreenPx = 20;
    const power = Math.ceil(Math.log10(minScreenPx / zoom));
    const minorStep = Math.pow(10, power);

    const minorScreenPx = minorStep * zoom;
    const minorAlpha = Math.min(
      1,
      Math.max(0, (minorScreenPx - minScreenPx) / 80),
    );
    const majorWidth = 1 + minorAlpha * 1.5;

    // 4. Find visible world bounds
    const halfW = width / 2 / zoom;
    const halfH = height / 2 / zoom;
    const startX = Math.floor((posX - halfW) / minorStep) * minorStep;
    const endX = posX + halfW;
    const startY = Math.floor((posY - halfH) / minorStep) * minorStep;
    const endY = posY + halfH;

    // 5. Draw Vertical Lines
    for (let wx = startX; wx <= endX; wx += minorStep) {
      const index = Math.round(wx / minorStep);
      const isMajor = index % 10 === 0;
      const screenX = (wx - posX) * zoom + width / 2;

      ctx.beginPath();
      ctx.moveTo(screenX, 0);
      ctx.lineTo(screenX, height);
      ctx.lineWidth = isMajor ? majorWidth : 1;
      ctx.strokeStyle = isMajor
        ? "rgba(148, 163, 184, 0.45)"
        : `rgba(148, 163, 184, ${0.45 * minorAlpha})`;
      ctx.stroke();
    }

    // 6. Draw Horizontal Lines
    for (let wy = startY; wy <= endY; wy += minorStep) {
      const index = Math.round(wy / minorStep);
      const isMajor = index % 10 === 0;
      const screenY = (wy - posY) * zoom + height / 2;

      ctx.beginPath();
      ctx.moveTo(0, screenY);
      ctx.lineTo(width, screenY);
      ctx.lineWidth = isMajor ? majorWidth : 1;
      ctx.strokeStyle = isMajor
        ? "rgba(148, 163, 184, 0.45)"
        : `rgba(148, 163, 184, ${0.45 * minorAlpha})`;
      ctx.stroke();
    }
  },
};

export default gridMap;
