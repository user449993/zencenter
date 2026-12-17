const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

function journey(still = false, storage = new Map(), village = false) {
  const elements = {};
  let now = 0;
  let frame;
  let scene;
  const window = { addEventListener(type, handler) { this[type] = handler; } };
  const audio = {
    paused: true,
    play() { this.paused = false; },
    pause() { this.paused = true; },
  };
  const document = {
    ...window,
    querySelectorAll: selector => selector === "audio" ? [audio] : [],
    querySelector: selector => elements[selector] = { ...window },
  };
  const files = [village ? "the-last-lantern/village.js" : "lake.js", "journey.js"];
  const code = files.map(file => readFileSync(path.join(__dirname, "../wander", file), "utf8")).join("\n");
  runInNewContext(code + (village
    ? "\nfunction paint(target) { record({position, speed, target, lit: [...lit]}); }"
    : "\nfunction paint(position, distance, speed, line) { record({position, distance, speed, line}); }"), {
    Path2D: class {},
    record(value) { scene = structuredClone(value); },
    localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
    window, document, canvas: {}, matchMedia: () => ({ ...window, matches: still }),
    ResizeObserver: class { observe() {} },
    performance: { now: () => now },
    requestAnimationFrame(callback) { frame = callback; return 1; },
    cancelAnimationFrame() { frame = undefined; },
  });
  return {
    window, document, elements, audio, pending: () => !!frame,
    read: () => scene,
    press: (key, repeat = false) => window.keydown({ key, repeat, target: { matches: () => false }, preventDefault() {} }),
    advance(count, fps) {
      for (let i = 0; i < count; i++) {
        const callback = frame;
        frame = undefined;
        now += 1000 / fps;
        callback?.(now);
      }
    },
  };
}

test("elapsed time controls rowing, smooth braking and reversal at different frame rates", () => {
  for (const fps of [30, 60, 144]) {
    const lake = journey();
    lake.press("ArrowRight");
    lake.advance(fps*2, fps);
    assert.ok(Math.abs(lake.read().position - 63) < 1e-6);
    lake.press("ArrowLeft");
    lake.advance(fps, fps);
    assert.ok(Math.abs(lake.read().distance - 81) < 1e-6);
    lake.window.keyup({ key: "ArrowLeft" });
    lake.advance(fps, fps);
    assert.equal(lake.read().speed, 0);
    assert.ok(Math.abs(lake.read().position - 54) < 1e-6);
  }
});

test("casting stops rowing, movement retrieves, blur clears holds and long frames are capped", () => {
  const lake = journey();
  lake.press("ArrowRight");
  lake.advance(1, .01);
  assert.ok(lake.read().position < 1);
  lake.elements["#action"].click();
  assert.equal(lake.read().speed, 0);
  lake.press("ArrowRight", true);
  lake.advance(30, 60);
  const halfway = lake.read().line;
  assert.ok(halfway > 0 && halfway < 1);
  lake.elements["#action"].click();
  assert.equal(lake.read().line, halfway);
  lake.advance(30, 60);
  assert.equal(lake.read().line, 0);
  lake.elements["#action"].click();
  lake.advance(90, 60);
  assert.equal(lake.read().line, 1);
  lake.press("ArrowLeft");
  lake.advance(30, 60);
  assert.ok(lake.read().line > 0 && lake.read().line < 1);
  lake.advance(42, 60);
  assert.equal(lake.read().line, 0);
  assert.ok(lake.read().position > 7100);
  lake.window.blur();
  const stopped = lake.read();
  lake.press("ArrowLeft", true);
  lake.advance(60, 60);
  assert.deepEqual(lake.read(), stopped);
  assert.equal(stopped.speed, 0);
});

test("still views wrap both ways, stay at dusk and reset to dawn", () => {
  const lake = journey(true);
  lake.press("ArrowLeft");
  lake.press("ArrowLeft", true);
  assert.equal(lake.read().position, 6300);
  lake.press("ArrowRight");
  assert.equal(lake.read().position, 0);
  for (let i = 0; i < 8; i++) lake.press("ArrowRight");
  assert.match(lake.elements["[role=status]"].textContent, /Dusk/);
  lake.elements["#action"].click();
  assert.equal(lake.read().line, 1);
  lake.elements["#reset"].click();
  assert.deepEqual(lake.read(), { position: 0, distance: 0, speed: 0, line: 0 });
});

