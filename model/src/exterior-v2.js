// 19 Dec 2026: the v2 exterior ("Laterite and lime") on the real house model. It takes a finished createHouse()
// result, removes the v1 skin and adds the v2 one from exterior-v2.json. scripts/exterior-v2-guides.mjs uses it
// for the geometry guides of the v2 pictures. The explorer's old/new switch calls it with {explorer:true}, which
// also sorts the new parts into the house's floors, facades and site, so every view control works on them.
// Node-safe, like house.js. Plan x north, plan y west, heights absolute, metres.
import * as THREE from 'three';
import v2 from './exterior-v2.json' with {type:'json'};
import fitout from './fitout-layout.json' with {type:'json'};
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {openingsFor,LEVELS,ENVELOPE,ROOF_HEAD} from './geometry.js';

const GF=LEVELS.ground,FF=LEVELS.first,RF=LEVELS.roof;
// Plan bounds of an object as [x0,y0,z0,x1,y1,z1].
export function planBounds(o){const b=new THREE.Box3().setFromObject(o);return [b.min.x+3,4.85-b.max.z,b.min.y,b.max.x+3,4.85-b.min.z,b.max.y];}

// The one room the new exterior changes: the balcony's end wall is thinner, so its floor is wider.
const balconyBox=[v2.balconyRail.x[0],0,v2.sideWall.x[0],1.2],balconySize=[balconyBox[2]-balconyBox[0],balconyBox[3]];
export const roomChanges={'f-balcony':{box:balconyBox,dimensions:`${balconySize.map(n=>n.toFixed(3)).join(' × ')} m clear`,clearAreaM2:balconySize[0]*balconySize[1],
 description:'Clear glass rail with a slim wood-look handrail, a closed side wall with the hollow block screen in front of it, and a recessed sliding door, reached from the common front gallery.'}};

