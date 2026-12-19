import * as THREE from 'three';
import fitout from './fitout-layout.json' with {type:'json'};
import {ENVELOPE} from './geometry.js';
// 17 Dec 2026: the frames project as sunshades by fitout.exterior.facadeFrames.projection (0.60 m),
// as the front frames do in the accepted 19 and 21 photographs; they were 80-100 mm ribbons before.
const projection=fitout.exterior.facadeFrames.projection;
// Reference-specific open ribbons, in elevation metres (plan x, height).
// The opening and termination topology follows front-original.jpeg, not the old rounded rectangle.
// 18 Dec 2026: the shapes live in fitout.exterior.facadeFrames.profiles, which the elevations also draw.
// first: the north leg's outer face (x = 5.60) meets the balcony's oak pier, as in photograph 19.
// ground: the south leg stands under the first-floor frame's drop; the bottom right stub stops at
//   x = 5.80, clear of the entrance steps; the north leg is flush with the north face.
// rear: as slim as the front frames, with a short soft curl at the north end of the drying balcony and
//   the south leg 0.15 m in from the corner, on the oak panel.
const {note:_note,...profiles}=fitout.exterior.facadeFrames.profiles;
export const facadeProfiles=Object.fromEntries(Object.entries(profiles).map(([k,p])=>[k,{...p,depth:projection}]));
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
// The corner outside a ground-frame curve, down to the band's centreline. Laid in charcoal over the
// rectangular oak panel, so no oak shows outside the frame's rounded corners (18 Dec 2026).
export function cornerOutside(level,segment){
 const p=facadeProfiles[level],s=p.segments[segment],from=p.segments[segment-1],a=new THREE.Vector2(...from.slice(-2)),d=new THREE.Vector2(s[5],s[6]);
 const curve=new THREE.CubicBezierCurve(a,new THREE.Vector2(s[1],s[2]),new THREE.Vector2(s[3],s[4]),d).getPoints(32);
 const x=p.start[0]>1?Math.min(a.x,d.x):p.start[0],y=a.y<2?Math.min(a.y,d.y):Math.max(a.y,d.y);
 return [new THREE.Vector2(x,y),...curve];
}
// 19 Dec 2026: the oak behind the first-floor frame's two rounded north corners (corners.balconyInfill), from just
// inside the band's outer edge to the oak strip. Points in elevation metres; make_ensuite_plans.py draws the same.
export function balconyInfill(){
 const p=facadeProfiles.first,f=fitout.exterior.facadeFrames.corners.balconyInfill,x1=fitout.exterior.facadeFrames.corners.oakStrip.box[0],off=p.width/2-.01;
 const edge=i=>{const s=p.segments[i],c=new THREE.CubicBezierCurve(new THREE.Vector2(...p.segments[i-1].slice(-2)),new THREE.Vector2(s[1],s[2]),new THREE.Vector2(s[3],s[4]),new THREE.Vector2(s[5],s[6]));
  return Array.from({length:49},(_,k)=>{const t=c.getTangent(k/48);return c.getPoint(k/48).add(new THREE.Vector2(-t.y,t.x).multiplyScalar(off));});};
 const top=edge(3),low=edge(5),n=low.findIndex(v=>v.x<f.oakFrom),a=low[n-1],b=low[n],cut=new THREE.Vector2(f.oakFrom,a.y+(b.y-a.y)*(a.x-f.oakFrom)/(a.x-b.x)),V=(x,y)=>new THREE.Vector2(x,y);
 return {top:[...top,V(x1,top.at(-1).y),V(x1,f.top),V(top[0].x,f.top)],bottom:[...low.slice(0,n),cut,V(f.oakFrom,f.bottom),V(x1,f.bottom),V(x1,low[0].y)]};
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
