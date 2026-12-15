# Budget upgrade prompt — ensuite accent walls

Prepared 15 December 2026. Paste the prompt below into Codex. It edits only the three ensuite photographs. Every other room is already finished, so leave it unchanged.

## Why only the bathrooms

The other rooms already have what makes an interior look premium on a budget. They use one restrained palette of oak, ivory, sand and charcoal. The windows have oak pelmets with ripple curtains. Practical lighting is warm and layered. Each bedroom has its own two-tone accent colour, and there is a slatted screen, framed art and good textiles. Adding more there would cost money without lifting the look, and most "luxury" additions such as marble, fluting, gold trim or cove ceilings would break the house's own style rules.

The three ensuites (`11`, `12`, `13`) are the exception. They are nearly identical: large beige tile on every wall, a beige woven mat and beige towels. They look like a generic budget hotel rather than the rest of this house. Each one is a small room, so one tiled wall in each is a small purchase.

## Prompt

> Read `interiors/AGENTS.md` and `interiors/STYLE_REFERENCE.md` first and follow their workflow. This is a budget upgrade of three photographs only: `images/11-bathroom1-wide.png`, `images/12-bathroom2-wide.png` and `images/13-bathroom3-wide.png`. Do not change any other image, model or drawing file.
>
> **Goal.** Give each ensuite a premium feel through one small accent wall and two cheap soft-furnishing swaps. Each bathroom picks up the accent colour of the bedroom it serves, so the suites read as designed pairs.
>
> **Inputs, in order, for each edit.**
> 1. The bathroom photograph being edited. It governs the camera, room, fixture positions and everything not named below.
> 2. `images/06-kitchen-wide.png` and `images/06-kitchen-detail.png` for palette, material response and photographic realism.
> 3. The paired bedroom's two-tone view, as the accent colour reference only: `images/07-bedroom1-wide-v2.png` (muted grey-sage) for bathroom 1, `images/08-bedroom2-wide-v2.png` (soft olive-grey) for bathroom 2, `images/09-bedroom3-wide-v2.png` (dusty clay) for bathroom 3.
> 4. For bathrooms 2 and 3: the finished, reviewed bathroom 1 as a consistency reference for tile size, joint, sheen and towel and mat styling.
>
> Generate bathroom 1 first. Review it, then use it for the other two.
>
> **Change only these three things.**
> 1. **Shower back wall.** Retile only the end wall inside the glass shower zone, the wall that holds the high frosted window and the recessed niche, from floor to ceiling. Use small-format glazed ceramic in a handmade, zellige-look finish: nominal 6.5 × 20 cm, laid in a vertical stack bond. Include gentle tone variation and a soft satin glaze that catches the light without mirror glare. Use fine grout matched to the tile colour. The colour is a muted, slightly lighter version of the paired bedroom's paint: grey-sage for bathroom 1, olive-grey for bathroom 2, dusty clay for bathroom 3. Line the inside of the niche with the same tile. Keep the niche's size and position and the three amber bottles. Finish the tile edge where it meets the side walls with a slim brushed-charcoal or tile-matched trim. Keep the frosted window's size, position and charcoal frame exactly.
> 2. **Bath mat.** Replace the beige woven mat with a slatted natural-oak or teak duckboard mat of the same footprint and position, with visible gaps and soft contact shadows.
> 3. **Towels.** Restyle the two visible hanging towels as soft waffle-weave cotton. One stays oatmeal and one is in the bathroom's accent colour. Keep the hooks and hanging positions.
>
> **Keep everything else exactly as it is.** That includes the flush oak surface-sliding door with its charcoal flush pull, never hinged. Also keep the frameless glass shower screen and slim charcoal profile, the linear drain, shower mixer, head and hand spray, the close-coupled WC, the floating oak vanity with its pale honed top and under-counter basin, the black tap, and the mirror cabinet with its soft under-glow. Keep the soap and toothbrush tray, the ceiling downlight, the pale stone floor and the beige large-format tile on every other wall. Preserve the room's proportions and the time of day. Add no new fixtures, lights, shelves, plants, niches, windows or decor.
>
> **Avoid.** Saturated or bright colour, glossy mirror-like tile, white grout lines, terrazzo, marble, mosaic, metallic or gold accents, patterned tile, accent tile on more than the one wall, a wider shower, orange wood, plastic surfaces, labels or watermarks.
>
> **Review before saving.** Compare each candidate with its source photograph for door, glass, window, niche, WC, vanity, mirror and drain positions. Compare it with the kitchen references for realism and with the paired bedroom view for colour family. The three bathrooms should look like one design in three colours. Keep each image's original canvas size.
>
> **Record-keeping, per AGENTS.md.** Save the exact prompts, ordered input roles and hashes, and final hashes under a new `ensuite_accent_wall_generation_history` entry in `.source/image-release.json`. Add a dated entry to `IMAGE_REVIEW.md` and to the Governing references in `STYLE_REFERENCE.md`. Update the bathroom rows in the room-by-room continuity table to mention the accent wall. Mark the result as assistant-reviewed, with user acceptance pending.

## Notes for buying and building

- **Quantity.** Each shower back wall is about 0.9 m wide by the room height, roughly 2 m² of tile, plus the niche. Allow 10–15 % extra for cuts. Small-format tile costs more per m² and more to lay than large format, but the area is small.
- **Cheaper version.** If the budget is tight, tile only the niche interior and a band about 1.2 m high around it in the accent tile. Keep the large-format beige tile above it.
- **Why ceramic.** Zellige-look ceramic gives the handmade look for a fraction of the price of real zellige. It is also more even in thickness, so it is easier to waterproof and grout.
- **Samples.** Get physical samples next to the bedroom paint swatches before buying. The colour names here are visual intent, not product codes.
- **Duckboard mat.** Choose teak, or oak sealed for wet use, and lift it to dry. It is a mat on the floor, not a fixed installation.
