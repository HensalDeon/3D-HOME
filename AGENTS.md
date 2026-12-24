# Hensal dream home: handoff for coding agents

This repo holds the plans, the 3D explorer and the presentation photographs for a compact three-bedroom house in Kerala. It is a personal project. The owner reviews everything visually and makes the design decisions; your job is to keep the drawings, the model and the photographs consistent with those decisions.

Read this file first. Before touching any photograph, also read [interiors/AGENTS.md](interiors/AGENTS.md).

## The house in one paragraph

- **Plot:** 4 cents, about 9.70 × 16.80 m, east-facing, onto a 3.6 m private road.
- **House footprint:** 6.07 × 9.77 m, with a ground floor, a first floor and a roof terrace with a stair room.
- **Setbacks:**
  - East front yard: 3.0 m.
  - South parking strip: 2.63 m, car bay 2.50 × 5.00 m.
  - North walkway: 1.0 m, with the well at the north-east corner and the septic tank at the north-west.
  - West rear garden: 4.03 m.
- **Rooms:** three bedrooms, each with a compact ensuite (1.225 × 2.000 m below, 1.225 × 2.040 m above). The stair runs along the south wall, the kitchen is south-east, and the living and dining are north-east.
- **Gross area:** 638.34 sq ft ground + 631.54 sq ft first = 1,269.88 sq ft, or 1,371.08 sq ft including the roof enclosure.

**Coordinates everywhere:** plan x increases north, plan y increases west, in metres, with the origin at the house's east/south corner. Floor levels: ground +0.45, first +3.45, roof +6.45. The model maps plan to world as `V(x,h,y) = (x-3, h, 4.85-y)`.

## Where things live

| Path | What it is |
|---|---|
| `drawings/compact-v4/.source/make_ensuite_plans.py` | **The architecture source.** Window and door schedules (`FRONT_GF`, `REAR_GF`, `SIDE_GF` and their `FF` counterparts), room boxes, bathroom layouts, elevations, and `validate()` assertions. |
| `drawings/compact-v4/.source/make_complete_plans.py` | Builds the 13-sheet set: PNG/SVG sheets, `Hensal_Complete_House_Plans.pdf`, `index.html` gallery, `dimensions.json`. |
| `model/src/ground-lights.json`, `ceiling-lights.js` | LED profile light lines on the ground floor ceiling, one version per layout (24 Dec 2026, owner request). Sheet 13 of both sets (`drawings/compact-v4/.source/ground_lights.py`) and the model read the same file. They hide when the walls are cut down. The photos do not show them. |
| `drawings/compact-v4/.source/under_stair_revision.py` | Sheet 03 text blocks and the under-stair revision. |
| `model/src/fitout-layout.json` | **Shared fit-out source**, read by both the drawings (`FITOUT`) and the model: kitchen, dining, sofa, screen, front gallery seat, windows (grills, pelmets, clear zone), window hoods, facade frame projection, rear work canopy, bathrooms (vanity, niche, exhaust fans), terrace, exterior timber zones and paving. |
| `model/src/storage-layout.json`, `under-stair-layout.json`, `stair-passage-layout.json`, `structural-frame.json` | Other shared sources: wardrobes and lofts, the under-stair TV and basin, the first-floor stair passage, and the conceptual frame. |
| `model/src/finishes.json` | Display palette and texture scales for the 3D model only. |
| `model/src/house.js` | Builds the Three.js house (`createHouse()`). It **must stay Node-safe**, because the tests run it in Node. |
| `drawings/new-layout/` | **Plans of the approved new layout** (24 Dec 2026): `Hensal_New_Layout_Plans.pdf` and 13 sheets, built by `.source/make_new_layout_plans.py`, which draws sheets 01, 03, 07 and 11 itself and reuses the compact-v4 code for the rest. |
| `model/src/dining-layout.json`, `dining-layout.js` | **The new layout** (approved 24 Dec 2026): every number of the dining under the stair, read by its drawings and the model, and its model builders. `createHouse({layout:NEW_LAYOUT})` builds it. |
| `model/src/realism.js` | Browser-only finishing pass: room environment light and seeded canvas textures. It never runs in tests. |
| `model/src/geometry.js`, `fitout-joinery.js`, `revision.js`, `facade.js` | Openings, wall pieces, stair treads, joinery builders and the facade frames. `facade.js` builds the three curved charcoal frames from `fitout.exterior.facadeFrames.profiles`, which the elevations also draw. |
| `model/src/plan-data.json`, `assets.json`, `assets-new-layout.json`, `revision-assets.json` | **Generated files. Never hand-edit them.** |
| `model/scripts/*.test.mjs` | `npm test` (73 tests): geometry, wall thicknesses, clearances, window clear zones, dining for six, TV sight lines, stair windows, stair headroom, vents and fans, projecting frames, closed corners and the work canopy. |
| `model/src/walk.js` | Walk inside and the guided tour (23 Dec 2026): collision, floor finding and the 14-stop `TOUR` route. Node-safe; a test walks the whole route in both layouts. Change a stop only with that test passing. |
| `drawings/compact-v4/interactive-3d.html` | Built standalone explorer with the current/new layout switch. It is generated, and it embeds the sheets and PDF of both layouts. |
| `interiors/images/` | Canonical presentation photographs (Codex-generated). |
| `interiors/IMAGE_REVIEW.md`, `STYLE_REFERENCE.md`, `.source/image-release.json`, `.source/image-inventory.json` | Image register, style rules, prompt and hash history. |
| `interiors/.source/geometry/<topic>-<date>/` | Flat model renders, with an `audit.json`, used as placement guides for photo edits. |
| `interiors/.source/place_gemini_results.py` | Puts checked Gemini results in as photographs and updates every record except `IMAGE_REVIEW.md`. |
| `interiors/*_PROMPT.md` | Photo prompts waiting to be run (see "Pending work"). Finished ones are removed and stay in Git. |

