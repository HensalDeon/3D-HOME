# Interior image register

## LED light lines not in the photos yet · 24 December 2026

The owner asked for the LED profile lines of drawing sheet 13 in the 3D model. Checked against each photo's camera, five photos would show them and do not: 02-living-wide, 02-living-evening, 02-ground-floor-overview-wide, 04-storage-wide and, only at the top edge, 06-kitchen-opposite. Everything else in them is still right. They stay in use until the owner decides whether to remake them; no prompts are written yet.

## Photos changed for the new layout · complete, 24 December 2026

The owner approved the new layout ([plans](../drawings/new-layout/README.md)). Every photo's camera was drawn in both layouts and compared. These ten change; all others stay valid. The folders are in [new-layout-2026-12-24](.source/geometry/new-layout-2026-12-24/HOW-TO.txt). Two cameras are new, because the old ones would nearly repeat 02-living-wide and 03: 02-ground-floor-overview-wide looks back to the sofa, front door and kitchen, and 04-storage-wide shows the TV wall.

| Photo | What changes |
|---|---|
| 02-living-wide, 02-living-evening, 02-ground-floor-overview-wide | No cane shelf divider; TV on the bathroom wall, new sofa, dining under the stair |
| 03-stair-tv-wide, 04-storage-wide | Dining and a low cupboard under the stair instead of the TV unit; small south window |
| 05-wash-wide | Same basin, now beside the oak and cane panel and the dining bench |
| 16-dining-wide | The dining is no longer here; needs a new camera under the stair |
| 06-kitchen-wide | The view through the open door shows the sofa and window, not the divider |
| 21-exterior-south-parking-wide | One more small window with its hood on the south wall |
| 07-bedroom1-opposite | Small: a corner of the table and stool shows through the bedroom door |

In 01 and 19 the only difference is behind the sit-out window's curtain, so they stay.

### Placed, 24 December 2026

All ten are in. The earlier photos are in Git at `d7f123d`. Six were retouched by hand ([retouch.py](.source/geometry/new-layout-2026-12-24/retouch.py)); Gemini's own pictures of those six are kept as `image.png` in their folders. Photo 21 needed no Gemini run and has the owner's yes.

| View | Visual review |
|---|---|
| [02-living-wide.png](images/02-living-wide.png) | Matches its render. The new layout from the sofa corner: dining for six under the stair, 55-inch TV on the bathroom wall, open floor and the shut rear door. Retouched by hand after the run: five extra stair bars taken out. |
| [02-living-evening.png](images/02-living-evening.png) | Matches its render. The same view after dark, with the cane lamp lit over the table. Retouched by hand after the run: five extra stair bars and a third corner bar taken out, and the corner post now stops on its own step. |
| [02-ground-floor-overview-wide.png](images/02-ground-floor-overview-wide.png) | Matches its render. New camera: looking back to the L sofa with five seats, both living windows, the front door and the kitchen. Retouched by hand after the run: the porch screen and window hood outside, drawn pale grey, are charcoal. |
| [03-stair-tv-wide.png](images/03-stair-tv-wide.png) | Matches its render. The dining under the stair from the front: table, long bench with its back, short bench, stool, low cupboard, small south window, cane panel and basin. No retouching. |
| [04-storage-wide.png](images/04-storage-wide.png) | Matches its render. New camera: the TV wall with its oak panel and three-front cabinet, beside the bedroom door. Retouched by hand after the run: a white mark and a dark dot taken off the walls. The door closer on the rear door is staging. |
| [05-wash-wide.png](images/05-wash-wide.png) | Matches its render. The basin in its old place, now with its short tap, beside the oak and cane panel and the bench back. Retouched by hand after the run: a door line taken off the plain side of the low cupboard. The towel is staging. |
| [16-dining-wide.png](images/16-dining-wide.png) | Matches its render. The dining seen from beside the stair, with the cane lamp, small south window, low cupboard and Bedroom 1 through its door. No retouching. |
| [06-kitchen-wide.png](images/06-kitchen-wide.png) | Matches its render. The kitchen as before; the open door now shows the sofa, round table and living window. No retouching. The bolster on the sofa is staging. |
| [07-bedroom1-opposite.png](images/07-bedroom1-opposite.png) | Matches its render. The bedroom as before; the table corner and stool show through the door. Retouched by hand after the run: a second kitchen tap in the distance taken out. |
| [21-exterior-south-parking-wide.png](images/21-exterior-south-parking-wide.png) | The accepted photograph with one change: the new layout's small south window and its charcoal hood, below and behind the stair window. Added by hand from the photograph's own hood and window, scaled to the model's outline; nothing else changed. |

## Wall thicknesses changed in the model · 24 December 2026

The walls now follow the builder's thicknesses ([details](../model/README.md)). Inside faces moved by 10 to 100 mm and the furniture moved with them. No opening, fitting or finish was added or removed, so no photo needs to be remade. The rooms where walls moved most are the kitchen (06), Bedroom 1 (07) and Ensuite 1 (11); draw a fresh model view before any later edit of these.

## One look for every photo · complete, 24 December 2026

The owner wanted every old look photo made with Gemini, all in the same look. All of them are now, and none still shows the slatted screen, the old kitchen door or the short sink run. The model views and prompts are in [one-look-2026-12-23](.source/geometry/one-look-2026-12-23); all prompts share one paragraph for materials and light. Several cameras moved, because the older photos drew the rooms larger than they are. [Audit](.source/geometry/one-look-2026-12-23/audit.json).

### 24 December 2026

The earlier photos are in Git at `4901743`. Several were retouched by hand; Gemini's own pictures of the five of those that are still in use are kept as `image.png` in their folders. The folders of the nine photos that the new layout replaced were removed on 24 December 2026 and are in Git at `36b21a4`.

| View | Visual review |
|---|---|
| [02-ground-floor-overview-wide.png](images/02-ground-floor-overview-wide.png) | Matches its render. The whole ground floor from the sofa corner: stair and TV wall, basin, bedroom door and the cane shelf divider. This is the first try of 23 Dec 2026. Retouched by hand after the run: the left and right bays of the third row, drawn open, were closed with cane, and the curtain box over the dining window, drawn as an open shelf, is a solid oak box. |
| [02-living-evening.png](images/02-living-evening.png) | Matches its render. The same view after dark: warm lamps, blue dusk in the window and the cane grid as designed. Retouched by hand after the run: the corner stair post now stops on the upper tread. |
| [02-living-wide.png](images/02-living-wide.png) | Matches its render. Cane shelf divider with its angled free end, TV wall under the stair, basin and bedroom door. Retouched by hand after the run: the middle bay of the third row, drawn open, was closed with cane. |
| [06-kitchen-detail.png](images/06-kitchen-detail.png) | Matches its render. Angled counter end, sink, slim cupboard and lit stone splashback. Retouched by hand after the run: the wall cupboards were taken up to their full height and drawn as two doors, as in the wide view. |
| [06-kitchen-wide.png](images/06-kitchen-wide.png) | Matches its render. Door folded flat at the left, longer sink run with its angled end, slim full-height cupboard with one pull, and the shelf divider beyond the doorway. |
| [07-bedroom1-detail.png](images/07-bedroom1-detail.png) | Matches its render. Headboard, pillows and the window corner. The wall lamp and picture are staging. |
| [07-bedroom1-opposite.png](images/07-bedroom1-opposite.png) | Matches its render. Sliding ensuite door, open bedroom door with the kitchen beyond, and the six-door wardrobe. The coat and its hooks are staging. |
| [07-bedroom1-wide.png](images/07-bedroom1-wide.png) | Matches its render. Six-door wardrobe with lofts, bed, oak pelmet and three-panel window. The sliding door edge at the far left is drawn as plain wall. |
| [08-bedroom2-detail.png](images/08-bedroom2-detail.png) | Matches its render. Headboard, pillows and the window corner. The wall lamp is staging. |
| [08-bedroom2-wide.png](images/08-bedroom2-wide.png) | Matches its render. Bed, oak pelmet, three-panel window and the way to the study. Retouched by hand after the run: an invented awning outside the window was replaced with garden; the charcoal frame leg stays. |
| [09-bedroom3-detail.png](images/09-bedroom3-detail.png) | Matches its render. Wardrobe doors, lofts and pulls, with the balcony and study shelves through the doorway. |
| [09-bedroom3-opposite.png](images/09-bedroom3-opposite.png) | Matches its render. Sliding ensuite door with the vent fan beyond, bed, pelmet and window. The pictures are staging. |
| [09-bedroom3-wide.png](images/09-bedroom3-wide.png) | Matches its render. Three-panel window with its pelmet, wardrobe with lofts, open door and the front balcony beyond. |
| [10-study-storage.png](images/10-study-storage.png) | Matches its render. Tall storage, sewing table, corner shelves and the stair landing. Retouched by hand after the run: the end of the front frame outside the window, drawn as a small open window, is a plain charcoal block. The chairs have an open back here and a solid one in the wide view; they are loose furniture. |
| [10-study-wide.png](images/10-study-wide.png) | Matches its render. One table at the left, one long table at the right, three chairs, corner shelves and the window. The blind and boxes are staging. |
| [11-bathroom1-wide.png](images/11-bathroom1-wide.png) | Matches its render. Pale grey-sage accent wall, niche, clear glass panel, vent with its fan, WC, vanity and mirror cabinet. |
| [12-bathroom2-wide.png](images/12-bathroom2-wide.png) | Matches its render. Soft olive-grey accent wall, niche, clear glass panel, vent with its fan, WC, vanity and mirror cabinet. Retouched by hand after the run: the vent window, drawn with extra bars, was taken from the matching picture of Ensuite 1. |
| [13-bathroom3-wide.png](images/13-bathroom3-wide.png) | Matches its render. Dusty clay accent wall, niche, clear glass panel, the fan only in the north vent, WC, vanity and mirror cabinet. |
| [14-balcony-wide.png](images/14-balcony-wide.png) | Matches its render. Oak ceiling and end wall, curved charcoal frame, small wall light, glass rail with an oak handrail, and the gallery seat and mirror through the glass. |
| [15-terrace-evening-opposite.png](images/15-terrace-evening-opposite.png) | Matches its render. Shut stair-room door, two up-and-down wall lights, low hooded light, tank-yard gate and railings. The later-phase pergola is left out. |
| [16-dining-wide.png](images/16-dining-wide.png) | Matches its render. Table with two backless benches, cane shelf divider and the living window beyond. Retouched by hand after the run: the window posts, drawn in oak, are charcoal, and the frame leg outside the living window is charcoal instead of white. |
| [17-front-gallery-wide.png](images/17-front-gallery-wide.png) | Matches its render. Wall-hung oak bench, side ledge and mirror at the true gallery width, with the balcony beyond. Retouched by hand after the run: the boards of the balcony end wall, drawn upright, now run level as in photographs 14 and 19. |
| [18-rear-gallery-wide.png](images/18-rear-gallery-wide.png) | Matches its render. Drying balcony with its oak ceiling, slatted screen, railing and two high vents. The louvre shows in place of the exhaust fan. The clothes are staging. |

### 23 December 2026

The earlier photos are in Git (`416ea82`, `bc265a5` and `60e9ba6`).

| View | Visual review |
|---|---|
| [03-stair-tv-wide.png](images/03-stair-tv-wide.png) | Matches its render. Retouched by hand: two posts added under the corner handrail, which the first model view had left hanging, and five extra thin bars taken out. |
| [04-storage-wide.png](images/04-storage-wide.png) | Matches its render. Retouched by hand: the same two handrail posts added. |
| [05-wash-wide.png](images/05-wash-wide.png) | Matches its render. |
| [06-kitchen-opposite.png](images/06-kitchen-opposite.png) | Matches its render. The changed door and sink run are behind the camera. |

Not used: the first tries of 02-living-evening (open cane panels, stretched TV), 02-living-wide (a second copy of the evening picture) and 06-kitchen-detail (the old sink run). They are in Git at `4901743`. Assistant visual review only; the owner has not recorded acceptance. [Prompts and hashes](.source/image-release.json) (`one_look_generation_history`).

## Upper stair and terrace door, photos 10, 08 and 15 · 23 December 2026

Made again by the owner in the Gemini web app, with only the model render attached. The earlier photos are in Git at `58b1c42`.

| View | Visual review |
|---|---|
| [10-passage-wide.png](images/10-passage-wide.png) | Shows the new stair start: two steps, the corner landing and the flight along the south wall. The passage has its true width. |
| [08-bedroom2-opposite.png](images/08-bedroom2-opposite.png) | The old return flight is gone from the open door; only the passage, its guard and the study window show. |
| [15-terrace-wide.png](images/15-terrace-wide.png), [15-terrace-evening.png](images/15-terrace-evening.png) | The stair-room door is shut, so the wrong steps are gone. The daylight view shows the later-phase pergola; the evening view leaves it out. |

Assistant visual review complete, by laying each photo over its render. The owner asked for the photos to be updated with these results on 23 Dec 2026. Each has the small Gemini mark at the lower right. [Prompts and hashes](.source/image-release.json) (`upper_stair_generation_history`). [Guides and audit](.source/geometry/upper-stair-2026-12-23/audit.json).

## Rear photos 20 and 22 in the blue dusk · 23 December 2026

The front photos have a blue dusk, so the owner remade the rear ones to match, in the Gemini web app with only the model render attached. The earlier photos are in Git at `65bcddc`.

