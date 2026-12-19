"""19 Dec 2026: exterior v2 concept studies. Prompts only; run with generate_v2.py."""
KEEP = """Edit the FIRST image. It is the camera and architecture authority: a real compact two-storey house in Kerala, India, 6.0 m wide.
KEEP EXACTLY: camera position, lens and framing; the house's overall box size, number of floors and storey heights; every window and door in the same position, size and proportion (ground floor: wide three-panel window at left, entrance door, narrower window; first floor: tall three-panel window at left, balcony sliding doors at right; two stacked small windows on the long side wall); the recessed sit-out with its three steps at right; the recessed first-floor balcony above it; the small set-back stair room on the roof at left and the open roof terrace at right; the car strip on the left side of the house; the entrance gate, the well at the right and the narrow path beside it; the 3 m front garden depth; the plain neighbouring houses. Do not add floors, rooms, windows, doors, columns or a garage. Do not widen the house or the plot.
REMOVE COMPLETELY: the two curved charcoal frames, the charcoal wall paint, the orange wood planks and the orange sunset clouds.
"""
LOOK = """
PHOTOGRAPH: an award-winning residential architecture photograph, as published in a design magazine. Believable construction, true material scale, crisp straight lines, soft natural light just after sunrise in a clear pale sky after rain, gentle shadows, realistic exposure, natural colour, no HDR glow, no oversaturation. Horizontal charcoal safety-grill bars stay inside the window glass. No text, no logos, no people, house number 23 09 on the gate pier only.
"""
JOBS = {
'A-laterite-lime': KEEP + """
NEW EXTERIOR, "Laterite and lime", contemporary tropical Kerala:
- Main walls: warm off-white mineral lime render with a fine hand-trowelled texture.
- Left half of the ground floor front: real Kerala laterite stone, russet-brown pitted blocks about 38 x 18 cm in neat running bond with thin recessed joints, turning the corner about 1 m along the side wall.
- A thin crisp off-white concrete eave slab, 15 cm thick, projects 60 cm across the full width above the first floor, with a warm teak-tone boarded underside, and a second matching thin ledge over the sit-out and ground floor window.
- First-floor left window: framed by a shallow square-edged off-white box surround with slim vertical teak-tone fins on one side.
- Balcony: a low solid off-white planter parapet with trailing green plants, and a slim bronze handrail above it.
- Right end of balcony and sit-out: a full-height terracotta jaali screen of square clay blocks, one continuous vertical element over both floors.
- Roof stair room: lime render with a low single-pitch roof in natural clay Mangalore tiles.
- Window and door metalwork in dark bronze, solid natural teak front door.
- Surroundings: low boundary wall in lime render with a band of terracotta jaali, slim bronze vertical-bar gates, grey granite cobble driveway strips with grass joints, large rough granite stepping slabs, lush layered planting of ferns, heliconia, areca palm, calathea, and one slender frangipani tree in the front garden.
""" + LOOK,
'B-sand-monolith': KEEP + """
NEW EXTERIOR, "Quiet sand", warm minimal tropical modern:
- The whole house in one calm through-coloured sand-beige textured mineral render, with razor-clean square edges.
- Two thin horizontal slabs in pale board-marked concrete, 14 cm thick and projecting 60 cm: one above the first floor, one at the floor line over the sit-out, running the full width.
- Left half of the first floor: slim vertical natural teak-tone battens forming a screen around the window, like a quiet timber lantern, not planks.
- Balcony: minimal frameless look with slim vertical dark bronze balusters and a teak handrail, long planter with trailing greenery at the slab edge.
- Ground floor left wall: split-face pale Indian sandstone in long thin courses.
- Roof stair room: same sand render, flat thin cap, partly veiled by climbing plants.
- Dark bronze window frames, tall teak front door.
- Surroundings: low sand-render boundary wall with slim teak-tone slatted gates, large-format pale stone paving with grass joints, ornamental grasses, travellers palm, monstera, ferns and black river pebbles.
""" + LOOK,
'C-terracotta-veil': KEEP + """
NEW EXTERIOR, "Terracotta veil", contemporary Indian brick craft:
- Left half of the facade, continuous over both floors: handmade wire-cut terracotta brick in natural warm clay, with a playful pattern of projecting headers fading upward; the windows sit in deep slim dark-bronze steel box surrounds.
- Right half: clean warm-white lime render.
- A tall terracotta perforated brick jaali screen at the right end covers sit-out and balcony side over both floors.
- One slim off-white cantilevered slab projects 60 cm above the balcony and returns down the right side as a thin square-edged fin.
- Balcony: slim bronze vertical balusters with a teak handrail and planter with trailing plants.
- Roof stair room in the same terracotta brick with a thin flat off-white cap.
- Solid teak front door with a vertical bronze pull.
- Surroundings: low white boundary wall with brick jaali inserts, slim bronze gates, terracotta and grey granite cobble drive strips with grass joints, dense tropical planting of banana, ferns, philodendron, and a slender tree.
""" + LOOK,
}
