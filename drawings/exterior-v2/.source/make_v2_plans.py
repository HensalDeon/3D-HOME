#!/usr/bin/env python3
"""Exterior v2 drawing set ("Laterite and lime"), on the unchanged R20 floor plans.

19 Dec 2026. Imports the v1 sheet code instead of copying it, so rooms, openings, stairs and areas have one
source. Only the exterior changes, and its geometry comes from model/src/exterior-v2.json. Writes to
drawings/exterior-v2 and never to drawings/compact-v4. Run with /usr/bin/python3 (reportlab, pymupdf)."""
from pathlib import Path
import json, math, sys, tempfile
import pymupdf
from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.colors import Color, HexColor, white

HERE = Path(__file__).resolve().parent
OUT = HERE.parent
ROOT = OUT.parents[1]
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT/'drawings/compact-v4/.source'))
import make_ensuite_plans as house
import make_roof_study as roof
import make_integrated_roof as integrated
import structural_framing as framing
import under_stair_revision as revision
from make_plans import Plan

X = json.loads((ROOT/'model/src/exterior-v2.json').read_text())
COL = {k: HexColor(v) for k, v in X['palette'].items()}
PDF = OUT/'Hensal_Exterior_V2_Plans.pdf'
IMAGES = OUT/'images'
TOTAL, PAGE_NUMBER = 14, 0
V1 = json.loads((ROOT/'drawings/compact-v4/dimensions.json').read_text())
GF, FF, RF = .45, 3.45, 6.45
W, DEPTH = 6.0, 9.77
GUARD, RAISED = RF+1.10, RF+house.FITOUT['terrace']['guards']['raised']


# ---- Text that names the old exterior on sheets reused from v1 ------------------------------------------
SWAPS = {
    'R20 makes the north end a ventilated oak-tone louvre screen': 'V2: the north end is a screen of slim upright teak-tone fins',
    'The existing +7.40 m decorative screen is too low to be a roof-access enclosure. The new stair cover is +9.00 m':
        'V2: the roof parapet is +7.55 m. The stair cover slab stays at +9.00 m and is the highest point of the house',
    'FRAME ABOVE, ': 'SLAB EDGE ABOVE, ',
    'JAALI SCREEN': 'CLOSED SIDE WALL',
}
used = set()


def swap(s):
    for old, new in SWAPS.items():
        if old in s:
            used.add(old); s = s.replace(old, new)
    return s


_para, _tx, _text = house.para, house.tx, Plan.text
house.para = lambda c, x, y, s, *a, **k: _para(c, x, y, swap(s), *a, **k)
house.tx = lambda c, x, y, s, *a, **k: _tx(c, x, y, swap(s), *a, **k)
# The front overhead label drops clear of the window box outline.
Plan.text = lambda self, x, y, s, *a, **k: _text(self, x, y-.13 if y < 0 and s.startswith('FRAME ABOVE') else y, swap(s), *a, **k)

# The entrance steps stop at the hollow block screen's plinth, on the floor plan and on the site plan (2.70 m offset).
_steps, STEP_END = Plan.steps, X['frontScreen']['x'][0]
Plan.steps = lambda self, x0, x1, *a, **k: _steps(self, x0, {5.65: STEP_END, 8.35: round(STEP_END+2.70, 3)}.get(x1, x1), *a, **k)


def base(c, _number, title, subtitle):
    c.setFillColor(white); c.rect(0, 0, *house.PAGE, fill=1, stroke=0)
    house.tx(c, 16, 280, 'HENSAL / EXTERIOR V2 / LATERITE AND LIME', 9, house.TEAL, True)
    house.tx(c, 16, 266, title, 23, house.INK, True)
    house.tx(c, 16, 256, subtitle, 8, house.MUTED)
    c.setStrokeColor(house.LINE); c.setLineWidth(.5)
    c.line(16*mm, 249*mm, 404*mm, 249*mm); c.line(16*mm, 19*mm, 404*mm, 19*mm)
    house.tx(c, 16, 12, 'EXTERIOR V2 PROPOSAL / 19 DEC 2026 / R20 FLOOR PLANS UNCHANGED / DIMENSIONS IN METRES', 7, house.MUTED)
    house.tx(c, 272, 12, f'ARCHITECT / BUILDER REVIEW - NOT FOR CONSTRUCTION   {PAGE_NUMBER:02d} / {TOTAL:02d}', 6.3, house.MUTED)


# ---- Material symbols, all in elevation metres ----------------------------------------------------------
def laterite(p, x0, z0, x1, z1):
    bw, bh = X['laterite']['block']
    p.fill_rect(x0, z0, x1, z1, COL['laterite'])
    n = math.ceil((z1-z0)/bh-1e-6)
    for i in range(n):
        z = z0+i*bh
        if i: p.line(x0, z, x1, z, COL['lateriteJoint'], .35)
        x = x0+(bw/2 if i % 2 else bw)
        while x < x1-.02:
            p.line(x, z, x, min(z+bh, z1), COL['lateriteJoint'], .35); x += bw


def jaali(p, x0, z0, x1, z1, m=X['jaali']['module'], rib=.22):
    nx, nz = max(1, round((x1-x0)/m)), max(1, round((z1-z0)/m))
    sx, sz = (x1-x0)/nx, (z1-z0)/nz
    p.fill_rect(x0, z0, x1, z1, COL['terracotta'])
    for i in range(nx):
        for k in range(nz):
            p.fill_rect(x0+(i+rib)*sx, z0+(k+rib)*sz, x0+(i+1-rib)*sx, z0+(k+1-rib)*sz, COL['terracottaHole'])


def poly(p, pts, col, stroke=None):
    c = p.c; c.saveState(); c.setFillColor(col); c.setStrokeColor(stroke or col); c.setLineWidth(.4)
    q = c.beginPath(); q.moveTo(p.X(pts[0][0]), p.Y(pts[0][1]))
    for x, z in pts[1:]: q.lineTo(p.X(x), p.Y(z))
    q.close(); c.drawPath(q, fill=1, stroke=1 if stroke else 0); c.restoreState()


def stair_top(p, u0, u1, before, after, openings=()):
    """Finned wall of the stair room from u0 to u1 under its flat slab; openings are (u, z, w, h) kept clear."""
    s = X['stairRoof']; f = s['fins']; z0, z1 = f['z']
    p.fill_rect(u0, RF, u1, s['z'][0], COL['teakGrain'])
    n = round((u1-u0-f['width'])/f['pitch']); step = (u1-u0-f['width'])/n
    for k in range(n+1):
        x = u0+k*step; spans = [(z0, z1)]
        for u, z, w, h in openings:
            if x+f['width'] > u-.03 and x < u+w+.03: spans = [q for a, b in spans for q in ((a, min(b, z-.03)), (max(a, z+h+.03), b)) if q[1]-q[0] > .02]
        for a, b in spans: p.fill_rect(x, a, x+f['width'], b, COL['teak'])
    p.fill_rect(u0-before, s['z'][0]-.03, u1+after, s['z'][0], COL['teak']); slab(p, u0-before, u1+after, s['z'])


def slab(p, x0, x1, z):
    p.fill_rect(x0, z[0], x1, z[1], HexColor('#F6F1E7')); p.rect(x0, z[0], x1, z[1], COL['stone'], .4)


def pickets(p, x0, x1, z0, z1, pitch=.12):
    p.line(x0, z1, x1, z1, COL['metal'], .8)
    for k in range(int((x1-x0)/pitch+1e-6)+1): p.line(x0+k*pitch, z0, x0+k*pitch, z1, COL['metal'], .3)


