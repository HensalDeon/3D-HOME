# Interactive model source

**24 December 2026 new layout beside the current one** (`src/dining-layout.json`, `src/dining-layout.js`). Owner idea, approved the same day. Its plans and PDF are in [drawings/new-layout](../drawings/new-layout/README.md); the photographs show it since 24 December too. The explorer's old/new look switch is now **Current layout / New layout**, and the plan library shows the sheets and PDF of the chosen layout (`make_assets.py` writes `src/assets-new-layout.json`).

- **Dining under the stair.** A 1.65 × 0.75 m table, a fixed bench for three on the wash side, a backless bench for two on the stair side and a stool that tucks in. The sixth bench place would be under the lowest part of the flight, so it is the stool instead. Nothing stands out past the stair opening.
- **Headroom.** At least 1.80 m above the floor around every seat. The passage stays 0.78 m wide with the stool in use.
- **Washbasin.** Unchanged and in the same place. An oak and cane panel, then a low bench back, separate it from the table; 0.65 m stays open beside the user.
- **Small south window.** 0.65 × 0.65 m, sill +1.00, under the stair slab, with the same charcoal hood. The structural engineer has to check it.
- **TV wall.** A 55-inch screen on an oak panel with a low cabinet, on the 220 mm wall of Ensuite 1. An L sofa for five, two seats facing the TV.
- **How it is built.** `createHouse({layout:NEW_LAYOUT})`; without a layout the house is the current one, unchanged. The tour has its own words and paths for the five stops that change (`tourFor()`), and switching while walking moves you to the nearest clear spot.
- **Exterior v2 is gone** (owner decision): its model builder is in Git at `0eb559c`, its drawings, photos and data at `c60b032`. The dated notes below that mention the new look or both looks are history. `scripts/exterior-references.mjs` keeps the outside photograph cameras.
- **LED profile lines** (both layouts, `src/ground-lights.json`, `src/ceiling-lights.js`). Owner request, the same day: the ceiling lines of drawing sheet 13, 7.80 m here and 6.30 m in the current layout. They show in the walk, the tour and whenever the walls are at full height, and hide with the ceiling. They glow but cast no light. The passage light of sheet 13 is not modelled.
- **Basin tap** (both layouts). It is 0.13 m high instead of 0.34 m (`wash.finish.tap` in `under-stair-layout.json`). The taller one ran up behind the mirror, so only its tip showed, as a floating black dot, and photograph 04 copied it.
- **Tests** (72 in all). Seven new ones cover what must not move, the seats and basin, the window, the living room, the labels, that the drawings use the model's numbers, and the basin tap; the window and tour tests now run on both layouts.

**24 December 2026 wall thicknesses from the builder's plan** (`wallThickness` in `fitout-layout.json`, both looks). Owner decision: take only the thicknesses from the builder's own plan; its room sizes, dining layout and longer kitchen wall are not used.

