"""[v9-cover-panda] cuts the user's picture «Smiling Panda in a Cozy Toy House» (art_src/cover_panda_src.png, 1672 x 941,
the panda with the house in its paw behind a blue table on a cream wall) into the layers the cover's animation moves:
  cover_panda.webp       the panda with its house, on nothing (the wall made see-through), its two irises painted over
                         with the eye patch's grey (so the irises can move over it)
  cover_panda_patch.png  the two eye patches as a mask (the irises and the lids are drawn only inside them)
  cover_panda_eye.webp   one iris (the left one; the right one is alike), round, on nothing
  cover_table_l / _m / _r.webp   the table: its left end, a 16 px slice of its middle (stretched in the page) and its
                         right end; the house's and the paw's shadows and everything the panda covered are filled with the
                         table's own colour (every row of the table top is one colour across)
Run: python -I make_cover_panda.py (writes into ../assets_ref/Images)."""
import os
import numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "assets_ref", "Images")
im = np.asarray(Image.open(os.path.join(HERE, "cover_panda_src.png")).convert("RGB")).astype(np.float32)
H, W, _ = im.shape
assert (W, H) == (1672, 941), (W, H)

# ---- the wall: a smooth estimate of its colour everywhere, then what is far from it is not wall
cream = np.array([251, 232, 188], np.float32)
sure = (np.abs(im - cream).max(2) < 24).astype(np.float32)
k = (0, 0); sig = 60
num = cv2.GaussianBlur(im * sure[..., None], k, sig); den = cv2.GaussianBlur(sure, k, sig)[..., None]
wall = num / np.maximum(den, 1e-3)
d = np.abs(im - wall).max(2)
near = (d < 14).astype(np.uint8)
n, lab = cv2.connectedComponents(near, connectivity=4)
edge = set(np.unique(np.concatenate([lab[0], lab[:, 0], lab[:, -1], lab[-1]]))) - {0}
bg = np.isin(lab, list(edge))

# ---- the table: blue below its top edge (y >= 606), and the house's window (blue too) is above that
r, g, b = im[..., 0], im[..., 1], im[..., 2]
yy = np.arange(H)[:, None].repeat(W, 1)
blue = (b - r > 22) & (yy >= 606)
panda = (~bg) & (~blue)
panda[yy >= 668] = False                     # nothing of the panda lies lower than its paws
panda = cv2.morphologyEx(panda.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)).astype(bool)

