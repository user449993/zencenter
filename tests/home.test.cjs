const assert = require("node:assert/strict");
const { readFileSync, statSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

const root = path.join(__dirname, "..");
const home = readFileSync(path.join(root, "index.html"), "utf8");
const script = readFileSync(path.join(root, "home.js"), "utf8");
const base = "https://example.org/zencenter/";

async function surprise(paths, random, missing = []) {
  let destination;
  const button = {
    hidden: true,
    addEventListener(type, handler) { this[type] = handler; },
  };
  runInNewContext(script, {
    document: {
      querySelector: () => button,
      querySelectorAll: () => paths.map(path => ({
        getAttribute: () => path,
        href: new URL(path, base).href,
      })),
    },
    Math: { random: () => random, floor: Math.floor },
    fetch: async url => ({ ok: !missing.includes(url) }),
    location: { assign(url) { destination = url; } },
  });
  if (!button.hidden) await button.click();
  return destination;
}

test("Surprise me belongs to the collection and each activity links home from its header", () => {
  const moods = home.match(/<nav class="moods\b[\s\S]*?<\/nav>/)[0];
  assert.ok(moods.indexOf('id="surprise"') > moods.lastIndexOf("</a>"));
  for (const [, href] of moods.matchAll(/<a href="([^"]+)"/g)) {
    const activity = readFileSync(path.join(root, href, "index.html"), "utf8");
    const header = activity.match(/<header[\s\S]*?<\/header>/)[0];
    const back = header.match(/href="([^"]+)">← Back home<\/a>/)[1];
    assert.equal(new URL(back, new URL(href, base)).href, base);
  }
});

test("every mood has plain links to shipped activities under the repository path", async () => {
  const groups = {};
  for (const [, section] of home.matchAll(/<section>([\s\S]*?)<\/section>/g)) {
    const mood = section.match(/<h3>(.*?)<\/h3>/)[1];
    const links = [...section.matchAll(/<a href="([^"]+)"/g)].map(match => match[1]);
    for (const link of links) {
      assert.ok(statSync(path.join(root, link, "index.html")).isFile());
      assert.equal(await surprise([link], 0), new URL(link, base).href);
    }
    groups[mood] = links;
  }
  assert.deepEqual(groups, {
    "Slow down": ["./breathe/"],
    "Switch off": ["./wander/beneath/", "./wander/a-little-paper-boat/", "./wander/night-crossing/", "./wander/autumn-ride/", "./wander/above-the-clouds/", "./wander/the-last-lantern/", "./wander/"],
    "Be creative": ["./draw/"],
    "Background ambience": ["./listen/"],
  });
});

test("Surprise me samples both boundaries without weighting repeated links", async () => {
  const paths = ["./breathe/", "./breathe/", "./draw/", "./listen/"];
  assert.equal(await surprise(paths, 0), base + "breathe/");
  assert.equal(await surprise(paths, .4), base + "draw/");
  assert.equal(await surprise(paths, 1 - Number.EPSILON), base + "listen/");
});

test("Surprise me stays hidden for an empty list, home and placeholders", async () => {
  assert.equal(await surprise([], 0), undefined);
  assert.equal(await surprise(["", "./", "#", "./index.html", "../", "https://example.org/"], 0), undefined);
});

test("Surprise me skips missing pages even on a partial deployment", async () => {
  const paths = ["./missing/", "./draw/"];
  assert.equal(await surprise(paths, 0, [base + "missing/"]), base + "draw/");
  assert.equal(await surprise(paths, 0, [base + "missing/", base + "draw/"]), undefined);
});

test("Wander chooser links directly to the same journeys as Switch off", () => {
  const chooser = home.match(/class="wander-link" href="([^"]+)"/)[1];
  const html = readFileSync(path.join(root, chooser, "index.html"), "utf8");
  const links = [...html.matchAll(/<a href="([^"]+)">\s*<img src="([^"]+)"/g)];
  const journeys = links.map(([, href, art]) => {
    assert.ok(statSync(path.join(root, chooser, art)).size);
    const page = readFileSync(path.join(root, chooser, href, "index.html"), "utf8");
    const back = page.match(/href="([^"]+)">Wander journeys/)[1];
    const url = new URL(href, new URL(chooser, base));
    assert.equal(new URL(back, url).href, new URL(chooser, base).href);
    return url.href;
  });
  const direct = [...home.matchAll(/<a href="(\.\/wander\/[^"]*)"/g)];
  assert.deepEqual(journeys.sort(), direct.map(([, link]) => new URL(link, base).href).sort());
});