| Wall, including plaster | Before | Now |
|---|---|---|
| Ground floor, outside | 220 mm | 220 mm |
| Ground floor, main inside walls | 150 mm | 220 mm |
| First floor, outside | 170 mm | 180 mm |
| First floor, main inside walls | 150 mm | 180 mm |
| Ensuite rear walls, both floors | 150 mm | 180 mm |
| Light partitions: ensuite side wall and divider, Bedroom 3 to gallery | 150 mm | 120 mm |
| Roof stair room | 150 mm | 180 mm |
| Headed wall beside the stair (not in the builder's plan) | 150 mm | 150 mm |

- **Where they grow.** The central wall keeps its living side (x = 3.25) and grows towards the kitchen and bedrooms. The stair, TV bay, basin and ground footprint did not move. Outside walls upstairs grow 10 mm outward and the stair room 30 mm outward.
- **Rooms, before and now (m).** Kitchen 2.95 × 1.93, now 2.88 × 1.86; living and dining 2.53 × 4.75, now 2.53 × 4.68; Bedroom 1 2.95 × 3.30, now 2.88 × 3.23; master 2.95 × 3.30, now 2.92 × 3.27; Bedroom 3 2.58 × 3.575, now 2.57 × 3.575; study 2.95 × 2.13, now 2.92 × 2.12; Ensuite 1 1.215 × 2.10, now 1.225 × 2.00; Ensuites 2 and 3 1.215 × 2.10, now 1.225 × 2.04.
- **Tightest places.** Bed sides 590 mm in Bedroom 1 and 610 mm in the master (were 625); bed foot 795 and 835 mm (were 865); Ensuite 3 has 0.565 m from its door to the WC (was 0.60), so its WC stands as near the shower as the 0.38 m rule allows. The first-floor passage is still 0.90 m: its guard moved 30 mm towards the stair.
- **Fit-out that followed.** The kitchen door opening is x = 2.05 to 2.85 and still folds flat on the wall beside it; the slim cupboard is 0.18 m deep and the sink run 0.88 m at the wall; wardrobes, benches, sofa corner and gallery seat moved with their walls by 10 to 70 mm.
- **For the engineer.** The thicker walls are heavier, and the conceptual 230 mm frame members now almost hide in the ground-floor walls. Nothing here is a structural design.
- Two new tests (67 in all): one checks every inside wall and that the upper walls stand on the lower ones, the other that no page still shows the old areas. The explorer now reads its areas from the plan data.

**23 December 2026 upper stair, for headroom** (`roofStair` in `under-stair-layout.json`). Owner decision. The ground stair's main flight had only 1.73 m under the first-to-roof flight.
- **What changed.** Only the first-to-roof stair: 3 + 9 + 4 risers and arrival, was 9 + 8. Two steps (x = 1.05–1.55) and a corner landing at y = 2.30–3.20 start it, the west treads keep their plan positions, the half landing is at riser 12 and the roof arrival and trimmer move from y = 3.45 to 4.20. The first-floor slab is cut under the corner landing and second step.
- **Headroom, measured on the meshes.** Ground stair at least 2.27 m, first-floor stair at least 2.32 m (published values: 2.26 m and 2.32 m). The ground stair, TV bay and basin did not move.
- **Closed edges.** Bars beside the arrival floor (`guards.arrivalFloor`), a 1.10 m guard on the roof arrival (`guards.roofArrival`) and 20 mm stone plates at the slab cut.
- **Both looks.** Plans, stair profile, framing plan and tour route updated; two new tests (63 in all). The corner landing's support and the slab edges are for the structural engineer. The old shape stays as level `baseline` for the historical option studies.

**23 December 2026 cane shelf divider** (`living.divider` in `fitout-layout.json`, both looks). The owner wanted people at the table hidden from the living room, without something that looks like a wall, and chose this from three ideas. It replaces the slatted screen of 25 October.

- **What it is.** Open muted-oak shelves on a low oak cabinet, 1.48 m long, 0.20 m deep and 2.145 m high, fixed to the north wall between the sofa arm and the table. Eight of the twelve openings have natural cane panels, four are open.
- **What it does.** With empty shelves, 2 to 6% of six seated diners are in plain view from the sofa, against about 65% before. Standing inside the front door it is still about 44%, because the room-side bench is open to the walkway.
- **Free end.** The shelves are cut at an angle there (`endCut`), so the end sofa seat still sees the whole TV.
- **Doors.** Four narrow doors open clear of the coffee table; the part behind the sofa arm has a fixed panel.
- **Tests.** Diners hidden, whole TV in view, walkway and window clear, doors clear, gap above. The joiner still has to detail the wall fixing. Plants, vases and books are staging.

**23 December 2026 front gallery seat** (`fitout.gallerySeat`). The owner asked for the small sitting area in photograph 17 to be in the model: a wall-hung oak bench with a low back and cushion, an oak side ledge and a pebble-shaped mirror at the gallery's north end. It is built by `addGallerySeat()`, drawn on the first-floor plan, and shared by both looks. The gallery stays 0.82 m wide beside the ledge. Vase, lamp, loose cushions, throw, runner and curtain remain staging. One test (61 in all).

**23 December 2026 wall above the rear work canopy** (`fitout.exterior.workCanopy.wallAbove`). The owner pointed out that wind could drive rain through the 0.45 m opening between the canopy and the slab, onto the back door, counter and washing machine. A 220 mm white wall now closes it across the full 2.53 m, from the canopy underside to the slab; the opening below stays 2.30 m high. Old look only. In the model, the rear elevation and `dimensions.json`. One test (60 in all).

**23 December 2026 hoods on the north windows** (`fitout.exterior.windowHoods.walls`). Owner decision: the tall living/dining and Bedroom 3 windows on the north wall get the same 300 mm charcoal hoods as the south stair windows. They are 1.70 m long, dashed on the plans, and their lowest edge is 2.45 m above the path. Old look only; Ensuite 3's small vent has none. One test (59 in all).

**23 December 2026 rear wall light** (`fitout.exterior.rearWallLight`). Photographs 20 and 22 and the rear elevation show an up-and-down light on the rear oak, but the model did not have it. It is now in the model at x = 2.60, 1.65 m above the first floor, and the elevation follows the same values (it was 0.25 m lower). Old look only. One test (58 in all).

**23 December 2026 sit-out frame leg and side wall in one face** (owner review of the entrance view).
- The ground frame's north leg was 0.145 m thick and the corner pier and pierced screen behind it 0.22 m, so the leg's inner face stood 75 mm back and the side read as two layers. Photographs 01 and 21 show one flat charcoal side. The pier holds conceptual column C1, so the leg comes in to x = 5.78 instead (`fitout.exterior.facadeFrames.groundReturn`), over the full 0.60 m projection, with one curve into the top band. The top band and the other legs stay 0.145 m.
- Above the frame's rounded north corner an open slot showed the white sit-out wall. Charcoal now closes it up to the white floor line (`groundReturn.outsideCorner`), flush with the pier, like the frame's south corners.
- The planter keeps its size, but its open planting strip beside the leg is now about 0.09 m wide. Model, ground plan and front elevation; old look only. One test (57 in all).

**23 December 2026 front roofline and wall lights** (owner check of the old look against photograph 19, with 21 and 15-terrace-evening-opposite).
- **Front roof parapet** (`fitout.terrace.frontParapet`). The white front screen over the south 3.40 m stopped at +7.40 and the 1.10 m roof railing ran in front of it, so from the road it read as a picket fence. The screen is now itself the guard: a solid white parapet to +7.55 (1.10 m above the roof) with a 0.20 m charcoal coping and its two downlights under it, and the front railing starts at its north end (x = 3.40). Model, front elevation, roofline elevation and roof plan. On the roof plan it is drawn as a fill, because `extract_plan.py` turns roof `wall()` calls into full-height walls.
- **Front wall lights** (`fitout.exterior.frontWallLights`). The two small charcoal up-and-down lights in photograph 19 are in the model and the front elevation: on the ground oak between the window and the door (x = 2.75) and on the first-floor oak strip right of the balcony frame (x = 5.80), both 1.65 m above their floor.
- Both are old look only; the new look's drawings are unchanged pixel for pixel and its model drops the parts by name. One test (56 in all).

**23 December 2026 kitchen door and sink run** (owner decision; supersedes the north-side hinge below).

- (Positions before the walls of 24 December 2026; see the top of this file for the present ones.) The door hinges at x = 2.10 and folds back 180° flat on the passage wall, x = 1.30 to 2.10. It needs hinges that clear the frame and a magnetic holder.
- The sink run grew from 0.48 m to 0.58 m at the front and 0.90 m at the wall. Its angled end stays at least 0.83 m from the hinge, for a 0.80 m leaf. A slim cupboard, 0.20 m deep and 0.43 m wide, takes the rest up to the passage wall.
- The plan draws the parked leaf and the half-circle swing; `validate()` and a test check that nothing stands in it.
- Also corrected in the model: posts under the short corner handrail, stair bars that stopped 70 mm short of the rail, wardrobe shelves that shared the outer face of the side panels, dark seams between doors, the chair backs and a plinth under the kitchen base units.

**23 December 2026 sit-out corner and kitchen door** (owner review of a walk view against photograph 21).
- **Corner pier.** The 0.22 m pier between the ground frame's north leg and the jaali was white render, so a white strip showed between them. Its sit-out face and front edge are now charcoal (`fitout.exterior.sitoutScreen.pier`), so the side reads as one charcoal wall from the frame back, as in photographs 01, 19 and 21. Its north face stays white.
- **Frame foot and planter.** The north leg ended in a short curl at the sit-out floor, hanging 0.46 m over the yard. It now runs straight down into a charcoal planter on a white base beside the steps (`fitout.exterior.sitoutPlanter`, x = 5.65–6.00 under the 0.60 m frame, 0.20 m base, 0.60 m top), as in the photographs. Plan and front elevation show it; the new look leaves it out, since its block screen stands there.
- **Kitchen door.** Hinged on the north side (x = 2.90) instead of the south, as photographs 06 already show. The open leaf now parks beside the end of the sink run and the way in is clear. The tour's kitchen stop moved just inside the door.
- **Tests.** A new test checks the straight leg inside the planter, the charcoal pier, the planter clear of the steps and absent from the new look, the hinge, and that a walker reaches the middle of the kitchen. The frame-shape test now allows three curves on the ground frame. No photograph went out of date: these changes bring the model to the photographs.

**23 December 2026 walk inside and guided tour.** Two buttons under "Explore a level", for both looks.
- **Walk inside** puts you on the front yard at eye height (1.60 m, 62° view). W A S D or the arrow keys walk and turn, Shift hurries, dragging looks around, Esc leaves. Phones get an arrow pad. Leaving goes back to the whole-house view.
- **Guided tour** walks 14 stops: yard, sit-out, living, dining, kitchen, bedroom 1, rear work area, the stair half landing, study, front balcony, bedroom 3, master, drying balcony and roof terrace. Each stop shows a card with the room and its clear size, waits 7 s and walks on. Back, Pause and Next work at any time; dragging pauses it, and moving yourself ends it. With reduced motion it jumps from stop to stop.
- **Collision.** `src/walk.js` (Node-safe) treats everything visible as solid: rays at 0.37, 0.80, 1.15 and 1.45 m above the feet, a 0.22 m body radius, steps up or down of at most 0.36 m, and never off an edge. The low ray clears two stair risers (0.353 m) but stops at the 0.39 m coffee table. The head ray stays well under the 2.26 m stair headroom. Door leaves, sliding panes and frames inside door openings let you through, so the new look's closed doors open for the walker; plain openings keep their guards and joinery. The new look's merged skin is cut into 1.5 m pieces so each step tests only what is near it.
- **Tests.** A new test walks the whole tour through this code in both looks, checks each stop stands on its own floor and inside its room, and checks that a wall, the balcony rail and the master bed stop a walker. `browser-check.mjs` walks with the keyboard and the phone pad, runs the tour across the look switch and checks there are no JS errors.
- **Found on the way.** With the kitchen door open at 90°, the way past its leaf and the end of the north counter narrowed to about 0.38 m. Fixed the same day (below).

**19 December 2026 balcony wall light.** Both looks' photographs 14 show a small charcoal up-and-down light on the front balcony's end wall, and the owner had it added. `fitout.exterior.balconyWallLight` holds it for both looks: 0.08 × 0.08 × 0.14 m, centre 1.95 m above the floor, 0.10 m from the sliding-door wall. It is on both first-floor plans. The elevations do not show it, because the curved frame or the block screen hides it from the road.

**19 December 2026 oak at the front balcony corners.** The first-floor front frame curves away from the straight oak strip and left hollow corners. `balconyInfill()` in `facade.js` fills them with the same oak, cut to the curve, and a white wall closes the slot under the frame; the front elevation draws the same shapes. The glass rail moved 35 mm back so the oak hides its end post. A test looks straight at the front and fails if any gap opens there again.

**19 December 2026 old/new look switch.** The owner keeps both exteriors, so the explorer has Old look and New look buttons under the title.
- **Old look** loads first and is unchanged. **New look** (Laterite and lime) is a second `createHouse()`, dressed by `applyExteriorV2(house,{explorer:true})` the first time it is chosen.
- **Sorting.** `sortIntoHouse()` puts each new part on its floor, facade, cover, furniture or site group, so floor views, wall height, cutaway and separated floors treat both looks alike. A new part without a home throws an error. `mergeSkin()` then joins about 1,300 pieces by material.
- **Differences inside.** Only the front balcony changes: 2.53 m clear against 2.35 m (`roomChanges`). Rooms keep their wall colour; the lime render shows only in the outside view.
- **Garden wall.** The new look has its 1.50 m walls. The West / rear view leaves the back one out and says so in the footer, because it would hide the rear door.
- **Plan library.** It shows the sheets and PDF of the chosen look. `make_assets.py` writes `src/assets-v2.json`, so build `drawings/exterior-v2` before it. The standalone file is 23 MB.
- **Tests.** The stair-room wall lights stand on the fins, not inside them. Two new tests cover the unchanged rooms and the sorting; `browser-check.mjs` switches both ways and compares the old view pixel for pixel.

**19 December 2026 rear frame matches the photographs.** The owner accepted rear photographs 20 and 22 and asked for the plans and model to be the same as the pictures.
- **Rear frame.** The band is now 0.20 m thick; the two front frames stay 0.145 m. Its outer edges have not moved (outer face x = 0.13, top +6.36), so it grew inwards: the underside is +6.16 and the leg stands 0.17 m clear of the master's window.
- **Balcony ceiling.** The rear oak ceiling and the louvre screen drop 0.055 m to 2.695 m above the first floor, to meet the thicker frame.
- **Tests.** The corner test checks 0.20 m at the rear, equal front frames and at least 0.165 m beside the window.

**18 December 2026 slim rear frame and balcony ceilings.**
- **One source for the frames.** The three frame shapes moved from `facade.js` to `fitout.exterior.facadeFrames.profiles`. The elevations draw the same outlines; they were hand-drawn before, thicker than the model and with a slanted rear down-turn.
- **Rear frame.** The band is 0.145 m thick like the front frames (it was 0.21 m), and its south leg stands 0.15 m in from the corner (outer face x = 0.13). The front's 0.34 m inset would crowd the master's window. The oak panel runs past the leg to the corner and up to +6.36, the frame's top edge. Projection stays 0.60 m. Its north end is a short soft curl, 0.32 m deep, as in the October picture; it used to hang straight down to +5.60.
- **Balcony ceilings.** Both first-floor balconies have full oak ceilings (`frontBalconySoffit`, `rearBalconySoffit`) in place of thin strips, as the photographs show. The louvre screen rises to 2.75 m to meet the rear one, closing a see-through gap above it. Over the drying balcony the oak carries on under the frame (`rearBalconySoffit.underFrame`).
- **Ground front frame.** Charcoal fills the wall outside its rounded south corners, where oak corners showed (`cornerOutside`).
- **Sheets.** The cover and sheet 12 show photographs 19 and 20 at every build instead of the October composite.
- **Tests.** The corner test now checks the shared thickness, the inset, the window clearance, the oak height and both ceilings.

**18 December 2026 roof terrace and water-tank yard.** The dusk terrace photograph showed no space for water storage and no way into the corner kept for it.
- **Sizing.** Six people at 150 litres a day need 900 litres, so one 1,000 litre tank holds about a day. A typical tank is 1.11 m across and 1.24 m high. The corner behind the stair room is 1.93 × 3.28 m, which fits the tank, space for a second and 0.70 m to walk beside them.
- **Yard** (`fitout.terrace.waterYard`). The tank stands on a 0.15 m base. A 0.90 m ivory wall with slats to 1.65 m hides its +1.39 m top from the terrace, and the rear oak band hides it from the raised rear view. The 0.80 m gate leaves a 50 mm gap so the yard drains.
- **Terrace.** The straight north bench becomes an L on the screen and the rear parapet. The table is square, and a planter box and the wall, bench and low lights are added (`fitout.terrace.lights`). The pergola is marked as a later phase.
- **Guards** (`fitout.terrace.guards`). 1.10 m above the floor, and 1.10 m above anything fixed beside the edge that a child could climb, so +1.55 m at the bench, corner planter and planter box.
- **Drawings.** The roof plan shows all of this; the elevations show the raised guard and the tank.
- **Tests.** Two new tests cover the tank's size, access and concealment, and the guards and lights (49 in total).
- **To verify.** The slab and base under a full tank (about 1,030 kg), the tank supplier's sizes, the pump and pipe route. The tank can be seen through the railing from the south-west neighbour's side.

**18 December 2026 facade finish against the photographs.** Reviewed against photographs 19, 20, 21 and 22:
- **Ground frame.** The ground-floor front frame's south leg moves from the corner to x = 0.39 centreline (outer face 0.3175), straight under the first-floor frame's drop, on charcoal wall, as 19 and 21 show; its top band rises 0.0775 m so it meets the floor line. `planExtents.groundFront` starts at 0.3175. The north leg stays flush.
- **Front finish** (`fitout.exterior.facadeFinish`). The finish panels used to start at x = 0.15 and stop at 3.05, leaving white strips at the south corner and beside the balcony and sit-out, and a 0.15 m cream band between the floors. Now charcoal runs from the corner to x = 3.25 on both floors, oak is laid over it only inside the ground frame's opening, and the first-floor charcoal starts 0.05 m below the floor, leaving a 0.10 m white line.
- **Window reveals.** Front and rear windows get a charcoal outer reveal lining, so no white wall edge shows between the facade and the charcoal sash.
- **Rear oak.** The oak panel around the master's rear window was placed at y = 9.70, inside the wall since R8 moved the first-floor rear face to 9.72, so the model showed white where photos 20 and 22 and the rear elevation show oak. It now sits on the real face and runs from the south corner to the drying balcony (x = 3.25).
- **Drawings.** The front elevation follows: charcoal from the corner, the moved leg, oak inside the frame and the slim floor line.
- **Tests.** The corner test checks the leg alignment, the finish extents and the floor line, the rear oak on the rear face, and the window reveals.
- **Not changed.** The roof's front guard rail still runs above the white roof screen (+7.40, guard +7.55), although photo 19 shows no rail there: dropping it means raising the screen to guard height, which is the owner's call.

**17 December 2026 projecting frames and the rear work canopy.**
- **Frames.** The three curved charcoal frames (front ground, front first and rear) project `fitout.exterior.facadeFrames.projection` = 0.60 m from the wall as sunshades, matching the accepted front photographs 19 and 21; they were 80–100 mm ribbons. The rear frame, formerly three boxes and two tubes in `house.js`, is now the `rear` profile in `facade.js`, extruded the same way. The ground front frame's bottom right stub now ends at x = 5.70 instead of 5.22, so the projecting frame stays clear of the entrance steps (x 3.25–5.65).
- **Work canopy.** `fitout.exterior.workCanopy` is a slim warm-white RCC canopy over the rear work area, x 3.10–5.95, projecting 0.80 m from y = 9.77 to 10.57 so it covers the three back steps, top 2.40 m above the work floor, 100 mm thick with a 30 mm charcoal drip edge. It is built in `house.js` `workCanopy()`. The drawings lose the charcoal posts and beam that the model never had.
- **Closed corners.** The frame legs now run flush to the house corners (ground front x = -0.07 and 6.00, rear south leg x = -0.02), so no gap or strip of wall shows at their ends. To match photograph 19, the balcony's north end is a 0.40 m pier (`facadeFrames.corners.balconyPier`, x 5.60–6.00, full height). The first-floor frame's north leg moved 0.25 m south so its outer face meets the pier at x = 5.60, `corners.oakStrip` lies flat on the pier's front so the oak reads about 0.40 m wide, and the pier's balcony face is clad in the same oak. The leg stands in front of solid wall, so no slot opens at the corner. The front balcony is now 2.35 m clear instead of 2.58 m, and its chairs and rail stop at the pier. A 0.60 m deep oak return was tried first and rejected by the owner because it stuck out like a block. `fitout.exterior.sitoutScreen` is a charcoal jaali on the sit-out's north side (x 5.78–6.00, y 0.22–1.20, to +2.85 m) with six square openings, as photographs 19, 21, 01 and 14 show it. The pier replaces the balcony's glass side rail and is drawn as `p.wall` on the first-floor plan.
- **Drawings.** The plans show the frames and the canopy dashed, with their projections; the rear elevation shows the canopy; `dimensions.json` carries both.
- **Tests.** Each frame projects 0.60 m outward and matches the plan extents the drawings use, no part of the ground frame below 2.50 m stands over the entrance steps, and the canopy covers the steps with at least 2.20 m under it and nothing standing beneath it. A further test checks the flush legs, the oak pier the first-floor leg meets, the flat oak strip, the jaali and its openings, and the solid balcony end wall (47 tests).

**16 December 2026 stair windows, ensuite vents and exhaust fans.**
- **Stair windows.** Both south-wall stair windows move from y = 4.10 to y = 2.35–3.15 and are now 0.80 × 1.20 m, set in `SIDE_GF` and `SIDE_FF` in `make_ensuite_plans.py`. At y = 4.10 the flight along the south wall crossed the glass on both floors: on the ground floor the treads there were at +1.59 to +1.94 m against a +1.00 m sill. The new pair sits over the ground-floor first landing (+0.88 m) and the clear foot of the first-floor flight, stacked, between column A3 and the next flight.
- **Hoods.** Each stair window gets a 300 mm charcoal hood (`fitout.exterior.windowHoods`). It is drawn dashed on the plans and modelled in `house.js` `windowHoods()`.
- **Ensuite 1 vent.** The Ensuite 1 window (`REAR_GF`) becomes the same 0.65 × 0.50 m vent at +1.65 m as the first-floor ensuites, directly below Ensuite 2's.
- **Exhaust fans.** `fitout.bathrooms.exhaustFans` gives each ensuite a 200 mm fan centred in its vent; Ensuite 3's is in the north vent. The fans are modelled in `exhaustFans()`, marked EF on the plans and drawn as circles on the rear elevation.
- **Tests.** No tread may rise above a stair-window sill, the two stair windows must stack, each floor has one hood, the ensuite vents must match and stack, and every ensuite has a fan on its own wall.

**15 December 2026 dining for six.** `fitout-layout.json` now holds a 1.50 × 0.80 m table with two 1.50 m benches (`dining.bench` under the window, `dining.roomBench` on the room side; `dining.chairs` is removed), a north sofa run ending at y = 3.50 instead of 3.80, a chaise narrowed from 0.80 to 0.66 m to match the main run's depth, and the slatted screen at y = 3.56–3.64. The rear-route clearance (0.85 m) and the TV sight lines from every sofa seat are unchanged and still tested.

**15 December 2026 finish and realism pass.** Display colours now follow the style reference palette through `src/finishes.json` (walls, stone, oak, upholstery, charcoal, floors, per-bedroom throw accents); exterior timber, doors, paving and the ensuite floor still come from `fitout-layout.json`. Bedrooms show the accepted light-oak wood-look planks (8 and 24 Oct decisions) and common areas the matte 600 × 1200 mm stone-look tile. `src/realism.js` runs in the browser only, after `createHouse()`: it adds three's locally generated room environment for soft fill light and reflections, and draws small seeded canvas textures (oak grain, cladding, plaster, stone, tile and plank joints, pavers, fabric, lawn) mapped in metres, with floors aligned in world space. Materials opt in through `userData.finish`; the textures only modulate the material colour, so the JSON files stay the colour authority, and the Node tests never touch a canvas. Upholstery, bedding and seat pads use rounded boxes with unchanged footprints and heights. Window pelmets take a per-level oak clone registered with the wall materials, so the wall-height cut hides them instead of leaving them floating in the floor views. The ground plane is shadow-only so it always matches the page background. Ambient occlusion was considered and left out: it needs a post-processing pipeline that slows phones and complicates cutaway, clipping and image export for little gain at this scale.

R20 (23 October 2026) coordinates the accepted interior and exterior photographs into the model. `src/fitout-layout.json` is the shared source for the kitchen uppers, ivory loft bridge, inclined hood, 350 mm end-wall pantry and oak fridge housing; the rectangular dining table, two chairs and window bench; the round coffee table; ensuite vanity, niche and floor finishes; the terrace pergola, bench, raised guard and planters; the drying-balcony louvre screen; and the exterior timber, door and paving colours. `src/fitout-joinery.js` builds them. On 7 November 2026 the bedrooms, study and living/dining got tall three-panel windows (1.50 x 1.90 m from +0.30 m; living/dining sill +0.45 m), the bedroom windows beside the wardrobes were removed and the master's moved to the rear wall; side windows now read their sill and height from the shared `SIDE_GF` / `SIDE_FF` schedule, windows gain oak linings, charcoal grill bars and room-dependent oak pelmets, the accepted living/dining slatted screen is modelled, and a test fails if any furniture or joinery stands in front of a window (two reviewed exceptions: the kitchen hood and shower fittings under the high ensuite vents). Tall windows render as three-panel sliders (two mullions, tested), matching the drawings' panel rule. The master's balcony door at x 3.10, y 8.60 swings outward (`swing +1`, hinge at the railing end) and a test keeps its sweep on the drying balcony, clear of the bedroom and the louvre screen; the ensuites keep surface sliders. Wardrobes take oak main doors with ivory lofts from `storage-layout.json`, and the under-stair basin takes its under-counter bowl, oak-framed mirror, sconce and towel hook from `under-stair-layout.json`; the stair-soffit light strip is removed. Loose decor in the photographs (art, rugs, lamps, curtains, plants, peg rails, accessories) is staging only and is not modelled. Walls, openings, stairs, frame and areas are unchanged. Tests in `scripts/revision.test.mjs` check the new clearances, supports and shared data.

The 9 October Bedroom 1 rear window is 1200 × 1200 mm, sill 1000 mm and head 2200 mm above finished floor. It is extracted from the shared drawing opening schedule; the side window, bedroom furniture and areas are retained. `07-bedroom1-wide` uses a level entrance-side camera to show the bed, fitted storage and both windows. The offline explorer includes the updated aperture and plan sheets.

R19 opens the first-floor stair-side partition below 2550 mm, retaining the overhead band to the 2850 mm slab soffit. Slim charcoal vertical guards with oak top rails protect the passage drop and roof stair flight; level access to the study and stair remains open. Proposed guards are 1100 mm high, with 100 mm maximum baluster centre pitch. Their footprints stay within the former wall band, preserving the 900 mm design passage width. The bedroom doorway now looks down this passage, and the study image has no partition nib. Existing stairs, main frame and roof enclosure retain their geometry. Guard connections, fixings and overhead support require structural design. The shared source is `model/src/stair-passage-layout.json` (repository-relative path). The former wall band is reserved for guard details rather than added to named clear areas.

R18 adds fitted wardrobe lofts and enclosed bed storage in the existing bedroom footprints, and opens the family/tailoring room to the stair base. The main wardrobes remain 2100 mm high, with 400 mm lofts to 2500 mm and open space above. Ivory sides and lofts with (since R20) muted oak main doors, narrow paired doors and recessed plinths replace the boxy timber massing. A 750 × 450 mm shared linen cabinet is tucked beside the tailoring benches. All three beds gain panel-lined lift-up storage bases; no side drawers enter the compact aisles. Lofts add **1.210 m³ gross external volume** before panels/hardware, including shared linen storage; the three bed cavities provide **1.415 m³ nominal panel-lined volume** before mechanisms/dividers. These are not net usable-capacity claims. Cabinet tops stay 50 mm below the indicative beam soffit. Cosmetic ceiling bands are removed; the loft tops remain visible. Bedroom 3 uses a continuous 90° L carcass without a solid corner filler.

[Interior image register](../interiors/IMAGE_REVIEW.md). Cabinet geometry, finishes and height/capacity basis are coordinated through `model/src/storage-layout.json` (repository-relative path). Furniture-supplier checks remain required for hinges, corner access, lift mechanisms, ventilation, fixings and measured site dimensions. The study/stair partition is removed while retaining the beam and stair structure; the study zone is 2.920 × 2.120 m (2.950 × 2.130 m before 24 December 2026). Three sewing stations use two compact benches, with a 650 mm aisle between occupied chair footprints and 2470 mm clear at the stair connection beside the cabinet. Final machine and chair dimensions require supplier coordination.

**Wall thicknesses (24 December 2026, owner decision)** follow the builder's own plan; the room layout stays ours. All figures include plaster. Outside and main inside walls are 220 mm on the ground floor and 180 mm on the first floor; the ensuite rear walls and the roof stair room are 180 mm; the light partitions (ensuite side wall and divider, Bedroom 3 to gallery) are 120 mm; the headed wall beside the stair stays 150 mm. The central wall keeps its living-side face at x = 3.25, so it starts at x = 3.03 below and 3.07 above; bedroom and bathroom front walls start at y = 6.10. This replaces the single 150 mm of R17, which still sets which faces line up. The upstairs passage remains 900 mm. Bedroom 1 is 2.880 × 3.230 m, the master 2.920 × 3.270 m and Bedroom 3 2.570 × 3.575 m. Ensuite 1 is 1.225 × 2.000 m and Ensuites 2 and 3 are 1.225 × 2.040 m, each with a 900 mm shower zone and 600 mm walk-in entry and a maximum installed WC projection of 550 mm (675 mm clear in front). Bedroom 3 uses a surface-sliding ensuite door. The rear work counter is 450 mm deep, leaving an 820 mm aisle.

Gross covered areas are **638.34 sq ft ground + 631.54 sq ft first = 1,269.88 sq ft** (total calculated before rounding each floor). Including the 101.20 sq ft roof enclosure, the total is **1,371.08 sq ft** (1,365.28 before the walls of 24 December 2026). Room clear areas and named-zone totals are derived from the new wall faces in `dimensions.json`; they exclude wall bands/door reveals and include stairs/covered outdoor zones, so they are not statutory carpet areas.

These are compact single-user clearances. The [NKBA planning guide](https://media.nkba.org/uploads/2022/05/Bath-Planning-Guidelines.pdf) recommends larger fixture-front space (762 mm); this layout provides 675 mm at the WCs and is not full NKBA or universal-access compliance. A [540 mm compact WC example](https://www.uk.roca.com/products/vitreous-china-wall-hung-rimless-wc-34647L..0?sku=A34647L000) shows the intended fixture class, not a selected product. Verify the complete installed projection, carrier/cistern and tile build-up without consuming the published clearances. No structural member has been reduced to conceal a projection: grid B/pier finishes and the revised rear cross-beam need engineering coordination. Directions and the exterior envelope are preserved; complete Vastu compliance is not certified.

The model displays the published R14 TV joinery beneath the lower stair flight. `src/tv-joinery-preview.js` builds the cabinet, screen and backing from `src/under-stair-layout.json` — the same file the drawing scripts read — and samples the backing profile against the existing stair meshes, throwing if the measured soffit departs from the published `tv.panelTopProfile` by more than 5 mm. `src/house.js` assembles the house and, at R15, the basin that continues that same run: `revision.wash` is read from the identical file, and the vanity, backing, mirror and dividing fin sit on the joinery's own depth and face plane rather than in the old corner against the bedroom wall.

`slopedSlab()` builds each inclined waist as an extruded prism with a **vertical** depth and **vertical** end faces. It was previously a rotated box, which silently turned the 208 mm waist zone into a 255 mm vertical drop and overran the foot of each flight by 0.13 m in plan; the modelled soffit was 67 mm below the drawn one everywhere. Modelled and canonical soffits now agree to 0.7 mm on all four flights.

## Deliverables and drawing scope

The current [image register](../interiors/IMAGE_REVIEW.md) links the canonical photographs. The standalone explorer, combined PDF, `dimensions.json`, `src/storage-layout.json`, `src/under-stair-layout.json` and `src/stair-passage-layout.json` hold the coordinated R19 design. Duplicate interior review pages have been removed.

Rebuild order matters, because each artefact embeds the previous one: build the drawings first (`drawings/compact-v4/.source/make_complete_plans.py`), then `scripts/extract_plan.py`, `scripts/make_assets.py`, `scripts/revision-review.mjs`, then `npm run build`.

## Local development and checks

Use Node 22 or newer. From this directory:

```sh
npm ci
npm run dev
npm test
node --test scripts/r14-preview.test.mjs
```

Check for an existing server before starting Vite on its default port 5173. Use another port if occupied.

`npm test` covers PDF traceability, wall apertures, the finished wall thicknesses, the 900 mm passage, room and furniture clearances, retained roof architecture and stair geometry. The R19 test verifies the upper opening, overhead band, drop guards and clear passage against the built meshes. The dedicated R14 test checks the shallow footprint, access separation and backing clearance; the R15 test checks that the basin holds the joinery's depth, face plane and orientation, that the fin closes the run, and that the clear height is uniform. [revisions/README.md](revisions/README.md) documents the three baseline fixtures required by those tests.

## Interior references and photographs

`src/storage-layout.json` controls wardrobe footprints, paired fronts, lofts and bed cavities. `src/storage-joinery.js` builds the cupboard panels; `src/under-stair-layout.json` controls the stair and TV/basin composition. These source files are required for rebuilding the model and drawings.

Generate an actual-model geometry reference without creating revision folders:

```sh
node scripts/interior-references.mjs --view 08-bedroom2-opposite --output /tmp/hensal-interior-references
```

Omit `--view` to export all six configured cameras. The projector writes PPMs and a camera/source-hash audit; convert the native renders to PNG when needed. These flat geometry views are references, not final photographs. The browser geometry renderer `scripts/r14-reference-render.mjs` remains available for the living/stair cameras and accepts `DEV_SERVER` and `PLAYWRIGHT_CHROMIUM_EXECUTABLE`.

Finished images use built-in imagegen with the original kitchen wide/detail as style references. Read [the style brief](../interiors/STYLE_REFERENCE.md) first. Review geometry and finishes, then update the canonical image, `image-release.json`, `image-inventory.json` and image register. Exact R18/R19 prompts, source roles, hashes and camera records are consolidated in `interiors/.source/image-release.json`; superseded source pixels remain recoverable from Git commits `0333b6d` and `65c5704`. Rebuild the live style board with `python interiors/.source/build_style_reference.py` from the repository root.

## Rebuild the coordinated drawing package

The drawing generator needs Python with ReportLab and PyMuPDF. From the project root:

```sh
python drawings/compact-v4/.source/make_complete_plans.py
python model/scripts/extract_plan.py
python model/scripts/make_assets.py
cd model
node scripts/revision-review.mjs
npm test
npm run build
```

`extract_plan.py` refreshes plan data from the drawing sources. `make_assets.py` embeds the current sheet images and PDF. `revision-review.mjs` refreshes the embedded stair detail and façade reference. `npm run build` creates the Vite output and the standalone explorer. Run the drawing sources first: each artefact embeds the previous one, so the sheets must be rebuilt before `extract_plan.py` refreshes the PDF hash that `browser-check.mjs` asserts against.

`node scripts/browser-check.mjs` verifies the standalone explorer. `node scripts/under-stair-visual-check.mjs` renders the `qa/R15-under-stair-*` views and needs a dev server; it honours `DEV_SERVER` if port 5173 is already taken.

## Retained source and limits

`src/geometry.js` provides walls, openings, levels and stair geometry. `src/plan-data.json`, `src/structural-frame.json` and `src/under-stair-layout.json` retain coordinated drawing data. `references/` contains original visual references, and `revisions/` contains only required preservation fixtures.

Plan x increases north and plan y increases west. The model uses x = plan x − 3, vertical y = finished height, and z = 4.85 − plan y, in metres. The ground floor datum is +0.45 m, first floor +3.45 m and roof +6.45 m.

The living/stair opening retains its header from +2.10 m to +2.85 m above the ground finished floor. Stair waist slabs and support zones are conceptual structural massing. Model fit checks do not establish fabrication, reinforcement or structural design. Unspecified finish details are illustrative; the drawing set and viewer notes record architectural assumptions.

Three.js is MIT licensed; see `THIRD_PARTY_LICENSE.txt`. The standalone explorer embeds its runtime and drawing assets for offline viewing.

## Landing support coordination

The indicative landing beam formerly extended to x = 3.05 at landing height and crossed the bedroom entrances. Its massing now ends at the actual landing edge x = 2.05 on both levels. The right-end bearing, connections and reinforcement require structural design; the partitions are not assumed load-bearing. The separate full-height frame beams, stair treads, waist slabs and floor areas retain their geometry. The regression test checks the support meshes against every door aperture on both levels.
