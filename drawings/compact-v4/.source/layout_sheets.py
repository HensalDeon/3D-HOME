"""Sheets 03, 07 and 11: ground floor, dining under the stair, and the south elevation (24 Dec 2026).

Every number of the living room and dining comes from model/src/dining-layout.json, which the 3D model reads too."""
from reportlab.lib.colors import HexColor, white
import make_ensuite_plans as house
import make_roof_study as roof
import under_stair_revision as revision

N = house.LIVING
D, SCREEN, CUP, TV = N['dining'], N['washScreen'], N['cupboard'], N['tvWall']
WIN = dict(zip(('wall', 'y', 'w', 'sill', 'height'), house.DINING_WIN))
INK, MUTED, TEAL, BLUE, DARK, WALL = house.INK, house.MUTED, house.TEAL, house.BLUE, house.DARK, house.WALL
OAK, OAKLIGHT, SEAT, CANE = house.OAK, house.OAKLIGHT, revision.SEAT, HexColor('#dcc08a')
GF, FF, RF = .45, 3.45, 6.45
Plan, size = house.Plan, revision.size


def ground_sheet(c):
    house.base(c, 3, 'Ground floor / dining under the stair, open living room', '24 DEC 2026 / PLAN 1:55 AT A3 / OUTSIDE AND MAIN INSIDE WALLS 220 MM INCLUDING PLASTER')
    p = Plan(c, 44, 45, 1000/55); revision.ground(p); house.compass(Plan(c, 0, 0, 10), 23.4, 22.1)
    y0, y1 = WIN['y'], WIN['y']+WIN['w']
    p.polyline([(-.95, 5.62), (-.40, 5.40), (-.10, 5.15)], TEAL, .5, True)
    p.text(-.98, 5.68, 'DINING WINDOW', 4.6, True, col=TEAL, align='c')
    y = 236
    for title, body in [
        ('DINING UNDER THE STAIR', f'A {size(D["table"])} m table for six stands inside the stair bay and does not pass the stair opening. Three sit on the fixed bench on the wash side, two on the bench on the stair side and one on a stool that slides under the table. There is at least 1.80 m from floor to stair around every seat. Sheet 07 has the details.'),
        ('SMALL SOUTH WINDOW', f'{WIN["w"]*1000:.0f} x {WIN["height"]*1000:.0f} mm, sill +{WIN["sill"]:.2f} m, head +{WIN["sill"]+WIN["height"]:.2f} m, beside the table and under the stair slab. Charcoal sash, oak lining, grill bars and a 300 mm hood match the other south windows. It is in the wall that carries the stair landing: the engineer must confirm the opening and its lintel. Sheet 11 shows it from outside.'),
        ('LIVING ROOM AND TV WALL', f'The whole north-east room is for sitting. A 55-inch TV and a low cabinet, {TV["cabinet"][2]-TV["cabinet"][0]:.2f} x {TV["cabinet"][3]-TV["cabinet"][1]:.2f} m, stand on the 220 mm wall of Ensuite 1. The L sofa seats five, two of them facing the TV. The rear route past the cabinet is {5.78-TV["cabinet"][2]:.2f} m wide.'),
        ('WASH BASIN', 'The 0.62 x 0.35 m basin stands under the landing and faces east. An oak and cane panel, 1.89 m high, separates it from the table, then only a 0.95 m bench back. The place where you stand is 0.65 m wide with 1.95 m clear height. Coordinate supply and waste behind the backing.'),
        ('BEDROOM, ENSUITE AND KITCHEN', 'Bedroom 1 has a 1500 x 1900 mm rear window, 1500 x 550 mm wardrobe with loft and 2000 x 1500 mm bed. Ensuite 1 has a 900 mm shower. The kitchen has uppers, hood, pantry, an angled sink run and a door that folds back flat; fridge at most 0.60 m wide. Outside and main inside walls are 220 mm, ensuite rear wall 180 mm, ensuite side wall 120 mm.'),
        ('STAIR', 'The ground stair has 17 risers at 176.47 mm: 5 starter, 7 west-flight and 4 upper-flight risers plus arrival. The 150 mm stair-side partition is open below +2.10 m with a 0.75 m header to the slab. A low cupboard fills the lowest part under the flight.'),
        ('DIRECTIONS AND STRUCTURAL COORDINATION', 'Southeast kitchen, southwest bedroom, northeast living, south stair. Not a Vastu certification. STAIR AND FRAME ARE CONCEPTUAL ONLY: members, landing supports, the dining window opening, reinforcement and connections require structural design. Partitions are not assumed load-bearing.'),
    ]: y = house.block(c, 246, y, title, body, 156)
    assert y > 14, y


