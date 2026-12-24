"""Write one Gemini folder per photograph that the new layout changes: model-view.png and PROMPT.txt (24 Dec 2026).

Run from anywhere: /usr/bin/python3 make_new_layout_folders.py. It renders the guides from the current model first and
never touches a picture that is already in a folder. The look, the light and the frame of every prompt come from
one-look-2026-12-23/make_folders.py, so the new photographs match the others. Photos in DONE are placed and left alone.
"""
import hashlib, json, os, shutil, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); MODEL = os.path.abspath(os.path.join(HERE, '../../../../model'))
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.join(HERE, '../one-look-2026-12-23'))
from make_folders import prompt, IN, EVE, DAY, DUSK_IN, SOFA, CURT, WARD, FLOOR, bed, JOBS as OLD

SMALL = 'this is a SMALL room. Do NOT widen it. '
STAIR = "- The stair = solid pale sandy stone steps with slim black upright bars and a slim black handrail, exactly as many bars as in the render. The handrail is one joined line; no piece of it floats. ALL grey-green shapes under and behind the stair are plain ivory plaster, the same as the walls."
TABLE = "- The dining table = muted oak with four square legs. Its seats: ONE long fixed oak bench with a back against the oak panel, ONE short oak bench WITHOUT a back on the stair side, and ONE small square oak stool at the end. The benches have thin oatmeal cushions; the stool has none. NO chairs. On the table only one small clay bowl and one ivory vase."
PANEL = "- The tall oak panel behind the long bench = solid muted oak with ONE upright rectangle of natural woven cane (the yellow rectangle in the render). It hides the wash basin."
LAMP = "- The round ball = a small woven cane globe lamp on a thin black cord, hanging from the plaster under the stair, over the table."
CUP = "- The low cupboard under the stair = two creamy ivory doors with short black pulls. Its top slopes with the stair, with a thin oak edge."
WASH = "- The wash basin = a small oak cabinet hanging on the wall, a pale stone top with a white basin set into it, a short black tap, an oak-framed mirror and one small black wall light above it."
WIN = "- The small window by the table has thin black horizontal bars and a slim oak lining. Only green garden plants show behind it."
TV = "- The TV wall = a flat muted oak panel with ONE slim black TV, switched off, and under it ONE long low cabinet with an oak top and THREE plain greige fronts without handles."
DOORS = "- The open door beside the TV = plain muted oak in a slim black frame; behind it a little of a bedroom with a green throw on the bed. The dark door at the back = a plain matte charcoal steel door, CLOSED."
BIGWIN = "- The tall window at the right has three tall panels, thin black horizontal bars and an oak lining. The oak box above it hides a curtain track: hang plain oatmeal linen curtains, open, only where there is wall for them."

living = '\n'.join([TV, TABLE, PANEL, LAMP, CUP, STAIR, WIN, SOFA, DOORS, BIGWIN])
LIV = SMALL + 'The dining place is UNDER THE STAIR at the left. The middle of the living room is open floor: put nothing on it except the round table.'
def old(name): return next(j[3] for j in OLD if j[1] == name)
def swap(text, a, b): assert text.count(a) == 1, a; return text.replace(a, b)

