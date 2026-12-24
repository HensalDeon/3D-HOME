// 23 Dec 2026: walk inside the house at eye height, and a guided tour that walks the same way.
// Node-safe (no DOM): the tests run the tour route through this exact collision code.
import * as THREE from 'three';
import {openingsFor,LEVELS} from './geometry.js';

export const WALK={eye:1.6,radius:.22,stepUp:.36,probes:[.37,.8,1.15,1.45],side:.18,speed:1.35,turn:1.9};
// Plan (x north, y west) to world, as V() in house.js.
export const toWorld=(x,y,h=0)=>new THREE.Vector3(x-3,h,4.85-y);
export const toPlan=v=>({x:v.x+3,y:4.85-v.z});
// Yaw 0 looks along plan +y (into the house from the front); the camera looks along world -z.
export const yawTo=(from,to)=>Math.atan2(-(to.x-from.x),-(to.z-from.z));
export const forward=yaw=>new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));

// Doorways: a hit inside one is a door leaf, a sliding pane or a frame, so a walker may pass.
// Plain openings are already open, and their guards and joinery must still block.
const DOOR_KINDS=new Set(['door','slider','surface-slider','pocket']);
export function doorways(){
 const out=[];
 for(const [level,z] of Object.entries(LEVELS))for(const o of openingsFor(level)){
  if(!DOOR_KINDS.has(o.kind))continue;
  const m=.08,[x0,y0,x1,y1]=o.axis==='h'?[o.x,o.y-m,o.x+o.w,o.y+o.t+m]:[o.x-m,o.y,o.x+o.t+m,o.y+o.w];
  out.push(new THREE.Box3(new THREE.Vector3(x0-3,z+o.sill-.05,4.85-y1),new THREE.Vector3(x1-3,z+o.sill+o.height+.02,4.85-y0)));
 }
 return out;
}

