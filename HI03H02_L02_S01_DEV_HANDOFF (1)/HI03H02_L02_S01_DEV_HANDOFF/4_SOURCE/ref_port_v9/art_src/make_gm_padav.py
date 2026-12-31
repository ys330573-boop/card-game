# -*- coding: utf-8 -*-
"""[v9-gm-padav] the card game's stage names as the user's two logos (the user 2026-12-31: «पहला पड़ाव और दूसरा पड़ाव का जो
टेक्स्ट है … सिफ्टी जब आती है तो उसके ऊपर से आए और फिर आकर चला जाए … उसकी जगह ये वाला यूज करो … वॉइस ओवर … सीक्वेंस में»).

Sources (the user's files, copied here):
  gm_padav1_src.png  «पहला पड़ाव»  (1813x868, transparent)
  gm_padav2_src.png  «दूसरा पड़ाव» (1814x867, transparent)
Out (assets_ref/Images/): gm_padav1.webp, gm_padav2.webp - specks removed (alpha < 30, bits under 400 px), each trimmed to
  its own width, both cut to the same rows and drawn at the same scale (so «पड़ाव» is the same size in both), 600 px tall
  (the game shows them 280 px tall on its 1333x750 page, up to ~1.5x on a 1080p screen: never blown up).
usage: python -I make_gm_padav.py <art_src dir> <assets_ref/Images dir>
"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage

SRC, OUT = sys.argv[1], sys.argv[2]
H = 600

def clean(path):
    a = np.array(Image.open(path).convert("RGBA"))
    a[a[..., 3] < 30] = 0
    lab, n = ndimage.label(a[..., 3] > 0, structure=np.ones((3, 3)))
    size = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    for k, sz in enumerate(size, 1):
        if sz < 400:
            a[lab == k] = 0
    return a

ims = [clean(os.path.join(SRC, "gm_padav%d_src.png" % i)) for i in (1, 2)]
rows = [np.where(a[..., 3].any(axis=1))[0] for a in ims]
y0, y1 = min(r[0] for r in rows), max(r[-1] for r in rows) + 1
for i, a in enumerate(ims, 1):
    cols = np.where(a[..., 3].any(axis=0))[0]
    im = Image.fromarray(a[y0:y1, cols[0]:cols[-1] + 1])
    s = H / im.height
    im = im.resize((round(im.width * s), H), Image.LANCZOS)
    im.save(os.path.join(OUT, "gm_padav%d.webp" % i), "WEBP", quality=92, alpha_quality=100, method=6)
    print("gm_padav%d.webp" % i, im.size, "-> on the page %d x 280" % round(im.width * 280 / H))
