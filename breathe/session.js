const session = document.querySelector(".session");
const art = document.querySelector(".session-art");
const cue = document.querySelector("#cue");
const remaining = document.querySelector("#remaining");
const toggle = document.querySelector("#toggle");
const end = document.querySelector("#end");
const home = document.querySelector("#home");

const customize = document.querySelector("#customize");
const settings = document.querySelector("#settings");
const sliders = Array.from(settings.querySelectorAll("input"));
const presets = settings.querySelectorAll("[data-times]");
const cues = ["Breathe in", "Hold", "Breathe out", "Hold"];
let duration = 60_000;
let phases = [5000, 0, 5000, 0];
let cycleLength = 10_000;

let state = "ready";
let elapsed = 0;
let startedAt = 0;
let frame = 0;

function showState(nextState, message) {
  const endHadFocus = document.activeElement === end;
  const homeHadFocus = document.activeElement === home;
  const active = nextState === "running" || nextState === "paused";

  state = nextState;
  if (message) cue.textContent = message;
  toggle.textContent = {
    ready: "Start breathing",
    running: "Pause",
    paused: "Resume",
    ended: "Start again",
    complete: "Breathe again",
  }[state];
  end.hidden = !active;
  home.hidden = active;
  customize.hidden = state === "running";

  if ((!active && endHadFocus) || (active && homeHadFocus)) toggle.focus();
}

function showRemaining(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, "0");
  const time = `${minutes}:${rest}`;
  if (remaining.textContent !== time) remaining.textContent = time;
}

function stop(nextState, message) {
  cancelAnimationFrame(frame);
  elapsed = 0;
  art.style.removeProperty("--breath");
  showState(nextState, message);
}

function update(now) {
  elapsed = Math.min(now - startedAt, duration);
  showRemaining(Math.ceil((duration - elapsed) / 1000));

  if (elapsed === duration) {
    stop("complete", duration === 60_000 ? "One minute complete" : "Session complete");
    return;
  }

  let offset = elapsed % cycleLength;
  let index = 0;
  while (offset >= phases[index]) {
    offset -= phases[index++];
  }
  if (cue.textContent !== cues[index]) cue.textContent = cues[index];

  const progress = offset / phases[index];
  const stretch = [progress, 1, 1 - progress, 0][index];
  art.style.setProperty("--breath", .6 + .2 * (1 - Math.cos(stretch * Math.PI)));
}

function tick(now) {
  update(now);
  if (state === "running") frame = requestAnimationFrame(tick);
}

function start() {
  const now = performance.now();
  startedAt = now - elapsed;
  showState("running");
  tick(now);
}

toggle.addEventListener("click", () => {
  if (state !== "running") {
    start();
    return;
  }

  cancelAnimationFrame(frame);
  update(performance.now());
  if (state === "running") showState("paused", "Paused");
});

end.addEventListener("click", () => stop("ended", "Session ended"));

window.addEventListener("pagehide", () => {
  stop("ready", "Ready when you are");
  showRemaining(duration / 1000);
});

function showSettings() {
  sliders.forEach((slider, index) => {
    const unit = index === 0 ? "min" : "sec";
    slider.previousElementSibling.textContent = slider.value === "0" ? "Off" : `${slider.value} ${unit}`;
  });
  const rhythm = sliders.slice(1).map(slider => slider.value).join(",");
  for (const preset of presets) {
    preset.setAttribute("aria-pressed", String(preset.dataset.times === rhythm));
  }
}

customize.addEventListener("click", () => {
  sliders[0].value = duration / 60_000;
  phases.forEach((ms, index) => { sliders[index + 1].value = ms / 1000; });
  document.querySelector("#apply").textContent = state === "paused" ? "Apply & restart" : "Apply";
  showSettings();
  settings.showModal();
});

settings.addEventListener("input", showSettings);
for (const preset of presets) {
  preset.addEventListener("click", () => {
    preset.dataset.times.split(",").forEach((value, i) => { sliders[i + 1].value = value; });
    showSettings();
  });
}

document.querySelector("#cancel").addEventListener("click", () => settings.close());
settings.addEventListener("close", () => {
  if (state === "running") toggle.focus();
});
settings.addEventListener("submit", () => {
  duration = sliders[0].value * 60_000;
  phases = sliders.slice(1).map(slider => slider.value * 1000);
  cycleLength = phases.reduce((total, ms) => total + ms, 0);
  const restart = state === "paused";
  stop("ready", "Ready when you are");
  showRemaining(duration / 1000);
  if (restart) start();
});

session.hidden = false;
if (location.hash === "#start") {
  history.replaceState(null, "", location.pathname + location.search);
  start();
}