export function createWalker(root,{doors=doorways(),skip=[]}={}){
 const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0);let colliders=[],lastBlock=null;
 // Everything visible is solid, as it is drawn. Call again after anything is shown or hidden.
 // Big meshes are cut into 1.5 m pieces, so a step only tests what is near it.
 let pieces=[];
 function refresh(){
  for(const g of pieces)g.dispose();pieces=[];colliders=[];root.updateMatrixWorld(true);
  const skipped=new Set();for(const g of skip)g?.traverse(o=>skipped.add(o));
  root.traverseVisible(o=>{if(!o.isMesh||o.userData.walkThrough||skipped.has(o))return;const m=o.material;if(m.transparent&&m.opacity<.05)return;
   const g=o.geometry,tris=(g.index?g.index.count:g.attributes.position.count)/3;
   if(tris<=600||Array.isArray(m)){const b=new THREE.Box3().setFromObject(o,false);if(!b.isEmpty())colliders.push({o,b});return;}
   const flat=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(o.matrixWorld),pos=flat.attributes.position.array,cells=new Map();flat.dispose();
   for(let i=0;i<pos.length;i+=9){const k=Math.floor((pos[i]+pos[i+3]+pos[i+6])/4.5)+','+Math.floor((pos[i+2]+pos[i+5]+pos[i+8])/4.5);
    if(!cells.has(k))cells.set(k,[]);const c=cells.get(k);for(let j=0;j<9;j++)c.push(pos[i+j]);}
   for(const c of cells.values()){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(c,3));geo.computeBoundingSphere();geo.computeBoundingBox();pieces.push(geo);
    const piece=new THREE.Mesh(geo,m);piece.name=o.name;piece.userData.source=o;colliders.push({o:piece,b:geo.boundingBox.clone()});}
  });
  return colliders.length;
 }
 const near=(p,r)=>colliders.filter(({b})=>b.max.x>p.x-r&&b.min.x<p.x+r&&b.max.z>p.z-r&&b.min.z<p.z+r&&b.max.y>p.y-1.5&&b.min.y<p.y+2).map(c=>c.o);
 const inDoor=p=>doors.some(d=>d.containsPoint(p));
 // Highest floor under a small cross of rays (a single ray can slip through the seam between two treads).
 // null when there is nothing within reach: the walker never steps off an edge into the air.
 function floorAt(p,feetY,list){
  let best=null;
  for(const [dx,dz] of [[0,0],[.04,0],[-.04,0],[0,.04],[0,-.04]]){
   ray.set(new THREE.Vector3(p.x+dx,feetY+.6,p.z+dz),down);ray.far=.6+WALK.stepUp+.05;
   const hit=ray.intersectObjects(list,false)[0];if(hit&&(best===null||hit.point.y>best))best=hit.point.y;
  }
  return best;
 }
 function blocked(feet,dir,dist,list){
  const side=new THREE.Vector3(-dir.z,0,dir.x);
  for(const h of WALK.probes)for(const s of [-WALK.side,0,WALK.side]){
   ray.set(feet.clone().addScaledVector(side,s).setY(feet.y+h),dir);ray.far=dist+WALK.radius;
   const hit=ray.intersectObjects(list,false).find(hit=>!inDoor(hit.point));if(hit){lastBlock=hit;return true;}
  }
  return false;
 }
 // One step from feet by the world vector d. Slides along walls; returns the new feet position.
 function step(feet,d){
  const len=d.length();if(len<1e-6)return feet.clone();
  const list=near(feet,len+WALK.radius+.4);
  const tries=[d,new THREE.Vector3(d.x,0,0),new THREE.Vector3(0,0,d.z)];
  for(const t of tries){
   const l=t.length();if(l<1e-4)continue;const dir=t.clone().normalize();
   if(blocked(feet,dir,l,list))continue;
   const next=feet.clone().add(t),y=floorAt(next,feet.y,list);
   if(y===null||Math.abs(y-feet.y)>WALK.stepUp)continue;
   next.y=y;return next;
  }
  return feet.clone();
 }
 // Move feet towards a target, up to max metres; small steps so stairs are climbed tread by tread.
 function toward(feet,target,max){
  let p=feet.clone();const flat=new THREE.Vector3(target.x-p.x,0,target.z-p.z);let left=Math.min(max,flat.length());
  while(left>1e-4){const s=Math.min(.05,left);const d=new THREE.Vector3(target.x-p.x,0,target.z-p.z);if(d.length()<1e-4)break;
   const n=step(p,d.setLength(s));if(n.distanceTo(p)<1e-5)break;left-=s;p=n;}
  return p;
 }
 // Put feet on the floor below a point given at about floor height (from up to 0.6 m above it).
 const settle=feet=>{const p=feet.clone(),y=floorAt(p,p.y,near(p,.5));if(y!==null)p.y=y;return p;};
 // True when nothing stands where the feet are. Switching the layout can put furniture on that spot.
 function stands(feet){
  const list=near(feet,.5);
  for(const [dx,dz] of [[0,0],[WALK.radius,0],[-WALK.radius,0],[0,WALK.radius],[0,-WALK.radius]]){
   ray.set(new THREE.Vector3(feet.x+dx,feet.y+1.5,feet.z+dz),down);ray.far=1.5;
   const hit=ray.intersectObjects(list,false)[0];if(hit&&hit.point.y>feet.y+WALK.stepUp)return false;
  }
  return true;
 }
 return {refresh,step,toward,settle,stands,floorAt:(p,feetY)=>floorAt(p,feetY,near(p,.5)),get count(){return colliders.length;},get lastBlock(){return lastBlock;}};
}

