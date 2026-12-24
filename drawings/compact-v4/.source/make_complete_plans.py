#!/usr/bin/env python3
"""Build the single coordinated house/roof review package from retained sources."""
from pathlib import Path
import base64
import tempfile
import json
import pymupdf
from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.colors import white
import make_ensuite_plans as house
import make_roof_study as roof
import make_integrated_roof as integrated
import structural_framing as framing
import under_stair_revision as revision
import layout_sheets as layout
import ground_lights

SOURCE = Path(__file__).resolve().parent
OUT = SOURCE.parent
PDF = OUT/'Hensal_Complete_House_Plans.pdf'
PAGE_NUMBER = 0
TOTAL = 13


def base(c, ignored_number, title, subtitle):
    c.setFillColor(white)
    c.rect(0, 0, *house.PAGE, fill=1, stroke=0)
    house.tx(c, 16, 280, 'HENSAL / COMPLETE HOUSE + ROOF ACCESS', 9, house.TEAL, True)
    house.tx(c, 16, 266, title, 23, house.INK, True)
    house.tx(c, 16, 256, subtitle, 8, house.MUTED)
    c.setStrokeColor(house.LINE)
    c.setLineWidth(.5)
    c.line(16*mm, 249*mm, 404*mm, 249*mm)
    c.line(16*mm, 19*mm, 404*mm, 19*mm)
    house.tx(c, 16, 12, 'COORDINATED REVIEW SET / 24 DEC 2026 / DIMENSIONS IN METRES', 7, house.MUTED)
    house.tx(c, 272, 12, f'ARCHITECT / BUILDER REVIEW - NOT FOR CONSTRUCTION   {PAGE_NUMBER:02d} / {TOTAL:02d}', 6.3, house.MUTED)


# 18 Dec 2026: the cover and sheet 12 show photographs 19 and 20 themselves, cropped square to the house,
# so "current exterior" follows the photographs at every build. They used the October composite
# (exterior-concept.png), which still had the black work-area posts and no master rear window.
# 23 Dec 2026: photograph 19 was made again at the true width (1344 x 756); its crop starts at 325 to centre the house.
EXTERIOR_PHOTOS = [('FRONT', '19-exterior-front-wide.png', 325), ('REAR', '20-exterior-rear-backyard-wide.png', 246)]


def exterior_pair(c, x, y, size, gap=2):
    for i, (label, name, left) in enumerate(EXTERIOR_PHOTOS):
        photo = Image.open(OUT.parents[1]/'interiors/images'/name).convert('RGB')
        square = photo.crop((left, 0, left+photo.height, photo.height))
        # A JPEG on disk is embedded as it is, and once for both sheets; a PNG would double the PDF.
        jpeg = Path(tempfile.gettempdir())/f'hensal-{Path(name).stem}.jpg'
        square.save(jpeg, quality=90)
        c.drawImage(str(jpeg), (x+i*(size+gap))*mm, y*mm, width=size*mm, height=size*mm)
        house.tx(c, x+i*(size+gap), y-5, label, 8, house.MUTED)


def cover(c):
    base(c, 1, 'Complete house plans / full roof access', 'A3 COORDINATED DESIGN REVIEW SET / THREE BEDROOMS, THREE ENSUITES / DINING UNDER THE STAIR / MAIN WALLS 220 MM GROUND, 180 MM FIRST, INCLUDING PLASTER')
    exterior_pair(c, 20, 112, 112)
    house.tx(c, 262, 235, 'DRAWING INDEX', 11, house.TEAL, True)
    for i, (_, label, _) in enumerate(sheet_list()):
        house.tx(c, 262, 224-i*7.5, f'{i+1:02d}', 8, house.TEAL, True)
        house.tx(c, 274, 224-i*7.5, label, 8, house.INK)
    house.para(c, 262, 122, 'Print on A3 at 100% / actual size. Each drawing states its scale. Do not scale the photographs or the developed stair diagram.', 134, 8, 4.5)
    y = house.block(c, 262, 106, 'FOR ARCHITECT / BUILDER REVIEW', 'Dimensioned drawings govern over the photographs. The stair and frame are conceptual: slab thickness, landing beams, supports, reinforcement and the lintel of the dining window must be designed by a structural engineer. Site set-out, waterproofing, services and permit drawings remain with the project professionals.', 134)
    house.block(c, 262, y, 'STILL OPEN', 'Engineer: the dining window beside the stair, the upper stair landing and the weight of the walls. Plumber and electrician: the pipes behind the TV wall.', 134)
    y = house.block(c, 25, 97, 'GROUND FLOOR LAYOUT', 'The dining for six is under the stair, beside a small south window. A 55-inch TV is on the wall of Ensuite 1, and the living room has an L sofa for five. The wash basin stands under the stair landing; a cane panel separates it from the table.', 222)
    house.block(c, 25, y, 'COORDINATED DESIGN BASIS', f'Outside and main inside walls: 220 mm ground, 180 mm first. Ensuite rear walls 180 mm, light partitions 120 mm, all including plaster. Ground floor: {house.GF_AREA:.2f} m2 / {house.GF_SQFT:.2f} sq ft. First floor: {house.FF_AREA:.2f} m2 / {house.FF_SQFT:.2f} sq ft. Roof enclosure: {roof.HEAD_AREA:.2f} m2 / {roof.HEAD_AREA/.09290304:.2f} sq ft. Total {(house.GF_AREA+house.FF_AREA+roof.HEAD_AREA)/.09290304:,.2f} sq ft. Roof landing +6.45 m; stair cover +9.00 m.', 222)


