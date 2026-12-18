# Terrace with the water-tank yard: Codex prompt

On 18 December 2026 the south-west corner of the roof became a screened yard for a 1,000 litre water tank. The dusk terrace photograph showed no space for it and no way in. This prompt corrects that photograph, adds the view from the other end, and brings the other affected photographs in line. Paste everything below the line into Codex.

| Step | Photograph | Work |
|---|---|---|
| 1 | `15-terrace-evening.png` | Edit: gate and slatted screen, planter moved, higher railing, one low light moved. |
| 2 | `15-terrace-evening-opposite.png` | **New** image: the same evening from the rear bench. |
| 3 | `15-terrace-wide.png` | Edit: the same changes in daylight, pergola kept. |
| 4 | `20-exterior-rear-backyard-wide.png` | Edit: higher roof railing on the left part. |
| 5 | `22-exterior-rear-utility-wide.png` | Edit: higher roof railing on the left part. |

Steps 1 and 2 matter most. Steps 3 to 5 can wait.

---

> Read `interiors/AGENTS.md` and `interiors/STYLE_REFERENCE.md` first and follow their workflow. Do the five steps below in order. Do not change any other image, the model or the drawings. The model facts are in `.source/geometry/terrace-water-yard-2026-12-18/audit.json`.
>
> **Rules for every step.** For an edit, the photograph itself is the authority for camera, canvas size, framing, light, sky, materials and every element not named. The guides in `.source/geometry/terrace-water-yard-2026-12-18/` are flat model renders. Use them only for position and proportion, never for colour, plant shapes or style, and never save one as a photograph. Ignore the small blue and dark marks on their floors.
>
> ### What the new yard looks like
>
> - **Screen.** It continues the line of the long ivory stair-room wall towards the rear of the house, flush with it. The lower 0.90 m is solid ivory render, which is also the back of the side bench. Above it, slim **vertical** honey-oak-tone slats in a thin matte charcoal frame rise to 1.65 m above the floor, about two thirds of the height of the stair-room wall. The slats are close together, with narrow gaps.
> - **Gate.** Between the stair-room corner and the solid wall there is one gate, 0.80 m wide and the same 1.65 m height, in the same slats and charcoal frame from just above the floor to the top. It is closed, with a small charcoal latch.
> - **Tank.** One plain white cylindrical tank stands behind the gate, lower than the top of the screen. At most a hint of white shows through the gaps. It never rises above the screen.
> - **Higher railing.** The charcoal railing behind the rear bench, and around the rear corner, is 1.55 m high: 1.10 m above the bench seat. The same thin vertical bars and slim top rail, only taller. Elsewhere it stays 1.10 m, except for a short 1.55 m stretch directly behind the low agave planter box.
>
> ### Step 1. Edit `images/15-terrace-evening.png`
>
> Inputs, in order: the photograph; the guide `15-terrace-evening.png`; unchanged `images/20-exterior-rear-backyard-wide.png` for the look of the oak slats beside its drying balcony.
>
> 1. **Gate and screen.** Where the low ivory wall now starts at the far corner of the stair room, put the closed gate next to that corner, then the screen running back along the side bench to the rear parapet. From this camera it is seen at a steep angle, between the stair-room corner and the rear bench.
> 2. **Planter.** Move the large left planter back, so it stands against the screen just past the gate and before the bench. The gate must be reachable and not hidden. Shorten the front end of the side bench to make room for it. The long rear bench stays.
> 3. **Railing.** Raise the railing behind the rear bench, and its return around the far right corner, to 1.55 m. In this view its top rail moves up by roughly 35 px. The right-hand railing nearer the camera keeps its height.
> 4. **Near right planter.** Move the large planter nearest the camera on the right slightly away from the railing, so a clear gap of about half a metre of floor shows behind it.
> 5. **Low light.** The small hooded light on the low wall beside the left planter moves onto the stair-room wall, just before its far corner, about 0.3 m above the floor, washing the floor in front of the gate. Remove the old one and its glow.
>
> Keep the two up-and-down wall lights, the bench glow, the two lights on the agave planter box, the open door and stair, table, chairs, rug, floor, palms and sky. Add no light inside the yard. The slats catch only soft spill and stay natural honey oak.
>
> ### Step 2. Create `images/15-terrace-evening-opposite.png`, 1531 × 1027 px
>
> Inputs, in order:
> 1. The guide `15-terrace-evening-opposite.png`: the authority for camera, layout and proportion.
> 2. The finished step 1 photograph: the authority for materials, furniture, planters, plants, floor tile, light fittings, light colour and brightness. The new image must look like the same terrace a few seconds later.
> 3. `images/20-exterior-rear-backyard-wide.png`: the rear face of the stair room, with its oak boards, pale roof edge and small charcoal-framed window.
> 4. `images/19-exterior-front-wide.png`: the front edge of the roof and the neighbourhood beyond it.
>
> The camera stands at the rear bench, at about eye level, and looks towards the road. Keep vertical lines upright.
>
> - **Right, nearest first:** the cushioned side bench with its soft glow below the seat; the ivory wall and oak slats behind it; the large left planter from step 1; the closed slatted gate; then the long ivory stair-room wall running away from the camera.
> - **Above the screen:** the rear face of the stair room in **vertical** honey-oak boards, with one small, high, charcoal-framed frosted window.
> - **On the long ivory wall, nearest first:** the low hooded light near the gate, the two up-and-down lights level with each other, and at the far end the stair-room door. Show the door **closed**: plain honey oak with the charcoal handle from step 1.
> - **Left:** the 1.10 m charcoal railing along the terrace, one large planter standing clear of it, and further on the low ivory agave planter box with its two low lights and the short taller stretch of railing behind it.
> - **Centre:** open pale sand floor, clear to the front. The table, woven chairs and rug are in the foreground and may be cropped.
> - **Far end:** the front edge of the roof, with railing on the left part and a low ivory wall with a charcoal cap on the right part.
>
> This view faces **east**, away from the sunset. Show a deep soft blue sky with a faint dusty pink band low down, and no sun, orange glow or bright clouds. Beyond the railing show palms, dense trees and one or two low neighbouring rooftops with a few warm windows, slightly soft and dark. The terrace is two floors above the road, so show no road surface.
>
> This is not a mirrored copy of step 1. The stair room is on the **right** and the long railing on the **left**.
>
> ### Step 3. Edit `images/15-terrace-wide.png`
>
> Inputs: the photograph; the guide `15-terrace-wide.png`; the finished step 1 photograph. Make the step 1 changes to the gate, screen, planters, side bench and railing, in this photograph's own daylight with matching shadows. **Keep the pergola**, its bamboo shade and string lights: it is a later phase of the design. Add the charcoal light fittings from step 1, switched off.
>
> ### Step 4. Edit `images/20-exterior-rear-backyard-wide.png`
>
> Inputs: the photograph; the guide `20-exterior-rear-backyard-wide.png`. The guide hides the pergola; keep it in the photograph. Raise the roof railing from its left corner to the left edge of the rooftop stair room, so its top is about 0.45 m higher than now, and raise its return at the left rear corner to match. The part in front of the stair room keeps its height, with a clean vertical step between the two. The water tank is behind the oak band and is **not** visible. Change nothing else.
>
> ### Step 5. Edit `images/22-exterior-rear-utility-wide.png`
>
> Inputs: the photograph; the guide `22-exterior-rear-utility-wide.png`; the finished step 4 photograph. Make the same change to the part of the roof railing that is in frame: higher on the left, then a vertical step down to the present height for the right-hand part. Change nothing else.
>
> ### Floor, in steps 1 to 3
>
> Matte, lightly textured, anti-skid outdoor tile in the present pale sand colour and joint pattern. It is dry, with no mirror reflections, wet look or polish.
>
> ### Avoid
>
> - A tank, pipes, pump, ladder or solar panel showing above the screen, and any black or blue tank.
> - Horizontal slats, a solid timber wall, or a screen as tall as the stair room.
> - A second gate or door, a missing gate, or a planter blocking the gate.
> - A glass, solid or missing railing.
> - Any pergola, posts, umbrella, string lights, lanterns or lamp posts in steps 1 and 2.
> - Extra furniture, planters, people or text.
>
> ### Finish
>
> Compare each result with its source photograph and its guide before replacing the canonical PNG. Save the exact prompts, input roles and hashes, and output hashes in `.source/image-release.json`. Update `.source/image-inventory.json`, `IMAGE_REVIEW.md` and, if a reference image changed, `STYLE_REFERENCE.md` and `STYLE_REFERENCE.html`. The wall lights, screen and tank are now in the model and drawings, so correct the older notes that say the lights are not. Record your check as an assistant review with user acceptance pending.
