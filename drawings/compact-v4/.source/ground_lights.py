"""Sheet 13 of both plan sets: LED profile lines on the ground floor ceiling, for quotes (24 Dec 2026, owner request).

Positions and lengths come from model/src/ground-lights.json, which the 3D model reads too: 'new' for drawings/new-layout,
'current' for this folder."""
from math import ceil, hypot
from pathlib import Path
import json
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor, white
import make_ensuite_plans as house
import under_stair_revision as revision

HERE = Path(__file__).resolve().parent
DATA = json.loads((HERE.parents[2]/'model/src/ground-lights.json').read_text())
WARM, COOL, EDGE, WIRE, CANE = (HexColor(h) for h in ('#ffb000', '#35b6e6', '#5a3d00', '#b3261e', '#dcc08a'))
INK, Plan, FT = house.INK, house.Plan, 3.28084
# Where each plan's room names and size lines go, clear of the light lines.
MOVE = {'new': {'LIVING': (4.52, 4.62), 'KITCHEN': (1.86, 1.77)}, 'current': {'LIVING': (4.44, 2.20), 'KITCHEN': (1.86, 1.77)}}
SIZES_Y = {'new': 5.20, 'current': 1.80}
PENDANT = {'new': 'P: the small cane pendant over the dining table, already in the design. The table is under the stair, so it gets no ceiling line.',
           'current': 'P: the dimmable cane pendant over the dining table, already in the design. L2 stops before it.'}


class Clear:
    def __init__(self, p, key): self.p, self.key = p, key
    def __getattr__(self, n): return getattr(self.p, n)
    def text(self, x, y, s, *a, **k):
        if s not in ('FACE EAST', 'OPEN ACCESS'): self.p.text(x, y, s, *a, **k)
    def label(self, x, y, s, *a, **k):
        for name, at in MOVE[self.key].items():
            if s.startswith(name): x, y = at
        self.p.label(x, y, s, *a, **k)


def length(l): return hypot(l['to'][0]-l['from'][0], l['to'][1]-l['from'][1])


def check(key):
    """Every line stays on the flat ceiling of its room, clear of the beams, kitchen lofts and pendant."""
    D = DATA[key]
    beams = [b['box'] for b in json.loads((HERE.parents[2]/'model/src/structural-frame.json').read_text())['beams']]
    rooms = {'living': (3.25, 1.42, 5.78, 6.10), 'kitchen': (.15, .22, 3.03, 2.08)}
    px, py = D['pendant']
    for l in D['lines']:
        x0, x1 = sorted((l['from'][0], l['to'][0])); y0, y1 = sorted((l['from'][1], l['to'][1])); r = rooms[l['room']]
        assert r[0]+.15 <= x0 and x1 <= r[2]-.15 and r[1]+.15 <= y0 and y1 <= r[3]-.15, l
        for b in beams+(house.FITOUT['kitchen']['lofts']['boxes'] if l['room'] == 'kitchen' else [])+[[px-.35, py-.35, px+.35, py+.35]]:
            assert x1+.05 < b[0] or x0-.05 > b[2] or y1+.05 < b[1] or y0-.05 > b[3], (key, l, b)


def tag(p, x, y, s, fill):
    c = p.c; c.saveState(); c.setFillColor(fill); c.setStrokeColor(EDGE); c.setLineWidth(.6)
    c.circle(p.X(x), p.Y(y), p.L(.17), stroke=1, fill=1); c.restoreState(); p.text(x, y-.05, s, 7, True, col=INK)


