export function radialTextureCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  const glow = context.createRadialGradient(64, 64, 0, 64, 64, 63);
  glow.addColorStop(0, "rgba(255,255,255,1)");
  glow.addColorStop(0.14, "rgba(255,255,255,0.75)");
  glow.addColorStop(0.44, "rgba(255,255,255,0.21)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, 128, 128);
  return canvas;
}

export function rayTextureCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (!context) return canvas;

  const length = context.createLinearGradient(0, 128, 0, 0);
  length.addColorStop(0, "rgba(255,255,255,0)");
  length.addColorStop(0.18, "rgba(255,255,255,0.9)");
  length.addColorStop(0.65, "rgba(255,255,255,0.24)");
  length.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = length;
  context.fillRect(0, 0, 32, 128);

  const width = context.createLinearGradient(0, 0, 32, 0);
  width.addColorStop(0, "rgba(255,255,255,0)");
  width.addColorStop(0.5, "rgba(255,255,255,1)");
  width.addColorStop(1, "rgba(255,255,255,0)");
  context.globalCompositeOperation = "destination-in";
  context.fillStyle = width;
  context.fillRect(0, 0, 32, 128);
  return canvas;
}