def parapet(p, x0, x1):
    t, k = X['parapet']['top'], X['parapet']['coping']
    p.fill_rect(x0, RF, x1, t, COL['lime']); p.fill_rect(x0-.02, t-k, x1+.02, t, COL['stone'])


def glass_rail(p, x0, x1):
    r = X['balconyRail']; top = FF+r['height']
    p.fill_rect(x0, FF+.05, x1, top-r['handrail'], Color(*house.GLASS.rgb(), alpha=.35))
    for k in range(4): x = x0+.02+k*(x1-x0-.04)/3; p.line(x, FF, x, top-r['handrail'], COL['metal'], .8)
    p.line(x0, FF+.03, x1, FF+.03, COL['metal'], 1); p.fill_rect(x0, top-r['handrail'], x1, top, COL['teak'])


def fins(p, x0, x1, z0, z1):
    w, pitch = X['rearScreens']['fin'][0], X['rearScreens']['pitch']; n = round((x1-x0-w)/pitch)
    p.fill_rect(x0, z0, x1, z1, COL['limeShade'])
    for k in range(n+1): x = x0+k*(x1-x0-w)/n; p.fill_rect(x, z0, x+w, z1, COL['teak'])
    for z in (z0, z1-.05): p.fill_rect(x0, z, x1, z+.05, COL['teak'])


def bush(p, x, z, w, h):
    c = p.c
    for k in range(9):
        a = math.radians(18+k*18)
        tip = (x+math.cos(a)*w, z+math.sin(a)*h)
        poly(p, [(x-.03, z), tip, (x+.03, z)], COL['leaf' if k % 2 else 'leafDark'])


def stair_room(p, left, south_at_left):
    # Every floor is drawn from x = 0, so the stair room lines up with the wall below, as it does in the house.
    a, _, b, _ = X['stairRoof']['plan']; h0, h1 = 0, roof.HEAD[2]; over = (h0-a, b-h1); window = .55 if south_at_left else 4.55
    stair_top(p, left, left+h1-h0, *(over if south_at_left else over[::-1]), openings=[(window, 7.95, .90, .45)])
    house.glazing(p, window, 7.95, .90, .45, 'obscured')


def hood(p, x0, x1, z):
    h = X['hoods']; slab(p, x0-h['overhang'], x1+h['overhang'], (z+.05, z+.05+h['thickness']))


def front(p):
    """East. Plan x runs left to right."""
    pickets(p, 0, W, RF, GUARD)
    run = next(r for r in house.FITOUT['terrace']['guards']['raisedRuns'] if r['side'] == 'rear')
    pickets(p, run['from'], run['to'], RF, RAISED)
    stair_room(p, 0, True)
    p.fill_rect(0, GF, W, RF, COL['lime']); p.fill_rect(0, .22, W, GF, COL['stone'])
    parapet(p, *X['parapet']['front'])
    # First floor: recessed balcony, then the square window box and its fins.
    p.fill_rect(3.25, FF, 5.78, 6.30, COL['limeShade'])
    wb = X['windowBox']; a, b, c1, d = wb['outer']; t = wb['wall']
    p.fill_rect(a, b, c1, d, HexColor('#F8F4EB')); p.rect(a, b, c1, d, COL['stone'], .5)
    p.fill_rect(a+t, b+t, c1-t, d-t, COL['limeShade'])
    for x in wb['fins']['x']: p.fill_rect(x, b+t, x+wb['fins']['width'], d-t, COL['teak'])
    for x, w, s, h, kind in house.FRONT_FF: house.glazing(p, x, FF+s, w, h, kind)
    for x in (4.35, 4.95): house.rr(p, x-.16, FF+.12, .32, .62, .05, HexColor('#9c7a55'))
    p.fill_rect(5.42, FF, 5.70, FF+.38, COL['stone']); bush(p, 5.56, FF+.38, .20, .55)
    glass_rail(p, *X['balconyRail']['x'])
    # Ground floor.
    laterite(p, *X['laterite']['front'])
    p.fill_rect(3.25, GF, 5.78, 3.30, COL['limeShade'])
    for x, w, s, h, kind in house.FRONT_GF: house.glazing(p, x, GF+s, w, h, kind, COL['teak'])
    for x in (4.67, 5.28): house.rr(p, x-.16, .62, .32, .40, .05, HexColor('#9c7a55'))
    q = X['frontScreen']
    for z0, z1 in q['z']: jaali(p, q['x'][0], z0, q['x'][1], z1, q['module'], q['rib'])
    for s in (X['eave'], X['ledge']):
        p.fill_rect(*[s['x'][0], s['z'][0]-.03, s['x'][1], s['z'][0]], COL['teak']); slab(p, *s['x'], s['z'])
    for x in (3.8, 5.0):
        for z in (6.25, 3.25): p.line(x, z, x+.07, z, HexColor('#ffe2a1'), 1.8)
    for i in range(3): p.fill_rect(3.25, .15*i, STEP_END, .15*(i+1), HexColor('#c8c5bd')); p.line(3.25, .15*(i+1), STEP_END, .15*(i+1), COL['stone'], .5)
    p.fill_rect(STEP_END, 0, W, GF, COL['lime']); p.rect(STEP_END, 0, W, GF, COL['stone'], .4)  # screen plinth
    for x, w, h in ((.35, .30, .55), (1.0, .34, .48), (1.75, .34, .52), (2.55, .32, .60)): bush(p, x, .05, w, h)


def rear(p):
    """West. Drawn north to the left: u = 6 - plan x."""
    terrace = house.FITOUT['terrace']; tank = terrace['waterYard']['tank']
    run = next(r for r in terrace['guards']['raisedRuns'] if r['side'] == 'rear')
    stair_room(p, W-roof.HEAD[2], False)
    x, r, foot = 6-tank['centre'][0], tank['diameter']/2, RF+tank['baseHeight']
    p.fill_rect(x-r, foot, x+r, foot+tank['height'], white); p.rect(x-r, foot, x+r, foot+tank['height'], house.BLUE, .5)
    p.text(x, 7.64, 'WATER TANK', 5, col=house.BLUE)
    p.fill_rect(0, GF, W, RF, COL['lime']); p.fill_rect(0, .22, W, GF, COL['stone'])
    parapet(p, 6-X['parapet']['rear'][1], 6)
    pickets(p, 0, 6-X['parapet']['rear'][1], RF, RAISED); pickets(p, 6-X['parapet']['rear'][1], 6-run['from'], X['parapet']['top'], RAISED)
    # Drying balcony over the work area; the fin screen at the north end is behind the corner pier.
    p.fill_rect(.15, FF, 2.75, 6.30, COL['limeShade']); p.fill_rect(.15, GF, 2.85, 3.15, COL['limeShade'])
    a, b, c1, d = X['laterite']['rear']; laterite(p, 6-c1, b, 6-a, d)
    for x, w, s, h, kind in house.REAR_GF: house.glazing(p, 6-x-w, GF+s, w, h, kind, COL['metal'])
    for x, w, s, h, kind in house.REAR_FF: house.glazing(p, 6-x-w, FF+s, w, h, kind)
    for unit in house.FITOUT['bathrooms']['exhaustFans']['units']:
        if unit['wall'] != 'rear': continue
        ops, z0 = (house.REAR_GF, GF) if unit['level'] == 'ground' else (house.REAR_FF, FF)
        x, w, s, h = next(o[:4] for o in ops if o[4] == 'obscured' and abs(o[0]-unit['at']) < 1e-6)
        p.circle(6-x-w/2, z0+s+h/2, house.FITOUT['bathrooms']['exhaustFans']['diameter']/2, COL['metal'], .8)
    p.fill_rect(1.60, GF, 2.85, 1.20, HexColor('#a09d94')); p.fill_rect(1.87, .88, 2.47, 1.26, HexColor('#c4c7be'))
    p.line(2.17, 1.26, 2.17, 1.5, COL['metal'], 1); p.line(2.17, 1.5, 2.27, 1.5, COL['metal'], 1)
    # Same square surround on the master's rear window.
    for z in (4.85, 5.0): p.line(.27, z, 2.4, z, house.MUTED, .4)
    for i in range(4): p.fill_rect(.35+i*.43, 4.44, .63+i*.43, 4.93, HexColor(['#d8e2e1', '#8faeba', '#e5d7ce', '#d3d9d1'][i]))
    p.fill_rect(0, 3.30, W, FF, COL['lime']); pickets(p, .15, 2.80, FF, 4.55, .12)
    wc = house.FITOUT['exterior']['workCanopy']; top = GF+wc['top']
    slab(p, 6-wc['box'][2], 6-wc['box'][0], (top-wc['thickness'], top))
    s = X['eave']; p.fill_rect(0, s['z'][0]-.03, W, s['z'][0], COL['teak']); slab(p, 0, W, s['z'])
    for i in range(3): p.fill_rect(.3, .15*i, 1.4, .15*(i+1), HexColor('#c8c5bd')); p.line(.3, .15*(i+1), 1.4, .15*(i+1), COL['stone'], .5)
    for x, w, h in ((3.3, .32, .5), (4.2, .3, .40), (5.0, .3, .42), (5.7, .3, .55)): bush(p, x, .05, w, h)


