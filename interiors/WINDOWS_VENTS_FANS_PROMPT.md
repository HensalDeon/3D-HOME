# Stair windows, ensuite vents and exhaust fans: Codex prompt

On 16 December 2026 the model and drawings changed in three ways. This prompt brings the six affected photographs in line with them. Paste everything below the line into Codex.

What changed in the design:

1. **South-wall stair windows.** At their old position, 4.10 m back from the front, the stair flight ran across the inside of the glass on both floors. Both windows now sit 2.35 m back, stacked one above the other, over clear floor at the front end of the stair. Each is 0.80 × 1.20 m under a charcoal hood.
2. **Ensuite 1 window.** It is now the same 0.65 × 0.50 m high frosted vent as the two first-floor ensuites, directly below Ensuite 2's vent. Its sill is +1.65 m and its head +2.15 m, level with the rear door head.
3. **Exhaust fans.** Every ensuite gets a 200 mm exhaust fan set into its vent. Ensuite 3's fan is in its north side vent, so the moist air goes out to the side path and not onto the drying balcony.

---

> Read `interiors/AGENTS.md` and `interiors/STYLE_REFERENCE.md` first and follow their workflow. Update six photographs so they match the current model: `images/21-exterior-south-parking-wide.png`, `images/20-exterior-rear-backyard-wide.png`, `images/22-exterior-rear-utility-wide.png`, `images/11-bathroom1-wide.png`, `images/12-bathroom2-wide.png` and `images/13-bathroom3-wide.png`. Do not change any other image, the model or the drawings. The model facts are in `.source/geometry/windows-vents-fans-2026-12-16/audit.json`.
>
> **Rules for every edit.** Each photograph is the camera, lighting and time-of-day authority for its own edit. Keep the canvas size, framing, sky, planting, people-free staging and every element not named below. The geometry references in `.source/geometry/windows-vents-fans-2026-12-16/` are flat model renders with approximate cameras. Use them only for position and proportion, never for colour or style, and never save one as a photograph.
>
> **Order.**
> 1. 21.
> 2. 20 and 22 together; the two rear views must agree.
> 3. 11.
> 4. 12 and 13, after 11 has been reviewed.
>
> ### 1. `21-exterior-south-parking-wide.png` (south wall and north path)
>
> Inputs, in order:
> 1. The photograph itself.
> 2. `.source/geometry/windows-vents-fans-2026-12-16/21-exterior-south-parking-wide.png` as the window position and proportion guide.
> 3. Unchanged `images/19-exterior-front-wide.png` as the reference for the north path paving and stones.
> 4. Unchanged `images/01-entrance-wide.png` for exterior oak, charcoal and render colour.
>
> **South wall (the long white wall facing the parking bay).** It has exactly two windows, one on each floor, stacked directly above each other. Their outer edge is about 2.35 m back from the front corner of the house, so they sit in the front quarter of the wall, behind the charcoal front frame.
> - **Size and shape.** Each is a portrait window about 0.80 m wide by 1.20 m tall (2 : 3), with slim charcoal frames, two vertical panels and the horizontal charcoal safety-grill bars used on the other clear windows.
> - **Height.** The ground-floor window's sill is about 1.45 m above the paving and its head is level with the head of the front ground-floor windows. The upper window repeats it exactly one storey higher.
> - **Hood.** Over each window is a slim matte charcoal hood. It projects about 0.30 m from the wall, is about 0.20 m wider than the window, and has short side cheeks, in the same style as the hoods already in the photograph.
> - **Keep the wall otherwise unchanged.** No other windows, timber strips or vents on this wall; plain warm-white render as now.
>
> **North path (right side, inside the north gate).** Replace the lawn patch and grey pavers inside the north gate with the treatment from photograph 19: large irregular sand-grey split-stone stepping slabs, set at walking stride in dark grey river pebbles, with low tropical planting along the boundary wall. Keep the stone-clad well, its tap, the gate, the "23 09" post and the front entry path exactly as they are.
>
> **Keep unchanged.** The car, the ribbon drive, the herringbone apron, the front facade and its oak, the balcony, the boundary walls, the lane on the left and the dusk sky.
>
> ### 2. `20-exterior-rear-backyard-wide.png` and `22-exterior-rear-utility-wide.png` (rear wall)
>
> Inputs, in order:
> 1. The photograph itself.
> 2. `.source/geometry/windows-vents-fans-2026-12-16/20-exterior-rear-backyard-wide.png` as the vent position guide.
> 3. Unchanged `images/01-entrance-wide.png` for exterior colour.
> 4. For 22: the reviewed new 20 as the consistency reference.
>
> **Ground floor.** The barred window to the right of the charcoal rear door, above the wash counter, becomes a small high frosted vent about 0.65 m wide by 0.50 m tall.
> - **Position.** Its top is level with the top of the rear door. It sits directly below the right-hand of the two small upper-floor vents.
> - **Finish.** Slim charcoal frame, frosted glass, no grill bars.
> - **Fan cowl.** Centred in it is a slim charcoal louvred exhaust-fan cowl, about 0.25 m square.
> - **Wall below.** Fill the area under the vent with the same render as the surrounding wall. Keep the wash counter, tap, basin and anything on the counter.
>
> **Upper floor.** Add the same small charcoal louvred fan cowl, centred, in the right-hand of the two small frosted vents. The left-hand vent stays plain frosted glass.
>
> **Keep unchanged.** Everything else, including the lawn, stepping stones, compost bins, pit, car, drying balcony and laundry, tall bedroom windows, oak panels, wall lights and sky. In 22, keep the oblique camera and make the vents and cowls match 20.
>
> ### 3. `11-bathroom1-wide.png` (Ensuite 1)
>
> Inputs, in order:
> 1. The photograph itself.
> 2. `.source/geometry/windows-vents-fans-2026-12-16/11-bathroom1-wide.png` as the vent position guide.
> 3. Unchanged `images/06-kitchen-wide.png` and `images/06-kitchen-detail.png` as palette and realism references.
>
> **Back wall above the shower.**
> - **Vent.** Replace the large window with a small high frosted vent about 0.65 m wide by 0.50 m tall. Its sill is about 1.65 m and its top about 2.15 m above the floor, so it sits level with the shower head and well below the ceiling. It is centred on the shower. Slim matte black frame, frosted glass, no bars.
> - **Fan.** Set a round white 200 mm exhaust fan, with a fine circular grille, in the centre of the frosted glass.
> - **Shower wall.** Continue the green vertical stack-bond tiles up to the vent, with tidy tile cuts around it.
> - **Fittings.** The shower head stays just to the left of the vent, and the niche stays below.
>
> **Keep unchanged.** The camera, door, towels, WC, glass screen, vanity, mirror cabinet, duckboard mat and lighting.
>
> ### 4. `12-bathroom2-wide.png` and `13-bathroom3-wide.png` (Ensuites 2 and 3)
>
> Inputs, in order:
> 1. The photograph itself.
> 2. The reviewed new `images/11-bathroom1-wide.png` as the reference for the fan design.
> 3. The two kitchen photographs as palette references.
>
> **12:** add the same round white 200 mm exhaust fan in the centre of the frosted glass of the high vent above the shower.
>
> **13:** add it in the frosted glass of the small side vent on the right-hand wall, above the vanity, and not in the vent above the shower. Show the fan in the mirror reflection only where that vent already reflects.
>
> **Keep unchanged.** Vent sizes, tiles, fittings, accent colours and camera.
>
> ### Avoid
>
> - Square or industrial fans, visible cables, or fans outside the glass.
> - Bars on frosted vents, extra windows on the south wall, or hoods on other walls.
> - Changing the wall colour or the oak tone.
> - Moving the car or the planting other than on the north path.
> - Any change to a photo not listed here.
>
> ### Review before saving
>
> **21:**
> - Exactly two south-wall windows, stacked, in the front quarter of the wall.
> - Portrait 0.80 × 1.20 proportion, with bars and charcoal hoods.
> - North path matches 19.
>
> **20 and 22:**
> - The ground vent is small, high, frosted and directly below the right-hand upper vent.
> - Fan cowls appear in both of those vents and nowhere else.
>
> **11:**
> - Small high vent with a centred round fan.
> - Niche and shower head kept.
>
> **12 and 13:** one fan each, with 13's in the side vent.
>
> Compare each candidate with its source photo and geometry reference. If one fails, retry it from its unchanged source photo.
>
> ### Record-keeping, per AGENTS.md
>
> - **Release manifest.** Save the exact prompts, the ordered input roles and hashes, the geometry references and their hashes, and the final hashes under a new `windows_vents_fans_generation_history` entry in `.source/image-release.json`.
> - **Inventory.** Update `.source/image-inventory.json`.
> - **Review pages.** Add a dated entry to `IMAGE_REVIEW.md` and to the governing references in `STYLE_REFERENCE.md`, noting the south-wall stair windows, matched ensuite vents and exhaust fans.
> - **Status.** Mark the result as assistant-reviewed, with user acceptance pending.