test("sound defaults off and remembers the choice across blur and return visits", () => {
  const storage = new Map();
  const lake = journey(false, storage);
  const sound = lake.elements.input;
  assert.equal(sound.checked, false);
  sound.checked = true;
  sound.change();
  assert.equal(lake.audio.paused, false);
  lake.window.blur();
  assert.equal(lake.audio.paused, true);
  const next = journey(false, storage);
  assert.equal(next.elements.input.checked, true);
  assert.equal(next.audio.paused, true);
  next.press("ArrowRight");
  assert.equal(next.audio.paused, false);
  next.elements.input.checked = false;
  next.elements.input.change();
  assert.equal(next.audio.paused, true);
  assert.equal(journey(false, storage).elements.input.checked, false);
});

test("one Space lights only the indicated lantern, even within reach of two", () => {
  const walk = journey(true, new Map(), true);
  assert.equal(walk.read().target, 80);
  walk.press(" ");
  walk.press(" ", true);
  assert.deepEqual(walk.read().lit, [80]);
  assert.equal(walk.read().target, -80);
  walk.press("ArrowRight");
  walk.elements["#action"].click();
  walk.press("ArrowLeft");
  assert.deepEqual(walk.read().lit, [80, 680]);
  walk.press(" ");
  assert.equal(walk.elements["#action"].disabled, true);
  walk.elements["#reset"].click();
  assert.deepEqual(walk.read(), { position: 0, speed: 0, target: 80, lit: [] });
});

test("still walk reaches the overlook and returns without any required lights", () => {
  const walk = journey(true, new Map(), true);
  for (let i = 0; i < 13; i++) walk.press("ArrowRight");
  assert.match(walk.elements["[role=status]"].textContent, /Overlook/);
  assert.equal(walk.read().position, 7200);
  assert.deepEqual(walk.read().lit, []);
  for (let i = 0; i < 13; i++) walk.press("ArrowLeft");
  assert.equal(walk.read().position, 0);
  assert.equal(walk.pending(), false);
});

test("walking brakes, clears input on hide and settles at the overlook", () => {
  const walk = journey(false, new Map(), true);
  walk.press("ArrowRight");
  walk.advance(60, 60);
  walk.window.keyup({ key: "ArrowRight" });
  walk.advance(15, 60);
  assert.ok(Math.abs(walk.read().speed - .5) < 1e-6);
  walk.document.hidden = true;
  walk.document.visibilitychange();
  assert.equal(walk.read().speed, 0);
  assert.equal(walk.pending(), false);
  walk.document.hidden = false;
  walk.press("ArrowRight");
  walk.advance(2050, 10);
  assert.equal(walk.read().position, 7200);
  assert.equal(walk.pending(), false);
  walk.press("ArrowLeft");
  walk.advance(10, 10);
  assert.ok(walk.read().position < 7200);
});

test("village preference is independent, resumes only after interaction and survives exit", () => {
  const storage = new Map([["wander.sound", "on"]]);
  const walk = journey(true, storage, true);
  assert.equal(walk.elements.input.checked, false);
  walk.elements.input.checked = true;
  walk.elements.input.change();
  assert.equal(walk.audio.paused, false);
  walk.window.pagehide();
  assert.equal(walk.audio.paused, true);
  const next = journey(true, storage, true);
  assert.equal(next.audio.paused, true);
  next.press(" ");
  assert.equal(next.audio.paused, false);
  next.elements.input.checked = false;
  next.elements.input.change();
  assert.equal(journey(true, storage, true).elements.input.checked, false);
  assert.equal(journey(true, storage).elements.input.checked, true);
});

test("blocked storage and rejected playback leave the walk usable", async () => {
  const walk = journey(true, null, true);
  walk.elements.input.checked = true;
  walk.elements.input.change();
  assert.equal(walk.audio.paused, false);
  walk.window.blur();
  walk.audio.play = () => Promise.reject(new Error("unavailable"));
  walk.press("ArrowRight");
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(walk.audio.paused, true);
  assert.match(walk.elements["[role=status]"].textContent, /unavailable/);
  walk.press(" ");
  assert.deepEqual(walk.read().lit, [680]);
});