def side(p, wall):
    """South (front at right) or north (front at left). u is measured along plan y."""
    south = wall == 'south'
    U = (lambda y: DEPTH-y) if south else (lambda y: y)
    def R(y0, z0, y1, z1, col): p.fill_rect(min(U(y0), U(y1)), z0, max(U(y0), U(y1)), z1, col)
    def span(y0, y1): return sorted((U(y0), U(y1)))
    u0, u1 = span(roof.HEAD[1], roof.HEAD[3]); door = span(2.35, 3.25)[0]; a, b = roof.HEAD[1]-X['stairRoof']['plan'][1], X['stairRoof']['plan'][3]-roof.HEAD[3]
    stair_top(p, u0, u1, *((b, a) if south else (a, b)), openings=() if south else [(door, RF, .90, 2.10)])
    if not south: house.glazing(p, door, RF, .90, 2.10, 'door', COL['teak'])
    R(0, GF, DEPTH, RF, COL['lime']); R(0, .22, DEPTH, GF, COL['stone'])
    if south:
        parapet(p, 0, DEPTH)  # the coping line runs on across the stair room; its fins start above
        laterite(p, *[span(-X['laterite']['thickness'], X['laterite']['southReturn'])[0], GF, span(-X['laterite']['thickness'], X['laterite']['southReturn'])[1], 3.30])
        ops = [(o, z) for ops, z in ((house.SIDE_GF, GF), (house.SIDE_FF, FF)) for o in ops if o[0] == 'west']
    else:
        pickets(p, 0, DEPTH, RF, GUARD)
        for r in house.FITOUT['terrace']['guards']['raisedRuns']:
            if r['side'] == 'north': pickets(p, r['from'], r['to'], RF, RAISED)
        for level in X['rearScreens']['levels']:
            z = (GF, 3.30) if level == 'ground' else (FF, 6.30); fins(p, *X['rearScreens']['y'], *z)
        ops = [(o, z) for ops, z in ((house.SIDE_GF, GF), (house.SIDE_FF, FF)) for o in ops if o[0] == 'north']
    for (_, y, w, s, h, kind, _room), z in ops:
        u = span(y, y+w); house.glazing(p, u[0], z+s, w, h, kind)
        if south: hood(p, u[0], u[1], z+s+h)
    # Projections past the front and rear faces.
    for s, ends in ((X['eave'], (-.60, 0)), (X['eave'], (DEPTH, DEPTH+.60)), (X['ledge'], (-.60, 0))):
        slab(p, *span(*ends), s['z'])
    # The side wall runs out to the slab edges at the north end; from the south it stands behind the glass rail.
    w = X['sideWall']; u = span(-w['projection'], 0); p.fill_rect(u[0], w['z'][0], u[1], w['z'][1], COL['teak' if south else 'lime'])
    p.rect(u[0], w['z'][0], u[1], w['z'][1], COL['stone'], .4)
    q = X['frontScreen']; v = span(*q['y'])  # the hollow screen edge-on, and its plinth
    p.fill_rect(v[0], w['z'][0], v[1], w['z'][1], COL['terracotta'])
    for s in (X['eave'], X['ledge']): slab(p, *u, s['z'])
    R(q['y'][0], 0, 0, GF, COL['lime'])
    if south:
        a, b, c1, d = X['windowBox']['outer']; u = span(-X['windowBox']['projection'], 0)
        p.fill_rect(u[0], b, u[1], d, HexColor('#F8F4EB')); p.rect(u[0], b, u[1], d, COL['stone'], .5)
    wc = house.FITOUT['exterior']['workCanopy']; slab(p, *span(wc['box'][1], wc['box'][3]), (GF+wc['top']-wc['thickness'], GF+wc['top']))
    for i in range(3):
        for y0, y1 in ((-.28*(3-i), 0 if south else min(0, max(-.28*(3-i), X['frontScreen']['y'][0]))), (DEPTH, DEPTH+.28*(3-i))): R(y0, .15*i, y1, .15*(i+1), HexColor('#c8c5bd'))
    p.line(-1, 0, DEPTH+1.1, 0, house.MUTED, .6)


def levels(p, x, zs):
    for z, name, at in zs:
        p.polyline([(x, z), (x+.19, z), (x+.42, at)], house.BLUE, .45); p.text(x+.47, at-.04, name, 5.4, col=house.BLUE, align='l')


LEVELS = [(GF, 'GROUND FLOOR +0.45', GF), (3.45, 'FIRST FLOOR / LEDGE +3.45', 3.45), (4.65, 'GLASS RAIL +4.65', 4.65), (6.45, 'ROOF / EAVE +6.45', 6.45),
          (7.55, 'PARAPET / GUARD +7.55', 7.55), (8.0, 'RAISED GUARD +8.00', 8.0), (9.0, 'STAIR SLAB / TOP +9.00', 9.0)]


# ---- Sheets -----------------------------------------------------------------------------------------------
def photo(c, name, x, y, w, h):
    """Place a picture cropped to the frame; a marked empty frame if it is not there yet."""
    path = IMAGES/name
    if not path.exists():
        c.setStrokeColor(house.LINE); c.rect(x*mm, y*mm, w*mm, h*mm); house.tx(c, x+5, y+h/2, f'{name} PENDING', 9, house.MUTED); return
    im = Image.open(path).convert('RGB'); target = w/h
    if im.width/im.height > target: n = round(im.height*target); o = (im.width-n)//2; im = im.crop((o, 0, o+n, im.height))
    else: n = round(im.width/target); o = (im.height-n)//2; im = im.crop((0, o, im.width, o+n))
    jpg = Path(tempfile.gettempdir())/f'hensal-v2-{path.stem}-{round(w)}.jpg'; im.save(jpg, quality=90)
    c.drawImage(str(jpg), x*mm, y*mm, width=w*mm, height=h*mm)


