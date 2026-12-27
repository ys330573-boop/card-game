"""Builds card_front_mockups.html (one self-contained file) from card_front_template.html:
the font, the peach table, the v9 card style, the pattern pictures and seven card pictures are put inside it."""
import base64, io, os, urllib.parse
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, "..", "..", "3_BUILD_v9", "assets")
LAYER = os.path.join(HERE, "..", "ref_port_v9", "layer")
def b64(data, mime): return "data:%s;base64,%s" % (mime, base64.b64encode(data).decode())
def svg(s): return "data:image/svg+xml," + urllib.parse.quote(s, safe=" =:/'(),.-")
def pic(name):
    im = Image.open(os.path.join(BUILD, "Images", name + ".png")).convert("RGBA"); im.thumbnail((520, 520))
    b = io.BytesIO(); im.save(b, "WEBP", quality=86, method=6); return b64(b.getvalue(), "image/webp")
STAR = "M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z"
def sparks(fill, op):
    st = [(18, 22, .9), (112, 14, .6), (70, 64, .45), (128, 96, .8), (30, 116, .55), (92, 128, .4)]
    g = "".join("<path d='%s' transform='translate(%s %s) scale(%s)' fill='%s' fill-opacity='%s'/>" % (STAR, x, y, s, fill, op) for x, y, s in st)
    return svg("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 150 150'>%s</svg>" % g)
CLOUD = "M20 60a16 16 0 0 1 14-22a22 22 0 0 1 40-6a18 18 0 0 1 28 12a14 14 0 0 1-2 28H30a14 14 0 0 1-10-12Z"
clouds = svg("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 190 190'>"
             "<path d='%s' fill='#fff' fill-opacity='.28'/>"
             "<path d='%s' transform='translate(84 96) scale(.9)' fill='#fff' fill-opacity='.22'/></svg>" % (CLOUD, CLOUD))
star = svg("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='%s' fill='#FFC23D'/></svg>" % STAR)
t = open(os.path.join(HERE, "card_front_template.html"), encoding="utf-8").read()
t = t.replace("/*FONT_CSS*/", open(os.path.join(BUILD, "fonts_baloo.css"), encoding="utf-8").read())
t = t.replace("/*CARD_CSS*/", open(os.path.join(LAYER, "game_cards_v9.css"), encoding="utf-8").read())
t = t.replace("/*BG*/", b64(open(os.path.join(BUILD, "Images", "bg_peach_table.webp"), "rb").read(), "image/webp"))
t = t.replace("/*CLOUDS*/", clouds).replace("/*SPARKS*/", sparks("#A9A2E0", .75)).replace("/*SPARKS_W*/", sparks("#fff", .9)).replace("/*STAR*/", star)
for k in ("maa", "dharti", "parvat", "khaana", "chidiya", "darwaza", "samudra"):
    t = t.replace("/*PIC_%s*/" % k, pic("obj_" + k))
assert "/*" + "PIC_" not in t and "/*CLOUDS" not in t
out = os.path.join(HERE, "card_front_mockups.html")
open(out, "w", encoding="utf-8", newline="\n").write(t)
print(out, round(len(t) / 1024), "KB")
