// 24 Dec 2026, owner request: the LED profile lines of drawing sheet 13, on the plain ground floor ceiling. Both read
// ground-lights.json: 'new' for the layout with the dining under the stair, 'current' for the earlier one.
// Node-safe, like house.js. The strips glow but cast no light, so the rooms keep their daylight look.
import * as THREE from 'three';
import lights from './ground-lights.json' with {type:'json'};

export function addCeilingLights({parent,z,box,layout,materials}){
 const g=new THREE.Group(),{width,depth}=lights.profile,top=z+lights.ceiling,h=width/2,rim=.003;g.name='LED profile lines';parent.add(g);
 for(const l of lights[layout?'new':'current'].lines){
  const [xa,ya]=l.from,[xb,yb]=l.to,x0=Math.min(xa,xb),x1=Math.max(xa,xb),y0=Math.min(ya,yb),y1=Math.max(ya,yb),along=x1-x0>y1-y0,b=along?[x0,y0-h,x1,y1+h]:[x0-h,y0,x1+h,y1];
  box(g,...b,top-depth,top,materials.aluminium).name=`LED profile ${l.id}`;
  box(g,b[0]+rim,b[1]+rim,b[2]-rim,b[3]-rim,top-depth-.002,top-depth,l.kelvin<3500?materials.ledWarm:materials.ledNeutral).name=`LED light ${l.id}`;
 }
 // A light fitting on the ceiling throws no useful shadow, and nothing to walk into.
 g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.userData.walkThrough=true;}});
 return g;
}
