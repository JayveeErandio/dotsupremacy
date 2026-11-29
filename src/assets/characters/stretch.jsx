export default function angleStretch(
  ctx,
  img,
  x,
  y,
  width,
  height,
  angleDeg,
  stretchAmount,
) {
  const rad = (angleDeg * Math.PI) / 180; // Convert degrees to radians

  ctx.save();

  // 1. Move origin (0, 0) to the center of your character/image
  ctx.translate(x + width / 2, y + height / 2);

  // 2. Rotate coordinate system to the stretch direction
  ctx.rotate(rad);

  // 3. Stretch along that angled direction (and optionally squash the perpendicular axis)
  ctx.scale(stretchAmount, 1);

  // 4. Rotate back so the image stays upright (remove this line if you want it rotated too!)
  ctx.rotate(-rad);

  // 5. Draw centered at (0, 0)
  ctx.drawImage(img, -width / 2, -height / 2, width, height);

  ctx.restore(); // Reset canvas transforms back to normal
}
