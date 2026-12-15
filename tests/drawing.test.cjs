const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

test("the paper only marks during an active stroke and clear resets the keyboard point", () => {
  const handlers = {};
  const marks = [];
  let timeout;
  let pathPoints = [];
  const paper = {
    width: 1440,
    height: 960,
    getContext: () => ({
      beginPath: () => { pathPoints = []; },
      moveTo: (x, y) => pathPoints.push([x, y]),
      lineTo: (x, y) => pathPoints.push([x, y]),
      stroke: () => marks.push(pathPoints),
      getImageData: () => marks.slice(),
      putImageData: image => marks.push(...image),
      clearRect: () => { marks.length = 0; },
    }),
    getBoundingClientRect: () => ({ left: 10, top: 20, width: 360, height: 240 }),
    addEventListener: (type, callback) => { handlers[type] = callback; },
    classList: { add() {}, remove() {} },
    setPointerCapture() {},
  };
  const cursor = { style: {}, classList: { toggle() {} } };
  const status = {};
  const elements = {
    "#paper": paper,
    "#rotation": { value: "1" },
    'input[name="ink"]:checked': { value: "#50e5cc" },
    "#undo": { addEventListener: (_, callback) => { handlers.undo = callback; } },
    "#save": { disabled: true, addEventListener() {} },
    ".drawing-point": cursor,
    ".drawing-status": status,
    "#clear-drawing": { addEventListener: (_type, callback) => { handlers.clear = callback; } },
    "#mirror-drawing": { checked: true, addEventListener: (_type, callback) => { handlers.mirror = callback; } },
    ".draw-controls": {},
    ".draw-paper": { classList: { remove() {}, toggle() {} } },
    "#drawing-tool": {},
  };

  runInNewContext(readFileSync(path.join(__dirname, "../draw/drawing.js"), "utf8"), {
    setTimeout(callback, delay) { assert.equal(delay, 1000); timeout = callback; },
    clearTimeout() { timeout = null; },
    cancelAnimationFrame() {},
    window: { innerWidth: 800, innerHeight: 600 },
    document: {
      querySelector: key => elements[key],
    },
  });

  const key = value => handlers.keydown({
    key: value, code: value === " " ? "Space" : value, preventDefault() {},
  });
  const pointer = (kind, x, id = 1) => handlers[kind]({
    pointerId: id, button: 0, clientX: x, clientY: 120,
  });

  key("ArrowRight");
  assert.equal(cursor.style.left, "51.25%");
  assert.equal(marks.length, 0);
  key(" ");
  key("ArrowRight");
  const keyboardMarks = marks.length;
  assert.ok(keyboardMarks > 1);

  handlers.blur();
  key("ArrowDown");
  assert.equal(marks.length, keyboardMarks);
  assert.equal(status.textContent, "Marking stopped.");

  pointer("pointerdown", 100);
  assert.deepEqual(marks.at(-1), [[360, 400], [360, 400], [1080, 400], [1080, 400]]);
  pointer("pointermove", 180, 2);
  assert.equal(marks.length, keyboardMarks + 1);
  pointer("pointermove", 180);
  assert.ok(marks.length > keyboardMarks + 1);
  const completed = marks.length;
  pointer("pointercancel", 180);
  pointer("pointermove", 300);
  assert.equal(marks.length, completed);

  handlers.clear();
  assert.equal(marks.length, 0);
  assert.equal(cursor.style.left, "50%");
  assert.equal(cursor.style.top, "50%");
  assert.equal(status.textContent, "Canvas cleared.");

  timeout();
  assert.equal(status.textContent, "");
  handlers.undo();
  assert.equal(marks.length, completed);
  handlers.clear();

  elements["#mirror-drawing"].checked = false;
  handlers.mirror();
  pointer("pointerdown", 100);
  assert.deepEqual(marks.at(-1), [[360, 400], [360, 400]]);
  assert.equal(status.textContent, "");
  assert.equal(timeout, null);
  pointer("pointercancel", 100);
  elements["#rotation"].value = "6";
  pointer("pointerdown", 100);
  assert.equal(marks.at(-1).length, 12);
});
