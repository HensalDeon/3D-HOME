"""Small hand retouches of Gemini results (24 Dec 2026). Reads image.png, writes retouched.png next to it.

Light line pictures: 02 day, a curtain on bare wall taken out and the corner post ends on its own step; 02 overview and 04, the
charcoal parts outside the window from pale grey to charcoal. 02 evening needed nothing. The first versions of these four and
their retouches are in Git at 6d64d9b. 02 day takes its bare wall from the earlier photograph: before-light-lines.png in that
folder, in Git at cbeab3d. 05: a door line off the plain side of the low cupboard. 07: a second kitchen tap out.
"""
import os, sys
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

def living(p, s):
    # The curtain hung on bare wall at the right: the plain wall there comes from the photograph this one replaces (same camera).
    old = Image.open(f'{HERE}/02-living-wide/before-light-lines.png').convert('RGB').load()
    mean = lambda q, y: [sum(q[x, v][i] for x in range(1114, 1134) for v in range(max(0, y-20), y+21))/(20*len(range(max(0, y-20), y+21))) for i in range(3)]
    ratio = {y: [a/b for a, b in zip(mean(s, y), mean(old, y))] for y in range(0, 541)}
    top = [(1110, 601), (1132, 622), (1150, 643), (1163, 660), (1172, 671), (1177, 678), (1190, 692), (1208, 710), (1248, 747)]  # upper edge of the sofa
    for x in range(1116, 1248):
        a, b = next((a, b) for a, b in zip(top, top[1:]) if a[0] <= x <= b[0]); edge = a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])
        for y in range(0, int(edge)+1):
            t = min(1, (x-1115)/24)*max(0, min(1, (edge-y)/2)); k = ratio[min(y, 540)]; o = old[x, y-round(16*max(0, min(1, (y-540)/50)))]   # the old sofa stood a little higher
            p[x, y] = tuple(max(0, min(255, round(v))) for v in mix(s[x, y], tuple(o[i]*k[i] for i in range(3)), t))
    # The front corner post stops on its own step. The step corner behind it comes from the same earlier photograph.
    near = lambda q, x0, x1, y0, y1: [sum(q[x, y][i] for x in range(x0, x1) for y in range(y0, y1))/((x1-x0)*(y1-y0)) for i in range(3)]
    stone = [a/b for a, b in zip(near(s, 58, 72, 538, 556), near(old, 58, 72, 538, 556))]; door = [a/b for a, b in zip(near(s, 97, 108, 535, 558), near(old, 97, 108, 535, 558))]
    for y in range(528, 566):
        for x in range(73, 98):
            if y < 530 and x > 84: continue
            c = old[x, y-round(2*max(0, min(1, (y-540)/18)))]; k = door if x > 86 else stone
            t = min(1, (x-72)/4, (98-x)/3)*min(1, (y-527)/2, (566-y)/2); p[x, y] = tuple(max(0, min(255, round(v))) for v in mix(s[x, y] if not 85 <= x <= 94 else tuple(c[i]*k[i] for i in range(3)), tuple(c[i]*k[i] for i in range(3)), t))
def overview(p, s):
    for y in range(201, 246):                       # the sunshade outside the big window
        for x in range(198, 222):
            t = min(1, max(0, y-(201.5+(x-198)*.1)))*min(1, max(0, 243.5+(x-198)*.05-y+1)); p[x, y] = dark(s[x, y], t)
    holes = [(599, 290, 606, 305), (589, 326, 596, 340), (614, 343, 620, 356), (599, 365, 606, 379)]
    for y in range(268, 440):                       # the porch screen: charcoal, with light holes
        for x in range(584, 638):
            c = s[x, y]; h = next((q for q in holes if q[0] <= x <= q[2] and q[1] <= y <= q[3]), None)
            if h: p[x, y] = c if min(lum(s[h[0]-4, y]), lum(s[h[2]+4, y])) < 80 else s[x+58, y]   # a window bar crosses here
            elif not (y > 422 and c[0] > c[2]+8): p[x, y] = dark(c)
def tvwall(p, s):
    # The sunshade outside the window: two pieces, left and right of the window post.
    for x in range(1062, 1078):
        for y in range(round(221-(x-1062)*.62), 259): p[x, y] = dark(s[x, y])
    for x in range(1101, 1128):
        for y in range(201, 258): p[x, y] = dark(s[x, y])
def wash(p, s): bar(p, s, 43, 977, 1334, a=5, b=5, gap=1, end=lambda x: 1324-(x-42)*.5)
def bedroom(p, s):
    for y in range(396, 415):
        for x in range(378, 387): p[x, y] = s[x-10, y]

if __name__ == '__main__':
    for n, f in [('02-living-wide', living), ('02-ground-floor-overview-wide', overview), ('04-storage-wide', tvwall), ('05-wash-wide', wash), ('07-bedroom1-opposite', bedroom)]:
        if n in sys.argv[1:] or len(sys.argv) == 1: edit(n, f)
