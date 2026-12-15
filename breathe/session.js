const session = document.querySelector(".session");
const art = document.querySelector(".session-art");
const cue = document.querySelector("#cue");
const remaining = document.querySelector("#remaining");
const toggle = document.querySelector("#toggle");
const end = document.querySelector("#end");
const home = document.querySelector("#home");

const duration = 60_000;
const phaseLength = 5_000;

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
  art.style.removeProperty("--breath-height");
  showState(nextState, message);
}

function update(now) {
  elapsed = Math.min(now - startedAt, duration);
  showRemaining(Math.ceil((duration - elapsed) / 1000));

  if (elapsed === duration) {
    stop("complete", "One minute complete");
    return;
  }

  const cycle = elapsed / phaseLength;
  const phase = cycle % 2 < 1 ? "Breathe in" : "Breathe out";
  if (cue.textContent !== phase) cue.textContent = phase;

  const stretch = (1 - Math.cos(cycle * Math.PI)) / 2;
  art.style.setProperty("--breath", .83 + .17 * stretch);
  art.style.setProperty("--breath-height", .82 + .18 * stretch);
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
  showRemaining(60);
});

session.hidden = false;
if (location.hash === "#start") {
  history.replaceState(null, "", location.pathname + location.search);
  start();
}
