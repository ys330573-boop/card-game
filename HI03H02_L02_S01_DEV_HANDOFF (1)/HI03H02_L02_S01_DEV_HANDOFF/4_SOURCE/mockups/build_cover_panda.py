"""Builds cover_panda_mockups.html (one self-contained file) from cover_panda_template.html: the font, the start screen's
own background, Swiftee and the play button are put inside it."""
import base64, os
HERE = os.path.dirname(os.path.abspath(__file__))
BUILD = os.path.join(HERE, "..", "..", "3_BUILD_v9", "assets")
def b64(path, mime): return "data:%s;base64,%s" % (mime, base64.b64encode(open(path, "rb").read()).decode())
t = open(os.path.join(HERE, "cover_panda_template.html"), encoding="utf-8").read()
t = t.replace("/*FONT_CSS*/", open(os.path.join(BUILD, "fonts_baloo.css"), encoding="utf-8").read())
t = t.replace("/*BG*/", b64(os.path.join(BUILD, "UI", "startnew_bg_plain.webp"), "image/webp"))
t = t.replace("/*MASCOT*/", b64(os.path.join(BUILD, "UI", "new_landing_swiftee_anim.webp"), "image/webp"))
t = t.replace("/*PLAY*/", b64(os.path.join(BUILD, "UI", "btn-play-round.svg"), "image/svg+xml"))
assert "/*BG*/" not in t and "/*MASCOT*/" not in t and "/*PLAY*/" not in t
out = os.path.join(HERE, "cover_panda_mockups.html")
open(out, "w", encoding="utf-8", newline="\n").write(t)
print(out, round(len(t) / 1024), "KB")
