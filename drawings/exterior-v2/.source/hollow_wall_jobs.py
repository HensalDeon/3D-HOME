"""19 Dec 2026, chosen by the owner the same day: the wide hollow-block wall of concepts/A-laterite-lime.png on the present design.
ref1 = the earlier ../images/<view>.png without the screen, ref2 = guides/views/<view>.png, ref3 = concept A.
The two results are now ../images/v2-19-front.png and v2-21-front-parking.png."""
TEXT = """Edit ref1, a photograph. Keep its camera, framing, light, colours and everything not listed below exactly as they are. ref2 is an exact 3D render of the same house from the same place and is the authority for the shape, width and position of the change. ref3 is another picture; use it ONLY for how the hollow terracotta block wall looks, not for its size or anything else.
Make ONLY these changes:
1. At the right end of the front, in front of the side wall, add a WIDE HOLLOW WALL of small square terracotta blocks facing the road, exactly as the orange grid in ref2: one panel on the ground floor and one on the first floor, flush with the front edges of the white slabs, filling the height between slabs. It is 0.60 m wide: FIVE small square holes across and about twenty-four rows on each floor, so it reads as a fine woven screen, not as a pillar of big blocks. Matte natural fired clay, crisp thin ribs, real depth in the holes, with soft shadow and hints of daylight and warm wood through them.
2. The plain white front edge of the side wall is hidden behind this panel. The side wall behind it stays closed and its wood-lined inner face stays visible where ref2 shows it.
3. The ground-floor panel stands on a low off-white plinth at floor level, and the entrance steps end at this plinth on their right side. There are exactly three steps.
The clear glass balcony rail with its wood handrail, the two chairs and the potted plant behind it, the well, the low road wall, the gate, the house number 23 09 and the narrow side path stay exactly as in ref1. The glass rail ends at the hollow wall. Photorealistic, crisp straight verticals, no other text."""
JOBS = {v: TEXT for v in ('v2-19-front', 'v2-21-front-parking')}

# ref1 = first result, ref2 = guides/views/v2-19-front.png
JOBS['v2-19-front-fix'] = """Correct ref1, a photograph. Keep everything not listed below exactly as it is. ref2 is an exact 3D render of the same house from the same place and is the authority for shapes.
Make ONLY this change: on both floors, remove the vertical strip of wood boards immediately left of the hollow terracotta block wall. From straight ahead it is hidden behind that wall. The cream back wall of the balcony and of the sit-out runs right up to the left edge of the hollow wall, as in ref2, so both openings look wider. The hollow wall itself, the glass rail, chairs, pot, window and steps do not move or change size.
Photorealistic, crisp straight verticals, no other text."""
