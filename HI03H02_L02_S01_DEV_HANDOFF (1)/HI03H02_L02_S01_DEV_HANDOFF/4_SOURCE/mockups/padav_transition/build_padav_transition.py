# builds the five artboards + canvas.json of the «पड़ाव ट्रांज़िशन» canvas
import json, os, sys, datetime
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "project")
BG = "/_blob/ec9ad2dfd824cd48fcce08e1b808b030"
PIC = {"phool": "/_blob/7ed8dcf59797993a570e73ff0f573c46", "chaand": "/_blob/938c393d01aee1e2f7059130081dbb1f",
       "subah": "/_blob/c344b57d1f956c369554d4b23df0e8ff"}
SW = "/_blob/522283432576aaba1ab6749e44ca4796"
T = 11.0
def p(s): return "%.2f%%" % (s / T * 100)
FONT = "'Baloo 2', system-ui, sans-serif"
OLD = [("phool", "फूल", "#E3F5D7"), ("chaand", "चंद्रमा", "#D9EEFD"), ("subah", "सुबह", "#FFEACD"),
       ("phool", "पुष्प", "#FCE3F4"), ("subah", "सवेरा", "#E3F5D7"), ("chaand", "चाँद", "#D9EEFD")]
OLDPOS = [(101.5 + c * 390, 40 + r * 350) for r in range(2) for c in range(3)]      # the game's 6-card grid (350 x 320)
NEWPOS = [(21.5 + c * 330, 40 + r * 348) for r in range(2) for c in range(4)]        # the game's 8-card grid (300 x 322)
CX, CY = 666, 375

def old_card(i, anim, extra_vars="", inner_extra=""):
    (k, w, cl), (x, y) = OLD[i], OLDPOS[i]
    return (f'<div style="position: absolute; left: {x}px; top: {y}px; width: 350px; height: 320px; opacity: 0; {extra_vars} animation: {anim}">'
            f'{inner_extra}'
            f'<div style="position: absolute; inset: 0; box-sizing: border-box; background: #FFFFFF; border: 5px solid #3DBE62; border-radius: 24px; padding: 12px; display: flex; flex-direction: column; box-shadow: 0 6px 0 #3DBE62, 0 12px 22px rgba(120,70,30,.18)">'
            f'<div style="flex: 1 1 auto; min-height: 0; background: {cl}; border-radius: 18px; display: flex; align-items: center; justify-content: center; padding: 10px">'
            f'<img src="{PIC[k]}" alt="" style="max-width: 100%; max-height: 100%; object-fit: contain"></div>'
            f'<div style="text-align: center; font-size: 56px; font-weight: 800; line-height: 1; padding-top: 12px; color: #1E7A3C">{w}</div></div></div>')

def new_card(i, anim, extra_vars="", inner_extra=""):
    x, y = NEWPOS[i]
    return (f'<div style="position: absolute; left: {x}px; top: {y}px; width: 300px; height: 322px; {extra_vars} animation: {anim}">'
            f'{inner_extra}'
            f'<div style="position: absolute; inset: 0; background: #FFFFFF; border-radius: 24px; box-shadow: 0 12px 24px rgba(120,70,30,.22)">'
            f'<div style="position: absolute; inset: 16px; border-radius: 58px 14px 58px 14px; background: linear-gradient(160deg, #62B3F6, #2E7BEA); display: flex; align-items: center; justify-content: center; color: #FFFFFF; font-size: 120px; font-weight: 800; line-height: 1; padding-top: 14px; box-sizing: border-box">?</div></div></div>')

def pill():
    star = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 1.5l2.6 7.1 7.4.3-5.8 4.6 2 7.2L12 16.6 5.8 20.7l2-7.2L2 8.9l7.4-.3z" fill="#FFFFFF" stroke="#C9D6E6" stroke-width="1.5"></path></svg>'
    one = lambda txt, a, op: (f'<div style="position: absolute; right: 18px; top: 16px; display: flex; gap: 10px; opacity: {op}; animation: {a}">'
          f'<div style="height: 54px; padding: 8px 22px 0; box-sizing: border-box; border-radius: 27px; background: #1F3B63; color: #FFFFFF; font-size: 28px; font-weight: 800">{txt}</div>'
          f'<div style="height: 54px; padding: 0 16px; box-sizing: border-box; border-radius: 27px; background: #FFFFFF; display: flex; align-items: center; gap: 4px; box-shadow: 0 4px 12px rgba(30,60,110,.14)">{star}{star}{star}</div></div>')
    return one("पड़ाव 1/2", f"pillA {T}s infinite", 0) + one("पड़ाव 2/2", f"pillB {T}s infinite", 1)

