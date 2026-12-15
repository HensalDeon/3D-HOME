# Codex prompt: dining for six

Prepared 15 December 2026 for commit `17f61f9`. Paste the prompt below into Codex. It updates the four living and dining photographs to the six-seat layout. No other photograph changes.

## Prompt

> Read `interiors/AGENTS.md` and `interiors/STYLE_REFERENCE.md` first and follow their workflow. Update four photographs to the 15 December 2026 dining layout: `images/02-living-wide.png`, `images/02-living-evening.png`, `images/02-ground-floor-overview-wide.png` and `images/16-dining-wide.png`. Do not change any other image, model or drawing file. The design is already in `model/src/fitout-layout.json` (keys `dining` and `living.sofa` / `living.screen`) and on sheet 03 of the plan PDF (`drawings/compact-v4/02-ground.png`).
>
> **What changed in the design.** Edit only these items.
> 1. **Dining table.** It is now a muted oak table, nominal 1.50 × 0.80 m, up from 1.20 × 0.75 m. It runs in the same direction as before. Its end nearest the rear wall stays where it is, because that end keeps the 0.85 m walkway to the rear work area. The table grows about 0.30 m towards the sofa and the slatted screen. Keep the same style: plain oak top and simple square oak legs.
> 2. **The two wishbone chairs are gone.** In their place on the room side is one backless bench, nominal 1.50 × 0.35 m with the seat at +0.45 m. It has a muted oak frame and end legs matching the window bench, and an oatmeal upholstered cushion. Its outer edge sits flush with the table edge, so no chair pull-out space projects into the walkway.
> 3. **Window bench.** It is now the full 1.50 m length of the table, under the tall three-panel window, with the same oak frame and oatmeal cushion as before. The window's sill stays at bench-seat height.
> 4. **Sofa.** It is the same oatmeal textured-linen L-shaped corner sofa, but its run along the north wall is about 0.30 m shorter. It now has two seat cushions plus the corner, and its arm ends 0.30 m further from the dining area. The chaise along the front wall is narrower: 0.66 m deep, the same depth as the main run including its back, so both legs read as one sofa. Keep its length, cushions, throw, textiles and colour.
> 5. **Slatted screen.** It is unchanged in design (rectangular oak frame, thin vertical slats, straight top with a gap below the ceiling). It moves about 0.30 m towards the sofa with the shorter sofa run, leaving a small gap of about 6 cm to the sofa arm and about 11 cm to the table end. It still stops short of the window wall.
> 6. **Pendant.** The same woven cane globe pendant, now centred over the longer table at the same height above it.
>
> **Inputs, in order, for each edit.**
> 1. The photograph being edited. It is the camera, architecture and lighting authority, and the source for everything not named above.
> 2. `images/06-kitchen-wide.png` and `images/06-kitchen-detail.png` for palette, material response and photographic realism.
> 3. Placement guide: `.source/geometry/dining-six-2026-12-15/02-living-wide.png` is a current-model render from the living photograph's own camera. Use it for the positions and proportions of the table, both benches, the screen and the shorter sofa run. For the overview, `.source/geometry/dining-six-2026-12-15/02-ground-floor-overview-wide.png` is only approximate, because its model camera sits further forward than the photograph, so use it only for relative positions. There is no geometry render for the dining photograph, because its saved camera does not match. Use the plan sheet and the dimensions above instead.
> 4. For every image after the first: the reviewed new `02-living-wide.png` as a consistency reference for the table, bench, cushion, sofa and screen design.
>
> **Order.** Generate `02-living-wide.png` first and review it before using it as a reference. Then do `02-living-evening.png` (same camera, keep its blue-dusk and warm-practical mood with downlights off), then `02-ground-floor-overview-wide.png`, then `16-dining-wide.png`.
>
> **Per photograph.**
> - `02-living-wide` and `02-living-evening`: the sofa's main run in the right foreground ends sooner, with its arm and the screen both a little closer to the camera. Beyond the screen, the longer table now has the room-side bench on the near side and the full-length window bench under the window. Remove both wishbone chairs. The coffee table, rug, stool, lamp, cushions and throw stay.
> - `02-ground-floor-overview-wide`: both sofa legs are visible in the foreground. Narrow the chaise to match the main run's depth and shorten the main run. Move the screen and lengthen the table with its two benches as above. The stair, TV and basin joinery, doorways and artwork stay unchanged.
> - `16-dining-wide`: replace the two foreground wishbone chairs with the single backless room-side bench. Lengthen the table towards the screen, keeping its far end where it is. Extend the far-side window bench to the table's full length. Keep the screen's design, the artwork, the doorway, the vase and branches, the smoked bowl, the cropped sofa edge and the daylight. Re-centre the pendant over the longer table. It must not overlap the artwork; keep a visible bare-wall gap between them, as before.
>
> **Keep everything else exactly as it is.** That covers the camera and framing, architecture, stair, TV and basin joinery, doors, windows with their oak lining, grill bars, pelmets and curtains, floors, walls, lighting mood and time of day, artwork, decor, plants and the canvas size.
>
> **Avoid.** Extra chairs at the table ends, any chair on the room side, a bench with a backrest, a round or extending table, moving the table's rear-wall end, a curved or shortened screen, a third sofa seat, orange wood, glossy floors, new fixtures or decor, labels or watermarks.
>
> **Review before saving.** For each candidate, check the following:
> - Table length and width read as about 1.50 × 0.80 m, roughly a quarter longer than before.
> - Exactly two benches and no chairs.
> - The screen sits between the sofa arm and the table end.
> - The sofa's main run is shorter, and in the overview the chaise matches its depth.
> - Nothing else changed compared with the source photograph.
> - All four photographs agree with each other and with the kitchen references for materials.
>
> **Record-keeping, per AGENTS.md.** Save the exact prompts, the ordered input roles and hashes, and the final hashes under a new `dining_six_seat_generation_history` entry in `.source/image-release.json`, and update `.source/image-inventory.json`. In `IMAGE_REVIEW.md`, replace the "need regenerating" sentence in the 15 December dining entry with the review results, and add a dated governing-reference entry to `STYLE_REFERENCE.md`. It should say these four photographs now govern the dining set and sofa, superseding the 25 October two-wishbone-chair and window-bench description. Mark the result as assistant-reviewed, with user acceptance pending.
