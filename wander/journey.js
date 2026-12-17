const castButton = document.querySelector("#cast");
const buttons = document.querySelectorAll("[data-row]");
const description = document.querySelector("[role=status]");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const sound = document.querySelector("input");
const tracks = document.querySelectorAll("audio");
let position = 0;
let distance = 0;
let speed = 0;
let direction = 0;
let cast = false;
let line = 0;
let frame;
let last;

function render() {
  const index = Math.round(position / spacing);
  const caption = (distance >= circuit ? "Dusk · " : "") + shores[index % shores.length][0];
  if (description.textContent !== caption) description.textContent = caption;
  const label = cast ? "Retrieve line" : "Cast a line";
  if (castButton.textContent !== label) castButton.textContent = label;
  buttons.forEach(button => button.classList.toggle("held", direction === Number(button.dataset.row)));
  if (motion.matches) line = Number(cast);
  paint(position, distance, speed, line, motion.matches);
}

function travel(delta) {
  position = (position + delta + circuit) % circuit;
  distance += Math.abs(delta);
}

function tick(now) {
  const dt = Math.max(0, Math.min(.1, (now - last) / 1000));
  last = now;
  // Split reversals at rest so both strokes count towards sunset.
  const cruise = 36;
  const acceleration = 2;
  let remaining = dt;
  while (remaining > 0 && speed !== direction) {
    const target = direction * speed < 0 ? 0 : direction;
    const ramp = Math.abs(target - speed) / acceleration;
    const seconds = Math.min(remaining, ramp);
    const next = seconds === ramp ? target : speed + Math.sign(target - speed) * seconds * acceleration;
    travel(cruise * seconds * (speed + next) / 2);
    speed = next;
    remaining -= seconds;
  }
  if (remaining && speed) travel(cruise * speed * remaining);
  line = cast ? Math.min(1, line + dt / 1.3) : Math.max(0, line - dt / 1.05);
  render();
  if (speed || direction || line !== Number(cast)) frame = requestAnimationFrame(tick);
  else frame = undefined;
}

function stop() {
  cancelAnimationFrame(frame);
  frame = undefined;
  speed = direction = 0;
}

function animate() {
  if (!motion.matches && frame === undefined) {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  playSound();
  render();
}

function row(value) {
  cast = false;
  if (motion.matches) {
    travel((Math.round(position/spacing)+value)*spacing-position);
  } else {
    direction = value;
  }
  animate();
}

function toggleCast() {
  stop();
  cast = !cast;
  animate();
}

castButton.addEventListener("click", toggleCast);
document.querySelector("#reset").addEventListener("click", () => {
  stop();
  position = distance = line = 0;
  cast = false;
  render();
});

for (const button of buttons) {
  const value = Number(button.dataset.row);
  button.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    button.setPointerCapture(event.pointerId);
    row(value);
  });
  button.addEventListener("lostpointercapture", () => {
    if (direction === value) direction = 0;
  });
  button.addEventListener("pointercancel", () => {
    stop();
    line = Number(cast);
    render();
  });
  button.addEventListener("click", event => {
    if (!event.detail) {
      row(value);
      if (!motion.matches) speed = value;
      direction = 0;
    }
  });
}

function arrow(event) {
  return event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
}

window.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (arrow(event)) {
    event.preventDefault();
    if (!event.repeat) row(arrow(event));
  } else if (event.key === " " && !event.target.matches("button, input")) {
    event.preventDefault();
    if (!event.repeat) toggleCast();
  }
});
window.addEventListener("keyup", event => {
  if (direction === arrow(event)) direction = 0;
});

const soundKey = "wander.sound";
try {
  sound.checked = localStorage.getItem(soundKey) === "on";
} catch {
  sound.checked = false;
}

function silence() {
  tracks.forEach(track => track.pause());
}

sound.addEventListener("change", () => {
  try {
    localStorage.setItem(soundKey, sound.checked ? "on" : "off");
  } catch {
    // The toggle still works when storage is disabled.
  }
  if (sound.checked) playSound();
  else silence();
});

async function playSound() {
  if (!sound.checked || !tracks[0].paused) return;
  try {
    await Promise.all(Array.from(tracks, track => {
      track.volume = .35;
      return track.play();
    }));
  } catch (error) {
    if (error.name !== "AbortError") {
      sound.checked = false;
      silence();
      description.textContent = "Lake sounds unavailable.";
    }
  }
}

function pause() {
  stop();
  line = Number(cast);
  silence();
  render();
}
window.addEventListener("blur", pause);
window.addEventListener("pagehide", pause);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});

function instructions() {
  stop();
  document.querySelector("#help").textContent = motion.matches
    ? "Tap ← or → for a still view. Space casts or retrieves."
    : "Hold ← or → to row. Press Space to cast or retrieve.";
  render();
}
motion.addEventListener("change", instructions);
new ResizeObserver(() => {
  const ratio = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(canvas.clientWidth * ratio);
  canvas.height = Math.round(canvas.clientHeight * ratio);
  render();
}).observe(canvas);
instructions();
