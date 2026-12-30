"""[v9-sun2] cuts the SME's new T1 sun («Cool Sun with Friendly Cartoon Eyes», art_src/sun_t1_src.png, 1448 x 1086, the sun
with its own face on nothing) into the layers t1_sun_v9.js moves:
  obj_sun_t1.webp          the sun on a 720 x 720 square, the stray specks round it cleaned off, its two irises painted over
                           with the eye-white (row by row, the eye-white's own shading), so the irises can move over it
  obj_sun_t1_eyeL/R.png    each eye's opening (eye-white + iris, below the upper lid) as a mask, cropped to its box
  obj_sun_t1_irisL/R.webp  each iris (brown, pupil, highlight) cut out, cropped to its box
The boxes (in % of the square) are printed for t1_sun_v9.css.
Run: python -I make_sun_t1.py (writes into ../assets_ref/Images)."""
import os
import numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "assets_ref", "Images")
src = np.asarray(Image.open(os.path.join(HERE, "sun_t1_src.png")).convert("RGBA")).astype(np.float32)
H, W, _ = src.shape
assert (W, H) == (1448, 1086), (W, H)

# ---- clean: faint specks off, and only the sun's own piece kept
a = src[..., 3].copy()
a[a < 60] = 0
n, lab, stats, _ = cv2.connectedComponentsWithStats((a > 0).astype(np.uint8), connectivity=8)
big = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
a[lab != big] = 0
src[..., 3] = a
rgb = src[..., :3]
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]

