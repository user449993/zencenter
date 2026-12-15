const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

test("the mixer preserves layer levels, cancels a pending start, and retries failed audio", async () => {
  const sources = [];
  const contexts = [];
  const pending = [];
  const requests = [];
  let audioAvailable = true;
  const page = {};
  const elements = new Map(
    ["#clear", "preset", ".mixer", "#mix-toggle", "#mix-status", 'input[type="checkbox"]', 'input[type="range"]', "output"].map(key => [key, {
      setAttribute(name, value) { this[name] = value; },
      addEventListener(type, callback) { this[type] = callback; },
    }]),
  );
  const preset = elements.get("preset");
  preset.dataset = { mix: "rain-light:42" };
  const enabled = elements.get('input[type="checkbox"]');
  const volume = elements.get('input[type="range"]');
  enabled.checked = true;
  volume.value = "34";

  class AudioContext {
    destination = {};

    constructor() { contexts.push(this); }
    resume() { return new Promise((resolve, reject) => pending.push({ resolve, reject })); }
    close() { this.closed = true; return Promise.resolve(); }
    createGain() {
      const gain = { gain: { setTargetAtTime(value) { this.value = value; } } };
      this.gains ??= [];
      this.gains.push(gain);
      return Object.assign(gain, { connect: target => target });
    }
    decodeAudioData(bytes) { return Promise.resolve(bytes); }
    createBufferSource() { return { start: () => sources.push(this), connect: target => target }; }
  }

  runInNewContext(readFileSync(path.join(__dirname, "../listen/mixer.js"), "utf8"), {
    AudioContext,
    AbortController,
    fetch: async (url, { signal }) => {
      requests.push({ url, signal });
      return { ok: audioAvailable, arrayBuffer: async () => new ArrayBuffer(8) };
    },
    document: {
      querySelector: key => elements.get(key),
      querySelectorAll: selector => selector === "[data-mix]" ? [preset] : [{
        dataset: { sound: "rain-light" },
        querySelector: key => elements.get(key),
      }],
    },
    window: { addEventListener: (type, callback) => { page[type] = callback; } },
  });

  const toggle = () => elements.get("#mix-toggle").click();
  assert.equal(contexts.length, 0);
  const cancelled = toggle();
  await toggle();
  pending.shift().resolve();
  await cancelled;
  assert.equal(contexts[0].closed, true);
  assert.equal(sources.length, 0);
  assert.equal(requests.length, 0);

  const failed = toggle();
  pending.shift().reject(new Error("Audio failed"));
  await failed;
  assert.match(elements.get("#mix-status").textContent, /Try starting/);

  audioAvailable = false;
  const missingFile = toggle();
  pending.shift().resolve();
  await missingFile;
  assert.equal(requests[0].url, "./audio/rain-light.mp3");
  assert.equal(requests[0].signal.aborted, true);
  assert.match(elements.get("#mix-status").textContent, /Try starting/);

  audioAvailable = true;
  const playing = toggle();
  pending.shift().resolve();
  await playing;
  assert.equal(sources.length, 1);
  const [, layer] = contexts.at(-1).gains;
  assert.equal(layer.gain.value, 0.34);
  volume.value = "65";
  volume.input();
  enabled.checked = false;
  enabled.change();
  assert.equal(layer.gain.value, 0);
  enabled.checked = true;
  enabled.change();
  assert.equal(layer.gain.value, 0.65);
  assert.equal(elements.get("output").textContent, "65%");
  await preset.click();
  assert.equal(layer.gain.value, 0.42);
  assert.equal(sources.length, 1);
  elements.get("#clear").click();
  assert.equal(enabled.checked, false);
  assert.equal(contexts.at(-1).closed, true);
  await toggle();
  assert.equal(pending.length, 0);
  const restarted = preset.click();
  pending.shift().resolve();
  await restarted;
  assert.equal(sources.length, 2);
  page.pagehide();
  assert.equal(contexts.at(-1).closed, true);
  assert.equal(elements.get("#mix-toggle").textContent, "Start mix");
});
