const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

function journey(still = false, storage = new Map(), sceneFile = "lake.js") {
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
  const tracks = sceneFile === "night-crossing/train.js" ? [audio, {...audio}, {...audio}] : [audio];
  const document = {
    ...window,
    querySelectorAll: selector => selector === "audio" ? tracks : [],
    querySelector: selector => elements[selector] ??= { ...window },
  };
  const files = [sceneFile, "journey.js"];
  const code = files.map(file => readFileSync(path.join(__dirname, "../wander", file), "utf8")).join("\n");
  const snapshot = {
    "beneath/sea.js": "position, depth, vx, vy, paused, glow: light(180, 0)",
    "lake.js": "position, distance, speed, line",
    "the-last-lantern/village.js": "position, speed, target: target(), lit: [...lit]",
    "above-the-clouds/sky.js": "position, speed, altitude",
    "a-little-paper-boat/stream.js": "position, speed, lateral: arguments[0], dip: arguments[1], paused",
    "night-crossing/train.js": "position, setting, cruise, sash, openWindow, paused",
    "autumn-ride/ride.js": "position, speed, wheel, ring",
  }[sceneFile];
  const motion = { ...window, matches: still };
  const voices = [];
  function recordVoice(kind) {
    const track = {
      kind,
      gain: { setTargetAtTime(value) { this.value = value; } },
      source: { playbackRate: {}, stop() { this.stopped = true; } },
    };
    voices.push(track);
    return track;
  }
  runInNewContext(code + `\nfunction voice(kind) { return recordVoice(kind); }\nfunction paint(altitude) { record({${snapshot}}); }`, {
    Path2D: class {},
    AudioContext: class { resume() { return audio.play(); } },
    recordVoice,
    record(value) { scene = structuredClone(value); },
    localStorage: { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) },
    window, document, canvas: { clientWidth: 1080, clientHeight: 800 }, matchMedia: () => motion,
    ResizeObserver: class { observe() {} },
    performance: { now: () => now },
    requestAnimationFrame(callback) { frame = callback; return 1; },
    cancelAnimationFrame() { frame = undefined; },
  });
  return {
    window, document, motion, elements, audio, tracks, voices, pending: () => !!frame,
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
  const walk = journey(true, new Map(), "the-last-lantern/village.js");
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
  const walk = journey(true, new Map(), "the-last-lantern/village.js");
  for (let i = 0; i < 13; i++) walk.press("ArrowRight");
  assert.match(walk.elements["[role=status]"].textContent, /Overlook/);
  assert.equal(walk.read().position, 7200);
  assert.deepEqual(walk.read().lit, []);
  for (let i = 0; i < 13; i++) walk.press("ArrowLeft");
  assert.equal(walk.read().position, 0);
  assert.equal(walk.pending(), false);
});

test("walking brakes, clears input on hide and settles at the overlook", () => {
  const walk = journey(false, new Map(), "the-last-lantern/village.js");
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
  const walk = journey(true, storage, "the-last-lantern/village.js");
  assert.equal(walk.elements.input.checked, false);
  walk.elements.input.checked = true;
  walk.elements.input.change();
  assert.equal(walk.audio.paused, false);
  walk.window.pagehide();
  assert.equal(walk.audio.paused, true);
  const next = journey(true, storage, "the-last-lantern/village.js");
  assert.equal(next.audio.paused, true);
  next.press(" ");
  assert.equal(next.audio.paused, false);
  next.elements.input.checked = false;
  next.elements.input.change();
  assert.equal(journey(true, storage, "the-last-lantern/village.js").elements.input.checked, false);
  assert.equal(journey(true, storage).elements.input.checked, true);
});