def seated(q, x, seat, facing):
    """Scale figure, 1.30 m high when seated, seen from the side."""
    house.rr(q, x-.11, seat, .22, .56, .09, HexColor('#cfe3dc'), TEAL, .5)
    q.c.saveState(); q.c.setFillColor(HexColor('#cfe3dc')); q.c.setStrokeColor(TEAL); q.c.setLineWidth(.5)
    q.c.circle(q.X(x), q.Y(seat+.72), q.L(.115), stroke=1, fill=1); q.c.restoreState()


def bay_section(q):
    """Under the stair, looking south; plan y runs from the stair entry (left) to the bedroom wall (right)."""
    R, h = revision.R, revision
    U = lambda y: y-3.2
    q.fill_rect(0, 0, 2.9, 1.95, HexColor('#f7f4ee')); q.fill_rect(2.9, -.12, 3.0, 3.05, INK); q.fill_rect(0, -.12, 2.9, 0, revision.SLAB)
    house.glazing(q, U(WIN['y']), WIN['sill'], WIN['w'], WIN['height'], 'window')
    # Low cupboard: its top follows the flight.
    ya, yb = CUP['y']; top = lambda y: revision.lower_soffit(y)-CUP['gapUnderStair']
    revision.poly(q, [(U(ya), CUP['bottom']), (U(yb), CUP['bottom']), (U(yb), top(yb)), (U(ya), top(ya))], OAKLIGHT, INK, .5)
    q.fill_rect(U(ya)+.02, 0, U(yb)-.02, CUP['bottom'], MUTED); ym = (ya+yb)/2; q.line(U(ym), CUP['bottom'], U(ym), top(ym), INK, .35)
    # The flight and the landing, cut.
    pts = [(0, 5*R)]
    for i in range(6): pts += [(i*.25, (6+i)*R), (i*.25+.25, (6+i)*R)]
    pts += [(1.5, 12*R), (2.9, 12*R), (2.9, 12*R-h.LZONE), (1.5, 12*R-h.LZONE), (1.5, 11*R-h.WZONE), (0, 5*R-h.WZONE)]
    # The upper flight is nearer to the viewer and rises to the left, over the stair-side bench: dashed.
    q.polyline([(U(5.2), 12*R-h.LZONE), (U(4.2), revision.NOSE(1.9)-h.WZONE), (U(4.2), 2.85), (0, 2.85)], MUTED, .4)
    revision.poly(q, pts, revision.SLAB, INK, .7)
    # Table, benches and people.
    s = D['seatHeight']; fb, nb, t = D['farBench'], D['nearBench'], D['table']
    revision.wash_section(q, U)
    a = SCREEN['tall']; q.fill_rect(U(a[1]), 0, U(a[3]), SCREEN['tallTop'], OAK); q.rect(U(a[1]), 0, U(a[3]), SCREEN['tallTop'], INK, .45)
    q.fill_rect(U(a[1])+.012, SCREEN['splashTop'], U(a[3])-.012, SCREEN['tallTop']-SCREEN['frame'], CANE)
    q.fill_rect(U(fb[1]), 0, U(fb[3]), s-.04, OAKLIGHT); q.rect(U(fb[1]), 0, U(fb[3]), s-.04, INK, .45); q.fill_rect(U(fb[1]), s-.04, U(fb[3]), s, SEAT)
    q.fill_rect(U(nb[1]), s-.09, U(nb[3]), s, SEAT); q.rect(U(nb[1]), s-.09, U(nb[3]), s, INK, .45)
    for y in (nb[1]+.03, nb[3]-.07): q.fill_rect(U(y), 0, U(y)+.04, s-.09, OAK)
    seated(q, U(5.23), s, -1); seated(q, U(4.15), s, 1)
    q.fill_rect(U(t[1]), D['tableTop']-.04, U(t[3]), D['tableTop'], OAK); q.rect(U(t[1]), D['tableTop']-.04, U(t[3]), D['tableTop'], INK, .45)
    for y in (t[1]+.04, t[3]-.09): q.fill_rect(U(y), 0, U(y)+.05, D['tableTop']-.04, OAK)
    pd = D['pendant']; y, r = pd['at'][1], pd['diameter']/2
    q.line(U(y), pd['bottom']+2*r, U(y), revision.NOSE(6.1-y)-h.WZONE, INK, .5)
    q.c.saveState(); q.c.setFillColor(CANE); q.c.setStrokeColor(INK); q.c.setLineWidth(.4); q.c.circle(q.X(U(y)), q.Y(pd['bottom']+r), q.L(r), stroke=1, fill=1); q.c.restoreState()
    q.line(-.05, 0, 2.95, 0, MUTED, .5)
    # Heights and widths.
    q.text(U(5.62), 2.22, '1.95 CLEAR UNDER THE LANDING', 3.4, True, col=BLUE)
    q.text(.03, 2.70, 'ABOUT 2.5 CLEAR OVER', 3.4, True, col=BLUE, align='l'); q.text(.03, 2.58, 'THE STAIR-SIDE BENCH', 3.4, True, col=BLUE, align='l')
    q.text(U(4.55), 2.62, 'UPPER FLIGHT, NEARER TO YOU', 3.2, col=MUTED, align='l')
    q.text(U(3.6), .30, 'CUPBOARD', 3.4, col=INK); q.text(U(4.70), .84, 'WINDOW', 3.3, col=TEAL)
    q.dims('x', -.26, U(CUP['y'][0]), [CUP['y'][1]-CUP['y'][0]], size=4)
    q.dims('x', -.26, U(nb[1]), [nb[3]-nb[1], t[3]-t[1], a[1]-t[3], a[3]-a[1], 6.1-a[3]], size=4)
    q.text(.02, 3.10, '< STAIR ENTRY', 3.6, col=TEAL, align='l'); q.text(2.88, 3.10, 'BEDROOM WALL >', 3.6, col=TEAL, align='r')


