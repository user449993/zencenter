const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

test("a one-minute session follows the cues, pauses time, and can restart or end", () => {
  let now = 0;
  let nextFrame;
  const elements = new Map(
    [".session", ".session-art", "#cue", "#remaining", "#toggle", "#end", "#home", "#customize", "#settings", "#cancel"].map(selector => [
      selector, {
        style: { setProperty(name, value) { this[name] = value; }, removeProperty(name) { delete this[name]; } },
        addEventListener(type, callback) { this[type] = callback; },
      },
    ]),
  );
  const sliders = [2, 3, 1, 4, 2].map(value => ({ value, previousElementSibling: {} }));
  const settings = elements.get("#settings");
  settings.querySelectorAll = selector => selector === "input" ? sliders : [];
  const windowListeners = new Map();
  runInNewContext(readFileSync(path.join(__dirname, "../breathe/session.js"), "utf8"), {
    document: { querySelector: selector => elements.get(selector) },
    window: { addEventListener: (type, callback) => windowListeners.set(type, callback) },
    performance: { now: () => now },
    requestAnimationFrame: callback => { nextFrame = callback; },
    cancelAnimationFrame: () => { nextFrame = undefined; },
  });

  const customize = elements.get("#customize");
  const style = elements.get(".session-art").style;
  const scale = () => style["--breath"];
  const cue = () => elements.get("#cue").textContent;
  const remaining = () => elements.get("#remaining").textContent;
  const toggle = () => elements.get("#toggle").click();
  const advance = milliseconds => {
    now += milliseconds;
    nextFrame?.(now);
  };

  toggle();
  assert.equal(cue(), "Breathe in");
  assert.equal(customize.hidden, true);
  assert.equal(remaining(), "1:00");
  assert.equal(scale(), .6);
  advance(5000);
  assert.equal(scale(), 1);
  assert.equal(cue(), "Breathe out");
  assert.equal(remaining(), "0:55");
  toggle();
  advance(10_000);
  assert.equal(cue(), "Paused");
  assert.equal(customize.hidden, true);
  assert.equal(scale(), 1);
  assert.equal(remaining(), "0:55");

  toggle();
  assert.equal(cue(), "Breathe out");
  advance(5000);
  assert.equal(cue(), "Breathe in");
  assert.equal(scale(), .6);
  advance(49_999);
  assert.equal(cue(), "Breathe out");
  assert.equal(remaining(), "0:01");
  advance(1);
  assert.equal(cue(), "One minute complete");
  assert.equal(customize.hidden, false);
  assert.equal(remaining(), "0:00");
  assert.equal(scale(), undefined);

  toggle();
  assert.equal(remaining(), "1:00");
  elements.get("#end").click();
  advance(60_000);
  assert.equal(cue(), "Session ended");
  assert.equal(customize.hidden, false);

  toggle();
  windowListeners.get("pagehide")();
  advance(60_000);
  assert.equal(cue(), "Ready when you are");
  assert.equal(customize.hidden, false);
  assert.equal(remaining(), "1:00");

  settings.submit();
  assert.equal(remaining(), "2:00");
  toggle();
  advance(3000);
  assert.equal(cue(), "Hold");
  assert.equal(scale(), 1);
  advance(1000);
  assert.equal(cue(), "Breathe out");
  advance(4000);
  assert.equal(cue(), "Hold");
  assert.equal(scale(), .6);
  advance(2000);
  assert.equal(cue(), "Breathe in");
  advance(110_000);
  assert.equal(cue(), "Session complete");
});
