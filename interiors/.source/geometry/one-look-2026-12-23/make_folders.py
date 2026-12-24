"""Write one Gemini folder per photograph: model-view.png and PROMPT.txt, all with the same look (23 Dec 2026).

24 Dec 2026: the folders and prompts of the dining under the stair were moved in here from their own folder, so every
photograph has one guide folder. 21-exterior-south-parking-wide has no prompt: its small window was added by hand.

Later that day the ceiling got its LED profile lines (model/src/ground-lights.json). Four photographs show them and are
waiting to be made again: LED_PHOTOS. Their folders keep Gemini's earlier picture as before-light-lines.png until then.

Run from anywhere: /usr/bin/python3 make_folders.py. It renders the guides from the current model first.
Never touches a picture that is already in a folder. Photos in DONE are placed; their folders are left alone.
"""
import hashlib, json, os, shutil, subprocess, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); MODEL = os.path.abspath(os.path.join(HERE, '../../../../model'))

LOOK = """THE SAME LOOK IN EVERY PICTURE. This is one of a set of photographs of the same small house in Kerala, all taken by the same photographer with the same camera. Keep exactly these materials and colours:
- Walls and ceiling = matte warm ivory plaster, with a very fine hand-finished texture.
- Wood = muted natural oak, light to medium, fine straight grain, matte. Never orange, red, dark or glossy.
- Metal, handles, window frames and horizontal window bars = matte charcoal black.
- Fabric = oatmeal and ivory linen with a visible weave.
- Stone and floor tiles = matte pale sandy beige, large tiles with thin joints, no marble veins, no shine."""
DAY = """LIGHT: soft natural daylight from the windows, bright and gentle, with soft shadows. Neutral white balance: the walls look clean warm ivory, never orange, yellow or pink. Outside the windows, only softly blurred green garden plants."""
DUSK_IN = """LIGHT: early evening. Deep blue dusk outside the windows, and small warm lamps (2700 K) inside. The walls still look warm ivory in the lamp light, not orange. Clear detail in the shadows."""
DUSK_OUT = """LIGHT: blue dusk. A deep blue sky with a soft pink and orange glow low behind the palms, and warm 2700 K light from the wall lights and low lights. White walls stay white, not orange."""
END = """No people, no text, no logos. True material scale, natural colour, crisp straight verticals, natural contrast, a real camera photo and not a 3D render."""

def prompt(kind, what, important, details, light, ratio='3:2'):
    return f"""Make one new landscape image, {ratio}, at the highest quality, by turning the ONE image I attached into a photograph. Make exactly one image.

The attached image is an exact 3D render of {what}. Turn it into a photorealistic {kind}. TRACE IT EXACTLY: the same camera, height, framing and perspective, with nothing stretched, and the same position, size and outline of every wall, door, window, step, rail, cupboard and piece of furniture. Do not add, remove, move or resize anything built in. Nothing hangs in the air. The thin dark lines only mark the edges: do not draw them.

MOST IMPORTANT: {important}

{LOOK}

IN THIS PICTURE:
{details.strip()}

{light}

{END}
"""

