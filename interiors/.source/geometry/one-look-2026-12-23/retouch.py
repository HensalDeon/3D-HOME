"""Small hand retouches of five Gemini results (24 Dec 2026). Reads image.png, writes retouched.png next to it.

02 day and evening: five extra stair bars out (the model has one bar on each step here); evening also a third corner bar and a
post that ran one step too low. 02 overview: window hood and porch screen from pale grey to charcoal, holes light. 04: a white
mark and a dark dot off the wall. 05: a door line off the plain side of the low cupboard. 07: a second kitchen tap out.

Later on 24 Dec 2026 the 02 and 04 originals were renamed before-light-lines.png, because those four photographs are being
made again with the ceiling light lines. Run it again only from Git at 6d64d9b.
"""
import os
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
lum = lambda c: (c[0]*3 + c[1]*6 + c[2]) / 10
mix = lambda a, b, t: tuple(a[i] + (b[i]-a[i])*t for i in range(3))
def avg(p, xs, y): return tuple(sum(p[x, y][i] for x in xs)/len(xs) for i in range(3))
def bar(p, s, x, y0, y1, riser=9999, a=4, b=3, top=None, gap=2, start=None, end=None):
    """Fill columns x-a..x+b from both sides. From row `riser` down only from the left (the step's front edge is just right of
    the bar). `top` = (side, slope): the first rows follow the slanted handrail or beam. `start` = (row, row, x): a step begins at x."""
    xl, xr = x-a-gap, x+b+gap
    for y in range(y0, y1+1):
        L, R = avg(s, [xl, xl-1, xl-2], y), avg(s, [xr, xr+1, xr+2], y); m = avg(s, [xl-6-i for i in range(5)], y)
        for q in range(x-a, x+b+1):
            if end and y >= end(q): continue
            if top and y < y0+7:
                e = xl if top[0] == 'left' else xr; p[q, y] = s[e, round(y-top[1]*(e-q))]; continue
            t = 0 if y >= riser else (q-(x-a)+1)/(a+b+2)
            if start and start[0] <= y <= start[1]: t = 0 if q < start[2] else 1
            d = s[xl-6-(q-x+a) % 5, y]; k = .6 if abs(lum(d)-lum(m)) < 8 else 0
            p[q, y] = tuple(max(0, min(255, round(v+(d[i]-m[i])*k))) for i, v in enumerate(mix(L, R, t)))
def dark(c, t=1):
    """Pale grey to charcoal; what is dark already stays."""
    l = lum(c); return c if l < 35 else tuple(round(v*(1-t)+v*(35+(l-35)*.2)/l*t) for v in c)
def patch(p, s, x0, y0, x1, y1):
    for y in range(y0, y1+1):
        L, R = avg(s, [x0-1, x0-2, x0-3], y), avg(s, [x1+1, x1+2, x1+3], y)
        for x in range(x0, x1+1): p[x, y] = tuple(round(v) for v in mix(L, R, (x-x0+1)/(x1-x0+2)))
def edit(name, f):
    im = Image.open(f'{HERE}/{name}/image.png').convert('RGB'); src = im.copy(); f(im.load(), src.load()); im.save(f'{HERE}/{name}/retouched.png')

def stairs(p, s):
    bar(p, s, 117, 280, 458, 427, top=('right', .42)); bar(p, s, 165, 262, 426, 399, top=('right', -.16))
    bar(p, s, 208, 267, 398, 375, top=('left', -.16)); bar(p, s, 246, 273, 372, 352, top=('left', -.16), start=(310, 331, 247)); bar(p, s, 280, 279, 350, 331, top=('left', -.16))
def evening(p, s):
    stairs(p, s)
    for y in range(350, 529):                       # third bar between the two corner posts
        for x in range(76, 83):
            if y < 353+(x-76)*1.35: continue
            if y > 500: p[x, y] = s[84, max(500, round(y-.7*(84-x)))]
            else: p[x, y] = tuple(round(v) for v in mix(s[75, y], s[84, y], (x-75)/9 if y > 370 else 0))
    for y in range(529, 565):                       # the post stops on its own step
        for x in range(86, 95): p[x, y] = s[95+(94-x), y] if x > 86 else tuple(round(v*.85) for v in s[84, y])
def overview(p, s):
    for y in range(202, 249):
        for x in range(197, 218):
            t = min(1, max(0, y-(203.5+(x-197)*.1)))*min(1, max(0, 243.5+(x-197)*.15-y+1)); p[x, y] = dark(s[x, y], t)
    holes = [(599, 290, 606, 305), (589, 326, 596, 341), (614, 344, 621, 358), (599, 365, 606, 380)]
    for y in range(270, 438):
        for x in range(585, 637):
            c = s[x, y]
            if any(a <= x <= u and b <= y <= v for a, b, u, v in holes):
                if lum(c) > 70: p[x, y] = s[x+58, y]
            elif not (y > 424 and c[0] > c[2]+12): p[x, y] = dark(c)
def tvwall(p, s):
    patch(p, s, 911, 249, 929, 266)
    for y in range(417, 429):
        for x in range(743, 748): p[x, y] = tuple(round(v) for v in mix(s[x, 415], s[x, 430], (y-416)/14))
def wash(p, s): bar(p, s, 43, 977, 1334, a=5, b=5, gap=1, end=lambda x: 1324-(x-42)*.5)
def bedroom(p, s):
    for y in range(396, 415):
        for x in range(378, 387): p[x, y] = s[x-10, y]

if __name__ == '__main__':
    for n, f in [('02-living-wide', stairs), ('02-living-evening', evening), ('02-ground-floor-overview-wide', overview), ('04-storage-wide', tvwall), ('05-wash-wide', wash), ('07-bedroom1-opposite', bedroom)]: edit(n, f)