def exterior(c):
    base(c, 12, 'Exterior appearance', 'PHOTOREALISTIC APPEARANCE STUDY / NOT TO SCALE / DIMENSIONED PLANS AND ELEVATIONS GOVERN')
    exterior_pair(c, 25, 50, 184)
    house.para(c, 25, 36, 'Presentation photographs 19 and 20. One honey-oak timber tone, oak front door, charcoal rear door and charcoal frames projecting 0.60 m: 145 mm thick at the front, 200 mm at the rear. The rear frame stands 0.15 m in from the south corner. The photographs are generated pictures: where they differ from sheet 06 in thickness or position, sheet 06 governs.', 370, 8, 4.4)


# 24 Dec 2026: one layout only. The files are numbered from 00, the printed sheets from 01.
def sheet_list():
    return [
        ('00-cover', 'Cover and drawing index', cover),
        ('01-site', 'Site and parking', house.site),
        ('02-ground', 'Ground floor', layout.ground_sheet),
        ('03-first', 'First floor', house.first_sheet),
        ('04-roof-plan', 'Roof plan', integrated.plan_sheet),
        ('05-elevations', 'Front and rear elevations', integrated.elevation_sheet),
        ('06-dining-under-stair', 'Dining, basin and TV wall', layout.dining_sheet),
        ('07-stair-section', 'Developed stair profile and headroom', roof.sheet2),
        ('08-structural-framing', 'Conceptual structural framing', framing.sheet),
        ('09-roof-setbacks', 'Roof setbacks and exit', integrated.profile_sheet),
        ('10-south-elevation', 'South elevation', layout.south_sheet),
        ('11-exterior', 'Exterior appearance', exterior),
        ('12-ground-lights', 'Ground floor lights / LED profile lines', ground_lights.sheet),
    ]