def cover(c):
    base(c, 1, 'Exterior v2 / same house, new skin', 'A3 DESIGN REVIEW SET / LATERITE, LIME RENDER, TERRACOTTA SCREEN AND GLASS BALCONY RAIL / R20 FLOOR PLANS, AREAS AND SETBACKS UNCHANGED')
    photo(c, 'v2-21-front-parking.png', 20, 110, 230, 129)
    house.tx(c, 262, 235, 'DRAWING INDEX', 11, house.TEAL, True)
    for i, (_, label, _) in enumerate(SHEETS):
        house.tx(c, 262, 225.5-i*7, f'{i+1:02d}', 8, house.TEAL, True); house.tx(c, 274, 225.5-i*7, label, 8, house.INK)
    y = house.block(c, 262, 121, 'WHAT STAYS', 'Every room, window, door, stair, level and setback is the R20 design. One end wall differs: the front balcony pier is slimmer, so the balcony is 2.53 m clear, not 2.35 m. The entrance steps are 2.15 m wide, not 2.40 m. Ground 638.34 sq ft, first 631.54 sq ft, roof enclosure 101.20 sq ft; 1,371.08 sq ft in all. Charcoal window sashes and grills stay, so the interiors do not change.', 134)
    house.block(c, 262, y, 'FOR ARCHITECT / BUILDER REVIEW', 'Dimensioned drawings govern over the pictures, which are generated. The 0.60 m slab projections, terracotta screen, glass rail, fin fixings, stair-room slab overhang, cladding ties and waterproofing must be designed by a structural engineer. Check yard projections against the permit; the top stays at +9.00 m, as in R20.', 134)
    y = house.block(c, 25, 97, 'WHAT CHANGES', 'The curved charcoal frames, charcoal walls and oak boards go. Two thin lime-white slabs now cross the front, one at each floor line, and shade the same 0.60 m the frames did. Kerala laterite faces the ground floor. The balcony keeps its clear glass rail, a screen of small terracotta blocks frames the right side with a closed wall behind it, and a flat floating slab with teak-tone fins under it tops the stair room.', 222)
    house.block(c, 25, y, 'WHY', 'Monsoon rain and sun do the damage here, so colour comes from stone and fired clay rather than dark paint, and the eaves keep water off the walls. Ivory and teak tones also match the rooms inside.', 222)


def roof_sheet(c):
    base(c, 5, 'Roof terrace / flat stair-room slab, plain parapet', 'ROOF PLAN 1:55 AT A3 / TERRACE, TANK YARD AND STAIR AS IN R20')
    p = Plan(c, 37, 43, 1000/55)
    move = {10.2: 10.65, 1.75: 1.42}; dims, text = p.dims, p.text
    p.dims = lambda axis, pos, *a_, **k: dims(axis, move.get(pos, pos), *a_, **k)
    p.text = lambda x, y_, t, *a_, **k: text(x, {10.6: 11.02, -.45: -.90}.get(y_, y_), t, *a_, **k)
    roof.roof_plan(p); p.dims, p.text = dims, text
    a = X['parapet']; t = a['thickness']
    for b in ((0, 0, a['front'][1], t), (0, 0, t, roof.HEAD[1]), (0, roof.HEAD[3], t, 9.7), (0, 9.7-t, a['rear'][1], 9.7)): p.fill_rect(*b, COL['lime'], 1, .4)
    p.rect(*X['stairRoof']['plan'], COL['teak'], .9, dash=[3, 1.5])
    for y0, y1 in ((-.60, 0), (9.7, 10.30)): p.rect(0, y0, 6, y1, house.DARK, .5, dash=[2, 1.5])
    p.text(4.75, -.36, 'EAVE BELOW, 0.60', 4.4, col=house.MUTED); p.text(4.75, 9.96, 'EAVE BELOW, 0.60', 4.4, col=house.MUTED)
    y = 232
    for title, body in [
        ('FLAT SLAB OVER THE STAIR ROOM', 'The stair room keeps its walls, its +9.00 m slab and 2.40 m of headroom. The slab now reaches 0.45 m past the front, rear and north walls and 0.30 m over the south wall, shown by the brown dashed line, with teak-tone boards under it. Slim teak-tone fins cover the walls below. Nothing rises above +9.00 m, the same as R20.'),
        ('ONE PARAPET AT GUARD HEIGHT', 'A plain lime parapet, 0.15 m thick with a granite coping, runs round the front, south and rear of the south wing at +7.55 m, 1.10 m above the floor. It replaces the +7.40 m screens and the rail behind them, and hides most of the tank yard.'),
        ('OPEN SIDE KEEPS ITS RAIL', 'The rest of the terrace keeps the slim charcoal rail at +7.55 m. It still rises to +8.00 m beside the bench, the corner planter and the planter box, because a seat or planter can be climbed. Over the rear parapet the extra 0.45 m is a rail.'),
        ('TERRACE AND TANK YARD RETAINED', 'One 1,000 litre tank, space for a second, the 0.80 m gate, the L bench, the lights and the later pergola are exactly as in R20. A full tank weighs about 1,030 kg, so the slab and base need the engineer. Teak-tone slats replace honey-oak.'),
        ('EAVES AND WATER', 'The roof slab edge runs 0.60 m past the front and rear walls. Each edge needs a drip groove and its own fall so no water runs back along the underside. The stair-room slab drains to a spout at its north-west corner, clear of the car and the roof door.'),
        ('STILL TO COORDINATE', 'Slab overhang reinforcement, its waterproofing and drip groove, fin fixings against wind, parapet reinforcement and movement joints, guard anchors, falls and outlets. Confirm how the permit treats the 0.30 m slab overhang on the south side.'),
    ]: y = house.block(c, 225, y, title, body, 173)


def elevation_sheet(c):
    base(c, 6, 'Two thin eaves, laterite below, lime above', 'FRONT / REAR ELEVATIONS 1:55 AT A3 / FULL PROJECTED HEIGHTS, WITHOUT PERSPECTIVE')
    for x, label, fn in ((28, 'FRONT / EAST', front), (231, 'REAR / WEST', rear)):
        house.tx(c, x, 243, label, 10, house.TEAL, True); p = Plan(c, x, 60, 1000/55); fn(p)
        p.line(-.25, 0, 6.3, 0, house.MUTED, .6); p.dims('x', -.55, 0, [6], size=6); levels(p, 6.06, LEVELS if fn is front else [l for l in LEVELS if 'RAIL' not in l[1]])
    house.para(c, 28, 41, 'Openings are the R20 ones. The study window sits in a square lime box with four teak-tone fins. The balcony has a clear glass rail, 1.20 m high with a teak-tone handrail. A 0.60 m wide screen of small terracotta blocks stands at the slab edges, with a plain closed wall behind it. Floors stay 2.53 m clear; the openings are 2.15 m seen from the road.', 172, 8, 4.4)
    house.para(c, 231, 41, 'The rear uses the same parts: laterite around the ground window, a 0.60 m eave over the drying balcony, and teak-tone fins closing its north side (sheet 13). The 0.80 m work canopy, steps, vents, fans and charcoal rear door stay. The tank stands behind the parapet.', 172, 8, 4.4)


