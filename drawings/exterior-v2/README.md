# Exterior v2: "Laterite and lime"

19 Dec 2026. The new exterior on the unchanged R20 floor plans. **The owner chose this design on 19 Dec 2026**, after first rejecting it and seeing rounds 2 and 3, with one change: no tiled roof on the stair room. It now has a flat floating slab with teak-tone fins below it, and the rest "seems okay for now". v1 (`drawings/compact-v4`) stays. On 19 Dec 2026 the owner said they need both versions and will most likely go with v1, so v2 must never overwrite v1 files. Nothing in v1, the 3D model or `interiors/images` was changed.

The pictures of the rejected ideas (two other first-round directions, rounds 2 and 3, and the unused stair-room tops) were deleted on 19 Dec 2026 at the owner's request. Their prompts are still in `.source/`.

**Second owner review, 19 Dec 2026.** On the front picture the owner asked for the glass balcony rail and the well, and rejected the hollow-block pillar on the right. They also saw that the side path looked far wider than the 1.00 m in the plan. So the planter and all the terracotta blocks on the house are gone. A plain lime wall now closes the north side of the sit-out and balcony. Two follow-on changes are the agent's, not yet confirmed by the owner: the rear north screens became teak-tone fins, and the road wall came down from 1.05 m to 0.80 m so the well shows.

**Hollow block screen, chosen by the owner on 19 Dec 2026** after comparing pictures with and without it. A 0.60 m wide wall of small 0.12 m terracotta blocks faces the road at the slab edges on both floors, as in concept A, with the closed side wall still behind it. It replaces the bare front edge of that wall. The rejected version was 0.40 m wide with two large blocks and read as a pillar. Seen from the road the openings are 2.15 m; the floors stay 2.53 m. The entrance steps stop at the screen's plinth, so they are 2.15 m wide instead of 2.40 m.

## What changes

| Part | v1 | v2 |
|---|---|---|
| Front | Curved charcoal frames, charcoal walls, oak panel | Two straight 150 mm slab edges, 0.60 m deep, lime render above, laterite cladding below |
| Study window | Frame around it | Square lime box, 0.30 m deep, with four teak-tone fins |
| Balcony | Glass rail, 2.35 m clear | Clear glass rail 1.20 m high with a teak-tone handrail, 2.53 m clear, pots behind it |
| North side, front | Charcoal screen, oak pier | 0.60 m screen of small terracotta blocks at the slab edges, closed lime wall behind it, lined in teak-tone boards |
| North side, rear | Solid corner below, oak louvres above | Upright teak-tone fins on both floors |
| Roof | +7.40 m screens, oak stair room, +9.00 m cap | One lime parapet at +7.55 m; flat +9.00 m stair-room slab reaching 0.45 m out, teak-tone fins on its walls |
| Rear | Curved frame, oak panel | Straight eave, lime render, laterite around the ground window |
| Garden | Charcoal-bordered pavers | Granite cobbles with grass joints, 0.80 m road wall with a jaali band, one frangipani, the well in the north-east corner |

Rooms, walls, openings, stairs, areas, setbacks, charcoal sashes and grills stay the same.

## Files

| Path | What it is |
|---|---|
| `Hensal_Exterior_V2_Plans.pdf` | The 14-sheet A3 set |
| `sheets/` | The same sheets as PNGs |
| `images/` | The four v2 exterior pictures used in the set |
| `concepts/A-laterite-lime.png` | The first picture of the chosen design, still with the rejected tiled roof |
| `dimensions.json` | The v2 dimensions, with the unchanged R20 figures beside them |
| `.source/make_v2_plans.py` | Builds the set. It imports the v1 sheet code, so the floor plans have one source |
| `.source/concept_jobs.py`, `view_jobs.py`, `roof_jobs.py`, `true_view_jobs.py`, `hollow_wall_jobs.py` | The exact image prompts. `true_view_jobs.py` made the present rear pictures; `hollow_wall_jobs.py` finished the two front ones |
| `.source/guides/views/` | Renders of the v2 exterior on the real house model, one per picture |
| `../../model/src/exterior-v2.js` | Puts the v2 exterior on the finished house model. The explorer uses it for its New look button, and the picture guides use it too |
| `.source/codex_image.py` | Runs one prompt through the Codex CLI in its own folder |
| `../../model/src/exterior-v2.json` | **The only source of v2 exterior geometry.** The v2 model should read it too |

Rebuild with `/usr/bin/python3 .source/make_v2_plans.py`. Add `--guides` to refresh the elevation crops used as picture references.

The build stops if v2 moves an opening, leaves less than 2.50 m for the car bay, or drops a guard below 1.10 m.

## Pictures start from the 3D model

19 Dec 2026: the owner found the rear corner picture wrong. The drying balcony had no door and almost no depth. The plan has a 1.22 m deep balcony with the master's 0.85 m door in its side wall (y = 8.60 to 9.45). The v1 photograph 22 has the same fault, and all the pictures made from v1 photographs were also squashed: the 1.50 x 1.90 m study window looked almost square.

So v1 photographs are no longer used for geometry. For any exterior picture:

1. In `model/`, run `node scripts/exterior-v2-guides.mjs`. Add a camera there for a new view.
2. Give Codex the render as the geometry reference and an earlier picture for finishes only.
3. Compare the result with the render side by side: door, balcony depth, window panels, jaali widths, steps and vents.

## Image generation

- The free Gemini key has no image quota (`limit: 0` on all four image models, 19 Dec 2026). `generate_v2.py` works with a paid key, read from `GEMINI_API_KEY`.
- Codex made these pictures. The default model in its config was refused for this ChatGPT account, so `codex_image.py` asks for `gpt-6.1-sol`. Set `CODEX_MODEL` to change it.

## Next steps

1. **Owner review** of the remade pictures and the PDF.
2. **v2 3D model.** Add a v1/v2 exterior switch to `house.js`, reading `exterior-v2.json`. `exterior-v2.js` already builds the whole skin; it needs the switch, proper materials and tests. Test the car bay, north path, guards and stair headroom. Check the result against sheets 06 and 13.
3. **Photographs.** Save v2 versions beside the v1 ones, never over them. Only pictures that show the outside need redoing: 01, 14, 15 (three views), 17, 18, 19, 20, 21 and 22. Use flat renders of the v2 model as placement guides. The other interior pictures stay.

## For the engineer and the permit

- The glass rail and its base fixing, the terracotta screen at the slab edges and the thin wall behind it, the 0.45 m stair-room slab overhang, the 1.10 m masonry parapet, the stone cladding and the fin screens are new loads.
- Check the 0.60 m slab and side-wall projections, and the 0.30 m stair-room slab overhang above the car strip against the permit. The height is +9.00 m, as in v1.
- The well is drawn 0.50 m from the north boundary, as in v1, but sheet 02 quotes a 1.2 m minimum from boundaries. Settle its position before digging.
- The stair headroom issue on the ground flight is the same as in v1.