IN, EVE = 'daylight interior photograph', 'early evening interior photograph'
# The dining under the stair and the TV wall (24 Dec 2026).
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
SOFA = "- The sofa = oatmeal linen with ivory seat cushions, one clay and one sage cushion. The round table = muted oak. A plain flat woven jute rug may lie under it."
# The LED profile lines on the ceiling (24 Dec 2026), and three faults Gemini made in these views the first time.
LED = "- The TWO long thin cream strips on the ceiling = two slim straight LED light lines: a thin pale silver aluminium profile (this one metal is NOT black) with a frosted white cover, only 3 centimetres wide, fixed ON the flat plaster ceiling and SWITCHED ON with a soft, even, warm white glow (3000 K). Exactly TWO, with the same place, length, angle and end points as in the render. Do not join them, bend them, make them longer or make them wider. The ceiling stays one flat plain plaster surface: NO false ceiling, NO groove, NO cove, NO spotlights and no other ceiling lights."
LED_DAY = ' The two ceiling light lines are on, with only a gentle glow on the ceiling beside them; the daylight stays stronger.'
LED_EVE = ' The two ceiling light lines are on and give most of the light in the room: soft, even and warm white, not orange and not glaring.'
BARS = "- Count the stair bars: the corner has two upright posts, and then there is only ONE upright bar on each step, never two."
PORCH = "- The black shape at the top of the big window, outside = a small charcoal sunshade. Everything outside that is black in the render stays dark charcoal, never pale grey."
def bed(colour, name): return f"- The bed = a plain oatmeal linen headboard, ivory linen, soft natural pillows and {name} throw in {colour}, lying where the coloured band is.\n"
FLOOR = "- The floor = pale oak planks, matte.\n"
CURT = "- The oak box above the window hides a curtain track: hang plain oatmeal linen curtains, open, gathered at the sides of the window, only where there is wall for them. The window keeps its three tall panels and its thin black horizontal bars.\n"
WARD = "- The tall cupboard = a wardrobe with muted oak doors below and creamy ivory doors on top, with short black pulls, exactly as many doors as in the render.\n"
def bath(acc): return f"""- The wall at the shower end, with the small window in it = narrow upright satin tiles in {acc}. The pale rectangle in that wall is a recessed niche in the same tile, with two plain bottles. The other walls = large matte ivory tiles.
- The grey pole and disc = a slim black rain shower. The round thing in the small frosted window = a small white exhaust fan.
- The pale blue-green sheet between the shower and the WC = one panel of clear glass without a frame. The thin grey strip in the floor = a slim steel drain.
- The white drum shape = a modern white wall-hung WC with a closed white lid and a small flush plate above it.
- The cabinet = a wall-hung oak vanity with a pale stone top, a white under-counter basin and a black tap (the black stick). Above it = a mirror cabinet with a soft warm light under it.
- One waffle towel in {acc} may hang on a small black hook."""
KIT = "- Lower and upper cupboards = muted oak flat doors with thin black shadow gaps; the row at the very top = creamy ivory doors. Worktop = honed pale sandy stone. The wall between = plain pale sandy stone.\n- A soft warm light strip shines under the upper cupboards.\n"

living = '\n'.join([LED, TV, TABLE, PANEL, LAMP, CUP, STAIR, BARS, WIN, SOFA, DOORS, BIGWIN])
LIV = SMALL + 'The dining place is UNDER THE STAIR at the left. The middle of the living room is open floor: put nothing on it except the round table.'

