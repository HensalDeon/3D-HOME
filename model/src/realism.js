// 15 Dec 2026: browser-only realism layer for the explorer.
//
// createHouse() stays Node-safe (the tests build it without a DOM), so everything here runs after it,
// in the page: an image-based room environment for soft bounce light and reflections, and small
// procedural textures drawn on canvases. Nothing is downloaded and no geometry moves. Each texture
// is a near-white modulation over the material's own colour, so finishes.json and fitout-layout.json
// stay the colour authority; the texture only adds grain, joints and mottle at true scale.
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import finishes from './finishes.json';

const T=finishes.textures;

// Deterministic random numbers, so every load (and every QA screenshot) draws the same textures.
function random(seed){return()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function surface(w,h,base){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,w,h);return [c,x];}
// Soft blotches drawn with wrap-around, so the tile repeats without a visible seam.
function mottle(x,w,h,r,count,radius,alpha,dark=true){
 for(let i=0;i<count;i++){
  const cx=r()*w,cy=r()*h,rad=radius*(.4+r()),g=x.createRadialGradient(0,0,0,0,0,rad),a=alpha*r();
  g.addColorStop(0,dark?`rgba(90,70,45,${a})`:`rgba(255,255,255,${a})`);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;
  for(const ox of [-w,0,w])for(const oy of [-h,0,h]){x.save();x.translate(cx+ox,cy+oy);x.fillRect(-rad,-rad,rad*2,rad*2);x.restore();}
 }
}
function speckle(x,w,h,r,count,alpha){for(let i=0;i<count;i++){x.fillStyle=r()<.5?`rgba(70,55,35,${alpha*r()})`:`rgba(255,255,255,${alpha*r()})`;x.fillRect(r()*w,r()*h,1+r()*1.5,1+r()*1.5);}}
// Fine timber grain running along u (canvas x). Waves use whole periods across the width so the
// texture still tiles horizontally.
function grain(x,w,h,r,lines,alpha,y0=0,y1=h){
 for(let i=0;i<lines;i++){
  const y=y0+r()*(y1-y0),amp=.6+r()*2.2,per=1+Math.floor(r()*3),ph=r()*Math.PI*2,a=alpha*(.25+r()*.75);
  x.strokeStyle=`rgba(95,65,35,${a})`;x.lineWidth=.6+r()*1.4;x.beginPath();
  for(let px=0;px<=w;px+=8){const py=y+Math.sin(px/w*Math.PI*2*per+ph)*amp;px?x.lineTo(px,py):x.moveTo(px,py);}x.stroke();
 }
}
function joints(x,w,h,cols,rows,width,alpha){x.fillStyle=`rgba(85,72,55,${alpha})`;for(let i=0;i<cols;i++)x.fillRect(i*w/cols,0,width,h);for(let j=0;j<rows;j++)x.fillRect(0,j*h/rows,w,width);}
function texture(canvas,repeat,anisotropy){const t=new THREE.CanvasTexture(canvas);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...repeat);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=anisotropy;return t;}

