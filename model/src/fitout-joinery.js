import layout from './fitout-layout.json' with {type:'json'};
import * as THREE from 'three';

// R20 fit-out. Every number is read from fitout-layout.json, which the drawing scripts also read.
// All dimensions are metres in plan coordinates; z is the level datum.
const group=(parent,name)=>{const g=new THREE.Group();g.name=name;parent.add(g);return g;};

export function addKitchenJoinery({parent,z,box,rod,materials}){
 const k=layout.kitchen,g=group(parent,'R20 kitchen uppers, lofts, pantry, fridge housing and hood');
 for(const b of k.uppers.boxes)box(g,...b,z+k.uppers.bottom,z+k.uppers.top-.003,materials.oak).name='oak upper cupboard';
 // Warm concealed strip under the north (sink-wall) uppers only.
 const north=k.uppers.boxes.at(-1);box(g,north[0]+.02,north[1]+.03,north[2]-.03,north[3]-.03,z+k.uppers.bottom-.012,z+k.uppers.bottom,materials.glow);
 for(const b of k.lofts.boxes)box(g,...b,z+k.lofts.bottom,z+k.lofts.top,materials.ivory).name='ivory loft cupboard';
 const p=k.pantry.box;
 box(g,p[0]+.03,p[1]+.02,p[2]-.03,p[3]-.02,z,z+.08,materials.noir).name='pantry plinth';
 box(g,...p,z+.08,z+k.pantry.top,materials.oak).name='shallow full-height pantry';
 const half=(p[1]+p[3])/2;box(g,p[2],half-.002,p[2]+.001,half+.002,z+.1,z+k.pantry.top-.02,materials.noir);
 // 23 Dec 2026: the sink run goes on to an angled end that the opening door swings past, and a slim
 // full-height cupboard fills the rest up to the passage wall (owner decision).
 const kb=k.base,run=kb.sinkRun,prism=(pts,lo,hi,m,name)=>{const o=new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x-3,y))),{depth:hi-lo,bevelEnabled:false}),m);o.rotation.x=-Math.PI/2;o.position.set(0,z+lo,4.85);o.castShadow=o.receiveShadow=true;o.name=name;g.add(o);};
 {const [,a,c,d]=run;prism([[a[0]+.03,.79],[a[0]+.03,a[1]-.013],[c[0]+.012,c[1]-.03],[d[0],d[1]-.03],[d[0],.79]],0,.08,materials.noir,'sink run plinth');}prism(run,.08,kb.top-kb.counter,materials.oak,'sink run base');prism(run,kb.top-kb.counter,kb.top,materials.stone,'sink run counter');
 const sk=kb.sink,[tx,ty]=kb.tap;box(g,...sk,z+kb.top,z+kb.top+.003,materials.metal).name='kitchen sink rim';box(g,sk[0]+.02,sk[1]+.02,sk[2]-.02,sk[3]-.02,z+kb.top+.003,z+kb.top+.005,materials.dark).name='kitchen sink bowl';
 rod(g,[tx,ty,z+kb.top],[tx,ty,z+kb.top+.30],.013,materials.metal).name='kitchen tap';rod(g,[tx,ty,z+kb.top+.30],[tx-.20,ty,z+kb.top+.30],.013,materials.metal).name='kitchen tap spout';
 const su=k.slimUnit,sb=su.box;box(g,sb[0]+.03,sb[1],sb[2],sb[3],z,z+.08,materials.noir).name='slim cupboard plinth';box(g,...sb,z+.08,z+su.top,materials.oak).name='slim cupboard';
 box(g,sb[0]-.012,sb[1]+.03,sb[0],sb[1]+.045,z+1.0,z+1.2,materials.noir).name='slim cupboard pull';
 // Fridge housing: two flush oak side panels to the loft, fridge standing in the niche between.
 const f=k.fridgeHousing.box,t=k.fridgeHousing.panel;
 for(const b of [[f[0],f[1],f[2],f[1]+t],[f[0],f[3]-t,f[2],f[3]]])box(g,...b,z,z+k.fridgeHousing.top,materials.oak).name='fridge housing side panel';
 box(g,f[0],f[1]+t,f[2]-.02,f[3]-t,z,z+1.8,materials.metal).name='fridge';
 box(g,f[2]-.03,f[1]+.05,f[2]-.02,f[1]+.08,z+.9,z+1.38,materials.dark);
 // Slim inclined charcoal chimney hood over the hob, rising into the loft bridge.
 const h=k.hood;
 box(g,...h.canopy,z+h.canopyZ[0],z+h.canopyZ[1],materials.noir).name='hood canopy';
 box(g,h.canopy[0]+.02,h.canopy[1]+.02,h.canopy[2]-.02,h.canopy[3]-.02,z+h.canopyZ[0]-.004,z+h.canopyZ[0],materials.metal);
 box(g,...h.body,z+h.bodyZ[0],z+h.bodyZ[1],materials.noir).name='hood body';
 box(g,...h.duct,z+h.ductZ[0],z+h.ductZ[1],materials.noir).name='hood duct';
 return g;
}