G = 'inside'; X = 'outside'
JOBS = [  # batch, photo, renderer, prompt
 (1, '02-living-wide', G, prompt(IN, 'the living room of a real house, with a dining place under the stair and a TV on the wall', LIV, living, DAY + LED_DAY)),
 (1, '02-living-evening', G, prompt(EVE, 'the living room of a real house, with a dining place under the stair and a TV on the wall', LIV + ' The cane lamp over the table is switched on.', living, DUSK_IN + LED_EVE)),
 (1, '02-ground-floor-overview-wide', G, prompt(IN, 'the living room of a real house, looking back to the sofa, the front door and the kitchen door', SMALL + 'The sofa is ONE L-shaped corner sofa with FIVE seat cushions: three along the wall with the big window and two under the small window, exactly as in the render.',
  '\n'.join([LED, SOFA, "- The closed door = plain muted oak with a black lever handle, in a slim black frame. It is the front door.", "- Through the open doorway at the right you see a little of the kitchen: muted oak cupboards, a pale stone worktop and a window with black bars.",
   "- Both living room windows have thin black horizontal bars and an oak lining. The oak boxes above them hide curtain tracks: hang plain oatmeal linen curtains, open, only where there is wall for them.", "- The dark shape outside the small window = a smooth charcoal wall of the porch, with a few small square holes.", PORCH]), DAY + LED_DAY)),
 (1, '16-dining-wide', G, prompt(IN, 'the dining place under the stair of a real house, seen from beside the stair', 'copy the table, both benches and the stool exactly. This is a SMALL place. Do NOT widen it. The stair runs over the far end of the table.',
  '\n'.join([TABLE, PANEL + " Behind it you see only a thin strip of the mirror and the end of the pale stone top.", LAMP, CUP, STAIR, WIN, "- The open door at the right = plain muted oak in a slim black frame. Behind it a little of a bedroom: pale oak floor planks, a bed with ivory linen and a green throw, and a window with black bars.", "- The dining and living floor = sandy stone tiles."]), DAY)),
 (2, '06-kitchen-wide', G, prompt(IN, 'a small kitchen with its door standing open', 'this is a SMALL, NARROW kitchen. Do NOT widen it. The worktop ends in an ANGLED corner beside a tall slim cupboard. The door is fully open, folded back flat against the wall, so only its plain oak face shows at the far left.', KIT + "- The plain oak panel at the far left edge = the open kitchen door. The black frame beside it = the slim door frame. Through the doorway you see a little of the living room: the end of an oatmeal linen sofa with ivory cushions, the round oak table, and a window with thin black horizontal bars and an oak box above it.\n- The tall narrow oak door with one black pull = a slim cupboard. Keep it exactly as narrow as it is.\n- The dark rectangle in the worktop = a stainless steel sink. The grey stick = a slim steel tap.\n- The window has thin black horizontal bars and an oak lining.\n- On the worktop only a small herb pot, two ivory jars and one wooden board.", DAY)),
 (2, '06-kitchen-opposite', G, prompt(IN, 'a small kitchen, looking to the tall cupboards and the fridge', 'this is a SMALL, NARROW kitchen. Do NOT widen it. The fridge stands between two thin oak side panels, with an open gap above it.', KIT + "- The black box over the hob = a slim matte charcoal chimney hood. The black plate below = a two-burner glass gas hob.\n- The tall oak doors = a shallow store cupboard. The grey door = a plain stainless steel fridge.\n- On the worktop only a small herb pot and one wooden board.", DAY)),
 (2, '06-kitchen-detail', G, prompt(IN, 'the sink corner of a small kitchen, close up', 'the worktop ends in an ANGLED corner at the left, right beside a tall slim cupboard. Copy that angle and the outline of every cupboard exactly.', KIT + "- The tall oak panel with one black pull at the left = the door of a slim cupboard.\n- The dark rectangle in the worktop = a stainless steel sink. The grey stick = a slim steel tap.\n- On the worktop only a small herb pot, a brown soap bottle and two ivory jars.", DAY)),
 (3, '07-bedroom1-wide', G, prompt(IN, 'a small bedroom', 'this is a SMALL room. Do NOT widen it or make the bed smaller.', WARD + bed('muted sage green', 'one') + FLOOR + CURT, DAY)),
 (3, '07-bedroom1-opposite', G, prompt(IN, 'the same small bedroom, looking back to its door', 'this is a SMALL room. Do NOT widen it. Through the open door you see the passage and, behind a second doorway, a little of the kitchen. At the right edge of the doorway you see the corner of an oak dining table and one square oak stool in front of the first stone stair steps.', WARD + bed('muted sage green', 'one') + FLOOR + "- The open door = plain muted oak with a black lever handle, in a slim black frame. The oak panel at the far left = a sliding door. The passage floor = sandy stone tiles.\n- A small oak peg rail with one linen shirt may hang on the bare wall between the door and the wardrobe.", DAY)),
 (3, '07-bedroom1-detail', G, prompt(IN, 'the head of a bed in a small bedroom, close up', 'copy the headboard, the pillows and the window edge exactly.', "- The bed = a plain oatmeal linen headboard, ivory linen and soft natural pillows. No throw.\n" + "- One extra long cushion in muted sage green in front of the pillows. One small black reading light on the wall above the headboard, and one small framed leaf print.\n", DAY)),
 (3, '08-bedroom2-wide', G, prompt(IN, 'a small master bedroom with a door to a rear balcony at the right', 'this is a SMALL room. Do NOT widen it. The window has three tall panels, and the balcony door is at the right.', bed('deep olive green', 'one') + FLOOR + CURT + "- The balcony door = muted oak in a slim black frame, standing open to the outside, so you see its oak face in the doorway.\n- The dark upright band behind the left part of the window = a charcoal sunshade frame outside.\n- The oak panel at the right edge = a sliding door.", DAY)),
 (3, '08-bedroom2-detail', G, prompt(IN, 'the bed in a small master bedroom, close up', 'copy the headboard, the pillows and the window edge exactly.', bed('deep olive green', 'one') + FLOOR + "- One extra cushion in deep olive green in front of the pillows. One small black reading light on the wall above the headboard.\n", DAY)),
 (3, '09-bedroom3-wide', G, prompt(IN, 'a small bedroom, looking to its wardrobe and door', 'this is a SMALL room. Do NOT widen it. Through the open door you see only the passage, a glass balcony door with a big curved charcoal frame outside it, and a little of a sewing table.', WARD + "- The narrow part of the wardrobe beside the window = creamy ivory.\n" + bed('dusty clay', 'one') + FLOOR + CURT + "- The open door = plain muted oak with a black lever handle, in a slim black frame.", DAY)),
 (3, '09-bedroom3-opposite', G, prompt(IN, 'the same small bedroom, looking to its sliding bathroom door', 'this is a SMALL room. Do NOT widen it. The sliding oak door hangs from a black rail and is half open; behind it you see a little of the bathroom.', bed('dusty clay', 'one') + FLOOR + CURT + "- The grey stick over the sliding door = its slim black rail. The dark box at the top of the window = part of the charcoal sunshade outside.\n- Two small framed prints in soft clay and ivory may hang on the wall over the headboard.", DAY)),
 (3, '09-bedroom3-detail', G, prompt(IN, 'the fitted wardrobe of a small bedroom', 'copy the number, width and height of the cupboard doors exactly.', WARD + "- The narrow part beside the window = creamy ivory.\n" + FLOOR + "- Through the open doorway at the right you see only the passage, a glass balcony door with a big curved charcoal frame and an oak handrail outside it, and a little of a sewing table with two small shelves.\n- The dark box at the top of the window = part of the charcoal sunshade outside.", DAY)),
 (4, '10-study-wide', G, prompt(IN, 'a small sewing room, seen straight on', 'this is a SMALL room. Do NOT widen it. ONE table on the left, ONE long table on the right, and three chairs.', "- Tables and shelves = muted oak. The black shapes on the tables = three domestic sewing machines.\n- The chairs = simple solid oak chairs with a low back.\n- On the small shelves, plain oatmeal linen boxes. The cupboard at the right = creamy ivory with black pulls.\n- A plain oatmeal linen blind is pulled up at the top of the window. The floor = sandy stone tiles.", DAY)),
 (4, '10-study-storage', G, prompt(IN, 'the corner of a small sewing room, with a tall cupboard', 'this is a SMALL room. Do NOT widen it. Copy the number and width of the cupboard doors exactly.', "- Tables, chairs and shelves = muted oak. The black shapes on the table = two domestic sewing machines.\n- The tall cupboard = creamy ivory doors with short black pulls.\n- On the small shelves, plain oatmeal linen boxes. The floor = sandy stone tiles. The window at the right is a second, smaller window over the stair, and the pale block below it is the stone stair landing.\n- The dark band in the right part of the large window = a charcoal sunshade frame outside.", DAY)),
 (4, '03-stair-tv-wide', G, prompt(IN, 'a dining place fitted under the stair of a real house, with a small wash basin behind it', 'copy the number of steps, the slope of the stair, the table, both benches and the stool exactly. This is a SMALL place. Do NOT widen it. There is no TV here.',
  '\n'.join([TABLE, PANEL, LAMP, CUP, WASH, STAIR, "- The two windows have thin black horizontal bars and a slim oak lining. Only green garden plants show behind them.", "- The oak at the right edge = an open bedroom door in a slim black frame."]), DAY)),
 (4, '04-storage-wide', G, prompt(IN, 'the TV wall of a small living room, with a dining place under the stair at the left', SMALL + 'Copy the size of the TV, the oak panel and the three cabinet fronts exactly. Do not make the TV bigger. The floor in the middle is empty: no rug, no low table.',
  '\n'.join([LED, TV, "- At the left edge you see only a part of the dining place: the end of a muted oak table, one square oak stool, a fixed oak bench with a back and a thin oatmeal cushion, and the end of a short oak bench without a back. NO chairs.", PANEL, LAMP, "- The grey-green shapes at the top left = the underside of the stair, plain ivory plaster like the walls.", "- At the right front = the end of an oatmeal linen sofa with one ivory seat cushion.", DOORS, BIGWIN, PORCH]), DAY + LED_DAY)),
 (4, '05-wash-wide', G, prompt(IN, 'a small wash basin beside a dining place under a stair', 'copy the outline of the basin cabinet, the mirror and the oak panel exactly. The basin is small. The upright oak panel stands BETWEEN the table and the basin.',
  '\n'.join([WASH + " One ivory soap bottle stands by the basin. The mirror softly reflects an ivory wall.", "- The upright oak panel = muted oak with a frame around a sheet of natural woven cane. The small black piece on it = a towel hook; one small oatmeal towel may hang on it.",
   "- At the left = the end of the muted oak dining table and the low oak back of its bench. The oak shape at the left edge = the side of a low cupboard. NO chairs.", "- The round ball = a small woven cane globe lamp.", STAIR, WIN, "- The dark upright band at the right = a slim black door frame."]), DAY)),
 (5, '11-bathroom1-wide', G, prompt(IN, 'a very small bathroom', 'this is a VERY SMALL bathroom, only 1.2 metres wide. Do NOT widen it. The shower is at the left, the WC in the middle, the basin at the right.', bath('pale grey-sage green'), DAY + ' A small ceiling light is on.')),
 (5, '12-bathroom2-wide', G, prompt(IN, 'a very small bathroom', 'this is a VERY SMALL bathroom, only 1.2 metres wide. Do NOT widen it. The shower is at the left, the WC in the middle, the basin at the right.', bath('soft olive-grey green'), DAY + ' A small ceiling light is on.')),
 (5, '13-bathroom3-wide', G, prompt(IN, 'a very small bathroom', 'this is a VERY SMALL, NARROW bathroom, only 1.2 metres wide. Do NOT widen it. The basin is at the left, the WC at the right, the shower at the far end. There are two small windows, and the round fan is in the one on the right wall.', bath('dusty clay pink'), DAY + ' A small ceiling light is on.')),
 (6, '14-balcony-wide', X, prompt('daylight photograph', 'the small front balcony of a real house', 'this is a SMALL balcony, 1.2 metres deep. Do NOT widen it. The big black curved shape at the right is a smooth charcoal frame around the balcony.', "- The brown end wall and the ceiling = natural honey-oak boards with fine real grain. The small black box = a charcoal up-and-down wall light.\n- The railing = clear glass with a slim oak handrail. The sliding door = clear glass in slim black frames; behind it, a small bench and a round mirror.\n- The chairs = woven cane with oatmeal cushions, the same size and place as in the render. The floor = sandy stone tiles.\n- Behind the railing, green treetops and coconut palms. No buildings.", DAY)),
 (6, '17-front-gallery-wide', X, prompt(IN, 'a narrow gallery beside a balcony in a real house', 'this gallery is NARROW, only 1 metre wide. Do NOT widen it. A small bench with a side shelf and an oval mirror fill its end.', "- The bench, its back and the side shelf = muted oak, with an oatmeal cushion and one sage cushion. The mirror has a thin black rim. One clay vase with a dry branch may stand on the side shelf.\n- The door at the left = plain muted oak with a black handle. The sliding door = clear glass in slim black frames, with a plain ivory linen curtain at its far end.\n- The balcony outside = honey-oak boards, woven cane chairs, a glass railing with an oak handrail and a big curved charcoal frame. Behind it, green treetops and coconut palms.\n- The floor = sandy stone tiles with a flat woven jute runner.", DAY, '16:9')),
 (6, '18-rear-gallery-wide', X, prompt('daylight photograph', 'the small rear drying balcony of a real house', 'this balcony is NARROW, 1.2 metres wide. Do NOT widen it.', "- The upright brown strips at the end = a screen of honey-oak slats. The ceiling = honey-oak boards. The wall = ivory-white render.\n- The two black windows at the right are high bathroom windows with white frosted glass; nothing shows through them. The near one has a small matte black louvred fan cover.\n- The dark shape at the top left = the underside of a charcoal sunshade frame.\n- The railing = slim black bars. A few light clothes hang to dry from a slim black rail under the ceiling, in front of the slats.\n- The floor = matte sandy stone tiles. Behind the railing, green treetops and coconut palms.", DAY, '16:9')),
 (6, '15-terrace-evening-opposite', X, prompt('dusk photograph', 'the roof terrace of a real house, seen from its seat to the front', 'the terrace is small and OPEN to the sky: no pergola, no roof, no string lights. The door in the white stair room is closed.', "- The stair room = ivory-white render on its long side and honey-oak boards on its short side, with a plain white flat roof edge. The two black boxes on it = charcoal up-and-down wall lights, switched on. The small black box low on the wall = a low light, switched on.\n- The screen at the right = honey-oak slats in a black frame. The railing = slim black bars.\n- The round green shapes = leafy areca palms in big round ivory pots.\n- The table = pale oak top; the chair = woven cane with an oatmeal cushion. The floor = matte sandy stone tiles.\n- Behind the railing, dark coconut palms. No buildings.", DUSK_OUT)),
]
LED_PHOTOS = {'02-living-wide', '02-living-evening', '02-ground-floor-overview-wide', '04-storage-wide'}
DONE = {j[1] for j in JOBS} - LED_PHOTOS  # placed; take a name out to make that folder again

