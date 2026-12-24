// Software projection of the actual Three.js model: geometry references, never final photos.
import {BoxGeometry,Mesh,MeshStandardMaterial,PerspectiveCamera,Vector3,Box3} from 'three';
import {createHouse} from '../src/house.js';
import {NEW_LAYOUT} from '../src/dining-layout.js';
import {LEVELS,openingsFor} from '../src/geometry.js';
import {planBounds} from '../src/plan-bounds.js';
import {revision} from '../src/revision.js';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
const option=name=>{const i=process.argv.indexOf(name);return i<0?undefined:process.argv[i+1];};
const out=pathToFileURL(resolve(option('--output')??'/tmp/hensal-interior-references')+'/');
await mkdir(out,{recursive:true});
const views=[
 // Living camera faces the bedroom/ensuite frontage squarely; lens shift includes the TV bay.
 {id:'02-living-wide',level:'ground',eye:[4.9,1.55,1.55],at:[4.9,6.8,1.55],fov:85,shiftX:-230},
 // Overview footprint review; the finished photograph retains its own composition.
 {id:'02-ground-floor-overview-wide',level:'ground',eye:[5.0,2.2,1.55],at:[2.6,5.8,1.3],fov:75},
 // Bedroom 1: level entrance-side camera explains the south-facing bed and primary side window.
 {id:'07-bedroom1-wide',level:'ground',eye:[2.9,7.45,1.5],at:[.8,8.05,1.5],fov:75},
 {id:'07-bedroom1-opposite',level:'ground',eye:[2.75,9.25,1.5],at:[1.5,6.6,1.35],fov:65},
 {id:'08-bedroom2-opposite',level:'first',eye:[2.75,9.05,1.5],at:[1.5,6.6,1.35],fov:65},
 {id:'09-bedroom3-wide',level:'first',eye:[4.8,5.85,1.5],at:[5.04,2.98,1.3],fov:65},
 {id:'09-bedroom3-detail',level:'first',eye:[4.95,4.25,1.4],at:[5.15,3.0,1.5],fov:65},
 {id:'10-study-storage',level:'first',eye:[1.75,3.00,1.5],at:[1.65,.50,1.35],fov:78},
 {id:'10-passage-wide',level:'first',eye:[2.65,5.95,1.5],at:[2.65,.75,1.35],fov:70}
];
// 23 Dec 2026: one level camera per inside photograph, for the owner's Gemini run (--set photos). The lens is level,
// so verticals stay vertical; `rise` moves the picture up or down instead of tilting. `lines` adds thin edges to trace.
const P=(id,level,eye,at,fov,more={})=>({id,level,eye,at:[...at,eye[2]],fov,lines:true,...more});
// `shut` closes those door leaves (the opening's wall corner), which otherwise stand open into the picture; `cut` leaves out the
// wall the camera stands behind, given as a plan rectangle, for rooms too small to stand in.
const FRONT=[3.28,1.2],KITCHEN=[2.05,2.08],BED=[2.2,6.1],CHILD=[3.35,2.405];
const photos=[
 P('02-living-wide','ground',[5.3,1.47,1.5],[3.844,5.47],66,{shiftX:-90,rise:60}),
 P('02-ground-floor-overview-wide','ground',[5.3,1.45,1.6],[2.75,4.9],72,{shiftX:190,rise:90,shut:[FRONT]}),
 P('03-stair-tv-wide','ground',[5.0,4.65,1.15],[0,4.65],48,{rise:-40}),
 P('04-storage-wide','ground',[4.6,4.35,1.05],[0,4.35],38,{rise:-20}),
 P('05-wash-wide','ground',[3.35,5.5,1.25],[0,5.5],46,{shiftX:170}),
 P('06-kitchen-wide','ground',[.92,1.3,1.5],[3.1,1.0],72,{rise:90}),
 P('06-kitchen-opposite','ground',[2.78,1.71,1.5],[.3,1.12],68,{shiftX:-130,rise:70,shut:[KITCHEN]}),
 P('06-kitchen-detail','ground',[1.2,1.15,1.4],[3.1,.96],51,{rise:90}),
 P('07-bedroom1-wide','ground',[2.9,7.45,1.5],[.8,8.05],72,{rise:110}),
 P('07-bedroom1-opposite','ground',[2.75,9.25,1.5],[1.5,6.6],65,{rise:60}),
 P('07-bedroom1-detail','ground',[2.0,7.75,1.2],[.3,8.55],50,{rise:170}),
 P('08-bedroom2-wide','first',[2.45,6.95,1.5],[1.75,9.5],76,{rise:130,shut:[BED]}),
 P('08-bedroom2-detail','first',[2.4,7.2,1.25],[.3,8.25],50,{rise:200,shut:[BED]}),
 P('09-bedroom3-wide','first',[4.8,5.85,1.5],[5.04,2.98],68,{rise:60}),
 P('09-bedroom3-opposite','first',[3.5,3.4,1.5],[4.6,5.5],72,{rise:110,shut:[CHILD]}),
 P('09-bedroom3-detail','first',[4.55,4.75,1.4],[4.95,2.9],62,{rise:20}),
 P('10-study-wide','first',[1.62,2.95,1.5],[1.62,.2],62,{rise:80}),
 P('10-study-storage','first',[2.75,2.35,1.5],[.5,.85],66,{rise:80}),
 P('11-bathroom1-wide','ground',[1.95,6.75,1.5],[4.4,7.3],51,{shiftX:-62,rise:160,shut:[BED],cut:[2.95,5.9,3.3,9.8]}),
 P('12-bathroom2-wide','first',[1.95,6.75,1.5],[4.4,7.3],51,{shiftX:-62,rise:160,shut:[BED],cut:[2.95,5.9,3.3,9.8]}),
 P('13-bathroom3-wide','first',[5.24,5.58,1.5],[5.22,8.3],64,{rise:200,cut:[3.0,5.9,6.2,6.30]}),
 P('16-dining-wide','ground',[3.35,5.8,1.5],[5.1,4.1],66,{rise:110}),
];
// 24 Dec 2026: --set new-layout draws the new layout (dining-layout.js) from the cameras of the photographs it changes. Three old
// cameras would now show nearly the same picture, so 02-ground-floor-overview-wide looks back to the sofa and the front door, and
// 04-storage-wide shows the TV wall. --set photos --layout new compares the old cameras.
const layout=option('--set')==='new-layout'||option('--layout')==='new'?NEW_LAYOUT:null;
const REAR=openingsFor('ground',NEW_LAYOUT).filter(o=>o.kind==='door'&&o.axis==='h').sort((a,b)=>b.y-a.y)[0],BACK=[REAR.x,REAR.y];
if(option('--set')==='new-layout')views.splice(0,views.length,
 P('02-living-wide','ground',[5.3,1.75,1.5],[3.3,5.6],72,{shiftX:12,rise:40,shut:[FRONT,BACK]}),
 P('02-ground-floor-overview-wide','ground',[3.4,5.5,1.5],[5.0,1.8],72,{rise:80,shut:[FRONT]}),
 P('03-stair-tv-wide','ground',[4.6,4.6,1.45],[.6,4.65],60,{rise:60}),
 P('04-storage-wide','ground',[4.6,2.0,1.35],[3.9,6.0],62,{rise:20,shut:[BACK]}),
 P('05-wash-wide','ground',[3.0,5.75,1.45],[.7,5.7],52,{rise:70}),
 P('16-dining-wide','ground',[3.1,3.3,1.5],[.9,5.5],66,{rise:170}),
 ...photos.filter(v=>['06-kitchen-wide','07-bedroom1-opposite'].includes(v.id)));
