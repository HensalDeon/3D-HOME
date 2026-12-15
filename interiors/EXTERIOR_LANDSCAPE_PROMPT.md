# Exterior landscape upgrade: budget plan and Codex prompt

Prepared 15 December 2026. Part 1 is the plan for the house owner. Part 2 is the prompt to paste into Codex to update the exterior photographs.

## Part 1: what to change and why

The building itself already looks premium: charcoal frames, oak panels and warm wall lights. The weak part is the ground around it.

- **Front and south drive:** the multi-colour cobble interlock pavers look dated and busy.
- **Boundary walls:** long, blank and white.
- **Planting:** generic, dotted about with no repeated pattern.
- **Rear garden:** wall-to-wall grey glossy tiles. They look like indoor tiles, get hot in the sun and are slippery in the monsoon.

The house is not built yet, so most of these upgrades are a choice of material at the same or lower cost, not extra work.

### The plot (from sheet 02)

| Zone | Clear width | Use |
|---|---|---|
| Front yard (east) | 3.0 m | Gate, drive apron, entry path to the sit-out steps |
| South strip | 2.63 m | Car bay and side access to the rear |
| North walkway | 1.0 m | Must stay clear to walk. Well at the front end, septic tank at the rear end |
| Rear garden (west) | 4.03 m | The rear work area opens onto it |

### Recommendations, cheapest first

1. **One paver colour instead of a mix (same cost or less).** Use one warm-grey or charcoal concrete paver everywhere: rectangular 200 × 100 mm, 80 mm thick for the drive and 60 mm for footpaths. Lay the drive in herringbone and the footpaths in running bond, with two rows of charcoal pavers as a border. Plain grey blocks are the cheapest grade, and coloured blocks cost more. The premium look comes from one colour and a crisp border, not from the block.
2. **Ribbon drive on the south strip (less paving).** Instead of paving the whole 2.63 m strip, lay two 0.65 m wheel tracks in the same paver. Fill the 0.85 m between them with dark river pebbles over a weed membrane, plus a pebble margin of about 0.24 m beside each wall. That cuts the paved area by roughly a third, lets monsoon rain soak in, and looks deliberate. Keep the first 3 m behind the gate fully paved so the car can turn in.
3. **Pebble drip strips along the house (stops stains).** A 300–450 mm strip of dark grey river pebbles, held by a slim edging, along the house walls wherever rain drips from the projections. It stops mud splashing onto the white render in the monsoon. Grey or black pebbles, because white pebbles look dirty within a season.
4. **Irregular stepping stones on the north walkway (the uneven tiles you asked about).** Lay large irregular natural stone slabs as stepping stones in dark pebbles, about 500–700 mm across, with a split or flamed finish so they aren't slippery. Grey granite offcuts are cheapest; Kota or Tandur in a warm sand tone are an alternative. Space them at a walking stride, about 600 mm centre to centre. Along the boundary wall, add a 250–300 mm bed of shade plants (see 6), so 0.7 m of clear walking width remains. Keep the septic tank lid and the well surround free of planting.
5. **Rear garden: a work pad, not wall-to-wall tile.** Pave only a 2.0 m pad outside the rear work door. Use the drive paver or a matte anti-slip outdoor tile (R11), not a glossy one. Make the rest lawn, using a low-maintenance turf from a local nursery, with a pebble-and-stepping-stone path to the bins. Lawn and gravel generally cost less than tiling. Check them with your quotes.
6. **A short, repeated plant list (the "designer" look comes from repetition).** Choose four or five species and repeat them, instead of many different ones:
   - **Sunny front beds and the front planter:** one frangipani (Plumeria) as the feature tree, Bird of Paradise or a dwarf heliconia for height, foxtail agave or snake plant (Sansevieria) as sculptural accents, and Rhoeo (Tradescantia spathacea) as the low groundcover.
   - **North walkway (shade):** lady palm (Rhapis excelsa) as a narrow green screen along the wall, with philodendron 'Xanadu' and ferns at its foot.
   - **Edges everywhere:** a single line of mondo grass (Ophiopogon) along the bed and pebble edges.
   - Confirm sun and shade needs with a local nursery. Heliconia in particular wants sun.
7. **Laterite edging (local and cheap).** Use cut laterite blocks for the low edges of the planting beds and the lawn. It's a local material, it weathers to a soft red-brown that suits the oak tones, and it softens all that white wall.
8. **Light the plants, not the walls (low cost, big effect at night).** Two or three warm 2700–3000 K spike uplights on the feature plants cast leaf shadows across the white boundary walls. Add low step or path lights along the north walkway. Solar spike lights are the cheapest version.
9. **Optional: a percolation pit.** Your plot size appears to be exempt from mandatory rainwater harvesting under the 2020 relaxation, but a simple gravel pit at the low corner of the rear garden helps the yard drain in the monsoon. Confirm the rule with the panchayat.

**Skip these, because they cost more than they give:** vertical green walls (they need irrigation and upkeep), artificial grass (hot in Kerala sun), stone cladding on the boundary walls, and water features.