if __name__ == '__main__':
    tmp = tempfile.mkdtemp()
    subprocess.run(['node', 'scripts/interior-references.mjs', '--set', 'photos', '--output', tmp], cwd=MODEL, check=True, stdout=subprocess.DEVNULL)
    for _, name, where, _ in JOBS:
        if where == X:
            extra = ['--no-pergola'] if name.startswith('15-') else []
            subprocess.run(['node', 'scripts/exterior-references.mjs', '--view', name, '--out', tmp] + extra, cwd=MODEL, check=True, stdout=subprocess.DEVNULL)
        elif name != '02-living-evening':
            subprocess.run(['sips', '-s', 'format', 'png', f'{tmp}/{name}.ppm', '--out', f'{tmp}/{name}.png'], check=True, stdout=subprocess.DEVNULL)
    shutil.copy(f'{tmp}/02-living-wide.png', f'{tmp}/02-living-evening.png')
    sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
    audit = json.load(open(f'{HERE}/audit.json')); views = audit['views']; todo = [j for j in JOBS if j[1] not in DONE]
    for _, name, _, text in todo:
        d = f'{HERE}/{name}'; os.makedirs(d, exist_ok=True)
        shutil.copy(f'{tmp}/{name}.png', f'{d}/model-view.png'); open(f'{d}/PROMPT.txt', 'w').write(text)
        views[name + '.png'] = {'guide_sha256': sha(f'{d}/model-view.png'), 'prompt_sha256': sha(f'{d}/PROMPT.txt'), 'status': 'waiting for the owner'}
    how = ['HOW TO MAKE THE PHOTOS', '', 'For each folder in the list:', '1. Open gemini.google.com and start a NEW chat for every photo.',
        '2. Attach only model-view.png from that folder. Do not attach any other picture.', '3. Paste everything in PROMPT.txt and send it.',
        '4. Download the picture at full size and save it in the same folder as image.png.', '5. If you try again, save the next one as image-2.png.', '',
        'You can stop after any one and tell Claude which are ready.', ''] + [f'[ ] {name}' for _, name, _, _ in todo] + ['']
    if todo: open(f'{HERE}/HOW-TO.txt', 'w').write('\n'.join(how))
    audit['layout_sha256'] = {f: sha(f'{MODEL}/src/{f}') for f in ('fitout-layout.json', 'dining-layout.json', 'ground-lights.json')}
    audit['status'] = f'{len(todo)} waiting for the owner' if todo else 'all placed'
    json.dump(audit, open(f'{HERE}/audit.json', 'w'), indent=1)
    shutil.rmtree(tmp); print(len(todo), 'folders written')
