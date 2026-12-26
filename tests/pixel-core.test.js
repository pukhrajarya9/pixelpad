const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("../js/pixel-core.js");
const { palette, examples } = require("../js/artwork.js");

const ink = "#242134";
const point = (x, y) => ({ x, y });
const make = size => ({ name: "Test", size, pixels: core.blank(size) });

test("starter art uses only palette colors and transparent pixels", () => {
  for (const doc of examples) {
    assert.ok(core.validDocument(doc));
    assert.ok(doc.pixels.some(Boolean));
    assert.ok(doc.pixels.every(p => !p || palette.includes(p)));
  }
});

test("rejects corrupt saved documents", () => {
  const doc = make(16);
  assert.ok(core.validDocument(doc));
  assert.equal(core.validDocument({ ...doc, size: 32 }), false);
  assert.equal(core.validDocument({ ...doc, name: " " }), false);
  doc.pixels[0] = "red";
  assert.equal(core.validDocument(doc), false);
});

test("a long stroke with two input points has no gaps", () => {
  const doc = make(16);
  core.paint(doc, point(15, 0), point(0, 15), ink, 1);
  assert.equal(doc.pixels.filter(Boolean).length, 16);
  for (let i = 0; i < 16; i++) assert.equal(doc.pixels[15 + 15 * i], ink);
});

test("a brush at the right edge clips without wrapping onto the next row", () => {
  const doc = make(16);
  core.paint(doc, point(15, 0), point(15, 0), ink, 3);
  assert.equal(doc.pixels.filter(Boolean).length, 4);
  assert.equal(doc.pixels[16], null);
  core.paint(doc, point(15, 0), point(15, 0), null, 3);
  assert.deepEqual(doc.pixels, core.blank(16));
});

test("outline plus fill leaves the outside transparent", () => {
  const doc = make(16);
  core.paint(doc, point(6, 6), point(2, 2), ink, 1, true);
  assert.equal(doc.pixels.filter(Boolean).length, 16);
  core.fill(doc, point(4, 4), "#FFFFFF");
  assert.equal(doc.pixels.filter(Boolean).length, 25);
  assert.equal(doc.pixels[0], null);
});

test("fill respects diagonals and accepts an unchanged color", () => {
  const doc = make(16);
  doc.pixels[1] = doc.pixels[16] = ink;
  core.fill(doc, point(0, 0), ink);
  core.fill(doc, point(0, 0), ink);
  assert.equal(doc.pixels.filter(Boolean).length, 3);
});

test("a 64 by 64 canvas can be filled in one operation", () => {
  const doc = make(64);
  core.fill(doc, point(63, 63), ink);
  assert.ok(doc.pixels.every(p => p === ink));
});

test("mirrors and clockwise rotation map the top-left pixel correctly", () => {
  const doc = make(16);
  doc.pixels[0] = ink;
  assert.equal(core.transform(doc, "flipX")[15], ink);
  assert.equal(core.transform(doc, "flipY")[240], ink);
  assert.equal(core.transform(doc, "rotate")[15], ink);
  const before = doc.pixels;
  for (let i = 0; i < 4; i++) doc.pixels = core.transform(doc, "rotate");
  assert.deepEqual(doc.pixels, before);
});

test("doubling the canvas and shrinking it back preserves the image", () => {
  const doc = examples[0];
  const large = { size: 64, pixels: core.resize(doc, 64) };
  assert.deepEqual(core.resize(large, 32), doc.pixels);
});

test("undo preserves redo through a no-op and drops it on a new edit", () => {
  const h = core.history();
  const a = make(16), b = make(32), c = make(48);
  assert.ok(h.commit(a, b));
  assert.equal(h.undo(b), a);
  assert.equal(h.commit(a, make(16)), false);
  assert.equal(h.redo(a), b);
  assert.equal(h.undo(b), a);
  h.commit(a, c);
  assert.equal(h.canRedo, false);
  assert.equal(h.undo(c), a);
});

test("the history limit discards the oldest snapshot", () => {
  const h = core.history(1);
  const a = make(16), b = make(32), c = make(48);
  h.commit(a, b);
  h.commit(b, c);
  assert.equal(h.undo(c), b);
  assert.equal(h.canUndo, false);
});
