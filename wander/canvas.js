const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const ink = "#102a2a";
const random = i => Math.abs(Math.sin(i * 781.93) * 7941) % 1;

function shape(d, color = ink) {
  ctx.fillStyle = color;
  ctx.fill(new Path2D(d));
}

function oval(x, y, w, h, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function wash(top, bottom, ...colors) {
  const gradient = ctx.createLinearGradient(0, top, 0, bottom);
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, top, canvas.width / ctx.getTransform().a, bottom - top);
}
