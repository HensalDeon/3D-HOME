// Flat renders of the v2 exterior on the real model, one per v2 picture. Geometry references, never final photos.
// Run in model/: node scripts/exterior-v2-guides.mjs [--out dir] [--view id]. Verticals stay vertical (shift lens).
import {Box3,BoxGeometry,Matrix4,Mesh,MeshStandardMaterial,PerspectiveCamera,Vector3} from 'three';
import {writeFile,mkdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHouse} from '../src/house.js';
import {applyExteriorV2,planBounds} from '../src/exterior-v2.js';
import {openingsFor} from '../src/geometry.js';
import fitout from '../src/fitout-layout.json' with {type:'json'};
const opt=n=>{const i=process.argv.indexOf(n);return i<0?undefined:process.argv[i+1];};
const out=opt('--out')??new URL('../../drawings/exterior-v2/.source/guides/views',import.meta.url).pathname;
// eye and at are plan x, plan y, height; at sets the heading only. z is the height range seen at the distance of `at`.
export const VIEWS=[
 {id:'v2-19-front',eye:[2.6,-14.5,3.0],at:[2.6,0,3.0],z:[-1.1,9.6]},
 {id:'v2-21-front-parking',eye:[-4.6,-12.2,3.2],at:[2.0,.6,3.2],z:[-1.3,9.9]},
 {id:'v2-20-rear',eye:[2.2,21.5,5.4],at:[2.2,9.77,5.4],z:[-1.3,9.5]},
 {id:'v2-22-rear-corner',eye:[8.6,17.4,4.9],at:[2.9,9.6,4.9],z:[-1.2,9.7]},
];
// 19 Dec 2026: cameras of the new look photographs in interiors/images/new-look (--photos, or --view id). `hide`
// leaves out what stands between the camera and the subject: the entrance is seen from the road, without its low wall and gate. `near` starts the picture at the balcony's end wall, with the
// camera standing behind it, as the old photographs do. `v1` holds changes for the old look (--v1). The terrace door is drawn shut.
const RF=6.45,FF=3.45;
const PHOTOS=[
 {id:'01-entrance-wide',eye:[4.15,-5.4,1.5],at:[4.15,0,1.5],z:[-.15,3.62],size:[1536,1024],hide:/^(road wall|gate pier|jaali road|gate leaf)/},
 {id:'14-balcony-wide',eye:[2.75,.62,FF+1.45],at:[5.78,.62,FF+1.45],z:[FF-.55,FF+2.95],near:.52,size:[1536,1024],v1:{z:[FF-.42,FF+3.08]}},
 {id:'15-terrace-wide',eye:[4.35,.25,RF+1.6],at:[3.0,6.5,RF+1.6],z:[RF-2.1,RF+3.7],size:[1536,1024]},
 {id:'15-terrace-evening-opposite',eye:[4.25,9.35,RF+1.6],at:[3.2,3.0,RF+1.6],z:[RF-2.3,RF+3.5],size:[1536,1024]},
 // Front gallery, 1.03 m wide. `props` are the loose things in photograph 17: runner and curtain. The bench, ledge and mirror are in the model since 23 Dec 2026.
 {id:'17-front-gallery-wide',eye:[3.12,2.12,FF+1.42],at:[5.83,1.75,FF+1.42],z:[FF-.5,FF+2.98],size:[1680,944],gallery:true,props:[
  [3.4,1.55,FF,5.2,2.15,FF+.01,'#c9ab7c'],[5.50,1.36,FF,5.80,1.42,FF+2.75,'#e6dccb']]},
 {id:'18-rear-gallery-wide',eye:[2.88,9.12,FF+1.5],at:[5.83,9.12,FF+1.5],z:[FF-.32,FF+3.22],near:.45,size:[1680,944],balcony:true},
];
// 23 Dec 2026: old look cameras for photographs 21 and 01 at the house's true proportions (--v1 --view id). `shut` draws the
// front door closed; `near` drops the road wall in front of the entrance. Kept apart so the earlier guides stay repeatable.
const TRUE=[
 {id:'21-true-proportions',eye:[-3.6,-13.0,3.3],at:[1.9,.6,3.3],z:[-1.5,9.9],size:[1680,944],shut:true},
 {id:'01-true-proportions',eye:[4.15,-6.6,1.55],at:[4.15,0,1.55],z:[-.72,3.72],near:3.75,size:[1536,1024],shut:true},
 // The rear, for a new dusk light. 20 is seen from above the back wall: `garden` leaves that wall and the
 // shrub markers on the lawn out, and carries the side walls on past the picture's edge.
 {id:'20-rear-dusk',eye:[2.2,21.5,5.6],at:[2.2,9.77,5.6],z:[-2.45,9.6],garden:true,size:[1680,944]},
 {id:'22-rear-corner-dusk',eye:[8.6,17.4,4.9],at:[2.9,9.6,4.9],z:[-1.2,9.7],size:[1680,944]},
];
const photos=process.argv.includes('--photos');
// --v1 renders the original curved-frame exterior from the same cameras (19 Dec 2026, for photo 22). Doors are
// drawn shut.
const v1=process.argv.includes('--v1');
const house=createHouse();
if(v1){const {root}=house,gone=[];root.remove(house.structuralFrame,house.dimensions);root.updateMatrixWorld(true);
 const add=(x0,y0,z0,x1,y1,z1,c)=>{const o=new Mesh(new BoxGeometry(x1-x0,z1-z0,y1-y0),new MeshStandardMaterial({color:c}));o.position.copy(house.V((x0+x1)/2,(z0+z1)/2,(y0+y1)/2));root.add(o);};
 const inside=(b,a)=>b[0]>=a[0]&&b[1]>=a[1]&&b[2]>=a[2]&&b[3]<=a[3]&&b[4]<=a[4]&&b[5]<=a[5];
 root.traverse(o=>{if(!o.isMesh)return;const b=planBounds(o);
  if([[3.2,9.38,3.4,4.15,9.52,5.7],[5.5,7.35,.4,5.7,8.45,2.7]].some(a=>inside(b,a)))gone.push(o); // open door leaves
  else if(b[1]>8.5&&b[4]<9.7&&b[2]>4.7&&b[5]<5.5&&b[3]-b[0]>2)gone.push(o); // drying lines across the door
  else if(b[2]>=-.001&&b[5]<=.81&&b[4]-b[1]>15&&b[3]-b[0]<.4)gone.push(o);else if(b[2]>=-.001&&b[5]<=.81&&b[5]>.3&&b[1]>13&&b[3]-b[0]>9)gone.push(o);}); // 0.40 m placeholder boundary
 for(const o of gone)o.parent?.remove(o);root.traverse(o=>{if(o.isLine)o.visible=false;});
 for(const o of [...house.site.children])if(o.material===house.materials.green&&o.geometry.type!=='BoxGeometry')o.parent.remove(o); // shrub markers
 // Rear garden as in photographs 20 and 22: work pad, inspection lid, planting, wheel tracks, stones, bins and pit.
 add(0,9.77,0,6,11.5,.02,'#a8a29a');add(4.75,11.0,.02,5.65,11.5,.04,'#d8cfc2');add(-.03,11.5,0,6.03,11.54,.06,'#a5512f');add(-2.6,-3,0,-.1,13.7,.02,'#4b4a48');for(const x of [-2.35,-1.05])add(x,-3,.02,x+.7,13.7,.03,'#a8a29a');
 for(let i=0;i<9;i++)add(.15+i*.33,9.82,0,.40+i*.33,10.1,.38,i%2?'#5f8a4f':'#4b7442');add(6.05,-.4,0,6.88,13.7,.02,'#4b4a48');for(let k=0;k<20;k++)add(6.2,-.2+k*.66,.02,6.75,.28+k*.66,.04,'#cfc6b6');
 for(const y of [12.1,12.85])add(6.28,y,0,6.82,y+.62,1.0,'#54695f');add(-2.5,12.6,0,-1.5,13.5,.62,'#a5532f');add(-2.55,12.55,.62,-1.45,13.55,.70,'#e3d8c8');
 add(3.20,8.64,3.45,3.24,9.41,5.52,'#b98a55');for(const b of [[8.58,8.64,3.45,5.55],[9.41,9.47,3.45,5.55],[8.58,9.47,5.51,5.57]])add(3.22,b[0],b[2],3.265,b[1],b[3],'#33363a');add(3.24,8.70,4.45,3.30,8.82,4.48,'#33363a');
 for(const o of openingsFor('ground').filter(o=>o.kind==='door'&&o.axis==='h'&&o.y>8))add(o.x+.035,o.y+o.t-.05,.45,o.x+o.w-.035,o.y+o.t-.01,.45+o.height-.035,'#3b3d3f');
 add(4.15,8.98,5.43,5.75,9.0,5.45,'#33363a');['#f1e3dc','#7ea3cf','#27375f','#d9cfe0','#f0dcdc'].forEach((c,i)=>add(4.28+i*.28,8.96,4.6,4.50+i*.28,9.02,5.4,c));
 for(const q of [[-2.7,-3,-2.6,13.8],[6.9,-3,7,13.8],[-2.7,13.7,7,13.8]]){add(q[0],q[1],0,q[2],q[3],1.45,'#ddd2c4');add(q[0]-.02,q[1],1.45,q[2]+.02,q[3],1.5,'#4a4d50');}
 root.updateMatrixWorld(true);
}else applyExteriorV2(house);
// Plain neighbours, so the picture keeps the real 1.00 m north path and 2.63 m car strip. Not part of the design.
{const add=(x0,y0,z0,x1,y1,z1,c)=>{const o=new Mesh(new BoxGeometry(x1-x0,z1-z0,y1-y0),new MeshStandardMaterial({color:c}));o.position.copy(house.V((x0+x1)/2,(z0+z1)/2,(y0+y1)/2));house.root.add(o);};
 add(-30,-30,-.3,30,-3,-.03,'#8d8f90');add(-30,-3,-.3,-2.72,40,-.03,'#a9b493');add(7.02,-3,-.3,30,40,-.03,'#a9b493');add(-2.72,13.82,-.3,7.02,40,-.03,'#a9b493');
 for(const [a,b] of [[7.02,16],[-16,-6.2]])add(a,-3,0,b,-2.85,1.3,'#ddd8cd');
 const first=house.root.children.length;add(8.4,.5,0,16,10.5,3.1,'#e4e0d7');add(8.2,.3,3.1,16.2,10.7,3.35,'#cfcabf');add(-16,1,0,-7.2,11,3.1,'#e4e0d7');add(-16.2,.8,3.1,-7,11.2,3.35,'#cfcabf');for(const o of house.root.children.slice(first))o.name='neighbour house';}