BASE_KF = (f"@keyframes pillA{{0%,{p(4.6)}{{opacity:1}}{p(5.0)},100%{{opacity:0}}}}\n"
           f"@keyframes pillB{{0%,{p(4.6)}{{opacity:0}}{p(5.0)},100%{{opacity:1}}}}\n"
           f"@keyframes cur{{0%{{opacity:1}}{p(0.5)},{p(10.3)}{{opacity:0}}100%{{opacity:1}}}}\n")

def board(title, desc_note, kf, body, w=1333, h=750):
    return f'''<!doctype html>
<html lang="hi">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&amp;display=swap" rel="stylesheet">
<style>
body{{margin:0}}
.tbl{{background:#FEDABD url("{BG}") center / cover no-repeat}}
{BASE_KF}{kf}@media (prefers-reduced-motion: reduce){{.stage *{{animation:none !important}}}}
</style>
</helmet>
<div class="stage tbl" style="position: relative; width: {w}px; height: {h}px; overflow: hidden; font-family: {FONT}; color: #1F3B63">
{body}
{pill()}
<div style="position: absolute; inset: 0; background: #FEDABD; opacity: 0; pointer-events: none; animation: cur {T}s infinite"></div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
'''

A = lambda name, delay: f"{name} {T}s ease-in-out {delay:.2f}s infinite both"
BAL = ["#FF6B8B", "#FFC531", "#5DBB46", "#62B3F6", "#B07CF0", "#FF9F43", "#FF6B8B", "#5DBB46"]
def balloon(color, anim, top=-120):
    hide = "transform: scale(0); " if anim != "none" else ""
    return (f'<div style="position: absolute; left: 50%; top: {top}px; width: 0; height: 0; {hide}animation: {anim}">'
            f'<div style="position: absolute; left: -1px; top: 74px; width: 2px; height: 60px; background: #8A6A4A"></div>'
            f'<div style="position: absolute; left: -36px; top: 0; width: 72px; height: 84px; border-radius: 50% 50% 48% 48%; background: radial-gradient(circle at 34% 30%, rgba(255,255,255,.75) 0 10%, {color} 30%)"></div>'
            f'<div style="position: absolute; left: -6px; top: 80px; width: 12px; height: 9px; background: {color}; border-radius: 3px"></div></div>')