def setbacks(c):
    base(c, 10, 'Setbacks, height and the roof exit', 'LONGITUDINAL MASSING PROFILE 1:50 / ENCLOSURE NORTH ELEVATION 1:35 AT A3')
    house.tx(c, 27, 243, 'SOUTH-WING PROFILE / FRONT AT LEFT', 10, house.TEAL, True)
    p = Plan(c, 34, 42, 20); t = X['parapet']['thickness']
    slab(p, -.60, 10.30, (6.30, RF)); stair_top(p, roof.HEAD[1], roof.HEAD[3], .45, .45)
    for x in (0, 9.70-t): p.fill_rect(x, RF, x+t, X['parapet']['top'], COL['lime'], 1, .4)
    p.dims('x', 5.85, -.60, [.60, 2.12, 4.16, 3.42, .60], size=6.5); p.dims('y', 10.75, RF, [2.40], size=6, side=-1)
    p.fill_rect(2.75, 7.5, 5.65, 8.3, white); p.text(4.2, 8.0, 'SETBACK STAIR ROOM', 7, True); p.text(4.2, 7.65, '2.40 m clear above roof landing', 6, col=house.MUTED)
    p.text(0, 5.4, 'FRONT', 6, True, col=house.TEAL, align='l'); p.text(9.70, 5.4, 'REAR', 6, True, col=house.TEAL, align='r')
    house.para(c, 28, 139, 'Parapet +7.55 m at both ends; stair slab and highest point +9.00 m. Teak-tone fins cover the stair-room walls. This is a massing profile, not a stair section.', 203, 8, 4.5)
    house.tx(c, 260, 243, 'ROOF EXIT / NORTH SIDE', 10, house.TEAL, True)
    e = Plan(c, 267, 147, 1000/35); e2 = Plan(c, 267, 147-RF*1000/35, 1000/35); stair_top(e2, 0, 4.16, .45, .45, [(.23, RF, .90, 2.10)])
    house.glazing(e, .23, 0, .90, 2.10, 'door', COL['teak']); e.line(-.10, 0, 4.25, 0, house.MUTED, .6); e.dims('x', -.48, 0, [4.16], size=7)
    house.para(c, 261, 121, 'The door sits near the front end of the north wall and opens outward onto the roof. The 0.45 m slab overhang shelters it. Confirm the finished threshold and landing drainage together.', 133, 8, 4.5)
    y = house.block(c, 28, 119, 'FULL STAIR GEOMETRY RETAINED', 'The south dog-leg stair climbs another 3.00 m: 17 equal risers of 176.47 mm, 250 mm treads, and 900 mm clear flights and landing. See sheet 08 for the developed stair profile.', 202)
    house.block(c, 28, y, 'HEIGHT AND AREA ARE EXPLICIT', 'Roof landing +6.45 m; slab underside +8.85 m; slab top and highest point +9.00 m. The stair room is 9.40 m2 and the combined study area 127.38 m2 / 1,371.08 sq ft. Eaves and the slab overhang are not counted as floor area here; confirm this with the permit office.', 202)


def landscape(c):
    base(c, 11, 'Garden, drive and boundary', 'LANDSCAPE PLAN 1:100 AT A3 / PLANT POSITIONS INDICATIVE / WELL AND SEPTIC POSITIONS AS SHEET 02')
    p = Plan(c, 40, 61, 10); b, g = X['boundary'], X['landscape']; t = b['thickness']
    grass, stone, pebble, bed = HexColor('#cfdcbc'), HexColor('#d5d0c5'), HexColor('#aaa79f'), HexColor('#b5c99f')
    p.fill_rect(-.5, -3.0, 10.2, 0, HexColor('#e2e6e7')); p.fill_rect(0, 0, 9.7, 16.8, grass)
    # Drive: granite cobbles with grass joints over the whole south strip, as in the v2 pictures.
    p.fill_rect(.10, t, 2.60, 14.30, stone)
    for k in range(1, int(14.15/.30)+1):
        z = t+k*.30; p.line(.10, z, 2.60, z, COL['leaf'], .45)
        for j in range(5): x = .35+j*.50+(.25 if k % 2 else 0); p.line(x, z-.30, x, z, COL['leaf'], .3) if x < 2.6 else None
    p.rect(.10, 3.70, 2.60, 8.70, house.TEAL, .8, dash=[3, 2]); p.fill_rect(1.20, 4.9, 1.50, 7.5, white); p.text(1.40, 6.2, 'CAR BAY 2.50 x 5.00', 5.6, True, rot=90, col=house.TEAL)
    # Entry: large slabs from the gate to the steps.
    for k in range(4): p.fill_rect(5.95, t+.08+k*.50, 8.35, t+.50+k*.50, stone, 1, .25)
    p.steps(5.95, 8.35, 3, 3, tread=.28)
    # Front bed with one tree, and the north path.
    p.fill_rect(2.75, t, 5.75, 2.90, bed); p.fill_rect(8.75, 2.3, 9.62, 12.7, pebble)
    for k in range(16): p.fill_rect(8.92, 2.45+k*.64, 9.45, 2.90+k*.64, stone, 1, .25)
    # Rear: work pad, lawn and back planting.
    p.fill_rect(2.7, 12.77, 8.7, 14.30, stone); p.fill_rect(.15, 15.95, 9.55, 16.65, bed)
    p.rect(2.7, 14.30, 8.7, 15.95, COL['laterite'], 1.4)
    c.setFillColor(house.INK)
    p.fill_rect(2.63, 3, 8.7, 12.77, white); p.rect(2.63, 3, 8.7, 12.77, house.INK, 1)
    for z0, z1 in ((2.4, 3.0), (12.77, 13.37)): p.rect(2.70, z0, 8.7, z1, house.DARK, .5, dash=[2, 1.5])
    q = X['frontScreen']; p.fill_rect(q['x'][0]+2.70, 3+q['y'][0], q['x'][1]+2.70, 3+q['y'][1], COL['terracotta'])
    p.text(5.7, 8.2, 'HOUSE 6.07 x 9.77', 9, True, col=house.TEAL); p.text(5.7, 7.6, 'R20 PLAN UNCHANGED', 6, col=house.MUTED)
    def plant(x, y, r, n=8):
        for k in range(n):
            a = 2*math.pi*k/n; p.circle(x+math.cos(a)*r*.5, y+math.sin(a)*r*.5, r*.5, COL['leafDark'], .35)
    tx0, ty0, tr = g['tree']; p.circle(tx0, ty0, tr, COL['leafDark'], .9); p.circle(tx0, ty0, .08, COL['laterite'], 1.4); p.text(tx0, ty0+.28, 'FRANGIPANI', 4.6, col=house.INK)
    for x, y, r in ((3.05, .5, .28), (3.1, 2.2, .32), (5.35, .5, .30), (5.3, 2.2, .32), (9.2, 2.12, .16)): plant(x, y, r)
    for k in range(13): plant(.55+k*.72, 16.3, .30)
    q = X['well']; p.circle(*q['centre'], q['radius'], house.TEAL, 1); p.circle(*q['centre'], q['radius']-.10, house.TEAL, .5); p.text(q['centre'][0], q['centre'][1]+.47, 'WELL', 4.6, col=house.TEAL)
    p.fill_rect(8.85, 13.30, 9.55, 14.30, stone, 1, .3); p.text(9.20, 13.75, 'SEPTIC', 4.4, col=house.MUTED)
    p.text(5.7, 13.5, 'WORK PAD', 5.6); p.text(5.7, 15.05, 'LAWN', 6.5, True); p.text(5.7, 14.45, 'LATERITE EDGE', 4.4, col=COL['laterite'])
    p.text(7.15, 1.05, 'GRANITE SLABS', 5); p.text(4.2, 2.46, 'LEDGE ABOVE', 4.2, col=house.MUTED)
    p.rect(0, 0, 9.7, 16.8, house.INK, 1.2)
    for x0, x1 in ((b['carGate'][1], b['entryGate'][0]), (b['entryGate'][1], 9.7)): p.fill_rect(x0, 0, x1, t, COL['terracotta'], 1, .4)
    for x0, x1 in (b['carGate'], b['entryGate']): p.line(x0, 0, x1, 0, white, 2); p.line(x0, .02, x1, .02, COL['metal'], 1.2)
    p.text(1.35, -.45, 'CAR GATE 2.60', 5.4); p.text(6.52, -.45, 'ENTRY GATE 1.15', 5.4); p.text(4.85, -1.9, 'EAST / PRIVATE ROAD 3.60 m', 7, True)
    p.dims('y', -.75, 0, [3, 9.77, 4.03], size=7); house.compass(p, 11.6, 15.8)
    # Boundary wall elevation, 1:50.
    house.tx(c, 175, 240, 'ROAD BOUNDARY / ELEVATION 1:50', 10, house.TEAL, True); e = Plan(c, 178, 196, 20)
    for x0, x1 in ((b['carGate'][1], b['entryGate'][0]), (b['entryGate'][1], 9.7)):
        e.fill_rect(x0, 0, x1, b['wallTop'], COL['lime'], 1, .3); jaali(e, x0+.35, b['jaaliBand'][0], x1-.35, b['jaaliBand'][1])
        e.fill_rect(x0-.02, b['wallTop']-.05, x1+.02, b['wallTop'], COL['stone'])
    for x0, x1 in ((b['carGate'][1], b['carGate'][1]+.35), (b['entryGate'][0]-.35, b['entryGate'][0]), (b['entryGate'][1], b['entryGate'][1]+.35)): e.fill_rect(x0, 0, x1, b['pierTop'], COL['lime'], 1, .3)
    for x0, x1 in (b['carGate'], b['entryGate']): e.rect(x0, .05, x1, 1.20, COL['metal'], 1.1); pickets(e, x0, x1, .05, 1.20, .10)
    e.text(b['entryGate'][1]+.175, .95, '23', 7, True, col=COL['metal']); e.text(b['entryGate'][1]+.175, .77, '09', 7, True, col=COL['metal'])
    e.line(-.1, 0, 9.85, 0, house.MUTED, .6); e.dims('x', -.45, 0, [b['carGate'][1], 3.30, 1.15, 2.60], size=6.5)
    y = 173
    for title, body in [
        ('ROAD BOUNDARY', 'A low lime-rendered wall, 0.80 m high with a granite coping, carries a 0.40 m band of terracotta jaali. Piers stand 1.25 m high. Both gates are slim vertical charcoal bars, so the garden and the well stay visible from the road. Gate positions are unchanged.'),
        ('DRIVE AND ENTRY', 'Granite cobbles with open grass joints cover the south strip. They let rain soak in and keep it from looking like a road; bed them for the weight of a car. Broad flamed-granite slabs lead from the entry gate to the steps. Use a non-slip finish throughout.'),
        ('PLANTING', 'One frangipani in the front bed, pruned to about 3 m so it does not cover the kitchen window. Ferns, calathea, philodendron and heliconia under it, areca at the sit-out, and pots on the balcony. Only low plants round the well. Native or well-adapted plants only need regular water in the dry months.'),
        ('REAR GARDEN', 'The 4.03 m garden keeps its paved work pad, lawn and laterite edge. A planted strip 0.70 m deep softens the rear wall. Keep roots and planting clear of the septic tank, its soak pit and the well.'),
        ('WELL', 'The well keeps its sheet 02 place in the north-east corner: a stone ring 0.80 m high with a granite rim, a locked grille cover and a slim pulley frame. Ring size and position are indicative.'),
        ('CONFIRM ON SITE', 'Boundary line, road level, gate swing or slide, car turning from the 3.60 m road, surface falls and drain outlets. Sheet 02 gives the well and septic separation basis.'),
    ]: y = house.block(c, 175, y, title, body, 218)


