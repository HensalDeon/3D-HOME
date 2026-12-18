# Slim rear charcoal frame: Codex prompt

On 18 December 2026 the owner compared the rear charcoal frame in photograph 20 with the older October picture and preferred the October one: a slim band, soft curves and light oak underneath. The model and drawings now have that shape. This prompt brings the two rear photographs in line. Paste everything below the line into Codex.

---

> Read `interiors/AGENTS.md` and `interiors/STYLE_REFERENCE.md` first and follow their workflow. Do the two steps below in order. Do not change any other image, the model or the drawings. All guides are in `interiors/.source/geometry/rear-frame-slim-2026-12-18/`, with the model facts in `audit.json`.
>
> **The task.** Replace the thick charcoal frame on the first floor with the slim, softly curved one shown in `october-frame-shape.png`. This is a visible redesign of the frame, not a small trim. If the result still looks like the present frame, it has failed.
>
> **Rules for both steps.** The photograph itself is the authority for camera, canvas size, framing, light, sky, materials and every element not named. `october-frame-shape.png` is the authority for the **shape of the frame only**: its thickness, curves and oak underside. Do not copy anything else from it, above all not its blank wall: the tall bedroom window stays. The other guides are flat model renders for shape and position, never for colour or style. Never save a guide as a photograph.
>
> ### Four changes to the frame
>
> | Part | In the photograph now | Change it to |
> |---|---|---|
> | Thickness of the front face | Thick, and thickest down the right leg | Slim and **exactly the same** along the top, round both curves and down the leg: about 1/32 of the width of the house, as in the October picture and the front frames of photograph 19 |
> | Left end | A heavy hook: the band turns down and a square block hangs below the curve, almost touching the left vent | A **short, soft curl**. The band sweeps round and ends where the curve ends. No straight piece and no block hang below it. Clear wall shows between the curl and the vent |
> | Right corner | A tight, small-radius corner | A **wide, soft quarter curve**, inside and outside edges parallel |
> | Underside over the drying balcony | Dark charcoal | **Light honey-oak boards**, running from the back wall out to just behind the slim front edge, with the two warm downlights in them |
>
> Also:
>
> - **Depth.** The frame still projects 0.60 m from the wall as a sunshade. Over the oak wall and window, the underside and the inner side of the leg stay charcoal and read as darker, separate, narrow faces. They must not merge with the front face into one wide black slab.
> - **Top edge.** It stays at its present height. The band gets slimmer from below.
> - **Right leg.** It stands 0.15 m in from the corner of the house. The oak boards continue behind it to the corner. It never hangs past the corner as a separate block.
> - **Oak wall.** The boards rise right up to the underside of the band, with no white strip between them.
>
> ### Step 1. Edit `images/20-exterior-rear-backyard-wide.png`
>
> Inputs, in order:
> 1. The photograph.
> 2. `october-frame-shape.png`: the shape to copy.
> 3. `rear-frame-straight-on.png`: the same shape on the present house, with the bedroom window.
> 4. `20-exterior-rear-backyard-wide.png`, the guide of the same name: position from the raised camera.
> 5. Unchanged `images/19-exterior-front-wide.png`: the front frames, for matching thickness and charcoal colour.
>
> Approximate sizes in this 1678 × 937 px photograph:
>
> - **Front face:** about 20 px everywhere. It is now about 25 px along the top and 33 px down the right leg.
> - **Top edge:** stays at about y = 186.
> - **Left curl:** its outermost point stays at about x = 476. It is about 45 px wide and its front face ends at about y = 222. It now reaches y = 243, with the block below it down to y = 273.
> - **Right corner:** outer curve radius about 45 px. It is now about 20 px.
> - **Right leg:** its outer edge lines up with the corner of the house, at about x = 1065, and does not pass the white ground-floor wall below.
>
> Fill the freed areas with what is behind them: oak boards beside the window, warm-white wall above the vents, and the oak ceiling over the balcony.
>
> ### Step 2. Edit `images/22-exterior-rear-utility-wide.png`
>
> Inputs, in order: the photograph; the finished step 1 photograph; `october-frame-shape.png`; the guide `22-exterior-rear-utility-wide.png`; `rear-frame-from-south-west.png` for how the leg meets the oak and the corner.
>
> Make the same four changes. This low camera sees more of the underside, so the light oak ceiling running out to a slim charcoal edge is the most visible change on the left. On the right, the 0.60 m deep underside and leg side stay visible but clearly darker than the slim front face. The front edge of the leg may show slightly beyond the wall line, because it stands 0.60 m in front of the wall. Keep that overlap smaller than now.
>
> ### Keep in both steps
>
> The raised roof railing and its step, pergola, oak roof band, stair room, the tall bedroom windows and their grill bars, vents, clothes and rail, louvre screen, wall light, white work canopy, washer, sink, steps, planting, paving, bins, pit, walls, sky and lights. Keep the oak in the photograph's own honey colour, not the paler October tone.
>
> ### Avoid
>
> - A band that gets thicker at the curves or down the leg, or a thin line with no depth.
> - A square block, hook or long leg at the left end, or a closed box with a bottom edge.
> - A dark charcoal ceiling over the drying balcony.
> - Removing or resizing the bedroom window, or adding the October picture's black posts and beams.
> - Any white gap between the frame and the oak.
>
> ### Check before saving
>
> Put the result beside `october-frame-shape.png` at the same house width. All four rows of the table must match. Measure the front face at the top centre, the right corner and halfway down the leg: the three widths must agree within 3 px. If any row fails, correct it before replacing the canonical PNG.
>
> ### Finish
>
> Save the exact prompts, input roles and hashes, and output hashes in `.source/image-release.json`. Update `.source/image-inventory.json`, `IMAGE_REVIEW.md` and, if a reference image changed, `STYLE_REFERENCE.md` and `STYLE_REFERENCE.html`. Correct the older notes that say the rear leg meets the south corner. Record your check as an assistant review with user acceptance pending. The cover and sheet 12 of the drawing set show photograph 20, so tell the owner that the drawing build in the root `AGENTS.md` needs to be run again.