JOBS = [  # photo, camera view, prompt
 ('02-living-wide', '02-living-wide', prompt(IN, 'the living room of a real house, with a dining place under the stair and a TV on the wall', LIV, living, DAY)),
 ('02-living-evening', '02-living-wide', prompt(EVE, 'the living room of a real house, with a dining place under the stair and a TV on the wall', LIV + ' The cane lamp over the table is switched on.', living, DUSK_IN)),
 ('02-ground-floor-overview-wide', '02-ground-floor-overview-wide', prompt(IN, 'the living room of a real house, looking back to the sofa, the front door and the kitchen door', SMALL + 'The sofa is ONE L-shaped corner sofa with FIVE seat cushions: three along the wall with the big window and two under the small window, exactly as in the render.',
  '\n'.join([SOFA, "- The closed door = plain muted oak with a black lever handle, in a slim black frame. It is the front door.", "- Through the open doorway at the right you see a little of the kitchen: muted oak cupboards, a pale stone worktop and a window with black bars.",
   "- Both living room windows have thin black horizontal bars and an oak lining. The oak boxes above them hide curtain tracks: hang plain oatmeal linen curtains, open, only where there is wall for them.", "- The dark shape outside the small window = a smooth charcoal wall of the porch, with a few small square holes."]), DAY)),
 ('03-stair-tv-wide', '03-stair-tv-wide', prompt(IN, 'a dining place fitted under the stair of a real house, with a small wash basin behind it', 'copy the number of steps, the slope of the stair, the table, both benches and the stool exactly. This is a SMALL place. Do NOT widen it. There is no TV here.',
  '\n'.join([TABLE, PANEL, LAMP, CUP, WASH, STAIR, "- The two windows have thin black horizontal bars and a slim oak lining. Only green garden plants show behind them.", "- The oak at the right edge = an open bedroom door in a slim black frame."]), DAY)),
 ('04-storage-wide', '04-storage-wide', prompt(IN, 'the TV wall of a small living room, with a dining place under the stair at the left', SMALL + 'Copy the size of the TV, the oak panel and the three cabinet fronts exactly. Do not make the TV bigger. The floor in the middle is empty: no rug, no low table.',
  '\n'.join([TV, "- At the left edge you see only a part of the dining place: the end of a muted oak table, one square oak stool, a fixed oak bench with a back and a thin oatmeal cushion, and the end of a short oak bench without a back. NO chairs.", PANEL, LAMP, "- The grey-green shapes at the top left = the underside of the stair, plain ivory plaster like the walls.", "- At the right front = the end of an oatmeal linen sofa with one ivory seat cushion.", DOORS, BIGWIN]), DAY)),
 ('05-wash-wide', '05-wash-wide', prompt(IN, 'a small wash basin beside a dining place under a stair', 'copy the outline of the basin cabinet, the mirror and the oak panel exactly. The basin is small. The upright oak panel stands BETWEEN the table and the basin.',
  '\n'.join([WASH + " One ivory soap bottle stands by the basin. The mirror softly reflects an ivory wall.", "- The upright oak panel = muted oak with a frame around a sheet of natural woven cane. The small black piece on it = a towel hook; one small oatmeal towel may hang on it.",
   "- At the left = the end of the muted oak dining table and the low oak back of its bench. The oak shape at the left edge = the side of a low cupboard. NO chairs.", "- The round ball = a small woven cane globe lamp.", STAIR, WIN, "- The dark upright band at the right = a slim black door frame."]), DAY)),
 ('16-dining-wide', '16-dining-wide', prompt(IN, 'the dining place under the stair of a real house, seen from beside the stair', 'copy the table, both benches and the stool exactly. This is a SMALL place. Do NOT widen it. The stair runs over the far end of the table.',
  '\n'.join([TABLE, PANEL + " Behind it you see only a thin strip of the mirror and the end of the pale stone top.", LAMP, CUP, STAIR, WIN, "- The open door at the right = plain muted oak in a slim black frame. Behind it a little of a bedroom: pale oak floor planks, a bed with ivory linen and a green throw, and a window with black bars.", "- The dining and living floor = sandy stone tiles."]), DAY)),
 ('06-kitchen-wide', '06-kitchen-wide', swap(old('06-kitchen-wide'), 'you see the living room: the oak and cane shelf and the round oak table.', 'you see a little of the living room: the end of an oatmeal linen sofa with ivory cushions, the round oak table, and a window with thin black horizontal bars and an oak box above it.')),
 ('07-bedroom1-opposite', '07-bedroom1-opposite', swap(old('07-bedroom1-opposite'), 'a little of the kitchen.', 'a little of the kitchen. At the right edge of the doorway you see the corner of an oak dining table and one square oak stool in front of the first stone stair steps.')),
]
DONE = {j[0] for j in JOBS} | {'21-exterior-south-parking-wide'}  # placed 24 Dec 2026; take a name out to make that folder again

if __name__ == '__main__':
    tmp = tempfile.mkdtemp(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); views = {}
    subprocess.run(['node', 'scripts/interior-references.mjs', '--set', 'new-layout', '--output', tmp], cwd=MODEL, check=True, stdout=subprocess.DEVNULL)
    for name, cam, text in JOBS:
        d = f'{HERE}/{name}'; os.makedirs(d, exist_ok=True)
        if name not in DONE:
            subprocess.run(['sips', '-s', 'format', 'png', f'{tmp}/{cam}.ppm', '--out', f'{d}/model-view.png'], check=True, stdout=subprocess.DEVNULL); open(f'{d}/PROMPT.txt', 'w').write(text)
        views[name + '.png'] = {'guide_sha256': sha(f'{d}/model-view.png'), 'prompt_sha256': sha(f'{d}/PROMPT.txt'), 'status': 'placed' if name in DONE else 'waiting for the owner'}
    x = '21-exterior-south-parking-wide'
    views[x + '.png'] = {'status': 'placed' if x in DONE else 'ready, waits for the owner to look', 'method': "No Gemini run. The photograph's own hood and window, scaled to the outline in model-view.png, were added by hand as the new small window; nothing else changed.", 'picture_sha256': sha(os.path.join(HERE, '../../../images', x + '.png'))}
    how = ['HOW TO MAKE THE PHOTOS', '', 'For each folder:', '1. Open gemini.google.com and start a NEW chat for every photo.', '2. Attach only model-view.png from that folder. Do not attach the old photo.', '3. Paste everything in PROMPT.txt and send it.', '4. Download the picture at full size and save it in the same folder as image.png.', '5. If you try again, save the next one as image-2.png.', '', 'Do them in this order. You can stop at any point and tell Claude which ones are ready.', '']
    how += [f'[{"done" if n in DONE else " "}] {n}{"   (small change, can wait)" if n.startswith("07") else ""}' for n, _, _ in JOBS] + [f'[done] {x}   (made by Claude, nothing to do)', '']
    open(f'{HERE}/HOW-TO.txt', 'w').write('\n'.join(how))
    json.dump({'date': '2026-12-24', 'request': 'Owner: approved the new layout (dining under the stair) and asked for its photographs.', 'method': 'Owner runs each PROMPT.txt in the free Gemini web app with only model-view.png attached.',
        'cameras': 'model/scripts/interior-references.mjs --set new-layout; model/scripts/exterior-references.mjs --layout new --view 21-true-proportions', 'layout_sha256': sha(f'{MODEL}/src/dining-layout.json'), 'views': views}, open(f'{HERE}/audit.json', 'w'), indent=1)
    shutil.rmtree(tmp); print(len(JOBS), 'folders')
