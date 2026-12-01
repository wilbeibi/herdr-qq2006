# /// script
# dependencies = ["pillow==12.0.0"]
# ///
"""Draw the role avatars: 40x40 animals on the classic light blue, and their grayscale `-off` twins.

    uv run tools/role-avatars.py <out dir>      e.g. mods/qq2000/avatars

Coordinates are in avatar pixels; shapes are drawn S times larger and scaled down.
"""

import pathlib
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFilter

S, N, LINE = 16, 40, 1.15
BG, INK, WHITE = "#c7e4ff", "#1b1410", "#ffffff"


class Art:
    def __init__(self):
        self.im = Image.new("RGB", (N * S, N * S), BG)
        self.d = ImageDraw.Draw(self.im)

    def _mask(self, draw):
        m = Image.new("L", self.im.size, 0)
        draw(ImageDraw.Draw(m))
        return m

    def _fill(self, mask, color, light, ink):
        """Outline outside the mask, the color inside, a lighter patch to the upper left."""
        if ink:
            r = int(LINE * S)
            big = mask.resize((N * S // 4, N * S // 4))
            k = max(3, (r // 4) * 2 + 1)
            big = big.filter(ImageFilter.MaxFilter(k)).resize(self.im.size)
            self.im.paste(INK, mask=big.point(lambda v: 255 if v > 127 else 0))
        self.im.paste(color, mask=mask)
        if light:
            box = mask.getbbox()
            if box:
                x0, y0, x1, y1 = box
                w, h = x1 - x0, y1 - y0
                spot = self._mask(
                    lambda d: d.ellipse((x0 + w * 0.08, y0 + h * 0.04, x0 + w * 0.72, y0 + h * 0.62), fill=255)
                )
                self.im.paste(light, mask=ImageChops.multiply(mask, spot))

    def oval(self, cx, cy, rx, ry, color, light=None, ink=True):
        box = [v * S for v in (cx - rx, cy - ry, cx + rx, cy + ry)]
        self._fill(self._mask(lambda d: d.ellipse(box, fill=255)), color, light, ink)

    def poly(self, pts, color, light=None, ink=True):
        p = [(x * S, y * S) for x, y in pts]
        self._fill(self._mask(lambda d: d.polygon(p, fill=255)), color, light, ink)

    def rect(self, x0, y0, x1, y1, color, r=0, light=None, ink=True):
        box = [v * S for v in (x0, y0, x1, y1)]
        self._fill(self._mask(lambda d: d.rounded_rectangle(box, r * S, fill=255)), color, light, ink)

    def line(self, pts, color=INK, w=1.2):
        p = [(x * S, y * S) for x, y in pts]
        self.d.line(p, fill=color, width=int(w * S), joint="curve")
        for x, y in (p[0], p[-1]):
            q = w * S / 2
            self.d.ellipse((x - q, y - q, x + q, y + q), fill=color)

    def arc(self, cx, cy, rx, ry, a, b, color=INK, w=1.2):
        self.d.arc([v * S for v in (cx - rx, cy - ry, cx + rx, cy + ry)], a, b, fill=color, width=int(w * S))

    def ring(self, cx, cy, r, color, w=1.6, glass=None):
        if glass:
            self.oval(cx, cy, r, r, glass, ink=False)
        self.arc(cx, cy, r + w / 2, r + w / 2, 0, 360, INK, w + 0.9)
        self.arc(cx, cy, r + w / 2 - 0.45, r + w / 2 - 0.45, 0, 360, color, w)

    def eye(self, cx, cy, rx=3.1, ry=3.8, iris="#1d3f8f", dx=0.5):
        self.oval(cx, cy, rx, ry, WHITE)
        self.oval(cx + dx, cy + 0.6, rx * 0.58, ry * 0.62, iris, ink=False)
        self.oval(cx + dx, cy + 0.6, rx * 0.36, ry * 0.4, INK, ink=False)
        self.oval(cx + dx - 0.7, cy - 0.7, 0.75, 0.75, WHITE, ink=False)

    def badge(self, color):
        """Bottom right: what the role does."""
        self.rect(25.2, 26.2, 38.2, 38.2, color, r=2.6)


def coder(a):  # fox, headphones, prompt
    a.poly([(5, 19), (6, 2), (18, 10)], "#f08020", "#ffa850")
    a.poly([(35, 19), (34, 2), (22, 10)], "#f08020", "#ffa850")
    a.poly([(8, 14), (8.5, 6), (14, 10)], "#5a2a12", ink=False)
    a.poly([(32, 14), (31.5, 6), (26, 10)], "#5a2a12", ink=False)
    a.oval(20, 21, 15, 13, "#f08020", "#ffa850")
    a.poly([(6.4, 25), (14, 22), (20, 30), (26, 22), (33.6, 25), (27.6, 31.6), (20, 33.8), (12.4, 31.6)], WHITE, ink=False)
    a.eye(14, 19.5)
    a.eye(26, 19.5, dx=-0.5)
    a.oval(20, 28.5, 2.4, 1.8, INK, ink=False)
    a.arc(20, 19, 16.5, 16.5, 180, 360, INK, 4.2)
    a.arc(20, 19, 15.8, 15.8, 182, 358, "#3a66c8", 2.4)
    a.oval(4.6, 21, 3.4, 5.6, "#3a66c8", "#7fa4f0")
    a.oval(35.4, 21, 3.4, 5.6, "#3a66c8", "#7fa4f0")
    a.badge("#16321c")
    a.line([(28, 29.6), (30.6, 32.2), (28, 34.8)], "#5ff07a", 1.6)
    a.line([(32, 35), (35.6, 35)], "#5ff07a", 1.6)


def reviewer(a):  # owl, round glasses, check
    a.poly([(6, 14), (4, 2), (16, 8)], "#8a5a2c")
    a.poly([(34, 14), (36, 2), (24, 8)], "#8a5a2c")
    a.oval(20, 22, 15.6, 16, "#a56f38", "#c99556")
    a.oval(20, 30.4, 8.4, 7, "#f0d8a8", ink=False)
    for y, xs in ((31, (15, 20, 25)), (34.4, (17.5, 22.5))):
        for x in xs:
            a.arc(x, y, 1.8, 1.8, 20, 160, "#a56f38", 1)
    for x, dx in ((12.4, 0.6), (27.6, -0.6)):
        a.ring(x, 17.6, 6.2, "#d8342c", 1.5, "#fff6dc")
        a.oval(x + dx, 18, 3.4, 3.6, INK, ink=False)
        a.oval(x + dx - 1.1, 16.6, 1.2, 1.2, WHITE, ink=False)
    a.line([(18.6, 17), (21.4, 17)], INK, 1.6)
    a.poly([(17.4, 22.6), (22.6, 22.6), (20, 28)], "#f7a81e")
    a.badge(WHITE)
    a.line([(28, 32.4), (30.6, 35.2), (35.6, 29.2)], "#1f9d3a", 2.2)


def tester(a):  # mouse, goggles, bug
    for x in (7, 33):
        a.oval(x, 9.5, 6.6, 6.6, "#9aa3ad", "#c4ccd4")
        a.oval(x, 10, 3.8, 3.8, "#f3b3c0", ink=False)
    a.oval(20, 23, 14.6, 13, "#9aa3ad", "#c4ccd4")
    a.rect(1.6, 15.6, 38.4, 19, "#4a3426", r=0.6)
    for x, dx in ((13, 0.6), (27, -0.6)):
        a.ring(x, 18.4, 5.6, "#f2c216", 1.8, "#dff6ff")
        a.oval(x + dx, 19, 2.6, 3, INK, ink=False)
        a.oval(x + dx - 0.9, 17.7, 1, 1, WHITE, ink=False)
    a.oval(20, 28.4, 2.2, 1.7, "#ef7a94")
    a.line([(13, 30), (6, 29)], INK, 0.7)
    a.line([(13, 32), (7, 33.4)], INK, 0.7)
    a.badge("#e9ffd9")
    for y in (30.4, 32.4, 34.4):
        a.line([(28, y), (35.4, y)], INK, 0.8)
    a.oval(31.7, 32.8, 2.7, 3.2, "#d8261c", ink=False)
    a.oval(31.7, 29.4, 1.5, 1.2, INK, ink=False)
    a.line([(31.7, 30.4), (31.7, 35.8)], INK, 0.7)


def researcher(a):  # raccoon, magnifier
    for x in (8, 32):
        a.oval(x, 9, 5, 5.6, "#6f7680", "#969da7")
        a.oval(x, 9.8, 2.6, 3, "#e9edf1", ink=False)
    a.oval(20, 21.5, 15.6, 13.6, "#9aa1ab", "#bcc3cc")
    a.poly([(20, 8.2), (17, 18), (23, 18)], "#6f7680", ink=False)
    a.oval(12, 20.4, 6.6, 5.4, "#33383f", ink=False)
    a.oval(28, 20.4, 6.6, 5.4, "#33383f", ink=False)
    a.oval(20, 29, 7.6, 5.4, "#f0f3f6", ink=False)
    a.eye(12.6, 19.8, 2.6, 3, "#6a3d14")
    a.oval(20, 27, 2.3, 1.7, INK, ink=False)
    a.arc(20, 28.6, 3, 2.6, 20, 160, INK, 0.9)
    a.line([(31.6, 27), (37, 36.6)], INK, 4.6)
    a.line([(31.6, 27), (37, 36.6)], "#c8782a", 2.6)
    a.ring(27, 19.6, 7, "#f2c216", 1.9, "#e8f8ff")
    a.oval(26.6, 20, 4.6, 5, WHITE, ink=False)
    a.oval(26.4, 20.4, 3, 3.4, "#6a3d14", ink=False)
    a.oval(26.4, 20.4, 1.9, 2.2, INK, ink=False)
    a.oval(25, 18.6, 1.2, 1.2, WHITE, ink=False)


def writer(a):  # rabbit, quill
    for x, lean in ((13, -1.6), (25, 1.6)):
        a.poly([(x - 3.4, 18), (x - 3.6 + lean, 5), (x + lean, 0.8), (x + 3.6 + lean, 5), (x + 3.4, 18)], "#f4f4f8")
        a.poly([(x - 1.4, 16), (x - 1.7 + lean, 6), (x + lean, 3.6), (x + 1.7 + lean, 6), (x + 1.4, 16)], "#f6b4c4", ink=False)
    a.oval(19, 25, 14.4, 12.4, "#ececf2", WHITE)
    a.eye(13, 22.6, 2.8, 3.6, "#b3203c")
    a.eye(25, 22.6, 2.8, 3.6, "#b3203c", dx=-0.5)
    a.oval(9.4, 28.6, 2.6, 1.6, "#fbc4d0", ink=False)
    a.oval(19, 28, 1.9, 1.4, "#ef7a94", ink=False)
    a.line([(19, 29.4), (19, 31)], INK, 0.8)
    a.arc(17.3, 30.8, 1.8, 1.6, 0, 140, INK, 0.8)
    a.arc(20.7, 30.8, 1.8, 1.6, 40, 180, INK, 0.8)
    a.poly([(27.6, 37.6), (28, 30.6), (31.6, 23.6), (38.4, 16.4), (38.2, 25), (35, 31.2), (30, 34)], "#3f7fe0", "#86b4ff")
    a.line([(26.4, 38.6), (30.6, 31.6), (37, 19.6)], INK, 0.9)


def ops(a):  # beaver, hard hat, wrench
    for x in (6.4, 33.6):
        a.oval(x, 17, 3.6, 3.8, "#7b4a22", "#9b6534")
    a.oval(20, 11, 13, 9.4, "#f6b90e", "#ffe27a")
    a.rect(17.4, 1.6, 22.6, 12, "#ffd84a", r=1.6)
    a.oval(20, 24, 14.6, 13, "#8f5a2c", "#b27a42")
    a.oval(20, 30, 9.2, 6, "#e0b888", ink=False)
    a.eye(13.6, 21.8, 2.7, 3, "#3a2410")
    a.eye(26.4, 21.8, 2.7, 3, "#3a2410", dx=-0.5)
    a.oval(20, 27, 3, 2.1, INK, ink=False)
    a.rect(17, 30.4, 19.7, 34.6, WHITE, r=0.4)
    a.rect(20.3, 30.4, 23, 34.6, WHITE, r=0.4)
    a.rect(3.4, 11.2, 36.6, 14.4, "#f6b90e", r=1.6, light="#ffe27a")
    a.line([(28.6, 37.2), (34, 28.4)], INK, 4.4)
    a.oval(35.2, 26.6, 4, 4, "#b9c3cd")
    a.line([(28.6, 37.2), (34, 28.4)], "#b9c3cd", 2.4)
    a.poly([(35.4, 27), (36, 21.6), (39.6, 24)], BG)


def designer(a):  # koala, beret, palette
    for x in (6, 34):
        a.oval(x, 16, 6, 6.4, "#8d97a8", "#b4bdcb")
        a.oval(x, 16.6, 3.4, 3.8, "#f2d3da", ink=False)
    a.oval(20, 23.4, 14, 13, "#9aa5b6", "#c0c9d6")
    a.oval(20, 25.4, 3.4, 5, "#2b2f38", "#59606e")
    a.eye(13, 21.4, 2.5, 3.2, "#3d2a6a")
    a.eye(27, 21.4, 2.5, 3.2, "#3d2a6a", dx=-0.5)
    a.arc(20, 30.6, 3.4, 2.4, 20, 160, INK, 1)
    a.oval(18, 8.6, 13.4, 6.4, "#c8203a", "#ec5a6c")
    a.oval(17, 2.8, 1.6, 1.6, "#c8203a")
    a.rect(9.4, 12, 28.4, 14.2, "#8d1226", r=1)
    a.oval(31, 32.2, 7.4, 5.8, "#f3d9a8", "#fff0cc")
    a.oval(33.6, 34.6, 1.5, 1.3, BG, ink=False)
    for x, y, c in ((27, 32.6, "#e03030"), (29.2, 29.2, "#f7c21a"), (33, 29.2, "#2f9e44"), (36, 31.6, "#2f6fe0")):
        a.oval(x, y, 1.5, 1.4, c, ink=False)


def planner(a):  # elephant, calendar
    a.oval(6.4, 19, 6.2, 9.4, "#6f93c4", "#9fbce0")
    a.oval(33.6, 19, 6.2, 9.4, "#6f93c4", "#9fbce0")
    a.oval(6.8, 19.6, 3.4, 6, "#f0bccb", ink=False)
    a.oval(33.2, 19.6, 3.4, 6, "#f0bccb", ink=False)
    a.oval(20, 17.6, 12.2, 13, "#7fa3d2", "#b0cbea")
    a.rect(16.2, 21, 23.8, 36.4, "#7fa3d2", r=3.8, light="#b0cbea")
    for y in (27.6, 30.6, 33.4):
        a.line([(17.4, y), (21, y)], "#52759f", 0.8)
    a.eye(13.4, 16.8, 2.6, 3.4, "#22324e")
    a.eye(26.6, 16.8, 2.6, 3.4, "#22324e", dx=-0.5)
    a.badge(WHITE)
    a.rect(25.2, 26.2, 38.2, 29.6, "#d8342c", r=1.4, ink=False)
    for x in (28.4, 31.7, 35):
        for y in (31.6, 34.4):
            a.oval(x, y, 0.95, 0.95, "#7a8796", ink=False)
    a.rect(33.8, 33.2, 36.4, 35.8, "#2f6fe0", r=0.5, ink=False)


ROLES = {f.__name__: f for f in (coder, reviewer, tester, researcher, writer, ops, designer, planner)}


def main(out):
    for name, draw in ROLES.items():
        art = Art()
        draw(art)
        im = art.im.resize((N, N), Image.LANCZOS)
        im.convert("RGBA").save(out / f"{name}.png", optimize=True)
        im.convert("L").save(out / f"{name}-off.png", optimize=True)


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]))