## Build pipeline (strict order)

Each step embeds the output of the one before it, so running them out of order silently ships stale sheets inside the model.

```sh
cd drawings/compact-v4/.source && /usr/bin/python3 make_complete_plans.py   # sheets, PDF, index.html, dimensions.json; runs validate()
/usr/bin/python3 ../../new-layout/.source/make_new_layout_plans.py          # the new layout's 13 sheets and PDF
cd ../../../model
/usr/bin/python3 scripts/extract_plan.py      # plan-data.json (includes the PDF sha256)
/usr/bin/python3 scripts/make_assets.py       # src/assets.json and assets-new-layout.json (each 13 sheets and a PDF)
node scripts/revision-review.mjs              # src/revision-assets.json
npm run build                                 # writes drawings/compact-v4/interactive-3d.html
npm test                                      # must be 73/73 (or more if you add tests)
PLAYWRIGHT_CHROMIUM_EXECUTABLE=~/Library/Caches/ms-playwright/chromium-1194/chrome-mac/Chromium.app/Contents/MacOS/Chromium \
  node scripts/browser-check.mjs              # 13 sheets and exact PDF of each layout, modes, exports, zero JS errors
```

**Environment and its traps:**
- **Python:** use `/usr/bin/python3` (3.9, which has reportlab and pymupdf). Homebrew `python3` lacks them.
- **Chromium:** if the path above is missing, `ls ~/Library/Caches/ms-playwright/`.
- **Playwright scripts** must sit inside `model/` to resolve `@playwright/test`. Copy a script in, run it, then delete it.
- **Dev server:** `npm run dev` uses port 5173, which the owner often has open. Start your own on another port (`npx vite --host 127.0.0.1 --port 5174 --strictPort`) and stop only that one.
- **Removed files:** the 24 Dec 2026 clean-up took out the September scripts, old geometry guides and old screenshots. Each one is listed with its Git commit under `project_cleanup_2026_12_24` in `interiors/.source/image-release.json`.

**Sheet text overflows silently.** After editing any sheet body text, render the PNG and look at the bottom of the text column. Apostrophes inside the single-quoted Python strings break the build, so reword instead.