def tv_elevation(q):
    """The Ensuite 1 wall, looking west; plan x runs left to right."""
    e = 4.475+house.SLIM
    q.fill_rect(3.03, 0, e, 2.85, WALL); q.rect(3.03, 0, e, 2.85, INK, .5)
    cb, pn, sc = TV['cabinet'], TV['panel'], TV['screen']
    q.fill_rect(pn[0], TV['cabinetTop'], pn[2], TV['panelTop'], OAK); q.rect(pn[0], TV['cabinetTop'], pn[2], TV['panelTop'], INK, .4)
    q.fill_rect(cb[0]+.03, 0, cb[2]-.03, TV['plinth'], MUTED)
    q.fill_rect(cb[0], TV['plinth'], cb[2], TV['cabinetTop'], OAKLIGHT); q.rect(cb[0], TV['plinth'], cb[2], TV['cabinetTop'], INK, .45)
    w = (cb[2]-cb[0])/TV['drawers']
    for i in range(1, TV['drawers']): q.line(cb[0]+i*w, TV['plinth'], cb[0]+i*w, TV['cabinetTop'], INK, .35)
    q.fill_rect(sc[0], TV['screenZ'][0], sc[2], TV['screenZ'][1], INK)
    q.text((sc[0]+sc[2])/2, sum(TV['screenZ'])/2-.03, '55 in SCREEN', 4.4, col=white)
    q.line(2.9, 0, e+.12, 0, MUTED, .5)
    q.dims('x', -.26, cb[0], [cb[2]-cb[0]], size=4); q.dims('y', e+.18, 0, [TV['cabinetTop'], TV['screenZ'][0]-TV['cabinetTop'], TV['screenZ'][1]-TV['screenZ'][0], TV['panelTop']-TV['screenZ'][1]], size=4, side=-1)