if(option('--set')==='photos')views.splice(0,views.length,...photos);
const selectedViews=views.filter(v=>!option('--view')||v.id===option('--view'));
if(!selectedViews.length)throw new Error('Unknown --view; use one of: '+views.map(v=>v.id).join(', '));
const h=createHouse({layout});h.root.updateMatrixWorld(true,true);
const W=1536,H=1024;
function clip(poly){
 const result=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],ia=a.z<=-.05,ib=b.z<=-.05;
  if(ia)result.push(a);
  if(ia!==ib){const t=(-.05-a.z)/(b.z-a.z);result.push(a.clone().lerp(b,t));}
 }
 return result;
}
const hashes={};
for(const n of ['house.js','geometry.js','storage-layout.json','storage-joinery.js','plan-data.json','structural-frame.json','under-stair-layout.json','stair-passage-layout.json','revision.js'])hashes[n]=createHash('sha256').update(await readFile(new URL('../src/'+n,import.meta.url))).digest('hex');
for(const view of views.filter(v=>!option('--view')||v.id===option('--view'))){
 const camera=new PerspectiveCamera(view.fov,W/H,.05,100);
 if(view.shiftX||view.rise)camera.setViewOffset(W,H,view.shiftX??0,view.rise??0,W,H);
 camera.position.copy(h.V(view.eye[0],LEVELS[view.level]+view.eye[2],view.eye[1]));
 camera.lookAt(h.V(view.at[0],LEVELS[view.level]+view.at[2],view.at[1]));camera.updateMatrixWorld();
 const tris=[],surfaces=new Map();let count=0;
 // Close the named doors: hide the open leaf with its handle, and put a leaf in the frame.
 const hidden=new Set(),added=[],z0=LEVELS[view.level],inside=(b,r)=>b[0]>=r[0]&&b[1]>=r[1]&&b[3]<=r[2]&&b[4]<=r[3];
 for(const [dx,dy] of view.shut??[]){
  const d=openingsFor(view.level,layout).find(o=>o.kind==='door'&&o.axis==='h'&&Math.abs(o.x-dx)<.01&&Math.abs(o.y-dy)<.01),hx=d.hinge==='lo'?d.x:d.x+d.w,hy=d.swing>0?d.y+d.t:d.y;
  const zone=d.flat?[hx-d.w-.02,hy+d.swing*.12-.02,hx+.02,hy+.02]:[hx-.12,Math.min(hy,hy+d.swing*d.w)-.02,hx+.12,Math.max(hy,hy+d.swing*d.w)+.02];let n=0;
  h.levels[view.level].traverse(o=>{if(o.isMesh&&inside(planBounds(o),zone)&&planBounds(o)[2]>z0-.001){hidden.add(o);n++;}});if(!n)throw Error(view.id+': no door leaf at '+dx);
  const leaf=(x0,y0,x1,y1,b,t,c)=>{const o=new Mesh(new BoxGeometry(x1-x0,t-b,y1-y0),new MeshStandardMaterial({color:c}));o.position.copy(h.V((x0+x1)/2,z0+(b+t)/2,(y0+y1)/2));h.levels[view.level].add(o);added.push(o);};
  const y=d.y+d.t/2;leaf(d.x+.04,y-.02,d.x+d.w-.04,y+.02,.005,d.height-.045,d.y>8&&view.level==='ground'?'#3b3d3f':'#b39670');
  const kx=d.hinge==='lo'?d.x+d.w-.16:d.x+.06;leaf(kx,y-.06,kx+.10,y+.06,1.0,1.025,'#1e2220');
 }
 h.root.updateMatrixWorld(true);
 function collect(group){group.traverse(o=>{
  if(!o.isMesh||o.material.opacity===0||hidden.has(o)||view.cut&&inside(planBounds(o),view.cut))return;
  const bounds=new Box3().setFromObject(o);
  if(!o.material.transparent&&bounds.containsPoint(camera.position))throw Error(view.id+' camera inside '+o.name);
  const p=o.geometry.attributes.position,ix=o.geometry.index?.array??Array.from({length:p.count},(_,i)=>i),verts=[];
  for(let i=0;i<p.count;i++)verts.push(new Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).applyMatrix4(camera.matrixWorldInverse));
  count++;
  for(let i=0;i<ix.length;i+=3){
   const raw=[verts[ix[i]],verts[ix[i+1]],verts[ix[i+2]]],poly=clip(raw);if(poly.length<3)continue;
   const depth=poly.reduce((s,v)=>s-v.z,0)/poly.length;
   const normal=raw[1].clone().sub(raw[0]).cross(raw[2].clone().sub(raw[0])).normalize();
   const shade=.68+.32*Math.abs(normal.dot(new Vector3(.3,.7,.4).normalize()));
   const color=o.material.color.clone().multiplyScalar(shade).getStyle();
   const points=poly.map(v=>{const q=v.clone().applyMatrix4(camera.projectionMatrix);return [(q.x+1)*W/2,(1-q.y)*H/2,-1/v.z];});
   if(points.every(p=>p[0]<0)||points.every(p=>p[0]>W)||points.every(p=>p[1]<0)||points.every(p=>p[1]>H))continue;
   const hex=o.material.color.clone().multiplyScalar(shade).getHex();
   // One number per surface for the traced lines. Flat pieces of one colour in one plane count as one surface (a wall built
   // from several blocks has no joints); cupboard doors stay separate, and a round piece (many small faces) is one surface.
   const wn=normal.clone().transformDirection(camera.matrixWorld),ax=[Math.abs(wn.x),Math.abs(wn.y),Math.abs(wn.z)],face=ix.length>600?0:ax[1]>.9?1:ax[0]>.9?2:ax[2]>.9?3:4,a0=o.geometry.attributes.position,w0=face&&Math.max(...ax)>.9999?new Vector3().fromBufferAttribute(a0,ix[i]).applyMatrix4(o.matrixWorld).dot(face===1?new Vector3(0,1,0):face===2?new Vector3(1,0,0):new Vector3(0,0,1)):null;
   const door=/(door|drawer)$/.test(o.name),label=door||w0===null?`${count}/${face}`:`${o.material.uuid}/${face}/${Math.round(w0*250)}`;
   if(!surfaces.has(label))surfaces.set(label,(surfaces.size+1)*16+(door?8:0)+face);
   tris.push({depth,points,color,rgb:[hex>>16,(hex>>8)&255,hex&255],key:surfaces.get(label),shower:o.material.transparent&&o.name==='shower glass',opacity:o.material.transparent?o.material.opacity:1});
  }
 });}
 collect(h.levels[view.level]);
 // Actual slab above the selected level; no artificial open ceiling or cutaway walls.
 const upper=h.levels[view.level==='ground'?'first':'roof'];
 for(const o of upper.children.filter(o=>o.isMesh)){
  const b=new Box3().setFromObject(o);if(Math.abs(b.min.y-(LEVELS[view.level]+2.85))<.001&&Math.abs(b.max.y-(LEVELS[view.level]+3))<.001)collect(o);
 }
 tris.sort((a,b)=>b.depth-a.depth);
 // Perspective-correct depth buffer avoids painter-order errors where cabinets meet walls.
 const pixels=Buffer.alloc(W*H*3),depths=new Float64Array(W*H),ids=new Int32Array(W*H);depths.fill(Infinity);
 for(let i=0;i<W*H;i++){pixels[i*3]=234;pixels[i*3+1]=230;pixels[i*3+2]=221;}
 for(const tri of tris){
  if(tri.opacity<1)continue; // glazing is transparent in this geometry-only reference
  for(let fan=1;fan<tri.points.length-1;fan++){
   const [a,b,c]=[tri.points[0],tri.points[fan],tri.points[fan+1]],den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
   if(Math.abs(den)<1e-8)continue;
   const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(W-1,Math.ceil(Math.max(a[0],b[0],c[0]))),y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(H-1,Math.ceil(Math.max(a[1],b[1],c[1])));
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const u=((b[1]-c[1])*(x+.5-c[0])+(c[0]-b[0])*(y+.5-c[1]))/den,v=((c[1]-a[1])*(x+.5-c[0])+(a[0]-c[0])*(y+.5-c[1]))/den,w=1-u-v;
    if(u<0||v<0||w<0)continue;
    const d=1/(u*a[2]+v*b[2]+w*c[2]),i=y*W+x;if(d>=depths[i]-1e-8)continue;
    depths[i]=d;ids[i]=tri.key;pixels[i*3]=tri.rgb[0];pixels[i*3+1]=tri.rgb[1];pixels[i*3+2]=tri.rgb[2];
   }
  }
 }
 // The clear shower panel: a light tint over what is behind it, with its outline.
 const pane=new Uint8Array(W*H);
 for(const tri of tris.filter(t=>t.shower))for(let fan=1;fan<tri.points.length-1;fan++){
  const [a,b,c]=[tri.points[0],tri.points[fan],tri.points[fan+1]],den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(den)<1e-8)continue;
  for(let y=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1])));y<Math.min(H,Math.max(a[1],b[1],c[1]));y++)for(let x=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0])));x<Math.min(W,Math.max(a[0],b[0],c[0]));x++){
   const u=((b[1]-c[1])*(x+.5-c[0])+(c[0]-b[0])*(y+.5-c[1]))/den,v=((c[1]-a[1])*(x+.5-c[0])+(a[0]-c[0])*(y+.5-c[1]))/den,w=1-u-v,i=y*W+x;
   if(u<0||v<0||w<0||1/(u*a[2]+v*b[2]+w*c[2])>depths[i]+1e-6)continue;pane[i]=1;}}
 for(let i=0;i<W*H;i++)if(pane[i])for(const [c,v] of [[0,176],[1,208],[2,212]])pixels[i*3+c]=Math.round(pixels[i*3+c]*.72+v*.28);
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(pane[i]&&!(pane[i-1]&&pane[i+1]&&pane[i-W]&&pane[i+W]))for(let c=0;c<3;c++)pixels[i*3+c]*=.5;}
 // A stray pixel where two pieces touch is not an edge.
 const near=(i,j)=>Math.abs(depths[i]-depths[j])<.01*depths[j];
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;for(const d of [1,W])if(ids[i]!==ids[i-d]&&ids[i-d]===ids[i+d]&&near(i,i-d)&&near(i,i+d)&&!(ids[i]&8)&&[0,1,2].every(c=>Math.abs(pixels[i*3+c]-pixels[(i-d)*3+c])<40)){ids[i]=ids[i-d];for(let c=0;c<3;c++)pixels[i*3+c]=pixels[(i-d)*3+c];break;}}
 if(view.lines){const at=(i,j)=>ids[i]!==ids[j]&&((ids[i]&8)&&(ids[j]&8)||Math.abs(depths[i]-depths[j])>.004*Math.min(depths[i],depths[j])||(ids[i]&7)!==(ids[j]&7));
  for(let y=0;y<H-1;y++)for(let x=0;x<W-1;x++){const i=y*W+x;if(at(i,i+1)||at(i,i+W))for(let c=0;c<3;c++)pixels[i*3+c]*=.55;}}
 await writeFile(new URL(view.id+'.ppm',out),Buffer.concat([Buffer.from(`P6\n${W} ${H}\n255\n`),pixels]));
 for(const o of added)o.parent.remove(o);
 view.meshCount=count;view.triangleCount=tris.length;
}
await writeFile(new URL('geometry-audit.json',out),JSON.stringify({revision:revision.id,method:'Perspective projection of actual Three.js meshes; flat geometry reference only; no photographic presentation substituted',sourceHashes:hashes,views:selectedViews},null,2)+'\n');
console.log(`Exported ${selectedViews.length} current-model geometry references.`);
