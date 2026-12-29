# G2 «दोस्त»: the user's "Two schoolboys high-five" sprite sheet (4 x 2 frames) -> one clean strip, every frame aligned
# on the boys' feet. python -I make_highfive.py <sheet.png> <out dir>
import sys; sys.stdout.reconfigure(encoding='utf-8')
import numpy as np
from PIL import Image
from scipy import ndimage
SRC, OUT = sys.argv[1], sys.argv[2]
im = np.array(Image.open(SRC).convert('RGBA'))
H, W = im.shape[:2]; cw, ch = W/4, H/2
frames = []
for r in range(2):
    for c in range(4):
        f = im[round(r*ch):round((r+1)*ch), round(c*cw):round((c+1)*cw)].copy()
        lab, n = ndimage.label(f[...,3] >= 200)                       # the boys: solid shapes
        sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n+1))
        core = np.isin(lab, [i+1 for i, s in enumerate(sizes) if s > 3000])
        keep = (f[...,3] >= 16) & ndimage.binary_dilation(core, iterations=3)   # + their soft edges; the red/yellow haze goes
        f[~keep] = 0
        ys, xs = np.nonzero(f[...,3])
        bot = ys.max(); feet = xs[ys > bot - 30]
        frames.append((f, ys.min(), bot, xs.min(), xs.max(), (feet.min() + feet.max())/2))
        print('frame', len(frames)-1, 'h', bot - ys.min(), 'w', xs.max() - xs.min(), 'feet cx %.0f' % frames[-1][5])
up = max(b - t for _, t, b, *_ in frames); half = max(max(cx - l, r - cx) for *_, l, r, cx in frames)
FW, FH = int(2*half) + 12, up + 10
FW += FW % 2
N = len(frames)
sheet = Image.new('RGBA', (FW*N, FH), (0,0,0,0))
for i, (f, t, b, l, r, cx) in enumerate(frames):
    sheet.alpha_composite(Image.fromarray(f), (int(i*FW + FW/2 - cx), int(FH - 4 - b)))
# 256 colours (1.25 MB -> about 230 KB, looks the same); the page's picture is cut from this same strip, so frame 0 matches
sheet = sheet.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG)
sheet.save(OUT + '/obj_dost_highfive_strip.png', optimize=True)
sheet = sheet.convert('RGBA')
sheet.crop((0, 0, FW, FH)).save(OUT + '/obj_dost_highfive.png', optimize=True)
gif = []
for i in list(range(N)):
    fr = Image.new('RGBA', (FW, FH), (240,246,252,255)); fr.alpha_composite(sheet.crop((i*FW, 0, (i+1)*FW, FH))); gif.append(fr.convert('P'))
gif[0].save(OUT + '/preview_highfive.gif', save_all=True, append_images=gif[1:], duration=180, loop=0)
print('frame', FW, FH, 'strip', sheet.size)