def dining_sheet(c):
    house.base(c, 7, 'Dining under the stair / wash basin and TV wall', 'PLAN 1:25, SECTION AND TV WALL 1:33 AT A3 / STRUCTURE IS CONCEPTUAL MASSING, NOT A STRUCTURAL DESIGN')
    p = Plan(c, 40, 74-2.3*40, 40)
    revision.stair(p, 'GF', False)
    for b in ((-.07, 2.18, .15, 6.32), (.15, 2.08, 2.25, 2.30)): p.wall(*b)
    for y, w in ((house.STAIR_WIN_Y, house.STAIR_WIN_W), (WIN['y'], WIN['w'])): p.window(-.07, y, w, .22, 'v')
    revision.fixtures(p, True)
    t, fb, nb = D['table'], D['farBench'], D['nearBench']
    p.dims('x', 6.52, .15, [t[0]-.15, t[2]-t[0]], size=6)
    p.dims('y', 2.92, nb[1], [nb[3]-nb[1], t[3]-t[1], SCREEN['tall'][1]-t[3], SCREEN['tall'][3]-SCREEN['tall'][1], 6.1-SCREEN['tall'][3]], size=5, side=-1)
    p.text(-.22, WIN['y']+WIN['w']/2, f'WINDOW {WIN["w"]:.2f}', 4.6, True, 90, TEAL)
    p.text(2.62, D['stoolInUse'][1]+.17, 'STOOL OUT', 3.6, rot=90, col=MUTED)
    p.text(1.62, 5.58, 'STANDING SPACE', 3.8, col=TEAL); p.text(1.32, 5.94, 'BASIN', 4.2, True, col=TEAL, align='l')
    p.text(.60, 2.62, 'STAIR UP', 4.6, True, col=TEAL); p.text(3.12, 2.42, 'NORTH >', 5.5, True, col=TEAL)
    house.tx(c, 25, 60, 'Everything for eating stays inside the stair bay', 8, TEAL, True)
    house.para(c, 25, 53, 'The table and stool are loose; the wash-side bench, panel and cupboard are fitted. Light comes from the south window and a small cane pendant over the open half of the table, so allow a switched light point under the upper flight.', 150, 8, 4.5)
    y = 238
    for title, body in [
        ('1 / SEATS', f'Wash side: fixed oak bench, {size(fb)} m, for three. Stair side: open oak bench, {size(nb)} m, for two. Open end: one stool. A sixth bench place is not possible, because only about 1.2 m is clear in the inner corner. Seat height {D["seatHeight"]:.2f} m, table {D["tableTop"]:.2f} m.'),
        ('2 / HEADROOM', 'At least 1.80 m from floor to stair around every seat, measured on the 3D model: 1.95 m under the landing and about 2.5 m over the stair-side bench. A seated head is about 1.3 m up. Tall people should watch their heads when they stand up on the wash side.'),
        ('3 / WASH AREA', f'A panel, {SCREEN["tall"][2]-SCREEN["tall"][0]:.2f} m long and {SCREEN["tallTop"]:.2f} m high, stands between table and basin: solid oak behind the basin, then cane above a solid oak splash part. After it only a {SCREEN["lowTop"]:.2f} m bench back, so the wash space stays open. Seal the oak on the wet side.'),
        ('4 / TV WALL', '55-inch screen, 1.23 x 0.71 m, on an oak panel over a low cabinet with three drawers. The ensuite basin is on the other side of this wall: agree the TV fixings, power, data and the pipe route before plastering.'),
    ]: y = house.block(c, 205, y, title, body, 192)
    assert y > 131, y
    house.tx(c, 205, 131, 'SECTION UNDER THE STAIR / LOOKING SOUTH', 8, TEAL, True); bay_section(Plan(c, 205, 32, 30))
    house.tx(c, 325, 131, 'TV WALL / LOOKING WEST', 8, TEAL, True); tv_elevation(Plan(c, 325-2.95*30, 32, 30))


