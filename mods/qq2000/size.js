// The text size of the QQ interface, and the layout sizes that follow it.
// Nothing here imports Herdr, so the rules also run under plain node (tools/size.test.mjs).

/** The text sizes a person can pick, in px. The interface is drawn for the first one. */
export const SIZES = [12, 14, 16, 18];
export const BASE = SIZES[0];

/** The stored choice as a size. Anything that is not one of SIZES means the standard size. */
export function sizeOf(stored) {
  return SIZES.includes(stored) ? stored : BASE;
}

/**
 * `n` px of the 12px drawing at text size `size`, in whole px: a 1x screen has no half pixels.
 * At the standard size it returns `n` itself, so that size draws exactly what the numbers in the code say.
 */
export function scaled(n, size) {
  return size === BASE ? n : Math.round((n * size) / BASE);
}

// What layouts/qq2000.json gives this mod's blocks at the standard size (the test compares them).
const BARS = { tabs: 34, status: 26 };
const HEADER = 68;
const SIDEBAR = 258;

const clamp = (n, min, max) =>
  Math.min(typeof max === "number" ? max : Infinity, Math.max(typeof min === "number" ? min : 0, n));

/**
 * A copy of the layout tree with this mod's blocks sized for text size `size`, or null when they already are.
 *
 *   the tab strip, the status bar, the chat header  -> their height at `size`
 *   the buddy list at its width for some text size  -> its width at `size`
 *   the buddy list at any other width               -> left alone: the person dragged it there
 *
 * Only blocks that show `mod` are touched, and only sizes given in px. Terminal text, pane borders and
 * everything else in the tree stay as they are. Fitting a fitted tree returns null.
 */
export function fitLayout(tree, mod, size) {
  if (!tree || typeof tree !== "object") return null;
  const next = JSON.parse(JSON.stringify(tree));
  let changed = false;
  const fit = (holder, key, want) => {
    if (typeof holder?.[key] !== "number" || Math.abs(holder[key] - want) < 0.01) return;
    holder[key] = want;
    changed = true;
  };
  const visit = (node) => {
    if (!node || typeof node !== "object") return;
    const content = node.content;
    if (content?.mod === mod) {
      const role = content.props?.role;
      if (Object.hasOwn(BARS, role)) fit(node.size, "px", scaled(BARS[role], size));
      if (role === "panel") {
        const width = (s) => clamp(scaled(SIDEBAR, s), node.min, node.max);
        if (SIZES.some((s) => Math.abs(node.size?.px - width(s)) < 0.01)) fit(node.size, "px", width(size));
      }
    }
    const header = content?.pane?.header;
    if (header?.content?.mod === mod) fit(header, "height", scaled(HEADER, size));
    for (const child of node.children ?? []) visit(child);
  };
  visit(next);
  return changed ? next : null;
}
