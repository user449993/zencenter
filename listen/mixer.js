const mixer = document.querySelector(".mixer");
const toggleMix = document.querySelector("#mix-toggle");
const status = document.querySelector("#mix-status");

const presets = document.querySelectorAll("[data-mix]");
const layers = Array.from(document.querySelectorAll(".sound-layer"), row => ({
  name: row.dataset.sound,
  file: `./audio/${row.dataset.sound}.mp3`,
  enabled: row.querySelector('input[type="checkbox"]'),
  volume: row.querySelector('input[type="range"]'),
  output: row.querySelector("output"),
}));

let mix;

function layerVolume(layer) {
  return layer.enabled.checked ? Number(layer.volume.value) / 100 : 0;
}

async function loadLayer(attempt, layer) {
  const { context, master, loading, gains } = attempt;
  gains.set(layer, null);
  try {
    const response = await fetch(layer.file, { signal: loading.signal });
    if (!response.ok) throw new Error(`Could not load ${layer.file}`);
    const buffer = await context.decodeAudioData(await response.arrayBuffer());
    if (mix !== attempt) return;
    gains.set(layer, playLayer(context, master, layer, buffer));
    showStatus();
  } catch {
    gains.delete(layer);
    if (mix === attempt && layer.enabled.checked) {
      stopMix("Audio couldn’t start. Try starting the mix again.");
    }
  }
}

function playLayer(context, master, layer, buffer) {
  const source = context.createBufferSource();
  const gain = context.createGain();
  source.buffer = buffer;
  source.loop = true;
  gain.gain.value = layerVolume(layer);

  source.connect(gain).connect(master);
  source.start();
  return gain.gain;
}

function stopMix(message) {
  if (mix) {
    const { context, loading } = mix;
    mix = undefined;
    loading.abort();
    context.close().catch(() => {});
  }
  toggleMix.textContent = "Start mix";
  toggleMix.setAttribute("aria-pressed", "false");
  status.textContent = message;
}

function showStatus() {
  const active = layers.filter(layerVolume);
  if (!active.length) {
    status.textContent = "Choose a sound or play a soundscape.";
    return;
  }
  if (mix && active.some(layer => !mix.gains.get(layer))) {
    status.textContent = "Starting audio…";
    return;
  }
  const count = active.length;
  status.textContent = `${count} sound${count === 1 ? "" : "s"} ${mix ? "playing" : "selected"}`;
}

function syncLayers() {
  showStatus();
  const loads = [];
  for (const layer of layers) {
    layer.output.textContent = `${layer.volume.value}%`;
    if (!mix?.master) continue;
    const gain = mix.gains.get(layer);
    if (gain) gain.setTargetAtTime(layerVolume(layer), mix.context.currentTime, 0.08);
    else if (gain === undefined && layerVolume(layer)) loads.push(loadLayer(mix, layer));
  }
  return Promise.all(loads);
}

async function startMix() {
  if (mix || !layers.some(layerVolume)) return syncLayers();
  let attempt;
  try {
    const context = new AudioContext();
    attempt = { context, loading: new AbortController(), gains: new Map() };
    mix = attempt;
    toggleMix.textContent = "Stop mix";
    toggleMix.setAttribute("aria-pressed", "true");
    showStatus();
    await context.resume();
    if (mix !== attempt) return;
    const master = context.createGain();
    master.gain.value = 0.36;
    master.connect(context.destination);
    attempt.master = master;
    await syncLayers();
  } catch {
    if (mix === attempt) stopMix("Audio couldn’t start. Try starting the mix again.");
  }
}

toggleMix.addEventListener("click", () => mix ? stopMix("Sound is off.") : startMix());

function selectPreset(selected) {
  for (const preset of presets) preset.setAttribute("aria-pressed", String(preset === selected));
}

for (const preset of presets) {
  preset.addEventListener("click", () => {
    const levels = Object.fromEntries(preset.dataset.mix.split(" ").map(pair => pair.split(":")));
    for (const layer of layers) {
      layer.enabled.checked = layer.name in levels;
      if (layer.enabled.checked) layer.volume.value = levels[layer.name];
    }
    selectPreset(preset);
    return startMix();
  });
}

document.querySelector("#clear").addEventListener("click", () => {
  stopMix("Sound is off.");
  for (const layer of layers) layer.enabled.checked = false;
  selectPreset(null);
  syncLayers();
});

for (const layer of layers) {
  function updateLayer() {
    selectPreset(null);
    syncLayers();
  }
  layer.enabled.addEventListener("change", () => {
    if (layer.enabled.checked && Number(layer.volume.value) === 0) layer.volume.value = layer.volume.defaultValue;
    updateLayer();
  });
  layer.volume.addEventListener("input", () => {
    layer.enabled.checked = Number(layer.volume.value) > 0;
    updateLayer();
  });
}

window.addEventListener("pagehide", () => stopMix("Sound is off."));
showStatus();
mixer.hidden = false;