# ---- the eyes (measured on the picture): iris centre, half width, half height
IRIS = {"L": (612.0, 520.0, 44.5, 49.5), "R": (830.5, 520.0, 43.5, 49.5)}
BOX = {"L": (520, 440, 690, 600), "R": (760, 440, 930, 600)}
white = (r > 200) & (g > 195) & (b > 180) & ((r - b) < 45)
yy, xx = np.mgrid[0:H, 0:W]
base = src.copy()
layers = {}
lum = 0.3 * r + 0.59 * g + 0.11 * b
skin = (r > 200) & (g > 150) & (b < 120) & ((r - b) > 110)
for k, (cx, cy, rx, ry) in IRIS.items():
    x0, y0, x1, y1 = BOX[k]
    reg = np.zeros((H, W), bool); reg[y0:y1, x0:x1] = True
    wreg = white & reg
    # the upper lid: the top of its dark lash line is clean in every column (yellow -> dark); its thickness is measured
    # where the eye-white (or its shadow) is under it, beside the iris; the lid's lower edge = top + that thickness
    xs, tops, thick = [], [], []
    for x in range(x0, x1):
        d = np.nonzero(lum[440:540, x] < 80)[0]
        if not len(d): continue
        t = 440 + d[0]; xs.append(x); tops.append(t)
        if abs(x - cx) > rx + 4:
            run = 0
            while t + run < 560 and lum[t + run, x] < 80: run += 1
            if 6 <= run <= 30: thick.append(run)
    xs = np.array(xs); tops = np.array(tops)
    span = (xs > cx - rx - 30) & (xs < cx + rx + 30)
    pa = np.polyfit(xs[span], tops[span], 4)
    T = float(np.median(thick))
    lid = np.full(W, 1e9); xr = np.arange(int(cx - rx - 60), int(cx + rx + 60))
    lid[xr] = np.polyval(pa, xr) + T
    below = yy >= lid[None, :]
    # the opening: below the lid, not the yellow skin, the piece that holds the iris's centre
    cand = (below & ~skin & reg).astype(np.uint8)
    n_, lab_ = cv2.connectedComponents(cand, connectivity=4)
    opening = lab_ == lab_[int(cy), int(cx)]
    opening = cv2.morphologyEx(opening.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)).astype(bool) & below
    # the iris: its ellipse, and the dark pixels of its own rim joined to it (not the eye's outline, which a thin line of
    # eye-white keeps apart from it)
    ell = ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 <= 1
    near = ((xx - cx) / (rx + 8)) ** 2 + ((yy - cy) / (ry + 8)) ** 2 <= 1
    dk = ((ell | ((lum < 120) & near)) & opening).astype(np.uint8)
    n2, lab2 = cv2.connectedComponents(dk, connectivity=4)
    iris = (lab2 == lab2[int(cy), int(cx)]) | (ell & opening)
    iris = cv2.dilate(iris.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & opening
    print(k, "lid thickness", T, "lid lower edge over the iris centre", round(float(lid[int(cx)]), 1))
    # the base: the iris area inside the opening becomes eye-white, each row its own eye-white colour
    fill = iris & opening
    ys = np.nonzero(fill.any(1))[0]
    rowcol = {}
    for y in range(y0, y1):
        w_ = opening[y] & ~iris[y] & (lum[y] > 150)   # the eye-white and its shadow under the lid, beside the iris
        if w_.sum() >= 3: rowcol[y] = np.median(rgb[y][w_], 0)
    known = sorted(rowcol)
    for y in ys:
        q = min(known, key=lambda q: abs(q - y))
        base[y, fill[y], :3] = rowcol[q]
        base[y, fill[y], 3] = 255
    layers[k] = (opening, iris)

# ---- onto a square: the sun's box, centred, a small margin, 720 px
ys_, xs_ = np.nonzero(a > 0)
bx0, by0, bx1, by1 = xs_.min(), ys_.min(), xs_.max() + 1, ys_.max() + 1
side = int(max(bx1 - bx0, by1 - by0) * 1.04)
ox, oy = (bx0 + bx1) // 2 - side // 2, (by0 + by1) // 2 - side // 2
S = 720; f = S / side
def square(arr):
    can = np.zeros((side, side) + arr.shape[2:], arr.dtype)
    sx0, sy0 = max(0, ox), max(0, oy); sx1, sy1 = min(W, ox + side), min(H, oy + side)
    can[sy0 - oy:sy1 - oy, sx0 - ox:sx1 - ox] = arr[sy0:sy1, sx0:sx1]
    return can
def save_rgba(arr, name, q=92):
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGBA")
    if name.endswith(".webp"): im.save(os.path.join(OUT, name), "WEBP", quality=q, method=6)
    else: im.save(os.path.join(OUT, name), optimize=True)
big_sq = square(base)
save_rgba(np.asarray(Image.fromarray(big_sq.astype(np.uint8), "RGBA").resize((S, S), Image.LANCZOS)).astype(np.float32), "obj_sun_t1.webp")
pct = lambda v: round(v / side * 100, 3)
for k, (opening, iris) in layers.items():
    for part, mask, rgbsrc in (("eye", opening, None), ("iris", iris, src)):
        sq = square(mask.astype(np.uint8))
        yy2, xx2 = np.nonzero(sq)
        cx0, cy0, cx1, cy1 = xx2.min() - 2, yy2.min() - 2, xx2.max() + 3, yy2.max() + 3
        w_, h_ = cx1 - cx0, cy1 - cy0
        tw, th = max(1, round(w_ * f)), max(1, round(h_ * f))
        if part == "eye":
            al = (sq[cy0:cy1, cx0:cx1] * 255).astype(np.uint8)
            al = cv2.GaussianBlur(al, (3, 3), 0)
            out = np.zeros((h_, w_, 4), np.uint8); out[..., :3] = 255; out[..., 3] = al
            Image.fromarray(out, "RGBA").resize((tw, th), Image.LANCZOS).save(os.path.join(OUT, "obj_sun_t1_eye" + k + ".png"), optimize=True)
        else:
            c = square(src)[cy0:cy1, cx0:cx1].copy()
            al = (sq[cy0:cy1, cx0:cx1] * 255).astype(np.uint8)
            al = cv2.GaussianBlur(al, (3, 3), 0)
            c[..., 3] = np.minimum(c[..., 3], al)
            Image.fromarray(c.astype(np.uint8), "RGBA").resize((tw, th), Image.LANCZOS).save(os.path.join(OUT, "obj_sun_t1_iris" + k + ".webp"), "WEBP", quality=95, method=6)
        print(f"{part}{k}: left {pct(cx0)}%  top {pct(cy0)}%  width {pct(w_)}%  height {pct(h_)}%")
print("square side (source px):", side, " origin:", ox, oy)
