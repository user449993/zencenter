const paper = document.querySelector("#paper");
document.querySelector("#drawing-tool").hidden = false;
// Fit the initial viewport once so resizing never clears a drawing.
if (window.innerWidth <= 736 && window.innerHeight > window.innerWidth) {
  paper.width = paper.height;
} else if (window.innerWidth > 992) {
  const ratio = paper.getBoundingClientRect().width / (window.innerHeight * .76);
  paper.width = Math.round(paper.height * Math.max(1.25, Math.min(3, ratio)));
}
const context = paper.getContext("2d");
const cursor = document.querySelector(".drawing-point");
const status = document.querySelector(".drawing-status");
const clear = document.querySelector("#clear-drawing");
const mirror = document.querySelector("#mirror-drawing");
const surface = document.querySelector(".draw-paper");
const rotation = document.querySelector("#rotation");
const undo = document.querySelector("#undo");
const save = document.querySelector("#save");
const spacing = 6;
const fibers = Array.from({ length: 36 }, (_, index) => {
  const t = index / 35;
  return { t, spring: .025 + .27 * t ** 2, drag: .87 - .21 * t };
});
const snapshots = [];
const center = { x: paper.width / 2, y: paper.height / 2 };
context.lineCap = "round";
context.globalCompositeOperation = "lighter";

let pointerId = null;
let marking = false;
let point = center;
let gap = spacing;
let phase = 0;
let ink;
let axes;
let signs;
let notice;
let tail;

function connect(from, to) {
  for (const { cos, sin } of axes) {
    for (const sign of signs) {
      const x = (from.x - center.x) * sign;
      const y = from.y - center.y;
      const dx = (to.x - from.x) * sign;
      const dy = to.y - from.y;
      const px = center.x + x * cos - y * sin;
      const py = center.y + y * cos + x * sin;
      context.moveTo(px, py);
      context.lineTo(px + dx * cos - dy * sin, py + dy * cos + dx * sin);
    }
  }
}

function weave(x, y, direction) {
  phase += .065;
  for (const fiber of fibers) {
    const { t, spring, drag } = fiber;
    const spread = Math.sin(t * Math.PI) * (26 * Math.sin(phase + t * 5) + 32 * Math.cos(phase * .37));
    fiber.vx = (fiber.vx + (x + direction.x * spread - fiber.x) * spring) * drag;
    fiber.vy = (fiber.vy + (y + direction.y * spread - fiber.y) * spring) * drag;
    const next = { x: fiber.x + fiber.vx, y: fiber.y + fiber.vy };
    context.beginPath();
    connect(fiber, next);
    if (t === 1 || t === 0) {
      context.lineWidth = 11;
      context.strokeStyle = ink + "08";
      context.stroke();
    }
    context.lineWidth = t === 1 ? 1.8 : 1;
    context.strokeStyle = ink + (t === 1 ? "74" : "29");
    context.stroke();
    fiber.x = next.x;
    fiber.y = next.y;
  }
}

function finishStroke() {
  const end = point;
  let frames = 0;
  function settle() {
    weave(end.x, end.y, { x: 0, y: 0 });
    if (++frames < 20) tail = requestAnimationFrame(settle);
  }
  tail = requestAnimationFrame(settle);
}

function remember() {
  cancelAnimationFrame(tail);
  snapshots.push(save.disabled ? null : context.getImageData(0, 0, paper.width, paper.height));
  if (snapshots.length > 5) snapshots.shift();
  undo.disabled = false;
}

function beginStroke() {
  remember();
  surface.classList.remove("preview");
  save.disabled = false;
  if (!marking) setMarking(false, "");
  ink = document.querySelector('input[name="ink"]:checked').value;
  signs = mirror.checked ? [1, -1] : [1];
  axes = Array.from({ length: Number(rotation.value) }, (_, index) => {
    const angle = 2 * Math.PI * index / rotation.value;
    return { cos: Math.cos(angle), sin: Math.sin(angle) };
  });
  gap = spacing;
  phase = 0;
  for (const fiber of fibers) Object.assign(fiber, point, { vx: 0, vy: 0 });
  context.beginPath();
  connect(point, point);
  context.lineWidth = 4;
  context.strokeStyle = ink;
  context.stroke();
}