export function addDiningAndLiving({parent,z,box,soft=box,cylinder,rod,materials}){
 const d=layout.dining,g=group(parent,'R20 dining table, bench and pendant');
 const [x0,y0,x1,y1]=d.table;
 box(g,x0,y0,x1,y1,z+d.tableTop-.04,z+d.tableTop,materials.oak).name='dining table top';
 for(const x of [x0+.04,x1-.09])for(const y of [y0+.04,y1-.09])box(g,x,y,x+.05,y+.05,z,z+d.tableTop-.04,materials.oak);
 // 15 Dec 2026: two matching benches seat six, the window bench and a backless room-side bench.
 for(const [b,name] of [[d.bench,'dining window bench'],[d.roomBench,'dining room-side bench']]){
  box(g,...b,z+d.benchSeat-.09,z+d.benchSeat-.04,materials.oak).name=name;
  soft(g,b[0]+.01,b[1]+.01,b[2]-.01,b[3]-.01,z+d.benchSeat-.04,z+d.benchSeat,materials.fabric,.015);
  for(const y of [b[1],b[3]-.04])box(g,b[0]+.03,y,b[2]-.03,y+.04,z,z+d.benchSeat-.09,materials.oak);
 }
 // Woven cane globe pendant, centred over the table; cord to the 2.85 m ceiling.
 const pd=d.pendant,bottom=d.tableTop+pd.bottomAboveTable,r=pd.diameter/2;
 const globe=cylinder(g,...pd.at,z+bottom,z+bottom+pd.diameter,r,materials.cane,32);
 globe.geometry.dispose();globe.geometry=new THREE.SphereGeometry(r,32,20);globe.name='cane globe pendant';
 cylinder(g,...pd.at,z+bottom+.02,z+bottom+.022,r*.45,materials.glow,24);
 rod(g,[...pd.at,z+bottom+pd.diameter],[...pd.at,z+2.85],.004,materials.noir);
 // L-shaped corner sofa: back along the north wall, backless chaise along the front wall.
 const s=layout.living.sofa,sf=group(parent,'Corner sofa with chaise');
 // 15 Dec 2026: upholstery reads as soft rounded forms; footprints and heights are unchanged.
 for(const b of [s.main,s.chaise])soft(sf,...b,z+s.base,z+s.seat,materials.fabric,.04);
 soft(sf,...s.back,z+s.seat-.07,z+s.backTop,materials.fabric,.06).name='sofa back';
 soft(sf,...s.arm,z+s.seat-.07,z+s.armTop,materials.fabric,.06).name='sofa arm';
 for(let y=s.main[1]+.02;y<s.arm[1]-.1;y+=(s.arm[1]-s.main[1])/2)soft(sf,s.main[0]+.02,y,s.back[0],y+(s.arm[1]-s.main[1])/2-.04,z+s.seat,z+s.cushionTop,materials.linen,.05);
 soft(sf,s.chaise[0]+.02,s.chaise[1]+.02,s.back[0],s.chaise[3]-.02,z+s.seat,z+s.cushionTop,materials.linen,.05).name='chaise cushion';
 const c=layout.living.coffeeTable,l=group(parent,'R20 round coffee table');
 cylinder(l,...c.centre,z+c.top-.04,z+c.top,c.radius,materials.oak,32);
 cylinder(l,...c.centre,z,z+c.top-.04,c.radius*.55,materials.oak,32);
 return g;
}

