const paper = document.querySelector("#paper");
const context = paper.getContext("2d");
const cursor = document.querySelector(".drawing-point");
const status = document.querySelector(".drawing-status");
const clear = document.querySelector("#clear-drawing");
const mirror = document.querySelector("#mirror-drawing");
const surface = document.querySelector(".draw-paper");
const spacing = 7;
const colors = ["109, 188, 194", "147, 204, 207", "222, 223, 204", "243, 181, 148"];
const fibers = Array.from({ length: 28 }, (_, index) => {
  const ratio = index / 27;
  const color = colors[Math.floor(index / 7)];
  return {
    spread: ratio * 2 - 1,
    ink: `rgba(${color}, ${index % 7 === 0 ? .43 : .23})`,
    haze: `rgba(${color}, .055)`,
    edge: index % 7 === 0,
    previous: null,
  };
});

context.lineCap = "round";

let pointerId = null;
let marking = false;
let point = { x: paper.width / 2, y: paper.height / 2 };
let gap = spacing;
let distanceAlongStroke = 0;
let strokeCount = 0;
let normal;

function connect(from, to) {
  context.moveTo(from.x, from.y);
  context.lineTo(to.x, to.y);
  if (mirror.checked) {
    context.moveTo(paper.width - from.x, from.y);
    context.lineTo(paper.width - to.x, to.y);
  }
}

function weave(x, y, direction) {
  if (normal) {
    normal.x += (direction.x - normal.x) * .28;
    normal.y += (direction.y - normal.y) * .28;
  } else {
    normal = { ...direction };
  }

  // Phase shifts open and fold the ribbon as it moves along the visitor’s path.
  const phase = distanceAlongStroke / 62 + strokeCount * 1.9;
  const width = Math.min(1, distanceAlongStroke / 115) * (49 + 21 * Math.cos(phase * .64));

  for (const fiber of fibers) {
    const fold = phase + fiber.spread * 1.8;
    const across = width * (fiber.spread * .78 + Math.sin(fold) * .68);
    const along = width * Math.cos(fold) * fiber.spread * .45;
    const next = {
      x: x + normal.x * across + normal.y * along,
      y: y + normal.y * across - normal.x * along,
    };

    context.beginPath();
    connect(fiber.previous ?? next, next);
    if (fiber.edge) {
      context.lineWidth = 12;
      context.strokeStyle = fiber.haze;
      context.stroke();
    }
    context.lineWidth = fiber.edge ? 2 : 1.15;
    context.strokeStyle = fiber.ink;
    context.stroke();
    fiber.previous = next;
  }

  distanceAlongStroke += spacing;
}

function beginStroke() {
  gap = spacing;
  distanceAlongStroke = 0;
  normal = null;
  strokeCount += 1;
  for (const fiber of fibers) fiber.previous = null;

  context.beginPath();
  connect(point, point);
  context.lineWidth = 4;
  context.strokeStyle = "rgba(243, 181, 148, .65)";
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
  status.textContent = message;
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
  }
});

paper.addEventListener("blur", () => {
  paper.classList.remove("keyboard-drawing");
  if (marking) setMarking(false, "Marking stopped.");
});

clear.addEventListener("click", () => {
  pointerId = null;
  strokeCount = 0;
  context.clearRect(0, 0, paper.width, paper.height);
  movePoint(paper.width / 2, paper.height / 2, false);
  setMarking(false, "Canvas cleared.");
});

mirror.addEventListener("change", () => surface.classList.toggle("mirrored", mirror.checked));
document.querySelector("#drawing-tool").hidden = false;
document.querySelector(".draw-controls").hidden = false;