// The guided tour. Each stop walks its path (plan x, y), then turns to look at `look` (plan x, y, height above the floor).
export const TOUR=[
 {room:null,title:'Front yard',text:'The east front, seen from the private road. The car stands on the south strip; the well is at the north-east corner.',path:[[3.9,-2.7]],look:[3.6,2,2.1]},
 {room:'g-sit',title:'East sit-out',text:'Covered by the balcony above, with the charcoal jaali screen closing the north side.',path:[[3.9,-.9],[3.6,.55]],look:[6.2,.6,1.3]},
 {room:'g-living',title:'Living and dining',text:'The L sofa with its chaise, the oak shelves with cane panels and, behind them, the dining table. The 43-inch TV is built into the under-stair wall on the left.',path:[[3.73,.55],[3.73,1.75]],look:[4.4,6.2,1.25]},
 {room:'g-living',title:'Dining for six',text:'A 1.50 × 0.80 m table between the window bench and a backless room-side bench. The rear route behind it stays 0.85 m clear.',path:[[3.55,2.4],[3.6,3.55]],look:[5.3,5.5,1.1]},
 {room:'g-kitchen',title:'Kitchen',text:'The L counter: the sink along the north wall, with a slim cupboard beside the door, the hob and its hood under the front window, the pantry and fridge on the right.',path:[[3.5,3.3],[2.6,2.75],[2.5,2.05],[2.3,1.6]],look:[.9,.3,1.1]},
 {room:'g-bed',title:'Bedroom 1',text:'The ground-floor bedroom, with its own ensuite through the sliding door.',path:[[2.5,2.05],[2.5,2.6],[2.62,5.6],[2.6,6.7],[2.5,7.0]],look:[.6,9.2,1.1]},
 {room:'g-work',title:'Rear work area',text:'Past the service passage and out the rear door, under the slim white canopy.',path:[[2.6,6.6],[2.62,5.7],[5.2,5.7],[5.2,8.0],[5.2,9.1]],look:[5.0,12.5,.6]},
 {room:'g-stair',title:'Up the stairs',text:'Seventeen risers to the first floor. From the half landing the upper flight runs back east, past the stair window on the south wall.',path:[[5.2,7.0],[5.2,5.7],[2.65,5.7],[2.6,2.75],[1.6,2.75],[.6,2.75],[.6,4.9],[.6,5.65],[1.6,5.65]],look:[1.6,2.3,2.2]},
 {room:'f-study',title:'Study and family room',text:'Open to the passage, with the front window looking over the road.',path:[[1.6,4.3],[1.6,3.7],[2.65,3.7],[2.65,2.0]],look:[1.2,.6,1.2]},
 {room:'f-balcony',title:'Front balcony',text:'Out through the gallery, past its small bench and mirror, and the sliding door, under the oak ceiling.',path:[[3.6,1.85],[3.8,1.85],[3.8,.6]],look:[5.6,.2,.95]},
 {room:'f-child',title:'Bedroom 3',text:'The north bedroom, entered from the gallery.',path:[[3.8,1.85],[3.75,2.9],[3.75,3.45]],look:[5.4,5.8,1.1]},
 {room:'f-master',title:'Master bedroom',text:'South-west, with its ensuite and a door to the rear drying balcony.',path:[[3.75,2.9],[3.75,1.85],[2.65,2.0],[2.65,5.7],[2.6,6.7],[2.6,7.1]],look:[.6,9.3,1.1]},
 {room:'f-drying',title:'Rear drying balcony',text:'Through the master bedroom side door, behind the louvre screen.',path:[[2.62,9.02],[3.7,9.02]],look:[5.6,9.45,1.0]},
 {room:'r-terrace',title:'Roof terrace',text:'Up the second stair to the open terrace: bench, planters and the hidden water-tank yard.',path:[[2.62,9.02],[2.6,7.0],[2.62,5.7],[2.65,3.0],[1.6,2.75],[.6,2.75],[.6,4.9],[.6,5.65],[1.6,5.65],[1.6,4.0],[1.6,2.8],[2.7,2.8],[3.7,4.2]],look:[4.4,8.5,1.1]}
];
export const TOUR_START={x:3.9,y:-2.7,yaw:0};
// 24 Dec 2026: the second interior layout has its own words, views and paths for the stops it changes (dining-layout.json).
export const tourFor=layout=>layout?TOUR.map(stop=>({...stop,...layout.tour[stop.title]})):TOUR;