house.root.updateMatrixWorld(true);
if(photos||PHOTOS.some(v=>v.id===opt('--view'))){const d=openingsFor('roof').find(o=>o.kind==='door'),leaves=[];
 house.levels.roof.traverse(o=>{if(!o.isMesh)return;const b=planBounds(o);if(b[0]>d.x+d.t-.06&&b[0]<d.x+d.t+.1&&b[3]-b[0]>.6&&b[4]-b[1]<.08&&b[5]-b[2]>1.8)leaves.push(o);});
 if(leaves.length!==1)throw Error('terrace door leaf: '+leaves.length);const m=leaves[0].material;leaves[0].parent.remove(leaves[0]);
 const o=new Mesh(new BoxGeometry(.045,d.height-.04,d.w-.07),new MeshStandardMaterial({color:'#9a6238'}));o.position.copy(house.V(d.x+d.t-.03,RF+d.height/2,d.y+d.w/2));house.root.add(o);house.root.updateMatrixWorld(true);}
// The gallery's bedroom door is drawn shut, with the loose furniture, for photograph 17 only.
const gallery=[];{const add=(x0,y0,z0,x1,y1,z1,c)=>{const o=new Mesh(new BoxGeometry(x1-x0,z1-z0,y1-y0),new MeshStandardMaterial({color:c}));o.position.copy(house.V((x0+x1)/2,(z0+z1)/2,(y0+y1)/2));o.visible=false;house.root.add(o);gallery.push(o);};
 for(const q of PHOTOS.find(v=>v.gallery).props)add(...q);add(3.39,2.43,FF,4.11,2.47,FF+2.06,'#b39670');add(4.02,2.385,FF+1.0,4.05,2.43,FF+1.03,'#33363a');house.root.updateMatrixWorld(true);}
