#!/usr/bin/env python3
"""Reference-compatible finishes for the full-stair roof option; A3 review set."""
from pathlib import Path
import base64
import json
import pymupdf
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, white
from reportlab.lib.units import mm
import make_ensuite_plans as v4
import make_roof_study as roof
from make_plans import Plan

OUT = Path(__file__).resolve().parent / 'roof-integrated'
RF, TOP, UNDER = roof.RF, roof.COVER_TOP, roof.COVER_UNDER
GUARD = RF + 1.10
SCREEN = 7.40
PAGES = 4


def base(c, number, title, subtitle):
    c.setFillColor(white)
    c.rect(0, 0, *v4.PAGE, fill=1, stroke=0)
    v4.tx(c, 16, 280, 'HENSAL / INTEGRATED ROOF ACCESS', 9, v4.TEAL, True)
    v4.tx(c, 16, 266, title, 23, v4.INK, True)
    v4.tx(c, 16, 256, subtitle, 8, v4.MUTED)
    c.setStrokeColor(v4.LINE)
    c.setLineWidth(.5)
    c.line(16*mm, 249*mm, 404*mm, 249*mm)
    c.line(16*mm, 19*mm, 404*mm, 19*mm)
    v4.tx(c, 16, 12, 'FULL ROOF ACCESS / 08 SEP 2026 / DIMENSIONS IN METRES', 7, v4.MUTED)
    v4.tx(c, 296, 12, f'CONCEPT - NOT FOR CONSTRUCTION   {number} / {PAGES}', 7, v4.MUTED)


def integrated_elevation(p, rear=False):
    # Same measured enclosure as the roof study. Finish is the only massing revision.
    # The elevations draw every floor from x = 0, so the south face lines up with the wall below, as it does in the house.
    h1 = roof.HEAD[2]
    left, wide = (6-h1 if rear else 0), h1
    v4.timber(p, left, RF, left+wide, UNDER, True)
    p.fill_rect(left, UNDER, left+wide, TOP, v4.WALL)
    p.fill_rect(left, TOP-.045, left+wide, TOP, v4.DARK)
    v4.glazing(p, 4.55 if rear else .55, 7.95, .90, .45, 'obscured')
    # 18 Dec 2026: the water tank stands on the rear-left roof corner, in front of the enclosure.
    terrace = v4.FITOUT['terrace']
    if rear:
        tank = terrace['waterYard']['tank']
        x, r, foot = 6-tank['centre'][0], tank['diameter']/2, RF+tank['baseHeight']
        p.fill_rect(x-r, foot, x+r, foot+tank['height'], white)
        p.rect(x-r, foot, x+r, foot+tank['height'], v4.BLUE, .5)
        p.text(x, 7.62, 'WATER TANK', 5, col=v4.BLUE)
    # Perimeter guard projects behind the retained foreground decorative screens.
    # 23 Dec 2026 (terrace.frontParapet): at the front the left 3.40 m is the solid parapet itself, so the
    # railing starts at its end; seen from the rear that run is on the right.
    px = terrace['frontParapet']['x'][1] if 'frontParapet' in terrace else 0
    g0, g1 = (0, 6-px) if rear else (px, 6)
    p.line(g0, GUARD, g1, GUARD, v4.DARK, .65)
    for k in range(int(round((g1-g0)/.12))+1):
        x = g0+k*.12
        p.line(x, RF, x, GUARD, v4.DARK, .28)
    # The guard is raised beside the rear bench and the corner planter.
    run = next(q for q in terrace['guards']['raisedRuns'] if q['side'] == 'rear')
    x0, x1 = (6-run['to'], 6-run['from']) if rear else (run['from'], run['to'])
    raised = RF+terrace['guards']['raised']
    p.line(x0, raised, x1, raised, v4.DARK, .65)
    for k in range(int((x1-x0)/.12)+1):
        p.line(x0+k*.12, RF, x0+k*.12, raised, v4.DARK, .28)
    v4.elevation(p, rear, False)
    for z, name in [(RF, 'ROOF +6.45')]+([(SCREEN, 'SCREEN +7.40'), (GUARD, 'GUARD +7.55')] if rear or not px else [(GUARD, 'PARAPET AND GUARD +7.55')])+[(RF+v4.FITOUT['terrace']['guards']['raised'], 'RAISED GUARD +8.00'), (TOP, 'CAP +9.00')]:
        # Separate close screen/guard labels with leaders.
        label_z = 7.23 if z == SCREEN else 7.67 if z == GUARD else z
        p.polyline([(6.06, z), (6.25, z), (6.48, label_z)], v4.BLUE, .45)
        p.text(6.53, label_z-.04, name, 5.4, col=v4.BLUE, align='l')
    p.dims('x', -.65, 0, [6], size=6)