// 23 Dec 2026: the small seat at the north end of the front gallery, from photograph 17 (owner decision).
export function addGallerySeat({parent,z,box,soft=box,materials}){
 const s=layout.gallerySeat,g=group(parent,'Front gallery seat and mirror');
 box(g,...s.bench,z+s.benchZ[0],z+s.benchZ[1],materials.oak).name='gallery bench';
 soft(g,...s.cushion,z+s.benchZ[1],z+s.seat,materials.fabric,.03).name='gallery bench cushion';
 box(g,...s.back,z+s.benchZ[1],z+s.backTop,materials.oak).name='gallery bench back';
 box(g,...s.ledge,z+s.ledgeZ[0],z+s.ledgeZ[1],materials.oak).name='gallery side ledge';
 // Pebble outline, a little narrower at the top. Local x runs along the wall, local z into the wall.
 const m=s.mirror,wall=s.bench[2],pebble=(w,h,depth,back,material,name)=>{
  const shape=new THREE.Shape();for(let i=0;i<=48;i++){const t=i/48*Math.PI*2,r=c=>Math.sign(c)*Math.abs(c)**.8,v=h/2*r(Math.sin(t)),u=w/2*(r(Math.cos(t))*(1-.09*Math.sin(t))+.05*Math.sin(t)*Math.cos(t/2)**2)/1.06;i?shape.lineTo(-u,v):shape.moveTo(-u,v);}
  const o=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),material);
  o.rotation.y=Math.PI/2;o.position.set(wall-back-depth-3,z+m.bottom+m.height/2,4.85-m.centreY);o.name=name;g.add(o);};
 pebble(m.width,m.height,m.depth-.004,0,materials.dark,'gallery mirror frame');
 pebble(m.width-2*m.frame,m.height-2*m.frame,.004,m.depth-.004,materials.mirror,'gallery mirror');
 return g;
}

export function addRearScreen({parent,z,box,materials}){
 const s=layout.rearScreen,[x0,y0,x1,y1]=s.box,g=group(parent,'R20 north drying-balcony louvre screen');
 const [depth,thick]=s.blade,cx=(x0+x1)/2;
 for(const [lo,hi] of [[0,.04],[s.top-.04,s.top]])box(g,cx-depth/2,y0,cx+depth/2,y1,z+lo,z+hi,materials.louvre);
 for(let y=y0+.02;y+thick<=y1-.02+1e-9;y+=s.pitch)box(g,cx-depth/2,y,cx+depth/2,y+thick,z+.04,z+s.top-.04,materials.louvre).name='vertical louvre blade';
 return g;
}

export function addTerrace({parent,z,box,soft=box,cylinder,materials}){
 const t=layout.terrace,g=group(parent,'R20 terrace pergola, bench and planters');
 const p=t.pergola,[x0,y0,x1,y1]=p.box,s=p.post,[bd,bw]=p.beam,top=z+p.height;
 for(const x of [x0,x1-s])for(const y of [y0,y1-s])box(g,x,y,x+s,y+s,z,top,materials.noir).name='pergola post';
 for(const x of [x0,x1-bw])box(g,x,y0,x+bw,y1,top-bd,top,materials.noir).name='pergola beam';
 for(const y of [y0,y1-bw])box(g,x0,y,x1,y+bw,top-bd,top,materials.noir).name='pergola beam';
 for(let y=y0+p.purlinPitch;y<y1-.1;y+=p.purlinPitch)box(g,x0,y,x1,y+.04,top,top+.05,materials.noir);
 box(g,x0,y0,x1,y1,top+.05,top+.065,materials.bamboo).name='bamboo chick-blind shade';
 // 18 Dec 2026: the L bench, square table, planter box, wall lights and water-tank yard.
 const b=t.bench;
 for(const q of b.boxes){
  box(g,...q,z,z+b.seat,materials.ivory).name='masonry bench';
  soft(g,q[0]+.02,q[1]+.02,q[2]-.02,q[3]-.02,z+b.seat,z+b.seat+.07,materials.linen,.03);
 }
 const [side,rear]=b.boxes,L=t.lights;
 if(L.benchStrip){box(g,side[2],side[1]+.05,side[2]+.012,rear[1],z+b.seat-.05,z+b.seat-.02,materials.glow).name='terrace bench light';
  box(g,rear[0],rear[1]-.012,rear[2]-.05,rear[1],z+b.seat-.05,z+b.seat-.02,materials.glow).name='terrace bench light';}
 const tc=t.table.centre,h=t.table.size/2;
 box(g,tc[0]-h,tc[1]-h,tc[0]+h,tc[1]+h,z+.7,z+.74,materials.oak).name='terrace table';cylinder(g,...tc,z,z+.7,.045,materials.noir);
 for(const [x,y,r] of t.planters){
  cylinder(g,x,y,z,z+.6,r,materials.ivory,20).name='large planter';
  const leaves=new THREE.Mesh(new THREE.IcosahedronGeometry(r*1.1,1),materials.plant);
  leaves.position.copy(cylinder(g,x,y,z+.6,z+.62,r*.9,materials.soil,20).position);leaves.position.y=z+.95;leaves.scale.y=1.2;g.add(leaves);
 }
 const pb=t.planterBox,q=pb.box;box(g,...q,z,z+pb.height,materials.ivory).name='planter box';
 box(g,q[0]+.05,q[1]+.05,q[2]-.05,q[3]-.05,z+pb.height,z+pb.height+.14,materials.plant);
 const [ud,uw,uh]=L.upDown.size,ux=L.upDown.x,uz=z+L.upDown.height;
 for(const y of L.upDown.y){box(g,ux,y-uw/2,ux+ud,y+uw/2,uz-uh/2,uz+uh/2,materials.noir).name='terrace up-and-down light';
  for(const s of [-1,1])box(g,ux+.01,y-uw/2+.01,ux+ud-.01,y+uw/2-.01,uz+s*uh/2-.004,uz+s*uh/2+.004,materials.glow);}
 const low=(x,y,d)=>{const x0=Math.min(x,x+d*.035),x1=Math.max(x,x+d*.035),c=z+L.low.height;box(g,x0,y-.09,x1,y+.09,c,c+.05,materials.noir).name='terrace low light';box(g,x0+.005,y-.08,x1-.005,y+.08,c-.006,c,materials.glow);};
 for(const y of L.low.stairWall)low(ux,y,1);
 for(const y of L.low.planterBox)low(q[0],y,-1);
 addWaterYard({parent:g,z,box,cylinder,materials});
 return g;
}