| View | Visual review |
|---|---|
| [20-exterior-rear-backyard-wide.png](images/20-exterior-rear-backyard-wide.png) | Traced from a render of the v1 model; every main outline lies on the model's. The house and both tall windows have their true width (the previous photo drew the house about 10%, the upper window about 15% and the lower one about 30% too wide). Three-panel windows with grill bars, the slim charcoal frame with its curl, the wall light on the oak, a solid ivory canopy with a charcoal line, upright oak boards on the roof and no water tank in view. The blue dusk matches photos 19, 21 and 01. Differences: the canopy's charcoal line sits a little above its bottom edge; no railing bars show in front of the roof's oak wall; the brick pit is drawn open. 1344 × 756; small Gemini mark at the lower right, on the neighbour's grass. Clothes, car, bins, plants and neighbouring houses are staging. |
| [22-exterior-rear-utility-wide.png](images/22-exterior-rear-utility-wide.png) | Traced from a render of the v1 model; every main outline lies on the model's. Shows the two tall north windows with their new charcoal hoods and side pieces, the oak louvre screen, the master's oak door on the 1.22 m deep drying balcony, the slim charcoal frame with its curl, the wall light on the oak, the work canopy with its steps and the plain white wall that closes the opening above it, the wheel tracks and the compact lawn. The neighbour's ground is plain grass. The blue dusk matches the other exterior photos. Differences: Ensuite 3's small north vent is drawn as a lit clear pane without its fan, and the canopy's charcoal edge is deeper than the 30 mm drip line. 1344 × 756; small Gemini mark at the right, on the neighbour's grass. Clothes, plants and neighbouring houses are staging. |

Photo 22 joins two results of the same view: the second had the right hoods and grass but had lost the work canopy, so that area comes from the first. Later the same day the owner asked to close the opening above the canopy against wind-driven rain; that strip was painted closed on the photo itself, to match the model. Photo 20 already showed it closed. Owner review of this change is pending.

Assistant visual review complete, by laying each photo over its render. User acceptance: approved 23 Dec 2026; the owner confirmed that the canopy is needed. [Prompts and hashes](.source/image-release.json) (`rear_blue_dusk_generation_history`). [Guides and audit](.source/geometry/rear-blue-dusk-2026-12-23/audit.json).

## Front photo 19 at its true width · 23 December 2026

The owner noticed that photo 19 makes the house look wider than the model, and asked for it to be made again. The earlier photo is in Git at `3461798`. Codex refused the run (account workspace deactivated, 402) and the `.env` Gemini key is free tier with no image allowance (429), so the owner ran the prompt in the free Gemini web app. The first try attached the old photos and copied their width; it was rejected. The second, in a new chat with only the model render attached, was accepted.

| View | Visual review |
|---|---|
| [19-exterior-front-wide.png](images/19-exterior-front-wide.png) | Traced from a render of the v1 model from the same camera. The front is a little taller than it is wide (about 0.88 to 1, against 0.85 in the model; the previous photo was about 1.2 to 1, some 40% too wide), and the windows and door have their scheduled shapes. Shows the solid white front roof parapet with its two downlights and the railing only to its north, and the two front wall lights. Lower resolution (1344 × 756), a cooler blue dusk than photos 20 and 21, and the Gemini app's small sparkle mark at the bottom right. Chairs, plants, car and garden lights are staging. |

Assistant visual review complete. User acceptance: approved 23 Dec 2026. [Prompts, references and hashes](.source/image-release.json) (`front_true_width_generation_history`). [Guide and audit](.source/geometry/front-true-width-2026-12-23/audit.json).

## Front photos 21 and 01 at their true proportions · 23 December 2026

Measured with photo 19 and also drawn too wide. The owner ran both in the Gemini web app, with only the model render attached. The earlier photos are in Git at `37536d0`. All three front photos now share the same blue dusk; the rear photos 20 and 22 keep their warmer dusk.

| View | Visual review |
|---|---|
| [21-exterior-south-parking-wide.png](images/21-exterior-south-parking-wide.png) | Traced from a render of the v1 model. Every outline lies on the model's: the front at its true width (the previous photo was about 15 to 22% too wide), stacked stair windows with hoods, the car in the 2.63 m strip, solid front roof parapet with the railing to its north and along the side, both balcony ceiling and wall lights, and the sit-out frame leg flush with the pierced charcoal wall. The paved lane that the previous photo showed on the neighbour's land is gone. Differences: the two small downlights under the front parapet's coping are missing, and two lights are drawn under the stair room's cap that are not in the design. 1344 × 756; small Gemini mark at the bottom right. Car, plants, chairs and garden lights are staging. |
| [01-entrance-wide.png](images/01-entrance-wide.png) | Traced from a render of the v1 model. Every outline lies on the model's: the door (0.41 wide for every 1 tall) and the sit-out window (0.72) have their scheduled shapes; the previous photo drew the window about 35% and the door about 15% too wide. The frame leg and the pierced charcoal wall are one flat face, with the narrow planter beside the steps, three steps, the wall light on the oak and two ceiling lights. The chairs are drawn without arms. 1248 × 832; small Gemini mark at the right, beside the well. Chairs, mat, plants and garden lights are staging. |

Assistant visual review complete, by laying each photo over its render. User acceptance: approved 23 Dec 2026. [Prompts, references and hashes](.source/image-release.json) (`front_true_width_generation_history`). [Guides and audit](.source/geometry/front-true-width-2026-12-23/audit.json).

## Front balcony with the oak ceiling, photo 14 · 19 December 2026

The owner asked for the old look balcony photo to be made again with the oak ceiling of the plans. The earlier photo is in Git at `44335f4`.

| View | Visual review |
|---|---|
| [14-balcony-wide.png](images/14-balcony-wide.png) | Traced from a render of the v1 model. The balcony ceiling is oak as in the plans; it was white. Oak fills behind the rounded corners of the charcoal frame, and the balcony has its true 1.2 m depth, where the previous photo drew the end wall about a quarter too wide. Chairs, table, rug, plants and curtains are staging. The wall light on the end wall is kept from the previous photo and was added to the plans and model the same day. |

Assistant visual review complete. User acceptance pending. [Exact prompts, references and hashes](.source/image-release.json). Geometry audit (removed; in Git at `36b21a4`).

## Front gallery at its true width, photo 17 · 19 December 2026

The old photo 17 drew the 1.03 m wide front gallery more than twice too wide. The owner asked for it to be made again at the real width. The earlier photo is in Git at `44335f4`.

| View | Visual review |
|---|---|
| [17-front-gallery-wide.png](images/17-front-gallery-wide.png) | New camera at the gallery entrance, traced from a render of the v1 model. The gallery has its true 1.03 m width; the previous photo showed it more than twice as wide. The oak end wall, oak balcony ceiling, round-cornered charcoal frame and glass rail follow the model. The bench, side ledge and mirror are in the plan and model since 23 Dec 2026 (fitout.gallerySeat). Vase, lamp, cushions, throw, runner, curtain and plant are staging and are not scheduled. |

Assistant visual review complete. User acceptance pending. [Exact prompts, references and hashes](.source/image-release.json). Geometry audit (removed; in Git at `36b21a4`).

## Drying balcony door in photo 22 · 19 December 2026

The owner found that photo 22 showed no door on the drying balcony and no room on it. The file was also still the 18 December version: the second-pass photo 22 described below never reached the images folder. The new photo is traced from a render of the v1 model, from a raised corner camera that sees the side wall.

| View | Visual review |
|---|---|
| [22-exterior-rear-utility-wide.png](images/22-exterior-rear-utility-wide.png) | New raised north-west corner camera, traced from a render of the v1 model. The master's oak door stands in the drying balcony's plain south side wall, with the 1.22 m deep floor clear in front of it. The charcoal frame starts part way along the balcony with a short curl. The side path with its stones is inside the boundary wall. The refuse bins are hidden behind that wall. Neighbouring houses are context only. |

Assistant visual review complete. Accepted by the owner on 19 December 2026. [Exact prompts, references and hashes](.source/image-release.json). Geometry audit (removed; in Git at `36b21a4`).

## Rear charcoal frame, second pass · 19 December 2026

The photographic design uses a 0.20 m charcoal front face across the right 70% of the balcony opening. The remaining opening has a white slab edge, a continuous honey-oak ceiling and oak louvres up to the ceiling. The front face curves into the inset leg beside the oak-clad bedroom. Since 19 December 2026 the model and drawings use the same 0.20 m face, at the owner's request.

| Check | Photo 20 | Photo 22 |
|---|---|---|
| Top fascia checkpoints | 23 / 23 / 22 / 23 px at x = 600 / 700 / 800 / 950 | 26 / 25 / 22 / 23 px at x = 600 / 700 / 800 / 900 |
| Top edge at those checkpoints | y = 188 / 188 / 188 / 188 | y = 51 / 80 / 111 / 143 |
| Right leg at y = 300 and 430 | 23 / 23 px. Outer edge x = 1058 | 17 / 17 px |
| Curl left edge and front-face bottom | x = 496, y = 227 | x = 500, y = 71 |
| Maximum fascia outline difference in the 50% overlay | 4 px | 5 px |
| Open left end | No charcoal at x = 430–490. Oak soffit, white slab edge and louvres to the soffit. Stray light removed at (473, 217). | No charcoal at x = 350–490. The balcony runs from x = 349 to 735, with white slab edge and oak ceiling above the louvres. |
| Fixtures and work canopy | Two balcony downlights at their source positions. | Both sets of two downlights at their source positions. Lower drip edge visible from the left return to the front tip. |
| Original pixels outside the edit bounds | Identical | Identical |

Both photographs have completed assistant visual review. User acceptance pending. [Exact prompts, input roles, measured values and hashes](.source/image-release.json). Second-pass brief (removed; in Git at `6cfad42`). Targets and geometry audit (removed; in Git at `36b21a4`).

## Superseded first rear-frame pass · 19 December 2026

The first-floor rear frame follows the October profile, with a slim charcoal face, a short left curl, a wider curve over the bedroom and a honey-oak soffit over the drying balcony. The model sets the fascia at 200 mm (145 mm until 19 December 2026) with a 0.60 m projection and places the leg 0.15 m in from the south corner. Honey-oak cladding continues to the corner.

| View | Visual review |
|---|---|
| [20-exterior-rear-backyard-wide.png](images/20-exterior-rear-backyard-wide.png) | The projected frame has a short left curl, a broader right curve and a separate darker return. Oak wraps to the south corner behind the leg and lines the balcony ceiling with both lights visible. The approximately 15–16 px face is slightly slimmer than the brief’s 20 px estimate. The top edge is about y = 187–188 and the short left curl ends around y = 233 with clear wall above the vent. |
| [22-exterior-rear-utility-wide.png](images/22-exterior-rear-utility-wide.png) | The low angle shows the lit oak balcony ceiling up to the fascia and a distinct charcoal return over the bedroom. The slim face reads about 8–11 px across the three checkpoints. Oak is visible beyond the inset leg, and the short curl clears the left vent. The sloped top edge follows the source closely over the bedroom and sits a few pixels lower toward the balcony. |

Assistant visual review complete. Rejected by the owner on 19 December 2026. [Exact prompts, references and image hashes](.source/image-release.json). Model geometry audit (removed; in Git at `36b21a4`).

## Terrace water-tank yard · 18 December 2026

The terrace views show the screened 1,000 litre water-tank yard, a closed slatted access gate, the relocated planters and the higher guard beside the bench. The dusk views show the warm wall, bench and low-level lighting now included in the model and drawings. The daylight view shows the pergola for the later phase.

| View | Visual review |
|---|---|
| [15-terrace-evening.png](images/15-terrace-evening.png) | The gate is closed and the floor in front is clear. The oak slats continue above the ivory bench back. The potted palm sits beyond the gate, and the low light has moved onto the stair-room wall. The higher guard follows the rear edge and corner. The right pot moves inward, with its clearance partly obscured by perspective. |
| [15-terrace-evening-opposite.png](images/15-terrace-evening-opposite.png) | The reverse view keeps the stair room and screen on the right and charcoal guard on the left, with east-facing blue dusk. Three low lights and two wall sconces match the forward view. The tank stays screened. The stair-room window and furniture project somewhat larger than in the flat guide. |
| [15-terrace-wide.png](images/15-terrace-wide.png) | The daylight view includes the matched gate and screen, relocated planters, rear guard and unlit wall and low-level fittings. The original pergola, bamboo shade, festoon lights and directional daylight remain visible. |
| [20-exterior-rear-backyard-wide.png](images/20-exterior-rear-backyard-wide.png) | The left roof guard rises to a visibly higher line and steps down at the stair room. The pergola and the oak band remain visible. The tank stays concealed and the rear house and garden retain their original composition. |
| [22-exterior-rear-utility-wide.png](images/22-exterior-rear-utility-wide.png) | The cropped roof guard shows a step down to the right. The drying balcony, white canopy, washer and garden retain their original composition. The tank remains out of sight. |

Assistant visual review complete. User acceptance pending. [Exact prompts, references and hashes](.source/image-release.json). Edit brief (removed; in Git at `b0ff3c5`). Model geometry audit (removed; in Git at `36b21a4`).

## Projecting frames, rear canopy and balcony cladding · 17 December 2026

This pass added the 0.60 m projection. The slim rear frame revision sets the current profile and places the leg 0.15 m in from the south corner. The rear work area has a separate white cantilevered canopy with a fine charcoal drip edge, a nominal 0.80 m projection and two warm lights. The front balcony’s north end uses horizontal honey-oak cladding on the face inside the balcony. The drawings and model govern the measured geometry.

