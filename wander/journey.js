const actionButton = document.querySelector("#action");
const buttons = document.querySelectorAll("[data-row]");
const description = document.querySelector("[role=status]");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const sound = document.querySelector("input");
const tracks = document.querySelectorAll("audio");
let position = 0;
let distance = 0;
let speed = 0;
let direction = 0;
let paused = Boolean(route.automatic && document.hidden);
let soundFailed = false;
let frame;
let last;

function describe(caption) {
  if (soundFailed) caption += " " + route.soundError;
  if (description.textContent !== caption) description.textContent = caption;
}

// Still views stay interactive even when automatic travel needs an explicit Resume.
function isPaused() {
  return paused && !motion.matches;
}

function render() {
  buttons.forEach(button => {
    if (button.disabled !== isPaused()) button.disabled = isPaused();
    const value = Number(button.dataset.row);
    button.classList.toggle("held", route.held ? route.held(value) : direction === value);
  });
  route.render();
}

function tick(now) {
  if (motion.matches) return instructions();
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
    const delta = cruise * seconds * (speed + next) / 2;
    speed = next;
    route.move(delta);
    remaining -= seconds;
  }
  if (remaining && speed) route.move(cruise * speed * remaining);
  const changing = route.update?.(dt);
  render();
  if (speed || direction || changing) frame = requestAnimationFrame(tick);
  else frame = undefined;
}

function stop() {
  cancelAnimationFrame(frame);
  frame = undefined;
  speed = direction = 0;
  route.stop?.();
}

function schedule() {
  if (!paused && !motion.matches && frame === undefined) {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
}

function animate(action = false) {
  schedule();
  playSound(action);
  render();
}

function move(value, source) {
  if (isPaused()) return;
  if (!motion.matches && !route.held) direction = value;
  route.start(value, source);
  animate();
}

function togglePause() {
  if (!paused) return pause();
  paused = false;
  animate();
}

route.pauseButton?.addEventListener("click", togglePause);

function act() {
  if (route.automatic && !route.pauseButton && !motion.matches) return togglePause();
  if (isPaused()) return;
  route.action();
  animate(true);
}

actionButton.addEventListener("click", act);
document.querySelector("#reset").addEventListener("click", () => {
  stop();
  position = distance = 0;
  route.reset();
  if (route.automatic) schedule();
  render();
});

for (const button of buttons) {
  const value = Number(button.dataset.row);
  button.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    button.setPointerCapture(event.pointerId);
    move(value, event.pointerId);
  });
  button.addEventListener("lostpointercapture", event => {
    route.release?.(event.pointerId);
    if (direction === value) direction = 0;
  });
  button.addEventListener("pointercancel", () => {
    stop();
    if (route.automatic) schedule();
    route.settle?.();
    render();
  });
  button.addEventListener("click", event => {
    if (!event.detail) {
      move(value);
      if (!motion.matches && !route.held) speed = value;
      direction = 0;
    }
  });
}

function arrow(event) {
  if (route.held && event.key === "ArrowUp") return -2;
  if (route.held && event.key === "ArrowDown") return 2;
  if (route.vertical) return event.key === "ArrowUp" ? 1 : event.key === "ArrowDown" ? -1 : 0;
  return event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
}

window.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (arrow(event)) {
    event.preventDefault();
    if (!event.repeat) move(arrow(event), event.key);
  } else if (event.key === " " && !event.target.matches("button, input")) {
    event.preventDefault();
    if (!event.repeat) act();
  }
});
window.addEventListener("keyup", event => {
  route.release?.(event.key);
  if (direction === arrow(event)) direction = 0;
});

tracks.forEach(track => { track.volume = .35; });
const soundKey = route.soundKey;
try {
  sound.checked = localStorage.getItem(soundKey) === "on";
} catch {
  sound.checked = false;
}

function silence() {
  route.silence?.();
  tracks.forEach(track => track.pause());
}

sound.addEventListener("change", () => {
  try {
    localStorage.setItem(soundKey, sound.checked ? "on" : "off");
  } catch {
    // The toggle still works when storage is disabled.
  }
  soundFailed = false;
  if (sound.checked) playSound();
  else silence();
  render();
});

async function playSound(action = false) {
  if (isPaused() || !sound.checked || soundFailed) return;
  try {
    if (route.play) return await route.play(action);
    if (!tracks[0].paused) return;
    await Promise.all(Array.from(tracks, track => track.play()));
  } catch (error) {
    if (error.name !== "AbortError" && sound.checked) {
      silence();
      soundFailed = true;
      render();
    }
  }
}

function pause() {
  if (route.automatic) paused = true;
  stop();
  route.settle?.();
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
  if (isPaused()) silence();
  else route.silence?.();
  if (route.automatic) schedule();
  document.querySelector("#help").textContent = motion.matches ? route.stillHelp : route.help;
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