// 18 Dec 2026: the south-west corner holds the water tank behind a slatted screen with a gate.
function addWaterYard({parent,z,box,cylinder,materials}){
 const w=layout.terrace.waterYard,g=group(parent,'Water tank yard'),t=w.tank,s=w.screen,[x0,x1]=s.x,mid=(x0+x1)/2,f=.05;
 box(g,...t.base,z,z+t.baseHeight,materials.concrete).name='tank base';
 const foot=z+t.baseHeight;cylinder(g,...t.centre,foot,foot+t.height-.08,t.diameter/2,materials.white,36).name='water tank';
 cylinder(g,...t.centre,foot+t.height-.08,foot+t.height,.21,materials.white,24).name='water tank lid';
 box(g,x0,s.wallY[0],x1,s.wallY[1],z,z+s.wallHeight,materials.wall).name='tank yard wall';
 const slats=(y0,y1,lo,hi,name)=>{
  for(const [a,b] of [[y0,y0+f],[y1-f,y1]])box(g,mid-.025,a,mid+.025,b,lo,hi,materials.noir);
  for(const [a,b] of [[lo,lo+f],[hi-f,hi]])box(g,mid-.025,y0,mid+.025,y1,a,b,materials.noir);
  const n=Math.floor((y1-y0-2*f-s.gap)/(s.slat+s.gap)),pitch=(y1-y0-2*f+s.slat)/(n+1);
  for(let i=1;i<=n;i++){const y=y0+f-s.slat+i*pitch;box(g,mid-.012,y,mid+.012,y+s.slat,lo+f,hi-f,materials.wood).name=name;}
 };
 slats(...s.wallY,z+s.wallHeight,z+s.top,'tank yard screen slat');
 slats(...w.gate.y,z+w.gate.floorGap,z+w.gate.top,'tank yard gate slat');
 for(const [a,b] of [[w.box[1],w.gate.y[0]],[w.gate.y[1],s.wallY[0]]])box(g,mid-.03,a,mid+.03,b,z,z+s.top,materials.noir).name='tank yard gate post';
}

// Which side of a wall a window's room is on: +1 toward larger plan x/y, -1 toward smaller.
export const windowRoomSide=o=>o.axis==='h'?(o.y<4.85?1:-1):(o.x<3?1:-1);