| View | Visual review |
|---|---|
| [20-exterior-rear-backyard-wide.png](images/20-exterior-rear-backyard-wide.png) | The December 17 render introduced the projecting frame. The work bay has warm-white wall returns and a thin white canopy with a fine dark edge and two warm lights. The ground-floor door head and fan vent render slightly lower than in the source, and the upper soffit reads darker in this angle. The washer, counter and compact dusk garden remain in view. |
| [22-exterior-rear-utility-wide.png](images/22-exterior-rear-utility-wide.png) | The angled view shows the canopy underside and near end, two warm lights, and plain rendered wall returns. The December 17 render introduced the projecting sunshade, with the lit oak soffit behind it. The rear door head and lower vent are slightly lower in the generated view. |
| [18-rear-gallery-wide.png](images/18-rear-gallery-wide.png) | The dark underside extends toward the garden beyond the oak ceiling. Its short return ends above the railing and beside the louvre screen. Daylight, oak soffit, two frosted vents, drying rails and the balcony floor remain visually consistent with the source. |
| [14-balcony-wide.png](images/14-balcony-wide.png) | Horizontal honey-oak cladding covers the north end wall from floor to ceiling between the sliding-door side and the charcoal frame. The sconce stays mounted in place, and the seating, glass railing, lights and palm view remain visually consistent. |
| [17-front-gallery-wide.png](images/17-front-gallery-wide.png) | The balcony end wall visible through the slider uses the same horizontal honey-oak boards as the balcony view. The interior gallery, glazing, charcoal frame and furnishings remain visually consistent with the source. |

Assistant visual review complete. User acceptance pending. [Exact prompts, references and image hashes](.source/image-release.json). Edit brief (removed; in Git at `bef4583`). Model geometry audit (removed; in Git at `36b21a4`).

## Stair window in the interior photos · 16 December 2026

The ground-floor stair landing has one 0.80 × 1.20 m two-panel window with a slim oak lining, charcoal sash and horizontal safety bars. The TV view shows the full opening, while the storage and overview cameras show the portion inside their left edges. The first-floor passage now shows continuous ivory plaster above the stair and retains the distant study window and Roman blind.

| View | Visual review |
|---|---|
| [03-stair-tv-wide.png](images/03-stair-tv-wide.png) | One portrait two-panel window sits just inside the corner above the stone landing. Its oak reveal and charcoal bars sit behind the first baluster and handrail. The opening is slightly narrower than the projected guide. The original camera and joinery layout are visually retained. |
| [04-storage-wide.png](images/04-storage-wide.png) | The left edge crops the window and the first baluster remains in front of the glass. The sill renders about 30 px lower than the guide, close to the first oak nosing. The steps and rails retain their original configuration. |
| [02-ground-floor-overview-wide.png](images/02-ground-floor-overview-wide.png) | One left-cropped window sits above the landing, clear of the first baluster, in the wall perspective. The visible slice is about 70 px wide compared with about 104 px in the guide. The original room composition and two-bench layout are visually retained. The generated view is slightly warmer than the source. |
| [10-passage-wide.png](images/10-passage-wide.png) | Continuous warm-ivory plaster fills the small high opening at the top right. The stair configuration and distant study window and Roman blind are visually retained. |

Assistant visual review complete. User acceptance pending. [Exact prompts, references and image hashes](.source/image-release.json). Edit brief (removed; in Git at `65b3506`). Model camera audit (removed; in Git at `36b21a4`).

## Rear garden depth · 16 December 2026

The two rear photographs depict the planned 4.03 m setback with the narrow 1.00 m north footpath and wider 2.63 m south drive. Both use the new model camera guides and carry through the dusk palette, stacked frosted fan vents and tall barred windows. A white front-loading washer sits beside the rear sink counter. Use the site plan for measured distances and positions.

| View | Visual review |
|---|---|
| [20-exterior-rear-backyard-wide.png](images/20-exterior-rear-backyard-wide.png) | Raised view includes the full rear boundary cap, stair room and compact lawn, with a narrow north path and wider twin wheel tracks. Bins and pit occupy opposite rear corners. The flush inspection lid is at the corner of the paved pad by the steps, next to the north path. The washer and the two stacked frosted cowls are visible. The terrace pergola is cropped at the top, as in the camera guide. |
| [22-exterior-rear-utility-wide.png](images/22-exterior-rear-utility-wide.png) | Standing-height diagonal view shows the washer, sink, stairs and stacked frosted fan vents. Bins are partly cropped beside the north path and the brick pit reads clearly at the south end. The flush inspection lid appears at the edge of the pad by the steps, as in the overview. |

Assistant visual review complete. User acceptance pending. [Exact prompts, references and image hashes](.source/image-release.json). Edit brief (removed). Model camera audit (removed; in Git at `36b21a4`).

## Stair windows, ensuite vents and exhaust fans · 16 December 2026

The 16 December model places two stacked 0.80 × 1.20 m stair windows 2.35 m behind the front face of the south wall, with two panes, horizontal bars and individual charcoal hoods. The south parking view also carries the irregular north-path stepping stones through from the front view. Ensuite 1 uses a high 0.65 × 0.50 m frosted vent matching the model, with the exterior vents for Ensuites 1 and 2 stacked over the rear counter and centred charcoal cowls in both. The three interior views show one round white fan each, with the fan in Ensuite 3 on its north side wall. Each interior photo shows its own vent geometry, as specified in the edit brief. The model and drawings govern measured sizes and positions.

| View | Visual review |
|---|---|
| [21-exterior-south-parking-wide.png](images/21-exterior-south-parking-wide.png) | Stacked two-pane stair windows with individual charcoal hoods and irregular north-path stepping stones beside the well. |
| [20-exterior-rear-backyard-wide.png](images/20-exterior-rear-backyard-wide.png) | High frosted ground vent below the upper-right vent, with two matching charcoal louvred cowls. |
| [22-exterior-rear-utility-wide.png](images/22-exterior-rear-utility-wide.png) | The two rear fan cowls in oblique perspective, with the counter and utility garden in view. |
| [11-bathroom1-wide.png](images/11-bathroom1-wide.png) | Small high frosted vent and centred white exhaust fan above the sage-tiled niche. |
| [12-bathroom2-wide.png](images/12-bathroom2-wide.png) | Round white exhaust fan in the existing rear frosted vent above the olive shower wall. |
| [13-bathroom3-wide.png](images/13-bathroom3-wide.png) | Round white exhaust fan in the north side vent beside the mirror. The rear shower vent stays plain. |

Assistant visual review complete. User acceptance pending. [Exact prompts, references and image hashes](.source/image-release.json). Edit brief (removed; in Git at `a41428f`).

## Exterior landscape update · 15 December 2026

The five exterior views show warm mid-grey concrete paving with charcoal borders, dark pebble drip strips and repeated tropical planting. The south vehicle bay uses two wheel tracks beyond the apron, and the north walking route uses irregular sand-grey stone slabs. The rear garden uses a compact work pad, a lawn with laterite edging and a stepping-stone route. The oblique rear view shows the compost bins, their screen and the brick-clad pit. Their placement is guided by that source view. The renders show the landscape intent. Use the site plan and site measurements for installation.

| View | Landscape review |
|---|---|
| [19-exterior-front-wide.png](images/19-exterior-front-wide.png) | Warm grey entry paving with slim charcoal edges, a glimpse of the south drive and sand-grey stepping stones beside the original stone well. |
| [21-exterior-south-parking-wide.png](images/21-exterior-south-parking-wide.png) | Two warm-grey wheel ribbons with a dark pebble centre under the parked car, beyond the herringbone apron. Matching paving and tropical beds at the front. |
| [01-entrance-wide.png](images/01-entrance-wide.png) | Running-bond grey approach paving with charcoal borders, dark pebble drip edges and repeated agave, Bird of Paradise, Rhoeo and mondo planting. |
| [20-exterior-rear-backyard-wide.png](images/20-exterior-rear-backyard-wide.png) | Rear lawn, charcoal-bordered work pad, laterite lawn edge and stepping stones beside the exposed inspection lid. |
| [22-exterior-rear-utility-wide.png](images/22-exterior-rear-utility-wide.png) | Matching rear work pad, lawn and stepping stones to the retained compost area. Original stand, screen, inspection cover and brick-clad grille remain visible. |

Assistant visual review complete. User acceptance pending. [Exact prompts, references and output hashes](.source/image-release.json).

## Dining for six · 15 December 2026

The design now seats six every day. The dining table is 1.50 × 0.80 m, with a full-length window bench and a matching backless room-side bench, three seats each. The two wishbone chairs are gone. To make room without losing the slatted screen, the sofa's run along the north wall is 0.30 m shorter, and the screen has moved 0.30 m towards it. The chaise is narrowed from 0.80 to 0.66 m to match the depth of the main run. The 0.85 m walkway to the rear work area is unchanged, and the front-door route widens to 0.95 m. Drawings, `dimensions.json`, the 3D model and its tests carry the change through `model/src/fitout-layout.json`.

Reviewed views are [living wide](images/02-living-wide.png), [living evening](images/02-living-evening.png), [ground-floor overview](images/02-ground-floor-overview-wide.png) and [dining](images/16-dining-wide.png). The four photographs now show the planned 1.50 × 0.80 m muted oak table with two full-length oatmeal-cushioned benches, the shorter main sofa run, a narrower chaise where visible and the straight oak screen between the table and sofa. The cane pendant follows the longer table. The evening view keeps blue dusk and warm practical lights. The overview and dining close-up exports were each adjusted by one pixel in width to match the source canvases. The plans and fit-out model govern dimensions and clearances. Assistant visual review complete. User acceptance pending. [Prompts, input roles and image hashes](.source/image-release.json).

## Ensuite accent walls · 15 December 2026

Each ensuite picks up the accent colour of its paired bedroom. Use pale grey-sage in Bathroom 1, soft olive-grey in Bathroom 2 and dusty clay in Bathroom 3. Run the narrow satin ceramic tiles in a vertical stack from floor to ceiling on the shower end wall and continue the finish inside the existing niche. Pair a teak duckboard with waffle cotton on the existing towel hooks. Bathroom 1 shows one sage and one oatmeal towel. Bathrooms 2 and 3 each show one accent towel on the hook visible in the source. The images are visual guides for tile sampling.

| View | Finish |
|---|---|
| [11-bathroom1-wide.png](images/11-bathroom1-wide.png) | Pale grey-sage vertical-stack shower end wall and niche, with a teak duckboard, sage and oatmeal waffle towels, pale stone, oak vanity and soft mirror light. |
| [12-bathroom2-wide.png](images/12-bathroom2-wide.png) | Soft olive-grey vertical-stack shower end wall and niche, with a teak duckboard and olive-grey waffle towel on the original vanity-side hook. |
| [13-bathroom3-wide.png](images/13-bathroom3-wide.png) | Dusty-clay vertical-stack shower end wall and niche, with a teak duckboard and clay waffle towel. Beige side walls frame both original frosted windows. |

The three photographs were reviewed visually. User acceptance is pending. [Exact prompts, inputs and output hashes](.source/image-release.json).

## Bedroom finishing details · 13 December 2026

Bedroom 1 has an oak-framed botanical print above the mattress. Bedroom 2 has a small charcoal sketch near the entry. Bedroom 3 keeps its abstract print and groups the existing lamp and vase at one end of the oak ledge, leaving room to use the rest. The rooms use neat throw folds, even ripple curtains and warm bedside lighting where visible. Compare the eight views (removed). [Prompts and image records](.source/image-release.json).

## Bedroom mirrors and oak ledges · 13 December 2026

Bedrooms 1 and 2 pick up Bedroom 3’s slim charcoal mirror frame and floating oak ledge. The new mirrors are compact and portrait-oriented, with shallow ledges mounted beside the mattresses. Bedroom 1 uses the plaster strip between the pillows and wardrobe. Bedroom 2 uses the wall on the entry side of the existing bedside light. The wide and opposite views show the new pieces. Use the images to judge the look and check fixing positions against the wardrobe and door swings on site. The [release manifest](.source/image-release.json) records the prompts and image hashes.

## Two-tone bedroom styling · 13 December 2026

The **13 December two-tone bedroom update** adds muted grey-sage in Bedroom 1, soft olive-grey in Bedroom 2, and dusty clay in Bedroom 3. The colour runs from the skirting to a straight line above the pillows, approximately 55–65 cm above the mattress surface. Soft ivory bedding, two accent cushions and a textured throw coordinate with each paint colour. See all eight `-v2.png` views on the comparison page (removed). The shades and height are visual references for paint sampling. Exact prompts, inputs and output hashes are in [the release manifest](.source/image-release.json).

## Floor-mattress refinement · 12 December 2026

Compare the cot and refined floor-mattress versions (removed). The user liked the first alternatives and requested more mattress height, a rug beneath the whole mattress, and practical/aesthetic improvements. All eight variants now show one substantial piped ivory mattress (nominal 28–30 cm), thin open roll-up oak slats (nominal 3–4 cm), and a bound oatmeal low-pile flat-weave rug underneath the full support/mattress. Short sage/olive/clay bedding hems stay clear of the rug. No cot, headboard, solid platform or new decor is introduced. Rug edges and bedding preserve door, wardrobe, curtain and Bedroom 3 sliding-door routes visually.

| Room | Wide alternative | Other angles |
|---|---|---|
| Bedroom 1 | [Floor mattress](images/07-bedroom1-wide-v2.png) | [Opposite](images/07-bedroom1-opposite-v2.png), [detail](images/07-bedroom1-detail-v2.png) |
| Bedroom 2 | [Floor mattress](images/08-bedroom2-wide-v2.png) | [Opposite](images/08-bedroom2-opposite-v2.png), [detail](images/08-bedroom2-detail-v2.png) |
| Bedroom 3 | [Floor mattress](images/09-bedroom3-wide-v2.png) | [Opposite](images/09-bedroom3-opposite-v2.png); [wardrobe detail](images/09-bedroom3-detail.png) is shared unchanged because no bed is visible |