if(v1&&TRUE.some(v=>v.shut&&v.id===opt('--view'))){const d=openingsFor('ground').find(o=>o.kind==='door'&&o.axis==='h'&&Math.abs(o.x-3.28)<.02),gone=[];
 house.levels.ground.traverse(o=>{if(!o.isMesh)return;const b=planBounds(o);if(b[0]>=3.2&&b[3]<=3.4&&b[1]>=d.y-.06&&b[4]<=2.35&&b[2]>=.45&&b[5]<=2.75&&b[4]-b[1]>.6)gone.push(o);});
 if(!gone.length)throw Error('front door leaf');for(const o of gone)o.parent.remove(o);
 const add=(x0,y0,z0,x1,y1,z1,c)=>{const o=new Mesh(new BoxGeometry(x1-x0,z1-z0,y1-y0),new MeshStandardMaterial({color:c}));o.position.copy(house.V((x0+x1)/2,(z0+z1)/2,(y0+y1)/2));house.root.add(o);};
 add(d.x+.03,d.y+.03,.45,d.x+d.w-.03,d.y+.075,.45+d.height-.03,'#b07a45');add(d.x+d.w-.13,d.y-.01,1.25,d.x+d.w-.10,d.y+.03,1.75,'#1c1e1f');house.root.updateMatrixWorld(true);}