export function applyExteriorV2(h,{explorer=false}={}){
 const {root,materials,V}=h;root.updateMatrixWorld(true);
 // `finish` picks the explorer's surface texture (realism.js), as in house.js.
 const mat=(c,finish)=>{const m=new THREE.MeshStandardMaterial({color:c,roughness:.85});if(finish)m.userData.finish=finish;return m;},P=v2.palette;
 const M={lime:mat(P.lime,'plaster'),edge:mat('#F6F1E7','plaster'),laterite:mat(P.laterite),joint:mat(P.lateriteJoint),terracotta:mat(P.terracotta),teak:mat(P.teak,'timber'),backing:mat(P.teakGrain),stone:mat(P.stone,'stone'),metal:mat(P.metal),leaf:mat(P.leaf),leafDark:mat(P.leafDark),soil:mat('#6d5140')};
 const g=new THREE.Group();g.name='exterior v2';root.add(g);
 const box=(x0,y0,z0,x1,y1,z1,m,name='')=>{if(x1-x0<1e-5||y1-y0<1e-5||z1-z0<1e-5)return;const o=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,z1-z0,y1-y0),m);o.position.copy(V((x0+x1)/2,(z0+z1)/2,(y0+y1)/2));o.name=name;o.castShadow=o.receiveShadow=true;g.add(o);return o;};
 const ball=(x,y,z,r,m,name='planting')=>{const o=new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),m);o.position.copy(V(x,z,y));o.name=name;g.add(o);};

 // ---- Remove the v1 skin. Rooms, walls, openings and stairs stay.
 for(const f of h.facades)f.group.parent.remove(f.group);
 root.remove(h.structuralFrame,h.dimensions);
 const gone=[];
 const inside=(b,a)=>b[0]>=a[0]-.01&&b[1]>=a[1]-.01&&b[2]>=a[2]-.01&&b[3]<=a[3]+.01&&b[4]<=a[4]+.01&&b[5]<=a[5]+.01;
 const names=/^(window hood|window hood cheek|roof guards|cover|front roof-level render band|rear work canopy drip edge|rear work canopy wall above|window outer reveal|pergola|bamboo chick-blind shade)/;
 const solidEnds=[[5.59,-.01,FF,6,1.20,RF],[5.78,8.50,GF,6,9.77,FF]]; // the v1 oak pier, and the rear end that becomes an open screen
 const leaves=[[3.25,9.40,FF,4.12,9.50,FF+2.2],[5.55,7.40,GF,5.65,8.40,GF+2.2],[3.2,1.36,GF,3.35,2.33,GF+2.3]]; // open leaves, redrawn shut
 root.traverse(o=>{
  if(names.test(o.name)){gone.push(o);return;}
  if(!o.isMesh)return;const b=planBounds(o);
  if([...solidEnds,...leaves].some(a=>inside(b,a)))gone.push(o);
  else if(b[2]>=9.02)gone.push(o); // pergola slats, a later phase
  else if(b[1]>8.5&&b[4]<9.7&&b[2]>FF+1.3&&b[5]<FF+2&&b[3]-b[0]>2)gone.push(o); // v1 drying lines, which crossed the door
  // v1 balcony rails and the roof bands behind the old frames.
  else if(inside(b,[3.2,-.05,FF,5.65,.05,FF+1.2]))gone.push(o);
  else if(b[2]>=RF-.01&&b[5]<=7.42&&(b[1]>=9.5||b[4]<=.2)&&b[3]-b[0]>2)gone.push(o);
 });
 // The site shrubs and 0.40 m boundary walls are placeholders, and the v1 paving is replaced.
 for(const o of [...h.site.children]){if(!o.isMesh)continue;const b=planBounds(o);
  if(o.material===materials.green||o.material===materials.soil||o.material===materials.pave||(b[2]>=-.001&&b[5]<=.81&&(b[4]<-2.85||b[4]-b[1]>15||b[3]-b[0]>9)))gone.push(o);}
 for(const o of h.site.children)if(o.isMesh&&o.geometry.type==='CylinderGeometry'){const b=planBounds(o);if(b[0]>6&&b[4]<-1)gone.push(o);}
 for(const o of gone)o.parent?.remove(o);
 if(!explorer)root.traverse(o=>{if(o.isLine)o.visible=false;});
 // Floor-slab edges are rendered with the wall.
 root.traverse(o=>{if(!o.isMesh)return;const b=planBounds(o);if(b[3]-b[0]>5.5&&b[4]-b[1]>9&&b[2]>3&&b[5]-b[2]<.2)o.material=M.lime;});
 // The explorer keeps the wall materials, because its cut planes act on them, and recolours them in the outside view.
 if(explorer){const seen=new Set();for(const l of Object.values(h.levels))l.traverse(o=>{if(o.isMesh&&o.material!==M.lime&&o.material.userData?.finish==='plaster')seen.add(o.material);});
  h.renderedWalls=[...seen].map(material=>({material,inside:material.color.clone(),outside:M.lime.color.clone()}));}
 else for(const l of Object.values(h.levels))l.traverse(o=>{if(o.isMesh&&o.material.userData?.finish==='plaster')o.material=M.lime;});

 // ---- Builders.
 const teakUnder=(x0,y0,x1,y1,z)=>box(x0,y0,z-v2.eave.soffit,x1,y1,z,M.teak,'teak-tone soffit');
 const pickets=(a,b,z0,z1,pitch=.11)=>{const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/pitch),r=.009;
  for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,y=a[1]+(b[1]-a[1])*i/n;box(x-r,y-r,z0+.04,x+r,y+r,z1,M.metal,'rail');}
  for(const z of [z0+.06,z1])box(Math.min(a[0],b[0])-.02,Math.min(a[1],b[1])-.02,z-.018,Math.max(a[0],b[0])+.02,Math.max(a[1],b[1])+.02,z+.018,M.metal,'rail');};
 // Courses of blocks on a joint-coloured backing; axis 'x' runs along the wall, `out` is the face direction.
 const laterite=(axis,a0,a1,z0,z1,n0,n1,holes=[])=>{const [bw,bh]=v2.laterite.block,j=.006;
  const put=(p,q,lo,hi,d0,d1,m)=>axis==='x'?box(p,d0,lo,q,d1,hi,m,'laterite'):box(d0,p,lo,d1,q,hi,m,'laterite');
  const cut=(p,q,lo,hi,d0,d1,m)=>{let parts=[[p,q,lo,hi]];for(const [hp,hq,hl,hh] of holes)parts=parts.flatMap(([a,b,c,d])=>b<=hp||a>=hq||d<=hl||c>=hh?[[a,b,c,d]]:[[a,hp,c,d],[hq,b,c,d],[Math.max(a,hp),Math.min(b,hq),c,hl],[Math.max(a,hp),Math.min(b,hq),hh,d]].filter(r=>r[1]-r[0]>1e-4&&r[3]-r[2]>1e-4));for(const r of parts)put(...r,d0,d1,m);};
  const s=Math.sign(n1-n0),lo=Math.min(n0,n1),hi=Math.max(n0,n1),skin=s>0?[lo,hi-.004]:[lo+.004,hi];
  cut(a0,a1,z0,z1,...skin,M.joint);
  for(let k=0,z=z0;z<z1-.01;k++,z+=bh)for(let p=a0-(k%2?bw/2:0);p<a1;p+=bw){const u=Math.max(a0,p)+j/2,v=Math.min(a1,p+bw)-j/2;if(v-u>.01)cut(u,v,z+j/2,Math.min(z1,z+bh)-j/2,lo,hi,M.laterite);}};
 // Square-block jaali with real holes.
 const jaali=(axis,a0,a1,z0,z1,d0,d1,m=v2.jaali.module,w=.22)=>{const nx=Math.max(1,Math.round((a1-a0)/m)),nz=Math.round((z1-z0)/m),sx=(a1-a0)/nx,sz=(z1-z0)/nz;
  const put=(p,q,lo,hi)=>axis==='x'?box(p,d0,lo,q,d1,hi,M.terracotta,'jaali'):box(d0,p,lo,d1,q,hi,M.terracotta,'jaali');
  for(let i=0;i<=nx;i++)put(Math.max(a0,a0+(i-w)*sx),Math.min(a1,a0+(i+w)*sx),z0,z1);
  for(let k=0;k<=nz;k++)put(a0,a1,Math.max(z0,z0+(k-w)*sz),Math.min(z1,z0+(k+w)*sz));};
 const hole=o=>[o.x,o.x+o.w];

 // ---- Slab edges and soffits.
 const [ex0,ex1]=v2.eave.x,[ez0,ez1]=v2.eave.z,ep=v2.eave.projection,rearFF=ENVELOPE.first[3],rearGF=ENVELOPE.ground[3];
 box(ex0,-ep,ez0,ex1,0,ez1,M.edge,'front eave');teakUnder(ex0,-ep+.04,ex1,0,ez0);teakUnder(3.25,0,5.78,1.20,ez0);
 box(ex0,rearFF,ez0,ex1,rearFF+ep,ez1,M.edge,'rear eave');teakUnder(ex0,rearFF,ex1,rearFF+ep-.04,ez0);teakUnder(3.25,8.50,5.82,rearFF,ez0);
 const L=v2.ledge;box(L.x[0],-L.projection,L.z[0],L.x[1],0,L.z[1],M.edge,'ledge');teakUnder(L.x[0],-L.projection+.04,L.x[1],0,L.z[0]);teakUnder(3.25,0,5.78,1.20,L.z[0]);
 // ---- Glass balcony rail with a slim handrail, and pots behind it.
 {const r=v2.balconyRail,[x0,x1]=r.x,top=FF+r.height;const glass=mat('#bcd3d2');
  for(const x of [x0+.02,x0+(x1-x0)/3,x0+2*(x1-x0)/3,x1-.02])box(x-.012,r.y-.012,FF,x+.012,r.y+.012,top-r.handrail,M.metal,'balcony rail post');
  box(x0,r.y-.03,top-r.handrail,x1,r.y+.03,top,M.teak,'balcony handrail');box(x0,r.y-.02,FF,x1,r.y+.02,FF+.05,M.metal,'balcony rail shoe');
  const pane=box(x0,r.y-r.glass/2,FF+.05,x1,r.y+r.glass/2,top-r.handrail,materials.glass,'balcony glass');pane.userData.tint=.28;
  box(5.42,.42,FF,5.70,.70,FF+.38,M.stone,'plant pot');ball(5.56,.56,FF+.75,.30,M.leaf);}
 // ---- Closed side wall at the north end of the sit-out and balcony, lined in teak-tone boards.
 {const w=v2.sideWall,[x0,x1]=w.x,s=v2.frontScreen,fx=w.frontX;
  for(const [a,b] of [[GF,FF-.15],[FF,RF-.15]]){box(x0,0,a,x1,1.20,b,M.lime,'side wall');box(x0-w.lining,0,a,x0,1.20,b,M.teak,'side wall lining');
   box(fx,s.y[1],a,x1,0,b,M.edge,'side wall');box(fx-w.lining,s.y[1],a,fx,0,b,M.teak,'side wall lining');}
  // 19 Dec 2026: the balcony wall light of photograph 14, on the lining. Size and height are shared with the old look.
  {const l=fitout.exterior.balconyWallLight,[d,k,t]=l.size,c=FF+l.height,f=x0-w.lining,a=f-d,y0=l.y-k/2,y1=l.y+k/2;box(a,y0,c-t/2,f,y1,c+t/2,M.metal,'balcony wall light');
   for(const q of [-1,1])box(a+.01,y0+.01,c+q*t/2-.004,f-.01,y1-.01,c+q*t/2+.004,materials.glow,'balcony wall light glow');}
  // The hollow block screen in front of it, on its plinth; the entrance steps stop at the plinth.
  for(const [a,b] of s.z)jaali('x',...s.x,a,b,...s.y,s.module,s.rib);
  box(s.x[0],s.y[0],0,s.x[1],0,GF,M.edge,'front screen plinth');
  const steps=[];root.traverse(o=>{if(!o.isMesh||o.parent===g)return;const b=planBounds(o);if(b[4]<=.02&&b[1]>-1.2&&b[1]<-.2&&b[5]>.1&&b[5]<=GF+.01&&b[0]>3&&b[0]<3.4&&b[3]>s.x[0]&&b[3]<5.8)steps.push([o,b]);});
  for(const [o,b] of steps){o.parent.remove(o);box(b[0],b[1],b[2],s.x[0],b[4],b[5],o.material,'entrance step');}}
 // ---- Study window box and fins.
 {const w=v2.windowBox,[x0,z0,x1,z1]=w.outer,t=w.wall,d=-w.projection;
  box(x0,d,z0,x1,0,z0+t,M.edge,'window box');box(x0,d,z1-t,x1,0,z1,M.edge,'window box');box(x0,d,z0,x0+t,0,z1,M.edge,'window box');box(x1-t,d,z0,x1,0,z1,M.edge,'window box');
  for(const x of w.fins.x)box(x,-w.fins.depth,z0+t,x+w.fins.width,0,z1-t,M.teak,'window fin');}
 // ---- Laterite.
 {const l=v2.laterite,t=l.thickness,fo=openingsFor('ground'),fw=fo.find(o=>o.axis==='h'&&o.y===0&&o.kind==='window'),rw=fo.find(o=>o.axis==='h'&&o.y>9&&o.kind==='window'),s=ENVELOPE.ground[0];
  laterite('x',s-t,l.front[2],l.front[1],l.front[3],0,-t,[[...hole(fw),GF+fw.sill,GF+fw.sill+fw.height]]);
  laterite('y',-t,l.southReturn,l.front[1],l.front[3],s,s-t);
  laterite('x',s,l.rear[2],l.rear[1],l.rear[3],rearGF,rearGF+t,[[...hole(rw),GF+rw.sill,GF+rw.sill+rw.height]]);}
 // ---- Vertical fins at the north side of the work area and the drying balcony.
 {const r=v2.rearScreens,[fw,fd]=r.fin,n=Math.round((r.y[1]-r.y[0]-fw)/r.pitch),step=(r.y[1]-r.y[0]-fw)/n;
  for(const l of r.levels){const z0=LEVELS[l],z1=z0+2.85;for(let i=0;i<=n;i++)box(6-fd,r.y[0]+i*step,z0,6,r.y[0]+i*step+fw,z1,M.teak,'rear screen fin');for(const z of [z0,z1-.05])box(6-fd,r.y[0],z,6,r.y[1],z+.05,M.teak,'rear screen rail');}}
 // ---- Roof: parapet, guards, stair-room top.
 {const p=v2.parapet,t=p.thickness,c=p.coping,run=(x0,y0,x1,y1)=>{box(x0,y0,RF,x1,y1,p.top-c,M.lime,'parapet');box(x0-.02,y0-.02,p.top-c,x1+.02,y1+.02,p.top,M.stone,'coping');};
  run(0,0,p.front[1],t);run(0,9.7-t,p.rear[1],9.7);run(0,t,t,ROOF_HEAD[1]);run(0,ROOF_HEAD[3],t,9.7-t);box(ROOF_HEAD[0]-.02,ROOF_HEAD[1]-.05,p.top-c,ROOF_HEAD[0]+.02,ROOF_HEAD[3]+.05,p.top,M.stone,'coping');
  const G=fitout.terrace.guards,hi=RF+G.raised,lo=RF+G.height,raised=side=>G.raisedRuns.filter(r=>r.side===side);
  const seg=(side,a,b,at,along)=>{let from=a;const pt=u=>along?[u,at]:[at,u];for(const r of raised(side).sort((m,n)=>m.from-n.from)){const u=Math.max(a,r.from),w=Math.min(b,r.to);if(w<=u)continue;if(u>from)pickets(pt(from),pt(u),RF,lo);pickets(pt(u),pt(w),RF,hi);from=w;}if(b>from)pickets(pt(from),pt(b),RF,lo);};
  seg('front',p.front[1],5.975,.025,true);seg('rear',p.rear[1],5.975,9.675,true);seg('north',.025,9.675,5.975,false);
  for(const r of raised('rear'))if(r.from<p.rear[1])pickets([r.from,9.63],[p.rear[1],9.63],p.top-.04,hi);
  const s=v2.stairRoof,[x0,y0,x1,y1]=s.plan,f=s.fins;box(x0,y0,s.z[0],x1,y1,s.z[1],M.edge,'stair-room slab');teakUnder(x0+.04,y0+.04,x1-.04,y1-.04,s.z[0]);
  const ro=openingsFor('roof'),fins=(axis,a,b,at,out,z0,ops)=>{const n=Math.round((b-a-f.width)/f.pitch),step=(b-a-f.width)/n;
   const put=(p0,q0,lo,hi,d,m)=>{const e=[at,at+out*d].sort((m1,n1)=>m1-n1);axis==='x'?box(p0,e[0],lo,q0,e[1],hi,m,'stair-room fin'):box(e[0],p0,lo,e[1],q0,hi,m,'stair-room fin');};
   const clear=(p0,q0,d,m)=>{let spans=[[axis==='x'&&p0<t?p.top:z0,f.z[1]]];/* above the south parapet, not through it */for(const o of ops){const u=axis==='x'?o.x:o.y;if(q0>u-.03&&p0<u+o.w+.03)spans=spans.flatMap(([l,t])=>[[l,Math.min(t,RF+o.sill-.03)],[Math.max(l,RF+o.sill+o.height+.03),t]].filter(v=>v[1]-v[0]>.02));}for(const [l,t] of spans)put(p0,q0,l,t,d,m);};
   for(let k=0;k<=n;k++){const u=a+k*step;clear(u,u+f.width,f.depth,M.teak);if(k<n)clear(u+f.width,u+step,.006,M.backing);}};
  const [hx0,hy0,hx1,hy1]=ROOF_HEAD;fins('x',hx0,hx1,hy0,-1,f.z[0],ro.filter(o=>o.axis==='h'&&o.y<4));fins('x',hx0,hx1,hy1,1,f.z[0],ro.filter(o=>o.axis==='h'&&o.y>4));
  fins('y',hy0,hy1,hx0,-1,p.top,[]);fins('y',hy0,hy1,hx1,1,f.z[0],ro.filter(o=>o.axis==='v'&&o.x>1));}
 // 19 Dec 2026: the stair-room wall lights sit on the fins, not inside them (the low one had disappeared).
 h.levels.roof.traverse(o=>{if(!o.isMesh||(o.material!==materials.noir&&o.material!==materials.glow))return;const b=planBounds(o);if(b[0]>=ROOF_HEAD[2]-.005&&b[3]<=ROOF_HEAD[2]+.11&&b[1]>ROOF_HEAD[1]&&b[4]<ROOF_HEAD[3])o.position.x+=v2.stairRoof.fins.depth;});
 // ---- South window hoods.
 for(const level of ['ground','first'])for(const o of openingsFor(level).filter(o=>o.axis==='v'&&o.x<1&&o.kind==='window')){const d=v2.hoods,z=LEVELS[level]+o.sill+o.height+.05;box(o.x-d.projection,o.y-d.overhang,z,o.x,o.y+o.w+d.overhang,z+d.thickness,M.edge,'lime hood');}
 // ---- Outside doors, shut: entrance, rear work area, and the master's side door to the drying balcony.
 for(const o of openingsFor('ground').filter(o=>o.kind==='door'&&o.axis==='h'&&(o.y<2||o.y>8))){const rear=o.y>8,y=rear?o.y+o.t-.05:o.y+.01;box(o.x+.035,y,GF,o.x+o.w-.035,y+.04,GF+o.height-.035,rear?materials.rearDoor:M.teak,rear?'rear work door':'front door');}
 for(const o of openingsFor('first').filter(o=>o.kind==='door'&&o.axis==='v'&&o.y>8)){box(o.x+o.t-.05,o.y+.035,FF,o.x+o.t-.01,o.y+o.w-.035,FF+o.height-.035,M.teak,'drying balcony door');
  for(const [a,b,lo,hi] of [[o.y-.02,o.y+.04,0,o.height],[o.y+o.w-.04,o.y+o.w+.02,0,o.height],[o.y-.02,o.y+o.w+.02,o.height-.04,o.height+.02]])box(o.x+o.t-.03,a,FF+lo,o.x+o.t+.015,b,FF+hi,M.metal,'drying balcony door frame');
  box(o.x+o.t-.01,o.y+.10,FF+1.0,o.x+o.t+.05,o.y+.22,FF+1.03,M.metal,'drying balcony door handle');}
 // Laundry on a rail over the north part of the balcony, clear of that door.
 box(4.15,8.98,FF+1.98,5.75,9.0,FF+2.0,M.metal,'clothes rail');['#e9d6cf','#7ea3cf','#27375f','#d9cfe0','#ead2d8'].forEach((c,i)=>box(4.28+i*.28,8.96,FF+1.15,4.50+i*.28,9.02,FF+1.95,mat(c),'laundry'));

 // ---- Site: low road wall with jaali, gates, granite cobbles, lawn. exterior-v2.json measures it from the plot corner.
 {const b=v2.boundary,off=-2.70,y0=-3,y1=-3+b.thickness,cg=b.carGate.map(x=>x+off),eg=b.entryGate.map(x=>x+off);
  for(const [x0,x1] of [[cg[1],eg[0]],[eg[1],7]]){const a=x0+.35,c=x1-.35,[j0,j1]=b.jaaliBand;box(x0,y0,0,x1,y1,j0,M.lime,'road wall');box(x0,y0,j1,x1,y1,b.wallTop-.05,M.lime,'road wall');box(x0,y0,j0,a,y1,j1,M.lime,'road wall');box(c,y0,j0,x1,y1,j1,M.lime,'road wall');jaali('x',a,c,j0,j1,y0,y1);box(x0-.02,y0-.02,b.wallTop-.05,x1+.02,y1+.02,b.wallTop,M.stone,'road wall coping');}
  for(const [x0,x1] of [[cg[1],cg[1]+.35],[eg[0]-.35,eg[0]],[eg[1],eg[1]+.35]])box(x0,y0-.01,0,x1,y1+.01,b.pierTop,M.lime,'gate pier');
  // Gates stand open inwards: two leaves for the car, one at the entry.
  for(const [x,l] of [[cg[0]+.04,(cg[1]-cg[0])/2],[cg[1]-.04,(cg[1]-cg[0])/2],[eg[1]-.04,eg[1]-eg[0]]])pickets([x,y0+.07],[x,y0+.07+l-.04],.02,1.2,.10);
  // Side and rear boundary walls: height not fixed in the drawings, shown at 1.50 m as in the pictures.
  for(const q of [[-2.7,-3,-2.6,13.8],[6.9,-3,7,13.8],[-2.7,13.7,7,13.8]]){box(q[0],q[1],0,q[2],q[3],1.45,M.lime,'boundary wall');box(q[0]-.02,q[1],1.45,q[2]+.02,q[3],1.5,M.stone,'boundary wall');}
  // Well in the north-east corner, at its sheet 02 position.
  {const q=v2.well,[cx,cy]=[q.centre[0]+off,q.centre[1]-3],ring=(r,z0,z1,m,n)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,z1-z0,28),m);o.position.copy(V(cx,(z0+z1)/2,cy));o.name=n;g.add(o);};
   ring(q.radius,0,q.rim-.06,mat('#8a7a66'),'well ring');ring(q.radius+.03,q.rim-.06,q.rim,M.stone,'well rim');ring(q.radius-.10,q.rim,q.rim+.004,M.metal,'well cover');
   for(const s of [-1,1])box(cx+s*(q.radius-.04)-.02,cy-.02,q.rim,cx+s*(q.radius-.04)+.02,cy+.02,q.frameTop,M.metal,'well frame');box(cx-q.radius+.02,cy-.02,q.frameTop-.04,cx+q.radius-.02,cy+.02,q.frameTop,M.metal,'well frame');}
  const cobble=mat('#9d9a92'),slab=mat('#c9c4b8');
  for(let y=-2.83,k=0;y<11.3;y+=.30,k++)for(let i=-1;i<6;i++){const x=-2.6+i*.5+(k%2?.25:0),a=Math.max(-2.6,x)+.02,c=Math.min(-.1,x+.5)-.02;if(c>a)box(a,y+.02,0,c,Math.min(11.3,y+.30)-.02,.02,cobble,'cobble');}
  for(let k=0;k<4;k++)box(3.25,-2.82+k*.5,0,5.65,-2.82+k*.5+.46,.02,slab,'entry slab');
  for(let k=0;k<15;k++)box(6.22,-.45+k*.64,0,6.75,k*.64,.03,slab,'north path slab');
  box(0,rearGF,0,6,11.3,.02,cobble,'work pad');box(-.03,11.3,0,6.03,11.34,.05,M.laterite,'lawn edge');
  for(let i=0;i<12;i++)ball(.1+i*.27,-2.45+.35*(i%3),.22,.24,i%2?M.leaf:M.leafDark);
  for(let i=0;i<14;i++)ball(-2.2+i*.66,13.45,.35,.30,i%2?M.leaf:M.leafDark);
  for(let i=0;i<9;i++)ball(.15+i*.33,10.0,.14,.15,i%2?M.leaf:M.leafDark);
  const [tx,ty]=[v2.landscape.tree[0]+off,v2.landscape.tree[1]-3];box(tx-.05,ty-.05,0,tx+.05,ty+.05,1.5,mat('#8d7a66'),'frangipani');for(const [dx,dy,dz] of [[0,0,1.95],[.4,.1,1.75],[-.4,0,1.8],[.1,-.3,2.1]])ball(tx+dx,ty+dy,dz,.36,M.leaf,'frangipani');}
 if(explorer)sortIntoHouse(h,g,box);
 root.updateMatrixWorld(true);
 return g;
}

