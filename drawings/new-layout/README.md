# Hensal: complete house plans, new layout

The owner approved this layout on 24 December 2026. The dining for six is under the stair, a 55-inch TV is on the wall of Bedroom 1's bathroom, and there is one new small window in the south wall. Walls, doors, stair, washbasin position, first floor, roof and the rest of the outside are the same as in [the earlier set](../compact-v4/README.md).

- `Hensal_New_Layout_Plans.pdf`: the 13 sheets, A3.
- `sheets/`: the same sheets as pictures.
- `dimensions.json`: areas, window schedule and the layout's sizes.

| Sheet | Compared with the earlier set |
|---|---|
| 01 Cover | New |
| 03 Ground floor | New: dining, basin panel, TV wall, sofa and the new window |
| 07 Dining under the stair | New: plan, section under the stair and TV wall |
| 11 South elevation | New: replaces the old style-reference sheet |
| 13 Ground floor lights | LED profile lines for quotes (24 December 2026); the earlier set has its own version |
| 02, 04, 05, 06, 08, 09, 10, 12 | Same design, drawn by the same code |

**For the engineer:** the new window (650 × 650 mm, sill +1.00 m) is in the wall that carries the stair landing. Its lintel, the wall left beside it and the landing support need checking. The TV fixings go into the bathroom's pipe wall.

## Rebuild

`/usr/bin/python3 drawings/new-layout/.source/make_new_layout_plans.py`, after `make_complete_plans.py` and before `model/scripts/make_assets.py`. The layout's numbers are in `model/src/dining-layout.json`, which the 3D model also reads; change them there, never in the drawing script. The script stops if the seats, basin space, window or TV wall no longer fit.

The light lines of sheet 13 are in `model/src/ground-lights.json`, which the 3D model reads too, and drawn by `drawings/compact-v4/.source/ground_lights.py`, for both sets. The build stops if a line touches a beam, a wall, a kitchen loft cupboard or the dining pendant.

The folder held the dropped exterior v2 until 24 December 2026. Those files are in Git at `c60b032`.
