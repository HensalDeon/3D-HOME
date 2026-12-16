# Stair window in the interior photos: Codex prompt

On 16 December 2026 four interior photographs were compared with the current model. The ground-floor stair window is missing from three of them, and the fourth shows a window that is not in the design. Paste everything below the line into Codex.

| Photograph | What is wrong |
|---|---|
| `03-stair-tv-wide.png` | Blank wall where the ground-floor stair window should be, above the stair landing. |
| `04-storage-wide.png` | Same blank wall, partly in frame at the left edge. |
| `02-ground-floor-overview-wide.png` | Same blank wall, partly in frame at the left edge. |
| `10-passage-wide.png` | A small high window on the stair wall, top right. The model has no window there. |

---

> Read `interiors/AGENTS.md` and `interiors/STYLE_REFERENCE.md` first and follow their workflow. Edit four photographs so they match the current model: `images/03-stair-tv-wide.png`, `images/04-storage-wide.png`, `images/02-ground-floor-overview-wide.png` and `images/10-passage-wide.png`. Do not change any other image, the model or the drawings. The model facts are in `.source/geometry/stair-window-interiors-2026-12-16/audit.json`.
>
> **Rules for every edit.** Each photograph is the camera, lighting and time-of-day authority for its own edit. Keep the canvas size, framing and every element not named below. The geometry references in `.source/geometry/stair-window-interiors-2026-12-16/` are flat model renders with closely matched cameras. Use them only for the position and proportion of the window, never for colour, style, stair or joinery details, and never save one as a photograph. Pixel positions below are approximate and measured from the top-left corner of the photograph.
>
> **Order.** Edit 03 first. After it has been reviewed, use it as the window reference for 04 and 02. Photograph 10 is independent.
>
> ### The stair window (same window in 03, 04 and 02)
>
> - **Position.** It is in the long outer wall behind the stair, directly above the stone landing at the top of the first short run of steps. Its left edge is almost in the corner of that wall. Its sill is just above the landing floor.
> - **Size and shape.** Portrait, 0.80 m wide by 1.20 m tall (2 : 3).
> - **Style.** Match the living-room window in `images/02-living-wide.png`: slim charcoal frame and evenly spaced horizontal charcoal safety bars, with a slim muted-oak lining around the opening. It has two vertical panels, not three.
> - **No dressing.** No pelmet, curtain or blind.
> - **View outside.** Soft, slightly out-of-focus tropical greenery against a plain boundary wall. A slim charcoal hood over the window outside may just show at the top of the glass.
> - **Light.** Add only a gentle wash of daylight on the window lining and the landing. Keep the existing exposure and warmth of the room.
> - **In front of it.** The stair, handrail and balusters stay exactly where they are and pass in front of the window wherever they overlap it.
>
> ### 1. `03-stair-tv-wide.png`
>
> Inputs, in order:
> 1. The photograph itself.
> 2. `.source/geometry/stair-window-interiors-2026-12-16/03-stair-tv-wide.png` as the window position guide.
> 3. Unchanged `images/02-living-wide.png` as the window style reference.
> 4. Unchanged `images/06-kitchen-wide.png` and `images/06-kitchen-detail.png` as palette and realism references.
>
> The whole window is in view, between about x = 222 and 410 and y = 224 and 509. The first one or two balusters pass in front of its right edge.
>
> ### 2. `04-storage-wide.png`
>
> Inputs, in order:
> 1. The photograph itself.
> 2. `.source/geometry/stair-window-interiors-2026-12-16/04-storage-wide.png` as the window position guide.
> 3. The reviewed new `images/03-stair-tv-wide.png` as the window reference.
>
> The left part of the window is cropped by the edge of the photograph. The visible part runs from the left edge to about x = 172, and from just below the top edge to about y = 394. The first one or two balusters pass in front of it.
>
> ### 3. `02-ground-floor-overview-wide.png`
>
> Inputs, in order:
> 1. The photograph itself.
> 2. `.source/geometry/stair-window-interiors-2026-12-16/02-ground-floor-overview-wide.png` as the window position guide.
> 3. The reviewed new `images/03-stair-tv-wide.png` as the window reference.
>
> The left part of the window is cropped by the edge of the photograph. The visible part runs from the left edge to about x = 104, and from about y = 192 to y = 487, in the same oblique perspective as the wall. It ends to the left of the first baluster.
>
> ### 4. `10-passage-wide.png`
>
> Input: the photograph itself.
>
> Remove the small high window at the top right, at about x = 1062 to 1135 and y = 0 to 80, including its oak lining and bars. Continue the plain warm-ivory wall across that area with the same soft light gradient. Do not add a window anywhere else. From this camera the real stair window is hidden behind the stair.
>
> ### Keep unchanged
>
> The staircase, railings, TV, joinery, basin, mirror, doors, sofa, dining area, artwork, lights, floor, study and its window, and all small decor.
>
> ### Avoid
>
> - A third panel, frosted glass, a tall floor-level window, or a second window on the stair wall.
> - Moving or redrawing the stair or balusters to make room for the window.
> - Strong sunbeams or a colder, brighter room.
>
> ### Finish
>
> Compare each result with its source photograph and its geometry reference before replacing the canonical PNG. Save the exact prompts, input roles and hashes, and output hashes in `.source/image-release.json`. Update `.source/image-inventory.json`, `IMAGE_REVIEW.md` and, if a reference image changed, `STYLE_REFERENCE.md` and `STYLE_REFERENCE.html`. Record your check as an assistant review with user acceptance pending.
