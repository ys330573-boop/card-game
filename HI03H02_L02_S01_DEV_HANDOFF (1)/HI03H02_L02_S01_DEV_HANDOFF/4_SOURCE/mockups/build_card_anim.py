"""Builds card_anim_mockups.html (one self-contained file) from card_anim_template.html:
the font, the peach table, the v9 card style and four card pictures are put inside it."""
import base64, io, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, "..", "..", "3_BUILD_v9", "assets")
LAYER = os.path.join(HERE, "..", "ref_port_v9", "layer")
def b64(data, mime): return "data:%s;base64,%s" % (mime, base64.b64encode(data).decode())
def pic(name):
    im = Image.open(os.path.join(BUILD, "Images", name + ".png")).convert("RGBA"); im.thumbnail((520, 520))
    b = io.BytesIO(); im.save(b, "WEBP", quality=86, method=6); return b64(b.getvalue(), "image/webp")
t = open(os.path.join(HERE, "card_anim_template.html"), encoding="utf-8").read()
t = t.replace("/*FONT_CSS*/", open(os.path.join(BUILD, "fonts_baloo.css"), encoding="utf-8").read())
t = t.replace("/*CARD_CSS*/", open(os.path.join(LAYER, "game_cards_v9.css"), encoding="utf-8").read())
t = t.replace("/*BG*/", b64(open(os.path.join(BUILD, "Images", "bg_peach_table.webp"), "rb").read(), "image/webp"))
for k, f in (("maa", "obj_maa"), ("dharti", "obj_dharti"), ("parvat", "obj_parvat"), ("khaana", "obj_khaana")):
    t = t.replace("/*PIC_%s*/" % k, pic(f))
assert "/*" + "PIC_" not in t
out = os.path.join(HERE, "card_anim_mockups.html")
open(out, "w", encoding="utf-8", newline="\n").write(t)
print(out, round(len(t) / 1024), "KB")
