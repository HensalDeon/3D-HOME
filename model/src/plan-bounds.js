// An object's bounds in plan metres: [x0, y0, bottom, x1, y1, top], x north and y west. Used by the tests and the reference views.
import {Box3} from 'three';
export function planBounds(o){const b=new Box3().setFromObject(o);return [b.min.x+3,4.85-b.max.z,b.min.y,b.max.x+3,4.85-b.min.z,b.max.y];}
