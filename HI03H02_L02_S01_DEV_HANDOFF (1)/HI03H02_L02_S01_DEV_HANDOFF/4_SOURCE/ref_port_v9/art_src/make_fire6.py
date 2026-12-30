# D1's campfire from the user's «Six-Frame Looping Campfire Sprite Sheet.png» (2026-12-30; was the 16-frame sheet, make_fire.py).
# The sheet is 3 x 2 cells, in loop order (cut per column in the empty band between its two fires). Each cell: the faint red haze round the flames (alpha < 30) and the few specks left
# after it are cleared; the fire, its logs, its stones, its pebbles and its sparks are kept. Every frame gets one size and the
# stone ring's bottom centre at one place, so the stones and logs stay still while the flames move.
# python -I make_fire6.py campfire_sheet6_src.png ../assets_ref/Images [preview dir]
import sys; sys.stdout.reconfigure(encoding='utf-8')
import numpy as np
from PIL import Image
from scipy import ndimage
SRC, OUT = sys.argv[1], sys.argv[2]
PREV = sys.argv[3] if len(sys.argv) > 3 else None
im = np.array(Image.open(SRC).convert('RGBA'))
H, W = im.shape[:2]; COLS, ROWS = 3, 2; cw, ch = W/COLS, H/ROWS
clear = im[..., 3] >= 30
def split(c):
    # the top fires' flames reach above the grid line in places, so each column is cut in the middle of the empty band
    # between its two campfires, not on the grid line
    x0, x1 = round(c*cw), round((c+1)*cw); rows = clear[:, x0:x1].sum(1)
    runs, s = [], None
    for y in range(int(ch*0.65), int(ch*1.4)):
        if rows[y] == 0 and s is None: s = y
        if rows[y] != 0 and s is not None: runs.append((s, y)); s = None
    a, b = max(runs, key=lambda q: q[1] - q[0]); return (a + b)//2
frames = []
for r in range(ROWS):
    for c in range(COLS):
        cut = split(c)
        x0, x1 = round(c*cw), round((c+1)*cw); y0, y1 = (0, cut) if r == 0 else (cut, H)
        f = im[y0:y1, x0:x1].copy()
        f[f[..., 3] < 30] = 0                                    # the red haze
        lab, n = ndimage.label(f[..., 3] > 0, structure=np.ones((3, 3)))
        sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n+1))
        big = int(np.argmax(sizes)) + 1
        keep = np.zeros(n+1, bool); keep[1:] = sizes >= 12; keep[big] = True
        mean_a = ndimage.mean(f[..., 3], lab, range(1, n+1))
        keep[1:] &= (mean_a >= 120) | (np.arange(1, n+1) == big)  # a spark or a pebble is solid; haze left-overs are not
        f[~keep[lab]] = 0
        ys, xs = np.nonzero(f[..., 3])
        bot = ys.max(); ring = xs[ys > bot - 60]                 # the stone ring: the bottom band
        frames.append((f, ys.min(), bot, xs.min(), xs.max(), (ring.min() + ring.max())/2))
        print('cell', r, c, 'kept', len([k for k in keep[1:] if k]), 'of', n, 'box', xs.min(), ys.min(), xs.max(), bot)
N = len(frames)
up = max(b - t for _, t, b, *_ in frames); half = max(max(cx - l, r - cx) for *_, l, r, cx in frames)
FW, FH = int(2*half) + 12, up + 10
FW += FW % 2
sheet = Image.new('RGBA', (FW*N, FH), (0, 0, 0, 0))
for i, (f, t, b, l, r, cx) in enumerate(frames):
    sheet.alpha_composite(Image.fromarray(f), (int(round(i*FW + FW/2 - cx)), int(FH - 5 - b)))
F = [np.array(sheet.crop((i*FW, 0, (i+1)*FW, FH))).astype(float) for i in range(N)]
print('step differences (the loop, in the sheet order):', [round(np.abs(F[i] - F[(i+1) % N]).mean(), 1) for i in range(N)])
sheet.save(OUT + '/obj_aag_fire_strip.png', optimize=True)
sheet.crop((0, 0, FW, FH)).save(OUT + '/obj_aag_campfire.png', optimize=True)
if PREV:
    gif = []
    for i in range(N):
        fr = Image.new('RGBA', (FW, FH), (255, 255, 255, 255)); fr.alpha_composite(sheet.crop((i*FW, 0, (i+1)*FW, FH))); gif.append(fr.convert('RGB'))
    gif[0].save(PREV + '/preview.gif', save_all=True, append_images=gif[1:], duration=130, loop=0)
    row = Image.new('RGB', (FW*N, FH), (255, 255, 255)); [row.paste(g, (i*FW, 0)) for i, g in enumerate(gif)]; row.save(PREV + '/strip_white.png')
    dk = Image.new('RGBA', (FW*N, FH), (40, 40, 60, 255)); dk.alpha_composite(sheet); dk.convert('RGB').save(PREV + '/strip_dark.png')
print('frames', N, 'frame', FW, FH, 'strip', sheet.size)
