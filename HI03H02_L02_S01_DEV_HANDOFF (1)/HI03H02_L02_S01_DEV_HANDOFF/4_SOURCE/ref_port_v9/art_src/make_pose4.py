# [v9-pose4] G5, G9, G4 from the user's 2 x 2 pose sheets (2026-12-30, «इन सबको एनिमेशन में डाल दो … लास्ट वाले फ्रेम पे रुक
# जाए»): sonu_khush_sheet4_src.png (Sonu jumps for joy), sher_gussa_sheet4_src.png (the lion growls), chooha_dar_sheet4_src.png
# (the mouse is scared). The cells are in play order (left to right, top to bottom). Each cell: the faint haze (alpha < 30)
# and any speck left after it are cleared. The lion's and the mouse's cells already share one ground line and one centre, so
# they keep their cell places; Sonu's right-hand cells sit about 40 px to the left, so each of his frames is set by the middle
# of his yellow shirt, and his last frame (standing) by its feet on the first frame's ground. All frames share one box.
# Out, per sheet: obj_<name>_strip.png (the frames in a row), obj_<name>.png (frame 0: the page's picture from the start) and
# obj_<name>_end.png (the last frame: the picture stays on it once the animation is done).
#   python -I make_pose4.py <art_src dir> <assets_ref/Images dir> [preview dir]
# also: the last frames of D1's and G2's strips (obj_aag_fire_end.png, obj_dost_highfive_end.png), for the same stop.
import sys; sys.stdout.reconfigure(encoding='utf-8')
import numpy as np
from PIL import Image
from scipy import ndimage
SRC, OUT = sys.argv[1], sys.argv[2]
PREV = sys.argv[3] if len(sys.argv) > 3 else None
SHEETS = [("sonu_khush", "shirt"), ("sher_gussa", None), ("chooha_dar", None)]

def clean(f):
    f = f.copy(); f[f[..., 3] < 30] = 0
    lab, n = ndimage.label(f[..., 3] > 0, structure=np.ones((3, 3)))
    if n > 1:
        sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
        keep = np.zeros(n + 1, bool); keep[1:] = sizes >= 400; keep[int(np.argmax(sizes)) + 1] = True
        f[~keep[lab]] = 0
    return f

for name, align in SHEETS:
    im = np.array(Image.open(f"{SRC}/{name}_sheet4_src.png").convert("RGBA"))
    H, W = im.shape[:2]; cw, ch = W // 2, H // 2
    cells = [clean(im[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw]) for r in range(2) for c in range(2)]
    shift = [(0, 0)] * 4
    if align == "shirt":
        cx = []
        for f in cells:
            R, G, B, A = (f[..., i].astype(int) for i in range(4))
            ys, xs = np.nonzero((A >= 30) & (R > 200) & (G > 170) & (B < 90))
            cx.append(xs.mean())
        tx = cx[0]
        bot = [np.nonzero(f[..., 3])[0].max() for f in cells]
        shift = [(int(round(tx - cx[i])), 0) for i in range(4)]
        shift[3] = (shift[3][0], int(bot[0] - bot[3]))          # standing again: feet on the first frame's ground
    boxes = []
    for f, (dx, dy) in zip(cells, shift):
        ys, xs = np.nonzero(f[..., 3]); boxes.append((xs.min() + dx, ys.min() + dy, xs.max() + dx, ys.max() + dy))
    x0 = min(b[0] for b in boxes) - 8; y0 = min(b[1] for b in boxes) - 8
    x1 = max(b[2] for b in boxes) + 9; y1 = max(b[3] for b in boxes) + 9
    FW, FH = x1 - x0, y1 - y0; FW += FW % 2; FH += FH % 2
    sheet = Image.new("RGBA", (FW * 4, FH), (0, 0, 0, 0))
    for i, (f, (dx, dy)) in enumerate(zip(cells, shift)):
        sheet.alpha_composite(Image.fromarray(f), (i * FW + dx - x0, dy - y0))
    sheet.save(f"{OUT}/obj_{name}_strip.png", optimize=True)
    sheet.crop((0, 0, FW, FH)).save(f"{OUT}/obj_{name}.png", optimize=True)
    sheet.crop((3 * FW, 0, 4 * FW, FH)).save(f"{OUT}/obj_{name}_end.png", optimize=True)
    print(name, "shift", shift, "frame", FW, FH, "strip", sheet.size)
    if PREV:
        row = Image.new("RGBA", sheet.size, (255, 240, 222, 255)); row.alpha_composite(sheet); row.convert("RGB").save(f"{PREV}/{name}_row.png")
        gif = []
        for i in [0, 1, 2, 3, 0, 1, 2, 3]:
            fr = Image.new("RGBA", (FW, FH), (255, 240, 222, 255)); fr.alpha_composite(sheet.crop((i * FW, 0, (i + 1) * FW, FH))); gif.append(fr.convert("RGB"))
        gif[0].save(f"{PREV}/{name}.gif", save_all=True, append_images=gif[1:], duration=[360] * 7 + [1500], loop=0)

for strip, n, last, out in [("obj_aag_fire_strip.png", 6, 5, "obj_aag_fire_end.png"), ("obj_dost_highfive_strip.png", 8, 7, "obj_dost_highfive_end.png")]:
    s = Image.open(f"{OUT}/{strip}").convert("RGBA"); fw = s.width // n
    s.crop((last * fw, 0, (last + 1) * fw, s.height)).save(f"{OUT}/{out}", optimize=True)
    print(out, (fw, s.height))