def plan_sheet(c):
    base(c, 1, 'Roof access / one compact enclosure', 'ROOF PLAN 1:55 AT A3 / FULL SOUTH STAIR / FRONT AND REAR FACADES RETAINED')
    roof.roof_plan(Plan(c, 37, 43, 1000/55))
    y = 230
    for title, body in [
        ('MATERIALS CONNECT THE TWO ROOF LEVELS', 'R20: every exterior timber surface uses one warm honey-oak tone. Oak is kept to the entrance panel, balcony ceiling and adjacent strip, the enclosure end walls and the rear; the front roof-level screen is warm-white render with downlights. A white fascia with a thin charcoal edge keeps it light.'),
        ('TERRACE / WATER TANK YARD', '18 Dec 2026: one 1,000 litre tank, about a day for six people at 150 litres each, stands behind a 1.65 m slatted screen with a 0.80 m gate. The grey circle keeps space for a second. A full tank weighs about 1,030 kg: the engineer must design the slab and base for it. Allow a pressure pump.'),
        ('TERRACE / BENCH, LIGHTS AND PERGOLA', 'An L-shaped bench lines the screen and the rear parapet. The guard rises to +1.55 m beside the bench, corner planter and planter box. Wall, bench and low lights need conduits before plastering. The charcoal pergola over B4, B5, C4 and C5 is a later phase; plan its post anchors with the slab.'),
        ('SAME STAIR, SAME FOOTPRINT', f'24 Dec 2026: with 180 mm walls the roof enclosure is 2.26 x 4.16 m outside, adding {roof.HEAD_AREA:.2f} m2 / {roof.HEAD_AREA/.09290304:.1f} sq ft; the stair inside keeps its size. Its front face is set back 2.12 m; the rear face is set back 3.42 m. Ground is {v4.GF_SQFT:.2f} sq ft; first is {v4.FF_SQFT:.2f} sq ft.'),
        ('KEEP THE OPEN ROOF USABLE', 'The 900 mm exit door opens onto the north-side roof landing. Keep its swing and approach clear. The perimeter guard is at least 1.10 m high throughout; final infill and fixings need detailed design.'),
        ('THE SILHOUETTE IS TALLER', 'The cap is +9.00 m, 1.60 m above the existing +7.40 m roof screen. The enclosure is narrower and set back, but remains visible. This option retains the approved first-floor rear canopy and toilet-vent arrangement.'),
        ('DETAILING STILL TO COORDINATE', 'Cladding build-up must fit the stated envelope. Coordinate weathering, cap flashings, waterproofing, guard anchors, stair structure and clear headroom. Drainage arrows are concept indications; the tank yard drains under its gate.'),
    ]:
        y = v4.block(c, 225, y, title, body, 173)


def elevation_sheet(c):
    base(c, 2, 'A stepped roofline in the same materials', 'FRONT / REAR ELEVATIONS 1:55 AT A3 / FULL PROJECTED HEIGHTS, WITHOUT PERSPECTIVE CONCEALMENT')
    v4.tx(c, 28, 238, 'FRONT / EAST', 10, v4.TEAL, True)
    v4.tx(c, 231, 238, 'REAR / WEST', 10, v4.TEAL, True)
    integrated_elevation(Plan(c, 28, 60, 1000/55))
    integrated_elevation(Plan(c, 231, 60, 1000/55), True)
    v4.para(c, 28, 40, 'The narrow timber-clad enclosure rises behind the existing front-left screen. R20: honey-oak timber, oak front door, woven oak seating and horizontal charcoal grill bars behind clear glazing; retain the front balcony, windows and entrance below.', 170, 8, 4.4)
    v4.para(c, 231, 40, 'At the rear the enclosure sits behind the right timber screen. The open left drying balcony gains an oak-tone louvre screen at its north end; toilet vents, charcoal rear door and master side entry remain. The slim charcoal frames project 0.60 m as sunshades; the rear one stands 0.15 m in from the corner, and a slim 0.80 m canopy shelters the work area and its steps. 18 Dec 2026: the water tank stands behind the right screen, and the guard rises beside the terrace bench.', 172, 8, 4.4)