# ---------------------------------------------------------------- 1. balloons
def v1():
    kf = (f"@keyframes o1{{0%,{p(1.2)}{{opacity:1;transform:none}}{p(1.9)}{{opacity:1;transform:translateY(-60px) rotate(-5deg)}}{p(2.6)}{{opacity:1;transform:translateY(-420px) rotate(5deg)}}{p(3.3)},100%{{opacity:1;transform:translateY(-980px) rotate(-4deg)}}}}\n"
          f"@keyframes b1{{0%,{p(0.6)}{{transform:scale(0)}}{p(1.0)}{{transform:scale(1.15)}}{p(1.2)},100%{{transform:scale(1)}}}}\n"
          f"@keyframes t1{{0%,{p(2.4)}{{transform:translate(-50%,700px)}}{p(3.4)}{{transform:translate(-50%,-30px)}}{p(3.8)},{p(4.9)}{{transform:translate(-50%,0)}}{p(5.9)},100%{{transform:translate(-50%,-900px)}}}}\n"
          f"@keyframes n1{{0%,{p(5.0)}{{transform:translateY(900px) rotate(4deg)}}{p(6.0)}{{transform:translateY(300px) rotate(-4deg)}}{p(6.9)}{{transform:translateY(-26px) rotate(3deg)}}{p(7.3)}{{transform:translateY(8px) rotate(-1deg)}}{p(7.6)},100%{{transform:none}}}}\n"
          f"@keyframes nb1{{0%,{p(7.25)}{{transform:scale(1);opacity:1}}{p(7.45)}{{transform:scale(1.35);opacity:1}}{p(7.55)},100%{{transform:scale(0);opacity:0}}}}\n"
          f"@keyframes pop1{{0%,{p(7.35)}{{transform:scale(0);opacity:0}}{p(7.5)}{{transform:scale(1);opacity:1}}{p(7.9)},100%{{transform:scale(1.6);opacity:0}}}}\n")
    body = []
    for i in (3, 4, 5, 0, 1, 2):      # the lower row first: its balloons stay behind the upper row's cards
        d = [0, .2, .4, .75, .95, 1.15][i]
        body.append(old_card(i, A("o1", d), inner_extra=balloon(BAL[i], A("b1", d), top=-130)))
    burst = '<svg viewBox="0 0 24 24" width="90" height="90" aria-hidden="true"><path d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#FFC531"></path></svg>'
    for i in (4, 5, 6, 7, 0, 1, 2, 3):
        d = [0, .35, .15, .5, .25, .6, .05, .45][i]
        body.append(new_card(i, A("n1", d), inner_extra=
            balloon(BAL[i], A("nb1", d), top=-128) +
            f'<div style="position: absolute; left: 105px; top: -100px; opacity: 0; animation: {A("pop1", d)}">{burst}</div>'))
    body.append(f'<div style="position: absolute; left: 50%; top: 250px; transform: translate(-50%,-900px); animation: t1 {T}s ease-in-out infinite both; z-index: 5">'
                + balloon("#FF6B8B", "none", top=-150).replace('left: 50%', 'left: 26%') + balloon("#FFC531", "none", top=-165).replace('left: 50%', 'left: 74%')
                + '<div style="position: relative; padding: 22px 70px 8px; background: #FFFFFF; border: 6px solid #F5A623; border-radius: 34px; font-size: 86px; font-weight: 800; line-height: 1.1; white-space: nowrap; box-shadow: 0 16px 30px rgba(120,70,30,.25)">दूसरा पड़ाव</div></div>')
    return board("गुब्बारे वाले कार्ड", "", kf, "\n".join(body))

# ---------------------------------------------------------------- 2. Swiftee's post
def v2():
    BAGX, BAGY = 600, 470
    TOPX, TOPY = 666, 150
    kf = (f"@keyframes sw2{{0%,{p(0.7)}{{transform:translate(-700px,300px) rotate(-8deg)}}{p(1.6)}{{transform:translate(380px,230px) rotate(4deg)}}{p(1.8)},{p(3.3)}{{transform:translate(400px,240px) rotate(0)}}{p(3.6)}{{transform:translate(400px,200px)}}{p(3.9)},{p(4.9)}{{transform:translate(400px,240px)}}{p(5.5)},{p(7.6)}{{transform:translate(530px,-40px) rotate(-3deg)}}{p(8.6)},100%{{transform:translate(1500px,-200px) rotate(10deg)}}}}\n"
          f"@keyframes o2{{0%,{p(1.8)}{{opacity:1;transform:none}}{p(2.7)}{{opacity:1;transform:translate(var(--dx),var(--dy)) scale(.12) rotate(20deg)}}{p(2.75)},100%{{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.1)}}}}\n"
          f"@keyframes t2{{0%,{p(3.6)}{{transform:scale(0) rotate(-12deg);opacity:0}}{p(3.95)}{{transform:scale(1.12) rotate(3deg);opacity:1}}{p(4.15)},{p(4.9)}{{transform:scale(1) rotate(-2deg);opacity:1}}{p(5.3)},100%{{transform:scale(0);opacity:0}}}}\n"
          f"@keyframes n2{{0%,{p(5.6)}{{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.12)}}{p(5.7)}{{opacity:1;transform:translate(var(--dx),var(--dy)) scale(.15)}}{p(6.4)}{{opacity:1;transform:translate(calc(var(--dx)*.5 + 40px),calc(var(--dy)*.5)) scale(.6) rotate(-10deg)}}{p(7.0)}{{opacity:1;transform:translate(calc(var(--dx)*.15 - 30px),calc(var(--dy)*.12)) scale(.92) rotate(7deg)}}{p(7.4)}{{opacity:1;transform:translateY(10px) rotate(-2deg)}}{p(7.6)},100%{{opacity:1;transform:none}}}}\n")
    body = []
    for i in range(6):
        x, y = OLDPOS[i]
        dx, dy = BAGX - (x + 175), BAGY - (y + 160)
        body.append(old_card(i, A("o2", [0, .18, .36, .1, .28, .46][i]), extra_vars=f"--dx: {dx}px; --dy: {dy}px;"))
    for i in range(8):
        x, y = NEWPOS[i]
        dx, dy = TOPX + 40 - (x + 150), TOPY + 190 - (y + 161)
        body.append(new_card(i, A("n2", [0, .2, .4, .6, .1, .3, .5, .7][i]), extra_vars=f"--dx: {dx}px; --dy: {dy}px;"))
    body.append(f'<div style="position: absolute; left: 0; top: 0; width: 300px; height: 295px; transform: translate(1500px,-200px); animation: sw2 {T}s ease-in-out infinite both; z-index: 6">'
                f'<img src="{SW}" alt="Swiftee" style="width: 300px; height: 295px; object-fit: contain"></div>')
    body.append(f'<div style="position: absolute; left: 640px; top: 230px; transform-origin: 0 50%; opacity: 0; animation: t2 {T}s ease-in-out infinite both; z-index: 7">'
                '<div style="position: relative; padding: 20px 56px 6px; background: #FFFFFF; border: 6px solid #1F3B63; border-radius: 34px; font-size: 80px; font-weight: 800; line-height: 1.1; white-space: nowrap; box-shadow: 0 16px 30px rgba(120,70,30,.25)">दूसरा पड़ाव</div>'
                '<div style="position: absolute; left: -26px; top: 70px; width: 0; height: 0; border-top: 18px solid transparent; border-bottom: 18px solid transparent; border-right: 28px solid #1F3B63"></div></div>')
    return board("स्वीफ़्टी की डाक", "", kf, "\n".join(body))