test("blocked storage and rejected playback leave the walk usable", async () => {
  const walk = journey(true, null, "the-last-lantern/village.js");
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

function flight(still = false, storage) {
  return journey(still, storage, "above-the-clouds/sky.js");
}

test("unattended flight completes a silent circuit at different frame rates", () => {
  for (const fps of [30, 60]) {
    const sky = flight(false, new Map([["wander.clouds.sound", "on"]]));
    const opening = sky.elements["[role=status]"].textContent;
    sky.advance(100*fps, fps);
    assert.ok(Math.abs(sky.read().position - 3600) < 1e-6);
    sky.advance(100*fps+1, fps);
    assert.ok(Math.abs(sky.read().position - 36/fps) < 1e-6);
    assert.equal(sky.elements["[role=status]"].textContent, opening);
    assert.equal(sky.audio.paused, true);
    assert.equal(sky.pending(), true);
  }
});

test("altitude eases to both bounds, reverses and holds after coasting", () => {
  const sky = flight();
  sky.press("ArrowUp");
  sky.advance(35, 10);
  assert.ok(sky.read().altitude > .98 && sky.read().altitude < 1);
  sky.advance(60, 10);
  assert.equal(sky.read().altitude, 1);
  sky.press("ArrowDown");
  sky.advance(3, 10);
  assert.ok(sky.read().speed > 0);
  sky.advance(90, 10);
  assert.equal(sky.read().altitude, -1);
  sky.press("ArrowUp");
  sky.advance(20, 10);
  sky.window.keyup({ key: "ArrowUp" });
  const released = sky.read().altitude;
  sky.advance(6, 10);
  const held = sky.read().altitude;
  assert.ok(held > released && held < 0);
  sky.advance(50, 10);
  assert.equal(sky.read().altitude, held);
});

test("pause and backgrounding freeze flight, clear input and wait for explicit resume", () => {
  const sky = flight();
  sky.elements.input.checked = true;
  sky.elements.input.change();
  for (const pause of [
    () => sky.press(" "),
    () => sky.window.blur(),
    () => { sky.document.hidden = true; sky.document.visibilitychange(); },
    () => sky.window.pagehide(),
  ]) {
    sky.press("ArrowUp");
    sky.advance(2, 10);
    assert.equal(sky.audio.paused, false);
    pause();
    const stopped = sky.read();
    assert.equal(stopped.speed, 0);
    assert.equal(sky.elements["#action"].textContent, "Resume");
    sky.document.hidden = false;
    sky.document.visibilitychange();
    sky.press("ArrowDown");
    sky.advance(30, 10);
    assert.deepEqual(sky.read(), stopped);
    assert.equal(sky.pending(), false);
    assert.equal(sky.audio.paused, true);
    sky.elements["#action"].click();
    sky.advance(1, 10);
    assert.equal(sky.read().altitude, stopped.altitude);
    assert.ok(sky.read().position > stopped.position);
    assert.equal(sky.audio.paused, false);
  }
});

test("reduced motion gives eight still views at each altitude and resets without animation", () => {
  const sky = flight(true);
  const captions = new Set();
  for (const key of ["ArrowDown", "ArrowUp", "ArrowUp"]) {
    sky.press(key);
    sky.press(key, true);
    for (let i=0; i<8; i++) {
      captions.add(sky.elements["[role=status]"].textContent);
      sky.press(" ");
    }
    assert.equal(sky.read().position, 0);
    assert.equal(sky.pending(), false);
  }
  assert.equal(captions.size, 24);
  sky.elements["#reset"].click();
  assert.equal(sky.read().altitude, 0);
  sky.motion.matches = false;
  sky.motion.change();
  assert.equal(sky.pending(), true);
  sky.motion.matches = true;
  sky.motion.change();
  assert.equal(sky.pending(), false);
});

test("the wind preference is independent and automatic travel never enables audio", () => {
  const storage = new Map([["wander.sound", "on"]]);
  const sky = flight(false, storage);
  assert.equal(sky.elements.input.checked, false);
  sky.elements.input.checked = true;
  sky.elements.input.change();
  const next = flight(false, storage);
  assert.equal(next.elements.input.checked, true);
  assert.equal(next.audio.paused, true);
  next.press("ArrowUp");
  assert.equal(next.audio.paused, false);
  next.elements.input.checked = false;
  next.elements.input.change();
  assert.equal(flight(false, storage).elements.input.checked, false);
  assert.equal(storage.get("wander.sound"), "on");
});

test("failed wind playback leaves the balloon flying and allows retry without storage", async () => {
  const sky = flight(false, null);
  const toggle = sky.elements.input;
  const play = sky.audio.play;
  sky.audio.play = () => Promise.reject(new Error("unavailable"));
  toggle.checked = true;
  toggle.change();
  await new Promise(resolve => setImmediate(resolve));
  sky.advance(10, 10);
  assert.match(sky.elements["[role=status]"].textContent, /Wind unavailable/);
  assert.ok(sky.read().position > 0);
  sky.audio.play = play;
  toggle.checked = false;
  toggle.change();
  toggle.checked = true;
  toggle.change();
  assert.equal(sky.audio.paused, false);
  assert.doesNotMatch(sky.elements["[role=status]"].textContent, /unavailable/);
});

function ride(still = false, storage) {
  return journey(still, storage, "autumn-ride/ride.js");
}

test("pedalling turns the wheels by signed travel through the seam and coasts to rest", () => {
  for (const fps of [30,60,144]) {
    const bike = ride();
    bike.press("ArrowLeft");
    bike.advance(fps, fps);
    bike.window.keyup({ key: "ArrowLeft" });
    bike.advance(Math.floor(fps/4), fps);
    assert.ok(bike.read().speed < 0 && bike.read().speed > -1);
    bike.advance(fps, fps);
    assert.ok(Math.abs(bike.read().position - 14328) < 1e-6);
    assert.ok(Math.abs(bike.read().wheel + 72/27) < 1e-6);
    bike.press("ArrowRight");
    bike.advance(fps, fps);
    bike.window.keyup({ key: "ArrowRight" });
    bike.advance(fps, fps);
    assert.ok(Math.abs(bike.read().wheel) < 1e-6);
    assert.equal(bike.pending(), false);
    assert.equal(bike.voices.length, 0);
  }
});

test("both bridge decks crossfade in both directions and braking silences both surfaces", () => {
  for (const key of ["ArrowLeft","ArrowRight"]) {
    const bike = ride(false, new Map([["wander.autumn.sound","on"]]));
    assert.equal(bike.voices.length, 0);
    bike.press(key);
    bike.advance(10,10);
    const [gravel, wood] = bike.voices;
    assert.equal(gravel.gain.value,1);
    let crossings = 0;
    let onDeck = false;
    let blends = 0;
    for (let i=0;i<2000;i++) {
      bike.advance(1,10);
      if (wood.gain.value===1 && !onDeck) crossings++;
      onDeck = wood.gain.value===1;
      if (wood.gain.value>0 && wood.gain.value<1) blends++;
      assert.equal(wood.gain.value+gravel.gain.value,1);
    }
    assert.equal(crossings,2);
    assert.ok(blends>40);
    bike.window.keyup({key});
    bike.advance(2,10);
    assert.ok(gravel.gain.value>0 && gravel.gain.value<1);
    bike.advance(5,10);
    assert.ok(gravel.source.stopped && wood.source.stopped);
    assert.equal(bike.pending(),false);
  }
});

test("one bell per press, visible even in silence, with an independent preference", () => {
  const storage = new Map([["wander.sound","on"]]);
  const bike = ride(false,storage);
  bike.press(" ");
  assert.equal(bike.read().ring,1);
  assert.equal(bike.voices.length,0);
  bike.elements.input.checked = true;
  bike.elements.input.change();
  bike.press(" ");
  bike.advance(4,10);
  bike.press(" ",true);
  assert.ok(bike.read().ring<1);
  bike.advance(5,10);
  assert.equal(bike.pending(),false);
  assert.deepEqual(bike.voices.map(v=>v.kind),["bell"]);
  const next = ride(false,storage);
  assert.equal(next.elements.input.checked,true);
  assert.equal(next.voices.length,0);
  next.elements["#action"].click();
  next.elements.input.checked = false;
  next.elements.input.change();
  assert.ok(next.voices[0].source.stopped);
  assert.equal(ride(false,storage).elements.input.checked,false);
  assert.equal(storage.get("wander.sound"),"on");
});

test("still ride wraps through twelve descriptions and shows the bell without animation", () => {
  const bike = ride(true);
  const captions = new Set();
  for (let i=0;i<12;i++) {
    bike.press("ArrowLeft");
    bike.press("ArrowLeft",true);
    captions.add(bike.elements["[role=status]"].textContent);
  }
  assert.equal(captions.size,12);
  assert.equal(bike.read().position,0);
  bike.press(" ");
  assert.match(bike.elements["[role=status]"].textContent,/Ding/);
  bike.press("ArrowRight");
  assert.equal(bike.read().ring,0);
  assert.equal(bike.pending(),false);
  bike.elements["#reset"].click();
  assert.equal(bike.read().position,0);
});

test("leaving or resetting a ride cancels ringing, pedalling and sound without storage", () => {
  const bike = ride(false,null);
  bike.elements.input.checked = true;
  bike.elements.input.change();
  for (const leave of [bike.window.blur,bike.window.pagehide,bike.elements["#reset"].click,
    () => { bike.document.hidden = true; bike.document.visibilitychange(); }]) {
    bike.press("ArrowRight");
    bike.advance(4,10);
    bike.press(" ");
    leave();
    assert.equal(bike.pending(),false);
    assert.equal(bike.read().speed,0);
    assert.equal(bike.read().ring,0);
    assert.ok(bike.voices.every(track=>track.source.stopped));
  }
});

test("failed ride audio stops both loops and leaves the bike and visual bell usable", async () => {
  const bike = ride(false,new Map([["wander.autumn.sound","on"]]));
  bike.audio.play = () => Promise.reject(new Error("blocked"));
  bike.press("ArrowRight");
  await new Promise(resolve => setImmediate(resolve));
  bike.advance(10,10);
  assert.match(bike.elements["[role=status]"].textContent,/unavailable/);
  assert.ok(bike.voices.every(track=>track.source.stopped));
  assert.ok(bike.read().position>0);
  bike.press(" ");
  assert.equal(bike.read().ring,1);
});

function train(still = false, storage) {
  return journey(still, storage, "night-crossing/train.js");
}

test("unattended train loops through both tunnels in five minutes without starting sound", () => {
  for (const fps of [10,30]) {
    const trip = train(false, new Map([["wander.train.sound","on"]]));
    const opening = trip.elements["[role=status]"].textContent;
    trip.advance(75*fps,fps);
    assert.match(trip.elements["[role=status]"].textContent,/tunnel/);
    trip.advance(150*fps,fps);
    assert.match(trip.elements["[role=status]"].textContent,/second tunnel/);
    trip.advance(75*fps+1,fps);
    assert.ok(Math.abs(trip.read().position-30/fps)<1e-6);
    assert.equal(trip.elements["[role=status]"].textContent,opening);
    assert.ok(trip.tracks.every(track=>track.paused));
    assert.equal(trip.pending(),true);
  }
});

test("a tap changes cruise once, holds reach both speed limits and release retains the setting", () => {
  const trip = train();
  trip.press("ArrowRight");
  trip.press("ArrowRight",true);
  trip.window.keyup({key:"ArrowRight"});
  trip.advance(10,30);
  assert.equal(trip.read().setting,3);
  assert.ok(trip.read().cruise>30 && trip.read().cruise<36);
  for (const [key,limit] of [["ArrowLeft",18],["ArrowRight",42]]) {
    trip.press(key);
    trip.advance(120,10);
    trip.window.keyup({key});
    trip.advance(20,10);
    assert.ok(Math.abs(trip.read().cruise-limit)<1e-5);
  }
  trip.elements["#reset"].click();
  assert.equal(trip.read().cruise,30);
  assert.equal(trip.read().position,0);
});

test("a tunnel softens the rain and the sash crossfades all three sounds, even on reversal", () => {
  const trip = train();
  const levels = () => trip.tracks.map(track=>track.volume);
  const outside = levels();
  trip.advance(750,10);
  const closed = levels();
  assert.ok(closed[0]<outside[0] && closed[1]>outside[1]);
  trip.press(" ");
  trip.press(" ",true);
  trip.advance(8,10);
  const half = levels();
  trip.elements["#action"].click();
  trip.advance(4,10);
  assert.ok(trip.read().sash>0 && trip.read().sash<.5);
  trip.press(" ");
  trip.advance(20,10);
  assert.equal(trip.read().sash,1);
  levels().forEach((value,i)=>assert.ok(value>half[i] && half[i]>closed[i] && value<1));
  assert.ok(trip.tracks.every(track=>track.paused));
});

test("pause, blur, hide and page exit freeze a moving sash and silence every track until Resume", () => {
  const trip = train(false,new Map([["wander.train.sound","on"]]));
  const pause = trip.elements["#pause"];
  for (const leave of [pause.click,trip.window.blur,trip.window.pagehide,
    () => { trip.document.hidden = true; trip.document.visibilitychange(); }]) {
    trip.elements["#reset"].click();
    trip.press("ArrowLeft");
    trip.press(" ");
    trip.advance(7,10);
    assert.ok(trip.tracks.every(track=>!track.paused));
    leave();
    const frozen = trip.read();
    assert.ok(frozen.paused && frozen.sash>0 && frozen.sash<1);
    assert.equal(pause.textContent,"Resume");
    assert.ok(trip.tracks.every(track=>track.paused));
    trip.document.hidden = false;
    trip.document.visibilitychange();
    trip.press(" ");
    trip.press("ArrowRight");
    trip.advance(50,10);
    assert.deepEqual(trip.read(),frozen);
    assert.equal(trip.pending(),false);
    pause.click();
    trip.advance(20,10);
    assert.equal(trip.read().sash,1);
    assert.equal(trip.read().setting,1);
    assert.ok(trip.tracks.every(track=>!track.paused));
  }
  pause.click();
  trip.elements["#reset"].click();
  assert.equal(trip.pending(),false);
  assert.equal(trip.read().sash,0);
});

test("reduced motion steps both ways, changes the sash instantly and never schedules a frame", () => {
  const trip = train(true);
  assert.equal(trip.elements["#pause"].hidden,true);
  const captions = new Set();
  for (let i=0;i<12;i++) {
    trip.press("ArrowLeft");
    trip.press("ArrowLeft",true);
    captions.add(trip.elements["[role=status]"].textContent);
  }
  assert.equal(captions.size,12);
  assert.equal(trip.read().position,0);
  trip.press("ArrowRight");
  assert.equal(trip.read().position,750);
  trip.press(" ");
  assert.equal(trip.read().sash,1);
  assert.match(trip.elements["[role=status]"].textContent,/Window open/);
  assert.equal(trip.pending(),false);
  trip.motion.matches = false;
  trip.motion.change();
  assert.equal(trip.pending(),true);
  trip.motion.matches = true;
  trip.motion.change();
  assert.equal(trip.pending(),false);
});

test("train sound is independent, persists on and off, and recovers from blocked playback", async () => {
  const storage = new Map([["wander.clouds.sound","on"]]);
  const trip = train(false,storage);
  const toggle = trip.elements.input;
  assert.equal(toggle.checked,false);
  toggle.checked = true;
  toggle.change();
  const next = train(false,storage);
  assert.equal(next.elements.input.checked,true);
  assert.ok(next.tracks.every(track=>track.paused));
  next.press(" ");
  assert.ok(next.tracks.every(track=>!track.paused));
  next.elements.input.checked = false;
  next.elements.input.change();
  assert.equal(train(false,storage).elements.input.checked,false);
  assert.equal(storage.get("wander.clouds.sound"),"on");
  const blocked = train(false,null);
  const play = blocked.tracks[1].play;
  blocked.tracks[1].play = () => Promise.reject(new Error("blocked"));
  blocked.elements.input.checked = true;
  blocked.elements.input.change();
  await new Promise(resolve=>setImmediate(resolve));
  assert.ok(blocked.tracks.every(track=>track.paused));
  assert.match(blocked.elements["[role=status]"].textContent,/unavailable/);
  blocked.advance(1,10);
  assert.ok(blocked.read().position>0);
  blocked.tracks[1].play = play;
  blocked.elements.input.checked = false;
  blocked.elements.input.change();
  blocked.elements.input.checked = true;
  blocked.elements.input.change();
  assert.ok(blocked.tracks.every(track=>!track.paused));
});

test("a reduced-motion change between frames stops the train before the next update", () => {
  const trip = train();
  trip.press("ArrowRight");
  trip.advance(4,10);
  const position = trip.read().position;
  trip.motion.matches = true;
  trip.advance(1,10);
  assert.equal(trip.read().position,position);
  assert.equal(trip.pending(),false);
  assert.match(trip.elements["#help"].textContent,/change view/);
  trip.press("ArrowRight");
  assert.equal(trip.read().position,750);
});

test("still views remain usable without losing a pause or resuming sound on return", () => {
  for (const leave of ["pause","hide"]) {
    const trip = train(false,new Map([["wander.train.sound","on"]]));
    if (leave === "pause") trip.elements["#pause"].click();
    trip.motion.matches = true;
    trip.motion.change();
    trip.press("ArrowLeft");
    assert.equal(trip.read().position,8250);
    assert.equal(trip.elements["#action"].disabled,false);
    trip.press(" ");
    assert.equal(trip.read().sash,1);
    assert.ok(trip.tracks.every(track=>!track.paused));
    if (leave === "hide") {
      trip.document.hidden = true;
      trip.document.visibilitychange();
    }
    trip.motion.matches = false;
    trip.motion.change();
    trip.document.hidden = false;
    trip.document.visibilitychange();
    assert.equal(trip.pending(),false);
    assert.equal(trip.elements["#pause"].textContent,"Resume");
    assert.ok(trip.tracks.every(track=>track.paused));
    trip.elements["#pause"].click();
    assert.equal(trip.pending(),true);
    assert.ok(trip.tracks.every(track=>!track.paused));
  }
});

function boat(still = false, storage) {
  return journey(still, storage, "a-little-paper-boat/stream.js");
}

test("the current carries a silent paper boat through three drops in five minutes", () => {
  for (const fps of [10,30]) {
    const trip = boat(false,new Map([["wander.paper-boat.sound","on"]]));
    let drops = 0;
    let falling = false;
    const quiet = trip.audio.volume;
    for (let i=0;i<300*fps;i++) {
      trip.advance(1,fps);
      const {dip,lateral} = trip.read();
      if (dip>.5 && !falling) drops++;
      falling = dip>.5;
      if (falling) assert.ok(trip.audio.volume>quiet);
      assert.equal(lateral,0);
    }
    assert.equal(drops,3);
    trip.advance(1,fps);
    assert.ok(Math.abs(trip.read().position-36/fps)<1e-6);
    assert.equal(trip.audio.paused,true);
  }
});

test("sustained steering eases around rocks on both banks and stays continuous across the seam", () => {
  for (const side of [-1,1]) {
    const trip = boat();
    const key = side<0 ? "ArrowLeft" : "ArrowRight";
    trip.press(key);
    trip.advance(60,10);
    let last = trip.read().lateral;
    let deflections = 0;
    for (let i=60;i<=3000;i++) {
      trip.advance(1,10);
      const x = trip.read().lateral;
      assert.ok(x*side>0 && x*side<=.56);
      assert.ok(Math.abs(x-last)<.04);
      if (x*side<.3 && last*side>=.3) deflections++;
      last = x;
    }
    assert.ok(deflections>=12);
    assert.ok(last*side>.55);
    trip.press(side<0 ? "ArrowRight" : "ArrowLeft");
    trip.advance(2,10);
    assert.ok(trip.read().speed*side>0);
    trip.advance(35,10);
    assert.ok(trip.read().lateral*side<0);
  }
});

test("paper boat pause, reset and leaving clear steering and silence the river until Resume", () => {
  const trip = boat();
  trip.elements.input.checked = true;
  trip.elements.input.change();
  for (const stop of [()=>trip.press(" "),trip.window.blur,trip.window.pagehide,
    ()=>{ trip.document.hidden = true; trip.document.visibilitychange(); }]) {
    trip.press("ArrowRight");
    trip.advance(10,10);
    assert.equal(trip.audio.paused,false);
    stop();
    const frozen = trip.read();
    assert.equal(frozen.speed,0);
    trip.document.hidden = false;
    trip.press("ArrowLeft");
    trip.advance(20,10);
    assert.deepEqual(trip.read(),frozen);
    assert.equal(trip.audio.paused,true);
    trip.elements["#reset"].click();
    assert.equal(trip.read().lateral,0);
    assert.equal(trip.pending(),false);
    trip.elements["#action"].click();
    trip.advance(1,10);
    assert.equal(trip.read().lateral,0);
  }
});

test("paper boat still views wrap both ways without frames or key repeats", () => {
  const trip = boat(true);
  const captions = new Set();
  for (let i=0;i<12;i++) {
    trip.press("ArrowLeft");
    trip.press("ArrowLeft",true);
    captions.add(trip.elements["[role=status]"].textContent);
  }
  assert.equal(captions.size,12);
  assert.equal(trip.read().position,0);
  trip.press("ArrowRight");
  trip.press(" ");
  assert.equal(trip.read().position,1800);
  assert.equal(trip.pending(),false);
});

test("river sound is independent, persists both ways and fails quietly without storage", async () => {
  const storage = new Map([["wander.sound","on"]]);
  const first = boat(false,storage);
  assert.equal(first.elements.input.checked,false);
  first.elements.input.checked = true;
  first.elements.input.change();
  const next = boat(false,storage);
  assert.equal(next.audio.paused,true);
  next.press("ArrowLeft");
  assert.equal(next.audio.paused,false);
  next.elements.input.checked = false;
  next.elements.input.change();
  assert.equal(boat(false,storage).elements.input.checked,false);
  assert.equal(storage.get("wander.sound"),"on");
  const blocked = boat(false,null);
  blocked.audio.play = () => Promise.reject(new Error("blocked"));
  blocked.elements.input.checked = true;
  blocked.elements.input.change();
  await new Promise(resolve=>setImmediate(resolve));
  blocked.advance(1,10);
  assert.match(blocked.elements["[role=status]"].textContent,/unavailable/);
  assert.ok(blocked.read().position>0);
});

test("releasing the arrow brakes steering while the current continues at the same rate", () => {
  for (const fps of [30,60,144]) {
    const trip = boat();
    trip.press("ArrowRight");
    trip.advance(fps, fps);
    const released = trip.read().lateral;
    trip.window.keyup({key:"ArrowRight"});
    trip.advance(fps, fps);
    const settled = trip.read().lateral;
    assert.ok(settled>released);
    assert.equal(trip.read().speed,0);
    trip.advance(fps, fps);
    assert.equal(trip.read().lateral,settled);
    assert.ok(Math.abs(trip.read().position-108)<1e-6);
  }
});

const swim = (still, storage) => journey(still, storage, "beneath/sea.js");

test("swimming caps diagonal speed, coasts to rest and clears both axes", () => {
  for (const fps of [10, 60]) {
    const sea = swim();
    sea.press("ArrowRight");
    sea.press("ArrowDown");
    sea.advance(2*fps, fps);
    const {position, depth, vx, vy} = sea.read();
    assert.equal(position, depth);
    assert.ok(Math.abs(Math.hypot(vx, vy)-48)<.01);
    sea.window.keyup({key:"ArrowDown"});
    sea.window.keyup({key:"ArrowRight"});
    sea.advance(2*fps, fps);
    assert.ok(sea.read().position>position);
    assert.equal(sea.read().vx, 0);
    assert.equal(sea.read().vy, 0);
    sea.press("ArrowUp");
    sea.press("ArrowRight");
    sea.window.blur();
    assert.ok(!sea.pending());
    sea.press(" ");
    sea.advance(fps, fps);
    assert.equal(sea.read().vx, 0);
    assert.equal(sea.read().vy, 0);
  }
});

test("all four corners stop outward travel and allow immediate reversal", () => {
  const sea = swim();
  for (const [horizontal, x] of [["Left",0], ["Right",14400]]) {
    sea.press("Arrow"+horizontal);
    for (const [vertical, y] of [["Up",-180], ["Down",180]]) {
      const key = "Arrow"+vertical;
      sea.press(key);
      sea.advance(4400, 10);
      assert.equal(sea.read().position, x);
      assert.equal(sea.read().depth, y);
      sea.window.keyup({key});
      const reverse = vertical==="Up" ? "ArrowDown" : "ArrowUp";
      sea.press(reverse);
      sea.advance(1, 10);
      assert.ok(Math.abs(sea.read().depth)<180);
      sea.window.keyup({key:reverse});
    }
    sea.window.keyup({key:"Arrow"+horizontal});
  }
});

test("the first fish brightens and fades smoothly on repeated approaches", () => {
  const sea = swim();
  for (let i=0;i<3;i++) {
    for (const key of ["ArrowRight","ArrowLeft"]) {
      sea.press(key);
      let last = sea.read().glow;
      for (let frame=0;frame<42;frame++) {
        sea.advance(1,10);
        const {glow} = sea.read();
        assert.ok(Math.abs(glow-last)<.08);
        last = glow;
      }
      assert.ok(key==="ArrowRight" ? last>.9 : last===0);
      sea.window.keyup({key});
      sea.advance(20,10);
    }
  }
});

test("still dives preserve pause, step by landmark and depth, and never run frames", () => {
  const sea = swim();
  sea.press(" ");
  sea.motion.matches = true;
  sea.motion.change();
  const captions = new Set();
  for (let i=0;i<12;i++) {
    captions.add(sea.elements["[role=status]"].textContent);
    sea.press("ArrowRight");
    sea.press("ArrowRight",true);
  }
  assert.equal(captions.size,12);
  sea.press("ArrowUp");
  assert.equal(sea.read().depth,-180);
  assert.ok(!sea.pending());
  sea.motion.matches = false;
  sea.motion.change();
  assert.ok(sea.read().paused && !sea.pending());
});

test("underwater sound is independent, waits for input and stops on hide and exit", () => {
  const storage = new Map([["wander.sound","on"]]);
  const first = swim(false,storage);
  const speaker = first.elements.input;
  assert.equal(speaker.checked,false);
  speaker.checked = true;
  speaker.change();
  assert.ok(!first.audio.paused);
  const sea = swim(false,storage);
  assert.ok(sea.elements.input.checked && sea.audio.paused);
  sea.press("ArrowRight");
  assert.ok(!sea.audio.paused);
  sea.document.hidden = true;
  sea.document.visibilitychange();
  assert.ok(sea.audio.paused && !sea.pending());
  sea.document.hidden = false;
  sea.document.visibilitychange();
  assert.ok(sea.audio.paused);
  sea.press(" ");
  assert.ok(!sea.audio.paused);
  sea.window.pagehide();
  assert.ok(sea.audio.paused && !sea.pending());
  sea.elements.input.checked = false;
  sea.elements.input.change();
  assert.equal(swim(false,storage).elements.input.checked,false);
  assert.equal(storage.get("wander.sound"),"on");
});

test("swimming remains available without storage or playback", async () => {
  const sea = swim(false,null);
  sea.audio.play = () => Promise.reject(new Error("blocked"));
  sea.elements.input.checked = true;
  sea.elements.input.change();
  await new Promise(resolve=>setImmediate(resolve));
  sea.press("ArrowDown");
  sea.advance(10,10);
  assert.ok(sea.read().depth>0);
  assert.match(sea.elements["[role=status]"].textContent,/Underwater sounds unavailable/);
});