def main():
    global PAGE_NUMBER
    house.OUT = integrated.OUT = OUT
    house.base = roof.base = integrated.base = ground_lights.base = base
    revision.install()
    house.validate()
    assert abs(roof.HEAD_AREA-9.4016) < 1e-8
    assert abs(roof.COVER_UNDER-roof.RF-2.40) < 1e-8
    layout.check()
    sheets = sheet_list()
    assert len(sheets) == TOTAL
    c = canvas.Canvas(str(PDF), pagesize=house.PAGE, pageCompression=1)
    c.setTitle('Hensal - Complete House Plans with Full Roof Access')
    c.setAuthor('Hensal residence - design review set')
    c.setSubject('Dining under the stair, R20 fit-out, main walls 220 mm ground and 180 mm first including plaster. Site, floor plans, full roof access, elevations and exterior. Architect/builder review; not for construction.')
    for PAGE_NUMBER, (slug, title, draw) in enumerate(sheets, 1):
        c.bookmarkPage(slug)
        c.addOutlineEntry(f'{PAGE_NUMBER:02d} - {title}', slug, 0)
        draw(c)
        c.showPage()
    c.save()
    with pymupdf.open(PDF) as doc:
        for pg, (slug, _, _) in zip(doc, sheets):
            pg.get_pixmap(matrix=pymupdf.Matrix(1.3, 1.3), alpha=False).save(OUT/f'{slug}.png')
            (OUT/f'{slug}.svg').write_text(pg.get_svg_image())
    sections = ''.join('<section id="'+slug+'"><h2>'+str(i)+'. '+title+'</h2><img alt="'+title+'" src="data:image/png;base64,'+base64.b64encode((OUT/f'{slug}.png').read_bytes()).decode()+'"></section>' for i, (slug, title, _) in enumerate(sheets, 1))
    nav = ''.join('<a href="#'+slug+'">'+str(i)+'. '+title+'</a>' for i, (slug, title, _) in enumerate(sheets, 1))
    (OUT/'index.html').write_text('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hensal / Complete house plans</title><style>*{box-sizing:border-box}body{margin:0;background:#edf0eb;color:#25343b;font:16px system-ui}header,main{max-width:1450px;margin:auto;padding:24px}h1{font-size:34px;letter-spacing:-.03em}p{line-height:1.6;max-width:1050px}h2{font-size:19px;color:#197a77}section{margin-bottom:32px;scroll-margin-top:20px}img{display:block;width:100%;box-shadow:0 4px 24px #25343b18}nav{display:flex;flex-wrap:wrap;gap:8px;margin-top:20px}a{color:#197a77}nav a{padding:8px 12px;border:1px solid #b8c6c0;border-radius:20px;text-decoration:none;font-size:13px}.download{display:inline-block;background:#197a77;color:white;border-radius:8px;padding:12px 18px;text-decoration:none}a:focus-visible{outline:3px solid #b87f33;outline-offset:3px}@media(max-width:600px){header,main{padding:16px}h1{font-size:27px}}</style><header><h1>Complete house plans + full roof access</h1><p>One coordinated, 13-sheet A3 package for your architect and builder. Site, ground and first floors, three ensuites, full roof stairs, roof plan, elevations, setbacks, the exterior and the ground floor lights.</p><a class="download" href="Hensal_Complete_House_Plans.pdf" download="Hensal_Complete_House_Plans.pdf">Download the complete PDF</a><p>Ground: 638.34 sq ft. First: 631.54 sq ft. Main floors: 1,269.88 sq ft. Roof enclosure: 101.20 sq ft additional; total including roof: 1,371.08 sq ft. Main walls: 220 mm ground, 180 mm first; light partitions 120 mm, including plaster. Design review set; professional construction detailing remains required.</p><nav aria-label="Drawing sheets">'+nav+'</nav></header><main>'+sections+'</main></html>')
    # The desktop HTML preview serves a single file; embed the PDF for downloads.
    gallery = OUT/'index.html'
    pdf_data = base64.b64encode(PDF.read_bytes()).decode()
    gallery.write_text(gallery.read_text().replace('href="Hensal_Complete_House_Plans.pdf"', 'href="data:application/pdf;base64,'+pdf_data+'"'))
    dimensions = house.validate()
    dimensions['bedroom1_window_update'] = {'date':'2026-10-09','rear':{'plan_x_m':.50,'plan_y_m':9.55,'width_m':1.20,'height_m':1.20,'sill_above_floor_m':1.00,'head_above_floor_m':2.20,'previous_width_m':.60,'previous_height_m':.70},'side_retained':{'width_m':1.40,'height_m':1.20,'sill_above_floor_m':1.00},'scope':'User-requested rear opening enlargement; bedroom furniture, room clear dimensions, directions, frame and gross areas retained. Lintel and fixing details require coordination.'}
    dimensions.update({'roof_enclosure_m2': roof.HEAD_AREA, 'total_including_roof_m2': round(house.GF_AREA+house.FF_AREA+roof.HEAD_AREA,4), 'total_including_roof_sqft': round((house.GF_AREA+house.FF_AREA+roof.HEAD_AREA)/.09290304,2), 'roof_landing_m': roof.RF, 'roof_cover_top_m': roof.COVER_TOP, 'roof_clear_landing_height_m': 2.4, 'roof_access': 'full south stair from first floor', 'drawing_count': TOTAL})
    # The headed opening is a structural commitment, so it is stated with its head and its retained header.
    L = revision.L
    opening, wash = L['wallOpening'], L['wash']
    dimensions.update({
        'revision': L['revision'],
        'stair_landing_support': {
            'box_m': L['structure']['beamZones'][0]['box'],
            'levels': ['ground-to-first', 'first-to-roof'],
            'ends_at_stair_landing': True,
            'bedroom_entrances_clear': True,
            'status': L['structure']['coordination'],
        },
        'under_stair_wall_opening': {
            'box_m': opening['box'],
            'head_m': opening['height'],
            'header_zone_m': opening['header']['z'],
            'header_depth_m': round(opening['header']['z'][1]-opening['header']['z'][0], 3),
            'slab_soffit_m': opening['headerTop'],
            'partition_mm': 150,
            'partition_basis': 'finished thickness including plaster',
            'full_height_removal_assumed': False,
            'status': 'Coordinated R10 headed opening, retained through R17; stair-side wall stays 150 mm finished. A full-height removal with no header is not assumed and must not be inferred; it requires separate structural and architectural verification. TO BE DESIGNED / VERIFIED BY STRUCTURAL ENGINEER.',
        },
        # Dining under the stair, basin screen, TV wall and sofa, shared with the 3D model.
        'living_layout': {k: house.LIVING[k] for k in ('dining', 'washScreen', 'cupboard', 'tvWall', 'sofa', 'coffeeTable')},
        'under_stair_washbasin': {
            'zone_m': wash['box'],
            'faces': wash['face'],
            'face_x_m': wash['faceX'],
            'vanity_m': [wash['length'], wash['depth']],
            'rim_m': wash['height'],
            'standing_zone_m': wash['standing'],
            'mirror_y_m': wash['mirror']['y'],
            'mirror_z_m': wash['mirror']['z'],
            'clear_height_m': wash['clearHeights']['overBowl'],
            'services': wash['servicesNote'],
        },
    })
    # R20: the fit-out the drawings and model share, published as one block.
    dimensions['fitout_layout'] = house.FITOUT
    (OUT/'dimensions.json').write_text(json.dumps(dimensions, indent=2)+'\n')
    print(PDF)


if __name__ == '__main__':
    main()