# ---------------------------------------------------------------- 3. the journey map
def v3():
    F1X, F1Y, F2X, F2Y = 330, 330, 1000, 330
    kf = (f"@keyframes o3{{0%,{p(1.2)}{{opacity:1;transform:none}}{p(2.2)}{{opacity:1;transform:translate(var(--dx),var(--dy)) scale(.16) rotate(-8deg)}}{p(2.3)},100%{{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.12)}}}}\n"
          f"@keyframes m3{{0%,{p(1.7)}{{opacity:0;transform:translate(-50%,-50%) scale(.85)}}{p(2.2)},{p(5.2)}{{opacity:1;transform:translate(-50%,-50%) scale(1)}}{p(5.8)},100%{{opacity:0;transform:translate(-50%,-50%) scale(1.06)}}}}\n"
          f"@keyframes k3{{0%,{p(2.8)}{{transform:translate(0,0)}}{p(3.15)}{{transform:translate(110px,-80px)}}{p(3.35)}{{transform:translate(220px,-40px)}}{p(3.7)}{{transform:translate(335px,-110px)}}{p(3.9)}{{transform:translate(450px,-50px)}}{p(4.25)}{{transform:translate(560px,-100px)}}{p(4.45)},100%{{transform:translate(670px,0)}}}}\n"
          f"@keyframes g3{{0%,{p(4.4)}{{transform:scale(1)}}{p(4.65)}{{transform:scale(1.35)}}{p(4.85)},100%{{transform:scale(1.15)}}}}\n"
          f"@keyframes n3{{0%,{p(5.3)}{{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.1)}}{p(5.4)}{{opacity:1;transform:translate(var(--dx),var(--dy)) scale(.14)}}{p(6.3)}{{opacity:1;transform:translate(calc(var(--dx)*.45),calc(var(--dy)*.45 - 160px)) scale(.7) rotate(-14deg)}}{p(7.0)}{{opacity:1;transform:translateY(-14px) scale(1.04) rotate(2deg)}}{p(7.3)},100%{{opacity:1;transform:none}}}}\n")
    body = []
    for i in range(6):
        x, y = OLDPOS[i]
        body.append(old_card(i, A("o3", [0, .12, .24, .06, .18, .3][i]), extra_vars=f"--dx: {F1X - (x + 175)}px; --dy: {F1Y + 40 - (y + 160)}px;"))
    flag = lambda col, mark: (f'<svg viewBox="0 0 90 120" width="90" height="120" aria-hidden="true"><rect x="10" y="6" width="7" height="110" rx="3" fill="#7A5230"></rect>'
                              f'<path d="M17 8 C40 2 52 22 84 12 L84 56 C52 66 40 46 17 52 Z" fill="{col}"></path>{mark}</svg>')
    tick = '<path d="M36 30 l8 8 l16 -16" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"></path>'
    two = '<text x="50" y="44" text-anchor="middle" font-size="30" font-weight="800" fill="#FFFFFF" font-family="Baloo 2, sans-serif">2</text>'
    body.append(f'<div style="position: absolute; left: 666px; top: 375px; width: 1000px; height: 380px; opacity: 0; transform: translate(-50%,-50%); animation: m3 {T}s ease-in-out infinite both; z-index: 4">'
                '<div style="position: absolute; inset: 0; background: #FFF7E8; border: 6px solid #E9C99A; border-radius: 40px; box-shadow: 0 18px 34px rgba(120,70,30,.22)"></div>'
                '<svg viewBox="0 0 1000 380" width="1000" height="380" aria-hidden="true" style="position: absolute; inset: 0"><path d="M165 250 C300 120 420 300 520 200 S720 120 835 250" fill="none" stroke="#E0A85E" stroke-width="10" stroke-linecap="round" stroke-dasharray="4 26"></path></svg>'
                f'<div style="position: absolute; left: 110px; top: 120px">{flag("#3DBE62", tick)}</div>'
                f'<div style="position: absolute; left: 790px; top: 120px; transform-origin: 14px 116px; animation: g3 {T}s ease-in-out infinite both">{flag("#F57C00", two)}</div>'
                '<div style="position: absolute; left: 70px; top: 270px; width: 180px; text-align: center; font-size: 34px; font-weight: 800; color: #1E7A3C">पहला पड़ाव</div>'
                '<div style="position: absolute; left: 740px; top: 270px; width: 200px; text-align: center; font-size: 34px; font-weight: 800; color: #F57C00">दूसरा पड़ाव</div>'
                f'<div style="position: absolute; left: 140px; top: 200px; width: 56px; height: 56px; animation: k3 {T}s ease-in-out infinite both">'
                '<svg viewBox="0 0 24 24" width="56" height="56" aria-hidden="true"><path d="M12 1.5l2.6 7.1 7.4.3-5.8 4.6 2 7.2L12 16.6 5.8 20.7l2-7.2L2 8.9l7.4-.3z" fill="#FFD54A" stroke="#E0A10E" stroke-width="1.2"></path></svg></div>'
                '<div style="position: absolute; left: 0; right: 0; top: 30px; text-align: center; font-size: 46px; font-weight: 800">शाबाश! अब अगला पड़ाव</div></div>')
    for i in range(8):
        x, y = NEWPOS[i]
        body.append(new_card(i, A("n3", [0, .12, .24, .36, .06, .18, .3, .42][i]), extra_vars=f"--dx: {(666 - 500 + 835) - (x + 150)}px; --dy: {(375 - 190 + 180) - (y + 161)}px;"))
    return board("पड़ाव का नक्शा", "", kf, "\n".join(body))