if(v1&&TRUE.some(v=>v.garden&&v.id===opt('--view'))){const gone=[];
 house.root.traverse(o=>{if(!o.isMesh)return;const b=planBounds(o);if(b[1]>13.6&&b[4]<13.85&&b[3]-b[0]>9||b[1]>11.5&&b[4]<13.7&&b[5]<1.2&&o.geometry.type==='CylinderGeometry')gone.push(o);});
 for(const o of gone)o.parent.remove(o);
 const add=(x0,y0,z0,x1,y1,z1,c)=>{const o=new Mesh(new BoxGeometry(x1-x0,z1-z0,y1-y0),new MeshStandardMaterial({color:c}));o.position.copy(house.V((x0+x1)/2,(z0+z1)/2,(y0+y1)/2));house.root.add(o);};
 for(const [a,b] of [[-2.7,-2.6],[6.9,7]]){add(a,13.8,0,b,20,1.45,'#ddd2c4');add(a-.02,13.8,1.45,b+.02,20,1.5,'#4a4d50');}house.root.updateMatrixWorld(true);}
// 23 Dec 2026: the pergola is a later phase, so the evening terrace photographs leave it out (--no-pergola).
if(process.argv.includes('--no-pergola')){const p=fitout.terrace.pergola.box,gone=[];house.levels.roof.traverse(o=>{if(!o.isMesh)return;const b=planBounds(o);
 if(/^pergola/.test(o.name)||b[0]>=p[0]-.3&&b[1]>=p[1]-.3&&b[3]<=p[2]+.3&&b[4]<=p[3]+.3&&b[2]>RF+1.9)gone.push(o);});for(const o of gone)o.parent.remove(o);}