// 7 Nov 2026 window style: an oak box pelmet over each bedroom and living/dining window, on the
// room side, concealing the curtain track. It never runs into a wardrobe beside the window.
export function addWindowDressing({parent,level,z,openings,rooms,storageBoxes,box,materials}){
 const w=layout.windows,pl=w.pelmet,g=group(parent,'Window pelmets');
 for(const o of openings.filter(o=>o.kind==='window')){
  const side=windowRoomSide(o),face=o.axis==='h'?(side>0?o.y+o.t:o.y):(side>0?o.x+o.t:o.x);
  const probe=face+side*.3,mid=(o.axis==='h'?o.x:o.y)+o.w/2;
  const at=o.axis==='h'?[mid,probe]:[probe,mid];
  const room=rooms.find(r=>(r.regions??[r.box]).some(b=>at[0]>=b[0]&&at[0]<=b[2]&&at[1]>=b[1]&&at[1]<=b[3]));
  if(!room||!pl.rooms.includes(room.id))continue;
  const start=o.axis==='h'?o.x:o.y;let a0=start-pl.overhang,a1=start+o.w+pl.overhang;
  const n0=Math.min(face,face+side*pl.depth),n1=Math.max(face,face+side*pl.depth);
  for(const b of storageBoxes){
   const [b0,b1,bn0,bn1]=o.axis==='h'?[b[0],b[2],b[1],b[3]]:[b[1],b[3],b[0],b[2]];
   if(Math.min(bn1,n1)-Math.max(bn0,n0)<=1e-6||Math.min(b1,a1)-Math.max(b0,a0)<=1e-6)continue;
   if((b0+b1)/2<mid)a0=Math.max(a0,b1);else a1=Math.min(a1,b0);
  }
  const lo=z+o.sill+o.height+pl.gapAboveHead,hi=lo+pl.height;
  box(g,...(o.axis==='h'?[a0,n0,a1,n1]:[n0,a0,n1,a1]),lo,hi,materials.oak).name=`pelmet ${room.id}`;
 }
 return g;
}

// 23 Dec 2026 (owner decision): open oak shelves with cane panels between the sofa and the dining table. Replaces the slatted screen of 25 Oct.
export function addLivingDivider({parent,z,box,materials}){
 const s=layout.living.divider,[x0,y0,x1,y1]=s.box,t=s.board,b=s.base,d=b.doors,g=group(parent,'Living/dining cane shelf divider');
 box(g,x0+.03,y0+.03,x1,y1-.02,z,z+b.plinth,materials.noir).name='divider plinth';
 box(g,x0,y0,x1,y1,z+b.plinth,z+b.top-b.worktop,materials.oak).name='divider cabinet';
 box(g,x0-.01,y0-.01,x1,y1+.01,z+b.top-b.worktop,z+b.top,materials.oak).name='divider cabinet top';
 // Narrow doors on the free part only; the sofa arm stands in front of the rest.
 const w=(d.to-d.from)/d.count,lo=z+b.plinth+.012,hi=z+b.top-b.worktop-.012;
 for(let i=0;i<d.count;i++)box(g,d.from+i*w+.003,y0-d.thickness,d.from+(i+1)*w-.003,y0,lo,hi,materials.oak).name='divider door';
 for(let i=0;i<d.count;i+=2)box(g,d.from+(i+1)*w-.02,y0-d.thickness-.012,d.from+(i+1)*w+.02,y0-d.thickness,hi-.07,hi-.055,materials.noir).name='divider door pull';
 // The free end is cut at an angle, so the end sofa seat sees the whole TV past it.
 const e=s.endCut;for(const x of s.uprights)box(g,x,x===x0?e.backY:y0+.01,x+t,y1-.01,z+b.top,z+s.height,materials.oak).name='divider upright';
 const plank=new THREE.Shape([[e.frontX,y0+.01],[x1,y0+.01],[x1,y1-.01],[x0,y1-.01],[x0,e.backY]].map(([x,y])=>new THREE.Vector2(x-3,y)));
 for(const h of s.shelves){const o=new THREE.Mesh(new THREE.ExtrudeGeometry(plank,{depth:t,bevelEnabled:false}),materials.oak);o.rotation.x=-Math.PI/2;o.position.set(0,z+h,4.85);o.castShadow=o.receiveShadow=true;o.name='divider shelf';g.add(o);}
 const ym=(y0+y1)/2,floor=[b.top,...s.shelves.slice(0,-1).map(h=>h+t)];
 for(const [i,j] of s.cane)box(g,s.uprights[i]+t,ym-s.caneThickness/2,s.uprights[i+1],ym+s.caneThickness/2,z+floor[j],z+s.shelves[j],materials.caneWeb).name='divider cane panel';
 return g;
}

