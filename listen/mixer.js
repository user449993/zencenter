const mixer = document.querySelector(".mixer");
const toggleMix = document.querySelector("#mix-toggle");
const status = document.querySelector("#mix-status");

const layers = Array.from(document.querySelectorAll(".sound-layer"), row => ({
  file: `./audio/${row.dataset.sound}.mp3`,
  enabled: row.querySelector('input[type="checkbox"]'),
  volume: row.querySelector('input[type="range"]'),
  output: row.querySelector("output"),
}));

let mix;

function layerVolume(layer) {
  return layer.enabled.checked ? Number(layer.volume.value) / 100 : 0;
}

async function loadLayer(context, layer, signal) {
  const response = await fetch(layer.file, { signal });
  if (!response.ok) throw new Error(`Could not load ${layer.file}`);
  return context.decodeAudioData(await response.arrayBuffer());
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
  status.textContent = message;
}

toggleMix.addEventListener("click", async () => {
  if (mix) {
    stopMix("Sound is off.");
    return;
  }

  let attempt;
  try {
    const context = new AudioContext();
    const loading = new AbortController();
    attempt = { context, loading, gains: new Map() };
    mix = attempt;
    toggleMix.textContent = "Stop mix";
    status.textContent = "Starting audio…";

    await context.resume();
    if (mix !== attempt) return;

    const buffers = await Promise.all(layers.map(layer => loadLayer(context, layer, loading.signal)));
    if (mix !== attempt) return;

    const master = context.createGain();
    master.gain.value = 0.36;
    master.connect(context.destination);
    layers.forEach((layer, index) => {
      attempt.gains.set(layer, playLayer(context, master, layer, buffers[index]));
    });
    status.textContent = "Mix is playing.";
  } catch {
    if (mix === attempt) stopMix("Audio couldn’t start. Try starting the mix again.");
  }
});

for (const layer of layers) {
  function updateLayer() {
    layer.output.textContent = `${layer.volume.value}%`;
    const gain = mix?.gains.get(layer);
    if (gain) gain.setTargetAtTime(layerVolume(layer), mix.context.currentTime, 0.015);
  }

  layer.enabled.addEventListener("change", updateLayer);
  layer.volume.addEventListener("input", updateLayer);
}

window.addEventListener("pagehide", () => stopMix("Sound is off."));
mixer.hidden = false;
