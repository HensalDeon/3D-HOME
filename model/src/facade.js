import * as THREE from 'three';
import fitout from './fitout-layout.json' with {type:'json'};
import {ENVELOPE} from './geometry.js';
// 17 Dec 2026: the frames project as sunshades by fitout.exterior.facadeFrames.projection (0.60 m),
// as the front frames do in the accepted 19 and 21 photographs; they were 80-100 mm ribbons before.
const projection=fitout.exterior.facadeFrames.projection;
// Reference-specific open ribbons, in elevation metres (plan x, height).
// The opening and termination topology follows front-original.jpeg, not the old rounded rectangle.
export const facadeProfiles={
 // 17 Dec 2026: the north leg moves 0.25 m south (outer face x = 5.60) to meet the balcony's oak pier,
 // as in photograph 19; the curves keep their radii.
 first:{face:'front',width:.145,depth:projection,start:[.39,4.98],segments:[
  ['L',.39,5.73],['C',.39,6.02,.58,6.20,.94,6.20],
  ['L',4.77,6.20],['C',5.24,6.20,5.5275,5.98,5.5275,5.54],
  ['L',5.5275,4.31],['C',5.5275,3.88,5.24,3.65,4.79,3.65],
  ['L',3.64,3.65],['C',3.29,3.65,3.14,3.83,3.14,4.12],['L',3.14,4.48]
 ]},
 // 17 Dec 2026: the bottom right stub stops at x = 5.80, clear of the entrance steps (x 3.25-5.65);
 // it used to run to x = 5.22, which a projecting frame would carry across the top step. The north
 // leg runs flush with the north face (x = 6.00), so no see-through slot opens beside it.
 // 18 Dec 2026: the south leg moves in to x = 0.39 (outer face 0.3175), straight under the first-floor
 // frame's drop, with charcoal wall between it and the corner, as photographs 19 and 21 show. The top
 // band rises 0.0775 m so its top edge (+3.30) meets the slim white floor line with no strip between.
 ground:{face:'front',width:.145,depth:projection,start:[3.15,.535],segments:[
  ['L',1.1075,.535],['C',.6875,.535,.39,.735,.39,1.095],
  ['L',.39,2.6275],['C',.39,3.0375,.6875,3.2275,1.1975,3.2275],
  ['L',5.10,3.2275],['C',5.62,3.2275,5.9275,3.0275,5.9275,2.5875],
  ['L',5.9275,1.10],['C',5.9275,.72,5.90,.535,5.80,.535]
 ]},
 // 17 Dec 2026: the rear frame, once three boxes and two tubes, follows the same open-ribbon rule:
 // a short down-turn at the north end of the drying balcony, the top band and the full south leg,
 // whose outer face is flush with the first-floor south face (x = -0.02).
 rear:{face:'rear',width:.21,depth:projection,start:[4.965,5.60],segments:[
  ['L',4.965,5.94],['C',4.965,6.13,4.86,6.255,4.70,6.255],
  ['L',.44,6.255],['C',.24,6.255,.085,6.12,.085,5.94],['L',.085,3.52]
 ]}
};
export function profilePoints(level){
 const p=facadeProfiles[level],path=new THREE.CurvePath();let last=new THREE.Vector2(...p.start);
 for(const s of p.segments){if(s[0]==='L'){const to=new THREE.Vector2(s[1],s[2]);path.add(new THREE.LineCurve(last,to));last=to;}else{const to=new THREE.Vector2(s[5],s[6]);path.add(new THREE.CubicBezierCurve(last,new THREE.Vector2(s[1],s[2]),new THREE.Vector2(s[3],s[4]),to));last=to;}}
 return path.getSpacedPoints(240);
}
// The band outline in elevation (plan x, height): the centreline offset by half the width each side.
export function bandOutline(level){
 const p=facadeProfiles[level],pts=profilePoints(level),left=[],right=[];
 for(let i=0;i<pts.length;i++){
  const tangent=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(i-1,0)]).normalize(),normal=new THREE.Vector2(-tangent.y,tangent.x).multiplyScalar(p.width/2);
  left.push(pts[i].clone().add(normal));right.push(pts[i].clone().sub(normal));
 }
 return [...left,...right.reverse()];
}
// Plan y of the wall face a frame stands on, and of its outer face.
export function bandPlanY(level){
 const p=facadeProfiles[level];
 return p.face==='rear'?{wall:ENVELOPE.first[3],outer:ENVELOPE.first[3]+p.depth}:{wall:0,outer:-p.depth};
}
export function facadeBand(level,material){
 const p=facadeProfiles[level],shape=new THREE.Shape(bandOutline(level));shape.closePath();
 // Front frames extrude outward from the front face (plan y = 0 to -depth). The rear frame is placed
 // at its outer face and extrudes back to 20 mm inside the rear wall face, so it is built into the wall.
 const {outer}=bandPlanY(level),depth=p.face==='rear'?p.depth+.02:p.depth;
 const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:32}),material);
 mesh.position.set(-3,0,p.face==='rear'?4.85-outer:4.85);mesh.castShadow=true;mesh.receiveShadow=true;mesh.name=`${level}-reference-charcoal-band`;mesh.userData.profile=p;return mesh;
}
