import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createHouse} from './house.js';
import {NEW_LAYOUT} from './dining-layout.js';
import {applyRealism} from './realism.js';
import {rooms,LEVELS,plan} from './geometry.js';
import assets from './assets.json';
import assetsNew from './assets-new-layout.json';
import revisionAssets from './revision-assets.json';
import {revision} from './revision.js';
import {createWalker,tourFor,TOUR_START,WALK,toWorld,toPlan,yawTo,forward} from './walk.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
$('#study-area').firstChild.textContent=plan.dimensions.total_including_roof_m2.toFixed(2);
$('#area-summary').textContent=`Ground ${plan.dimensions.ground_envelope_sqft.toFixed(2)} sq ft; first ${plan.dimensions.first_envelope_sqft.toFixed(2)} sq ft; main floors ${plan.dimensions.both_floors_sqft.toFixed(2)} sq ft; including the roof enclosure ${plan.dimensions.total_including_roof_sqft.toFixed(2)} sq ft. Gross areas include walls, stairs and covered outdoor spaces. The exterior footprint is unchanged.`;
const viewport=$('#viewport'),scene=new THREE.Scene();scene.background=new THREE.Color('#e9ece3');
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});}
catch(e){$('#loading').textContent='This device could not start the 3D view. Enable hardware acceleration or open this file in a WebGL-capable browser.';throw e;}
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=1.0;renderer.localClippingEnabled=true;viewport.prepend(renderer.domElement);
const perspective=new THREE.PerspectiveCamera(36,1,.1,150),ortho=new THREE.OrthographicCamera(-10,10,10,-10,.1,150);let camera=perspective;
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.09;controls.maxPolarAngle=Math.PI*.495;controls.minDistance=4;controls.maxDistance=65;controls.minZoom=.4;controls.maxZoom=5;
// 15 Dec 2026: the room environment (realism.js) now supplies most of the fill, so the sky light is
// lower; both stay near-neutral because the palette itself is warm. Neutral tone mapping keeps it true.
scene.add(new THREE.HemisphereLight('#ffffff','#c4c2b8',.9));const sun=new THREE.DirectionalLight('#fffaf3',2.5);sun.position.set(-9,18,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-15;sun.shadow.camera.right=15;sun.shadow.camera.top=18;sun.shadow.camera.bottom=-15;sun.shadow.normalBias=.04;sun.shadow.bias=-.00015;sun.shadow.camera.far=65;sun.shadow.radius=4;scene.add(sun);scene.add(sun.target);
// Shadow-only ground: the page background shows through, so the horizon never changes tone with the lighting.
const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({color:'#3d4a3f',opacity:.2}));floor.rotation.x=-Math.PI/2;floor.position.y=-.28;floor.receiveShadow=true;scene.add(floor);
// 24 Dec 2026: two interior layouts on the same walls, stair and outside. The current one loads first and is never
// changed; the new one (dining under the stair) is a second house, built the first time it is chosen.
const LAYOUTS={current:null,new:NEW_LAYOUT};
const houses={current:createHouse()};let house=houses.current,TOUR=tourFor(null);scene.add(house.root);const realism=applyRealism({renderer,scene,root:house.root});
function buildHouse(layout){const h=createHouse({layout});applyRealism({renderer,scene,root:h.root});scene.add(h.root);return h;}
const state={layout:'current',mode:'exterior',view:'perspective',cutaway:false,explode:false,wallHeight:2.85,labels:true,dimensions:false,structure:false,furniture:true,site:true,selected:null};
let walk=null;// walk inside / guided tour state; null in the normal orbit view
const horizontalPlanes={};for(const level of Object.keys(LEVELS))horizontalPlanes[level]=new THREE.Plane(new THREE.Vector3(0,-1,0),20);
const cutPlane=new THREE.Plane(new THREE.Vector3(0,0,-1),.30);
let cameraTween=null,needsRender=true,toastTimer;
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3000);}
function resize(){const w=viewport.clientWidth,h=viewport.clientHeight;renderer.setSize(w,h);perspective.aspect=w/h;perspective.updateProjectionMatrix();const size=state.explode?15:11;ortho.left=-size*w/h;ortho.right=size*w/h;ortho.top=size;ortho.bottom=-size;ortho.updateProjectionMatrix();needsRender=true;}
new ResizeObserver(resize).observe(viewport);
const initialColors=new Map(),rememberColors=()=>{for(const m of house.pickables)if(!initialColors.has(m))initialColors.set(m,m.material.color.clone());};rememberColors();
const roomInfo=room=>({...room,...LAYOUTS[state.layout]?.rooms[room.id]});
function clearSelection(){state.selected=null;for(const mesh of house.pickables)mesh.material.color.copy(initialColors.get(mesh));}
function offsets(){return state.explode?{ground:0,first:4.4,roof:8.8}:{ground:0,first:0,roof:0};}
function setCamera(view='perspective',animate=true){
 leaveWalk();
 if(view!=='perspective')animate=false;
 state.view=view;$$('[data-view]').forEach(b=>b.classList.toggle('selected',b.dataset.view===view));
 const isFloor=['ground','first','roof'].includes(state.mode),lev=isFloor?LEVELS[state.mode]:0;
 let target=new THREE.Vector3(0,isFloor?lev+.25:state.explode?7.7:3.05,0),pos;
 const mobile=viewport.clientWidth<600,span=state.explode?1.36:1;
 if(view==='perspective'){const distance=isFloor?18:mobile?36:27;pos=new THREE.Vector3(-distance*.63*span,target.y+distance*(isFloor?.94:.62)*span,distance*.93*span);}
 else if(view==='front')pos=new THREE.Vector3(0,target.y,35);
 else if(view==='rear')pos=new THREE.Vector3(0,target.y,-35);
 else{pos=new THREE.Vector3(0,target.y+38,.001);target.z=0;}
 const nextCamera=view==='perspective'?perspective:ortho;
 if(nextCamera!==camera){camera=nextCamera;controls.object=camera;animate=false;}
 controls.enableRotate=view==='perspective';showStatus();
 if(camera===ortho){camera.up.set(0,1,0);ortho.zoom=isFloor?1.5:state.explode?.78:1.04;ortho.updateProjectionMatrix();}
 if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){cameraTween={from:camera.position.clone(),to:pos,fromTarget:controls.target.clone(),toTarget:target,start:performance.now()};}
 else{camera.position.copy(pos);controls.target.copy(target);camera.lookAt(target);controls.update();cameraTween=null;}
 resize();needsRender=true;
}
function showStatus(){
 $('#model-status').textContent=walk?'Walking at eye height, 1.60 m · walls, rails and furniture stop you':state.mode!=='exterior'?'Select a room · dimensions from source':state.explode?'Separated view · display gaps are illustrative':'Dimensioned model · conceptual finishes';
}
function defaultDetail(){
 const text={exterior:['A HOME WITH THREE LEVELS','Start outside. Then step into each floor.','Choose a level to see inside. Select a room to inspect its dimensions and design details.','+9.00 m','Roof enclosure cap'],ground:['GROUND FLOOR · +0.45 M','Everyday living, with a private bedroom.',state.layout==='new'?'The dining is under the stair, with a small new south window. The TV is on the bathroom wall, and the washbasin stays where it is.':'The TV is built into the under-stair volume, not stood beside it, so nothing projects into the living passage. Behind the archway, an east-facing basin under the raised landing.',`${plan.dimensions.ground_envelope_sqft.toFixed(2)} sq ft`,`${plan.dimensions.ground_envelope_m2.toFixed(2)} m² gross incl. covered outdoors`],first:['FIRST FLOOR · +3.45 M','Private rooms. Shared breathing space.','Two bedroom suites, a family study, two covered balconies and the continuing stair to the roof.',`${plan.dimensions.first_envelope_sqft.toFixed(2)} sq ft`,`${plan.dimensions.first_envelope_m2.toFixed(2)} m² gross incl. covered outdoors`],roof:['ROOF · +6.45 M','A full stair to an open terrace.','Setback enclosure, north-side exit, continuous guarding and an open services reserve.',`${plan.dimensions.roof_enclosure_m2.toFixed(2)} m²`,'Additional enclosure area']}[state.mode];
 $('#detail-kicker').textContent=text[0];$('#detail-name').textContent=text[1];$('#detail-description').textContent=text[2];$('#detail-dimension').textContent=text[3];$('#detail-metric-caption').textContent=text[4];
}
function selectRoom(room){
 // By id: each layout's floors and labels carry their own copy of the room.
 room=rooms.find(r=>r.id===room?.id);if(!room)return;
 clearSelection();state.selected=room;$('#room-picker').value=room.id;for(const m of house.pickables)if(m.userData.room.id===room.id&&!m.material.transparent)m.material.color.set('#bbcfa7');
 $('#detail-kicker').textContent=`${room.level.toUpperCase()} · SHEET ${String(room.sheet).padStart(2,'0')}`;const info=roomInfo(room);$('#detail-name').textContent=info.name;$('#detail-description').textContent=info.description;$('#detail-dimension').textContent=info.dimensions;$('#detail-metric-caption').textContent=info.clearAreaM2?`${info.clearAreaM2.toFixed(3)} m² / ${(info.clearAreaM2/.09290304).toFixed(2)} sq ft clear zone`:'Drawing dimensions';needsRender=true;
}
$('#room-picker').addEventListener('change',e=>selectRoom(rooms.find(r=>r.id===e.target.value)));
// Both layouts make their labels in the same order, so switching only swaps each label's data.
const labelElements=house.labels.map(label=>{
 const el=document.createElement(label.type==='room'?'button':'span');el.className='room-label'+(label.type==='dimension'?' dimension-label':'');el.textContent=label.text;const sm=document.createElement('small');sm.textContent=label.detail;el.append(sm);el.hidden=true;$('#room-labels').append(el);if(label.room)el.addEventListener('click',()=>selectRoom(label.room));return {el,label};
});
function apply(){
 const isFloor=state.mode!=='exterior',off=offsets();
 for(const [level,g]of Object.entries(house.levels)){
  g.visible=!isFloor||level===state.mode;g.position.y=off[level];
  horizontalPlanes[level].constant=LEVELS[level]+off[level]+state.wallHeight;
  const cover=g.getObjectByName('cover');if(cover)cover.visible=!(isFloor||state.cutaway||state.explode);
 }
 floor.receiveShadow=!isFloor;house.site.visible=state.site&&!isFloor;house.dimensions.visible=state.dimensions;house.structuralFrame.visible=state.structure;house.siteDimensions.visible=!isFloor&&state.site;house.roofDimensions.visible=state.mode==='exterior'||state.mode==='roof';house.roofDimensions.position.y=off.roof;house.arrivalStair.visible=state.mode==='roof';
 for(const g of house.furnitureGroups)g.visible=state.furniture;
 // 24 Dec 2026: the LED lines hang on the ceiling, so they go with it when the walls are cut down.
 house.ceilingLights.visible=!state.explode&&state.wallHeight>=2.8;
 for(const {group,level} of house.facades)group.visible=!isFloor&&!state.cutaway&&!state.explode&&state.wallHeight>=2.8;
 for(const {material,level} of house.wallMaterials){material.clippingPlanes=[...(state.wallHeight<2.85?[horizontalPlanes[level]]:[]),...(state.cutaway?[cutPlane]:[])];material.clipShadows=true;}
 // Interior cutaway removes the east half of the upper slabs and roof furniture too.
 for(const [level,g]of Object.entries(house.levels))g.traverse(o=>{
  if(!o.isMesh||house.wallMaterials.some(w=>w.material===o.material))return;
  if(!o.userData.originalMaterial)o.userData.originalMaterial=o.material;
  if(state.cutaway){if(!o.userData.cutMaterial){o.userData.cutMaterial=o.userData.originalMaterial.clone();o.userData.cutMaterial.clippingPlanes=[cutPlane];o.userData.cutMaterial.clipShadows=true;}o.material=o.userData.cutMaterial;}
  else o.material=o.userData.originalMaterial;
 });
 $$('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===state.mode));$('#cutaway').setAttribute('aria-pressed',state.cutaway);$('#explode').setAttribute('aria-pressed',state.explode);
 const titles={exterior:['THE COMPLETE PICTURE','Your home, from every angle.','6.07 × 9.77 m ground footprint · full roof access'],ground:['GROUND FLOOR / +0.45 M','A place for everyday life.',`${plan.dimensions.ground_envelope_m2.toFixed(2)} m² envelope · one bedroom with private ensuite`],first:['FIRST FLOOR / +3.45 M','Room to retreat. Space to connect.',`${plan.dimensions.first_envelope_m2.toFixed(2)} m² envelope · two bedrooms, two ensuites`],roof:['ROOF TERRACE / +6.45 M','An open sky above your home.','9.40 m² stair enclosure · cap at +9.00 m']}[state.mode];
 $('#scene-kicker').textContent=titles[0];$('#scene-title').textContent=state.explode?'A closer look, layer by layer.':state.cutaway?'See how the spaces connect.':titles[1];$('#scene-subtitle').textContent=state.explode?'Floors separated by 4.40 m for inspection · levels remain in the notes':titles[2];

 if(walk)walk.walker.refresh();
 $('#wall-output').textContent=state.wallHeight>=2.85?'Full':`${state.wallHeight.toFixed(2)} m`;showStatus();
 defaultDetail();
 const picker=$('#room-picker');picker.hidden=!isFloor&&!state.explode;picker.replaceChildren(new Option('Select a room…',''));
 for(const room of rooms.filter(r=>!isFloor||r.level===state.mode))picker.add(new Option(roomInfo(room).name,room.id));if(state.selected)selectRoom(state.selected);
 needsRender=true;
}
const layoutText={current:{title:$('#layout-title').textContent,text:$('#layout-text').textContent,note:$('#sheet-note').textContent},
 new:{title:'New layout · Dining under the stair',text:'The table for six moves under the stair, beside a small new south window. The TV goes on the wall of the ground-floor bathroom, so the living room is only for sitting. The washbasin, walls, doors and stair stay where they are.',note:'13-sheet new layout set · 24 Dec 2026'}};
function setLayout(layout){
 if(layout===state.layout)return;
 const selected=state.selected;clearSelection();house.root.visible=false;
 state.layout=layout;house=houses[layout]??=buildHouse(LAYOUTS[layout]);TOUR=tourFor(LAYOUTS[layout]);house.root.visible=true;rememberColors();state.selected=selected;
 $$('[data-layout]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.layout===layout));
 $('#layout-title').textContent=layoutText[layout].title;$('#layout-text').textContent=layoutText[layout].text;$('#sheet-note').textContent=layoutText[layout].note;
 labelElements.forEach((item,i)=>{item.label=house.labels[i];item.el.firstChild.textContent=item.label.text;item.el.querySelector('small').textContent=item.label.detail;});
 fillLibrary();apply();
 if(!walk)return;
 walk.walker=makeWalker();walk.arrivals=null;
 // The other layout may have furniture on this spot: go to the tour stop, or to the nearest clear one.
 if(walk.tour)goStop(walk.tour.i,true);
 else if(!walk.walker.stands(walk.feet)){walk.arrivals=arrivals();const spots=walk.arrivals.filter(p=>Math.abs(p.y-walk.feet.y)<.3);if(spots.length)walk.feet=spots.reduce((a,b)=>b.distanceTo(walk.feet)<a.distanceTo(walk.feet)?b:a).clone();}
 needsRender=true;
}
$$('[data-layout]').forEach(b=>b.addEventListener('click',()=>setLayout(b.dataset.layout)));
function setMode(mode){leaveWalk();state.mode=mode;state.explode=false;state.cutaway=false;clearSelection();state.wallHeight=mode==='exterior'?2.85:.85;$('#wall-height').value=state.wallHeight;apply();setCamera('perspective');}
$$('[data-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
$$('[data-view]').forEach(b=>b.addEventListener('click',()=>setCamera(b.dataset.view)));
$('#reset').addEventListener('click',()=>setCamera('perspective'));
$('#cutaway').addEventListener('click',()=>{leaveWalk();state.cutaway=!state.cutaway;state.explode=false;state.mode='exterior';state.wallHeight=2.85;$('#wall-height').value=2.85;clearSelection();apply();setCamera('perspective');});
$('#explode').addEventListener('click',()=>{leaveWalk();state.explode=!state.explode;state.cutaway=false;state.mode='exterior';state.wallHeight=state.explode?.9:2.85;$('#wall-height').value=state.wallHeight;clearSelection();apply();setCamera('perspective');});
for(const name of ['furniture','labels','dimensions','structure','site'])$('#'+name).addEventListener('change',e=>{state[name]=e.target.checked;apply();});
$('#wall-height').addEventListener('input',e=>{leaveWalk();state.wallHeight=+e.target.value;apply();});
$('#screenshot').addEventListener('click',()=>{renderer.render(scene,camera);const a=document.createElement('a');a.download=`Hensal-${state.layout==='new'?'new-layout-':''}${state.mode}-${state.view}.png`;a.href=renderer.domElement.toDataURL('image/png');a.click();toast('3D view saved as a PNG.');});
let pointerStart;renderer.domElement.addEventListener('pointerdown',e=>{pointerStart={x:e.clientX,y:e.clientY};cameraTween=null;if(walk){walk.drag={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId);}});
renderer.domElement.addEventListener('pointerup',e=>{
 if(walk){walk.drag=null;return;}
 if(!pointerStart||Math.hypot(e.clientX-pointerStart.x,e.clientY-pointerStart.y)>5||e.button!==0)return;
 const rect=renderer.domElement.getBoundingClientRect(),mouse=new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),ray=new THREE.Raycaster();ray.setFromCamera(mouse,camera);
 const hits=ray.intersectObjects(house.pickables.filter(m=>m.parent.visible));if(hits.length&&state.mode!=='exterior')selectRoom(hits[0].object.userData.room);
});
viewport.addEventListener('keydown',e=>{if(e.target!==viewport||walk)return;const d=.5;if(e.key==='ArrowLeft')controls.target.x-=d;else if(e.key==='ArrowRight')controls.target.x+=d;else if(e.key==='ArrowUp')controls.target.z-=d;else if(e.key==='ArrowDown')controls.target.z+=d;else if(e.key.toLowerCase()==='r')setCamera();else return;e.preventDefault();needsRender=true;});
const sheetTitles=['Cover & drawing index','Site & parking','Ground floor','First floor','Roof plan','Front & rear elevations','Stair geometry & Vastu','Stair section & headroom','Conceptual structural framing','Roof setbacks & exit','Historical style references','Current exterior appearance','Ground floor lights'];
const libraries={current:{...assets,titles:sheetTitles,file:'Hensal_Complete_House_Plans.pdf',note:'Coordinated set · R6 conceptual RCC stair on 03/07/08, R7 framing on 09, R9 riser shift on 03/07, R14 under-stair joinery, lower-flight bay, on 03/07, R20 fit-out on 03/04/05/06/07/12'},
 new:{...assetsNew,file:'Hensal_New_Layout_Plans.pdf',note:'New layout, dining under the stair · 03, 07, 11 and 13 are its own sheets'}};
let currentSheet=1;
function showSheet(n){const {sheets,titles,note}=libraries[state.layout];currentSheet=n;$('#sheet-image').src=sheets[n-1];$('#sheet-image').alt=`Sheet ${n}: ${titles[n-1]}`;$('#sheet-caption').textContent=`Sheet ${String(n).padStart(2,'0')} / ${sheets.length} · ${titles[n-1]} · ${note}`;$$('#sheet-list button').forEach((b,i)=>b.classList.toggle('active',i===n-1));}
function fillLibrary(){const {titles,pdf,file}=libraries[state.layout];
 $('#sheet-list').replaceChildren(...titles.map((title,i)=>{const b=document.createElement('button');b.textContent=`${String(i+1).padStart(2,'0')}  ${title}`;b.addEventListener('click',()=>showSheet(i+1));return b;}));
 $('#pdf-download').href=pdf;$('#pdf-download').download=file;}
fillLibrary();
$('#stair-review').src=revisionAssets.stairReview;$('#facade-reference').src=revisionAssets.facadeReference;$('#revision-button').addEventListener('click',()=>$('#revision-dialog').showModal());
function openLibrary(n){showSheet(n);$('#library').showModal();}
$('#source-button').addEventListener('click',()=>openLibrary(currentSheet));$('#detail-source').addEventListener('click',()=>openLibrary(state.selected?.sheet??({ground:3,first:4,roof:5,exterior:6}[state.mode])));
$('#mobile-notes').addEventListener('click',()=>$('#assumptions').showModal());
$('#assumptions-button').addEventListener('click',()=>$('#assumptions').showModal());$$('.close-dialog').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}}));
$('.brand').addEventListener('click',e=>{e.preventDefault();setMode('exterior');});
controls.addEventListener('change',()=>{needsRender=true;});
function updateLabels(){
 const w=viewport.clientWidth,h=viewport.clientHeight,off=offsets(),occupied=[];
 for(const {el,label} of labelElements){
  let visible=label.type==='dimension'?state.dimensions:state.labels&&(state.mode!=='exterior'||state.explode);
  if(label.level&&state.mode!=='exterior'&&label.level!==state.mode)visible=false;
  if(label.type==='dimension'&&!label.level&&(state.mode!=='exterior'||!state.site))visible=false;
  if(label.type==='room'&&state.view!=='top'&&state.wallHeight>1.6)visible=false;
  const pos=label.position.clone();if(label.level)pos.y+=off[label.level];pos.project(camera);
  const x=(pos.x*.5+.5)*w;let y=(-pos.y*.5+.5)*h;
  if(pos.z>1||pos.z< -1||x<20||x>w-20||y<115||y>h-90)visible=false;
  if(visible){
   el.hidden=false;const ew=el.offsetWidth,eh=el.offsetHeight;
   const overlap=(yy)=>occupied.some(b=>Math.abs(x-b.x)<(ew+b.w)/2+3&&Math.abs(yy-b.y)<(eh+b.h)/2+3);
   if(overlap(y)){if(!overlap(y-eh-6))y-=eh+6;else if(!overlap(y+eh+6))y+=eh+6;else visible=false;}
   if(visible)occupied.push({x,y,w:ew,h:eh});
  }
  el.hidden=!visible;if(visible){el.style.left=`${x}px`;el.style.top=`${y}px`;el.classList.toggle('selected',state.selected?.id===label.room?.id);}
 }
 const right=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion),up=new THREE.Vector3(0,1,0).applyQuaternion(camera.quaternion),north=new THREE.Vector3(1,0,0);const angle=Math.atan2(north.dot(right),north.dot(up));$('#north-arrow').style.transform=`rotate(${angle}rad)`;
}
let lastRender=0;
function animate(time){requestAnimationFrame(animate);
 if(document.hidden)return;
 if(cameraTween){const t=Math.min(1,(time-cameraTween.start)/750),e=t*t*(3-2*t);camera.position.lerpVectors(cameraTween.from,cameraTween.to,e);controls.target.lerpVectors(cameraTween.fromTarget,cameraTween.toTarget,e);if(t===1)cameraTween=null;needsRender=true;}
 if(walk){updateWalk(Math.min(.05,(time-(walk.last??time))/1000));walk.last=time;needsRender=true;}else controls.update();
 if(needsRender&&time-lastRender>16){renderer.render(scene,camera);updateLabels();needsRender=false;lastRender=time;}
}
// 23 Dec 2026: walk inside at eye height, and a guided tour. Both move through walk.js, whose collision code the
// tests run along the whole tour route in both layouts. Leaving puts the camera back on the whole-house view.
const reduceMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,clamp=(v,a)=>Math.max(-a,Math.min(a,v)),turnBy=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
function makeWalker(){const w=createWalker(house.root,{skip:[house.dimensions,house.siteDimensions,house.roofDimensions,house.structuralFrame]});w.refresh();return w;}
function leaveWalk(){if(walk)exitWalk();}
function placeCamera(){camera.position.set(walk.feet.x,walk.eyeY,walk.feet.z);camera.rotation.set(walk.pitch,walk.yaw,0);}
function syncWalkButtons(){$('#walk').setAttribute('aria-pressed',!!walk&&!walk.tour);$('#tour').setAttribute('aria-pressed',!!walk?.tour);}
function enterWalk(){
 setMode('exterior');setCamera('perspective',false);cameraTween=null;
 if(state.dimensions){state.dimensions=false;$('#dimensions').checked=false;apply();}
 controls.enabled=false;perspective.fov=62;perspective.near=.05;perspective.updateProjectionMatrix();camera.rotation.order='YXZ';
 walk={walker:makeWalker(),yaw:TOUR_START.yaw,pitch:-.04,keys:new Set(),drag:null,tour:null,arrivals:null};
 walk.feet=walk.walker.settle(toWorld(TOUR_START.x,TOUR_START.y,0));walk.eyeY=walk.feet.y+WALK.eye;
 document.body.classList.add('walking');$('#walk-hud').hidden=false;$('#tour-card').hidden=true;
 $('#walk-hint').textContent=matchMedia('(pointer: coarse)').matches?'Use the arrows to walk · drag to look around':'W A S D or the arrow keys to walk · Shift to hurry · drag to look · Esc to leave';
 showStatus();
 syncWalkButtons();placeCamera();viewport.focus({preventScroll:true});needsRender=true;
 // On a phone the 3D view sits under the sidebar: bring it on screen.
 const r=viewport.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)viewport.scrollIntoView({block:'end',behavior:reduceMotion()?'auto':'smooth'});
}
function exitWalk(){
 walk=null;document.body.classList.remove('walking','touring');$('#walk-hud').hidden=true;$('#tour-card').hidden=true;
 $$('[data-walk]').forEach(b=>b.classList.remove('on'));
 controls.enabled=true;perspective.fov=36;perspective.near=.1;perspective.updateProjectionMatrix();camera.rotation.order='XYZ';
 syncWalkButtons();setCamera('perspective',false);
}
function updateWalk(dt){
 const w=walk;
 if(w.tour)tourStep(dt);
 else{const k=w.keys,turn=(k.has('left')?1:0)-(k.has('right')?1:0),move=(k.has('forward')?1:0)-(k.has('back')?1:0),side=(k.has('strafeRight')?1:0)-(k.has('strafeLeft')?1:0);
  w.yaw+=turn*WALK.turn*dt;
  if(move||side){const f=forward(w.yaw),d=new THREE.Vector3(-f.z,0,f.x).multiplyScalar(side).addScaledVector(f,move).setLength(WALK.speed*(k.has('fast')?1.8:1)*dt);w.feet=w.walker.toward(w.feet,w.feet.clone().add(d),d.length());}}
 w.eyeY+=(w.feet.y+WALK.eye-w.eyeY)*Math.min(1,dt*10);placeCamera();
}
// The tour: every stop's arrival point, walked once in advance, so Back, Next and reduced motion can jump there.
function arrivals(){
 const wk=walk.walker;let p=wk.settle(toWorld(TOUR_START.x,TOUR_START.y,0));
 return TOUR.map(stop=>{for(const [x,y] of stop.path){const t=toWorld(x,y),q=wk.toward(p,t,80);p=Math.hypot(q.x-t.x,q.z-t.z)>.05?wk.settle(t.setY(q.y)):q;}return p.clone();});
}
function startTour(){
 if(!walk)enterWalk();
 walk.arrivals??=arrivals();walk.keys.clear();$$('[data-walk]').forEach(b=>b.classList.remove('on'));
 walk.tour={i:0,wp:0,hold:0,paused:false,stuck:0};walk.feet=walk.walker.settle(toWorld(TOUR_START.x,TOUR_START.y,0));walk.eyeY=walk.feet.y+WALK.eye;walk.yaw=TOUR_START.yaw;walk.pitch=0;
 document.body.classList.add('touring');$('#tour-card').hidden=false;goStop(0);syncWalkButtons();
}
function stopTour(){if(!walk?.tour)return;walk.tour=null;document.body.classList.remove('touring');$('#tour-card').hidden=true;syncWalkButtons();}
function lookAtStop(){const stop=TOUR[walk.tour.i],[lx,ly,lh]=stop.look,look=toWorld(lx,ly,walk.feet.y+lh);return {yaw:yawTo(walk.feet,look),pitch:Math.atan2(look.y-(walk.feet.y+WALK.eye),Math.hypot(look.x-walk.feet.x,look.z-walk.feet.z))};}
function arrive(){const t=walk.tour;t.wp=TOUR[t.i].path.length;t.hold=7;if(t.i===TOUR.length-1)$('#tour-next').textContent='Walk on ›';if(reduceMotion()){const a=lookAtStop();walk.yaw=a.yaw;walk.pitch=a.pitch;}}
function goStop(i,jump=false){
 const t=walk.tour;t.i=Math.max(0,Math.min(TOUR.length-1,i));t.wp=0;t.stuck=0;
 if(jump||reduceMotion()){walk.arrivals??=arrivals();walk.feet=walk.arrivals[t.i].clone();walk.eyeY=walk.feet.y+WALK.eye;arrive();if(jump){const a=lookAtStop();walk.yaw=a.yaw;walk.pitch=a.pitch;}}
 const stop=TOUR[t.i],room=stop.room&&rooms.find(r=>r.id===(stop.sizeOf??stop.room)),info=room&&roomInfo(room);
 $('#tour-count').textContent=`STOP ${t.i+1} OF ${TOUR.length}`;$('#tour-title').textContent=stop.title;$('#tour-text').textContent=stop.text;$('#tour-size').textContent=info?`${info.name} · ${info.dimensions}`:'';
 $('#tour-back').disabled=t.i===0;$('#tour-next').textContent=t.i===TOUR.length-1&&t.wp>=stop.path.length?'Walk on ›':'Next ›';
}
function tourStep(dt){
 const t=walk.tour,stop=TOUR[t.i];
 if(t.paused)return;// paused: stand still and look around freely
 if(t.wp<stop.path.length){
  const [x,y]=stop.path[t.wp],target=toWorld(x,y,walk.feet.y),diff=turnBy(yawTo(walk.feet,target),walk.yaw),far=Math.hypot(walk.feet.x-target.x,walk.feet.z-target.z);
  if(far>.03){walk.yaw+=clamp(diff,2.4*dt);walk.pitch+=(0-walk.pitch)*Math.min(1,dt*3);}
  if(far<=.03||Math.abs(diff)<.7){const before=walk.feet;walk.feet=walk.walker.toward(walk.feet,target,1.15*dt);
   // Fallback only: the route is tested clear, but a toggle (site, furniture) must never strand the tour.
   if(far>.03&&walk.feet.distanceTo(before)<1e-4){t.stuck+=dt;if(t.stuck>1){walk.feet=walk.walker.settle(target);t.stuck=0;}}else t.stuck=0;}
  if(Math.hypot(walk.feet.x-target.x,walk.feet.z-target.z)<=.03){t.wp++;if(t.wp===stop.path.length)arrive();}
  return;
 }
 const a=lookAtStop();walk.yaw+=clamp(turnBy(a.yaw,walk.yaw),1.6*dt);walk.pitch+=clamp(a.pitch-walk.pitch,.8*dt);
 if(t.i<TOUR.length-1){t.hold-=dt;if(t.hold<=0)goStop(t.i+1);}
}
function pauseTour(paused){const t=walk?.tour;if(!t)return;t.paused=paused;$('#tour-pause').textContent=paused?'Resume':'Pause';$('#tour-pause').setAttribute('aria-pressed',paused);if(!paused&&t.wp>=TOUR[t.i].path.length)t.hold=Math.max(t.hold,2);}
$('#walk').addEventListener('click',()=>{if(walk&&!walk.tour)exitWalk();else if(walk)stopTour();else enterWalk();});
$('#tour').addEventListener('click',()=>{if(walk?.tour)exitWalk();else{startTour();pauseTour(false);}});
$('#walk-exit').addEventListener('click',exitWalk);
$('#tour-back').addEventListener('click',()=>goStop(walk.tour.i-1,true));
$('#tour-next').addEventListener('click',()=>{const t=walk.tour;if(t.wp<TOUR[t.i].path.length)goStop(t.i,true);else if(t.i===TOUR.length-1)stopTour();else goStop(t.i+1);});
$('#tour-pause').addEventListener('click',()=>pauseTour(!walk.tour.paused));
const walkKeys={KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',KeyA:'strafeLeft',KeyD:'strafeRight',ArrowLeft:'left',KeyQ:'left',ArrowRight:'right',KeyE:'right',ShiftLeft:'fast',ShiftRight:'fast'};
addEventListener('keydown',e=>{
 if(!walk||e.target.closest?.('input,select,textarea,dialog')||document.querySelector('dialog[open]'))return;
 if(e.key==='Escape'){exitWalk();e.preventDefault();return;}
 if(e.code==='Space'&&walk.tour){pauseTour(!walk.tour.paused);e.preventDefault();return;}
 const k=walkKeys[e.code];if(!k)return;e.preventDefault();
 if(walk.tour&&k!=='fast')stopTour();// moving yourself ends the tour; walk on from here
 walk.keys.add(k);
});
addEventListener('keyup',e=>{const k=walkKeys[e.code];if(walk&&k)walk.keys.delete(k);});
addEventListener('blur',()=>{if(walk){walk.keys.clear();$$('[data-walk]').forEach(b=>b.classList.remove('on'));}});
for(const b of $$('[data-walk]')){
 const k=b.dataset.walk,on=e=>{e.preventDefault();if(!walk)return;walk.keys.add(k);b.classList.add('on');b.setPointerCapture?.(e.pointerId);},off=()=>{walk?.keys.delete(k);b.classList.remove('on');};
 b.addEventListener('pointerdown',on);for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,off);b.addEventListener('contextmenu',e=>e.preventDefault());
}
renderer.domElement.addEventListener('pointermove',e=>{
 if(!walk?.drag)return;const dx=e.clientX-walk.drag.x,dy=e.clientY-walk.drag.y;walk.drag={x:e.clientX,y:e.clientY};
 walk.yaw+=dx*.0045;walk.pitch=Math.max(-1.1,Math.min(.9,walk.pitch+dy*.0045));if(walk.tour&&(dx||dy))pauseTour(true);
});
apply();setCamera('perspective',false);$('#loading').remove();requestAnimationFrame(animate);
// Read-only QA summary exposes the source and the rendered state without changing it.
Object.defineProperty(window,'houseExplorer',{value:{get state(){return {...state,selected:state.selected?.id??null};},get walk(){return walk?{tour:walk.tour?{stop:walk.tour.i,title:TOUR[walk.tour.i].title,paused:walk.tour.paused,arrived:walk.tour.wp>=TOUR[walk.tour.i].path.length}:null,at:toPlan(walk.feet),floor:walk.feet.y,yaw:walk.yaw,colliders:walk.walker.count,fov:perspective.fov}:null;},get audit(){return {revision:revision.status,source:plan.source,sha256:plan.source_sha256,camera:camera.position.toArray(),levelVisibility:Object.fromEntries(Object.entries(house.levels).map(([k,g])=>[k,g.visible])),roofArrivalVisible:house.arrivalStair.visible,realism,counts:house.counts,rooms:rooms.length,levels:LEVELS,geometryMeshes:house.root.children.reduce((n,g)=>{g.traverse(o=>{if(o.isMesh)n++;});return n;},0),renderer:renderer.info.render};}}});
