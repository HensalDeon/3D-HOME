"""19 Dec 2026: the six new look (Laterite and lime) photographs in interiors/images/new-look.
ref1 = this folder's <view>.png, a render of the real model (scripts/exterior-v2-guides.mjs --photos) and the authority for shape.
ref2 = the old look's photograph of the same place, for furniture, plants and realism only.
ref3 = a finished new look picture from drawings/exterior-v2/images, for materials and light only."""
HEAD = """Turn ref1 into one photorealistic architecture photograph.
ref1 is an exact 3D render of the real house and is the ONLY authority for shape: same camera, framing, perspective and proportions, and the same position, size and number of every wall, opening, window, door, slab, ceiling, fin, railing, step and screen. Do not add, remove, move or resize anything architectural. Its flat colours and simple blocks stand for real materials and furniture.
ref2 is the OLD design of the same place: use it ONLY for the style of the furniture and plants, and for photographic realism. Its curved charcoal frames, charcoal walls and honey-coloured wall boards are gone and must NOT appear.
ref3 is another view of the NEW design: use it ONLY for materials, colours and light.
MATERIALS: warm off-white lime-rendered walls with a soft trowel texture; brown teak-tone boards under the slabs (matt, fine grain, about 120 mm wide) and teak-tone fins; slim charcoal metal for railings, window frames and grills; pale sandy stone floors.
"""
TAIL = "\nLOOK: natural colour, true material scale, fine real texture, crisp straight verticals, calm and uncluttered, believable lens. No people, no text, no logos."
DAY = "\nLIGHT: a fresh clear morning after monsoon rain, soft sun, pale blue sky, coconut palms and green trees beyond."
JOBS = {
'01-entrance-wide': HEAD + """THIS VIEW: the front entrance from outside.
- Left of the entrance the wall is sawn red-brown laterite stone blocks in running courses with fine pale joints, with the three-part charcoal grilled window at the far left, over a plain off-white base. No wood on this wall and no wall light.
- The sit-out is an open recess with an off-white back wall, a plain teak front door in a slim charcoal frame with a charcoal lever handle, the charcoal grilled window beside it with a warm lit room inside, and two low woven-cane armchairs in natural wood with oatmeal cushions where ref1 has chairs. A small coir mat at the door.
- The ceiling is teak-tone boards with two small warm downlights. Above it runs the thin square white slab edge, perfectly straight across the whole front.
- At the right stands the hollow wall exactly as in ref1: FIVE small square holes across and about twenty-four rows of natural fired terracotta blocks, with real depth and glimpses of warm wood and light through them, on a plain off-white plinth. It is not a pillar and has no charcoal.
- Exactly three pale stone steps, ending at the plinth on the right.
- Ferns and low red heliconia in the planting bed at the bottom left; flat stone slabs and low green plants on the narrow side path at the far right, with the plain off-white boundary wall beyond.""" + DAY + TAIL,
'14-balcony-wide': HEAD + """THIS VIEW: standing on the front balcony, looking along it.
- Left: the charcoal framed sliding glass doors with light linen curtains and a pale room inside.
- End wall: closed, floor to ceiling, lined with horizontal teak-tone boards, with the same boards on the short wall that carries on past the railing at the right. No window in it. One slim charcoal wall light is allowed.
- Beyond the railing at the right end stands the tall narrow screen of small square terracotta blocks, seen at a steep angle exactly where ref1 shows it, from slab to ceiling. Its holes are small and square.
- Ceiling: teak-tone boards with two small warm downlights, running out to the square slab edge.
- Railing: one straight run of clear frameless-looking glass with slim charcoal posts and a slim teak-tone handrail, as in ref1. No curve and no charcoal frame anywhere.
- Furniture: two low woven-cane armchairs with oatmeal cushions, turned a little towards the view, a small dark round side table between them, an oatmeal outdoor rug, and one leafy plant in a plain pale stone pot where ref1 shows the plant.
- Floor: pale stone-look tiles. Outside: palms, green trees and low pale neighbouring roofs.""" + DAY + TAIL,
'15-terrace-wide': HEAD + """THIS VIEW: the open roof terrace, looking to the seating corner.
- Left: the stair room. Its walls are covered with slim upright teak-tone fins, closely spaced over a dark backing, from floor to the boarded underside of the roof slab. The roof is ONE thin flat square off-white slab that reaches out past the walls, with teak-tone boards under it. No tiles and no slope.
- The stair-room door is SHUT: a plain teak leaf in an off-white frame with a charcoal lever handle, where ref1 shows it.
- Two slim charcoal up-and-down wall lights on the fins, unlit.
- Past the stair room, the closed slatted teak-tone gate in a charcoal frame.
- Far end: the L-shaped off-white masonry bench with oatmeal cushions, a square table on one dark leg and two woven outdoor armchairs, an oatmeal outdoor rug, and large round pale stone pots with leafy palms where ref1 shows pots.
- NO pergola, NO canopy and NO string lights: the seating is under open sky.
- Charcoal railing of slim upright bars, higher at the far end and behind the bench, exactly as in ref1. Low off-white planter box with agave at the right, with its small hooded lights.
- Floor: large pale sandy stone-look tiles, dry, with fine joints.""" + DAY + TAIL,
'18-rear-gallery-wide': HEAD + """THIS VIEW: standing in the doorway to the rear drying balcony, looking along it.
- Left: open to the garden above one straight charcoal railing of slim upright bars. The slab edge is plain, thin, square and off-white. No curved or charcoal frame anywhere.
- End: upright teak-tone fins, evenly spaced, floor to ceiling, with daylight and green between them, beside the plain off-white corner pier.
- Right: plain off-white wall with exactly two small high frosted vents in charcoal frames where ref1 shows them; the nearer one has a small black exhaust louvre. No door in this wall.
- Ceiling: teak-tone boards with two small warm downlights.
- One slim charcoal clothes rail hangs near the far end with a few neatly hung light shirts and towels, clear of the walkway. Ignore the flat coloured strips in ref1; they mark the laundry.
- Floor: small matt grey-beige non-slip tiles with one small steel drain. Outside: garden trees, palms and a low boundary wall.""" + DAY + TAIL,
}
# Made from the finished daylight photograph, so both show the same terrace. ref1 = new 15-terrace-wide, ref2 = old dusk photograph.
JOBS['15-terrace-evening'] = """Edit ref1, a photograph. Change ONLY the time of day to calm blue dusk. Keep its camera, framing and every object, wall, fin, door, pot, plant, cushion, railing and tile exactly where it is and the same size.
ref2 shows the old design at dusk: use it ONLY for the light.
Deep blue evening sky with a thin band of pink at the horizon behind dark palms. The two charcoal wall lights now shine softly up and down the wood fins. A hidden warm strip glows under the front edge of the bench seat. The small hooded lights on the planter box, and one low on the stair-room wall, throw small warm pools on the floor. The stair-room door stays shut. No pergola, no string lights, no lamps added. Natural low-light photograph, warm light about 2700 K, detail kept in the shadows, no people, no text."""
JOBS['15-terrace-evening-opposite'] = HEAD + """THIS VIEW: the same roof terrace at dusk, from the seating corner looking back to the front of the house. ref3 is the finished photograph from the other end: match its fins, roof slab, floor, pots, furniture, railing and light exactly.
- Right: the stair room with slim upright teak-tone fins on every wall and ONE thin flat square off-white roof slab reaching out past the walls, teak-tone boards under it. Its door at the far end of the long wall is SHUT. The small high window on the short wall is frosted in a charcoal frame. In front of it the closed slatted teak-tone gate in a charcoal frame.
- Two charcoal up-and-down wall lights, lit. Low hooded lights near the floor.
- Far end: the charcoal railing of slim upright bars on the left part, and the plain off-white solid parapet with a grey stone coping on the right part, exactly as in ref1.
- Front: the square table, two woven armchairs with oatmeal cushions and the edge of the bench with its hidden warm strip. Two large round pale stone pots with leafy palms where ref1 shows them, and the low planter box with agave by the left railing.
- NO pergola, NO canopy, NO string lights.
LIGHT: deep blue dusk with a soft pink horizon, dark palms beyond, warm 2700 K pools of light.""" + TAIL
# Second pass: the first two balcony cameras cut through the end wall, so the railing seemed to stop in mid-air. Same prompts,
# new guides, ref3 = the first result for the finishes.
AGAIN = "\nref3 is an earlier photograph of this same balcony from further back: match its materials, furniture, plants and light, but take ALL positions from ref1. The railing runs out of the picture at the near edge; it has no visible end there."
for _k in ('14-balcony-wide', '18-rear-gallery-wide'): JOBS[_k+'-2'] = JOBS[_k]+AGAIN
# Corrections. ref1 = the first result, ref2 = the guide with the low wall light brought out of the fins.
FIX = """Correct ref1, a photograph. Keep its camera, framing, size, light, colours and every object not named below exactly as they are. ref2 is an exact 3D render of the same place from the same camera; use it ONLY for the position and size of the one fitting named below.
"""
LAMP = "Add one small low hooded light, a slim matte charcoal box about 180 mm wide and 50 mm high, mounted on the face of the upright wood fins about 0.30 m above the floor near the {end} end of the stair-room wall, beside the slatted gate, exactly where ref2 shows the small dark box. It is the same fitting as the one on the planter box. "
END = " Nothing else changes. Photorealistic, no people, no text."
JOBS['15-terrace-wide-fix'] = FIX+LAMP.format(end='far')+"It is switched off."+END
JOBS['15-terrace-evening-fix'] = FIX+LAMP.format(end='far')+"It is lit and throws a small warm pool on the floor below it."+END
JOBS['15-terrace-evening-opposite-fix'] = FIX+"1. "+LAMP.format(end='near')+"It replaces the two tiny dark specks there. It is lit and throws a small warm pool on the floor below it.\n2. At the bottom right, REMOVE the pale sloping ledge or bench edge, and the glow under it, that stands between the right-hand chair and the potted palm. There is only open tiled floor there. The right-hand woven chair with its cushion stays complete, and the pot stays."+END
# 19 Dec 2026, approved after the first six. The old photograph 17 draws the 1.03 m wide gallery more than twice too wide, so this one takes its width from the model.
JOBS['17-front-gallery-wide'] = HEAD.replace("pale sandy stone floors.", "pale sandy stone floors. Indoors: smooth warm ivory plaster and light natural oak.") + """ref3 shows the balcony outside these glass doors: match its wood boards, block screen, railing, chairs and plant.
THIS VIEW: standing at the entrance of the narrow upstairs front gallery, looking along it. It is a slim passage only about 1 metre wide. Keep it exactly as narrow as ref1; do not widen the room or the bench.
- Left: ivory plaster wall with one plain light-oak bedroom door, SHUT, very close to the camera and cut off at the top and bottom by the picture, in a slim charcoal frame with a charcoal lever handle where ref1 shows the small dark block.
- End wall: plain ivory plaster. One softly asymmetric pebble-shaped mirror with a thin dark-bronze frame, no bigger than the blue-grey rectangle in ref1 and in its place. It reflects only a soft pale wall and a little daylight.
- Below it, filling the width of the end wall, a floating light-oak bench with a low oak back, an oatmeal cushion, one cream and one sage cushion, and a folded cream throw.
- On the left wall beside the bench, the small floating light-oak ledge of ref1 with a clay-brown earthenware vase of sparse branches and a small brass lamp.
- A slim bundle of plain oatmeal linen curtain hangs at the far end of the glass doors, where ref1 shows the narrow upright strip.
- Right: the charcoal framed sliding glass doors with clear clean glass, with exactly the uprights of ref1. Their top rail slopes out of the picture.
- Through the glass, the balcony: closed end wall and ceiling in horizontal teak-tone boards with no light fitting on the end wall; beyond the railing the tall narrow screen of small square terracotta blocks exactly where ref1 shows it, floor to ceiling, four holes across; one straight clear glass railing with a slim teak-tone handrail; a leafy plant in a pale stone pot; two woven-cane armchairs with oatmeal cushions, seen from behind, the nearer one cut off by the picture. NO curved shape, NO arch, NO charcoal frame or dark wall outside.
- Outside: bright sky, coconut palms and green trees where ref1 shows blue and grey.
- Floor: large pale sandy stone-look tiles, and the end of a natural jute runner at the bottom of the picture. Two small warm downlights in the plain ivory ceiling if it shows.""" + DAY + TAIL
GFIX = """Correct ref1, a photograph. Keep its camera, framing, size, light, colours and every object not named below exactly as they are. Nothing moves and the passage stays as narrow as it is.
1. Door handle at the left: REMOVE the square dark block that sits across the door's edge and frame. In its place put an ordinary slim matte charcoal lever handle: a small round rose fixed on the oak door leaf about 60 mm in from the door's right edge, at the same height, with a slim straight horizontal lever pointing left, away from the frame, and a small round keyhole plate just below. The upright charcoal door frame runs past it unbroken.
"""
JOBS['17-front-gallery-wide-fix'] = GFIX+"2. Above the mirror, REMOVE the ceiling light and the faint bend across the plaster. The end wall is one flat upright plain ivory plaster wall from the bench right up to the thin dark line near the top of the picture, where the flat ceiling begins. The left wall also runs straight up to that line, with one clean upright corner between the two walls."+END