Eight native built-in imagegen outputs replace the eight initial variants by direct byte-for-byte copy, without local raster editing, cropping, resizing or recolouring. The eight floor-mattress images are stored with the bedroom originals in `interiors/images` and use `-v2.png` filenames. Each refinement uses a frozen copy of its prior variant as edit/camera authority, unchanged kitchen wide/detail for palette, and a reviewed new view for consistency where supplied. Historical initial prompts/hashes remain recoverable; no duplicate revision PNGs are added to the project. Output canvases match previous variants; Bedroom 2 wide remains 1491 × 1055 versus the 1490 × 1055 canonical source. Assistant visual review complete; refined images await user acceptance.

The full rug helps define a clean perimeter but also needs cleaning and drying; it does not replace underside ventilation. Check the actual mattress maker’s support and slat-spacing requirements, use a suitable removable mattress protector, and air/clean underneath regularly; see [manufacturer care guidance](https://www.saatva.com/blog/mattress-on-floor/). Mattress thickness, slats and washable-cotton rug are design intent, not selected or certified products. Include rug/support costs in any comparison; no prices or savings are guaranteed.

All 34 canonical PNGs, canonical image inventory/default selections and model/drawing baseline files remain unchanged. The non-default inventory is in `presentation_variants.floor-mattress-2026-12-12`; exact prompts, ordered source roles/hashes, original camera reference and final hashes are under `floor_mattress_refinement_generation_history` in [the release manifest](.source/image-release.json). `floor_mattress_variant_generation_history` and the superseded configuration retain the initial thinner-mattress/partial-rug concept history.

## Front upper-left window height corrected · 7 November 2026

[Front exterior](images/19-exterior-front-wide.png) now aligns the upper-left window head with the balcony sliding-door head and raises the sill above balcony floor level, near the lower quarter of the railing. Plain matte charcoal fills below to the existing white floor band, without a white strip. Same width, three equal glass panels, horizontal safety bars and warm glow retained. The unchanged [parking view](images/21-exterior-south-parking-wide.png) is the correct proportion/position reference; unchanged [Bedroom 1 wide](images/07-bedroom1-wide.png) supplies sash/bar style.

The first shortened candidate sat too high; one targeted vertical refinement was selected. The native 1678 × 937 output is saved directly without compositing, crop, resize or recolouring. Original facade, furnishings/site contents and dusk camera were compared visually. Assistant review complete; user acceptance pending. Nominal 30 cm clearance is visual intent rather than a measured or pixel-exact claim. Other 33 photos and all existing model/drawing work remain unchanged from this follow-up baseline. Exact user/generation prompts, ordered input hashes, correction history and final hash are under `front_upper_window_height_generation_history` in [the release manifest](.source/image-release.json). This supersedes the front 19 height from the preceding 24-photo window pass only.

## Window linings, safety bars, pelmets and door corrections · 7 November 2026

Twenty-four photographs receive the supplied window/door changes. [Bedroom 1 wide](images/07-bedroom1-wide.png) was generated first and checked for **exactly three equal glass panels with two vertical dividers** before being supplied to all subsequent prompts. The two user window-reference screenshots govern construction only; the frozen pre-edit kitchen detail governs muted oak/ivory/sandy-stone materials.

Bedroom windows use low sills, oak reveal linings, fine horizontal charcoal flat safety bars, plain oak box pelmets and open oatmeal ripple-fold curtains. The wardrobe-side openings are removed where requested; Bedroom 2 gains the back-wall window and outward balcony leaf. Bedroom 3 gains the surface-sliding ensuite panel, with shelf/mirror/props/switch moved left. Living/dining retain the slatted screen and day/evening moods; only window portions inside each original crop are edited. Study keeps its Roman blinds without pelmets or side curtains. Kitchen receives lining/bars only at existing window size and sash layout. The drying balcony shows the cropped outward-open door leaf and stop, while its frosted vents remain unbarred.

Exterior front/parking use the lowered upper-left three-panel window; parking loses the two rear-most side windows and their hoods. Both rear views gain the tall ground-right and new upper-right window within the oak panel, with the sconce to its left. Fine bars appear only on clear windows; frosted vents and sliding balcony doors remain unbarred. Existing exterior oak appearance/coverage remains the source reference. Entrance receives bars without size changes.

| Saved photograph | Assistant visual review |
|---|---|
| [07-bedroom1-wide.png](images/07-bedroom1-wide.png) | PASS: exactly three equal tall vertical glass panels separated by two charcoal dividers; horizontal bars, oak lining/pelmet and open oatmeal curtains. Back narrow window and its curtain removed; wardrobe/bed/floor/camera visually retained. |
| [07-bedroom1-opposite.png](images/07-bedroom1-opposite.png) | Removed right-of-wardrobe window, curtains and track; plain ivory wall. Original wardrobe, bed/textiles, peg rail, doorway/passage and stone threshold visually retained. No new window. |
| [08-bedroom2-opposite.png](images/08-bedroom2-opposite.png) | Foreground wardrobe-side window/curtains removed; distant study has three tall panels, horizontal bars and original Roman blind without pelmet/drapery. Bedroom furniture, peg rail, passage and floor retained visually. |
| [08-bedroom2-wide.png](images/08-bedroom2-wide.png) | Left wall window/curtains removed with lamp/shelf retained; back artwork replaced by three-panel tall window with oak lining/grill/pelmet and curtains, partly behind bed. Balcony leaf reads edge-on outside the opening; foreground entry leaf and clear bedroom floor retained. |
| [08-bedroom2-detail.png](images/08-bedroom2-detail.png) | Artwork replaced by cropped new-window edge at top-right, oak lining/pelmet, horizontal bars and oatmeal curtain; original close framing, lamp, bedside shelf/props, bedding, rug and warm lighting retained. |
| [09-bedroom3-wide.png](images/09-bedroom3-wide.png) | Side window extended downward in same wall position; three equal vertical panels/two dividers, horizontal bars, oak lining/pelmet and open curtains. Wardrobe, bed, entry leaf/peg rail and original camera retained visually. |
| [09-bedroom3-detail.png](images/09-bedroom3-detail.png) | Only visible left slice of tall window converted, with lowered sill/oak lining/bars and partial pelmet/curtain. Wardrobe close-up framing, corner/loft/recessed pulls and passage sliver retained. |
| [09-bedroom3-opposite.png](images/09-bedroom3-opposite.png) | Right side window has three tall panels, lining/bars/pelmet/open curtains. Closed flush oak surface slider replaces hinged bathroom door, charcoal top track continues left and vertical pull/no hinges. Shelf/mirror/lamp/vase/books/switch translated left leaving clear parking wall; reflection updated. Bed and camera retained visually. |
| [02-living-wide.png](images/02-living-wide.png) | Single visible dining-side opening converted to tall three-panel style, oak lining/pelmet, horizontal bars and oatmeal curtains; lower sill partly hidden by sofa. No extra opening added. Source rectangular screen, furniture, stair/TV/basin and daylight visually retained. |
| [02-living-evening.png](images/02-living-evening.png) | One right-wall opening has three-panel charcoal sliding frame, oak lining/pelmet and fine horizontal bars; retained blank back wall, source screen and blue-dusk/warm-practical mood. Lower window partly occluded by sofa. |
| [02-ground-floor-overview-wide.png](images/02-ground-floor-overview-wide.png) | Cropped right-edge dining window carries oak lining/pelmet, horizontal bars and oatmeal curtain; tall lower edge follows bench-height intent. Original artwork, screen, both sofas, stairs, TV/basin, dining set and daylight composition visually retained; no additional opening. |
| [16-dining-wide.png](images/16-dining-wide.png) | Dining window lowered to cushioned bench-seat level, three-panel sash partly occluded by original screen, oak lining/pelmet, horizontal bars and oatmeal curtains. Artwork, two wishbone chairs, bench/table/props, pendant, door and cropped sofa retained. |
| [10-study-wide.png](images/10-study-wide.png) | Study end window extended downward with three equal vertical panels, oak reveal lining and fine horizontal bars; original raised Roman blind retained, no pelmet/drapery. Benches, three chairs, sewing machines, task lamps, thread rack, boxes and adjacent sliding door visually retained. |
| [10-study-storage.png](images/10-study-storage.png) | Tall low-sill three-panel study window with oak reveal and horizontal bars; partially raised full-drop Roman blind retained, no pelmet or curtains. Shared ivory cupboard, benches, three chairs, machines, lamps, thread rack/boxes and source composition visually retained. |
| [10-passage-wide.png](images/10-passage-wide.png) | Distant study window tall/low-sill with three panels, oak reveal/horizontal bars and raised Roman blind only. Visible high stair-window slice gets lining/bars only. Foreground stairs/guard/handrail, passage/artwork/light, header and floor visually retained. |
| [06-kitchen-wide.png](images/06-kitchen-wide.png) | Kitchen window size, panel layout and counter-height sill retained; oak reveal lining and horizontal matte-charcoal bars added behind hood. Existing solid hood/underside LEDs, cupboards/lofts, four canisters/shelf/boards, counters/props and matte floor visually retained. No pelmet or curtains. |
| [06-kitchen-opposite.png](images/06-kitchen-opposite.png) | Only left-window oak reveal and horizontal bars added. Original single visible sash division/cropped opening retained; original hood/underside lights, fridge proportions/handles/housing, cupboards/niche/props, straight wall, counter/runner and camera visually retained. No pelmet/curtains. |
| [06-kitchen-detail.png](images/06-kitchen-detail.png) | Only far-right existing window slice gets oak lining and fine horizontal bars; original tight sink-detail composition, door, sink/tap, ceramics/plant/board, cabinets/counters/backsplash and LED light visually retained. No window added above sink, no pelmet/curtains. |
| [18-rear-gallery-wide.png](images/18-rear-gallery-wide.png) | Cropped outward-open oak door leaf and charcoal lever/low door-stop appear at far left, parallel to railing. Both frosted right-wall vents remain unbarred; original rail, short-end screen, drying rack/clothes, soffit/lights, floor/drains, palms and camera visually retained. |
| [19-exterior-front-wide.png](images/19-exterior-front-wide.png) | Upper-left front window extended downward replacing former white infill, three equal vertical glass panels and fine horizontal safety bars. Ground clear windows barred at existing size; upper balcony sliding door and opaque rooftop vent unchanged/unbarred. Current honey-oak coverage/colour, charcoal curves, lights, furniture/site/dusk camera visually retained. |
| [21-exterior-south-parking-wide.png](images/21-exterior-south-parking-wide.png) | Upper-front bedroom window tall/three-panel; horizontal bars on remaining clear windows. Two rear-most side clear windows and their charcoal hoods removed; near-street side windows/hoods and frosted vents retained. Balcony sliding door/roof vent unbarred. Gate-post23/09 restored in targeted follow-up. Current facade/site/car/dusk and oak colour visually retained. |
| [20-exterior-rear-backyard-wide.png](images/20-exterior-rear-backyard-wide.png) | Rear ground-right window now tall three-panel with horizontal bars; new matching upper-right window sits within horizontal-oak panel, oak retained around it and original sconce moved left. Basin-side clear window barred at original size; frosted balcony/roof vents remain unbarred. Open balcony railing/laundry/left-end screen, basin/door/pergola, landscaping/paving and dusk framing retained visually. |
| [22-exterior-rear-utility-wide.png](images/22-exterior-rear-utility-wide.png) | Same rear changes shown in original oblique utility camera, using reviewed straight rear as extra consistency input: upper-right three-panel window in oak with sconce left, ground-right tall three-panel, fine horizontal bars on clear windows. Frosted vents/roof vent unbarred; open railing/laundry, left-end screen, bins/logos/car/well/landscaping and dusk scene visually retained. |
| [01-entrance-wide.png](images/01-entrance-wide.png) | Fine horizontal matte-charcoal safety bars added only behind existing clear glass in main3panel entry window and cropped left window. Source window sizes/dividers, solid oak front door, cladding/colour, two woven chairs, coir mat, steps/paving/planting, charcoal curves and warm entry lighting visually retained. |

Rejected candidates and targeted corrections are recorded: distant study drapery removed, invented living back-wall openings rejected, kitchen extra sash divider rejected, and parking house number restored. A connection failure returned no opposite-kitchen image and was retried. All 24 selected outputs are saved directly from built-in imagegen, without local compositing, recolouring, resizing or cropping.

Twenty native canvases retain their exact source size. Four have a one-pixel native dimension difference: overview 1672×941→1671×941, dining 1531×1027→1532×1027, kitchen detail 1495×1052→1494×1053, rear20 1676×938→1677×938. Original full compositions were compared visually. Nominal window dimensions, bar spacing and door clearances are visual intent; generated edits do not guarantee pixel-identical preservation. Assistant review complete; user acceptance pending.

The 10 excluded photographs and every model/drawing file remain unchanged relative to the initial working tree, including existing uncommitted work. No revision folder or duplicate final PNG was added. All original24targets and the frozen palette are recoverable from Git `b09fbd9a80060f678f4de053719e05d907443d28`. Exact user/generation prompts, ordered source roles/hashes, camera references, corrections and final hashes are under `window_pelmet_grill_generation_history` and `window_pelmet_grill_decision` in [the release manifest](.source/image-release.json).

## Rectangular oak slatted screen · 25 October 2026

The four committed living/dining photographs receive one straight rectangular muted-oak divider between the sofa far arm and the near end of the dining table. The user's attached portrait governs the perimeter frame and thin evenly spaced slats. The selected daylight living edit was reviewed first and supplied for all three other views. The central walkway remains open, the dining set is visible through the slats, and the screen stops before the window-side curtain. The wider views show clearance below the ceiling; the dining close-up naturally crops the screen's top. Evening retains blue dusk and warm practical lighting with downlights off.

| Saved image | Screen review |
|---|---|
| [02-living-wide.png](images/02-living-wide.png) | Straight rectangular muted-oak perimeter frame with thin evenly spaced vertical slats added beyond the sofa far arm, between sofa and dining table. Clear gap below ceiling; window curtain remains to the right, dining visible through slats and centre walkway open. Reviewed first as the screen consistency reference. Source stair, TV/basin joinery, furniture, accessories, matte floor and daylight composition visually retained. |
| [02-living-evening.png](images/02-living-evening.png) | Matching rectangular framed oak slatted screen added between sofa and dining table using the reviewed daylight living reference. Warm cane-pendant glow shows through the slats. Blue dusk window, ceiling downlights off, practical lamps, furniture, textiles, decor and evening camera visually retained. |
| [02-ground-floor-overview-wide.png](images/02-ground-floor-overview-wide.png) | Matching rectangular framed oak screen added between the right sofa far arm and near dining-table end, shown from the overview camera. Clear gap below ceiling and open circulation beside the dining chairs. Both sofas, coffee table, stool/books, stair, TV/basin joinery, openings, dining/artwork, curtains and matte floor visually retained. |
| [16-dining-wide.png](images/16-dining-wide.png) | Same rectangular slatted oak screen shown obliquely at the right near end of the table, between table and cropped sofa arm; top naturally falls outside this close framing. Original two wishbone chairs, cushioned bench, vase/branches, smoked bowl, cane pendant, artwork, door/window/curtains and matte floor visually retained. |

The initial daylight candidate was too broad/high and was refined before use. The first overview candidate lacked the ceiling gap and was replaced. The abandoned curved-screen concept was never saved into the project. All four targets were taken from Git `242a0bfd8eee9951a6b15a3d56ab3d515fb926ff`, rather than earlier generated attempts.

Selected native built-in imagegen PNGs are saved directly without local compositing, recolouring, resizing or cropping. Living day/evening and overview retain their source canvas sizes; dining's native output is 1531 × 1027 rather than 1532 × 1027. Source camera and unrelated contents were compared visually. Generated presentations do not guarantee pixel-identical preservation or establish measured joinery dimensions. Assistant review is complete; user acceptance is pending.

The other 30 photographs, both kitchen references, user-selected kitchen opposite, model and drawing files remain unchanged. Exact user/generation prompts, input roles/local hashes, reference handling, rejected attempts and output hashes are under `rectangular_slatted_screen_generation_history` and `rectangular_slatted_screen_decision` in [the release manifest](.source/image-release.json). The original user upload has no exposed filesystem path/hash; its screen style is carried in the reviewed daylight reference.

## Upper front-right timber strip restored · 25 October 2026

[Front exterior](images/19-exterior-front-wide.png) and then [parking exterior](images/21-exterior-south-parking-wide.png) restore only the narrow upper-floor timber strip outside the right side of the curved charcoal balcony frame. Matching BEFORE photographs govern its original extent and horizontal boards; unchanged entrance 01 governs the current honey-oak colour. The strip has its mounted wall light. The roof-level band with downlights remains warm-white, and the parking view’s long south wall remains plain white without timber strips. Existing charcoal hoods/caps, retained oak areas, architecture, site contents and dusk scene are visually retained.

The first parking request lost its connection and returned no generated image; the same request was retried successfully. Both selected native 1678 × 937 PNGs are saved directly without compositing, cropping, resizing or recolouring. Assistant visual comparison is complete; user acceptance is pending. Generated images are illustrative rather than pixel-identical preservation guarantees. Other 32 photographs and all model/drawing files are unchanged.

The supplied temporary BEFORE files match originals already stored in Git `3b151e8962e04d1df4e4c5d1563260546ad7f10e`. Recovery paths and hashes are recorded without adding duplicate images. Current pre-restoration photos are recoverable from the preceding reduction-generation history; they were uncommitted, so their provenance is recorded by generated-file hash/history ID rather than Git HEAD. Exact prompts, three ordered input roles/hashes per run, failed-request record and output hashes are under `exterior_strip_restoration_generation_history` and `exterior_strip_restoration_decision` in [the release manifest](.source/image-release.json). This restoration supersedes the earlier instruction to remove this particular front strip; the white roof band and south wall remain current.

## Reduced front/side timber coverage · 25 October 2026

[Front exterior](images/19-exterior-front-wide.png) replaces the narrow timber strip to the right of the upper curved balcony frame and the lit horizontal band below the rooftop stair room with warm-white render. [South parking exterior](images/21-exterior-south-parking-wide.png) makes the same changes and removes the extra narrow strips along the south wall. Existing wall lights, roof-band downlights, thin charcoal cap and charcoal window hoods are retained.

Oak cladding remains on the entrance/ground-floor-window panel, upper-balcony ceiling and rooftop stair room only; rooftop boards stay vertical. Existing front door/furnishings retain their timber finish. This is a coverage edit, with the source honey-oak appearance retained and unchanged entrance 01 supplied as the colour reference. No global re-tone or post-generation raster adjustment was made. Both selected generated PNGs are copied directly at their original 1678 × 937 canvas sizes.

Assistant review compared source/output geometry, coverage, existing lights and retained timber appearance. Crop-mean RGB diagnostics are recorded for retained timber; small generated pixel differences remain, so this is not pixel-identical colour preservation or a physical material colour specification. User acceptance is pending. Entrance 01, rear 20/rear 22, all other 32 photographs and all model/drawing files are unchanged. No working revision folder or duplicate final image was added.

Exact supplied/generation prompts, two ordered input roles/hashes per run, colour diagnostics and output hashes are under `exterior_timber_reduction_generation_history` and `exterior_timber_reduction_decision` in [the release manifest](.source/image-release.json). Pre-edit photographs are recoverable from Git `3b151e8962e04d1df4e4c5d1563260546ad7f10e`.

## Video-reference furnishings and evening variant · 25 October 2026

**Drawings and model coordinated (25 October 2026).** Only the dining fit-out is scheduled: [fitout-layout.json](../model/src/fitout-layout.json) now specifies light-oak wishbone chairs with paper-cord seats and a dimmable 0.55 m woven cane globe pendant, and records the evening lighting scheme from [02-living-evening.png](images/02-living-evening.png) as a note for the electrical layout. Sheet 03, `dimensions.json` and the 3D model are rebuilt to match. The cushions, throw, walnut stool, mushroom lamps, vases, mirrors and kitchen canister shelf are loose decor and remain photographic staging.

The supplied dining prompt ran first. Its reviewed wishbone chairs, charcoal vase/dried seed-head branches, smoked-glass bowl and cane globe pendant are the explicit consistency input for both living views. The six day photographs receive only the requested styling concept; the optional dusk prompt is included as a separate [evening living image](images/02-living-evening.png), preserving the daylight default.

| Saved image | Visual review |
|---|---|
| [16-dining-wide.png](images/16-dining-wide.png) | Two light muted-oak wishbone chairs with woven paper-cord seats replace upholstered chairs, with cushioned oak bench retained. Tall charcoal vase/dried seed-head branches and low smoked-glass bowl replace fruit bowl. Woven cane globe replaces linen drum. Table, artwork, window/door, matte floor and source camera visually retained. Selected first for living-view consistency. |
| [02-living-wide.png](images/02-living-wide.png) | Dining chairs/centre-piece/cane globe follow the reviewed dining output. Caramel boucle cushion and tan fringed throw added beside existing sage textile; dark walnut three-leg stool with books beside sofa; softly glowing alabaster-look mushroom lamp at TV cabinet/cubby. Source stair/guards/TV joinery/basin, sofa, coffee table, rug, floor lamp, curtains and matte floor visually retained. |
| [02-ground-floor-overview-wide.png](images/02-ground-floor-overview-wide.png) | Same wishbone dining set/centre-piece/cane globe and requested sofa textiles, walnut stool/books and mushroom lamp carried into the source overview. Original stair silhouette, TV/basin joinery/mirror, bedroom opening, sofas, coffee table, rug and matte floor visually retained. |
| [17-front-gallery-wide.png](images/17-front-gallery-wide.png) | Two framed bench prints replaced by one softly asymmetric thin dark-bronze-framed pebble mirror reflecting the gallery slider/light/greenery. Clay-brown earthenware vase with sparse tall branches added beside existing brass lamp. Bench/textiles, desk, oak door, runner, curtain, slider, balcony chair and source camera visually retained. |
| [09-bedroom3-opposite.png](images/09-bedroom3-opposite.png) | Thin black-framed rounded organic mirror added above original floating shelf, reflecting window/ripple curtains; small warm alabaster-look mushroom lamp fits between original vase and books. Corrected candidate retains source shelf extent, vase/dried stems and book positions. Bed/textiles, rug, door, artwork/reading light, wardrobe edge and matte plank floor visually retained. |
| [06-kitchen-wide.png](images/06-kitchen-wide.png) | Two-tier light-oak counter shelf right of sink holds exactly four matching matte ivory canisters with light wood lids, two per tier. Round oak serving board added behind existing cutting board. Current solid hood/filter underside, cupboards/lofts, counters, sink/tap/hob, window/door, runner, plants and matte floor visually retained. |
| [02-living-evening.png](images/02-living-evening.png) | Separate early-evening variant of updated living wide. Existing staged objects and composition retained; window turns blue dusk, ceiling downlights off, warm practical light from cane pendant, floor/mushroom lamps, TV-cabinet glow and basin wall light. Daylight default remains separate. |

The first Bedroom 3 candidate widened the shelf and moved its vase/books. It was rejected; one targeted correction retains the original shelf extent and prop positions. Seven selected PNGs are copied directly from built-in imagegen without compositing, cropping, resizing or other raster edits. Five modified outputs retain source dimensions; dining’s native height is 1027 rather than 1026 pixels. The evening canvas matches the updated living source. Assistant visual comparison is complete; user acceptance is pending. Object dimensions and lighting colour are illustrative, not measured product specifications, and generative editing does not establish pixel-identical preservation.

Six original photographs change, one evening variant is added, and the other 27 original photos remain unchanged. The protected user-selected kitchen opposite, kitchen detail, measured model/drawing files and default selected-wide mapping are unchanged. Six source frames are retained under `.source/materials/video-references/`; no video or working revision folder was created. Exact user/generation prompts, ordered input roles/hashes, the rejected attempt, frame provenance and selected output hashes are under `video_inspired_styling_generation_history` and `video_inspired_styling_decision` in [the release manifest](.source/image-release.json). Pre-edit photographs are recoverable from Git `98eb109a5ea257fd7843f212dd3cc9cd8b2e5593`.

## User-selected original kitchen opposite · 24 October 2026

The user explicitly identified the original generated [kitchen opposite](images/06-kitchen-opposite.png) as the correct image. That exact file is restored byte-for-byte. The later assistant composite, including its fridge door-proportion remapping, is superseded. No new generation, compositing, crop or resize was performed. The current wide-view file and all other photographs/model/drawing files are unchanged in this follow-up.

User acceptance applies to this selected opposite image. Its SHA-256 is `2774bc6e6f0c26f9b96a4ad8890cc55d37180e876a637f4b659c2ab720107864`; provenance and restoration verification are under `kitchen_appliance_user_selection` in [the release manifest](.source/image-release.json). The composite checks in the older section below describe the superseded file and do not apply to the current opposite photo.

## Earlier kitchen appliance composites · 24 October 2026

[Kitchen wide](images/06-kitchen-wide.png) now has a solid matte-charcoal inclined hood in place of the thin sheet-like form. Its rectangular chimney meets the loft; the flat stainless underside shows two baffle-filter panels and two warm round lights. This reviewed composite was the hood reference for [kitchen opposite](images/06-kitchen-opposite.png). The opposite fridge now has brushed-stainless two-door surfaces, a roughly two-thirds upper door, a continuous front/side gap, vertical left-edge bar handles, right-side hinge details, thin gaskets, rounded edges, bottom grille and the retained narrow top ventilation gap. Its size, position and oak housing remain unchanged.

Initial wide imagegen candidates shifted the framing and were not installed. After the assistant explicitly proposed local compositing and the user instructed “continue”, generated appliance parts were composited onto the original photographs. The third wide candidate supplies the hood only; the opposite candidate supplies the hood and frontal fridge details. Door textures were remapped to the existing fridge outline and its front/side split aligned. Tiny local warm-light pools affect only the hob area. Original cameras, canvas dimensions and all pixels outside the appliance/light masks are preserved exactly; these preservation checks apply to the actual final composites, not the rejected full frames.

Both composites were reviewed full size and in enlarged appliance crops. Assistant visual/pixel review passed; final user acceptance is pending. Appliance dimensions/clearances remain the user’s design intent, not measured installation certification. Kitchen detail, matte floors, the other 31 canonical images and all measured model/drawing files are unchanged. No project working-image folder or duplicate final assets were added.

Exact user/generation prompts, the rejected attempts, donor hashes, original-source recovery, complete local compositing script/coordinates and pixel-preservation checks are under `kitchen_appliance_detail_generation_history` and `kitchen_appliance_detail_decision` in [the release manifest](.source/image-release.json). Pre-edit canonical photos are recoverable from Git `bc265a53b66ff7328d581f0dc65ec7525ae5b6c5`.

## Matte stone floors and fine tread grooves · 24 October 2026

The living photograph was edited first and selected after assistant visual review. Its new matte pale warm beige stone-look floor is Image 2 for every subsequent run. The same pre-batch kitchen-wide photograph remains the palette input throughout; unchanged kitchen detail is Image 4. Six other common-area photos follow the living matte floor, and both kitchen photos use a matching soft-matte finish while retaining honed counters. Fine paired grooves are added only to existing stone tread tops. Oak treads, staircase geometry and visible bedroom wood-look flooring are retained.

Nine targets were generated separately, one run each, in the requested order. Review compared each target's existing contents and layout with the candidate. Assistant review is complete; user acceptance is pending. The photographs are illustrative, not pixel-identical measured drawings or verified material performance tests. Eight outputs retain source pixel dimensions; dining is saved at its native 1532 × 1026 instead of 1531 × 1027, a one-pixel export rounding with framing visually retained. No external raster resizing/cropping was applied.

| Updated image | Visible review |
|---|---|
| [02-living-wide.png](images/02-living-wide.png) | Selected first: pale warm beige matte stone-look floor with fine joints, reduced veining and diffuse sunlight; furniture/window reflections and glossy glare removed. Fine paired grooves added on visible stone tread tops. Stair geometry/guards/handrail, TV/basin joinery, dining set, sofa, rug and bedroom doorway visually retained. |
| [02-ground-floor-overview-wide.png](images/02-ground-floor-overview-wide.png) | Floor matched to the selected living matte finish. Fine grooves visible at stone stair nosings; upper oak treads retained. Existing stair silhouette, railings, TV/basin/mirror, dining set, sofas and bedroom planks through doorway visually retained. |
| [16-dining-wide.png](images/16-dining-wide.png) | Dining floor now reads matte without the previous bright window/furniture reflections, matching the living material. Two near-side chairs, cushioned bench, table, artwork, linen pendant, window and door visually retained. Native imagegen export is 1532 x 1026 rather than source 1531 x 1027; no external resize or crop was applied. |
| [03-stair-tv-wide.png](images/03-stair-tv-wide.png) | Under-cabinet light now falls diffusely on matte stone-look floor, without a mirrored LED band. Fine paired grooves on lower stone steps; upper oak tread caps retained. TV, cabinets, basin/mirror, sofa crop and bedroom wood-look floor visually retained. |
| [04-storage-wide.png](images/04-storage-wide.png) | Foreground floor matched to living matte stone, reducing marble-like veining and reflected cabinet glow. Fine grooves on cropped stone steps; oak treads retained. TV, joinery, vase, basin/mirror, lighting and bedroom doorway visually retained. |
| [05-wash-wide.png](images/05-wash-wide.png) | Small visible common-area floor changed to low-variation matte stone, with diffuse light. Bedroom planks remain beyond their threshold. Honed basin counter, vanity, mirror/sconce, TV crop, door and bed view visually retained; tiny oak stair crop left unchanged. |
| [10-passage-wide.png](images/10-passage-wide.png) | Passage stone floor matched to the living matte appearance, without the prior bright reflective band. Fine paired grooves added to visible stone treads. Stair/guard geometry, oak rails, picture/light and distant study benches/chairs/machines/window visually retained. |
| [06-kitchen-wide.png](images/06-kitchen-wide.png) | Kitchen floor now has pale sandy soft-matte stone-look tiles, low mineral variation and diffuse sun patches without cabinet/window reflections or glare streaks. Honed counters/backsplash, cabinetry, lofts, slanted hood, hob, sink, door/window and cotton runner visually retained. |
| [06-kitchen-opposite.png](images/06-kitchen-opposite.png) | Reverse kitchen floor matched to pale sandy soft-matte stone, reducing veining and reflected fridge/window glare while keeping diffuse sunlight. Honed counters, hob/hood, oak storage/ivory lofts, open bay, fridge/housing, straight wall and runner visually retained. |

The other 24 canonical images, including kitchen detail, all bedrooms, study photographs, front/rear galleries, bathrooms, balcony and terrace, are unchanged. All model/drawing files are unchanged. The existing board and image inventory use current final hashes; no project working-image folder or duplicate final images were added. Pre-edit photographs are recoverable from Git `2ff86b6c42e8a8a0d527b9bcec18c0e9a81abe04`. Exact supplied/generation prompts, input roles/hashes, living-reference selection and final hashes are under `common_stone_matte_floor_generation_history` and `common_stone_matte_floor_decision` in [the release manifest](.source/image-release.json).

## Matte bedroom plank floors and doorway transitions · 24 October 2026

Five named bedroom photographs now follow the user-supplied floor-only prompts, using unchanged Bedroom 1 wide as Image 2 and kitchen wide/detail as Images 3/4. The finish is pale natural oak/honey-beige matte porcelain wood-look planks with fine grain, narrow joints and a one-third stagger; nominal 200 × 1200 mm is design intent rather than a measured image claim. Glossy floor glare is reduced while soft daylight remains. Cream skirting, original camera/framing, cupboards and recessed pulls, peg rails, beds, curtains, furniture and other room contents are visually retained.

| Updated photograph | Floor/continuity review |
|---|---|
| [09-bedroom3-opposite.png](images/09-bedroom3-opposite.png) | Bedroom floor now has pale honey-beige natural-oak wood-look planks with fine grain, narrow joints and a matte surface without glossy glare. Clay/cream bed, rug, floating shelf/vase/books, door, window, curtains and wardrobe edge visually retained. |
| [09-bedroom3-detail.png](images/09-bedroom3-detail.png) | Small bedroom floor area below the L wardrobe converted from stone to light natural-oak wood-look planks with a matte fine-grained finish. Narrow doorway beyond retains sandy stone. Original wardrobe close-up camera, oak main doors, ivory lofts, recessed pulls, right-angle corner and curtain retained. Initial wrong-camera output was rejected and never installed. |
| [08-bedroom2-opposite.png](images/08-bedroom2-opposite.png) | Existing bedroom plank direction retained, with a paler, less saturated matte oak finish and reduced reflective glare. Planks stop at the bedroom threshold; passage retains sandy stone. Wardrobe, peg rail/shirt, bed, curtains, open entry door and distant tailoring view visually retained. |
| [07-bedroom1-opposite.png](images/07-bedroom1-opposite.png) | Bedroom floor matched to the light natural-oak matte reference, with soft diffuse sunlight. A slim flush transition separates bedroom planks from large pale sandy stone tiles in the passage and distant rooms. Wardrobe, wall peg rail/shirt, bed, curtains, doors and original camera visually retained. |
| [08-bedroom2-detail.png](images/08-bedroom2-detail.png) | Only the small visible floor area receives light natural-oak matte wood-look planks; bed/headboard, olive throw, white linen, rug, bedside cabinet/books/plant, black lamp and artwork visually retained. |

Each target was generated separately. Four needed one run; Bedroom 3 detail's first candidate incorrectly copied the floor-reference camera and was rejected. One target-identity correction restored the wardrobe close-up before saving. No rejected output was installed. Assistant visual review is complete; user acceptance is pending. Generative editing does not guarantee pixel-identical preservation.

Only the five named photos change; the other 28 canonical images, three input references and all model/drawing files remain unchanged. The existing review board is updated in place with hash-versioned links. No working revision directory or extra project image copies were added. Exact user/generation prompts, all four ordered input roles/hashes, both detail attempts and final hashes are under `bedroom_matte_floor_generation_history` and `bedroom_matte_floor_decision` in [the release manifest](.source/image-release.json). Pre-edit photographs are recoverable from Git `be81f684cedb0eeca83906b6707e6122b0386bdf`.

## Drawings and model coordinated to these images · R20 · 23 October 2026

The built-in joinery, fixtures, finishes and fixed exterior elements in the accepted 23 October photographs are now carried into [the complete house plans](../drawings/compact-v4/Hensal_Complete_House_Plans.pdf) and the 3D model. They come from one shared source, [fitout-layout.json](../model/src/fitout-layout.json), plus the existing storage and under-stair layouts:

- oak wardrobe doors with ivory lofts;
- kitchen oak uppers, loft bridge, hood, 350 mm pantry and fridge housing;
- ensuite vanities, niches, drains and floors;
- the under-stair under-counter basin, oak-framed mirror and sconce, with the stair-soffit strip removed;
- the dining table, two chairs and bench, and the coffee table;
- the terrace pergola, bench, raised guard and planters;
- the drying-balcony louvre screen;
- one honey-oak exterior timber, an oak front door, a charcoal rear door and warm pavers.

The plans' exterior concept image is now a front/rear composite of `19-exterior-front-wide.png` and `20-exterior-rear-backyard-wide.png`.

Artwork, rugs, lamps, curtains, plants, peg rails, the Bedroom 3 shelf and accessories remain photographic staging and are not drawn. The 23 October entry below, which says the measured files are unchanged, records the state before this coordination. No image in this folder was changed by R20.

## Study right-wall bench layout · 23 October 2026

[10-study-wide.png](images/10-study-wide.png) now replaces the projecting industrial-machine table and rear table with one continuous oak waterfall workbench against the right wall. White and charcoal domestic machines, two task lamps, a window-end thread-cone stand and two curved-rail oak chairs occupy that side; the centre aisle and floor below the window are clear. The left desk and surrounding room features are visually retained. This supersedes the earlier wide-study bench-layout retention instruction.

The first candidate introduced extra worktop items; a targeted cleanup removed them before saving. Assistant visual review is complete; user acceptance is pending. Generated dimensions remain approximate. Only this photograph changes; the other 32 canonical images and model/drawing files are unchanged. Pre-edit inputs are recoverable from Git `2f2626d0a8fa010a10d48fa15e93c6972200f137`. Exact user and generation prompts, five input roles/hashes, both attempts and final hash are under `study_right_wall_bench_generation_history` in [the release manifest](.source/image-release.json). The [review board](STYLE_REFERENCE.html#library) uses the new hash version.

## Detail refinements and corrected consistency review · 23 October 2026

Seven specifically named images are revised after the user identified remaining mismatches. The preceding wide-study photo still had its old chairs and angled thread rack; it now uses the storage view's curved-rail chairs and pegboard. The dining pendant and wider/lower artwork have a clear bare-wall gap. The living view now has two long-side chairs and one cushioned bench, without end chairs, while its pendant position is retained. The overview basin mirror has one uninterrupted glass sheet and a matte black tap. Three exterior views use moderated oak tones guided by the unchanged entrance and rear-utility references.

Review checked the visible details rather than relying only on changed hashes. The first front recolour incorrectly turned rooftop boards horizontal and was corrected before canonical replacement. The living candidate initially left a far-end chair back and needed one targeted removal. Both attempts are retained in the prompt audit. Assistant visual comparison is complete; user acceptance remains pending. Generative images are illustrative rather than pixel-identical or dimensionally certified.

Only these seven images change in this pass; the other 26 photographs, model and drawing files remain unchanged. Pre-edit photographs are recoverable from Git `8750ad3eabc89ab882fb1164d1a6a4e3d49e80ff`. The [review board](STYLE_REFERENCE.html#library) now versions image URLs by hash to refresh changed PNGs. Exact user prompts, all generation/correction prompts, input roles/hashes and final hashes are under `house_detail_refinement_generation_history` and `house_detail_refinement_decision` in [the release manifest](.source/image-release.json). Earlier records below describe prior versions and are superseded for these details.

| Updated image | Visible change checked |
|---|---|
| [20-exterior-rear-backyard-wide.png](images/20-exterior-rear-backyard-wide.png) | Timber recoloured to a softer, less orange warm oak using the rear-utility and entrance views; open railing, laundry and short-end louvres retained. |
| [19-exterior-front-wide.png](images/19-exterior-front-wide.png) | Timber panels moderated toward the entrance/rear-utility oak references. Original vertical rooftop boarding restored after candidate review; source furniture and facade retained. |
| [21-exterior-south-parking-wide.png](images/21-exterior-south-parking-wide.png) | Moderate warm oak coordinated across rooftop, parapet, balcony soffit, front panels and side strips while retaining existing board directions. |
| [10-study-wide.png](images/10-study-wide.png) | Both visible chairs now match storage: curved continuous top rails, slender spindles, splayed legs and solid oak seats. Left wall now has the matching oak thread-spool pegboard. Other study elements retained. |
| [16-dining-wide.png](images/16-dining-wide.png) | Wider, lower 100 × 50 cm landscape abstract and slightly raised drum pendant, with a visible bare-wall gap and no overlap. |
| [02-living-wide.png](images/02-living-wide.png) | Near-end and far-end dining chairs removed; two left-long-side chairs and the cushioned window-side oak bench remain. Living-view pendant stays in place. |
| [02-ground-floor-overview-wide.png](images/02-ground-floor-overview-wide.png) | Single uninterrupted mirror glass in one thin oak frame, centred charcoal sconce and matte black tap. Staircase and other overview details retained. |

## Consistency follow-up · 23 October 2026

Twelve photographs are updated in the requested dependency order using built-in imagegen. The study storage photograph establishes the corrected chair, shelf and thread-rack design; the wide study, passage and distant master-bedroom view follow it. The rear balconies restore their open long railings from the supplied pre-edit originals, with louvres confined to the left short end. All four exterior views use warmer honey-oak/light-teak timber. The dining artwork is now landscape and fully inside the frame. The overview follows the corrected dining/living fixtures and two-chair-plus-bench arrangement. The optional living pendant correction is included; the wardrobe close-up now uses the shorter recessed pulls.

The other 21 current photographs, including both kitchen references, are unchanged from the start of this follow-up. Model and drawing files are unchanged. No project working-image folder was added. Earlier 23 October records below describe the preceding image versions and are superseded for these twelve files.

Assistant visual review is complete; user acceptance is pending. Generated dimensions and placement remain approximate, and visual review does not establish pixel-identical geometry. Exact user prompts, every generation/correction prompt, input roles and hashes, prior-image recovery paths and final hashes are under `house_consistency_followup_generation_history` and `house_consistency_followup_decision` in [the release manifest](.source/image-release.json).

[Open the updated review board](STYLE_REFERENCE.html#library).

| Updated image | Changes |
|---|---|
| [10-study-storage.png](images/10-study-storage.png) | Three matching curved-back solid oak chairs; two lidded oatmeal linen boxes on each of four shelves; left-wall thread-spool rack. Window, blind, benches, machines and lamps retained. |
| [22-exterior-rear-utility-wide.png](images/22-exterior-rear-utility-wide.png) | Open long charcoal balcony railing restored from the supplied pre-edit original; louvres confined to the left short end, with garments partly visible. Warm honey-oak timber across rear cladding, soffit and rooftop boards. |
| [20-exterior-rear-backyard-wide.png](images/20-exterior-rear-backyard-wide.png) | Matching open long railing, narrow left short-end louvres and partly visible drying garments; consistent warm honey-oak cladding, soffit and rooftop boards. |
| [19-exterior-front-wide.png](images/19-exterior-front-wide.png) | Consistent warm natural honey-oak/light-teak timber and two woven upper-balcony armchairs with a round charcoal table; source front architecture and sitout retained. |
| [21-exterior-south-parking-wide.png](images/21-exterior-south-parking-wide.png) | Parking angle coordinated with warm oak timber and woven upper-balcony chairs/charcoal table; source gate, numerals, car and paving retained. |
| [10-study-wide.png](images/10-study-wide.png) | Three-pane black-framed window with visible palms and half-raised Roman blind, waterfall left desk and exactly two oatmeal linen boxes per shelf. Existing chairs and right benches retained. |
| [10-passage-wide.png](images/10-passage-wide.png) | Only the distant tailoring room updated to waterfall oak benches, curved-back oak chairs, linen boxes and task lamps; foreground passage and stair retained. |
| [08-bedroom2-opposite.png](images/08-bedroom2-opposite.png) | Only the distant tailoring view updated to an oak waterfall bench, black sewing machine, charcoal lamp, curved-back oak chair and linen boxes. Bedroom and passage railing retained. |
| [16-dining-wide.png](images/16-dining-wide.png) | Landscape 90 × 60 cm oatmeal/sage/clay abstract lowered fully inside the camera frame; pendant, table, two near-side chairs and tucked cushioned bench retained. |
| [02-living-wide.png](images/02-living-wide.png) | Optional correction applied: existing linen drum pendant lowered and centred over the dining table. Other living furnishings and source composition retained. |
| [02-ground-floor-overview-wide.png](images/02-ground-floor-overview-wide.png) | Drum pendant and landscape abstract coordinated with dining, wider oak-framed basin mirror and under-counter basin; two room-side chairs and a cushioned window-side bench, with no end chairs. Source staircase retained. |
| [09-bedroom3-detail.png](images/09-bedroom3-detail.png) | Short recessed charcoal edge pulls coordinated with the wide wardrobe view, retaining oak main doors, ivory lofts, door divisions and the 90-degree corner. |

## Coordinated house finish edits · 23 October 2026

All 29 specifically requested photographs now use the built-in imagegen edits listed below. The source photographs govern each camera and architectural composition. The pre-edit kitchen wide and unchanged kitchen detail govern materials; completed same-room views provide fixture consistency. Newer instructions replace the earlier tree-style bedroom stands with wall peg rails in the named views.

The kitchen detail, Bedroom 1 detail, master wide and master detail are unchanged. All measured model/drawing files remain unchanged. Pre-edit photographs are recoverable from Git `7f2136ec45715d62b453b395612474c332264c2d`; no working image folder was added to the project.

Assistant visual review is complete; user acceptance is pending. These are generated photographic presentations, with approximate dimensions and placement, rather than pixel-identical or measured images. Small hardware and texture details may vary between angles. The dining artwork extends above the existing camera crop at its requested high mounting position.

Exact prompts for every generation and correction, input roles/hashes, source-camera authority and final output hashes are under `house_finish_generation_history` and `house_finish_decision` in [the release manifest](.source/image-release.json). Open the [updated visual board](STYLE_REFERENCE.html#library) to review every image at full size.

| Edited image | Visible changes |
|---|---|
| [01-entrance-wide.png](images/01-entrance-wide.png) | Muted oak/greyed teak cladding and door, warmer pavers and larger coir mat. |
| [02-living-wide.png](images/02-living-wide.png) | Oak-framed basin mirror with charcoal downlight, under-counter basin, closed lower cubby, larger oatmeal rug, round coffee table, floor lamp, open sheers and drum dining pendant; four-chair and bench arrangement. |
| [02-ground-floor-overview-wide.png](images/02-ground-floor-overview-wide.png) | Coordinated basin and cubby, larger rug and round coffee table, open sheers and dining bench; original pendant and source stair presentation retained. |
| [03-stair-tv-wide.png](images/03-stair-tv-wide.png) | Plain oak-framed mirror, charcoal downlight, under-counter basin, closed lower left cubby and single vase above; stair LED and towel ring removed. |
| [04-storage-wide.png](images/04-storage-wide.png) | Coordinated TV/basin joinery close-up with closed lower cubby, framed mirror and downlight; under-cabinet glow retained. |
| [05-wash-wide.png](images/05-wash-wide.png) | Framed mirror and charcoal downlight, clean slab counter and under-counter basin; towel ring and stair LED removed. |
| [16-dining-wide.png](images/16-dining-wide.png) | Two near-side chairs and tucked upholstered bench, linen drum pendant, large abstract art mounted high and cropped at the existing upper frame, and open sheer curtains. |
| [06-kitchen-wide.png](images/06-kitchen-wide.png) | Slim inclined charcoal hood and oatmeal cotton runner with fine charcoal edge stripe. |
| [06-kitchen-opposite.png](images/06-kitchen-opposite.png) | Matching inclined hood and runner, oak fridge enclosure, shallow full-height end-wall storage and clear central aisle; fridge-top plant removed. |
| [07-bedroom1-wide.png](images/07-bedroom1-wide.png) | Oak main wardrobe doors, ivory loft doors and recessed charcoal pulls; existing door divisions, bed, curtains and plank floor retained. |
| [07-bedroom1-opposite.png](images/07-bedroom1-opposite.png) | Oak main wardrobe doors and ivory lofts, recessed pulls, wall peg rail with linen shirt and ivory sliding-track pelmet. |
| [08-bedroom2-opposite.png](images/08-bedroom2-opposite.png) | Oak main wardrobe doors and ivory lofts, recessed pulls, wall peg rail with linen shirt and ivory sliding-track pelmet; source passage sightline retained. |
| [09-bedroom3-wide.png](images/09-bedroom3-wide.png) | Oak main doors on both wardrobe legs, ivory lofts, recessed pulls and three-peg wall rail with linen shirt; L corner retained. |
| [09-bedroom3-detail.png](images/09-bedroom3-detail.png) | Oak main wardrobe doors, ivory lofts and recessed pulls in the retained 90-degree corner. |
| [09-bedroom3-opposite.png](images/09-bedroom3-opposite.png) | Floating oak shelf with one stoneware vase, dried stems and two linen-covered books; slim recessed wardrobe-edge pull. |
| [10-study-wide.png](images/10-study-wide.png) | Three task lamps, three lidded linen boxes on each shelf and solid oak chair seats; source machines, benches and Roman blind retained. |
| [10-study-storage.png](images/10-study-storage.png) | Oak waterfall bench sides and solid oak chairs, linen boxes and a task lamp at each machine. |
| [10-passage-wide.png](images/10-passage-wide.png) | One large oak-framed oatmeal/sage/clay abstract with charcoal picture light; source staircase and distant study retained. |
| [17-front-gallery-wide.png](images/17-front-gallery-wide.png) | Two larger oak-framed oatmeal/sage botanical and abstract prints above the existing bench. |
| [11-bathroom1-wide.png](images/11-bathroom1-wide.png) | Stone counter with under-counter basin, mirror cabinet lit beneath, stoneware counter set, tiled niche with three amber bottles, large-format floor and waffle mat. |
| [12-bathroom2-wide.png](images/12-bathroom2-wide.png) | Coordinated stone counter/basin, mirror cabinet, stoneware counter set, tiled niche, large-format floor and waffle mat. |
| [13-bathroom3-wide.png](images/13-bathroom3-wide.png) | Coordinated stone counter/basin, mirror cabinet, stoneware counter set, tiled niche, large-format floor and waffle mat; both source windows retained. |
| [14-balcony-wide.png](images/14-balcony-wide.png) | Woven chairs angled toward palm view with charcoal side table between them, on an oatmeal outdoor rug. |
| [15-terrace-wide.png](images/15-terrace-wide.png) | Charcoal pergola with bamboo shade, ivory masonry bench with seat cushions, outdoor rug, three textured planters, festoon lights, paler oak stair timber and sandy terrace floor. |
| [18-rear-gallery-wide.png](images/18-rear-gallery-wide.png) | Muted oak soffit and vertical oak-toned aluminium laundry screen at the drying zone. |
| [19-exterior-front-wide.png](images/19-exterior-front-wide.png) | Muted oak/greyed teak cladding and front door, woven sitout chairs, no hanging balcony planters and warmer paving. |
| [21-exterior-south-parking-wide.png](images/21-exterior-south-parking-wide.png) | Parking angle coordinated with edited entrance/front finishes, woven sitout chairs and no hanging balcony planters. |
| [20-exterior-rear-backyard-wide.png](images/20-exterior-rear-backyard-wide.png) | Muted cladding and soffits with vertical laundry-screen louvres; original subdued sky restored after review. |
| [22-exterior-rear-utility-wide.png](images/22-exterior-rear-utility-wide.png) | Muted cladding and soffits with vertical laundry-screen louvres, retaining the utility yard and existing text. |

## Ceiling-height curtains and compact wooden dress stands · 18 October 2026

Bedroom 1 remains the ceiling-level curtain reference. The master [wide](images/08-bedroom2-wide.png) and [opposite](images/08-bedroom2-opposite.png), and Bedroom 3 [wide](images/09-bedroom3-wide.png) and [opposite](images/09-bedroom3-opposite.png), now extend the oatmeal ripple-fold headers to the actual ceiling datum. In views cropped below the ceiling, fabric continues through the upper image edge. The difference was a generated mounting offset, not a window-height requirement; the common model clear ceiling is 2850 mm. Window openings, frames and sills retain their positions.

One compact muted-oak wooden dress stand is added in [Bedroom 1 opposite](images/07-bedroom1-opposite.png), [master opposite](images/08-bedroom2-opposite.png) and [Bedroom 3 wide](images/09-bedroom3-wide.png). The user's uploaded reference inspires the staggered tree-like uprights, short hooks, two small round trays and round plinth. Bedroom 1/master use the narrow entry-to-wardrobe niche; Bedroom 3 uses a slimmer stand on the short headboard-wall strip beside the open entry leaf and existing bedside unit. Its lower section is naturally occluded. A lightweight neutral shirt and folded cloth keep staging compact. Other views do not gain duplicate stands simply to make the object visible.

Five canonical photographs are replaced; Bedroom 1 wide and all three detail closeups remain unchanged. Existing beds, bedside furniture, wardrobe profiles, doors, circulation geometry, floor finishes and camera crops are visually retained. These are illustrative furniture envelopes, not selected products or measured furniture installation drawings. Model and drawing files, other rooms and the removed video remain unchanged. No working revision folder was created.

Bedroom desks are withdrawn at the user's request; active desk-study links are removed. The PDF was already absent when this revision began. Historical feasibility calculations remain in the release audit.

Exact built-in imagegen prompts, input roles/hashes, camera/geometry authority, source-attachment interpretation and output hashes are under `bedroom_ceiling_valet_generation_history` and `bedroom_ceiling_valet_decision` in [the release manifest](.source/image-release.json). Pre-edit photographs are recoverable from Git commit `4f84d7672b40f0154d5cb9d7fa9c54504421f9d1`. Assistant visual review passed; user acceptance of the finished edits is pending.

## Earlier ripple curtain pass · 18 October 2026

Roman blinds are replaced by warm oatmeal, floor-length ripple-fold curtains on discreet ceiling tracks in [Bedroom 1 wide](images/07-bedroom1-wide.png), [Bedroom 1 opposite](images/07-bedroom1-opposite.png), [master wide](images/08-bedroom2-wide.png), [master opposite](images/08-bedroom2-opposite.png), [Bedroom 3 wide](images/09-bedroom3-wide.png), [Bedroom 3 detail](images/09-bedroom3-detail.png) and [Bedroom 3 opposite](images/09-bedroom3-opposite.png). Curtains are drawn open for daylight, with compact stacks clear of wardrobe faces and the master's balcony door. Cameras, openings, beds, fitted storage, floor finishes and furniture positions are retained. Bedroom 1/master bed-detail closeups have no visible window treatment and remain unchanged. The distant study Roman blind through the master doorway is outside this bedroom-only change and is retained.

Exact built-in imagegen prompts, input roles/hashes and final hashes are under `bedroom_ripple_curtain_generation_history` in [the release manifest](.source/image-release.json). Pre-edit photos are recoverable from Git commit `401c9d111305d55e16daba61279c5158708f0b49`. Assistant visual review passed; user acceptance is pending. No working revision folder was added, and the removed video remains absent.

The earlier master/Bedroom 3 desk feasibility proposal is withdrawn. No desk, chair or wardrobe reallocation was implemented; historical measurements and assumptions remain under `bedroom_desk_feasibility` in the release manifest.

## Continuous kitchen upper storage and chimney · 17 October 2026

The latest finish pass changes the main upper doors to the same muted natural oak as the lower cupboards across all three kitchen views. The topmost loft row and window-side bridge remain creamy ivory; cupboard divisions, chimney and all existing room/fixture positions are retained. Exact material-edit prompts and hashes are under `kitchen_oak_upper_generation_history` in [the release manifest](.source/image-release.json). The preceding photographs are recoverable from Git commit `93a0161bebf167e76c9af4e5224eac8f4e3d5ad2`. Assistant visual review passed; user acceptance of the new finish is pending. The video, its timing/source manifest and rebuild script were removed at the user's request, along with their active links.

[Kitchen wide](images/06-kitchen-wide.png), [kitchen opposite](images/06-kitchen-opposite.png) and [kitchen detail](images/06-kitchen-detail.png) now show one coordinated upper-storage concept inspired by the user's attached reference. Matte solid ivory loft cupboards connect the end-wall groups around the upper window-side perimeter and continue above the fridge. Deeper main cupboards remain on the solid end walls; the sink-side open bay becomes closed storage. A compact charcoal metal chimney with a stainless underside sits above the existing two-burner hob and appears consistently from both wide cameras; it is outside the sink close-up. Glazing remains behind the added appliance and high-level joinery.

The existing camera compositions, door, sink, counter/base joinery, hob location, window sill/mullions, fridge, straight right wall, floor/runner and original oak/ivory/stone palette are retained. This is a photographic concept revision; the measured plans/model and duct route are unchanged. Exact built-in imagegen prompts, source roles/hashes, attachment role and final hashes are consolidated under `kitchen_continuous_upper_chimney_generation_history` in [the release manifest](.source/image-release.json). Pre-edit photographs are recoverable from Git commit `8d67d35350c2824be497e1104d13ca9a9c8c195d`. Assistant visual review passed; user acceptance is pending. No working revision folder was created.

## Kitchen plan correction · 12 October 2026

[Kitchen wide](images/06-kitchen-wide.png) and [kitchen detail](images/06-kitchen-detail.png) were explicitly accepted by the user and remain unchanged in this follow-up. [Kitchen opposite](images/06-kitchen-opposite.png) faces south: the visible end is a solid wall, the east/window hob counter continues along the left to that wall, and the southwest fridge is on the right against the west wall. After the user found the first cupboards too small, the end-wall unit was enlarged in width and height: three taller ivory main doors, a full row of four closed loft cupboards near the ceiling, one narrow open oak display bay and soft concealed task lighting. The design uses the reference's finishes while providing more closed storage. Countertop clearance, window and fridge aisle remain clear, and all other room elements retain their positions. This storage design is shown in the presentation; the drawing/model files are unchanged. The northwest door and north sink return remain behind this camera, matching their positions in the accepted wide photograph and on page 3 of [the complete house plans](../drawings/compact-v4/Hensal_Complete_House_Plans.pdf). The earlier west-facing opposite image, with a door on the visible end wall and fridge at back-left, was rejected by the user.

The right/west fridge wall and skirting remain straight, as drawn on PDF page 3. The wide and detail retain user acceptance and are unchanged. The kitchen working folder was removed at the user's request; exact built-in imagegen prompts, source roles/hashes, PDF crop recipe, camera audit and final hashes, including the cupboard addition, are consolidated in [the release manifest](.source/image-release.json). Original style inputs remain recoverable from Git commit `12e352ed27b39eb4b067b05daf43ecc3e3e2a4ca`; generated intermediates remain outside the project. Assistant visual review passed for the cupboard addition; user acceptance of this latest edit is pending. These photographs are illustrative. 

## Bedroom 1 camera and rear window · 9 October 2026

[Bedroom 1 wide](images/07-bedroom1-wide.png) uses a level entrance-side camera showing the bed, wardrobe and two perpendicular windows together. The user requested a better angle following the other bedroom wide views and chose to enlarge the actual rear opening. It is now 1200 × 1200 mm, sill +1.00 m and head +2.20 m; the side window remains 1400 × 1200 mm. The shared drawing schedule governs the PDF, rear elevation and model. Bed orientation, fitted storage, plank flooring and floor areas are retained.

[Rear backyard](images/20-exterior-rear-backyard-wide.png) and [rear utility](images/22-exterior-rear-utility-wide.png) carry the same local window enlargement. The native Bedroom 1 camera guide was `.source/geometry/07-bedroom1-wide.png` (removed 24 Dec 2026; in Git at `36b21a4`); the source photographs, including the preceding floor reference, are recoverable from `abe0fd7`. Exact built-in imagegen prompts, input roles/hashes and reviews are under `bedroom1_window_camera_generation_history` in [the release manifest](.source/image-release.json). Assistant visual review passed; user acceptance of the new photographs is pending. The rear exterior photographs remain in the image library. The other 30 canonical room images are unchanged from `abe0fd7`.

## Bedroom flooring · 8 October 2026

[Bedroom 1 wide](images/07-bedroom1-wide.png) is the user's selected reference for light oak wood-look plank flooring. [Bedroom 1 opposite](images/07-bedroom1-opposite.png), [Bedroom 2 opposite](images/08-bedroom2-opposite.png) and [Bedroom 3 wide](images/09-bedroom3-wide.png) now match its pale tone, fine grain, narrow seams and staggered plank ends. The bedroom finish stops at the entry threshold; stone floors beyond the doors are retained. Existing wardrobe/loft designs, the 90° Bedroom 3 corner, rugs, cream skirting and doorway sightlines are preserved.

These are localized built-in imagegen finish edits. Exact prompts, source roles/hashes, retained geometry authority and reviews are under `bedroom_floor_generation_history` in [the release manifest](.source/image-release.json). Assistant visual review passed; user acceptance of the new floor photographs is pending. The reference and other 29 canonical images, measured model/drawing files and areas are unchanged from `00d26d1`; that commit retains the preceding three photos.

## Bedroom / bathroom wall corner · 8 October 2026

The user accepted the straight living wall and rear passage, then selected [ground-floor overview](images/02-ground-floor-overview-wide.png) as the reference for staircase steps/upper support and the six-seater dining set. [Living room](images/02-living-wide.png) now uses that continuous inclined stair-support profile, oak/charcoal railing, rectangular oak table and six matching chairs, while retaining the accepted frontage, route and camera. The overview itself is unchanged. Exact prompt and source roles/hashes are under `living_fixture_generation_history` in [the release manifest](.source/image-release.json). The native guide remains the frontage/camera reference; the stair and furniture appearance follows the explicit photographic preference. Assistant visual review passed; user acceptance of this fixture edit is pending.

[Living room](images/02-living-wide.png) is rebuilt from a current-model camera facing the bedroom/ensuite frontage squarely. Its doorway, ceiling junction and skirting now read horizontally along one flat wall. At the bathroom corner, a narrow perpendicular return leads into the 1.165 m clear rear route, which runs 2.25 m to the work-area door. The view through that door shows the covered utility-room wall. The original kitchen palette remains the finish reference.

The user rejected the earlier living edits for tilted frontage and incorrect rear-route positioning. Those rejected photographs and the prior oblique camera remain recoverable from `92f83e5` and `7b52dc7`; their feedback is recorded in the release manifest. This replacement uses the native model as the photographic base instead of retaining the rejected image composition. The measured stair/header, TV/basin bay and furnishings are seen from the new camera. [Ground-floor overview](images/02-ground-floor-overview-wide.png) is unchanged in this follow-up.

The measured plan/model already contained this orthogonal L-shaped boundary, so dimensions and gross area remain unchanged. The new living geometry/camera view was `.source/geometry/02-living-wide.png` (removed 24 Dec 2026; in Git at `36b21a4`), with numerical verification that its front wall projects horizontally. The overview geometry view remains a footprint reference for its earlier photograph. Exact built-in imagegen prompts, input roles/hashes, camera records, user feedback and output hashes are under `wall_corner_generation_history` in [the release manifest](.source/image-release.json). The projection verification applies to the native model guide; the finished photo remains illustrative. The user accepted this wall/passage; that preceding photograph is recoverable from `9c3f2f8`. At that release, the other 32 canonical room images retained their `9c3f2f8` hashes; the later bedroom floor edits are recorded above.

## Open stair passage and corrected views · R19

The first-floor stair-side partition is open below the retained 2550–2850 mm overhead band. Guards occupy the former wall band, keeping the 900 mm design passage clear. Actual stair treads, landings, main frame and roof enclosure retain their geometry; the gross total remains **1365.28 sq ft**.

| Image | Correction |
|---|---|
| [Study / storage](images/10-study-storage.png) | Removed the partition nib that looked like a pillar; left sewing bench is unobstructed |
| [Passage](images/10-passage-wide.png) | Previous photographic staircase/railings retained at user request; corrected distant tailoring room |
| [Bedroom 2 / opposite](images/08-bedroom2-opposite.png) | Doorway looks down the actual passage with stair guards and the distant study |

These are built-in imagegen presentations reviewed with the actual model camera exports (removed 24 Dec 2026; in Git at `36b21a4`). The passage keeps the earlier photographic staircase appearance at the user’s request; its stair silhouette is illustrative. Measured stair geometry remains in the PDF/model. The original kitchen wide/detail remain the finish references. Exact prompts, input roles/hashes, camera records and final hashes are in [the release manifest](.source/image-release.json). Assistant visual review is complete; user acceptance of the new photographs is pending. The other 30 canonical room images retain their dev-baseline hashes. Earlier R18 entries below describe the retained storage design; R19 supersedes its study and master doorway photographs.

[Stair/passage layout](../model/src/stair-passage-layout.json) governs the measured opening and guards. Support, guard loads, fixings and rail connections require engineering coordination. Superseded R18 photographs and geometry are recoverable from commit `65c5704`; no bulky working revision folder is needed.

## Bedroom and shared storage design · R18

Six views were revised or added on 8 October 2026. All cupboards stop at 2500 mm, with 400 mm storage lofts above the 2100 mm main units and open space above. Cosmetic ceiling bands are removed. Bedroom 3 has a connected 90° L carcass without a solid corner filler; its wide camera now shows both perpendicular door faces.

| Image | Role |
|---|---|
| `images/07-bedroom1-opposite.png` | Bedroom 1 fitted wardrobe, loft and closed storage bed |
| `images/08-bedroom2-opposite.png` | Master fitted wardrobe; retained common passage view |
| `images/09-bedroom3-wide.png` | Corrected right-angle L corner and lofts |
| `images/09-bedroom3-detail.png` | Closed paired-door corner detail |
| `images/09-bedroom3-opposite.png` | Local ivory finish update to the visible wardrobe edge |
| `images/10-study-storage.png` | Revised open family/tailoring room with side linen cabinet |

The measured model governs geometry. Finished photos use built-in imagegen with the original kitchen wide/detail as explicit style references. The opposite Bedroom 3 view is a limited finish edit to its existing composition. Assistant visual review is complete; user acceptance of these finished views is pending. The study/stair partition is removed below the retained beam. The 750 × 450 mm cabinet is tucked beside the tailoring benches, keeping the stair connection open. The kitchen references and tailoring-room wide view retain their baseline hashes; the R19 passage/view corrections above are recorded separately.

- [Canonical image and release manifest](.source/image-release.json): exact prompts, input roles/hashes, current image hashes and historical camera/source records.
- [Measured storage layout](../model/src/storage-layout.json) and [stair/TV/basin layout](../model/src/under-stair-layout.json): authoritative geometry used by model and drawings.
- [Live style reference board](STYLE_REFERENCE.html).

Duplicate review pages and bulky working candidates were removed at the user's request. Historical source images remain recoverable from Git commit `0333b6d`.

Loft capacity is 1.210 m³ gross external volume before panels/hardware. Bed capacity is 1.415 m³ nominal panel-lined cavity before lift mechanisms/dividers. Supplier details must establish usable capacity, hinges, corner access, fixings and ventilation. Floor area remains 1365.28 sq ft including the roof enclosure.

## Earlier living / stair / storage presentation · R14

The three canonical files were revised on 15 September 2026 to follow the original kitchen photographs’ muted oak, creamy ivory, pale stone and natural photographic lighting.

| Image | Role |
|---|---|
| `images/02-living-wide.png` | View from the approved living-room camera |
| `images/03-stair-tv-wide.png` | Closer stair, TV cabinet, shelves and separate basin composition |
| `images/04-storage-wide.png` | Tight view of the low cabinet, backing and open shelves |

All three are reference-guided generated presentations made with the built-in image-generation tool. Their original direct R14 renders are retained in `.source/style-revision-2026-09-15/geometry/` as the layout and camera references. The unchanged model governs measured geometry; visual comparison of the generated images does not certify pixel-exact dimensions.

The user requested the house’s original photographic style. Assistant visual review is complete; user approval of these finished images is pending. Superseded review-page screenshots and the redundant R14 review notes were removed during cleanup.

- [Visual style board](STYLE_REFERENCE.html)
- [Style rules and reusable brief](STYLE_REFERENCE.md)
- [Exact generation prompts](.source/style-revision-2026-09-15/prompts.json)
- [Output hashes and unchanged-source audit](.source/style-revision-2026-09-15/audit.json)

The other room images and all model source files were left unchanged. `.source/image-inventory.json` and `.source/image-release.json` record the new image hashes and review status. `.source/selected-wide.json` was removed on 24 December 2026 (in Git at `36b21a4`).

## Bedroom doorway correction · 8 October 2026

The grey strip in the master-bedroom entrance came from a conceptual landing-support mesh extending across the door. Its footprint now ends at the stair landing edge x = 2.05 on both floors; the main frame, treads and areas are unchanged. The corrected master photograph uses the unobstructed current-model sightline. End bearing and reinforcement remain a structural-design coordination item. Exact edit prompt and source hashes are in the release manifest; user acceptance of the finished image remains pending.