def profile_sheet(c):
    base(c, 3, 'Setbacks, height and the roof exit', 'LONGITUDINAL MASSING PROFILE 1:50 / ENCLOSURE NORTH ELEVATION 1:35 AT A3')
    v4.tx(c, 27, 234, 'SOUTH-WING PROFILE / FRONT AT LEFT', 10, v4.TEAL, True)
    # Cropped vertical view of the roof zone, with full horizontal scale.
    p = Plan(c, 28, 50, 20)
    p.fill_rect(0, 6.30, 9.70, RF, HexColor('#c9c6bf'))
    p.fill_rect(roof.HEAD[1], RF, roof.HEAD[3], UNDER, v4.WALL)
    p.fill_rect(roof.HEAD[1], UNDER, roof.HEAD[3], TOP, v4.WALL)
    p.fill_rect(roof.HEAD[1], TOP-.045, roof.HEAD[3], TOP, v4.DARK)
    for x in [0, 9.55]:
        # Front screen is warm-white render; the rear screen stays oak.
        # 23 Dec 2026: the front one is the 1.10 m parapet (terrace.frontParapet).
        top = SCREEN if x or 'frontParapet' not in v4.FITOUT['terrace'] else GUARD
        if x: v4.timber(p, x, RF, x+.15, top-.20, True)
        else: p.fill_rect(x, RF, x+.15, top-.20, v4.WALL)
        p.fill_rect(x, top-.20, x+.15, top, v4.DARK)
    p.line(0, GUARD, 9.70, GUARD, v4.MUTED, .6, dash=[2, 2])
    p.dims('x', 5.90, 0, [2.12, 4.16, 3.42], size=7)
    p.dims('y', 10.15, RF, [UNDER-RF], size=6, side=-1)
    p.text(4.2, 8.0, 'SETBACK STAIR ENCLOSURE', 7, True)
    p.text(4.2, 7.65, '2.40 m clear above roof landing', 6, col=v4.MUTED)
    p.text(0, 5.5, 'FRONT', 6, True, col=v4.TEAL, align='l')
    p.text(9.70, 5.5, 'REAR', 6, True, col=v4.TEAL, align='r')
    v4.para(c, 28, 152, 'The front screen is the solid 1.10 m parapet at +7.55 m; the rear screen stays at +7.40 m. The new cap is +9.00 m; the dashed guard top is +7.55 m. The long enclosure wall uses warm-white plaster. Screen thickness is diagrammatic; this is a massing profile, not a stair section.', 203, 8, 4.5)
    v4.tx(c, 260, 234, 'ROOF EXIT / NORTH SIDE', 10, v4.TEAL, True)
    e = Plan(c, 263, 147, 1000/35)
    e.fill_rect(0, 0, 4.16, UNDER-RF, v4.WALL)
    e.fill_rect(0, UNDER-RF, 4.16, TOP-RF, v4.WALL)
    e.fill_rect(0, TOP-RF-.045, 4.16, TOP-RF, v4.DARK)
    v4.glazing(e, .23, 0, .90, 2.10, 'door')
    e.line(-.10, 0, 4.25, 0, v4.MUTED, .6)
    e.dims('x', -.48, 0, [4.16], size=7)
    v4.para(c, 261, 121, 'The door sits near the front end of the north wall and opens outward onto the roof. It is distinct from the master-bedroom balcony door one floor below. Confirm the finished threshold and landing drainage together.', 133, 8, 4.5)
    y = 119
    y = v4.block(c, 28, y, 'FULL STAIR GEOMETRY RETAINED', 'Continue the south dog-leg stair for another 3.00 m rise: 17 equal risers of 176.47 mm, 250 mm treads, and 900 mm clear flights and landing. See sheet 08 in this set for the developed stair profile.', 202)
    v4.block(c, 28, y, 'HEIGHT AND AREA ARE EXPLICIT', f'Cap +9.00 m; roof landing +6.45 m; underside +8.85 m. Added enclosure {roof.HEAD_AREA:.2f} m2; conservative combined enclosed/covered study area {v4.GF_AREA+v4.FF_AREA+roof.HEAD_AREA:.2f} m2 / {(v4.GF_AREA+v4.FF_AREA+roof.HEAD_AREA)/.09290304:,.2f} sq ft. Finishes do not enlarge the proposed enclosure.', 202)


