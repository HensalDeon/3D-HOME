import {addTvJoineryPreview} from './tv-joinery-preview.js';
import * as THREE from 'three';
import {facadeBand,bandOutline,cornerOutside,balconyInfill,groundReturn,groundOutsideCorner} from './facade.js';
import {revision} from './revision.js';
import storage from './storage-layout.json' with {type:'json'};
import fitout from './fitout-layout.json' with {type:'json'};
import finishes from './finishes.json' with {type:'json'};
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {addStorageJoinery,addStorageBed} from './storage-joinery.js';
import {addKitchenJoinery,addDiningAndLiving,addGallerySeat,addRearScreen,addTerrace,addWindowDressing,addLivingDivider,windowRoomSide} from './fitout-joinery.js';
import {addDiningUnderStair,addLivingWithTvWall} from './dining-layout.js';
import {addCeilingLights} from './ceiling-lights.js';
import {plan,LEVELS,rooms as planRooms,openingsFor as planOpenings,wallPieces,stairTreads,STAIR_STRUCTURE,stairBeamZones,stairFlights,stairLandingSlabs,FRAME,ENVELOPE,ROOF_HEAD} from './geometry.js';
// `layout` builds a second interior on the same walls, stair and outside (24 Dec 2026, dining-layout.js).
export function createHouse({layout=null}={}){
 const openingsFor=level=>planOpenings(level,layout),rooms=layout?planRooms.map(r=>layout.rooms[r.id]?{...r,...layout.rooms[r.id]}:r):planRooms;
 const root=new THREE.Group(),levels={},pickables=[],labels=[],wallMaterials=[],furnitureGroups=[],facades=[],dimensions=new THREE.Group();root.add(dimensions);let ceilingLights;const siteDimensions=new THREE.Group(),roofDimensions=new THREE.Group();dimensions.add(siteDimensions,roofDimensions);
 // `finish` tags a material for the browser-only textures in realism.js. Material.clone() copies
 // userData, so the per-level wall, aperture and cutaway clones keep their tag.
 const mat=(color,extra={},finish)=>{const m=new THREE.MeshStandardMaterial({color,roughness:.8,...extra});if(finish)m.userData.finish=finish;return m;};
 // 15 Dec 2026: display colours follow the style reference palette via finishes.json.
 const C=finishes.colours;
 const materials={wall:mat(C.wall,{roughness:.92},'plaster'),stone:mat(C.stone,{roughness:.55},'stone'),concrete:mat('#b7bab2',{roughness:.95}),dark:mat(C.dark,{roughness:.7}),wood:mat('#956b49'),oak:mat(C.oak,{roughness:.62},'oak'),fabric:mat(C.fabric,{roughness:.95},'fabric'),linen:mat(C.linen,{roughness:.95},'fabric'),beige:mat(C.beige),green:mat('#738e76'),tile:mat('#dce8e2'),glass:mat(C.glass,{transparent:true,opacity:.2,roughness:.04,metalness:0,depthWrite:false,side:THREE.DoubleSide}),obscured:mat('#d9e1de',{transparent:true,opacity:.8,roughness:.45}),metal:mat(C.metal,{metalness:.75,roughness:.32}),soil:mat('#a3ad8d'),grass:mat('#b5c1a0',{roughness:1},'grass'),pave:mat('#d9dbc9'),water:mat('#809f98'),white:mat('#f5f3e8',{roughness:.35}),mirror:mat(C.mirror,{metalness:.9,roughness:.05}),
  // R12 reference palette: medium-tone oak for the panel/shelves/nook, warm beige fronts, near
  // black for the screen, balustrade and plumbing, and a warm emissive for the concealed strips.
  ivory:mat('#e7dece',{roughness:.85}),noir:mat('#1e2220',{roughness:.55}),glow:mat('#f7e3bd',{emissive:'#f0c07a',emissiveIntensity:.95,roughness:.6}),
  aluminium:mat('#d4d5d1',{metalness:.35,roughness:.45}),ledWarm:mat('#fff0d2',{emissive:'#ffdf9e',emissiveIntensity:1.1,roughness:.6}),ledNeutral:mat('#fbfbf6',{emissive:'#f1f3ee',emissiveIntensity:1.1,roughness:.6})};
 // R20 exterior and fit-out finishes from fitout-layout.json, which the drawings read too.
 Object.assign(materials,{wood:mat(fitout.exterior.timber,{roughness:.75},'timber'),grain:mat(fitout.exterior.timberGrain),pave:mat(fitout.exterior.paving,{roughness:.95},'paver'),
  rearDoor:mat(fitout.exterior.rearDoor,{roughness:.6}),louvre:mat(fitout.exterior.timber,{metalness:.2,roughness:.6}),
  bathFloor:mat(fitout.bathrooms.floor,{roughness:.85},'bathTile'),bamboo:mat('#c9a46b',{transparent:true,opacity:.82,roughness:.9}),cane:mat('#c9a46b',{roughness:.95}),caneWeb:mat(fitout.living.divider.caneColour,{roughness:.85},'cane'),cord:mat('#d8c8a6',{roughness:.95}),plant:mat('#5f7d58')});
 materials.tile=materials.bathFloor;
 const bedAccents=Object.fromEntries(Object.entries(finishes.bedAccents).filter(([k])=>k!=='basis').map(([k,c])=>[k,mat(c,{roughness:.95},'fabric')]));
 const V=(x,h,y)=>new THREE.Vector3(x-3,h,4.85-y);
 function box(g,x0,y0,x1,y1,bottom,top,m){if(x1-x0<.00001||y1-y0<.00001||top-bottom<.00001)return;const o=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,top-bottom,y1-y0),m);o.position.copy(V((x0+x1)/2,(bottom+top)/2,(y0+y1)/2));o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
 // 15 Dec 2026: upholstery and bedding as rounded boxes. Same plan bounds and heights as box(),
 // so every clearance test reads the same footprint; only the edges soften.
 function soft(g,x0,y0,x1,y1,bottom,top,m,radius=.035){if(x1-x0<.00001||y1-y0<.00001||top-bottom<.00001)return;const o=new THREE.Mesh(new RoundedBoxGeometry(x1-x0,top-bottom,y1-y0,3,radius),m);o.position.copy(V((x0+x1)/2,(bottom+top)/2,(y0+y1)/2));o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
 // An inclined slab whose top face lies on the a-b segment given as (plan y, absolute height).
 // `depth` is the slab's VERTICAL depth below that line, which is how STAIR_STRUCTURE states the
 // waist zone and how stairSoffit() reads it, and the end faces are vertical, so the slab covers
 // exactly the plan span it is given. It was previously a rotated box, which made `depth` a
 // PERPENDICULAR thickness (0.208 m became a 0.255 m vertical drop) and left the ends square to
 // the slope, so they overran the flight in plan. Both made the modelled soffit disagree with the
 // drawn one - by 66 mm down the rake, and by 0.13 m of plan overrun at the foot.
 function slopedSlab(g,x0,x1,a,b,depth,m){
  const [p,q]=a[0]<=b[0]?[a,b]:[b,a];
  const shape=new THREE.Shape();
  [[p[0],p[1]-depth],[q[0],q[1]-depth],[q[0],q[1]],[p[0],p[1]]]
   .forEach(([y,hh],i)=>i?shape.lineTo(y-4.85,hh):shape.moveTo(y-4.85,hh));
  shape.closePath();
  const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:x1-x0,bevelEnabled:false}),m);
  // Local x maps to -world z (plan y), local y to height, local z to world x (plan x).
  mesh.rotation.y=Math.PI/2;mesh.position.set(x0-3,0,0);mesh.name='RCC waist slab';
  mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);return mesh;
 }
 // A plate of constant thickness in x, whose face profile is an arbitrary polygon given in
 // (plan y, height above the level datum). R12 needs it for the raking backing panel: the
 // diagonal under the flight has to be one straight edge, not a stack of steps.
 function profilePrism(g,x0,thickness,pts,z,m){
  const shape=new THREE.Shape();
  pts.forEach(([y,h],i)=>i?shape.lineTo(y-4.85,z+h):shape.moveTo(y-4.85,z+h));
  shape.closePath();
  const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:false}),m);
  // Local x maps to -world z (plan y), local y to height, local z to world x (plan x).
  mesh.rotation.y=Math.PI/2;mesh.position.set(x0-3,0,0);
  mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);return mesh;
 }
 function rod(g,a,b,r,m){const av=V(a[0],a[2],a[1]),bv=V(b[0],b[2],b[1]),d=bv.clone().sub(av);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),7),m);mesh.position.copy(av.add(bv).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());mesh.castShadow=true;g.add(mesh);return mesh;}
 function cylinder(g,x,y,b,t,r,m,segments=24){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,t-b,segments),m);o.position.copy(V(x,(b+t)/2,y));o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
 function line(g,pts,color='#78967b',dashed=false){const geo=new THREE.BufferGeometry().setFromPoints(pts.map(p=>V(p[0],p[2],p[1])));const o=new THREE.Line(geo,dashed?new THREE.LineDashedMaterial({color,dashSize:.12,gapSize:.09}):new THREE.LineBasicMaterial({color}));o.computeLineDistances();g.add(o);return o;}
 function label(text,detail,x,y,h,level,type='room',room=null){labels.push({text,detail,position:V(x,h,y),level,type,room});}
 function rail(g,x0,y0,x1,y1,z,height=1.1,glass=false){
  rod(g,[x0,y0,z+height],[x1,y1,z+height],.022,glass?materials.wood:materials.dark);
  const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/(glass?1.15:.12));
  for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;rod(g,[x,y,z+.04],[x,y,z+height],glass?.015:.009,materials.dark);}
  if(glass)box(g,Math.min(x0,x1)-.009,Math.min(y0,y1)-.009,Math.max(x0,x1)+.009,Math.max(y0,y1)+.009,z+.12,z+height-.04,materials.glass);
 }
 function opening(g,o,z,facade=false){
  const {x,y,w,t,axis,sill,height,kind,swing,hinge,flat}=o,h=z+sill;
  if(kind==='opening'||kind==='joinery')return;
  const isDoor=kind==='door'||kind==='pocket'||kind==='surface-slider',m=kind==='obscured'?materials.obscured:materials.glass;
  const frame=(start,end,low,high,material=materials.dark)=> axis==='h'?box(g,x+start,y+t*.35,x+end,y+t*.65,low,high,material):box(g,x+t*.35,y+start,x+t*.65,y+end,low,high,material);
  if(isDoor){
   frame(0,.035,h,h+height);frame(w-.035,w,h,h+height);frame(0,w,h+height-.035,h+height);
   if(kind==='surface-slider'){
    if(axis==='h'){
     box(g,x-w,y-.045,x,y-.02,h,h+height-.035,materials.oak);
     box(g,x-w,y-.055,x+w,y-.015,h+height+.02,h+height+.05,materials.metal);
    }else{
     box(g,x-.035,y+w,x-.01,y+2*w,h,h+height-.035,materials.oak);
     box(g,x-.045,y,x-.01,y+2*w,h+height+.02,h+height+.05,materials.metal);
    }
   }else if(kind==='pocket'){
    // Shown open, leaf parked on bedroom side of the long wall as in the drawing.
    box(g,x-.035,y+w,x-.01,y+2*w,h,h+height-.035,materials.oak);
   }else{
    const hx=axis==='h'?(hinge==='lo'?x:x+w):(swing>0?x+t:x),hy=axis==='h'?(swing>0?y+t:y):(hinge==='lo'?y:y+w);
    // R20: the rear work-area door is charcoal; the front door and internal leaves stay oak.
    const leaf=axis==='h'&&y>=8.2&&z<1?materials.rearDoor:materials.oak;
    // 23 Dec 2026: a `flat` leaf folds back 180 degrees and is shown parked on the wall beside the opening.
    if(flat){const far=hinge==='lo'?hx-w:hx+w;box(g,Math.min(hx,far),Math.min(hy+swing*.02,hy+swing*.06),Math.max(hx,far),Math.max(hy+swing*.02,hy+swing*.06),h,h+height-.035,leaf).name='folded door leaf';
     const hand=hinge==='lo'?far+.06:far-.16;box(g,hand,Math.min(hy+swing*.06,hy+swing*.10),hand+.10,Math.max(hy+swing*.06,hy+swing*.10),h+1.0,h+1.025,materials.noir).name='folded door handle';}
    else if(axis==='h')box(g,hx-.02,Math.min(hy,hy+swing*w),hx+.02,Math.max(hy,hy+swing*w),h,h+height-.035,leaf);
    else box(g,Math.min(hx,hx+swing*w),hy-.02,Math.max(hx,hx+swing*w),hy+.02,h,h+height-.035,leaf);
    const pts=[];const start=axis==='h'?(hinge==='lo'?0:Math.PI):(hinge==='lo'?Math.PI/2:-Math.PI/2);
    const end=axis==='h'?(swing>0?Math.PI/2:-Math.PI/2):(swing>0?0:Math.PI);
    let delta=end-start;if(delta>Math.PI)delta-=2*Math.PI;if(delta< -Math.PI)delta+=2*Math.PI;if(flat)delta*=2;
    for(let i=0;i<=18;i++){const a=start+delta*i/18;pts.push([hx+Math.cos(a)*w,hy+Math.sin(a)*w,z+.016]);}line(g,pts,'#9aa68c',true);
   }
   return;
  }
  frame(0,w,h,h+.045);frame(0,w,h+height-.045,h+height);frame(0,.045,h,h+height);frame(w-.045,w,h,h+height);
  // Panel count matches the drawings' glazing(): the 1.50 m tall windows are three-panel sliders.
  const panels=w>1.3||height>1.6?3:2;
  for(let i=1;i<panels;i++)frame(w*i/panels-.012,w*i/panels+.012,h,h+height).name='window mullion';
  frame(.04,w-.04,h+.045,h+height-.045,m);
  // 7 Nov 2026: clear windows get an oak lining on the room-side reveal and horizontal charcoal
  // safety-grill flat bars between the glass and the room. Obscured vents keep the plain frame.
  // 18 Dec 2026: front and rear windows get a charcoal outer reveal, so no white wall edge shows
  // between the charcoal or oak facade and the charcoal sash (fitout.exterior.facadeFinish).
  if(kind==='window'&&axis==='h'&&(y<.5||y>9)){
   const out=windowRoomSide(o)>0?[-.003,t*.35]:[t*.65,t+.003],rv=(a0,a1,low,high)=>box(g,x+a0,y+out[0],x+a1,y+out[1],low,high,materials.dark).name='window outer reveal';
   const lt=.012;rv(0,lt,h,h+height);rv(w-lt,w,h,h+height);rv(0,w,h,h+lt);rv(0,w,h+height-lt,h+height);
  }
  if(kind==='window'){
   const side=windowRoomSide(o),[d0,d1]=side>0?[t*.65,t]:[0,t*.35],lt=fitout.windows.lining.depth;
   const face=(a0,a1,n0,n1,low,high,mt)=>axis==='h'?box(g,x+a0,y+n0,x+a1,y+n1,low,high,mt):box(g,x+n0,y+a0,x+n1,y+a1,low,high,mt);
   face(0,lt,d0,d1,h,h+height,materials.oak);face(w-lt,w,d0,d1,h,h+height,materials.oak);
   face(0,w,d0,d1,h,h+lt,materials.oak);face(0,w,d0,d1,h+height-lt,h+height,materials.oak);
   const gr=fitout.windows.grill,[g0,g1]=side>0?[t*.68,t*.68+gr.bar[1]]:[t*.32-gr.bar[1],t*.32];
   for(let zz=h+gr.pitch;zz<h+height-.03;zz+=gr.pitch)face(lt,w-lt,g0,g1,zz-gr.bar[0]/2,zz+gr.bar[0]/2,materials.noir).name='window grill bar';
  }
 }
 // 15 Dec 2026: charcoal hoods over the south-wall stair windows, from fitout.exterior.windowHoods.
 // 23 Dec 2026: and over the two tall windows on the north wall.
 function windowHoods(g,level,z){
  const hd=fitout.exterior.windowHoods;
  for(const o of openingsFor(level).filter(o=>o.kind==='window'&&o.axis==='v'&&(o.x<1&&hd.walls.includes('south')||o.x>5&&hd.walls.includes('north')))){
   const north=o.x>5,x0=north?o.x+o.t:o.x-hd.projection,x1=x0+hd.projection,y0=o.y-hd.overhang,y1=o.y+o.w+hd.overhang,b=z+o.sill+o.height+hd.gapAboveHead;
   box(g,x0,y0,x1,y1,b,b+hd.thickness,materials.noir).name='window hood';
   for(const [c0,c1] of [[y0,y0+hd.cheekThickness],[y1-hd.cheekThickness,y1]])box(g,x0,c0,x1,c1,b-hd.cheekHeight,b,materials.noir).name='window hood cheek';
  }
 }
 // 17 Dec 2026: a slim cantilevered canopy over the rear work area and its steps, from
 // fitout.exterior.workCanopy. It replaces the black posts and beam of the drawings and photographs.
 function workCanopy(g,z){
  const c=fitout.exterior.workCanopy,[x0,y0,x1,y1]=c.box,top=z+c.top;
  box(g,x0,y0-.02,x1,y1,top-c.thickness,top,materials.wall).name='rear work canopy';
  box(g,x0,y1-c.drip.depth,x1,y1,top-c.thickness-c.drip.height,top-c.thickness,materials.dark).name='rear work canopy drip edge';
  // 23 Dec 2026: wall from the canopy up to the slab, so wind cannot drive rain in over the canopy.
  const [a0,b0,a1,b1]=c.wallAbove.box;box(g,a0,b0,a1,b1,top-c.thickness,z+c.wallAbove.top,materials.wall).name='rear work canopy wall above';
 }
 // 15 Dec 2026: one window-mounted exhaust fan per ensuite, centred in its high obscured vent.
 function exhaustFans(g,level,z){
  const ef=fitout.bathrooms.exhaustFans,ops=openingsFor(level);
  for(const u of ef.units.filter(u=>u.level===level)){
   const o=ops.find(o=>o.kind==='obscured'&&(u.wall==='rear'?o.axis==='h'&&o.y>=8.2&&Math.abs(o.x-u.at)<1e-6:o.axis==='v'&&o.x>5&&Math.abs(o.y-u.at)<1e-6));
   if(!o)throw new Error(`no vent for the ${u.room} exhaust fan`);
   const dir=windowRoomSide(o)>0?1:-1,mid=(o.axis==='h'?o.y:o.x)+o.t/2,along=(o.axis==='h'?o.x:o.y)+o.w/2,zc=z+o.sill+o.height/2,r=ef.diameter/2;
   const fan=new THREE.Group();fan.name=`${u.room} exhaust fan`;g.add(fan);
   const disc=(n0,n1,rad,m,name)=>{const len=Math.abs(n1-n0),c=(n0+n1)/2,mesh=new THREE.Mesh(new THREE.CylinderGeometry(rad,rad,len,32),m);
    mesh.position.copy(o.axis==='h'?V(along,zc,c):V(c,zc,along));if(o.axis==='h')mesh.rotation.x=Math.PI/2;else mesh.rotation.z=Math.PI/2;mesh.name=name;fan.add(mesh);return mesh;};
   // Room side: white housing from the glass plane, with a pale grille face.
   disc(mid,mid+dir*ef.depth,r+.02,materials.white,'exhaust fan housing');
   disc(mid+dir*ef.depth,mid+dir*(ef.depth+.004),r-.015,materials.metal,'exhaust fan grille');
   // Outside: a slim charcoal louvred back-draft cowl in the outer reveal.
   const o0=mid,o1=mid-dir*(o.t/2+.012),s=r+.03,slab=(a0,a1,z0,z1)=>o.axis==='h'?box(fan,a0,Math.min(o0,o1),a1,Math.max(o0,o1),z0,z1,materials.noir):box(fan,Math.min(o0,o1),a0,Math.max(o0,o1),a1,z0,z1,materials.noir);
   for(let i=0;i<4;i++){const zz=zc-s+.02+i*(2*s-.04)/3;slab(along-s,along+s,zz-.012,zz+.012).name='exhaust fan cowl louvre';}
   for(const a of [along-s,along+s-.015])slab(a,a+.015,zc-s,zc+s).name='exhaust fan cowl side';
  }
 }
 function furniture(g,level,z){
  const f=new THREE.Group();g.add(f);furnitureGroups.push(f);
  function chair(x,y,w=.45,face='y0',seat=materials.fabric){const start=f.children.length;soft(f,x-w/2,y-w/2,x+w/2,y+w/2-.055,z+.34,z+.44,seat,seat===materials.oak?.012:.03);box(f,x-w/2,y+w/2-.065,x+w/2,y+w/2,z+.34,z+.80,materials.oak);for(const a of [-1,1])for(const b of [-1,1])rod(f,[x+a*(w/2-.045),y+b*(w/2-.045),z],[x+a*(w/2-.045),y+b*(w/2-.045),z+.35],.025,materials.oak);if(face!=='y0'){const g=new THREE.Group();g.name='Tailoring chair';g.position.copy(V(x,z,y));f.add(g);for(const o of f.children.slice(start,-1))g.attach(o);g.rotation.y=face==='x0'?-Math.PI/2:Math.PI/2;}}
  // R20 ensuite basin: wall-hung oak vanity, stone counter, under-counter bowl and a mirror cabinet,
  // all inside the published basin footprint. Kitchen and work-area sinks keep the plain basin.
  function vanity(x,y,w,d,axis){
   const b=axis==='x0'?[x,y-w/2,x+d,y+w/2]:[x-w/2,y,x+w/2,y+d],g=new THREE.Group();g.name='R20 ensuite vanity and mirror cabinet';f.add(g);
   box(g,...b,z+.45,z+.82,materials.oak);box(g,...b,z+.82,z+.86,materials.stone);
   box(g,b[0]+.05,b[1]+.06,b[2]-.05,b[3]-.04,z+.86,z+.862,materials.white);box(g,b[0]+.07,b[1]+.08,b[2]-.07,b[3]-.06,z+.862,z+.864,materials.water);
   const cab=axis==='x0'?[x,y-w/2,x+.12,y+w/2]:[x-w/2,y,x+w/2,y+.12];
   box(g,...cab,z+1.15,z+1.85,materials.mirror);box(g,...cab,z+1.13,z+1.15,materials.glow);
   const tap=axis==='x0'?[x+.04,y]:[x,y+.04];rod(g,[...tap,z+.86],[...tap,z+1.02],.012,materials.noir);
  }
  function basin(x,y,w,d,axis){if(d<.3)return vanity(x,y,w,d,axis);let b=axis==='x1'?[x-d,y-w/2,x,y+w/2]:axis==='x0'?[x,y-w/2,x+d,y+w/2]:axis==='y1'?[x-w/2,y-d,x+w/2,y]:[x-w/2,y,x+w/2,y+d];box(f,...b,z+.77,z+.86,materials.white);box(f,b[0]+.04,b[1]+.04,b[2]-.04,b[3]-.04,z+.861,z+.87,materials.water);rod(f,[(b[0]+b[2])/2,b[3]-.03,z+.86],[(b[0]+b[2])/2,b[3]-.03,z+1.02],.015,materials.metal);}
  for(const c of plan.levels[level]){const a=c.args;
   if(c.op==='bed'){const [x0,y0,x1,y1]=a;addStorageBed({parent:f,b:a.slice(0,4),z,box,materials});
     // 15 Dec 2026: soft bedding and an upholstered headboard as in the canonical bedroom photographs,
     // with a folded throw in the room's accent colour. Footprint and heights are unchanged.
     const cx=(x0+x1)/2,cy=(y0+y1)/2,room=rooms.find(r=>r.level===level&&(r.regions??[r.box]).some(b=>cx>=b[0]&&cx<=b[2]&&cy>=b[1]&&cy<=b[3]));
     const accent=bedAccents[room?.id]??materials.green;
     soft(f,x0+.025,y0+.025,x1-.025,y1-.025,z+.3,z+.51,materials.linen,.06).name='mattress';soft(f,x0,y0,x0+.07,y1,z+.13,z+.98,materials.fabric,.03).name='upholstered headboard';
     soft(f,x0+.55,y0+.015,x1-.015,y1-.015,z+.5,z+.535,materials.linen,.016).name='duvet';soft(f,x1-.62,y0+.005,x1-.12,y1-.005,z+.53,z+.56,accent,.014).name='folded throw';
     for(let i=0;i<2;i++)soft(f,x0+.1,y0+.1+i*(y1-y0)/2,x0+.48,y0+(i+1)*(y1-y0)/2-.1,z+.51,z+.65,materials.linen,.06).name='pillow';}
   if(c.op==='chair'){
    const at=s=>s[0]===a[0]&&s[1]===a[1],workSeat=level==='first'&&storage.study.chairs.some(at);
    // Terrace chairs face their table across +x; tailoring chairs have oak seats. Since 15 Dec 2026 the
    // dining seats are two benches (fitout-joinery.js), so no ground-floor chair belongs to the dining set.
    const facesX=level==='roof'&&fitout.terrace.chairs.some(at);
    chair(...a.slice(0,3),workSeat?(a[0]<1.5?'x0':'x1'):facesX?(a[0]<fitout.terrace.table.centre[0]?'x1':'x0'):'y0',workSeat?materials.oak:materials.fabric);
   }
   if(c.op==='shower'){const[x0,y0,x1,y1]=a;box(f,x0,y0,x1,y1,z+.006,z+.04,materials.tile);
    // R20 recessed tiled niche on the back wall and a slim linear drain along the entry edge.
    const n=fitout.bathrooms.niche;box(f,x0+.3,y1-.006,x0+.3+n.width,y1,z+n.bottom,z+n.bottom+n.height,materials.beige);
    box(f,x0+.05,y0+.03,x1-.05,y0+.07,z+.04,z+.044,materials.metal);box(f,x0+.6,y0-.015,x1,y0,z+.04,z+1.95,materials.glass).name='shower glass';rod(f,[x0+.2,y1-.06,z+1],[x0+.2,y1-.06,z+2.05],.018,materials.metal).name='shower riser';rod(f,[x0+.2,y1-.06,z+2.05],[x0+.2,y1-.26,z+2.05],.025,materials.metal).name='shower arm';cylinder(f,x0+.2,y1-.26,z+2.01,z+2.05,.075,materials.metal).name='shower head';}
   if(c.op==='wc'){
    const[x,y,,projection,width]=a;
    if(projection){
     const wc=new THREE.Group();wc.name=`Compact WC ${level} ${x}`;f.add(wc);
     const w=width||.36;
     box(wc,x-.10,y-w/2,x,y+w/2,z+.22,z+.42,materials.white);
     const pan=cylinder(wc,x-(projection+.1)/2,y,z+.22,z+.43,w/2,materials.white);
     pan.scale.x=(projection-.1)/(w);pan.position.copy(V(x-(projection+.1)/2,z+.325,y));
     const seat=cylinder(wc,x-(projection+.1)/2,y,z+.43,z+.46,w/2-.018,materials.stone);seat.scale.x=(projection-.1)/w;
     box(wc,x-.014,y-.10,x,y+.10,z+.95,z+1.08,materials.metal);
    }else{
     box(f,x-.16,y-.21,x,y+.21,z+.22,z+.78,materials.white);const pan=cylinder(f,x-.43,y,z+.16,z+.43,.2,materials.white);pan.scale.x=1.3;cylinder(f,x-.44,y,z+.43,z+.46,.145,materials.stone);
    }
   }
   if(c.op==='basin')basin(...a.slice(0,5));
  }
  addStorageJoinery({parent:f,level,z,box,materials});
  if(level!=='roof'){
   const storageBoxes=storage.units.filter(u=>u.level===level).flatMap(u=>[...u.segments.map(s=>s.box),...(u.corner?[u.corner]:[])]);
   // 15 Dec 2026: pelmets are fixed to the wall above each window head, so they take a per-level oak
   // clone registered with the walls and are cut by the same wall-height plane instead of floating
   // over the room when the walls are lowered for the floor views.
   const pelmetOak=materials.oak.clone();wallMaterials.push({material:pelmetOak,level});
   addWindowDressing({parent:f,level,z,openings:openingsFor(level),rooms:rooms.filter(r=>r.level===level),storageBoxes,box,materials:{...materials,oak:pelmetOak}});
  }
  if(level==='ground'){
   for(const b of [fitout.kitchen.base.main,[3.25,8.5,4.4,8.95]]){const kitchen=b===fitout.kitchen.base.main,lift=kitchen?.08:0;
    // 23 Dec 2026: the kitchen base units stand on the same recessed charcoal plinth as the pantry.
    if(kitchen)box(f,b[0],b[1],b[2],b[3]-.03,z,z+.08,materials.noir).name='kitchen base plinth';
    box(f,...b,z+lift,z+.84,materials.oak);box(f,...b,z+.84,z+.9,materials.stone).name=kitchen?'sink run counter main':'';}
   box(f,.7,.29,1.32,.72,z+.905,z+.93,materials.dark);for(const x of [.86,1.16])cylinder(f,x,.49,z+.93,z+.94,.09,materials.metal);
   // R20: oak uppers, ivory loft bridge, end-wall pantry, housed fridge and inclined hood.
   addKitchenJoinery({parent:f,z,box,rod,materials});
   box(f,3.25,8.95,3.85,9.55,z,z+.86,materials.white);const drum=new THREE.Mesh(new THREE.CylinderGeometry(.20,.20,.02,24),materials.dark);drum.rotation.z=Math.PI/2;drum.position.copy(V(3.86,z+.43,9.25));f.add(drum);
   // Sofa: corner sofa with chaise, built in fitout-joinery.js from fitout-layout.json.
   // R14 joinery, under the lower flight. Geometry comes from under-stair-layout.json, which the
   // drawing scripts read too, and is checked against the real stair meshes as it is built.
   if(layout)addDiningUnderStair({parent:f,z,box,soft,cylinder,rod,profilePrism,materials});
   else addTvJoineryPreview({parent:f,stairs:g.getObjectByName('stairs'),z,box,profilePrism,cylinder,materials,V});
   // ---- R15 washbasin, in the same band as the TV joinery and facing the same way ----
   // Same 0.35 m depth and the same face plane (x = 1.04) as the TV cabinet, continuing that run
   // past its end bay to the bedroom wall. Geometry comes from under-stair-layout.json, which the
   // drawing scripts read too. The unit's front is now +x rather than -y, so the counter oversail,
   // the drawer line, the spout and the soap dispenser all run on the x axis instead of the y axis.
   const wash=new THREE.Group();wash.name='R15 washbasin in the lower-flight bay, continuing the TV run; basin faces east';f.add(wash);
   const w=revision.wash,fin=w.finish,b=w.box;
   // Full-height oak fin closing the TV run's end bay and screening the joinery from basin splash.
   // The second layout has its own wash screen in this place.
   if(!layout)box(wash,fin.divider.box[0],fin.divider.box[1],fin.divider.box[2],fin.divider.box[3],z,z+fin.divider.top,materials.oak);
   // The TV unit's own 30 mm oak backing, carried on behind the vanity to the bedroom wall.
   box(wash,fin.panelling.box[0],fin.panelling.box[1],fin.panelling.box[2],fin.panelling.box[3],z,z+fin.panelling.top,materials.oak);
   // R20: plain mirror in a thin oak frame on the backing; the backlit halo is gone.
   box(wash,fin.mirrorFrame.box[0],fin.mirrorFrame.box[1],fin.mirrorFrame.box[2],fin.mirrorFrame.box[3],z+fin.mirrorFrame.z[0],z+fin.mirrorFrame.z[1],materials.oak);
   box(wash,fin.mirror.box[0],fin.mirror.box[1],fin.mirror.box[2],fin.mirror.box[3],z+fin.mirror.z[0],z+fin.mirror.z[1],materials.mirror);
   // Floating oak vanity, 0.50 m clear under it, stone counter oversailing the front face by 12 mm.
   box(wash,b[0],b[1],b[2],b[3],z+fin.vanity.carcass[0],z+fin.vanity.carcass[1],materials.oak);
   box(wash,b[0],b[1],b[2]+.012,b[3],z+fin.vanity.counter[0],z+fin.vanity.counter[1],materials.stone);
   line(wash,[[b[2]+.014,b[1],z+.66],[b[2]+.014,b[3],z+.66]],'#8d704e');
   // R20: white under-counter basin below the stone counter; only its opening shows on top.
   box(wash,fin.bowl.box[0],fin.bowl.box[1],fin.bowl.box[2],fin.bowl.box[3],z+fin.bowl.z[0],z+fin.bowl.z[1],materials.white);
   box(wash,fin.bowl.box[0],fin.bowl.box[1],fin.bowl.box[2],fin.bowl.box[3],z+fin.vanity.counter[1],z+fin.vanity.counter[1]+.002,materials.white);
   box(wash,fin.bowl.box[0]+.02,fin.bowl.box[1]+.02,fin.bowl.box[2]-.02,fin.bowl.box[3]-.02,z+fin.vanity.counter[1]+.002,z+fin.vanity.counter[1]+.004,materials.water);
   // Simple black deck mixer behind the bowl; the spout now reaches out along x, over the bowl.
   rod(wash,[fin.tap.riser[0],fin.tap.riser[1],z+fin.tap.z[0]],[fin.tap.riser[0],fin.tap.riser[1],z+fin.tap.z[1]],.012,materials.noir);
   rod(wash,[fin.tap.riser[0],fin.tap.riser[1],z+fin.tap.z[1]],[fin.tap.spoutTo,fin.tap.riser[1],z+fin.tap.z[1]],.012,materials.noir);
   // R20: one charcoal wall sconce above the mirror replaces the soffit downlight, and a towel hook
   // on the basin side of the fin replaces the ring that was visible from the sofa.
   const sc=fin.sconce;cylinder(wash,sc.at[0],sc.at[1],z+sc.z[0],z+sc.z[1],sc.radius,materials.noir,16);
   cylinder(wash,sc.at[0],sc.at[1],z+sc.z[0]-.004,z+sc.z[0],sc.radius*.8,materials.glow,16);
   const hook=fin.towelHook;box(wash,hook.at[0]-.012,hook.at[1],hook.at[0]+.012,hook.at[1]+.04,z+hook.z-.012,z+hook.z+.012,materials.noir);
   // One soap dispenser, set between the fin and the bowl rather than inside the bowl footprint.
   box(wash,b[2]-.11,b[1]+.04,b[2]-.05,b[1]+.10,z+fin.vanity.counter[1],z+fin.vanity.counter[1]+.14,materials.linen);
   // 15 Dec 2026: 1.50 m table for six between two benches, cane pendant, coffee table.
   if(layout)addLivingWithTvWall({parent:f,z,box,soft,cylinder,materials});
   else{addDiningAndLiving({parent:f,z,box,soft,cylinder,rod,materials});addLivingDivider({parent:f,z,box,materials});}
   ceilingLights=addCeilingLights({parent:g,z,box,layout,materials});
  }else if(level==='first'){
   const work=new THREE.Group();work.name='Tailoring workbenches';f.add(work);
   for(const shelf of storage.study.shelves)for(const height of [1.35,1.65])box(work,...shelf,z+height,z+height+.025,materials.oak);
   for(const bench of storage.study.tables){
    const [x0,y0,x1,y1]=bench.box;box(work,x0,y0,x1,y1,z+.73,z+.77,materials.oak);
    // R20: solid oak waterfall end panels replace the dark legs.
    for(const y of [y0,y1-.025])box(work,x0,y,x1,y+.025,z,z+.73,materials.oak).name='oak waterfall end panel';
    for(let i=0;i<bench.stations;i++){
     const cy=y0+(i+.5)*(y1-y0)/bench.stations,cx=(x0+x1)/2;
     const machine=new THREE.Group();machine.name='Sewing machine';work.add(machine);
     box(machine,cx-.21,cy-.12,cx+.21,cy+.12,z+.77,z+.80,materials.dark);
     box(machine,cx-.18,cy-.10,cx-.09,cy+.10,z+.80,z+1.04,materials.dark);
     box(machine,cx-.18,cy-.08,cx+.16,cy+.08,z+.97,z+1.04,materials.dark);
     box(machine,cx+.11,cy-.05,cx+.15,cy+.05,z+.82,z+.98,materials.metal);
    }
   }
   addGallerySeat({parent:f,z,box,soft,materials});
   for(const y of [9.07,9.32])rod(f,[3.4,y,z+1.65],[5.6,y,z+1.65],.006,materials.metal);
  }else{
   // R20 terrace: pergola over B4/B5/C4/C5 (a later phase), L bench, table, planters, lights and tank yard.
   addTerrace({parent:g,z,box,soft,cylinder,materials});
  }
 }
 function cladding(g,x0,y0,x1,y1,z0,z1,vertical=false){box(g,x0,y0,x1,y1,z0,z1,materials.wood);if(vertical){for(let x=x0+.12;x<x1;x+=.12)box(g,x,y0-.001,x+.005,y1+.001,z0,z1,materials.grain);}else{for(let h=z0+.13;h<z1;h+=.13)box(g,x0,y0-.001,x1,y1+.001,h,h+.004,materials.grain);}}
 for(const level of Object.keys(LEVELS)){
  const z=LEVELS[level],g=new THREE.Group();g.name=level;root.add(g);levels[level]=g;const walls=new THREE.Group();g.add(walls);
  const wm=materials.wall.clone();wallMaterials.push({material:wm,level});
  if(level==='ground')box(g,...ENVELOPE.ground,0,z,materials.stone);
  else{ // Leave a genuine opening over both flights and the intermediate landing. R8: a slab
   // spans the envelope of the storey below, so the first-floor slab covers the 220 mm walls.
   // R10: the first-floor slab now runs to y = 4.2 under the arrival landing R9 extended to that
   // line; since 23 Dec 2026 the roof slab does too, and the first-floor slab is left out under the
   // corner landing and second step of the first-to-roof stair (roofStair.slabCut).
   const [wx,,,dy]=ENVELOPE[level==='first'?'ground':'first'];
   const cut=revision.roofStair.slabCut,south=level==='first'?[[wx,0,6,cut[1]],[wx,cut[1],cut[0],cut[3]],[cut[2],cut[1],6,cut[3]]]:[[wx,0,6,3.2]];
   for(const b of [...south,[wx,3.2,.15,6.1],[2.05,3.2,6,6.1],[.15,6.1,6,dy],[wx,6.1,.15,dy],[1.05,3.2,2.05,4.2]])box(g,...b,z-.15,z,materials.stone);
  }
  const pieces=wallPieces(level,layout);
  for(const p of pieces)box(walls,...p.box,z+p.bottom,z+p.top,wm);
  const apertureGroup=new THREE.Group();g.add(apertureGroup);apertureGroup.name='apertures';for(const o of openingsFor(level))opening(apertureGroup,o,z);
  if(level!=='roof'){windowHoods(apertureGroup,level,z);exhaustFans(apertureGroup,level,z);}
  if(level==='ground')workCanopy(apertureGroup,z);
  // Associate every aperture material with the same horizontal cut plane as the walls.
  apertureGroup.traverse(o=>{if(o.isMesh){o.material=o.material.clone();wallMaterials.push({material:o.material,level});}});
  for(const room of rooms.filter(r=>r.level===level)){
   // 15 Dec 2026: bedrooms take the accepted light-oak wood-look planks; common areas, kitchen and
   // study the matte pale stone-look tile; ensuites keep their R20 floor (finishes.json, fitout-layout.json).
   const F=finishes.floors,bath=room.id.includes('bath'),bed=/bed|master|child/.test(room.id);
   const m=bath?mat(fitout.bathrooms.floor,{roughness:.85},'bathTile'):bed?mat(F.bedroom,{roughness:.82},'plank'):mat(room.id.includes('kitchen')?F.kitchen:room.id.includes('study')?F.study:F.common,{roughness:.8},'floorTile');
   // Stair zones must preserve the stair opening; only use an invisible picking plane there.
   const isStair=room.id.includes('stair')||room.id==='r-head'||room.id==='g-wash'||room.id==='g-media';
   if(isStair){m.transparent=true;m.opacity=0;m.depthWrite=false;}
   for(const b of room.regions??[room.box]){const tile=box(g,...b,z+.002,z+.009,m);tile.userData.room=room;pickables.push(tile);}
   const[x0,y0,x1,y1]=room.box;label(room.name,room.dimensions,(x0+x1)/2,(y0+y1)/2,z+.18,level,'room',room);
  }
  if(level!=='roof'){
   // R6: a conceptual cast-in-situ RCC stair. A continuous waist slab runs under each flight and
   // is monolithic with the landing slabs, so nothing reads as a floating or cantilevered tread.
   // The warm stone finish is a separate 20 mm layer over the concrete; walking levels are unchanged.
   const stairGroup=new THREE.Group();g.add(stairGroup);stairGroup.name='stairs';
   const structure=new THREE.Group();stairGroup.add(structure);
   structure.name='Conceptual RCC stair structure - waist slabs, landing slabs and beam zones TO BE DESIGNED / VERIFIED BY STRUCTURAL ENGINEER';
   const steps=stairTreads(level),rise=3/17,FIN=STAIR_STRUCTURE.finish;
   // Each waist slab is run into the slab it frames into, but never past a landing edge.
   for(const f of stairFlights(level)){
    const dy=f.b[0]-f.a[0],dh=f.b[1]-f.a[1],[ra,rb]=f.runIn.map(v=>v/Math.abs(dy));
    slopedSlab(structure,f.x[0],f.x[1],[f.a[0]-dy*ra,z+f.a[1]-dh*ra-FIN],[f.b[0]+dy*rb,z+f.b[1]+dh*rb-FIN],STAIR_STRUCTURE.waistConcreteVertical,materials.concrete);
   }
   // Landing slabs at the turns; the starter landing is solid onto the plinth fill. The last riser
   // of the lower flight is finished against the landing above it, so the landing concrete is set
   // back by the finish thickness behind that plate: two coplanar outer faces would speckle.
   const riserLandingId=level==='ground'?'extension':'intermediate';
   for(const s of stairLandingSlabs(level)){
    const lo=z+(s.onGround?0:s.top-STAIR_STRUCTURE.landingZone),hi=z+s.top-FIN;
    if(s.id===riserLandingId){
     box(structure,s.box[0],s.box[1]+FIN,Math.min(s.box[2],1.05),s.box[3],lo,hi,materials.concrete);
     if(s.box[2]>1.05)box(structure,1.05,s.box[1],s.box[2],s.box[3],lo,hi,materials.concrete);
    }else box(structure,...s.box,lo,hi,materials.concrete);
    box(stairGroup,...s.box,z+s.top-FIN,z+s.top,materials.stone);
   }
   // Support zones shown as massing only, inside walls and slab edges that already exist.
   // R9 raised the ground stair's half landing to riser 12; since 23 Dec 2026 the first-to-roof
   // stair's is at riser 12 too.
   const landingRiser=12,beamZones=stairBeamZones(level);
   const beams=new THREE.Group();structure.add(beams);beams.name='Landing beam and trimmer zones (indicative)';
   for(const bz of beamZones){
    const b=[bz.box[0]+.002,bz.box[1]+.002,bz.box[2]-.002,bz.box[3]-.002];
    if(bz.id==='landing-beam')box(beams,...b,z+landingRiser*rise-STAIR_STRUCTURE.landingZone-.15,z+landingRiser*rise-FIN,materials.concrete);
    else box(beams,...b,z+2.85-.15,z+2.85,materials.concrete);
   }
   label('Landing beam zone',beamZones[0].note,1.6,6.15,z+1.75,level,'dimension');
   label('RCC waist slab',`${(STAIR_STRUCTURE.waist*1000).toFixed(0)} mm indicative - ${STAIR_STRUCTURE.status}`,1.6,4.35,z+.95,level,'dimension');
   // Which face of a tread carries its riser: the side the step below it comes from. The two
   // flights are read off the flight lines; the S-going starter treads belong to no flight and
   // step west, so their risers face east.
   const flights=stairFlights(level);
   const riserFace=step=>{
    const f=flights.find(f=>step.box[0]>=f.x[0]-1e-6&&step.box[2]<=f.x[1]+1e-6
     &&step.box[1]>=Math.min(f.a[0],f.b[0])-1e-6&&step.box[3]<=Math.max(f.a[0],f.b[0])+1e-6);
    return f?(f.b[0]>f.a[0]?1:3):2;
   };
   // Solid concrete step over the waist, then the stone tread; landings are cast above. The 20 mm
   // stone finish wraps from the tread down on to the riser below it, so the concrete step is set
   // back by that thickness on the riser face - exactly as it already sits one finish below the
   // tread. Without the set-back the plate and the step shared an outer face, and the two coplanar
   // surfaces speckled across every riser in the interior views.
   for(const step of steps){
    if(step.landing)continue;
    const b=step.box,top=z+step.height;
    // Each solid step is buried one finish thickness into the waist below it, so the flight
    // reads as one casting with no gap between the steps and the slab.
    if(!step.arrival){
     const k=riserFace(step),cb=[...b];cb[k]+=k===1?FIN:-FIN;
     box(structure,...cb,top-rise-FIN,top-FIN,materials.concrete);
     // The riser plate fills that recess, from the step below up to the underside of the tread
     // finish; the tread's own nosing face carries the last 20 mm.
     const pb=[...b];
     if(k===1)pb[3]=b[1]+FIN;else if(k===3)pb[1]=b[3]-FIN;else pb[0]=b[2]-FIN;
     box(stairGroup,...pb,top-rise-FIN,top-FIN,materials.stone);
    }
    box(stairGroup,...b,top-FIN,top,materials.stone);
    line(stairGroup,[[b[0],b[1],top+.002],[b[2],b[1],top+.002]],'#a8ab9b');
   }
   // Both upper flights have 4 treads (landingRiser 12 -> 16) at the same y-positions.
   const upperCount=4;
   // The two risers that land on something other than a tread: the last of the lower flight, which
   // finishes against the landing recessed for it above, and the top riser on to the arrival floor.
   const lowerEnd=level==='ground'?4.7:5.2,lastLowerRiser=11;
   box(stairGroup,.15,lowerEnd,1.05,lowerEnd+FIN,z+lastLowerRiser*rise-FIN,z+(lastLowerRiser+1)*rise-FIN,materials.stone);
   const trimmerY=4.2;
   box(stairGroup,1.15,trimmerY-FIN,2.05,trimmerY,z+16*rise-FIN,z+17*rise-FIN,materials.stone);
   const lowerStart=3.2,lowerFirst=level==='ground'?6:4;
   rod(stairGroup,[1.07,lowerStart,z+lowerFirst*rise+.9],[1.07,lowerEnd,z+landingRiser*rise+.9],.019,materials.dark);
   // 23 Dec 2026: each bar runs up to the sloping handrail; the tops had stopped 70 mm below it.
   for(let i=0;i<(level==='ground'?6:8);i++){const y=3.3+i*.25,top=lowerFirst*rise+(landingRiser-lowerFirst)*rise*(y-lowerStart)/(lowerEnd-lowerStart)+.9;
    rod(stairGroup,[1.07,y,z+(lowerFirst+i)*rise],[1.07,y,z+top],.012,materials.dark).name='lower flight bar';}
   if(level==='ground'){
    rod(stairGroup,[1.30,3.21,z+4*rise+.9],[1.05,3.21,z+5*rise+.9],.019,materials.dark);
    // 23 Dec 2026: two corner posts carry this short rail; it hung in the air. The second one also meets the flight's rail.
    rod(stairGroup,[1.30,3.21,z+4*rise],[1.30,3.21,z+4*rise+.9],.012,materials.dark).name='stair corner post';rod(stairGroup,[1.05,3.21,z+5*rise],[1.05,3.21,z+6*rise+.9],.012,materials.dark).name='stair corner post';
    rail(stairGroup,1.07,4.7,1.07,5.2,z+landingRiser*rise,.9);
   }
   if(level==='first')rod(stairGroup,[1.55,3.21,z+rise+.9],[1.05,3.21,z+3*rise+.9],.019,materials.dark);
   if(level==='first'){rod(stairGroup,[1.55,3.21,z+rise],[1.55,3.21,z+rise+.9],.012,materials.dark).name='stair corner post';rod(stairGroup,[1.05,3.21,z+3*rise],[1.05,3.21,z+4*rise+.9],.012,materials.dark).name='stair corner post';}
   rod(stairGroup,[1.13,5.2,z+(landingRiser+1)*rise+.9],[1.13,trimmerY,z+3.9],.019,materials.dark);
   for(let i=0;i<upperCount;i++)rod(stairGroup,[1.13,5.07-i*.25,z+(landingRiser+1+i)*rise],[1.13,5.07-i*.25,z+(landingRiser+1+i)*rise+.9],.012,materials.dark);
   rail(stairGroup,1.06,5.2,1.14,5.2,z+landingRiser*rise,.9);
   // The east edge of the upper flight is only an open edge if the stair-side partition is taken
   // out full height. Under the coordinated R10 opening it is not: the wall stands from the +2.10 m
   // head to the 2.85 m slab soffit, and the flight's tread tops run +2.29 to +2.82 m, so the wall
   // encloses the walking zone and there is nothing to guard. The balustrade is therefore drawn
   // only if the opening is ever raised to full height - which is a separate verification, not a
   // data edit - and revision.tv.balustrade keeps the coordinates it would be built to.
   if(level==='ground'&&revision.tv.wallOpening.height>=2.8){
    const b=revision.tv.balustrade,bx=b.x-.02;
    rod(stairGroup,[bx,b.y[1],z+(landingRiser+1)*rise+b.height],[bx,b.y[0],z+3.9],.019,materials.noir);
    for(let i=0;i<upperCount;i++)rod(stairGroup,[bx,5.07-i*.25,z+(landingRiser+1+i)*rise],[bx,5.07-i*.25,z+(landingRiser+1+i)*rise+b.height],.012,materials.noir);
   }
   if(level==='first'){
    const spec=revision.stairPassage.guards,guard=new THREE.Group();guard.name='R19 open stair passage guards';g.add(guard);
    function guardRun(name,x,y0,y1,base,railBase){
     const group=new THREE.Group();group.name=name;guard.add(group);
     rod(group,[x,y0,z+railBase(y0)+spec.height],[x,y1,z+railBase(y1)+spec.height],spec.handrailRadius,materials.oak).name='Oak guard handrail';
     const count=Math.ceil(Math.abs(y1-y0)/spec.maximumCentrePitch);
     for(let i=0;i<=count;i++){
      const y=y0+(y1-y0)*i/count;
      rod(group,[x,y,z+base(y)+.03],[x,y,z+railBase(y)+spec.height],spec.balusterDiameter/2,materials.noir).name='Vertical guard baluster';
     }
    }
    const edge=spec.floorEdge;guardRun('Level passage drop-edge guard',edge.x,...edge.y,()=>0,()=>0);
    const flight=spec.upperFlight,steps=stairTreads('first').filter(t=>!t.arrival&&!t.landing&&t.box[0]>=1.15-1e-6&&t.box[2]<=2.05+1e-6);
    const base=y=>steps.find(t=>y>=t.box[1]-1e-6&&y<=t.box[3]+1e-6)?.height??landingRiser*rise;
    const topLine=y=>3+(y-flight.y[0])*((landingRiser+1)*rise-3)/(flight.y[1]-flight.y[0]);
    guardRun('First-to-roof outer flight guard',flight.x,...flight.y,base,topLine);
    // 23 Dec 2026: bars from the arrival floor up to the underside of the west flight, and two stone
    // plates where the first-floor slab is cut under the corner landing and second step.
    const af=spec.arrivalFloor,west=stairFlights('first').find(f=>f.id==='lower'),bars=new THREE.Group();bars.name='Arrival floor side guard';guard.add(bars);
    const under=y=>west.a[1]+(west.b[1]-west.a[1])*(y-west.a[0])/(west.b[0]-west.a[0])-STAIR_STRUCTURE.waistVertical;
    const n=Math.ceil((af.y[1]-af.y[0])/spec.maximumCentrePitch);
    for(let i=0;i<=n;i++){const y=af.y[0]+(af.y[1]-af.y[0])*i/n;rod(bars,[af.x,y,z],[af.x,y,z+under(y)+.02],spec.balusterDiameter/2,materials.noir).name='Vertical guard baluster';}
    const rs=revision.roofStair,[cx0,cy0,cx1,cy1]=rs.slabCut,land=rs.starterLanding,p=rs.closingPlate,cab=storage.units.find(u=>u.id==='linen').segments[0].box;
    box(stairGroup,cab[2],cy0-p,land[2],cy0,z,z+rs.starterRisers*rise,materials.stone).name='corner landing closing plate';
    box(stairGroup,land[2],cy0-p,rs.starterTreads[0][2],cy0,z,z+rise,materials.stone).name='corner landing closing plate';
    box(stairGroup,land[2],cy0-p,cx1,cy0,z+rise,z+2*rise,materials.stone).name='corner landing closing plate';
    box(stairGroup,land[2],cy1,cx1,cy1+p,z,z+rise,materials.stone).name='corner landing closing plate';
   }
   // Front and rear corner piers came directly from the wall commands.
   furniture(g,level,z);
   // 17 Dec 2026: the balcony's north end is a solid wall (a drawing wall command), not a glass side rail.
   // The front rail now stops at the balcony's oak pier (fitout corners.balconyPier).
   if(level==='first'){const c=fitout.exterior.facadeFrames.corners,y=c.balconyInfill.railY;rail(g,3.25,y,c.balconyPier.box[0],y,z,1.1,true);const ry=ENVELOPE.first[3]-.09;rail(g,3.25,ry,5.85,ry,z,1.1);}
   const facade=new THREE.Group();g.add(facade);facades.push({group:facade,level});
   // Front finishes are split around the scheduled window so they never seal its aperture.
   const o=openingsFor(level).find(o=>o.axis==='h'&&o.y===0&&o.kind==='window');
   // 18 Dec 2026 (fitout.exterior.facadeFinish): finished to the corner and to x = 3.25, so no white
   // strip shows at either end; ground floor charcoal outside the frame's south leg and oak inside it.
   {const ff=fitout.exterior.facadeFinish,lo=level==='ground'?0:ff.firstBottom,top=level==='ground'?ff.groundTop:2.85;
    // Charcoal is the base finish; on the ground floor oak is laid 3 mm proud of it inside the frame only.
    const zones=level==='ground'?[[...ff.groundCharcoal,lo,top,'dark'],[...ff.groundOak,...ff.groundOakHeights,'oak']]:[[...ff.firstCharcoal,lo,top,'dark']];
    for(const [x0,x1,zlo,ztop,finish] of zones){
     const put=(a,b,low,high)=>{if(b-a<.001||high-low<.001)return;if(finish==='oak')cladding(facade,a,-.006,b,-.003,z+low,z+high);else box(facade,a,-.003,b,0,z+low,z+high,materials.dark);};
     if(o.x+o.w<=x0||o.x>=x1)put(x0,x1,zlo,ztop);
     else{put(x0,o.x,zlo,ztop);put(o.x+o.w,x1,zlo,ztop);put(Math.max(x0,o.x),Math.min(x1,o.x+o.w),zlo,o.sill);put(Math.max(x0,o.x),Math.min(x1,o.x+o.w),o.sill+o.height,ztop);}
    }}
   // 23 Dec 2026 (fitout.exterior.frontWallLights): the up-and-down wall lights on the front oak in photograph 19.
   {const L=fitout.exterior.frontWallLights,[w,d,t]=L.size,face=-.012;
    for(const l of L.lights.filter(l=>l.level===level)){const c=z+l.height;box(facade,l.x-w/2,face-d,l.x+w/2,face,c-t/2,c+t/2,materials.noir).name='front wall light';
     for(const s of [-1,1])box(facade,l.x-w/2+.01,face-d+.01,l.x+w/2-.01,face-.01,c+s*t/2-.004,c+s*t/2+.004,materials.glow).name='front wall light glow';}}
   if(level==='ground'){
    facade.add(facadeBand('ground',materials.dark));
    // 23 Dec 2026 (facadeFrames.groundReturn): the north leg is as thick as the corner pier behind it, in one flat face.
    {const d=fitout.exterior.facadeFrames.projection,m=new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(groundReturn()),{depth:d,bevelEnabled:false}),materials.dark);
     m.position.set(-3-.003,0,4.85);m.name='ground frame north return';m.castShadow=true;m.receiveShadow=true;facade.add(m);
     // The slot above the frame's rounded corner is closed in charcoal, flush with the pier skin (groundReturn.outsideCorner).
     const t=fitout.exterior.facadeFrames.groundReturn.outsideCorner.depth,k=new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(groundOutsideCorner()),{depth:t+.003,bevelEnabled:false}),materials.dark);
     k.position.set(-3,0,4.85-t);k.name='charcoal above frame north corner';k.castShadow=true;k.receiveShadow=true;facade.add(k);}
    for(const segment of [1,3]){const m=new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(cornerOutside('ground',segment)),{depth:.002,bevelEnabled:false}),materials.dark);
     m.position.set(-3,0,4.85+.0075);m.name='charcoal outside frame corner';facade.add(m);}
    // 17 Dec 2026: charcoal perforated screen wall on the sit-out's north side (fitout.exterior.sitoutScreen).
    {const s=fitout.exterior.sitoutScreen,[x0,y0,x1,y1]=s.box,hs=s.hole/2,shape=new THREE.Shape([new THREE.Vector2(y0,z),new THREE.Vector2(y1,z),new THREE.Vector2(y1,z+s.top),new THREE.Vector2(y0,z+s.top)]);
     for(const [y,h] of s.holes)shape.holes.push(new THREE.Path([new THREE.Vector2(y-hs,z+h-hs),new THREE.Vector2(y-hs,z+h+hs),new THREE.Vector2(y+hs,z+h+hs),new THREE.Vector2(y+hs,z+h-hs)]));
     // Shape u = plan y, v = height; rotated so its extrusion runs along plan x from x0 to x1.
     const m=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:x1-x0+.003,bevelEnabled:false}),materials.dark);
     m.rotation.y=Math.PI/2;m.position.set(x0-3-.003,0,4.85);m.name='sit-out jaali screen';m.castShadow=true;m.receiveShadow=true;facade.add(m);}
    // 23 Dec 2026: the corner pier between the frame and the screen is charcoal on its sit-out face and front
    // edge, so the side reads as one charcoal wall from the frame back (photographs 01, 19, 21). Its north face
    // stays white with the north wall, so the skin stops 3 mm short of it.
    {const [x0,y0,x1,y1]=fitout.exterior.sitoutScreen.pier.box;box(facade,x0-.003,y0-.003,x1-.003,y1,z,z+fitout.exterior.sitoutScreen.top,materials.dark).name='charcoal corner pier skin';}
    // 23 Dec 2026: the charcoal planter on a white base beside the steps, which the frame's north leg stands in.
    {const pl=fitout.exterior.sitoutPlanter,[x0,y0,x1,y1]=pl.box,i=pl.soilInset;
     box(facade,x0,y0,x1,y1,0,pl.base,materials.wall).name='sit-out planter base';
     box(facade,x0,y0,x1,y1,pl.base,pl.top,materials.dark).name='sit-out planter';
     box(facade,x0+i,y0+i,x1-i,y1-i,pl.top-pl.soilDrop,pl.top+.002,materials.soil).name='sit-out planter soil';
     // Staging only: one low plant, as the site shrubs are drawn.
     const plant=new THREE.Mesh(new THREE.IcosahedronGeometry(.2,1),materials.green);plant.position.copy(V((x0+i+fitout.exterior.facadeFrames.groundReturn.face)/2,pl.top+.1,(y0+y1)/2));plant.scale.set(.42,.75,1.25);plant.castShadow=true;plant.name='sit-out planter plant';facade.add(plant);}
    // Entry break in frame is kept clear by placing its sill above ground only outside the entry width.
   }else{
    facade.add(facadeBand('first',materials.dark));
    // 18 Dec 2026: a full oak ceiling over the front balcony, as in photographs 14 and 19.
    {const c=fitout.exterior.frontBalconySoffit;box(facade,...c.box,z+c.bottom,z+c.top,materials.wood).name='front balcony oak ceiling';}
    // Narrow oak strip right of the curved balcony frame, as in the accepted front photographs.
    // 17 Dec 2026: flat on the wall from the frame's north leg to the north face. A 0.60 m deep oak
    // return was tried and rejected the same day; photograph 19 shows a flat strip.
    {const r=fitout.exterior.facadeFrames.corners.oakStrip;cladding(facade,r.box[0],r.box[1],r.box[2],r.box[3],r.bottom,r.top);}
    // 19 Dec 2026: the same oak fills the frame's rounded north corners, and plain wall closes the slot under it.
    {const c=fitout.exterior.facadeFrames.corners,f=c.balconyInfill,[y0,y1]=f.y;
     for(const [where,pts] of Object.entries(balconyInfill())){
      const m=new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(pts),{depth:y1-y0,bevelEnabled:false}),materials.wood);m.position.set(-3,0,4.85-y1);m.name=`oak balcony corner ${where}`;m.castShadow=m.receiveShadow=true;facade.add(m);
      // Board joints at the strip's heights, cut to the curve.
      for(let h=c.oakStrip.bottom+.13;h<c.oakStrip.top;h+=.13){const xs=[];pts.forEach((a,i)=>{const b=pts[(i+1)%pts.length];if((a.y<=h)!==(b.y<=h))xs.push(a.x+(b.x-a.x)*(h-a.y)/(b.y-a.y));});if(xs.length>1)box(facade,Math.min(...xs),y0-.001,Math.max(...xs),y0,h,h+.004,materials.grain);}}
     box(facade,f.white[0],y0,f.white[1],y1,f.bottom,f.whiteTop,materials.wall).name='white wall under balcony frame';}
    // The balcony face of the oak pier is clad in the same oak, as in photograph 19.
    {const p=fitout.exterior.facadeFrames.corners.balconyPier,b=p.innerOak;cladding(facade,b[0],b[1],b[2],b[3],p.bottom,p.top);}
    // 19 Dec 2026: the up-and-down wall light of photograph 14, on that oak (fitout balconyWallLight).
    {const l=fitout.exterior.balconyWallLight,[d,w,t]=l.size,c=z+l.height,a=l.face-d,y0=l.y-w/2,y1=l.y+w/2;box(facade,a,y0,l.face,y1,c-t/2,c+t/2,materials.noir).name='balcony wall light';
     for(const s of [-1,1])box(facade,a+.01,y0+.01,l.face-.01,y1-.01,c+s*t/2-.004,c+s*t/2+.004,materials.glow).name='balcony wall light glow';}
    // White band under the first-floor front window, only where its sill leaves room for one.
    if(o.sill>.4)box(facade,.55,-.005,2.94,0,3.75,z+o.sill-.05,materials.wall);
    // Rear canopy is an open-bottom return; the drying balcony remains open. 17 Dec 2026: it is one
    // extruded band from facade.js and projects 0.60 m like the front frames, as a sunshade.
    facade.add(facadeBand('rear',materials.dark));
    // Rear oak panel, split around the master's tall rear window (7 Nov 2026).
    const r=openingsFor(level).find(o=>o.axis==='h'&&o.y>9&&o.kind==='window');
    // 18 Dec 2026: on the actual rear face (ENVELOPE, 9.73 since 24 Dec 2026); at
    // y = 9.70 it sat inside the wall and the master's wall showed white instead of oak (photos 20, 22).
    // It starts at the south corner and passes behind the frame's leg, 0.15 m in, and rises to the
    // frame's top edge, so no white strip shows under the band or outside its curve.
    const ry=ENVELOPE.first[3],oakTop=Math.max(...bandOutline('rear').map(v=>v.y));
    for(const [a,b,lo,hi] of [[ENVELOPE.first[0],r.x,3.52,oakTop],[r.x+r.w,3.25,3.52,oakTop],[r.x,r.x+r.w,3.52,z+r.sill],[r.x,r.x+r.w,z+r.sill+r.height,oakTop]])
     if(hi-lo>.01)cladding(facade,a,ry,b,ry+.003,lo,hi);
    // 18 Dec 2026: a full oak ceiling over the drying balcony, as in photographs 18, 20 and 22.
    // 23 Dec 2026 (fitout.exterior.rearWallLight): the up-and-down light on the rear oak in photographs 20 and 22.
    {const l=fitout.exterior.rearWallLight,[w,d,t]=l.size,c=z+l.height,face=ry+.012;box(facade,l.x-w/2,face,l.x+w/2,face+d,c-t/2,c+t/2,materials.noir).name='rear wall light';
     for(const s of [-1,1])box(facade,l.x-w/2+.01,face+.01,l.x+w/2-.01,face+d-.01,c+s*t/2-.004,c+s*t/2+.004,materials.glow).name='rear wall light glow';}
    {const c=fitout.exterior.rearBalconySoffit;box(facade,...c.box,z+c.bottom,z+c.top,materials.wood).name='rear balcony oak ceiling';
     // The oak carries on under the projecting frame, so only its slim front edge reads charcoal.
     const u=c.underFrame;box(facade,...u.box,z+c.bottom,z+c.bottom+u.thickness,materials.wood).name='oak under rear frame';}
    // R20: the north end of the drying balcony is a ventilated louvre screen, not a solid wall.
    addRearScreen({parent:facade,z,box,materials});
   }
   // Exterior stairs reach the stated +0.45 m in three equal rises.
   if(level==='ground')for(let i=0;i<3;i++){box(g,3.25,-.84+i*.28,5.65,0,i*.15,(i+1)*.15,materials.stone);box(g,4.6,9.7,5.7,10.54-i*.28,i*.15,(i+1)*.15,materials.stone);}
  }else{
   furniture(g,level,z);
   // 18 Dec 2026: the guard steps up beside the rear bench, the corner planter and the planter box.
   const guards=fitout.terrace.guards,roofGuards=new THREE.Group();roofGuards.name='roof guards';g.add(roofGuards);
   for(const [side,at] of [['front',.025],['rear',9.675],['south',.025],['north',5.975]]){
    const along=side==='front'||side==='rear',end=along?5.975:9.675,runs=guards.raisedRuns.filter(r=>r.side===side).sort((a,b)=>a.from-b.from);
    // 23 Dec 2026: the front railing starts at the north end of the 1.10 m white parapet (terrace.frontParapet).
    let from=side==='front'?fitout.terrace.frontParapet.x[1]:.025;const run=(a,b,height)=>{if(b-a>1e-6)rail(roofGuards,...(along?[a,at,b,at]:[at,a,at,b]),z,height);};
    for(const r of runs){run(from,r.from,guards.height);run(r.from,r.to,guards.raised);from=r.to;}
    run(from,end,guards.height);
   }
   rail(g,.15,3.2,1.05,3.2,z,1.1);{const a=revision.stairPassage.guards.roofArrival;rail(g,a.x,a.y[0],a.x,a.y[1],z,1.1);}
   const cover=new THREE.Group();g.add(cover);cover.name='cover';box(cover,...ROOF_HEAD,8.85,9,materials.wall);box(cover,...ROOF_HEAD,8.955,9,materials.dark);
   const roofFinish=new THREE.Group();g.add(roofFinish);facades.push({group:roofFinish,level});
   for(const y of [ROOF_HEAD[1]-.003,ROOF_HEAD[3]])for(const b of [[ROOF_HEAD[0],.55,6.45,8.85],[1.45,ROOF_HEAD[2],6.45,8.85],[.55,1.45,6.45,7.95],[.55,1.45,8.4,8.85]])cladding(roofFinish,b[0],y,b[1],y+.003,b[2],b[3],true);
   // 25 Oct 2026: the front roof-level band is warm-white render; the rear band stays oak.
   // 23 Dec 2026 (terrace.frontParapet): the front band is itself the 1.10 m guard, a solid white parapet with a
   // charcoal coping and two downlights under it, as in photographs 19 and 21; the railing stands only north of it.
   {const fp=fitout.terrace.frontParapet,y=fp.y,x1=fp.x[1],c=z+fp.top-fp.coping;
    box(g,.05,y,x1-.05,y+fp.thickness,z,c,materials.wall).name='front roof-level render band';box(g,0,y,x1,y+fp.thickness,c,z+fp.top,materials.dark).name='front roof-level render band coping';box(g,.04,y-.003,x1-.04,y+fp.thickness+.004,c,c+fp.trim,materials.wall).name='front roof-level render band trim';
    for(const x of fp.downlights)box(g,x-.035,y-.012,x+.035,y,c-.03,c,materials.glow).name='front roof-level render band downlight';}
   {const y=9.525,x1=3.6;cladding(g,.05,y,x1-.05,y+.15,6.45,7.2,true);box(g,0,y,x1,y+.15,7.2,7.4,materials.dark);box(g,.04,y-.003,x1-.04,y+.154,7.2,7.28,materials.wall);}
   for(const pts of [[[1.75,6.95,6.47],[2.95,6.5,6.47]],[[3.45,8.9,6.47],[4.9,4.5,6.47]],[[3.5,4.7,6.47],[5.65,.55,6.47]],[[.8,1.7,6.47],[4.7,.55,6.47]]]){line(roofDimensions,pts,'#6799a0');const a=V(pts[0][0],pts[0][2],pts[0][1]),b=V(pts[1][0],pts[1][2],pts[1][1]);roofDimensions.add(new THREE.ArrowHelper(b.clone().sub(a).normalize(),a,a.distanceTo(b),'#6799a0',.17,.1));}
   // Space kept clear for a second tank.
   {const {centre:[cx,cy],diameter}=fitout.terrace.waterYard.reserve,r=diameter/2;line(g,[[cx-r,cy-r,z+.02],[cx+r,cy-r,z+.02],[cx+r,cy+r,z+.02],[cx-r,cy+r,z+.02],[cx-r,cy-r,z+.02]],'#8e9d80',true);}
   line(g,[[ROOF_HEAD[2],2.3,z+.02],[3.3,2.3,z+.02],[3.3,3.45,z+.02],[ROOF_HEAD[2],3.45,z+.02]],'#819e7c',true);
   cylinder(g,5.62,.45,z,z+.025,.10,materials.dark);rod(g,[5.75,1.05,z+.10],[6.12,1.05,z+.10],.035,materials.metal);
   label('Roof outlet','Indicative',5.55,.5,z+.25,'roof','dimension');label('Overflow','Route to coordinate',5.9,1.05,z+.5,'roof','dimension');
  }
 }
 const arrivalStair=levels.first.getObjectByName('stairs').clone(true);arrivalStair.name='roof-arrival-stair';arrivalStair.visible=false;levels.roof.add(arrivalStair);
 // R7: one coordinated conceptual framing option for the whole house, on its own layer and off by
 // default. Columns stand inside wall lines and piers that already exist; beams run on the grid and
 // hang under the 150 mm floor slabs. Footprints and depths are indicative massing, never a design.
 const structuralFrame=new THREE.Group();root.add(structuralFrame);
 structuralFrame.name='Conceptual structural frame - COLUMN AND BEAM SIZES, SLABS, REINFORCEMENT, FOUNDATIONS AND CONNECTIONS TO BE DESIGNED / VERIFIED BY STRUCTURAL ENGINEER';
 structuralFrame.visible=false;
 {
  const enclosure=ROOF_HEAD;
  const within=c=>c.x>=enclosure[0]&&c.x<=enclosure[2]&&c.y>=enclosure[1]&&c.y<=enclosure[3];
  const columns=new THREE.Group();structuralFrame.add(columns);columns.name='Column zones (indicative footprint)';
  for(const c of FRAME.columns){
   // Only the two columns inside the roof-enclosure footprint continue past the roof slab.
   const o=box(columns,...c.box,0,within(c)?9:LEVELS.roof,materials.concrete);
   if(o)o.userData.member=c;
  }
  const beams=new THREE.Group();structuralFrame.add(beams);beams.name='Beam lines and floor-slab trimmers (indicative depth)';
  const zFor={first:[LEVELS.first],roof:[LEVELS.roof]};
  for(const b of [...FRAME.beams,...FRAME.trimmers])for(const z of b.level?zFor[b.level]:[LEVELS.first,LEVELS.roof]){
   const o=box(beams,...b.box,z-FRAME.slab-FRAME.indicativeBeam,z-FRAME.slab,materials.concrete);
   if(o)o.userData.member=b;
  }
  label('Structural grid',`${FRAME.columns.length} column zones on A/B/C x 1-6 - ${FRAME.status}`,3,4.85,LEVELS.first+.6,null,'dimension');
  label('Longest beam span',`${FRAME.beams.reduce((m,b)=>Math.max(m,b.span),0).toFixed(2)} m, grid C - size to be designed`,5.925,6.15,LEVELS.first+.6,null,'dimension');
 }
 const site=new THREE.Group();root.add(site);
 // The road, boundary walls and well keep the neutral pre-December stone; the sandy interior stone is not a site finish.
 const siteStone=mat('#d7d5c8',{roughness:.9});
 box(site,-2.7,-3,7,13.8,-.26,-.02,materials.grass);box(site,-2.7,-3,0,13.8,-.01,.0,materials.pave);box(site,6,-3,7,13.8,-.01,.0,materials.pave);box(site,3.25,-3,4.4,-.84,0,.012,materials.pave);
 box(site,-3.2,-6.6,7.5,-3,-.1,-.015,siteStone);
 line(site,[[-3.2,-4.8,.0],[7.5,-4.8,.0]],'#f2f0df',true);
 // Boundary height is diagrammatic; gate gaps match the nominal site sheet.
 for(const b of [[-2.7,-3,-2.6,13.8],[-2.7,13.7,7,13.8],[6.9,-3,7,13.8],[-.05,-3,3.25,-2.9],[4.4,-3,7,-2.9]])box(site,...b,0,.40,siteStone);
 for(const x of [-2.65,-.05,3.25,4.4])box(site,x,-3,x+.10,-2.9,0,.8,materials.wall);
 line(site,[[-2.6,.7,.025],[-.1,.7,.025],[-.1,5.7,.025],[-2.6,5.7,.025],[-2.6,.7,.025]],'#829175',true);
 const car=new THREE.Group();site.add(car);car.name='Indicative 1.75 × 4.20 m compact car';
 box(car,-2.05,1.1,-.3,5.3,.28,.72,materials.white);box(car,-1.93,2.25,-.42,4.0,.72,1.2,materials.dark);box(car,-1.86,2.40,-.49,3.85,1.20,1.28,materials.white);
 for(const x of [-2.02,-.33])for(const y of [1.88,4.55]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.13,20),materials.dark);wheel.rotation.z=Math.PI/2;wheel.position.copy(V(x,.3,y));car.add(wheel);}
 for(const x of [-1.84,-.72])box(car,x,1.09,x+.3,1.105,.48,.61,materials.linen);
 cylinder(site,6.5,-1.7,0,.50,.28,siteStone);cylinder(site,6.5,-1.7,.50,.51,.21,materials.dark);
 line(site,[[6.15,10.3,.02],[6.85,10.3,.02],[6.85,11.3,.02],[6.15,11.3,.02],[6.15,10.3,.02]],'#859581',true);
 // Lightweight planting outside the nominal walking and parking strips.
 for(const [x,y,r] of [[.7,12.8,.53],[2.9,12.9,.6],[5.1,12.8,.50],[.4,-1.9,.35],[5.3,-1.85,.33]]){cylinder(site,x,y,0,.23,r*.72,materials.soil);const shrub=new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),materials.green);shrub.position.copy(V(x,.45,y));shrub.scale.y=.8;shrub.castShadow=true;site.add(shrub);}
 function dim(a,b,text,detail,level=null){const dg=level==='roof'?roofDimensions:siteDimensions;line(dg,[a,b],'#698975');for(const p of [a,b])line(dg,[[p[0]-.09,p[1]-.09,p[2]],[p[0]+.09,p[1]+.09,p[2]]],'#698975');label(text,detail,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2+.10,level,'dimension');}
 dim([-.07,-1.05,.06],[6,-1.05,.06],'6.07 m','Ground width (220 mm walls)');dim([6.4,0,.08],[6.4,9.77,.08],'9.77 m','Ground depth (220 mm walls)');dim([-2.7,8,.05],[-.07,8,.05],'2.63 m','South parking strip');dim([6,7,.05],[7,7,.05],'1.00 m','North path');dim([2,-3,.05],[2,0,.05],'3.00 m','Front yard');dim([4,9.77,.06],[4,13.8,.06],'4.03 m','Rear garden');
 dim([-.35,0,6.55],[-.35,ROOF_HEAD[1],6.55],'2.12 m','Front roof setback','roof');dim([-.35,ROOF_HEAD[3],6.55],[-.35,9.7,6.55],'3.42 m','Rear roof setback','roof');
 label('Well','Indicative position',6.5,-1.7,.75,null,'dimension');label('Septic reserve','Indicative position',6.5,10.8,.25,null,'dimension');label('East · private road','3.60 m nominal',2,-5,.1,null,'dimension');label('Compact parking','2.50 × 5.00 m · turning unverified',-1.4,6.3,.1,null,'dimension');
 return {root,levels,pickables,labels,wallMaterials,furnitureGroups,facades,ceilingLights,dimensions,siteDimensions,roofDimensions,arrivalStair,structuralFrame,site,materials,V,counts:{walls:Object.fromEntries(Object.keys(LEVELS).map(l=>[l,wallPieces(l).length])),openings:Object.fromEntries(Object.keys(LEVELS).map(l=>[l,openingsFor(l).length]))}};
}