// 19 Dec 2026, owner approved the explorer's old/new switch. Give each new part the same home its old counterpart
// had: thin cladding and shades in `facades` (hidden on floor, cutaway and separated views), end walls, screens and
// doors cut with the walls, rails and parapets on their floor, loose things with the furniture, the rest on the site.
const SITE=/^(road wall|gate pier|boundary wall|well |cobble|entry slab|north path slab|work pad|lawn edge|frangipani)/;
const FACADE=/^(balcony wall light|front eave|rear eave|ledge|teak-tone soffit|window box|window fin|laterite|lime hood|stair-room fin)/;
const CUT=/^(side wall|jaali|rear screen|rear work door|front door|drying balcony door)/;
const LOOSE=/^(plant pot|planting|clothes rail|laundry)/,FIXED=/^(balcony|rail|parapet|coping|front screen plinth|entrance step)/;
function sortIntoHouse(h,g,box){
 const groups=new Map(),clones=new Map();h.skinGroups=[];h.facades.length=0;h.root.add(h.structuralFrame,h.dimensions);
 const group=(key,parent,then)=>{if(!groups.has(key)){const n=new THREE.Group();n.name='exterior v2 '+key;parent.add(n);groups.set(key,n);h.skinGroups.push(n);then?.(n);}return groups.get(key);};
 const cut=(m,level)=>{const key=level+m.uuid;if(!clones.has(key)){const c=m.clone();clones.set(key,c);h.wallMaterials.push({material:c,level});}return clones.get(key);};
 // The wider balcony floor, so the room can be picked over its full width.
 {const i=h.pickables.findIndex(m=>m.userData.room.id==='f-balcony'),old=h.pickables[i],[x0,y0,x1,y1]=roomChanges['f-balcony'].box,b=planBounds(old),tile=box(x0,y0,b[2],x1,y1,b[5],old.material,'balcony floor');tile.castShadow=false;
  tile.userData.room=old.userData.room;old.parent.add(tile);old.parent.remove(old);h.pickables[i]=tile;}
 for(const o of [...g.children]){const b=planBounds(o),mid=(b[2]+b[5])/2,level=mid<FF-.01?'ground':mid<RF-.01?'first':'roof',home=h.levels[level],n=o.name;o.castShadow=o.receiveShadow=true;
  if(n==='boundary wall'&&b[1]>13)group('rear boundary',h.site,w=>{h.rearBoundary=w;}).add(o);
  else if(SITE.test(n)||b[4]<-2||(b[5]<1.5&&/^(planting|rail)/.test(n)))group('site',h.site).add(o);
  else if(n==='stair-room slab'||(n==='teak-tone soffit'&&level==='roof'))group('cover',h.levels.roof,c=>{c.name='cover';}).add(o);
  else if(FACADE.test(n))group('facade '+level,home,f=>h.facades.push({group:f,level})).add(o);
  else if(LOOSE.test(n))group('loose '+level,home,f=>h.furnitureGroups.push(f)).add(o);
  else if(CUT.test(n)){o.material=cut(o.material,level);group(level,home).add(o);}
  else if(FIXED.test(n))group(level,home).add(o);
  else throw new Error(`exterior v2 part without a home: ${n}`);}
 h.root.remove(g);
}
// The new skin is about 1,300 small pieces. One mesh per material in each group keeps the explorer quick.
// Run after the textures, which need the separate boxes.
export function mergeSkin(h){
 for(const g of h.skinGroups){const by=new Map();for(const o of [...g.children]){const k=o.material.uuid;if(!by.has(k))by.set(k,[]);by.get(k).push(o);}
  for(const list of by.values()){if(list.length<2)continue;
   const geo=mergeGeometries(list.map(o=>{o.updateMatrix();return (o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrix);})),one=new THREE.Mesh(geo,list[0].material);
   one.name=list[0].name;one.castShadow=one.receiveShadow=true;for(const o of list){g.remove(o);o.geometry.dispose();}g.add(one);}}
}
