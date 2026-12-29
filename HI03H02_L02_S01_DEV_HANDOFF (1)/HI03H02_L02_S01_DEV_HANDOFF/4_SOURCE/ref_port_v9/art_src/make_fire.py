import sys; sys.stdout.reconfigure(encoding='utf-8')
import numpy as np
from PIL import Image
from scipy import ndimage
SRC, OUT = sys.argv[1], sys.argv[2]
im = np.array(Image.open(SRC).convert('RGBA'))
H, W = im.shape[:2]; cw, ch = W/4, H/4
frames=[]
for r in range(4):
    for c in range(4):
        x0,x1,y0,y1 = round(c*cw), round((c+1)*cw), round(r*ch), round((r+1)*ch)
        f = im[y0:y1, x0:x1].copy()
        f[f[...,3] < 48] = 0                              # the faint red specks
        lab, n = ndimage.label(f[...,3] > 0)
        sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n+1))
        keep = 1 + int(np.argmax(sizes))
        f[lab != keep] = 0                                 # only the fire and its logs
        ys, xs = np.nonzero(f[...,3])
        bot = ys.max(); logs = xs[ys > bot - 40]           # the logs: the bottom band
        frames.append((f, ys.min(), bot, xs.min(), xs.max(), (logs.min()+logs.max())/2))
# one frame size for all, aligned on the logs (bottom centre) so the logs stay still
up = max(b - t for _, t, b, *_ in frames); half = max(max(cx - l, r - cx) for *_, l, r, cx in frames)
FW, FH = int(2*half) + 12, up + 10
FW += FW % 2
sheet = Image.new('RGBA', (FW*16, FH), (0,0,0,0))
for i,(f,t,b,l,r,cx) in enumerate(frames):
    fi = Image.fromarray(f)
    sheet.alpha_composite(fi, (int(i*FW + FW/2 - cx), int(FH - 4 - b)))
# the smoothest loop through the 16 frames (the sheet's own order jumps): a 2-opt tour on the mean pixel difference
F=[np.array(sheet.crop((i*FW,0,(i+1)*FW,FH))).astype(float) for i in range(16)]
M=np.array([[np.abs(F[i]-F[j]).mean() for j in range(16)] for i in range(16)])
tour=list(range(16)); cost=lambda t: sum(M[t[i],t[(i+1)%16]] for i in range(16))
better=True
while better:
    better=False
    for i in range(1,15):
        for j in range(i+1,16):
            t=tour[:i]+tour[i:j+1][::-1]+tour[j+1:]
            if cost(t) < cost(tour)-1e-9: tour=t; better=True
print('order', tour, 'loop cost %.1f -> %.1f' % (cost(list(range(16))), cost(tour)))
ordered = Image.new('RGBA', sheet.size, (0,0,0,0))
for k,i in enumerate(tour): ordered.alpha_composite(sheet.crop((i*FW,0,(i+1)*FW,FH)), (k*FW,0))
sheet = ordered
sheet.save(OUT + '/obj_aag_fire_strip.png', optimize=True)
sheet.crop((0,0,FW,FH)).save(OUT + '/obj_aag_campfire.png', optimize=True)
# a preview gif to look at
gif=[]; 
for i in range(16):
    fr = Image.new('RGBA',(FW,FH),(240,246,252,255)); fr.alpha_composite(sheet.crop((i*FW,0,(i+1)*FW,FH))); gif.append(fr.convert('P'))
gif[0].save(OUT+'/preview.gif', save_all=True, append_images=gif[1:], duration=80, loop=0)
print('frame', FW, FH, 'strip', sheet.size)