**Geometry references for photo edits:** `model/scripts/interior-references.mjs` projects the real meshes for interior cameras (`--set photos` draws every inside photograph's view, `--set new-layout` the cameras of the photographs that the new layout changes). `model/scripts/exterior-references.mjs --out dir` does the same for the outside, balcony and terrace photographs (`--photos` or `--view id`). Add `--layout new` to either to draw the new layout. Convert the PPM output with `sips -s format png`.

## Working rules

- **Git:**
  - Work on the `dev` branch, and commit only when the owner asks.
  - **Never push.**
  - Never commit `.env`, which holds the image-generation key and is git-ignored.
  - End commit messages with a `Co-Authored-By:` line for the model you are.
- **Single sources of truth:** change geometry in `make_ensuite_plans.py` or the shared JSON files, then run the whole pipeline. Never patch generated files or let the drawings and model drift apart.
- **Tests:** add or adjust a test with every design change, saying why in a dated comment, for example `// 16 Dec 2026: ...`.
- **Dated notes:** record decisions in the relevant JSON `note` fields and in `model/README.md`, both with dates.
- **Photographs:**
  - Follow [interiors/AGENTS.md](interiors/AGENTS.md). The kitchen wide and kitchen detail photos govern palette.
  - Each photo is the camera authority for its own edit, and plain model renders never replace a finished photo.
  - Assistant review is separate from user acceptance.
  - When the model changes, list the photos that went out of date in `IMAGE_REVIEW.md` and write a Codex prompt for them.
- **Loose decor** in the photos (rugs, lamps, cushions, art, plants, towels) is staging and is not scheduled or modelled.
- **Verify visually:** check every change by rendering the model or the sheet and looking at it, not only by running the tests.

## Decisions already made (do not re-propose)

- **R20** (23 Oct 2026) is the design of record. Fit-out from the accepted images is coordinated through `fitout-layout.json`.
- **Ensuite doors** stay surface sliders. A hinged inward door hits the WC in a 1.225 m wide room, and the owner chose sliders.
- **Windows:**
  - The tall windows are three-panel, 1.50 × 1.90 m, sill +0.30, with charcoal sash outside, oak lining inside, horizontal charcoal grill bars, and oak pelmets in the bedrooms and living/dining.
  - Only the kitchen hood and the shower fittings under the ensuite vents may stand in a window's 0.25 m clear zone.
- **Living and dining:**
  - L sofa with chaise; the north-east prayer niche is removed.
  - The TV is 43-inch on a full-motion mount; the owner kept it over a 55-inch.
  - Dining seats six every day: a 1.50 × 0.80 m table between a window bench and a backless room-side bench, with no chairs.
  - The slatted screen is replaced by the cane shelf divider (23 Dec 2026, see below). The north sofa run was shortened by 0.30 m instead, and the chaise is 0.66 m deep, matching the main run.
  - The 0.85 m rear route is fixed.
- **Exterior:**
  - The oak cladding is limited to the entrance panel, the balcony ceiling and the strip beside it, the rooftop stair room and the rear. The front roof band and the south wall are plain white render.
  - Landscape: warm mid-grey pavers with charcoal borders, a ribbon drive on the south strip, dark pebble drip strips, irregular sand-grey stepping stones on the north path, and a rear lawn with a work pad and laterite edging.
- **16 Dec 2026** (commit `402738d`):
  - The south stair windows moved from y = 4.10 to y = 2.35–3.15. At 4.10 the flight crossed the glass on both floors. They are now 0.80 × 1.20 m, stacked, with 300 mm charcoal hoods.
  - The Ensuite 1 window is now the same 0.65 × 0.50 m vent at +1.65 as the first-floor ensuites, directly under Ensuite 2's.
  - Every ensuite has a 200 mm exhaust fan in its vent. Ensuite 3's is in its north vent.
- **17 Dec 2026:**
  - The curved charcoal frames on the front and rear project 0.60 m from the wall as sunshades (`fitout.exterior.facadeFrames`), as the front frames already did in photos 19 and 21. The bottom right of the ground-floor front frame now stops at x = 5.70, clear of the entrance steps.
  - The rear work area has no charcoal posts or beam. A slim white canopy (`fitout.exterior.workCanopy`) projects 0.80 m over the work area and its three steps, with its top 2.40 m above the work floor and a fine charcoal drip edge. The owner confirmed on 23 Dec 2026 that it stays.
  - No gaps at the frame ends: the ground front frame's north leg runs flush to the house corner, the balcony's north end is a 0.40 m oak-faced pier (`facadeFrames.corners.balconyPier`) that the first-floor frame's north leg meets, with a flat oak strip on its front and oak on its balcony face, as in photo 19 (the balcony is 2.35 m clear; a frame-deep oak block sticking out of the wall was tried and rejected), the sit-out has a charcoal jaali screen on its north side (`fitout.exterior.sitoutScreen`), and there is no glass side rail at the balcony's north end.
- **18 Dec 2026** (facade finish against photos 19, 20, 21 and 22):
  - The ground-floor front frame's south leg stands straight under the first-floor frame's drop (outer face x = 0.3175), on charcoal wall, and its top band meets the floor line. Its north leg stays flush with the north face.
  - The front's south half is finished to the corner and to x = 3.25 (`fitout.exterior.facadeFinish`): charcoal on both floors, with oak only inside the ground frame's opening. Only a 0.10 m white line marks the slab between the floors.
  - Front and rear windows have charcoal outer reveals, so no white wall edge shows around them.
  - The rear oak panel around the master's window sits on the real rear face (it had been buried inside the R8 wall) and runs from the south corner to the drying balcony.
- **18 Dec 2026, slim rear frame** (owner review of photos 20 and 22):
  - The two front charcoal frames are 0.145 m thick. The rear one went from 0.21 m to 0.145 m, and is 0.20 m since 19 Dec 2026 (see below). Its south leg stands 0.15 m in from the corner, with the oak panel running past it to the corner and up to the frame's top edge.
  - Its shape follows the October picture (`exterior-concept.png`): a wide soft right corner, a short curl at the north end with no hanging block, and oak running under the frame over the drying balcony.
  - Both first-floor balconies have full oak ceilings that meet the frame undersides, and the rear louvre screen rises to the ceiling.
  - The cover and sheet 12 show photos 19 and 20 directly, so run the pipeline again whenever either photo changes.
- **18 Dec 2026, roof terrace** (`fitout.terrace`), following the dusk photo `15-terrace-evening.png`:
  - The south-west corner is the water-tank yard: one 1,000 litre tank (six people at 150 litres is 900 litres a day), space for a second, a 0.80 m gate, and a screen 1.65 m high (0.90 m ivory wall with oak-tone slats above). The tank must stay hidden from the terrace and from the rear view in photo 20.
  - The bench is an L along the screen and the rear parapet; there is a low planter box on the north side. The guard is 1.55 m beside the bench, corner planter and planter box, and 1.10 m elsewhere.
  - Two up-and-down wall lights, a hidden bench light and three low hooded lights. The pergola is a later phase, kept in the model and drawings.
- **19 Dec 2026, front balcony corners** (`corners.balconyInfill`): the owner saw hollow triangles beside the rounded north corners of the first-floor front frame. The oak strip's wood now fills both corners, as in photos 19 and 21, and runs down to the white line between the floors. Plain white wall closes the 0.13 m slot under the rest of the frame, and the glass rail stands 35 mm back, behind the oak.
- **19 Dec 2026, balcony wall light** (`fitout.exterior.balconyWallLight`): the small charcoal up-and-down light on the front balcony's end wall in photos 14 is in the plans and model of both looks, centre 1.95 m above the floor. The elevations leave it out because the frame or block screen hides it.
- **Realism pass** (`4310048`): ambient occlusion was deliberately left out, for performance and because it complicates the cutaway, clipping and export.

- **One exterior, 24 Dec 2026** (owner decision): the owner goes with this exterior (v1, called "old look" in earlier notes) and dropped exterior v2 (the "new look"), because they do not like it. Its drawings, photos and data were deleted the same day at the owner's request and are in Git at `c60b032` (its model builder at `0eb559c`).

- **Rear photos and frame, 19 Dec 2026:** after the new photo 22 (master's door and true depth on the drying balcony) the owner accepted the rear photos and asked for the plans and model to be the same as the pictures. The rear frame is now 0.20 m thick in the model and drawings; the front frames stay 0.145 m. The rear balcony ceiling and louvre screen dropped 0.055 m to 2.695 m above the first floor to meet it.

- **Sit-out corner and kitchen door, 23 Dec 2026** (owner review against photograph 21): the 0.22 m corner pier between the ground frame and the jaali is charcoal (`sitoutScreen.pier`), the frame's north leg runs straight down into a charcoal planter on a white base beside the steps (`fitout.exterior.sitoutPlanter`, old look only). The kitchen door was hinged on the north side for a few hours; see the kitchen decision below.
- **Front gallery seat, 23 Dec 2026** (owner decision): the wall-hung oak bench, side ledge and pebble mirror at the gallery's north end in photograph 17 are part of the design (`fitout.gallerySeat`), in the plan and model of both looks. The vase, lamp, cushions, throw, runner and curtain there stay staging.
- **Wall above the rear work canopy, 23 Dec 2026** (owner decision): the 0.45 m opening between the canopy and the slab is closed with plain white wall, against wind-driven rain (`workCanopy.wallAbove`, old look only).
- **North window hoods, 23 Dec 2026** (owner decision): the two tall windows on the north wall have the same 300 mm charcoal hoods as the south stair windows (`fitout.exterior.windowHoods.walls`, old look only).
- **Rear wall light, 23 Dec 2026**: the light on the rear oak in photographs 20 and 22 is in the model and elevation (`fitout.exterior.rearWallLight`, old look only).
- **Sit-out frame leg, 23 Dec 2026** (owner review of the entrance view): the ground front frame's north leg is 0.22 m thick, so the leg, the corner pier and the pierced screen are one flat charcoal face with no step (`fitout.exterior.facadeFrames.groundReturn`, old look only). Charcoal also closes the slot above that corner of the frame (`groundReturn.outsideCorner`). The band and the other legs stay 0.145 m.
- **Front roofline and wall lights, 23 Dec 2026** (owner check against photograph 19): the white front roof screen over the south 3.40 m is a solid 1.10 m parapet (top +7.55, charcoal coping, two downlights) and the front railing starts at its north end (`fitout.terrace.frontParapet`), and the two charcoal wall lights on the front oak are in (`fitout.exterior.frontWallLights`). Both old look only. Left alone on purpose: window panel counts (the photos disagree) and the sit-out downlight (staging).
- **Upper stair changed for headroom, 23 Dec 2026** (owner decision; `roofStair` in `under-stair-layout.json`, both looks): the ground stair's main flight had 1.73 m. Only the first-to-roof stair changed, to two steps, a corner landing and 3 + 9 + 4 risers and arrival, with the first-floor slab cut under its start and the roof arrival at y = 4.20. Every step now has at least 2.26 m, and a test measures it on the model. The ground stair, TV bay and basin stay fixed. Do not bring back the 9 + 8 stair.
- **Cane shelf divider, 23 Dec 2026** (owner decision; `living.divider` in `fitout-layout.json`, both looks): open oak shelves with cane panels on a low cabinet stand between the sofa and the table, instead of the slatted screen. The free end is cut at an angle so the end sofa seat sees the whole TV; do not lengthen it or square that end off. A test measures how many diners show.
- **Kitchen door and longer sink run, 23 Dec 2026** (owner decision, both looks; `kitchen.door`, `base` and `slimUnit` in `fitout-layout.json`): the door hinges on the south side (x = 2.05 since 24 Dec 2026) and folds back 180° flat on the wall beside it. The sink run is longer, with an angled end, and a 0.18 m deep full-height cupboard fills the rest up to the passage wall. Do not square the counter end off: it would block half of the doorway and the door would hit it. A test measures the clearances.
- **Stair rail and wardrobe fixes, 23 Dec 2026:** the short corner handrail stands on two slim posts per floor, the bars reach the handrail, and wardrobe shelves stand inside the side panels. These were model faults that the Gemini pictures copied.
- **Walk inside and guided tour, 23 Dec 2026:** the owner asked for these two from the walkable-house idea (jump to a room and evening light were not chosen). They live in `model/src/walk.js` and `main.js`, and only touch the explorer, not the drawings or photos.
- **Wall thicknesses from the builder's plan, 24 Dec 2026** (owner decision, both looks; `wallThickness` in `fitout-layout.json`): only the thicknesses are taken, never the builder's room sizes, dining or longer kitchen wall. Including plaster: outside and main inside walls 220 mm on the ground floor and 180 mm on the first; ensuite rear walls and roof stair room 180 mm; light partitions 120 mm; the headed wall beside the stair 150 mm. The central wall keeps its living side at x = 3.25. The full list of room sizes is at the top of `model/README.md`. Do not go back to one 150 mm thickness; a test checks every wall.
- **New layout approved, 24 Dec 2026** (owner idea and decision; `model/src/dining-layout.json`): the dining for six moves under the stair, a 55-inch TV goes on the Ensuite 1 wall, and one small south window (0.65 × 0.65 m, sill +1.00) is added. The washbasin stays exactly where it is, behind a cane panel: the owner rejected moving it to the back passage as a hindrance. The model, the plans ([drawings/new-layout](drawings/new-layout/README.md)) and the photos are done. The cane shelf divider, the 43-inch TV and the north dining benches above belong to the earlier layout, which stays in `drawings/compact-v4` and behind the explorer's switch.

## Known open items

- **For the specialists:** structural design (the frame is conceptual, and the thicker walls of 24 Dec 2026 are heavier), the suspended corner landing and slab cut of the upper stair, the 0.60 m frame and 0.80 m canopy cantilevers and whether the frame and north hood projections into the yards suit the permit, the wall or edge beam above the work canopy, the hood duct route, the roof slab under the full water tank (about 1,030 kg), the tank base, pump and pipe route, pergola anchors, exhaust-fan model and switching, window lintels, the new layout's small south window beside the stair and the TV fixings on the Ensuite 1 pipe wall, and the fridge width (at most 0.60 m).
- **Unaccepted variants:** the `-v2` bedroom images (two-tone paint, mirrors, ledges, floor mattresses) are variants the owner has not yet accepted. They are not in the model, so ask before modelling them.

## Pending work (as of 24 Dec 2026)

No photos are waiting to be placed. Five photos do not show the LED light lines added to the model on 24 Dec 2026 (listed at the top of [IMAGE_REVIEW.md](interiors/IMAGE_REVIEW.md)); the owner has not decided whether to remake them. The ten photos that the new layout changes were placed on 24 Dec 2026 ([IMAGE_REVIEW.md](interiors/IMAGE_REVIEW.md)): nine made with Gemini, and photo 21 edited by hand to add the small window. The owner said yes to 21; acceptance of the other nine is not recorded. All other photos are made with Gemini in one look and stay valid; the owner has not recorded acceptance of the last 23.

For any new photo, use the same route and the shared look paragraph in `interiors/.source/geometry/one-look-2026-12-23/make_folders.py`: check `model-view.png` at full size before handing a folder over, check the result against it, retouch small faults by hand, then place it with `interiors/.source/place_gemini_results.py` and delete the copy left in its folder (keep Gemini's own picture only when the photo was retouched).

Already done by the owner: photos 10-passage-wide, 08-bedroom2-opposite, 15-terrace-wide and 15-terrace-evening with the new upper stair and the shut terrace door (23 Dec 2026, Gemini web app), the rear photos 20 and 22 in the same blue dusk as the front (23 Dec 2026, Gemini web app; 22 joins two results), the front photos 19, 21 and 01 at their true proportions (23 Dec 2026, run in the free Gemini web app with only the model render attached, because Codex and the `.env` Gemini key both refused; attaching the old photo makes Gemini copy its width), the terrace water-tank photos (`4a8756d`), the rear frame, work canopy and balcony end photos (`44335f4`), the first dusk terrace photo (`6fb25fb`), the ensuite accent walls (photos 11 to 13), the dining-for-six photos (`a256512`), the exterior landscape photos (`8c09097`), the stair-window, vent and fan photos (`59fc293`), and the rear photos 20 and 22 recreated at the true 4.03 m garden depth from new cameras (`3ac7f96`), and the stair window added to photos 03, 04 and 02 with the stray high window removed from 10 (`416ea82`). The rear photos are deliberately a raised view (20) and a raised corner view (22), because a camera inside a 4 m garden cannot see the whole rear straight on.
