# /// script
# dependencies = ["fonttools==4.69.1", "wcwidth==0.9.5"]
# ///
"""Make the terminal font: Fusion Pixel 12px Mono with no glyph wider than its terminal cells.

    uv run tools/terminal-font.py <fusion-pixel-12px-monospaced-zh_hans.ttf> <out.ttf>

Input: `git show v0.1.0:mods/qq2000/fonts/fusion-pixel-12px-monospaced-zh_hans.ttf` (upstream 2026.11.10).

The original draws 1256 one-cell characters two cells wide, over the next character. Here:
  - a few common ones are redrawn (REDRAW);
  - those whose ink fits one cell are centered in it;
  - the rest are unmapped, so Herdr fits a fallback font's glyph to the cell. It does that
    only for characters the font lacks (herdr-app 0.1.18, src/terminal.rs, fallback_size).
The family is renamed because Herdr loads each font path once per run.
"""

import sys

from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from wcwidth import wcwidth

FAMILY = "Fusion Pixel 12px Mono zh-Hans", "Fusion Pixel 12px Term zh-Hans"
CELL, PX = 600, 100
# (y of the bottom row in px, rows from the top)
REDRAW = {
    "…": (0, ["#.#.#"]),
    "—": (3, ["######"]),
    "●": (1, [".###.", "#####", "#####", "#####", ".###."]),
    "○": (1, [".###.", "#...#", "#...#", "#...#", ".###."]),
    "←": (1, ["..#..", ".#...", "#####", ".#...", "..#.."]),
    "→": (1, ["..#..", "...#.", "#####", "...#.", "..#.."]),
}


def drawn(bottom, rows):
    pen = TTGlyphPen(None)
    for i, row in enumerate(rows):
        y = (bottom + len(rows) - 1 - i) * PX
        for j, dot in enumerate(row):
            if dot == "#":
                x = j * PX
                pen.moveTo((x, y))
                pen.lineTo((x, y + PX))
                pen.lineTo((x + PX, y + PX))
                pen.lineTo((x + PX, y))
                pen.closePath()
    return pen.glyph()


def centered(glyph, glyf):
    """The glyph moved to the middle of one cell, on the pixel grid; None if it does not fit."""
    if glyph.numberOfContours <= 0:
        return None
    coords, ends, flags = glyph.getCoordinates(glyf)
    width = glyph.xMax - glyph.xMin
    if width > CELL:
        return None
    dx = (CELL - width) // 2 // PX * PX - glyph.xMin
    pen = TTGlyphPen(None)
    start = 0
    for end in ends:
        pts = [(x + dx, y) for x, y in coords[start : end + 1]]
        if not all(flags[start : end + 1]):
            return None  # curves; this pixel font has none
        pen.moveTo(pts[0])
        for p in pts[1:]:
            pen.lineTo(p)
        pen.closePath()
        start = end + 1
    return pen.glyph()


def main(src, dst):
    font = TTFont(src, recalcTimestamp=False)
    glyf, hmtx, vmtx = font["glyf"], font["hmtx"], font["vmtx"]
    cmap = font.getBestCmap()
    assert font["name"].getBestFamilyName() == FAMILY[0], "already converted, or another font"
    assert hmtx[cmap[ord("A")]][0] == CELL
    redrawn = moved = unmapped = 0
    new = {}
    for code, name in cmap.items():
        ch = chr(code)
        if wcwidth(ch) != 1 or hmtx[name][0] <= CELL:
            continue
        if ch in REDRAW:
            new[code] = drawn(*REDRAW[ch])
            redrawn += 1
        # Box drawing and blocks: Herdr draws them itself in terminals.
        elif not 0x2500 <= code <= 0x259F and (glyph := centered(glyf[name], glyf)):
            new[code] = glyph
            moved += 1
        else:
            new[code] = None
            unmapped += 1
    for code, glyph in new.items():
        name = f"cell{code:04X}"
        if glyph:
            glyf[name] = glyph
            glyph.recalcBounds(glyf)
            hmtx[name] = (CELL, glyph.xMin)
            vmtx[name] = vmtx[cmap[code]]
        for table in font["cmap"].tables:
            if code in getattr(table, "cmap", {}):
                if glyph:
                    table.cmap[code] = name
                else:
                    del table.cmap[code]
    font.setGlyphOrder(glyf.glyphOrder)
    for record in font["name"].names:
        record.string = str(record).replace(*FAMILY).replace(
            FAMILY[0].replace(" ", "-"), FAMILY[1].replace(" ", "-")
        )
    font.save(dst)
    out = TTFont(dst)
    cmap, hmtx = out.getBestCmap(), out["hmtx"]
    assert not [c for c, n in cmap.items() if wcwidth(chr(c)) == 1 and hmtx[n][0] > CELL]
    print(f"{out['name'].getBestFamilyName()}: {redrawn} redrawn, {moved} centered, {unmapped} unmapped")


main(*sys.argv[1:])