# ---- the panda layer: crop, soft edge against the wall, the irises painted over
X0, Y0, X1, Y1 = 455, 135, 1160, 668
alpha = np.where(panda, 1.0, 0.0).astype(np.float32)
soft = np.clip((d - 6) / 26, 0, 1)
ring = cv2.dilate(panda.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & bg
alpha = np.where(ring, soft, alpha)
alpha = np.where(panda & bg, soft, alpha)
EYES = [(810, 332, 41, 41), (975, 361, 41, 44)]     # centre x, y and half-width, half-height of each iris with its rim
ER = 38                                               # the iris sprite's radius (the left iris)
rgb = im.copy()
yv, xv = np.ogrid[:H, :W]
for (cx, cy, ax, ay) in EYES:
    rr = np.sqrt(((xv - cx) / ax) ** 2 + ((yv - cy) / ay) ** 2)
    band = (rr > 1.06) & (rr < 1.2)                   # the patch's grey just outside the rim
    grey = np.median(im[band], axis=0)
    rgb[rr <= 1.0] = grey
    edge = (rr > 1.0) & (rr < 1.06)                   # a soft seam
    t = ((rr - 1.0) / .06)[edge][:, None]
    rgb[edge] = grey * (1 - t) + im[edge] * t
    # what is left of the rim's white crescent and its black line just outside: anything off the grey, close by
    near = (rr <= 1.16) & (np.abs(im - grey).max(2) > 14) & (im.mean(2) < 235)
    rgb[near] = grey
    GREY = grey
ex, ey = EYES[0][:2]; R = ER + 3
eye = im[ey - R:ey + R + 1, ex - R:ex + R + 1].copy()
eh = eye.shape[0]; c = (eh - 1) / 2
yv2, xv2 = np.ogrid[:eh, :eh]; er = np.sqrt((xv2 - c) ** 2 + (yv2 - c) ** 2)
ea = np.clip(ER + 2 - er, 0, 1)
Image.fromarray(np.dstack([eye, ea * 255]).astype(np.uint8), "RGBA").save(os.path.join(OUT, "cover_panda_eye.webp"), quality=92, method=6)
# the two eye patches (the dark fur round each eye), for the irises and the lids to stay inside: a mask, white on nothing
dark = (im.mean(2) < 110).astype(np.uint8)
n2, lab2 = cv2.connectedComponents(dark, connectivity=8)
pm = np.zeros((H, W), np.uint8)
for (cx, cy, ax, ay) in EYES:
    rr = np.sqrt(((xv - cx) / ax) ** 2 + ((yv - cy) / ay) ** 2)
    ls = lab2[(rr > 1.08) & (rr < 1.3)]; ls = ls[ls > 0]              # the patch: the commonest dark piece round the rim
    pm |= (lab2 == np.bincount(ls).argmax()).astype(np.uint8)
cnts, _ = cv2.findContours(pm, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
pm = np.zeros_like(pm); cv2.drawContours(pm, cnts, -1, 1, -1)    # holes (the iris, its shine) filled
pm = cv2.erode(pm, np.ones((5, 5), np.uint8))
pmf = cv2.GaussianBlur(pm.astype(np.float32), (5, 5), 0)[Y0:Y1, X0:X1]
mk = np.dstack([np.full(pmf.shape + (3,), 255, np.float32), pmf * 255]).astype(np.uint8)
Image.fromarray(mk, "RGBA").save(os.path.join(OUT, "cover_panda_patch.png"), optimize=True)
print("patch mask px", int(pm.sum()), "contours", len(cnts))
pa = np.dstack([rgb, alpha * 255])[Y0:Y1, X0:X1]
Image.fromarray(pa.clip(0, 255).astype(np.uint8), "RGBA").save(os.path.join(OUT, "cover_panda.webp"), quality=90, method=6)

# ---- the table layer: rows 600 .. 941; in x 150 .. 1520 every row is one colour (its median over clean columns)
T0 = 600
tab = im[T0:].copy(); ta = (~bg[T0:] & (blue[T0:] | (yy[T0:] >= 668))).astype(np.float32)
clean = np.r_[260:430, 1180:1400]
for i in range(tab.shape[0]):
    m = ta[i, clean] > .5
    if m.mean() > .5:
        med = np.median(tab[i, clean][m], axis=0)
        orig = tab[i, 150:1520].copy()
        w = np.ones(1370, np.float32)                                   # 1 = the row's colour; it fades into the
        w[:80] = np.linspace(0, 1, 80); w[-80:] = np.linspace(1, 0, 80)  # drawn ends over 80 px each side (no seam)
        tab[i, 150:1520] = orig * (1 - w[:, None]) + med * w[:, None]; ta[i, 150:1520] = 1
    else:
        ta[i, 150:1520] = 0
ta = cv2.GaussianBlur(ta, (3, 3), 0)
T = np.dstack([tab, ta * 255]).clip(0, 255).astype(np.uint8)
CAP = 260
Image.fromarray(T[:, :CAP], "RGBA").save(os.path.join(OUT, "cover_table_l.webp"), quality=92, method=6)
Image.fromarray(T[:, 700:716], "RGBA").save(os.path.join(OUT, "cover_table_m.webp"), quality=92, method=6)
Image.fromarray(T[:, W - CAP:], "RGBA").save(os.path.join(OUT, "cover_table_r.webp"), quality=92, method=6)
print("eye grey", [int(v) for v in GREY], "panda", pa.shape[1], "x", pa.shape[0], "table", T.shape[1], "x", T.shape[0])