Prices: concrete interlock in Kerala is roughly ₹60–85/sq ft laid for walkways and ₹75–105/sq ft for drives, based on a vendor guide. Treat those figures as a benchmark and get two or three local quotes before buying.

## Part 2: Codex prompt

> Read `interiors/AGENTS.md` and `interiors/STYLE_REFERENCE.md` first and follow their workflow. Update the hardscape and planting in five exterior photographs: `images/19-exterior-front-wide.png`, `images/21-exterior-south-parking-wide.png`, `images/20-exterior-rear-backyard-wide.png`, `images/22-exterior-rear-utility-wide.png` and `images/01-entrance-wide.png`. Do not change the building, any interior photograph, the model or the drawings.
>
> **Inputs, in order, for each edit.**
> 1. The photograph being edited. It is the camera, building, sky, lighting and time-of-day authority.
> 2. Unchanged `images/01-entrance-wide.png` as the reference for exterior oak, charcoal and render colour. Do not re-tone the building.
> 3. For every image after the first: the reviewed new `19-exterior-front-wide.png` as the consistency reference for paver colour, pattern, border, pebbles, stones and plant species.
>
> **Order.** Generate `19-exterior-front-wide.png` first and review it before using it as a reference. Then do 21, then 01, then 20 and 22 together: the two rear views must agree with each other.
>
> **Change only the ground and planting.**
> 1. **Pavers.** Replace every multi-colour cobble interlock with one warm mid-grey rectangular concrete paver, about 200 × 100 mm, matte, with fine sand joints. Lay the drive apron behind the gate in herringbone and the footpaths in running bond. Finish every paved edge with a two-row charcoal paver border. Keep the street footpath outside the boundary unchanged.
> 2. **South strip (21, and its glimpse in 19 and 22).** From about 3 m behind the gate to the rear, the drive becomes a ribbon drive: two 0.65 m paver wheel tracks with charcoal borders. Between them is a 0.85 m band of dark grey river pebbles, with a narrow pebble margin beside each wall. The car stays where it is, with its wheels on the tracks.
> 3. **Drip strips.** Add a 300–450 mm band of dark grey river pebbles, with a slim charcoal steel edge, along the base of the house walls where visible, between the render and the paving or planting.
> 4. **North walkway (right side of 19, visible in 20 and 22).** Replace the existing slabs with large irregular natural stone stepping slabs in a warm sand-grey with a split, non-slip surface, about 500–700 mm across. Space them at walking stride and set them in dark grey pebbles. Add a narrow bed of lady palms along the boundary wall, with philodendron and ferns at their foot. Keep the stone-clad well, its tap and its surround exactly as they are, and leave the walkway visibly clear to walk.
> 5. **Front planting (19, 21, 01).** Keep the white planter walls with their charcoal caps and the existing frangipani tree. Replant the beds with a short, repeated palette: one or two Bird of Paradise or dwarf heliconia for height, a few foxtail agaves or snake plants as sculptural accents, and Rhoeo as a dense low purple-green groundcover. Edge the beds with mondo grass. Add two or three small warm spike uplights in the beds, casting soft leaf shadows on the white walls. Keep the existing wall lights.
> 6. **Rear garden (20 and 22, which must match).** Remove the wall-to-wall grey glossy tiles. Pave only a pad about 2 m deep outside the rear work-area door, in the same grey paver with a charcoal border, matte. Make the rest of the rear yard a neat green lawn, edged with low cut laterite blocks in a soft red-brown. Lead a stepping-stone path in pebbles from the pad to the compost bins. Keep the compost bins with their stand, the slatted screen behind them, the brick-clad grilled pit and the inspection covers in their current positions, but make them consistent between the two views. Plant along the boundary walls with the same palette as the front.
>
> **Keep everything else exactly as it is.** That covers the building, facade, windows, doors, lights, balcony furniture, roof, boundary walls and their charcoal caps, gates, house number, car, neighbouring houses, trees in the background, sky, dusk light and canvas size.
>
> **Avoid.** Multi-colour or patterned pavers, white pebbles, glossy tiles, artificial-looking grass, vertical green walls, fountains, statues, new structures, stone cladding on walls, extra lights on the building, overgrown or messy planting, plants that block the north walkway, and any change to the facade colour.
>
> **Review before saving.** For each candidate, check the following:
> - One paver colour everywhere, with a charcoal border.
> - The ribbon drive on the south strip.
> - Pebble drip strips at the house base.
> - Irregular stepping stones on a walkable north path, with the well unchanged.
> - The rear lawn with its work pad, identical in 20 and 22.
> - The building unchanged against the source photograph.
> - All five photographs agree with each other.
>
> **Record-keeping, per AGENTS.md.** Save the exact prompts, the ordered input roles and hashes, and the final hashes under a new `exterior_landscape_generation_history` entry in `.source/image-release.json`, and update `.source/image-inventory.json`. Add a dated entry to `IMAGE_REVIEW.md` and to the Governing references in `STYLE_REFERENCE.md`. The palette table gains an outdoor row: one warm-grey paver with a charcoal border, dark grey river pebbles, and sand-grey irregular stone steps. Mark the result as assistant-reviewed, with user acceptance pending.