def appearance(c):
    base(c, 12, 'Exterior v2 appearance', 'GENERATED APPEARANCE STUDIES / NOT TO SCALE / DIMENSIONED PLANS AND ELEVATIONS GOVERN')
    for name, label, x, y in (('v2-19-front.png', 'FRONT FROM THE ROAD', 20, 143), ('v2-21-front-parking.png', 'FRONT AND SOUTH SIDE', 213, 143),
                              ('v2-20-rear.png', 'REAR, RAISED VIEW', 20, 37), ('v2-22-rear-corner.png', 'REAR WORK AREA AND DRYING BALCONY', 213, 37)):
        photo(c, name, x, y, 187, 100); house.tx(c, x, y-4.5, label, 7.5, house.MUTED)
    house.para(c, 20, 27, 'These pictures were generated from renders of the 3D house model with this design applied. Where they differ from sheets 06, 11, 13 and 14 in size or position, the drawings govern.', 376, 7.5, 4)


def sides(c):
    base(c, 13, 'Side elevations', 'SOUTH AND NORTH ELEVATIONS 1:65 AT A3 / FRONT PROJECTIONS SHOWN IN PROFILE')
    for x, wall, label in ((38, 'south', 'SOUTH / CAR SIDE, FRONT AT RIGHT'), (230, 'north', 'NORTH / WALKWAY SIDE, FRONT AT LEFT')):
        house.tx(c, x-12, 238, label, 10, house.TEAL, True); p = Plan(c, x, 78, 1000/65); side(p, wall); p.dims('x', -.55, 0, [DEPTH], size=6.5)
    y = 62
    house.block(c, 26, y, 'SOUTH WALL', 'Plain lime render with the two stacked stair windows under 0.30 m lime hoods. Laterite turns the front corner for 1.00 m, 40 mm thick, leaving 2.59 m for the 2.50 m car bay. The parapet line runs unbroken past the stair room, and its teak-tone fins start above the coping.', 170)
    house.block(c, 218, y, 'NORTH WALL', 'A plain lime wall closes the sit-out and front balcony and runs forward to the terracotta screen at the slab edges. Upright teak-tone fins close the work area and drying balcony, for privacy with moving air. The windows are unchanged, and nothing projects into the 1.00 m path.', 170)