def south(p):
    """South elevation, front at the right. u = 9.77 - plan y."""
    U = lambda y: 9.77-y
    def R(y0, z0, y1, z1, col): p.fill_rect(min(U(y0), U(y1)), z0, max(U(y0), U(y1)), z1, col)
    slabcol, t = HexColor('#c9c6bf'), house.FITOUT['terrace']; FACE1 = 9.73
    # Roof: tank and yard screen, rails, then the stair room in front of them.
    k = t['waterYard']; tk = k['tank']; y, r = tk['centre'][1], tk['diameter']/2
    a, b = k['screen']['wallY']; R(a, RF, b, RF+k['screen']['wallHeight'], WALL)
    yy = a
    while yy < b: R(yy, RF+k['screen']['wallHeight'], yy+.04, RF+k['screen']['top'], house.WOOD); yy += .08
    R(y-r, RF+tk['baseHeight'], y+r, RF+tk['baseHeight']+tk['height'], white); p.rect(U(y+r), RF+tk['baseHeight'], U(y-r), RF+tk['baseHeight']+tk['height'], BLUE, .5); p.text(U(y), 7.15, 'TANK', 5, col=BLUE)
    for y0, y1 in ((0, roof.HEAD[1]), (roof.HEAD[3], FACE1)):
        p.line(U(y0), RF+1.10, U(y1), RF+1.10, DARK, .8); n = round((y1-y0)/.12)
        for i in range(n+1): p.line(U(y0+(y1-y0)*i/n), RF, U(y0+(y1-y0)*i/n), RF+1.10, DARK, .3)
    R(roof.HEAD[1], RF, roof.HEAD[3], roof.COVER_TOP, WALL); p.rect(U(roof.HEAD[3]), RF, U(roof.HEAD[1]), roof.COVER_TOP, MUTED, .4); R(roof.HEAD[1], roof.COVER_TOP-.045, roof.HEAD[3], roof.COVER_TOP, DARK)
    # Main walls, slab lines and plinth.
    R(0, GF, 9.77, 3.30, WALL); R(0, FF, FACE1, 6.30, WALL); R(0, 3.30, 9.77, FF, slabcol); R(0, 6.30, FACE1, RF, slabcol); R(0, 0, 9.77, GF, slabcol)
    p.line(U(0), GF, U(0), RF, MUTED, .4); p.line(U(FACE1), FF, U(FACE1), RF, MUTED, .4); p.line(U(9.77), 0, U(9.77), FF, MUTED, .4)
    # Projecting frames in profile, and the rear work canopy.
    for level, y0, y1 in (('ground', -.60, 0), ('first', -.60, 0), ('rear', FACE1, FACE1+.60)):
        zs = [z for _, z in house.band_outline(level)]; R(y0, min(zs), y1, max(zs), DARK)
    wc = house.FITOUT['exterior']['workCanopy']; R(wc['box'][1], GF+wc['top']-wc['thickness'], wc['box'][3], GF+wc['top'], WALL); p.rect(U(wc['box'][3]), GF+wc['top']-wc['thickness'], U(wc['box'][1]), GF+wc['top'], MUTED, .4)
    for i in range(3):
        R(-.28*(3-i), .15*i, 0, .15*(i+1), slabcol); R(9.77, .15*i, 9.77+.28*(3-i)-.07, .15*(i+1), slabcol)
    # Windows with their charcoal hoods.
    hd = house.FITOUT['exterior']['windowHoods']
    for ops, z in ((house.SIDE_GF, GF), (house.SIDE_FF, FF)):
        for wall, y, w, s, h, kind, _ in ops:
            if wall != 'west': continue
            house.glazing(p, U(y+w), z+s, w, h, kind); top = z+s+h+hd['gapAboveHead']
            R(y-hd['overhang'], top, y+w+hd['overhang'], top+hd['thickness'], DARK)
            for q in (y-hd['overhang'], y+w+hd['overhang']-hd['cheekThickness']): R(q, top-hd['cheekHeight'], q+hd['cheekThickness'], top, DARK)
    p.line(-1.1, 0, 10.9, 0, MUTED, .6)