const light=new Vector3(.35,.75,.55).normalize();
await mkdir(out,{recursive:true});
for(const one of photos?PHOTOS:opt('--view')?[...VIEWS,...PHOTOS,...TRUE].filter(v=>v.id===opt('--view')):VIEWS){
 const view=v1?{...one,...one.v1}:one;
 const [W,H]=view.size??[1680,944],S=2,w=W*S,hh=H*S,nr=view.near??.06;
 for(const o of gallery)o.visible=!!view.gallery;
 const cam=new PerspectiveCamera();cam.position.copy(house.V(view.eye[0],view.eye[2],view.eye[1]));cam.lookAt(house.V(view.at[0],view.eye[2],view.at[1]));cam.updateMatrixWorld();
 const d=Math.hypot(view.at[0]-view.eye[0],view.at[1]-view.eye[1]),n=.05,t=(view.z[1]-view.eye[2])/d*n,b=(view.z[0]-view.eye[2])/d*n,half=(t-b)*W/H/2;
 const proj=new Matrix4().makePerspective(-half,half,t,b,n,100),depth=new Float32Array(w*hh).fill(Infinity),id=new Int32Array(w*hh),rgb=new Uint8Array(w*hh*3);
 for(let i=0;i<w*hh;i++){rgb[i*3]=205;rgb[i*3+1]=222;rgb[i*3+2]=236;}
 let key=0;
 house.root.traverse(o=>{
  // 23 Dec 2026: the rear balcony view leaves the neighbours out and draws the frosted vent glass solid, without the fan body that stands behind it in the room.
  if(!o.isMesh||o.material.transparent&&!(view.balcony&&o.material===house.materials.obscured)||view.balcony&&/^(neighbour house|exhaust fan (housing|grille))$/.test(o.name))return;if(view.hide){const b=planBounds(o);if(view.hide.test(o.name)||(b[4]<-1.7&&/^(jaali|rail)/.test(o.name)))return;}for(let p=o;p;p=p.parent)if(!p.visible)return;
  const pos=o.geometry.attributes.position,ix=o.geometry.index?.array??Array.from({length:pos.count},(_,i)=>i),world=[],view3=[];
  for(let i=0;i<pos.count;i++){const p=new Vector3().fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);world.push(p);view3.push(p.clone().applyMatrix4(cam.matrixWorldInverse));}
  key+=8;
  for(let f=0;f<ix.length;f+=3){
   const [a,c,e]=[world[ix[f]],world[ix[f+1]],world[ix[f+2]]],nrm=c.clone().sub(a).cross(e.clone().sub(a)).normalize();
   const poly=[view3[ix[f]],view3[ix[f+1]],view3[ix[f+2]]],cl=[];
   for(let i=0;i<3;i++){const p=poly[i],q=poly[(i+1)%3],ip=p.z<-nr,iq=q.z<-nr;if(ip)cl.push(p);if(ip!==iq)cl.push(p.clone().lerp(q,(-nr-p.z)/(q.z-p.z)));}
   if(cl.length<3)continue;
   // 23 Dec 2026: the curved frames are one smooth piece, so no lines are traced across them.
   const smooth=o.geometry.type==='ExtrudeGeometry',face=smooth?(Math.abs(nrm.z)>.9?6:5):Math.abs(nrm.y)>.9?(nrm.y>0?1:2):Math.abs(nrm.x)>.9?(nrm.x>0?3:4):5,shade=.62+.38*Math.max(0,nrm.dot(light))+(face===2?-.05:0);
   const c3=o.material.color.clone().multiplyScalar(shade).getHex(),R=c3>>16,G=c3>>8&255,B=c3&255;
   const pts=cl.map(v=>{const s=v.clone().applyMatrix4(proj);return [(s.x+1)*w/2,(1-s.y)*hh/2,-1/v.z];});
   for(let k=1;k<pts.length-1;k++){const [p,q,r]=[pts[0],pts[k],pts[k+1]],den=(q[1]-r[1])*(p[0]-r[0])+(r[0]-q[0])*(p[1]-r[1]);if(Math.abs(den)<1e-9)continue;
    const x0=Math.max(0,Math.floor(Math.min(p[0],q[0],r[0]))),x1=Math.min(w-1,Math.ceil(Math.max(p[0],q[0],r[0]))),y0=Math.max(0,Math.floor(Math.min(p[1],q[1],r[1]))),y1=Math.min(hh-1,Math.ceil(Math.max(p[1],q[1],r[1])));
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const u=((q[1]-r[1])*(x+.5-r[0])+(r[0]-q[0])*(y+.5-r[1]))/den,v=((r[1]-p[1])*(x+.5-r[0])+(p[0]-r[0])*(y+.5-r[1]))/den,s=1-u-v;if(u<0||v<0||s<0)continue;
     const z=1/(u*p[2]+v*q[2]+s*r[2]),i=y*w+x;if(z>=depth[i]-1e-5)continue;depth[i]=z;id[i]=(smooth?8e6+8*(o.material.id%1000):key)+face;rgb[i*3]=R;rgb[i*3+1]=G;rgb[i*3+2]=B;}}
  }});
 // The balcony glass, laid over what is behind it.
 const panes=[];house.root.traverse(o=>{if(o.userData.tint)panes.push(o);});
 for(const o of panes){const b=new Box3().setFromObject(o),q=[[b.min.x,b.min.y],[b.max.x,b.min.y],[b.max.x,b.max.y],[b.min.x,b.max.y]].map(([x,y])=>{const v=new Vector3(x,y,(b.min.z+b.max.z)/2).applyMatrix4(cam.matrixWorldInverse),s=v.clone().applyMatrix4(proj);return [(s.x+1)*w/2,(1-s.y)*hh/2,-v.z];});
  const sg=(a,c,x,y)=>(c[0]-a[0])*(y-a[1])-(c[1]-a[1])*(x-a[0]);if(q.some(v=>v[2]<.1))continue;const zAt=x=>Math.abs(q[1][0]-q[0][0])<1?q[0][2]:1/(1/q[0][2]+(1/q[1][2]-1/q[0][2])*(x-q[0][0])/(q[1][0]-q[0][0]));
  for(let y=Math.floor(Math.min(...q.map(v=>v[1])));y<Math.max(...q.map(v=>v[1]));y++)for(let x=Math.floor(Math.min(...q.map(v=>v[0])));x<Math.max(...q.map(v=>v[0]));x++){if(x<0||y<0||x>=w||y>=hh)continue;const s=q.map((a,i)=>Math.sign(sg(a,q[(i+1)%4],x,y)));if(!(s.every(v=>v>=0)||s.every(v=>v<=0)))continue;const i=y*w+x;if(depth[i]<zAt(x)-.05)continue;const t=o.userData.tint;for(const [c,v] of [[0,190],[1,222],[2,226]])rgb[i*3+c]=rgb[i*3+c]*(1-t)+v*t;}}
 // Thin dark lines where the depth jumps or a face turns, then 2 x 2 averaging.
 const edge=(i,j)=>id[i]!==id[j]&&(Math.abs(depth[i]-depth[j])>.03*Math.min(depth[i],depth[j])/10||(id[i]&7)!==(id[j]&7));
 const px=Buffer.alloc(W*H*3);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=[0,0,0];for(let q=0;q<4;q++){const i=(y*S+(q>>1))*w+x*S+(q&1),dark=(x<W-1&&edge(i,i+1))||(y<H-1&&edge(i,i+w))?.55:1;for(let c=0;c<3;c++)s[c]+=rgb[i*3+c]*dark;}for(let c=0;c<3;c++)px[(y*W+x)*3+c]=s[c]/4;}
 const ppm=`${out}/${view.id}.ppm`;await writeFile(ppm,Buffer.concat([Buffer.from(`P6\n${W} ${H}\n255\n`),px]));
 execFileSync('sips',['-s','format','png',ppm,'--out',`${out}/${view.id}.png`],{stdio:'ignore'});execFileSync('rm',[ppm]);
 console.log(view.id);
}