# ---------------------------------------------------------------- 4. the magic deck
def v4():
    kf = (f"@keyframes o4{{0%,{p(1.2)}{{opacity:1;transform:none}}{p(2.3)}{{opacity:1;transform:translate(var(--dx),var(--dy)) scale(.6) rotate(var(--r))}}{p(2.45)},100%{{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.6) rotate(var(--r))}}}}\n"
          f"@keyframes d4{{0%,{p(2.3)}{{opacity:0}}{p(2.4)},{p(5.2)}{{opacity:1}}{p(5.3)},100%{{opacity:0}}}}\n"
          f"@keyframes hl4{{0%,{p(2.8)}{{transform:none}}{p(3.1)}{{transform:translateX(-120px) rotate(-10deg)}}{p(3.4)}{{transform:none}}{p(3.7)}{{transform:translateX(-120px) rotate(-10deg)}}{p(4.0)},100%{{transform:none}}}}\n"
          f"@keyframes hr4{{0%,{p(2.8)}{{transform:none}}{p(3.1)}{{transform:translateX(120px) rotate(10deg)}}{p(3.4)}{{transform:none}}{p(3.7)}{{transform:translateX(120px) rotate(10deg)}}{p(4.0)},100%{{transform:none}}}}\n"
          f"@keyframes s4{{0%,{p(4.05)}{{opacity:0;transform:translate(-50%,-50%) scale(2.6) rotate(-14deg)}}{p(4.3)}{{opacity:1;transform:translate(-50%,-50%) scale(.92) rotate(-6deg)}}{p(4.45)},{p(5.0)}{{opacity:1;transform:translate(-50%,-50%) scale(1) rotate(-6deg)}}{p(5.3)},100%{{opacity:0;transform:translate(-50%,-50%) scale(.6) rotate(-6deg)}}}}\n"
          f"@keyframes n4{{0%,{p(5.2)}{{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.6) rotate(0)}}{p(5.3)}{{opacity:1;transform:translate(var(--dx),var(--dy)) scale(.6) rotate(0)}}{p(6.4)}{{opacity:1;transform:translate(calc(var(--dx)*.2),calc(var(--dy)*.2)) scale(1.06) rotate(calc(var(--r)*-1))}}{p(6.8)}{{opacity:1;transform:scale(.97) rotate(1deg)}}{p(7.1)},100%{{opacity:1;transform:none}}}}\n"
          f"@keyframes sp4{{0%,{p(4.2)}{{opacity:0;transform:scale(0)}}{p(4.4)}{{opacity:1;transform:scale(1)}}{p(5.0)},100%{{opacity:0;transform:scale(.4) translateY(-40px)}}}}\n")
    body = []
    rots = ["-8deg", "5deg", "-3deg", "7deg", "-6deg", "3deg"]
    for i in range(6):
        x, y = OLDPOS[i]
        body.append(old_card(i, A("o4", [0, .1, .2, .05, .15, .25][i]), extra_vars=f"--dx: {CX - (x + 175)}px; --dy: {CY - (y + 160)}px; --r: {rots[i]};"))
    back = lambda: ('<div style="position: absolute; inset: 0; background: #FFFFFF; border-radius: 16px; box-shadow: 0 6px 14px rgba(120,70,30,.25)">'
                    '<div style="position: absolute; inset: 10px; border-radius: 36px 9px 36px 9px; background: linear-gradient(160deg, #62B3F6, #2E7BEA); display: flex; align-items: center; justify-content: center; color: #FFFFFF; font-size: 74px; font-weight: 800; padding-top: 8px; box-sizing: border-box">?</div></div>')
    half = lambda anim, off: f'<div style="position: absolute; left: {off}px; top: {-off}px; width: 180px; height: 194px; animation: {anim} {T}s ease-in-out infinite both">{back()}</div>'
    body.append(f'<div style="position: absolute; left: {CX - 90}px; top: {CY - 97}px; width: 180px; height: 194px; opacity: 0; animation: d4 {T}s linear infinite both; z-index: 4">'
                + half("hl4", 0) + half("hr4", 4) + half("hl4", 8) + half("hr4", 12) + '</div>')
    body.append(f'<div style="position: absolute; left: {CX}px; top: {CY - 10}px; opacity: 0; animation: s4 {T}s ease-out infinite both; z-index: 6">'
                '<div style="width: 330px; height: 330px; border-radius: 50%; background: #F57C00; border: 10px dashed #FFE0B2; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #FFFFFF; box-shadow: 0 14px 30px rgba(120,60,0,.3)">'
                '<div style="font-size: 54px; font-weight: 800; line-height: 1">दूसरा</div><div style="font-size: 72px; font-weight: 800; line-height: 1.1">पड़ाव</div></div></div>')
    spark = '<svg viewBox="0 0 24 24" width="44" height="44" aria-hidden="true"><path d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#FFC531"></path></svg>'
    for (sx, sy, d) in [(440, 190, 0), (860, 210, .12), (420, 520, .2), (880, 540, .06), (660, 140, .16), (660, 600, .1)]:
        body.append(f'<div style="position: absolute; left: {sx}px; top: {sy}px; opacity: 0; animation: {A("sp4", d)}; z-index: 7">{spark}</div>')
    for i in range(8):
        x, y = NEWPOS[i]
        r = ["14deg", "-10deg", "10deg", "-14deg", "12deg", "-8deg", "8deg", "-12deg"][i]
        body.append(new_card(i, A("n4", [0, .1, .2, .3, .05, .15, .25, .35][i]), extra_vars=f"--dx: {CX - (x + 150)}px; --dy: {CY - (y + 161)}px; --r: {r};"))
    return board("जादुई गड्डी", "", kf, "\n".join(body))