def materials(c):
    base(c, 14, 'Front section and material schedule', 'SECTION THROUGH SIT-OUT AND BALCONY 1:40 AT A3 / CONCEPT DETAIL, REINFORCEMENT NOT SHOWN')
    p = Plan(c, 80, 42, 25); cut = HexColor('#c9c6bf'); s = X['balconyRail']; w = X['sideWall']; top = FF+s['height']
    p.fill_rect(-1.5, -.12, 1.9, 0, HexColor('#d9d2c2'))
    for z0, z1 in ((GF, 3.30), (FF, 6.30)): p.fill_rect(-w['projection'], z0, 1.20, z1, HexColor('#efe3d6'))  # the side wall lining beyond
    q = X['frontScreen']
    for z0, z1 in q['z']: p.fill_rect(q['y'][0], z0, q['y'][1], z1, COL['terracotta'])
    p.fill_rect(q['y'][0], 0, 0, GF, HexColor('#efe3d6'))
    for i in range(3): p.fill_rect(-.28*(3-i), .15*i, 1.9, .15*(i+1), cut)
    for z in (X['ledge'], X['eave']):
        p.fill_rect(-.60, z['z'][0], 1.9, z['z'][1], cut, 1, .5); p.fill_rect(-.56, z['z'][0]-.04, 1.20, z['z'][0]-.01, COL['teak'])
    for z0, z1, openings in ((GF, 3.30, 2.20), (FF, 6.30, 2.20)):
        t = house.MAIN['GF' if z0 == GF else 'FF']; p.fill_rect(1.20, z0+openings, 1.20+t, z1, cut, 1, .5); p.fill_rect(1.18+t/2, z0, 1.23+t/2, z0+openings, house.GLASS, 1, .3)
    p.fill_rect(-.012, FF+.02, .012, top-s['handrail'], house.GLASS, 1, .3); p.fill_rect(-.03, FF, .03, FF+.08, COL['metal']); p.fill_rect(-.03, top-s['handrail'], .03, top, COL['teak'], 1, .3)
    pickets(p, 0, .001, RF, GUARD)
    p.dims('x', 7.85, -.60, [.60, 1.20], size=6.5); p.dims('y', 2.15, GF, [2.85, .15, 2.85, .15], size=6.5, side=-1)
    p.dims('y', -.95, FF, [s['height']], size=6)
    for x, z, t in ((.60, 5.2, 'BALCONY'), (.60, 1.7, 'SIT-OUT')): p.text(x, z, t, 6.5, True)
    for (x, z), (lx, lz), t in (((-.5, 6.28), (-1.05, 5.85), 'Teak-tone aluminium soffit'), ((-.57, 6.31), (-1.05, 6.75), 'Drip groove, 40 mm in'), ((-.02, 4.1), (-1.30, 4.95), 'Clear laminated safety glass'), ((-.57, 3.33), (-1.05, 2.9), 'Drip groove, 40 mm in'), ((-.04, 4.63), (-1.05, 5.3), 'Teak-tone handrail'), ((-.54, 1.2), (-1.05, 1.5), 'Terracotta screen beyond'), ((-.25, 1.9), (-1.05, 2.3), 'Closed side wall beyond')):
        p.line(x, z, lx, lz, house.BLUE, .4); p.text(lx-.04, lz-.03, t, 5.6, col=house.BLUE, align='r')
    house.tx(c, 160, 240, 'MATERIALS', 10, house.TEAL, True); y = 232
    for x, t in ((170, 'FINISH'), (224, 'WHERE'), (310, 'CARE')): house.tx(c, x, y, t, 6.5, house.MUTED, True)
    rows = [('lime', 'Mineral lime render', 'Warm off-white, fine hand-trowelled', 'All main walls, window box, north side wall, parapet, boundary wall', 'Wash yearly; recoat every 5 to 7 years, sooner on faces that take driving rain'),
            ('laterite', 'Sawn laterite cladding', '40 mm, about 380 x 190 mm, thin recessed joints', 'Ground floor: front south half with 1.00 m south return, and around the rear window', 'Breathable water repellent, renewed as the supplier states; brush off algae'),
            ('terracotta', 'Terracotta jaali', '120 mm blocks, 120 mm deep, on the front screen; 200 x 200 x 150 mm in the road wall', 'Front screen (120 x 120 mm blocks) and the band in the road boundary wall', 'Fired colour is permanent; wash dust from the holes and check screen fixings after each monsoon'),
            ('teak', 'Teak-tone aluminium', 'Wood-grain powder coat, no real timber outside except the front door', 'Soffits, balcony handrail, side-wall lining, window and stair-room fins, rear north screens, tank-yard slats', 'Wash only; check fin fixings after each monsoon'),
            ('stone', 'Grey granite', 'Flamed or honed, non-slip', 'Steps, copings, plinth, entry slabs, drive cobbles', 'Wash; keep joints open on the drive'),
            ('glass', 'Clear safety glass', 'Laminated, thickness by the supplier and engineer', 'Front balcony rail', 'Wash monthly; keep the base channel drained'),
            ('metal', 'Charcoal metal', 'Powder-coated aluminium and steel', 'Window sashes and grills as R20, rails, gates, lights', 'Touch up chips before they rust')]
    y -= 5
    for key, name, spec, where, care in rows:
        c.setFillColor(COL.get(key, house.GLASS)); c.setStrokeColor(house.LINE); c.rect(160*mm, (y-9)*mm, 7*mm, 10*mm, fill=1, stroke=1)
        house.tx(c, 170, y-1.5, name, 8, house.INK, True)
        low = min(house.para(c, 170, y-6, spec, 50, 6.8, 3.4) or y-13, house.para(c, 224, y-1.5, where, 82, 7, 3.6) or y-13, house.para(c, 310, y-1.5, care, 86, 7, 3.6) or y-13)
        y = min(low, y-13)-2.5; c.setStrokeColor(house.LINE); c.setLineWidth(.3); c.line(160*mm, (y+2.5)*mm, 398*mm, (y+2.5)*mm)
    y -= 4
    y = house.block(c, 160, y, 'FOR THE STRUCTURAL ENGINEER', 'New loads against R20: the glass balcony rail and its base fixing, the terracotta screen at the slab edges with its frame, ties and ground plinth, the thin wall behind it, the 0.45 m overhang of the stair-room slab, a 1.10 m masonry parapet round the south wing, 40 mm stone cladding and the fin screens. The slab projections replace the 0.60 m charcoal frames. Nothing here is sized.', 236)
    house.block(c, 160, y, 'SAMPLES TO APPROVE FIRST', 'Ask for a 1 m2 wall sample with laterite, lime render and one screen block side by side, and look at it wet as well as dry. Laterite varies from quarry to quarry. Care intervals are general guidance, so follow each supplier.', 236)


_outer = house.outer


def outer(p, floor):
    """v1 walls and openings, with the v2 exterior laid over the parts it replaces."""
    _outer(p, floor)
    n = 5.85-house.grow(floor); w = X['sideWall']; x0, x1 = w['x']; r = X['rearScreens']
    # Front north side: one closed wall from the slab edge back to the room wall, lined in teak-tone boards.
    p.fill_rect(5.57, .02, x0, 1.2, house.SAND); p.fill_rect(5.60, -.05, 6, 0, white)
    q = X['frontScreen']; y0, y1 = q['y']
    p.wall(x0, 0, x1, 1.2); p.wall(w['frontX'], y1, x1, 0); p.fill_rect(x0-.03, 0, x0, 1.2, COL['teak']); p.fill_rect(w['frontX']-.03, y1, w['frontX'], 0, COL['teak'])
    p.fill_rect(q['x'][0], y0, q['x'][1], y1, COL['terracotta'])
    for i in range(5): m = q['module']; p.fill_rect(q['x'][0]+(i+.2)*m, y0+.03, q['x'][0]+(i+.8)*m, y1-.03, white)
    p.text(STEP_END+.06, y0-.20, 'BLOCK SCREEN 0.60', 4.2, col=house.MUTED, align='l')
    # Rear north side: upright fins between the room wall and the corner pier.
    p.fill_rect(n, r['y'][0], 6, r['y'][1], house.PALE); k = round((r['y'][1]-r['y'][0]-r['fin'][0])/r['pitch'])
    for i in range(k+1): y = r['y'][0]+i*(r['y'][1]-r['y'][0]-r['fin'][0])/k; p.fill_rect(6-r['fin'][1], y, 6, y+r['fin'][0], COL['teak'])
    if floor == 'FF':
        a, b = X['balconyRail']['x']; p.fill_rect(a, -.03, b, .03, white); p.rect(a, -.02, b, .02, house.BLUE, .6); p.text((a+b)/2, -.20, 'GLASS RAIL 1.20 HIGH', 4.2, col=house.BLUE)
        w = X['windowBox']; p.rect(w['outer'][0], -w['projection'], w['outer'][2], 0, house.INK, .5)
        for x in w['fins']['x']: p.fill_rect(x, -w['fins']['depth'], x+w['fins']['width'], 0, COL['teak'])
        p.text(6.17, .40, 'CLOSED SIDE WALL', 4.2, rot=90, col=house.MUTED)
    else:
        t, a = X['laterite']['thickness'], house.west('GF')
        p.fill_rect(a-t, -t, 3.25, 0, COL['laterite']); p.fill_rect(a-t, -t, a, X['laterite']['southReturn'], COL['laterite'])
        p.fill_rect(a, DEPTH, 3.10, DEPTH+t, COL['laterite'])
    p.text(6.17, 9.0, 'FIN SCREEN', 4.2, rot=90, col=house.MUTED)


