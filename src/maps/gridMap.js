// src/maps/gridMap.js
const gridMap = {
  id: "grid",
  name: "Infinite Grid",

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} posX - Player/camera world X coordinate
   * @param {number} posY - Player/camera world Y coordinate
   * @param {number} score - 3D volume score (1 = 1 unit, 1000 = 10 units)
   */
  draw(ctx, posX = 0, posY = 0, score = 1) {
    const { width, height } = ctx.canvas;

    // 1. Convert 3D score to 1D unit scale (1 -> 1, 1000 -> 10)
    const safeScore = Math.max(1, score);
    const unitScale = Math.cbrt(safeScore);

    // 2. Pixels per world unit on screen (100px = 1 unit when score is 1)
    const basePxPerUnit = 100;
    const zoom = basePxPerUnit / unitScale;

    // 3. Background fill
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, width, height);

    // 4. Calculate power-of-10 grid spacing
    const minScreenPx = 20;
    const power = Math.ceil(Math.log10(minScreenPx / zoom));
    const minorStep = Math.pow(10, power);

    const minorScreenPx = minorStep * zoom;
    const minorAlpha = Math.min(
      1,
      Math.max(0, (minorScreenPx - minScreenPx) / 80),
    );
    const majorWidth = 1 + minorAlpha * 1.5;

    // 5. Find visible world bounds centered on (posX, posY)
    const halfW = width / 2 / zoom;
    const halfH = height / 2 / zoom;
    const startX = Math.floor((posX - halfW) / minorStep) * minorStep;
    const endX = posX + halfW;
    const startY = Math.floor((posY - halfH) / minorStep) * minorStep;
    const endY = posY + halfH;

    // 6. Draw Vertical Lines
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

    // 7. Draw Horizontal Lines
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
