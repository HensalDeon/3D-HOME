# Projecting rear frame and work-area canopy: Codex prompt

On 17 December 2026 the model and drawings changed in two ways. This prompt brings the three affected photographs in line with them. Paste everything below the line into Codex.

What changed in the design:

1. **Charcoal frames project as sunshades.** The curved charcoal frames on the front and rear now stand 0.60 m out from the wall. The front photographs (19, 21, 01, 14 and 17) already show this, so they are not edited. The rear frame in 20, 22 and 18 lies almost flat on the wall and needs the same depth.
2. **Canopy over the rear work area.** The black posts and beam around the work area are removed. A slim white canopy projects 0.80 m from the work area and covers it and its three steps.
3. **Closed corners.** The frame legs run flush to the house corners, so no strip of wall shows outside a leg and no gap opens between a leg and the corner. On the front, the sit-out's north side is a charcoal jaali screen, which 19, 21 and 01 already show.
4. **Oak balcony end.** The front balcony's north end is a 0.40 m pier, oak on its front and on its balcony face, which the first-floor frame's leg meets. Photograph 19 already shows it. In 14 and 17 that end wall is plain white render and becomes oak.

| Photograph | Edit |
|---|---|
| `20-exterior-rear-backyard-wide.png` | Rear frame depth; posts and beam removed; canopy added. |
| `22-exterior-rear-utility-wide.png` | Same as 20, seen at an angle. |
| `18-rear-gallery-wide.png` | Underside of the projecting rear frame, seen past the balcony ceiling. |
| `14-balcony-wide.png` | The balcony's far end wall becomes oak. |
| `17-front-gallery-wide.png` | The same end wall, seen through the sliding door, becomes oak. |

---