# ---------------------------------------------------------------- 5. the breeze
def v5():
    kf = (f"@keyframes w5{{0%,{p(0.8)}{{opacity:0;transform:translateX(-700px)}}{p(1.2)}{{opacity:1}}{p(2.2)}{{opacity:1;transform:translateX(900px)}}{p(2.4)},100%{{opacity:0;transform:translateX(1200px)}}}}\n"
          f"@keyframes w5b{{0%,{p(4.9)}{{opacity:0;transform:translateX(-700px)}}{p(5.2)}{{opacity:1}}{p(6.4)}{{opacity:1;transform:translateX(900px)}}{p(6.6)},100%{{opacity:0;transform:translateX(1200px)}}}}\n"
          f"@keyframes o5{{0%,{p(1.3)}{{opacity:1;transform:none}}{p(1.6)}{{opacity:1;transform:translate(30px,-10px) rotate(6deg)}}{p(2.3)}{{opacity:1;transform:translate(600px,-140px) rotate(28deg)}}{p(3.0)},100%{{opacity:1;transform:translate(1500px,-60px) rotate(50deg)}}}}\n"
          f"@keyframes c5{{0%,{p(2.7)}{{transform:translate(-1500px,0)}}{p(3.6)}{{transform:translate(-50%,0)}}{p(4.2)}{{transform:translate(-50%,-14px)}}{p(4.8)}{{transform:translate(-50%,0)}}{p(5.7)},100%{{transform:translate(1100px,-30px)}}}}\n"
          f"@keyframes n5{{0%,{p(5.3)}{{transform:translate(-1500px,-80px) rotate(-40deg)}}{p(6.1)}{{transform:translate(-700px,60px) rotate(-18deg)}}{p(6.8)}{{transform:translate(-60px,-50px) rotate(6deg)}}{p(7.2)}{{transform:translate(12px,8px) rotate(-2deg)}}{p(7.5)},100%{{transform:none}}}}\n")
    body = []
    for i in range(6):
        col = i % 3
        body.append(old_card(i, A("o5", [.5, .25, 0][col] + (i // 3) * .12)))
    for i in range(8):
        col = i % 4
        body.append(new_card(i, A("n5", [.6, .4, .2, 0][col] + (i // 4) * .12)))
    sw = lambda y, wd, anim: (f'<svg viewBox="0 0 {wd} 60" width="{wd}" height="60" aria-hidden="true" style="position: absolute; left: 0; top: {y}px; opacity: 0; animation: {anim}; z-index: 8">'
                             f'<path d="M4 30 C{wd*.3:.0f} 4 {wd*.55:.0f} 56 {wd-40:.0f} 26 C{wd-10:.0f} 14 {wd-40:.0f} 2 {wd-60:.0f} 16" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" opacity=".9"></path></svg>')
    for (y, wd, d) in [(170, 520, 0), (330, 640, .15), (500, 460, .3), (610, 560, .08)]:
        body.append(sw(y, wd, A("w5", d)))
        body.append(sw(y + 40, wd, A("w5b", d)))
    body.append(f'<div style="position: absolute; left: 50%; top: 230px; transform: translate(1100px,-30px); animation: c5 {T}s ease-in-out infinite both; z-index: 6">'
                '<svg viewBox="0 0 640 300" width="640" height="300" aria-hidden="true" style="position: absolute; left: 0; top: 0"><path d="M120 250 C40 250 30 160 110 150 C100 80 200 50 250 100 C280 30 400 30 420 100 C470 60 570 90 550 160 C630 170 620 250 540 250 Z" fill="#FFFFFF" stroke="#BFE0FA" stroke-width="8"></path></svg>'
                '<div style="position: relative; width: 640px; height: 300px; box-sizing: border-box; padding-top: 128px; text-align: center; font-size: 78px; font-weight: 800; line-height: 1">दूसरा पड़ाव</div></div>')
    return board("हवा का झोंका", "", kf, "\n".join(body))

BOARDS = [("Main.dc.html", "1 · गुब्बारे वाले कार्ड", v1), ("Swiftee.dc.html", "2 · स्वीफ़्टी की डाक", v2), ("Naksha.dc.html", "3 · पड़ाव का नक्शा", v3),
          ("Gaddi.dc.html", "4 · जादुई गड्डी", v4), ("Hawa.dc.html", "5 · हवा का झोंका", v5)]
NOTES_TXT = [
    "1 · गुब्बारे वाले कार्ड\nपहले पड़ाव के कार्डों पर गुब्बारे लगते हैं और वे ऊपर उड़ जाते हैं। दो गुब्बारों से बँधा «दूसरा पड़ाव» का बैनर नीचे से ऊपर आता है। फिर नए कार्ड गुब्बारों के साथ नीचे से तैरते हुए आते हैं, अपनी जगह पर पहुँचकर गुब्बारा फूट जाता है।",
    "2 · स्वीफ़्टी की डाक\nस्वीफ़्टी उड़कर आता है और पुराने कार्ड उसके बैग में चले जाते हैं। वह «दूसरा पड़ाव» की तख्ती दिखाता है, ऊपर उड़ता है, और बैग से नए कार्ड पत्तों की तरह झूलते हुए अपनी जगह गिरते हैं।",
    "3 · पड़ाव का नक्शा\nपुराने कार्ड पहले झंडे में सिमट जाते हैं। एक छोटा नक्शा खुलता है: तारा «पहला पड़ाव» से उछलता हुआ «दूसरा पड़ाव» तक जाता है। दूसरे झंडे से नए कार्ड उछलकर अपनी जगह आते हैं।",
    "4 · जादुई गड्डी\nपुराने कार्ड बीच में एक गड्डी बन जाते हैं, गड्डी दो बार फेंटी जाती है, उस पर «दूसरा पड़ाव» की मोहर लगती है और चमक निकलती है। फिर गड्डी से नए कार्ड घूमते हुए अपनी जगह फैल जाते हैं।",
    "5 · हवा का झोंका\nहवा की लकीरें आती हैं और पुराने कार्ड कागज़ की तरह उड़कर दाईं ओर चले जाते हैं। «दूसरा पड़ाव» एक बादल पर तैरता आता है। दूसरी हवा के साथ नए कार्ड बाईं ओर से लहराते हुए अपनी जगह आ बैठते हैं।",
]
def main():
    os.makedirs(R, exist_ok=True)
    boards, notes = {}, {"t": {"x": 0, "y": -300, "text": "कार्ड गेम: पड़ाव बदलने के 5 ट्रांज़िशन", "kind": "title1", "maxW": 4159}}
    W, H, GX = 1333, 750, 80
    for n, (f, title, fn) in enumerate(BOARDS):
        col, row = n % 3, n // 3
        x, y = col * (W + GX), row * (H + 120 + 380)
        boards[f] = {"x": x, "y": y, "w": W, "h": H, "title": title}
        notes["n%d" % n] = {"x": x, "y": y + H + 60, "w": 1333, "text": NOTES_TXT[n], "size": "l", "fill": "orange"}
        open(os.path.join(R, f), "w", encoding="utf-8", newline="\n").write(fn())
    now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    idx = {"v": 3, "createdOnFiles": {"v": 1, "at": now}, "title": "पड़ाव ट्रांज़िशन के 5 मॉकअप", "launch": {"view": "canvas"}, "pages": [],
           "boards": boards, "order": [b[0] for b in BOARDS], "notes": notes, "designSystems": []}
    open(os.path.join(R, "canvas.json"), "w", encoding="utf-8", newline="\n").write(json.dumps(idx, ensure_ascii=False, indent=1))
    for f in os.listdir(R): print(f, os.path.getsize(os.path.join(R, f)))
main()