def validate():
    """The v2 skin may not move a room, an opening or a setback."""
    d = house.validate(); e = X
    assert e['eave']['z'][1] == RF and e['ledge']['z'][1] == FF
    for s in (e['eave'], e['ledge']): assert s['projection'] <= .60 and 0 <= s['x'][0] < s['x'][1] <= W
    q, w = e['balconyRail'], e['sideWall']; assert q['height'] >= 1.10 and q['x'][1] == w['x'][0] and w['x'][1] == W and w['projection'] <= e['ledge']['projection']
    assert d['setbacks_m'] == V1['setbacks_m'] and d['both_floors_sqft'] == V1['both_floors_sqft']
    k = e['frontScreen']; assert k['x'][1] == W and -k['y'][0] <= e['ledge']['projection'] and [z for z, _ in k['z']] == [GF, FF]
    door = next(o for o in house.FRONT_GF if o[4] == 'door'); assert k['x'][0]-(door[0]+door[1]) >= 1.0  # the way to the front door stays open
    a, b, c1, t = e['windowBox']['outer']; x, w, s, h, _ = house.FRONT_FF[0]; k = e['windowBox']['wall']
    assert a+k <= x and c1-k >= x+w and b+k <= FF+s and t-k >= FF+s+h and t < e['eave']['z'][0]
    for f in e['windowBox']['fins']['x']: assert x+w+.045 <= f and f+e['windowBox']['fins']['width'] <= c1-k
    assert d['setbacks_m']['south_parking_strip']-e['laterite']['thickness'] >= 2.50
    assert e['parapet']['top']-RF >= 1.10-1e-9
    r = e['stairRoof']; assert r['z'] == [8.85, 9.0] and r['plan'][0] >= -.33  # R20 slab; 2.40 m headroom; car strip
    assert r['fins']['z'][0] >= RF and r['fins']['z'][1] <= r['z'][0]
    return d


SHEETS = [('00-cover', 'Cover, index and design basis', cover), ('01-site', 'Site, parking and main-floor area', house.site),
          ('02-ground', 'Ground floor', None), ('03-first', 'First floor', None), ('04-roof-plan', 'Roof plan', roof_sheet),
          ('05-elevations', 'Front and rear elevations', elevation_sheet), ('06-under-stair', 'Under-stair composition', None),
          ('07-stair-section', 'Developed stair profile', roof.sheet2), ('08-structural-framing', 'Conceptual structural framing', framing.sheet),
          ('09-roof-setbacks', 'Roof setbacks and exit', setbacks), ('10-landscape', 'Garden, drive and boundary', landscape),
          ('11-appearance', 'Exterior v2 appearance', appearance), ('12-side-elevations', 'Side elevations', sides),
          ('13-materials', 'Front section and materials', materials)]


def main():
    global PAGE_NUMBER
    house.base = roof.base = integrated.base = base
    revision.install()
    house.outer = outer
    ex = house.FITOUT['exterior']['facadeFrames']['planExtents']  # dashed overhead lines only; in memory, not in the v1 file
    # The v1 balcony pier shrinks to the side wall, so the clear balcony width on the plan is the v2 one.
    house.FITOUT['exterior']['facadeFrames']['corners']['balconyPier']['box'][0] = X['sideWall']['x'][0]
    house.FITOUT['exterior']['balconyWallLight']['face'] = round(X['sideWall']['x'][0]-X['sideWall']['lining'], 3)
    # 23 Dec 2026: the old look's charcoal planter under its frame leg is not part of this look; the block screen stands there.
    house.FITOUT['exterior'].pop('sitoutPlanter', None)
    # 23 Dec 2026: the solid front roof parapet and the front wall lights are old look only.
    house.FITOUT['terrace'].pop('frontParapet', None); house.FITOUT['exterior'].pop('frontWallLights', None); house.FITOUT['exterior'].pop('rearWallLight', None)
    house.FITOUT['exterior']['windowHoods']['walls'] = ['south']  # 23 Dec 2026: the north hoods are the old look's
    ex.update(groundFront=X['ledge']['x'], firstFront=X['eave']['x'], firstRear=X['eave']['x'])
    dims = validate()
    draw = {'02-ground': house.ground_sheet, '03-first': house.first_sheet, '06-under-stair': house.detail_sheet}
    c = canvas.Canvas(str(PDF), pagesize=house.PAGE, pageCompression=1)
    c.setTitle('Hensal - Exterior V2, Laterite and Lime'); c.setAuthor('Hensal residence - design review set')
    for PAGE_NUMBER, (slug, title, fn) in enumerate(SHEETS, 1):
        c.bookmarkPage(slug); c.addOutlineEntry(f'{PAGE_NUMBER:02d} - {title}', slug, 0); (fn or draw[slug])(c); c.showPage()
    c.save()
    missing = set(SWAPS)-used
    assert not missing, f'v1 wording changed, so these v2 replacements no longer apply: {missing}'
    (OUT/'sheets').mkdir(exist_ok=True)
    with pymupdf.open(PDF) as doc:
        assert len(doc) == TOTAL
        for pg, (slug, _, _) in zip(doc, SHEETS): pg.get_pixmap(matrix=pymupdf.Matrix(1.3, 1.3), alpha=False).save(OUT/'sheets'/f'{slug}.png')
        if '--guides' in sys.argv:  # clean elevation crops, used as geometry references for the pictures
            (HERE/'guides').mkdir(exist_ok=True); pg = doc[5]; k = 72/25.4; H = pg.rect.height
            for name, x in (('front', 28), ('rear', 231)):
                r = pymupdf.Rect((x-7)*k, H-240*k, (x+118)*k, H-57*k); pg.get_pixmap(matrix=pymupdf.Matrix(3, 3), clip=r, alpha=False).save(HERE/'guides'/f'{name}.png')
    keep = ('ground_envelope_sqft', 'first_envelope_sqft', 'both_floors_sqft', 'setbacks_m', 'room_boxes_m', 'window_schedule')
    same = {k: dims[k] for k in keep}; rooms = dict(same['room_boxes_m']); same['room_boxes_m'] = rooms; balcony = rooms.pop('f-balcony')
    assert all(V1['room_boxes_m'][k] == v for k, v in json.loads(json.dumps(rooms)).items())
    (OUT/'dimensions.json').write_text(json.dumps({'unchanged_from_R20': same, 'changed_from_R20': {'f-balcony': balcony}, 'exterior_v2': X}, indent=1)+'\n')
    print(PDF)


if __name__ == '__main__':
    main()
