// Run before a release: node --test tools/
// The text size setting: which stored values count as a size, and the room the layout's blocks get at each.
// Needs Node 22.7 or newer (it loads the mod's .js file as a module without a package.json).

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { sizeOf, scaled, fitLayout } from "../mods/qq2000/size.js";

const LAYOUT = JSON.parse(readFileSync(new URL("../layouts/qq2000.json", import.meta.url), "utf8"));
const copy = (tree) => JSON.parse(JSON.stringify(tree));

function find(tree, id) {
  if (tree?.id === id) return tree;
  for (const child of tree?.children ?? []) {
    const hit = find(child, id);
    if (hit) return hit;
  }
  return null;
}

function header(tree) {
  const h = tree?.content?.pane?.header;
  if (h) return h;
  for (const child of tree?.children ?? []) {
    const hit = header(child);
    if (hit) return hit;
  }
  return null;
}

/** [buddy list width, tab strip height, chat header height, status bar height] of a layout tree, in px. */
const blocks = (tree) => [find(tree, "sidebar").size.px, find(tree, "tabs").size.px, header(tree).height, find(tree, "status").size.px];

// [stored value, the size it means]
const STORED = [
  [12, 12],
  [14, 14],
  [16, 16],
  [18, 18],
  [undefined, 12], // never picked
  [null, 12],
  [13, 12],
  [24, 12],
  [0, 12],
  ["16", 12], // a size is a number
  [{}, 12],
];

test("a stored value that is not one of the four sizes means 12", () => {
  for (const [stored, want] of STORED) assert.equal(sizeOf(stored), want, `sizeOf(${JSON.stringify(stored)})`);
});

// [px of the 12px drawing, text size, want]. Worked by hand: n * size / 12, to the nearest whole px.
const SCALED = [
  [22, 12, 22],
  [22.5, 12, 22.5], // the standard size returns the number as written, not a rounded one
  [22, 14, 26], // 25.67
  [7, 14, 8], // 8.17
  [16, 16, 21], // 21.33
  [22, 18, 33],
  [1, 18, 2], // 1.5
];

test("scaled gives whole px, and the number itself at 12", () => {
  for (const [n, size, want] of SCALED) assert.equal(scaled(n, size), want, `scaled(${n}, ${size})`);
});

// What the shipped 258 / 34 / 68 / 26 become, by the same hand arithmetic.
const FITTED = [
  [12, [258, 34, 68, 26]],
  [14, [301, 40, 79, 30]],
  [16, [344, 45, 91, 35]],
  [18, [387, 51, 102, 39]],
];

test("fitLayout sizes the shipped layout's blocks for each text size, and leaves a fitted layout alone", () => {
  assert.deepEqual(blocks(LAYOUT), FITTED[0][1], "layouts/qq2000.json is not the 12px drawing this table starts from");
  assert.equal(fitLayout(LAYOUT, "qq2000", 12), null, "the shipped layout at 12 needs no change");
  for (const [size, want] of FITTED.slice(1)) {
    const fitted = fitLayout(LAYOUT, "qq2000", size);
    assert.deepEqual(blocks(fitted), want, `blocks at ${size}`);
    assert.equal(fitLayout(fitted, "qq2000", size), null, `fitting the ${size} layout again changes nothing`);
    assert.deepEqual(fitLayout(fitted, "qq2000", 12), LAYOUT, `from ${size} back to 12 is the shipped layout`);
  }
});

test("a buddy list dragged to its own width keeps it; the bars still follow", () => {
  const dragged = copy(LAYOUT);
  find(dragged, "sidebar").size.px = 300;
  assert.deepEqual(blocks(fitLayout(dragged, "qq2000", 16)), [300, 45, 91, 35]);
});

test("a buddy list held at the layout's max still counts as standard, and comes back", () => {
  const narrow = copy(LAYOUT);
  find(narrow, "sidebar").max = 360; // below the 387 that 18 asks for
  const at18 = fitLayout(narrow, "qq2000", 18);
  assert.deepEqual(blocks(at18), [360, 51, 102, 39]);
  assert.deepEqual(fitLayout(at18, "qq2000", 12), narrow);
});

test("fitLayout leaves a layout of other mods alone", () => {
  assert.equal(fitLayout(LAYOUT, "another-mod", 18), null);
});