> Read `interiors/AGENTS.md` and `interiors/STYLE_REFERENCE.md` first and follow their workflow. Edit five photographs so they match the current model: `images/20-exterior-rear-backyard-wide.png`, `images/22-exterior-rear-utility-wide.png`, `images/18-rear-gallery-wide.png`, `images/14-balcony-wide.png` and `images/17-front-gallery-wide.png`. Do not change any other image, the model or the drawings. The model facts are in `.source/geometry/projecting-frames-canopy-2026-12-17/audit.json`.
>
> **Rules for every edit.** Each photograph is the camera, lighting and time-of-day authority for its own edit. Keep the canvas size, framing, sky, planting and every element not named below. The geometry references in `.source/geometry/projecting-frames-canopy-2026-12-17/` are flat model renders with approximate cameras. Use them only for position and proportion, never for colour or style, and never save one as a photograph.
>
> **Order.** Edit 20 first. After it has been reviewed, use it as the consistency reference for 22. Then edit 18, 14 and 17.
>
> ### 1. `20-exterior-rear-backyard-wide.png`
>
> Inputs, in order:
> 1. The photograph itself.
> 2. `.source/geometry/projecting-frames-canopy-2026-12-17/20-exterior-rear-backyard-wide.png` as the placement guide.
> 3. Unchanged `images/21-exterior-south-parking-wide.png` and `images/19-exterior-front-wide.png` as the reference for how a projecting charcoal frame looks: its thickness, the soft shadow it casts, and its visible side and underside faces.
>
> **Remove the black posts and beam.** The two vertical charcoal posts on either side of the work-area opening, and the horizontal charcoal beam above it (including the part that runs past the right-hand post), become plain warm-white render matching the wall around them. The left one is the end of the house's north wall; the right one is the short wall beside the ground-floor bedroom window. Keep the opening the same size.
>
> **Add the work-area canopy.**
> - **Shape.** A slim, flat, cantilevered concrete canopy about 100 mm thick, in the same warm-white render as the walls, with a fine charcoal drip line along its outer edge. No posts, brackets or tie rods.
> - **Position.** It spans the full width of the work area, from the north corner of the house to the wall beside the bedroom window. Its top is about 2.40 m above the work-area floor: just above the head of the charcoal rear door and the small vent, and well below the drying balcony above.
> - **Projection.** It sticks out about 0.80 m from the face of the house, so its outer edge sits just beyond the bottom of the three steps.
> - **Light.** Two small warm downlights in its underside, matching the existing ones. Its soft shadow falls on the wall and the top step.
>
> **Give the rear frame depth.** The thick curved charcoal frame at the top of the house keeps its outline: the top band under the roof terrace, the rounded corners, the full-height leg on the right down to the first-floor level, and the short down-turn on the left above the drying balcony. It now stands about 0.60 m out from the wall, like the front frames in 19 and 21.
> - Show its charcoal underside along the top band, between the frame face and the wall, with the existing balcony downlights still visible behind it.
> - Show a thin sliver of the side faces of the right leg and the left down-turn.
> - The right leg's outer edge lines up with the south corner of the house: no white strip of wall outside it, and no gap between the leg and the corner.
> - Add a soft shadow line on the wall and the oak cladding under the frame.
>
> **Keep unchanged.** The washing machine, sink counter, rear door, vents and fan cowls, drying balcony and laundry, louvre screen, tall barred windows, oak cladding, wall lights, terrace and pergola, lawn, paths, bins, pit, inspection lid, boundary walls and sky.
>
> ### 2. `22-exterior-rear-utility-wide.png`
>
> Inputs, in order:
> 1. The photograph itself.
> 2. `.source/geometry/projecting-frames-canopy-2026-12-17/22-exterior-rear-utility-wide.png` as the placement guide.
> 3. The reviewed new `images/20-exterior-rear-backyard-wide.png` as the consistency reference.
>
> Make the same three changes as in 20, in this oblique view:
> - **Posts and beam:** remove them as in 20.
> - **Canopy:** the same white canopy, seen at an angle. Its left end and its underside show clearly over the steps.
> - **Frame:** the right-hand leg of the rear frame (on the right of the oak cladding) shows its 0.60 m side face clearly in this view, in charcoal, along with the underside of the top band.
>
> Keep everything else, as listed for 20.
>
> ### 3. `18-rear-gallery-wide.png`
>
> Inputs, in order:
> 1. The photograph itself.
> 2. The reviewed new `images/20-exterior-rear-backyard-wide.png` as the frame reference.
>
> This view looks along the drying balcony towards the oak louvre screen, with the garden on the left beyond the railing. Beyond the outer edge of the oak ceiling, at the top left, continue the charcoal underside of the projecting rear frame outward by about 0.60 m. Near the far end, just in front of the louvre screen, its short down-turn hangs outside the railing, to about the height of the top of the door on the left. Keep the ceiling, downlights, drying rails, laundry, railing, screen, door, floor, vents and greenery.
>
> ### 4. `14-balcony-wide.png`
>
> Inputs, in order:
> 1. The photograph itself.
> 2. Unchanged `images/19-exterior-front-wide.png` as the reference for the oak: the warm honey-oak panel at the right-hand end of the balcony, inside the charcoal frame.
>
> This view looks along the front balcony to its far (north) end. The end wall, now plain white render with the small wall light, becomes honey-oak cladding with fine horizontal boards, the same oak as the cladding on the front of the house. It runs from the floor to the ceiling and from the sliding glass door to the charcoal frame. Keep the wall light on it. Keep the charcoal frame, glass railing and its oak handrail, chairs, side table, plant, rug, ceiling and downlights, sliding door, floor and the view.
>
> ### 5. `17-front-gallery-wide.png`
>
> Inputs, in order:
> 1. The photograph itself.
> 2. The reviewed new `images/14-balcony-wide.png` as the consistency reference.
>
> Through the sliding glass door on the right, the balcony's far end wall (the white wall between the door frame and the charcoal frame, behind the plant and chair) becomes the same honey-oak cladding as in 14. Change nothing inside the gallery.
>
> ### Avoid
>
> - Charcoal posts, columns or a charcoal beam around the work area.
> - A heavy, dark or sloping canopy, brackets, or a canopy wider than the house.
> - Changing the outline of the rear frame, or adding frames on other walls.
- Dark, orange or glossy wood on the balcony end wall; it matches the exterior honey oak.
>
> ### Finish
>
> Compare each result with its source photograph and its geometry reference before replacing the canonical PNG. Save the exact prompts, input roles and hashes, and output hashes in `.source/image-release.json`. Update `.source/image-inventory.json`, `IMAGE_REVIEW.md` and, if a reference image changed, `STYLE_REFERENCE.md` and `STYLE_REFERENCE.html`. Record your check as an assistant review with user acceptance pending.
