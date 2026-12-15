// The same original line drawing welcomes visitors and moves with the breathing cue.
for (const canvas of document.querySelectorAll(".horizon")) {
  const context = canvas.getContext("2d");
  if (!context) continue;

  const { width, height } = canvas;
  context.scale(width / 1000, height / 680);

  const glow = context.createRadialGradient(515, 330, 4, 515, 330, 300);
  glow.addColorStop(0, "rgba(241, 189, 157, .20)");
  glow.addColorStop(.52, "rgba(241, 189, 157, .08)");
  glow.addColorStop(1, "rgba(241, 189, 157, 0)");
  context.save();
  context.translate(0, 120);
  context.scale(1, .63);
  context.fillStyle = glow;
  context.fillRect(0, 0, 1000, 680);
  context.restore();

  const ink = context.createLinearGradient(36, 0, 964, 0);
  ink.addColorStop(0, "#3f596700");
  ink.addColorStop(.12, "#66818b");
  ink.addColorStop(.29, "#8ca2a7");
  ink.addColorStop(.56, "#efb89a");
  ink.addColorStop(.77, "#a2a3a0");
  ink.addColorStop(.9, "#66818b");
  ink.addColorStop(1, "#3f596700");
  context.strokeStyle = ink;
  context.lineWidth = 1.65;

  for (let line = -12; line <= 12; line += 1) {
    context.globalAlpha = .44 + .48 * (1 - Math.abs(line) / 12);
    context.beginPath();
    for (let x = 35; x <= 965; x += 5) {
      const t = (x - 35) / 930;
      const taper = Math.sin(Math.PI * t) ** 1.38;
      const swell = Math.sin(t * Math.PI * 2 - .45);
      const middle = 337 - taper * swell * 76;
      const spread = 2.55 + taper * (8.5 + 4 * Math.sin(t * 7 - 1.7));
      const y = middle + line * spread;
      context.lineTo(x, y);
    }
    context.stroke();
  }
}