function movePoint(x, y, draw) {
  x = Math.max(0, Math.min(x, paper.width));
  y = Math.max(0, Math.min(y, paper.height));

  if (draw) {
    const dx = x - point.x;
    const dy = y - point.y;
    const length = Math.hypot(dx, dy);

    if (length > 0) {
      const direction = { x: -dy / length, y: dx / length };
      for (; gap <= length; gap += spacing) {
        weave(point.x + dx * gap / length, point.y + dy * gap / length, direction);
      }
      gap -= length;
    }
  }

  point = { x, y };
  cursor.style.left = `${100 * x / paper.width}%`;
  cursor.style.top = `${100 * y / paper.height}%`;
}

function setMarking(active, message) {
  marking = active;
  cursor.classList.toggle("marking", active);
  clearTimeout(notice);
  status.textContent = message;
  if (!active && message) notice = setTimeout(() => { status.textContent = ""; }, 1000);
}

function movePointer(event, draw) {
  const rect = paper.getBoundingClientRect();
  const x = (event.clientX - rect.left) * paper.width / rect.width;
  const y = (event.clientY - rect.top) * paper.height / rect.height;
  movePoint(x, y, draw);
}

paper.addEventListener("pointerdown", event => {
  if (pointerId !== null || event.button !== 0) return;
  if (marking) setMarking(false, "Marking stopped.");
  pointerId = event.pointerId;
  paper.setPointerCapture(pointerId);
  paper.classList.remove("keyboard-drawing");
  movePointer(event, false);
  beginStroke();
});

paper.addEventListener("pointermove", event => {
  if (event.pointerId === pointerId) movePointer(event, true);
});

paper.addEventListener("pointerup", event => {
  if (event.pointerId !== pointerId) return;
  movePointer(event, true);
  finishStroke();
  pointerId = null;
});

function endPointer(event) {
  if (event.pointerId === pointerId) pointerId = null;
}

paper.addEventListener("pointercancel", endPointer);
paper.addEventListener("lostpointercapture", endPointer);

const steps = {
  ArrowLeft: [-18, 0],
  ArrowRight: [18, 0],
  ArrowUp: [0, -18],
  ArrowDown: [0, 18],
};

paper.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || pointerId !== null) return;
  const step = steps[event.key];
  if (!step && event.code !== "Space") return;

  event.preventDefault();
  paper.classList.add("keyboard-drawing");

  if (step) {
    movePoint(point.x + step[0], point.y + step[1], marking);
  } else if (!event.repeat) {
    setMarking(!marking, marking ? "Marking stopped." : "Marking on.");
    if (marking) beginStroke();
    else finishStroke();
  }
});

paper.addEventListener("blur", () => {
  paper.classList.remove("keyboard-drawing");
  if (marking) setMarking(false, "Marking stopped.");
});

function resetDrawing(message) {
  cancelAnimationFrame(tail);
  pointerId = null;
  surface.classList.remove("preview");
  context.clearRect(0, 0, paper.width, paper.height);
  movePoint(center.x, center.y, false);
  setMarking(false, message);
}

clear.addEventListener("click", () => {
  if (!save.disabled) remember();
  resetDrawing("Canvas cleared.");
  save.disabled = true;
});

undo.addEventListener("click", () => {
  const previous = snapshots.pop();
  resetDrawing("Undone.");
  if (previous) context.putImageData(previous, 0, 0);
  save.disabled = !previous;
  undo.disabled = snapshots.length === 0;
});

save.addEventListener("click", () => {
  const image = document.createElement("canvas");
  image.width = paper.width;
  image.height = paper.height;
  const output = image.getContext("2d");
  output.fillStyle = "#061318";
  output.fillRect(0, 0, image.width, image.height);
  output.drawImage(paper, 0, 0);
  const link = document.createElement("a");
  link.download = "zen-center.png";
  link.href = image.toDataURL();
  link.click();
});

mirror.addEventListener("change", () => surface.classList.toggle("mirrored", mirror.checked));
document.querySelector(".draw-controls").hidden = false;