def plan(c, key, quiet):
    D = DATA[key]; p = Plan(c, 44, 45, 1000/55)
    revision.ground(Clear(quiet(p), key)); house.compass(Plan(c, 0, 0, 10), 23.4, 22.1)
    # Fade the plan so the lights stand out.
    c.saveState(); c.setFillColor(white); c.setFillAlpha(.52); c.rect(17*mm, 24*mm, 151*mm, 222*mm, stroke=0, fill=1); c.restoreState()
    for w in D['wires']:
        for a, b in zip(w, w[1:]): p.line(*a, *b, WIRE, .8, dash=[2.5, 2])
    for l in D['lines']:
        (x0, y0), (x1, y1) = l['from'], l['to']; h, m = .045, length(l)
        dx, dy = (0, h) if y0 == y1 else (h, 0); s = f'{m:.2f} m / {l["kelvin"]}K'
        p.fill_rect(x0-dx, y0-dy, x1+dx, y1+dy, WARM if l['kelvin'] < 3500 else COOL); p.rect(x0-dx, y0-dy, x1+dx, y1+dy, EDGE, .6)
        if dy: tag(p, (x0+x1)/2, y0, l['id'], white); p.text((x0+x1)/2, y0+.24, s, 6, True, col=INK)
        else:
            at = (y0+y1)/2 if m > 2 else y1-.30
            tag(p, x0, at, l['id'], white); p.text(x0+(.17 if x0 < 4.5 else -.13), at-.72, s, 6, True, 90, INK)
    for d in D['drivers']:
        x, y = d['at']; p.fill_rect(x-.11, y-.08, x+.11, y+.08, WIRE); p.text(x, y-.045, d['id'], 5.5, True, col=white)
    tag(p, *D['pendant'], 'P', CANE); tag(p, *D['passageLight'], 'C', HexColor('#fff3c4'))
    # Setting-out sizes from the finished walls.
    a, b, k = D['lines']
    p.dims('x', SIZES_Y[key], 3.25, [a['from'][0]-3.25, b['from'][0]-a['from'][0], 5.78-b['from'][0]], size=5.5)
    p.dims('y', 3.47, 1.42, [a['from'][1]-1.42, length(a), 6.10-a['to'][1]], size=5.5)
    if length(b) != length(a): p.dims('y', 4.98, 1.42, [b['from'][1]-1.42], size=5.5)
    p.dims('x', 1.36, .15, [k['from'][0]-.15, length(k), 3.03-k['to'][0]], size=5.5); p.dims('y', .42, .22, [k['from'][1]-.22], size=5.5)
    # Legend under the compass.
    q = Plan(c, 0, 0, 10); y = 19.2
    for s, f in (('3000K warm white', WARM), ('4000K neutral white', COOL)):
        q.fill_rect(17.3, y, 18.3, y+.16, f); q.rect(17.3, y, 18.3, y+.16, EDGE, .5); q.text(18.55, y, s, 6.5, col=INK, align='l'); y -= .6
    q.line(17.3, y+.08, 18.3, y+.08, WIRE, .8, dash=[2.5, 2]); q.text(18.55, y, 'wire route, guide', 6.5, col=INK, align='l'); y -= .6
    q.fill_rect(17.6, y-.04, 18.0, y+.22, WIRE); q.text(18.55, y, 'driver (power box)', 6.5, col=INK, align='l')


def sheet(c, key, base, quiet=lambda p: p):
    check(key); D = DATA[key]; lines = D['lines']; drv = {d['id']: d['place'] for d in D['drivers']}
    base(c, 13, 'Ground floor lights / LED profile lines', 'FOR LIGHTING QUOTES / 24 DEC 2026 / PLAN 1:55 AT A3 / PROFILES FIXED ON THE PLAIN CEILING, 2.85 M ABOVE THE FLOOR / NO GYPSUM, NO GROOVES')
    plan(c, key, quiet)
    total = sum(map(length, lines)); x, y = 246, 238
    house.tx(c, x, y, 'WHAT TO PRICE', 10, house.TEAL, True); y -= 7
    cols = [0, 11, 66, 83, 98, 117]
    for dx, s in zip(cols, ('LINE', 'WHERE', 'METRES', 'FEET', 'COLOUR', 'STRIP')): house.tx(c, x+dx, y, s, 7, house.MUTED, True)
    for l in lines:
        y -= 6
        for dx, s in zip(cols, (l['id'], l['where'], f'{length(l):.2f}', f'{length(l)*FT:.1f}', f'{l["kelvin"]}K', f'about {l["wattsPerMetre"]} W/m, 24 V')): house.tx(c, x+dx, y, s, 8, INK, dx == 0)
    y -= 2.2; c.setStrokeColor(house.LINE); c.line(x*mm, y*mm, (x+158)*mm, y*mm); y -= 5
    for dx, s in zip(cols, ('', 'TOTAL LIGHT LINE', f'{total:.2f}', f'{total*FT:.1f}')): house.tx(c, x+dx, y, s, 8.5, INK, True)
    y -= 11
    watts = [ceil(length(l)*l['wattsPerMetre']*1.25/10)*10 for l in lines]
    long = [l['id'] for l in lines if length(l) > 2.5]
    for title, body in [
        ('PROFILE AND STRIP', f'Surface-mounted aluminium profile about 25 to 35 mm wide with a frosted cover and end caps, fixed with clips, wall plugs and screws. Strip with at least 120 LEDs per metre and CRI 90 or more. For the 3.00 m length of {" and ".join(long)}, ask for one piece or a joint that does not show.'),
        ('SWITCHES', 'Three separate switches: L1, L2 and L3. For watching TV, use only one living line. Dimming is a good extra for the living room. Agree the switch positions on site.'),
        ('DRIVERS / RED BOXES', f'D1, {drv["D1"]}: one driver for L1, about {watts[0]} W, and one for L2, about {watts[1]} W. D2, {drv["D2"]}: one driver for L3, about {watts[2]} W. Leave air around them and keep them reachable. The supplier confirms the final sizes.'),
        ('WIRES / RED DASHED LINES', 'Shown as a guide, not a wiring drawing. Fix the pipe route, the ceiling outlets and the switch pipes before the slab is cast, and let the structural engineer agree any pipe that passes a beam. Do not cut a groove into the finished slab.'),
        ('OTHER LIGHTS SHOWN', PENDANT[key]+' C: one simple round LED ceiling light for the passage, which the lines do not reach. Price P and C separately.'),
        ('NOT SHOWN', 'Bedroom, bathroom, sit-out and rear work area lights, the strip under the kitchen wall cupboards and the basin mirror light. The engineer has still to design the beams: check the lines again if a beam moves.'),
    ]: y = house.block(c, x, y, title, body, 156)
    assert y > 14, y
