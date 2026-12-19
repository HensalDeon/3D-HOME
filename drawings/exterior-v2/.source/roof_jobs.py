"""19 Dec 2026: the owner chose "Laterite and lime" but not the tiled roof on the stair room.
Trials on v2-21 (ref1), then the chosen top on all four views."""
KEEP = """KEEP EXACTLY everything in ref1: the same photograph, camera, framing, light, sky, house, windows, materials, planting, car, walls, paving and colours. Change ONLY the small stair room on the roof, at the top of the house.
REMOVE COMPLETELY its sloped red clay-tile roof, the rafters and the tile overhang. Show plain sky where the tiles were.
NEW TOP: """
SLAB = """one perfectly flat, thin, square-edged off-white slab roof, 15 cm thick, laid level on the stair-room walls and reaching about 45 cm past them, with warm teak-tone boards on its underside. It is the same slab edge, colour and underside as the larger roof eave on the floor below, so the two read as one family. The top of the slab is lower than the old tile peak: the stair-room walls keep their present height and nothing rises above the slab. """
END = "\nPhotorealistic, believable construction, crisp straight lines, no sloped surface, no tiles on the roof, no text added."
TOPS = {
'top-a-floating-slab': SLAB+"The stair-room walls stay plain off-white lime render with the same small dark window.",
'top-b-teak-fins': SLAB+"The stair-room walls are wrapped in slim vertical teak-tone fins, evenly spaced about 10 cm apart with a dark shadow behind, the same fins as beside the first-floor window. The small dark window stays clear in its place, framed neatly by the fins.",
'top-c-jaali': SLAB+"The front wall of the stair room is faced with the same square-block terracotta jaali as the strip at the right end of the house, with the small dark window kept clear in its place in a thin off-white frame. The long side wall stays plain off-white lime render.",
}
JOBS = {k: KEEP+v+END for k, v in TOPS.items()}

# The chosen top, B, on the other three views. ref1 = the present v2 view, ref2 = v2-21 with the new top.
MATCH = "\nref2 shows the same house from the front side with the new top already in place: copy its slab thickness, overhang, fin width, spacing and colour exactly. Do not copy its camera or anything else."
VIEWS = {
'v2-19-front': "Straight-on front view: the slab is seen edge-on as one thin level line, with a narrow strip of its teak underside.",
'v2-20-rear': "Rear view: the fins cover the rear wall of the stair room. Keep the small dark window and the low domed white water-tank top just above the parapet exactly where they are.",
'v2-22-rear-corner': "Rear corner view from below: the slab's teak underside is clearly visible, and the fins cover both visible walls of the stair room. Keep the small dark window where it is. The parapet and railing in front of the stair room stay unchanged.",
}
JOBS.update({k: KEEP+TOPS['top-b-teak-fins']+v+MATCH+END for k, v in VIEWS.items()})
