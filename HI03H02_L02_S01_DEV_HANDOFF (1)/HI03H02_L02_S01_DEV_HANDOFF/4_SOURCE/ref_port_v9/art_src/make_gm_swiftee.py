# -*- coding: utf-8 -*-
"""[v9-gm-swiftee] the card game's cover and stage transitions (the user 2026-12-31): Swiftee on her skateboard.

Sources (the user's files, copied here):
  gm_sw_ride_src.gif   36 frames, 90 ms, 550x650  - riding / waving on the board (loops)
  gm_sw_trick_src.gif  25 frames, 40 ms, 352x470  - an ollie-flip, ending where it started
  gm_cover_title_src.png  the wordmark «आइए, खेलना सीखें!» (1813x868)
  gm_cover_room_src.png   the cover's background, a blue room with a wooden floor (1672x941; the user 2026-12-31)
Out (assets_ref/Images/):
  gm_sw_ride.webp, gm_sw_trick.webp  one grid sheet each; every frame is the same box (FW x FH) with the skateboard at the
      same place and the same size in both (the trick GIF is drawn smaller, so it is scaled up by the boards' widths), so the
      game can swap ride <-> trick without a jump.
      [v9-gm-room] (the user 2026-12-31: the flip looked pixelated / glitchy): the GIFs' cut-out edge is one row of dark
      matte dots and a hard (on/off) alpha. Each frame loses that row, its colours are carried out under the edge, and the
      alpha is resampled smooth; the sheets are drawn at R = 1.5x the page's size (the page is shown up to ~1.5x on a
      1080p screen, so it is never blown up), and every frame has a GAP of clear pixels round it (no sliver of the next
      frame at its edge). The box is 6 px taller at the bottom: three landing frames of the flip touched it.
      The game's numbers (game_swiftee_v9.js): frame FW x FH, pitch PX x PY, anchor AX, AY, in page px.
  gm_cover_room.webp    the room, as is (WebP)
  gm_cover_title.webp   the wordmark, specks around it removed (alpha < 30, bits under 400 px), trimmed, 1400 px wide
usage: python -I make_gm_swiftee.py <art_src dir> <assets_ref/Images dir>
"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage

SRC, OUT = sys.argv[1], sys.argv[2]
K = 0.56                                   # page px per ride-GIF px
R = 1.5                                    # sheet px per page px
BOX = (-330, -745, 280, 15)                # frame box around the board's centre-bottom, in ride-GIF px (x0, y0, x1, y1)
FW, FH = round((BOX[2] - BOX[0]) * K), round((BOX[3] - BOX[1]) * K)       # the frame, page px
GAP = 4                                                                    # clear page px after each frame
CW, CH = round(FW * R), round(FH * R)                                     # the frame, sheet px
PWs, PHs = round((FW + GAP) * R), round((FH + GAP) * R)                   # the pitch, sheet px


def frames(path):
    im = Image.open(path); out = []
    for i in range(im.n_frames):
        im.seek(i); out.append(im.convert("RGBA"))
    return out


def board(fr):
    """the purple deck: x0, x1, wheels' bottom y"""
    a = np.array(fr).astype(int)
    al = a[..., 3] > 0
    pur = (a[..., 2] > 150) & (a[..., 0] > 90) & (a[..., 1] < 90) & al
    ys, xs = np.nonzero(pur)
    return xs.min(), xs.max(), np.nonzero(al)[0].max()


def clean(f, s):
    """[v9-gm-room] a GIF frame, scaled by s, with a soft clean edge (see the top)"""
    a = np.array(f)
    m = ndimage.binary_erosion(a[..., 3] > 127, structure=np.ones((3, 3)))        # drop the dark matte row
    m = ndimage.binary_opening(m, structure=np.ones((2, 2)))                        # and lone specks
    idx = ndimage.distance_transform_edt(~m, return_distances=False, return_indices=True)
    rgb = a[..., :3][idx[0], idx[1]]                                               # colours carried out under the edge
    size = (round(f.width * s), round(f.height * s))
    rgb = Image.fromarray(rgb.astype(np.uint8)).resize(size, Image.LANCZOS)
    al = Image.fromarray((m * 255).astype(np.uint8)).resize(size, Image.BICUBIC)
    al = ndimage.gaussian_filter(np.array(al).astype(float), 0.35 * max(1.0, s))
    al = np.clip((al - 128) * 1.25 + 128, 0, 255).astype(np.uint8)                 # smooth, not blurred
    out = rgb.convert("RGBA"); out.putalpha(Image.fromarray(al))
    return out


def sheet(path, cols, name, ref_w):
    fr = frames(path)
    x0, x1, yb = board(fr[0])
    s = ref_w / (x1 - x0) * K * R           # this GIF's px -> sheet px
    cx = (x0 + x1) / 2
    rows = (len(fr) + cols - 1) // cols
    sh = Image.new("RGBA", (PWs * cols, PHs * rows), (0, 0, 0, 0))
    for i, f in enumerate(fr):
        g = clean(f, s)
        # the board's centre-bottom goes to (-BOX[0], -BOX[1]) * K * R in the frame
        ox, oy = round(-BOX[0] * K * R - cx * s), round(-BOX[1] * K * R - yb * s)
        cell = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
        cell.alpha_composite(g, (max(ox, 0), max(oy, 0)), (max(-ox, 0), max(-oy, 0)))
        sh.paste(cell, ((i % cols) * PWs, (i // cols) * PHs))
    sh.save(os.path.join(OUT, name), "WEBP", quality=88, alpha_quality=100, method=6)
    print(name, sh.size, "frames", len(fr), "scale %.3f" % s)


ride = frames(os.path.join(SRC, "gm_sw_ride_src.gif"))
rx0, rx1, _ = board(ride[0])
sheet(os.path.join(SRC, "gm_sw_ride_src.gif"), 6, "gm_sw_ride.webp", rx1 - rx0)
sheet(os.path.join(SRC, "gm_sw_trick_src.gif"), 5, "gm_sw_trick.webp", rx1 - rx0)
print("game_swiftee_v9.js: FW %d FH %d PX %.3f PY %.3f AX %.1f AY %.1f" % (FW, FH, PWs / R, PHs / R, -BOX[0] * K, -BOX[1] * K))

wm = np.array(Image.open(os.path.join(SRC, "gm_cover_title_src.png")).convert("RGBA"))
wm[wm[..., 3] < 30] = 0
lab, n = ndimage.label(wm[..., 3] > 0, structure=np.ones((3, 3)))
size = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
for k, sz in enumerate(size, 1):
    if sz < 400:
        wm[lab == k] = 0
im = Image.fromarray(wm)
im = im.crop(im.getbbox())
im = im.resize((1400, round(im.height * 1400 / im.width)), Image.LANCZOS)
im.save(os.path.join(OUT, "gm_cover_title.webp"), "WEBP", quality=92, alpha_quality=100, method=6)
print("gm_cover_title.webp", im.size)

# [v9-gm-room] the cover's room, as is
Image.open(os.path.join(SRC, "gm_cover_room_src.png")).convert("RGB").save(os.path.join(OUT, "gm_cover_room.webp"), "WEBP", quality=90, method=6)
print("gm_cover_room.webp")