def south_sheet(c):
    house.base(c, 11, 'South elevation / stair and dining windows', 'CAR SIDE, FRONT AT RIGHT / 1:55 AT A3 / FULL PROJECTED HEIGHTS, WITHOUT PERSPECTIVE')
    p = Plan(c, 42, 62, 1000/55); south(p)
    y0, w, s, h = WIN['y'], WIN['w'], WIN['sill'], WIN['height']; u0, u1 = 9.77-y0-w, 9.77-y0
    p.dims('x', -.42, 0, [u0, w, y0-house.STAIR_WIN_Y-house.STAIR_WIN_W, house.STAIR_WIN_W, house.STAIR_WIN_Y], size=5.5); p.dims('x', -.95, 0, [9.77], size=6)
    for z, name in ((GF, 'GF +0.45'), (FF, 'FF +3.45'), (RF, 'ROOF +6.45'), (RF+1.10, 'GUARD +7.55'), (roof.COVER_TOP, 'CAP +9.00')):
        p.line(10.45, z, 10.62, z, BLUE, .45); p.text(10.68, z-.04, name, 5.4, col=BLUE, align='l')
    y = 236
    for title, body in [
        ('THREE OPENINGS', f'The small dining window is {w*1000:.0f} x {h*1000:.0f} mm. Its sill is +{GF+s:.2f} m above the ground outside and its head +{GF+s+h:.2f} m. It sits {y0-house.STAIR_WIN_Y-house.STAIR_WIN_W:.2f} m behind the stair window. The two stair windows, one above the other, are 800 x 1200 mm each.'),
        ('SAME DETAILS', 'Charcoal sash, oak lining inside, horizontal charcoal grill bars and a 300 mm charcoal folded-steel hood with short cheeks, on all three. The wall is plain warm-white render.'),
        ('CAR AND PRIVACY', 'The window looks over the parking strip and is higher than a normal car bonnet. The underside of the hood is 2.15 m above the ground and its side cheeks 1.90 m, 0.30 m out from the wall beside the car. Use clear glass, or frosted glass if the neighbour can look in.'),
        ('FOR THE ENGINEER', 'The opening is in the south wall that supports the west flight and the landing. Confirm the lintel, the wall left between the two windows and the landing support before building. Conceptual columns are shown on sheet 09.'),
        ('FRONT AND REAR', 'Sheet 06 shows the front and rear elevations.'),
    ]: y = house.block(c, 268, y, title, body, 132)


def check():
    """The layout must fit the shared walls, stair and basin; the seat heights are tested on the 3D model."""
    t, fb, nb, a = D['table'], D['farBench'], D['nearBench'], SCREEN['tall']
    assert len(D['seats']) == 6 and max(t[2], fb[2], nb[2], D['stool'][2]) <= 2.2
    assert WIN['wall'] == 'west' and WIN['sill'] > D['tableTop']
    assert revision.lower_soffit(4.7) > 0 and WIN['sill']+WIN['height'] < 12*revision.R-revision.LZONE
    assert 6.1-a[3] >= .60 and a[3] <= revision.L['wash']['box'][1]+1e-9
    assert abs(TV['panel'][3]-6.1) < 1e-9 and 5.78-TV['cabinet'][2] >= .90
    for y in CUP['y']: assert CUP['bottom'] < revision.lower_soffit(y)-CUP['gapUnderStair']