def exterior_sheet(c):
    base(c, 4, 'Roof access / exterior appearance', 'PHOTOREALISTIC CONCEPT / NOT TO SCALE / VECTOR DRAWINGS GOVERN GEOMETRY')
    path = OUT/'exterior-concept.png'
    if path.exists():
        c.drawImage(str(path), 32*mm, 43*mm, width=356*mm, height=198*mm, preserveAspectRatio=True, anchor='c')
    else:
        v4.tx(c, 35, 180, 'Exterior visualization pending generation', 16, v4.MUTED)
    v4.para(c, 25, 32, 'The upper stair enclosure is a visible, set-back addition. Its timber end walls and white/charcoal cap continue the existing palette. Perspective may change apparent sizes; refer to the elevation and setback sheets.', 370, 8, 4.4)


def main():
    assert abs(roof.HEAD_AREA-9.4016) < 1e-8
    assert abs(2.12+4.16+3.42-v4.D) < 1e-8
    assert abs(UNDER-RF-2.40) < 1e-8
    assert abs(TOP-SCREEN-1.60) < 1e-8
    names = ['01-roof-plan', '02-integrated-elevations', '03-setbacks-and-exit', '04-exterior-concept']
    pdf = OUT/'Hensal_Integrated_Roof_Access.pdf'
    c = canvas.Canvas(str(pdf), pagesize=v4.PAGE)
    c.setTitle('Hensal - Integrated full-stair roof access')
    for fn in [plan_sheet, elevation_sheet, profile_sheet, exterior_sheet]:
        fn(c)
        c.showPage()
    c.save()
    with pymupdf.open(pdf) as doc:
        for page, name in zip(doc, names):
            page.get_pixmap(matrix=pymupdf.Matrix(1.3, 1.3), alpha=False).save(OUT/f'{name}.png')
            (OUT/f'{name}.svg').write_text(page.get_svg_image())
    panels = ''.join('<section><h2>'+title+'</h2><img alt="'+title+'" src="data:image/png;base64,'+base64.b64encode((OUT/f'{name}.png').read_bytes()).decode()+'"></section>' for name, title in zip(names, ['Roof plan', 'Integrated elevations', 'Setbacks and exit', 'Exterior concept']))
    (OUT/'index.html').write_text('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hensal / Integrated roof access</title><style>body{margin:0;background:#edf0eb;color:#25343b;font:16px system-ui}header,main{max-width:1450px;margin:auto;padding:24px}h1{font-size:32px;letter-spacing:-.03em}p{line-height:1.6;max-width:1050px}h2{font-size:19px;color:#197a77}section{margin-bottom:32px}img{display:block;width:100%;box-shadow:0 4px 24px #25343b18}</style><header><h1>Full roof access, in the same materials.</h1><p>A compact stair enclosure with timber end walls, warm-white sides and a white/charcoal cap. Cap height +9.00 m; added enclosure 101.2 sq ft. The approved upper rear facade remains below. This is a concept option; the vector drawings govern dimensions.</p><a href="Hensal_Integrated_Roof_Access.pdf">Download A3 PDF</a></header><main>'+panels+'</main></html>')
    data = {'roof_enclosure_m': [2.26, 4.16], 'added_area_m2': roof.HEAD_AREA, 'roof_landing_m': RF, 'cover_underside_m': UNDER, 'cover_top_m': TOP, 'retained_screen_top_m': SCREEN, 'guard_top_m': GUARD, 'front_setback_m': 2.12, 'rear_setback_m': 3.42, 'balcony_access': 'master bedroom side door retained', 'status': 'appearance concept; structural and waterproofing detailing pending'}
    (OUT/'dimensions.json').write_text(json.dumps(data, indent=2)+'\n')
    print(pdf)


if __name__ == '__main__':
    main()