function makeTextures(anisotropy){
 const tex={};
 { // Muted oak: fine, straight, low-contrast grain; never orange or knotty.
  const [c,x]=surface(512,512,'#f7f4ef'),r=random(11);grain(x,512,512,r,150,.13);mottle(x,512,512,r,14,90,.05);
  tex.oak={map:texture(c,[1/T.oakGrainM,1/T.oakGrainM],anisotropy)};
 }
 { // Exterior cladding boards: slightly stronger grain at a larger scale.
  const [c,x]=surface(512,512,'#f6f1ea'),r=random(12);grain(x,512,512,r,110,.2);mottle(x,512,512,r,16,110,.07);
  tex.timber={map:texture(c,[1/T.exteriorTimberGrainM,1/T.exteriorTimberGrainM],anisotropy),bump:.5};
 }
 { // Plaster: a barely-there trowel texture.
  const [c,x]=surface(256,256,'#f8f7f4'),r=random(13);mottle(x,256,256,r,40,40,.012);mottle(x,256,256,r,30,30,.012,false);speckle(x,256,256,r,900,.03);
  tex.plaster={map:texture(c,[1,1],anisotropy)};
 }
 { // Honed sandy stone: soft mineral mottle, no veining.
  const [c,x]=surface(256,256,'#f7f4ef'),r=random(14);mottle(x,256,256,r,60,34,.025);speckle(x,256,256,r,1600,.06);
  tex.stone={map:texture(c,[1/.8,1/.8],anisotropy)};
 }
 { // Matte stone-look porcelain, nominal 600 x 1200 mm with fine colour-matched joints.
  const [c,x]=surface(256,512,'#f8f5f0'),r=random(15);mottle(x,256,512,r,60,50,.025);speckle(x,256,512,r,2600,.05);joints(x,256,512,1,1,1.6,.28);
  tex.floorTile={map:texture(c,[1/T.commonTile[0],1/T.commonTile[1]],anisotropy),bump:.35};
 }
 { // Ensuite floor tile, nominal 600 x 600 mm.
  const [c,x]=surface(256,256,'#f8f5f0'),r=random(16);mottle(x,256,256,r,40,44,.025);speckle(x,256,256,r,1300,.05);joints(x,256,256,1,1,1.6,.3);
  tex.bathTile={map:texture(c,[1/T.bathTile[0],1/T.bathTile[1]],anisotropy),bump:.35};
 }
 { // Light-oak wood-look planks, 200 x 1200 mm, ends staggered by a third. The canvas holds one
  // 1.2 m repeat of three rows, so the stagger tiles exactly.
  const W=768,H=384,row=H/3,[c,x]=surface(W,H,'#f6f1e9'),r=random(17);
  for(let j=0;j<3;j++){
   const off=j*W/3,shade=.94+r()*.06;
   for(const sx of [off-W,off]){x.fillStyle=`rgba(${Math.round(250*shade)},${Math.round(244*shade)},${Math.round(234*shade)},.55)`;x.fillRect(sx,j*row,W,row);}
   grain(x,W,H,r,40,.15,j*row+2,(j+1)*row-2);
   x.fillStyle='rgba(95,72,48,.32)';x.fillRect(off%W,j*row,1.5,row);
  }
  joints(x,W,H,1,3,1.4,.3);mottle(x,W,H,r,20,70,.04);
  tex.plank={map:texture(c,[1/T.plank[1],1/(T.plank[0]*3)],anisotropy),bump:.3};
 }
 { // Outdoor pavers, nominal 400 x 400 mm, each with its own tone.
  const [c,x]=surface(256,256,'#f4f0e9'),r=random(18);
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){const s=.9+r()*.1;x.fillStyle=`rgba(${Math.round(255*s)},${Math.round(250*s)},${Math.round(240*s)},.6)`;x.fillRect(i*128,j*128,128,128);}
  mottle(x,256,256,r,40,30,.04);speckle(x,256,256,r,1800,.07);joints(x,256,256,2,2,2.4,.35);
  tex.paver={map:texture(c,[1/T.paver[0]/2,1/T.paver[1]/2],anisotropy),bump:.4};
 }
 { // Upholstery and linen: a fine woven tooth, read at close range only.
  const [c,x]=surface(128,128,'#f7f5f1'),r=random(19);
  for(let i=0;i<128;i+=2){x.fillStyle=`rgba(90,75,55,${.04+r()*.05})`;x.fillRect(i,0,1,128);x.fillRect(0,i,128,1);}speckle(x,128,128,r,500,.08);
  tex.fabric={map:texture(c,[10,10],anisotropy)};
 }
 { // Cane webbing of the living/dining divider: small open holes in a pale weave, about 15 mm apart.
  const [c,x]=surface(128,128,'#f8f5ee');x.strokeStyle='rgba(120,90,50,.35)';x.lineWidth=2;
  for(let i=0;i<128;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i,128);x.moveTo(0,i);x.lineTo(128,i);x.stroke();}
  x.fillStyle='rgba(70,50,28,.75)';for(const a of [32,96])for(const b of [32,96]){x.beginPath();x.arc(a,b,13,0,7);x.fill();}
  tex.cane={map:texture(c,[1/.03,1/.03],anisotropy)};
 }
 { // Lawn: dense small variation instead of a flat green board.
  const [c,x]=surface(256,256,'#f2f4ec'),r=random(20);mottle(x,256,256,r,90,22,.12);speckle(x,256,256,r,4000,.14);
  tex.grass={map:texture(c,[1/1.5,1/1.5],anisotropy)};
 }
 return tex;
}

// BoxGeometry ships 0-1 UVs per face, which would stretch a texture differently on every box. Rewrite
// them in metres, grain along each face's longer side; floors use world x/z so joints line up from
// room to room. Shared geometries (the roof-arrival stair clone) are only rewritten once.
const GRAIN=new Set(['oak','timber']),WORLD=new Set(['floorTile','bathTile','plank','paver']);
function metricUVs(mesh,finish,done){
 const geo=mesh.geometry;if(geo.type!=='BoxGeometry'||done.has(geo))return;done.add(geo);
 const pos=geo.attributes.position,nor=geo.attributes.normal,uv=geo.attributes.uv,{width,height,depth}=geo.parameters;
 const w=new THREE.Vector3();mesh.getWorldPosition(w);
 const world=WORLD.has(finish),along=finish==='plank'&&depth>width;
 for(let i=0;i<pos.count;i++){
  const px=pos.getX(i),py=pos.getY(i),pz=pos.getZ(i),nx=Math.abs(nor.getX(i)),ny=Math.abs(nor.getY(i));
  let a,b,la,lb;
  if(ny>.5){a=px+(world?w.x:0);b=pz+(world?w.z:0);la=width;lb=depth;if(along){[a,b]=[b,a];}}
  else if(nx>.5){a=pz;b=py;la=depth;lb=height;}
  else{a=px;b=py;la=width;lb=height;}
  if(GRAIN.has(finish)&&lb>la)[a,b]=[b,a];
  uv.setXY(i,a,b);
 }
 uv.needsUpdate=true;
}

// 19 Dec 2026: called once per exterior (old, and new on first use); both share one light and texture set.
let shared;
export function applyRealism({renderer,scene,root}){
 // Image-based light from three's built-in room: soft fill in the corners and believable sheen on
 // oak, stone, glass and metal. Generated locally; no HDR file or network request.
 if(!shared){const pmrem=new THREE.PMREMGenerator(renderer);
  scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.5;pmrem.dispose();
  shared=makeTextures(Math.min(8,renderer.capabilities.getMaxAnisotropy()));}
 const tex=shared,done=new WeakSet(),seen=new Set();
 root.updateMatrixWorld(true);
 root.traverse(o=>{
  if(!o.isMesh)return;const m=o.material,finish=m?.userData?.finish,t=tex[finish];if(!t)return;
  metricUVs(o,finish,done);
  if(!seen.has(m)){seen.add(m);m.map=t.map;if(t.bump){m.bumpMap=t.map;m.bumpScale=t.bump;}m.needsUpdate=true;}
 });
 return {textures:Object.keys(tex),texturedMaterials:seen.size};
}
