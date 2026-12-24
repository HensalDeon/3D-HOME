import test from 'node:test';
import fixedArchitecture from '../revisions/r2-architecture.json' with {type:'json'};
import assert from 'node:assert/strict';
import {wallPieces,openingsFor,stairTreads,stairLandingExtensions,rooms,plan,STAIR_STRUCTURE,STAIR_BEAM_ZONES,stairBeamZones,stairFlights,stairLandingSlabs,stairSoffit,FRAME,frameColumns,frameBeams,frameTrimmers,ENVELOPE,EXTERNAL_WALL,ROOF_HEAD} from '../src/geometry.js';
import * as baseline from '../revisions/baseline-v4/geometry.js';
import {revision,storageWallOpenings} from '../src/revision.js';
import {stairOptions,optionTreads,modeledHeadroom} from '../src/stair-options.js';
import {facadeProfiles,profilePoints,facadeBand,bandOutline,bandPlanY,balconyInfill,groundReturn,groundOutsideCorner} from '../src/facade.js';
import {MeshBasicMaterial,Raycaster,Vector3,Box3} from 'three';
import {createHouse} from '../src/house.js';
import {planBounds} from '../src/plan-bounds.js';
import {NEW_LAYOUT} from '../src/dining-layout.js';
import {LEVELS} from '../src/geometry.js';
import storage from '../src/storage-layout.json' with {type:'json'};
import fitout from '../src/fitout-layout.json' with {type:'json'};
const eps=1e-8,near=(a,b)=>assert.ok(Math.abs(a-b)<eps,`${a} != ${b}`);
const overlaps=(a,b)=>Math.min(a[2],b[2])-Math.max(a[0],b[0])>eps&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>eps;
const R=3/17,WALL=revision.bedroomWallFace;
const sameBox=(a,b)=>a.length===b.length&&a.every((v,i)=>Math.abs(v-b[i])<eps);
// R6: clear height under the conceptual RCC waist/landing soffit, replacing the superseded
// flat 120 mm lid under each separate tread. Infinity when nothing is overhead.
const clearance=box=>stairSoffit(box,'ground');
const cm=box=>Math.round(clearance(box)*100)/100;
// 23 Dec 2026, owner decision: the first-to-roof stair is 3 + 9 + 4 risers and arrival (was 9 + 8), so
// the ground stair under it has headroom. Written out in full so any later drift fails here.
const UPPER_STAIR=[[[1.3,2.3,1.55,3.2],1],[[1.05,2.3,1.3,3.2],2],[[.15,2.3,1.05,3.2],3],
 ...[0,1,2,3,4,5,6,7].map(i=>[[.15,3.2+i*.25,1.05,3.45+i*.25],4+i]),[[.15,5.2,2.05,6.1],12],
 ...[0,1,2,3].map(i=>[[1.15,4.95-i*.25,2.05,5.2-i*.25],13+i]),[[1.15,2.3,2.05,4.2],17]];
const isUpperStair=()=>{const t=stairTreads('first');assert.equal(t.length,17);t.forEach((s,i)=>{assert.ok(sameBox(s.box,UPPER_STAIR[i][0]),`upper stair step ${i+1}: ${s.box}`);near(s.height,UPPER_STAIR[i][1]*R);});};
// 24 Dec 2026: the roof stair room has 180 mm walls (were 150), grown outward; its inside, door and windows keep their size and place.
const roofRoomKeepsItsInside=()=>{
 const H=ROOF_HEAD;assert.deepEqual(H,[-.03,2.12,2.23,6.28]);
 assert.deepEqual(plan.levels.roof.filter(c=>c.op==='wall').map(c=>c.args.slice(0,4)),[[H[0],H[1],.15,H[3]],[2.05,H[1],H[2],H[3]],[.15,H[1],2.05,2.3],[.15,6.1,2.05,H[3]]]);
 const size=o=>[o.kind,o.axis,o.x,o.w,o.sill,o.height];assert.deepEqual(openingsFor('roof').map(size),baseline.openingsFor('roof').map(size));
};
test('retained exterior schedules allow only the requested window changes',()=>{
 isUpperStair();
 roofRoomKeepsItsInside();
 // Every door and opening is unchanged; windows changed only as the user asked on 9 Oct and 7 Nov 2026.
 for(const level of ['ground','first']){
  const now=plan.levels[level].filter(c=>['door','opening'].includes(c.op));
  const was=baseline.plan.levels[level].filter(c=>['door','opening'].includes(c.op));
  assert.equal(now.filter(c=>c.op==='door').length,was.filter(c=>c.op==='door').length);
  for(const op of ['door','opening'])
   assert.deepEqual(now.filter(c=>c.op===op).map(c=>c.args[2]).sort(),was.filter(c=>c.op===op&&!(level==='first'&&op==='opening'&&c.args[0]===.95&&c.args[1]===2.2)&&!(level==='ground'&&op==='opening'&&c.args[0]===3.05&&[2.45,5.2].includes(c.args[1]))).map(c=>level==='first'&&op==='opening'&&c.args[0]===2.05&&c.args[1]===2.35?3.8:c.args[2]).sort(),`${level} ${op} widths`);
 }
 const T=[1.5,.3,1.9,'window'];
 assert.deepEqual(plan.openings.FRONT_GF,baseline.plan.openings.FRONT_GF);
 assert.deepEqual(plan.openings.FRONT_FF,[[.75,...T],baseline.plan.openings.FRONT_FF[1]]);
 assert.deepEqual(plan.openings.REAR_GF[0],[.5,...T]);
 assert.deepEqual(plan.openings.REAR_FF,[[.5,...T],...baseline.plan.openings.REAR_FF]);
 // Side walls: bedroom side windows removed; north windows made tall. 15 Dec 2026: the stair
 // windows move from y = 4.10 (behind the south flight) to a stacked 0.80 m pair at y = 2.35.
 const side=[...plan.openings.SIDE_GF,...plan.openings.SIDE_FF];
 assert.equal(side.filter(o=>o[6]==='g-bed'||o[6]==='f-master').length,0);
 for(const s of side.filter(o=>o[6].endsWith('stair'))){near(s[1],2.35);near(s[2],.8);near(s[3],1);near(s[4],1.2);}
 const child=side.find(o=>o[6]==='f-child');near(child[2],1.5);near(child[3],.3);near(child[3]+child[4],2.2);
 const living=side.find(o=>o[6]==='g-living');near(living[3],fitout.dining.benchSeat);near(living[3]+living[4],2.2);
 const rear=openingsFor('ground').find(o=>o.kind==='window'&&o.x===.5&&o.y===9.55);
 near(rear.w,1.5);near(rear.sill,.3);near(rear.height,1.9);
});
test('passage partition removed only in the requested ground living/stair interval',()=>{
 const pieces=wallPieces('ground');assert.ok(!pieces.some(p=>overlaps(p.box,[3.05,2.3,3.15,6.1])));
 assert.ok(pieces.some(p=>overlaps(p.box,[3.05,6.1,3.15,6.4])));
 assert.ok(pieces.some(p=>overlaps(p.box,[3.05,0,3.15,1.2])));
});
test('R17 coordinates the thicker headed stair wall and basin archway beside the upper stairs',()=>{
 isUpperStair();
 for(const l of ['first','roof'])assert.deepEqual(stairLandingExtensions(l),fixedArchitecture[l].landings);
 // R9 gave the basin a direct 0.90 m archway at the old store-door position (y = 5.2-6.1), with
 // no door leaves. R10 cuts the one remaining solid span of the same 100 mm stair-side partition,
 // y = 3.2-5.2, to a headed opening and puts the TV unit in it. Both apertures are joinery, so no
 // door or window count changes.
 const walls=wallPieces('ground'),openings=openingsFor('ground');
 assert.equal(storageWallOpenings.length,2);
 for(const o of storageWallOpenings)assert.ok(!('storeDoor' in o));
 const [unit,archway]=storageWallOpenings;
 assert.deepEqual(unit.box,[2.05,3.2,2.2,5.2]);
 assert.deepEqual(archway.box,[2.05,5.2,2.2,6.1]);
 assert.deepEqual(openings.filter(o=>o.kind==='joinery'),storageWallOpenings);
 assert.ok(!walls.some(p=>p.box[3]-p.box[1]<.06&&p.top-p.bottom>2.8),'no free-standing partition sliver');
 for(const o of storageWallOpenings)assert.ok(!walls.some(p=>overlaps(p.box,o.box)&&p.bottom===0&&p.top-p.bottom>1.9),'joinery apertures are open at walking height');
 // The opening over the unit is headed, not full height: the partition is cut away to +2.10 m and
 // the wall above it is retained as a plastered header to the 2.85 m slab soffit. This is the
 // coordinated R10 condition, it is what sheet 11 and structural-frame.json are drawn to, and no
 // revision may quietly widen it to a full-height removal - that needs separate verification.
 const header=revision.tv.wallOpening.header;
 near(unit.height,2.1);near(revision.tv.wallOpening.headerTop,2.85);
 assert.deepEqual(header.z,[unit.height,revision.tv.wallOpening.headerTop]);
 assert.ok(header.z[1]-header.z[0]>.7,'the retained header must be the coordinated 0.75 m zone');
 const over=walls.filter(p=>overlaps(p.box,unit.box));
 assert.equal(over.length,1,'exactly one piece of wall - the header - stands over the unit');
 near(over[0].bottom,unit.height);near(over[0].top,revision.tv.wallOpening.headerTop);
 assert.match(revision.demolitionStatus,/not assumed and must not be inferred/i);
 // Because that header stands from +2.10 m to the slab, the east side of the upper flight is
 // enclosed over its whole walking zone and no guard is required or drawn. The balustrade keeps
 // its coordinates only as the guard a verified full-height opening would need.
 const b=revision.tv.balustrade;near(b.x,2.05);assert.deepEqual(b.y,[4.2,5.2]);assert.ok(b.height>=.9);
 assert.equal(b.required,false);
 const treadTops=stairTreads('ground').filter(t=>t.box[0]>=1.15&&!t.landing&&!t.arrival).map(t=>t.height);
 assert.ok(Math.max(...treadTops)<revision.tv.wallOpening.headerTop,'the header must enclose the flight it replaces a guard for');
 assert.ok(b.y[0]>=revision.stair.trimmerY-eps&&b.y[1]<=unit.box[3]+eps);

});
test('R9 removes the small under-flight cabinet and the under-landing store entirely',()=>{
 assert.ok(!('storage' in revision));assert.ok(!('store' in revision));assert.ok(!('partition' in revision));assert.ok(!('closingPanel' in revision));
});
test('R14 builds the joinery into the lower-flight bay, on the real soffit',()=>{
 const t=revision.tv;
 assert.equal(t.revision,'R14');assert.equal(t.under,'lower/west flight');
 // It lives wholly inside the lower flight's own footprint and clear of that flight's guard line.
 const flight=stairFlights('ground').find(f=>f.id==='lower');
 for(const b of [t.unit,t.panel,t.screen.box,...t.shelves.map(sh=>[sh.x[0],sh.y[0],sh.x[1],sh.y[1]])]){
  assert.ok(b[0]>=flight.x[0]-eps&&b[2]<=flight.x[1]+eps,`${b} leaves the lower-flight footprint`);
 }
 near(t.faceX,1.04);assert.ok(t.faceX<1.05,'the face must stay behind the flight edge');
 assert.ok(t.faceX+t.projection.faceToBalustrade<=1.07+eps);
 // The R13/R12 joinery on the stair-side wall line is gone, and so are its keys.
 for(const k of ['panelTopCap','panelBreakY','endReturn','endReturnTop','serviceVoid','oldStorageCenter','bays','niche'])
  assert.ok(!(k in t),`R13 key ${k} survives in R14`);
 assert.ok(t.unit[2]<2.05,'nothing is built against the stair-side wall any more');
 // Built footprint and the screen it carries.
 assert.deepEqual(t.unit,t.cabinet.box);
 assert.deepEqual(t.unit,[.69,3.2,1.04,5.45]);
 near(t.unit[2]-t.unit[0],t.unitDepth);near(t.unit[3]-t.unit[1],t.unitLength);
 near(t.unitDepth,.35);near(t.unitLength,2.25);
 near((t.box[1]+t.box[3])/2,t.screenCenter);near(t.screenCenter,4.64);
 near((t.screenTop+t.screenBottom)/2,t.screen.centerHeight);
 near(t.box[3]-t.box[1],t.screen.width);near(t.screenTop-t.screenBottom,t.screen.height);
 assert.ok(Math.abs(Math.hypot(t.screen.width,t.screen.height)/.0254-t.screen.diagonalInches)<.5,'the stated diagonal must match the face');
 near(t.panel[2]-t.panel[0],t.panelThickness);
 // The published top edge is the measured stair underside. It must rise, span the backing, and
 // keep at least the published clearance under the structure the whole way.
 const prof=t.panelTopProfile,top=y=>{
  for(let i=1;i<prof.length;i++){const a=prof[i-1],b=prof[i];
   if(y>=a[0]-1e-9&&y<=b[0]+1e-9&&b[0]>a[0])return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]);}
  throw new Error('y outside the published profile');};
 near(prof[0][0],t.panel[1]);near(prof.at(-1)[0],t.panel[3]);
 for(let i=1;i<prof.length;i++)assert.ok(prof[i][1]>=prof[i-1][1]-eps,'the profile must not fall');
 assert.ok(top(t.panel[3])-top(t.panel[1])>1.0,'the backing must rake with the flight');
 // stairSoffit reports the lowest point over the window it is given, so compare it against the
 // profile at that same low edge. The published gap is now met exactly, not with slack.
 for(const y of [3.3,3.7,4.1,4.5,4.7,5.0,5.4]){
  const lo=y-.001,soffit=Math.min(stairSoffit([t.panel[0],lo,t.panel[2],y+.001],'ground'),2.85);
  const gap=soffit-top(lo);
  assert.ok(gap>=t.panelSoffitGap-.0005,`backing at y=${y} clears the soffit by ${gap}, under the published gap`);
  assert.ok(gap<=t.panelSoffitGap+.003,`backing at y=${y} clears the soffit by ${gap}, over the published gap`);
 }
 // Everything built clears the structure over it and stays below the +2.10 m opening head.
 const boxes=[[...t.unit,t.cabinet.top],[...t.screen.box,t.screenTop],
  ...t.shelves.map(sh=>[sh.x[0],sh.y[0],sh.x[1],sh.y[1],sh.top]),
  ...t.dividers.map(d=>[d.x[0],d.y[0],d.x[1],d.y[1],d.z[1]])];
 for(const b of boxes){
  const soffit=Math.min(stairSoffit(b.slice(0,4),'ground'),2.85);
  assert.ok(b[4]<soffit,`${b} does not clear its soffit ${soffit}`);
  assert.ok(b[4]<=t.wallOpening.height,`${b} stands above the +2.10 m opening head`);
 }
 // The screen sits inside the backing and under its raking edge at the tight (low) end.
 assert.ok(t.screen.box[1]>=t.panel[1]&&t.screen.box[3]<=t.panel[3]);
 assert.ok(t.screenTop+.04<=top(t.screen.box[1]),'the screen must clear the backing edge at its low end');
 assert.ok(t.screenBottom>t.cabinet.top,'the screen sits above the cabinet, not behind it');
 // It never reaches the basin, its standing zone, the basin access or the living passage.
 for(const b of [t.unit,t.panel,t.screen.box])
  for(const clear of [revision.wash.box,revision.wash.standing,[2.05,5.2,2.2,6.1],[2.15,3.2,3.15,5.2],[1.05,2.3,2.15,3.2]])
   assert.ok(!overlaps(b,clear),`${b} fouls ${clear}`);
 near(t.projection.intoPassage,0);
 // Storage is stated honestly and is still far short of the store R9 deleted.
 assert.ok(t.storage.volume_m3>.2&&t.storage.volume_m3<.35);
 assert.match(t.storage.note,/3\.5 m3|elsewhere/);
 // One reconciled profile only. A real divergence between model and drawings fails at build time.
 assert.ok(!('panelTopProfileDrawn' in t),'one reconciled profile only - the drawn variant is withdrawn');
 assert.match(t.panelProfileNote,/measures the built stair meshes/);
 assert.equal(t.referenceDeviations.length,4);
 assert.ok(t.referenceDeviations.some(d=>/not removed full height/.test(d)));
});
test('R15 basin continues the TV run in the same band, same depth, same face plane',()=>{
 const w=revision.wash,t=revision.tv;
 // Rotated out of the corner: the depth is now on x and the length on y.
 near(w.box[2]-w.box[0],.35);near(w.box[3]-w.box[1],.62);near(w.box[3],WALL);
 near(w.box[0],w.backX);near(w.box[2],w.faceX);
 // The whole point of R15: one run, one depth, one face plane, facing the same way as the screen.
 near(w.faceX,t.faceX);near(w.box[2],t.cabinet.box[2]);near(w.box[2]-w.box[0],t.unitDepth);
 assert.equal(w.face,t.face);
 // Dimensioned off the backing line the way the R9 nook was dimensioned off the bedroom wall.
 near(w.box[0]-w.backX,w.fromBackPanel.basinBack);near(w.box[2]-w.backX,w.fromBackPanel.basinFront);
 near(w.standing[2]-w.backX,w.fromBackPanel.standingRear);
 near(w.fromBackPanel.basinBack,0);near(w.fromBackPanel.basinFront,.35);
 near(w.standing[0],w.box[2]); // standing zone starts at the vanity front
 near(w.standing[2]-w.standing[0],.6);near(w.standing[3]-w.standing[1],.75);
 // The full-height fin is the only thing between the joinery and the wet zone, and it touches both.
 const dv=w.finish.divider.box;
 near(dv[1],t.endBay[1]);near(dv[3],w.box[1]);near(w.finish.divider.top,w.finish.panelling.top);
 for(const b of [t.unit,t.panel,t.screen.box,t.cabinet.box])assert.ok(!overlaps(w.box,b)&&!overlaps(dv,b));
 // The backing is the TV unit's own panel carried on, so it stays on the published panel line.
 near(w.finish.panelling.box[0],t.panel[0]);near(w.finish.panelling.box[2],t.panel[2]);
 near(w.finish.panelling.box[1],w.box[1]);near(w.finish.panelling.box[3],w.box[3]);
 // Clear height is now uniform, because the standing zone no longer reaches the landing edge.
 const ch=w.clearHeights;
 near(cm(w.box),ch.overBowl);near(cm(w.standing),ch.standing);near(cm(w.box),cm(w.standing));
 assert.ok(clearance(w.box)>=1.85&&clearance(w.box)<revision.headroomBenchmark);
 assert.ok(clearance(w.standing)>=1.85&&clearance(w.standing)<revision.headroomBenchmark);
 // The mirror is carried across unchanged, now measured along y and sitting on the backing.
 assert.ok(w.mirror.z[1]<=1.85);near(w.mirror.z[1]-w.mirror.z[0],.8);near(w.mirror.y[1]-w.mirror.y[0],.4);
 assert.ok(w.mirror.y[0]>=w.box[1]&&w.mirror.y[1]<=w.box[3]);
 assert.ok(!('x' in w.mirror),'the mirror is measured along y in this position');
 // Everything stays inside the stair footprint, clear of the starter flight and the bedroom door.
 for(const b of [w.box,w.standing,dv]){
  assert.ok(b[0]>=.15&&b[2]<=2.05&&b[1]>=2.3&&b[3]<=6.1);
  assert.ok(!overlaps(b,[1.3,2.3,2.2,3.2]));
  assert.ok(!overlaps(b,[2.05,5.2,2.2,6.1]),'the archway stays a clear 0.90 m opening');
  assert.ok(!overlaps(w.bedroomDoorLanding,b));
 }
 assert.ok(!('backPanel' in w)&&!('bedroomReturn' in w)&&!('fromBedroomWall' in w));
 assert.match(w.servicesNote,/TO BE COORDINATED WITH THE PLUMBING DESIGN/);
 assert.equal(rooms.filter(r=>r.id.includes('bath')).length,3);
});
test('basin route passes the stair entry and avoids the TV panel',()=>{
 const t=revision.tv,w=revision.wash,blocks=[t.panel,t.box];
 assert.ok(w.approach[0][0]>2.15); // enters through the open stair-side wall
 for(let i=1;i<w.approach.length;i++){
  const a=w.approach[i-1],b=w.approach[i];
  for(let j=0;j<=20;j++){
   const x=a[0]+(b[0]-a[0])*j/20,y=a[1]+(b[1]-a[1])*j/20;
   for(const o of blocks)assert.ok(!(x>o[0]&&x<o[2]&&y>o[1]&&y<o[3]),`route enters ${o}`);
  }
 }
 const end=w.approach.at(-1);assert.ok(end[0]>w.standing[0]&&end[0]<w.standing[2]&&end[1]>w.standing[1]&&end[1]<w.standing[3]);
});
test('R9 riser shift: starter grows to 5, west flight keeps its tread positions 3 risers higher, upper flight shrinks to 4',()=>{
 const s=stairTreads();
 assert.equal(s.length,17);
 near(revision.stair.kitchenDepth,2.05);
 assert.equal(revision.stair.starterRisers,5);assert.equal(revision.stair.westRisers,7);
 assert.equal(revision.stair.landingRiser,12);assert.equal(revision.stair.upperFlightRisers,4);near(revision.stair.trimmerY,4.2);
 // 4 S-going starter risers, one riser apart, all landing on the y = 2.3-3.2 band.
 for(let i=0;i<4;i++){assert.equal(s[i].direction,'S');near(s[i].height,(i+1)*R);near(s[i].box[1],2.3);near(s[i].box[3],3.2);}
 near(s[0].box[0],s[1].box[2]);near(s[1].box[0],s[2].box[2]);near(s[2].box[0],s[3].box[2]);
 // The turn landing (riser 5) is the same 0.9 x 0.9 corner platform as before, just 3 risers higher.
 assert.ok(s[4].landing);near(s[4].height,5*R);near(s[3].box[0],s[4].box[2]);
 // West flight: same tread positions as R2/R6, renumbered risers 6-12 (was 3-9).
 for(let i=0;i<6;i++){assert.equal(s[5+i].direction,'W');near(s[5+i].height,(6+i)*R);}
 near(s[4].box[3],s[5].box[1]);
 const extension=stairLandingExtensions()[0];
 near(s[10].box[3],extension.box[1]);near(extension.box[3],s[11].box[1]);near(extension.height,s[11].height);near(extension.height,12*R);
 // Intermediate landing at riser 12 (was riser 9); upper flight now 4 risers (13-16) over the
 // same 250 mm going, ending at the new trimmer y = 4.2 (was y = 3.45 over 7 risers).
 assert.ok(s[11].landing);near(s[11].height,12*R);
 for(let i=0;i<4;i++)near(s[12+i].height,(13+i)*R);
 near(s[12].box[1],4.95);near(s[15].box[1],4.2);
 assert.ok(s[16].arrival);near(s[16].height,3);near(s[16].box[3],4.2);
 assert.ok(modeledHeadroom({...revision.stair,starterRisers:2,westRisers:7})>0); // study tool still runs on the R2 baseline shape
});
test('L wardrobe matches existing depth/height and avoids door, window and bed',()=>{
 const w=revision.wardrobe;assert.deepEqual(w.existing,[5.27,2.625,5.82,3.33]);near(w.extension[3]-w.extension[1],w.depth);near(w.height,2.1);
 const door=openingsFor('first').find(o=>o.kind==='door'&&o.y===2.405);
 const window=openingsFor('first').find(o=>o.kind==='window'&&o.y===3.5&&o.axis==='v');
 const bed=plan.levels.first.filter(c=>c.op==='bed').at(-1).args.slice(0,4);
 const swing=[door.x,door.y+door.t,door.x+door.w,door.y+door.t+door.w];
 for(const b of [w.existing,w.extension,w.filler]){assert.ok(!overlaps(b,swing));assert.ok(!overlaps(b,window.box));assert.ok(!overlaps(b,bed));}
 assert.equal(w.corner,'paired doors with no fixed corner post');
});
test('reference bands are open, asymmetric custom cubic ribbons inside façade width',()=>{
 for(const l of ['ground','first']){
  const p=facadeProfiles[l],pts=profilePoints(l),m=facadeBand(l,new MeshBasicMaterial());
  assert.equal(p.width,.145);
  // 23 Dec 2026: the ground frame's north leg runs straight into the sit-out planter, so that frame has three curves.
  assert.ok(p.segments.filter(s=>s[0]==='C').length>=(l==='ground'?3:4));assert.ok(pts[0].distanceTo(pts.at(-1))>1);
  // 17 Dec 2026: the ground frame's legs run flush with the south and north faces, so the bound is
  // the house envelope rather than x = 0..6.
  m.geometry.computeBoundingBox();const b=m.geometry.boundingBox;assert.ok(b.min.x>=ENVELOPE[l].at(0)-1e-6&&b.max.x<=ENVELOPE[l][2]+1e-6);assert.ok(b.max.y<(l==='first'?6.45:3.30));
  for(const v of m.geometry.attributes.position.array)assert.ok(Number.isFinite(v));
 }
 near(facadeProfiles.first.start[1],4.98);assert.equal(facadeProfiles.first.segments.at(-1)[1],3.14);
});
test('stair studies preserve all upper 8 risers and disclose target headroom shortfall',()=>{
 for(const o of stairOptions){const s=optionTreads(o);assert.equal(s.length,17);let last=0;for(const t of s){near(t.height-last,3/17);last=t.height;}assert.deepEqual(s.slice(8),baseline.stairTreads().slice(8));}
 for(const o of stairOptions)near(modeledHeadroom(o),o.minHeadroom);
 assert.ok(stairOptions[0].minHeadroom>2.2);assert.ok(stairOptions[1].minHeadroom<2.2);near(stairOptions[1].kitchenDepth,2.76);
});
test('R6 represents the stair as a continuous RCC waist/landing system carried on existing supports',()=>{
 const S=revision.structure;
 near(S.waist,.15);near(S.landingSlab,.15);near(S.finish,.02);assert.equal(S.indicative,true);
 assert.equal(S.status,'TO BE DESIGNED / VERIFIED BY STRUCTURAL ENGINEER');
 for(const re of [/CONCEPTUAL RCC WAIST-SLAB SYSTEM/,/DESIGNED BY STRUCTURAL ENGINEER/,/150 MM FINISHED PARTITION WALLS ARE NOT TO BE ASSUMED LOAD-BEARING/])assert.match(S.note,re);
 for(const re of [/stringer/i,/cantilever/i,/column/i])assert.ok(S.excluded.some(x=>re.test(x)));
 // Every flight is one unbroken waist between two named bearings; no flight floats.
 for(const l of ['ground','first'])for(const f of stairFlights(l)){
  assert.equal(f.bearing.length,2);
  const risers=Math.abs(f.b[1]-f.a[1])/R;assert.ok(Math.abs(risers-Math.round(risers))<eps,`${l}/${f.id}`);
  near(f.x[1]-f.x[0],.9);
 }
 // The upper flight springs off the intermediate landing; the lower flight's waist dies one riser
 // under it, which is where its last internal corner sits.
 for(const l of ['ground','first']){
  const [lower,upper]=stairFlights(l),landing=stairLandingSlabs(l).find(s=>s.id==='intermediate');
  near(upper.a[1],landing.top);near(landing.top-lower.b[1],R);near(upper.b[1],16*R);
 }
 // The waist top plane runs through the steps' internal corners: over every tread it carries it
 // rises from one riser below that tread to exactly its level, so solid steps sit on it with no
 // gap and the construction depth at each nosing is one riser plus the waist.
 for(const l of ['ground','first'])for(const f of stairFlights(l)){
  const line=y=>f.a[1]+(f.b[1]-f.a[1])*(y-f.a[0])/(f.b[0]-f.a[0]);
  const lo=Math.min(f.a[0],f.b[0]),hi=Math.max(f.a[0],f.b[0]);
  const treads=stairTreads(l).filter(t=>!t.landing&&!t.arrival&&t.box[0]>=f.x[0]-eps&&t.box[2]<=f.x[1]+eps&&t.box[1]>=lo-eps&&t.box[3]<=hi+eps);
  assert.ok(treads.length>=4,`${l}/${f.id} carries ${treads.length} treads`); // R9 ground upper flight carries only 4
  for(const t of treads){
   const ends=[line(t.box[1]),line(t.box[3])].sort((a,b)=>a-b);
   near(ends[1],t.height);near(ends[0],t.height-R);
  }
 }
 // Support zones stay inside walls and slab edges that already exist: no new element in any room,
 // no load on either 100 mm partition, no wall or column below the upper flight.
 // R9 moves the ground stairwell trimmer to y = 4.2; the first-to-roof trimmer joined it on 23 Dec 2026.
 assert.deepEqual(STAIR_BEAM_ZONES.map(z=>z.box),[[.15,6.1,2.05,6.2],[1.05,3.95,2.05,4.2]]);
 assert.deepEqual(stairBeamZones('first').map(z=>z.box),[[.15,6.1,2.05,6.2],[1.05,3.95,2.05,4.2]]);
 assert.ok(wallPieces('ground').some(p=>p.box[1]===6.1&&p.box[3]===6.32));
 for(const zone of STAIR_BEAM_ZONES){
  assert.ok(!overlaps(zone.box,[2.05,2.3,2.15,6.1]),'no bearing on the stair-side partition');
  assert.ok(!overlaps(zone.box,[3.15,1.35,5.85,6.1]),'nothing new inside the living area');
  for(const b of [revision.wash.box,revision.wash.standing])
   assert.ok(!overlaps(zone.box,b),'support zones must not eat the under-stair unit');
  assert.match(zone.note,/TO BE DESIGNED \/ VERIFIED BY STRUCTURAL ENGINEER/);
 }
 // The waist soffit is an inclined plane and always lower than the superseded flat tread lid.
 assert.ok(STAIR_STRUCTURE.waistVertical>S.supersededTreadZone);
 near(STAIR_STRUCTURE.pitchDeg,Math.atan2(R,.25)*180/Math.PI);
});
test('the half landings of both stairs stand at riser 12 since 23 Dec 2026',()=>{
 isUpperStair();
 assert.deepEqual(stairLandingExtensions('first'),fixedArchitecture.first.landings);
 // Landing slabs sit exactly under their own tread tops; walking levels do not move.
 for(const l of ['ground','first'])for(const s of stairLandingSlabs(l)){
  const tread=[...stairTreads(l),...stairLandingExtensions(l)].find(t=>sameBox(t.box,s.box));
  if(tread)near(s.top,tread.height);
 }
 near(stairLandingSlabs('ground').find(s=>s.id==='intermediate').top,stairLandingSlabs('first').find(s=>s.id==='intermediate').top);near(stairLandingSlabs('first').find(s=>s.id==='starter').top,3*R);
 // Under-stair functions survive with their plan positions intact.
 for(const b of [revision.wash.box,revision.wash.standing,revision.tv.panel,revision.tv.unit,revision.tv.screen.box])assert.ok(b.every(Number.isFinite));
 near(revision.wash.height,.86);near(revision.tv.cabinet.top,.45);near(revision.tv.unitLength,2.25);
});
test('every waist slab is seated with its top face on the flight line, under every tread it carries',()=>{
 const house=createHouse(),FIN=STAIR_STRUCTURE.finish;house.root.updateMatrixWorld(true);
 for(const level of ['ground','first']){
  const z=LEVELS[level],group=house.levels[level].getObjectByName('stairs');
  const structure=group.children.find(c=>c.name.startsWith('Conceptual'));
  // The waist slabs are extruded prisms with vertical ends, not rotated boxes, so they are
  // identified by name rather than by having a tilted quaternion.
  const slabs=structure.children.filter(m=>m.isMesh&&m.name==='RCC waist slab');
  assert.equal(slabs.length,stairFlights(level).length);
  const ray=new Raycaster();
  for(const f of stairFlights(level)){
   const line=y=>f.a[1]+(f.b[1]-f.a[1])*(y-f.a[0])/(f.b[0]-f.a[0]);
   const lo=Math.min(f.a[0],f.b[0]),hi=Math.max(f.a[0],f.b[0]),x=(f.x[0]+f.x[1])/2;
   for(let t=.1;t<=.9;t+=.2){
    const y=lo+(hi-lo)*t;
    ray.set(house.V(x,z+4,y),new Vector3(0,-1,0));
    const hits=ray.intersectObjects(slabs,false);
    assert.ok(hits.length,`${level}/${f.id} no waist slab over y=${y.toFixed(2)}`);
    // Top of the waist is the internal-corner line less the stone finish; the soffit follows below.
    // 0.1 mm: the extruded prism carries a little more float noise than the old box did.
    near(Math.round((hits[0].point.y-z)*1e4)/1e4,Math.round((line(y)-FIN)*1e4)/1e4);
   }
  }
  // Solid steps bridge the waist without a void: each spans exactly from the line at its nosing
  // end to the line at its back edge, so consecutive steps and the slab form one mass. The
  // south-going starter tread is carried by the plinth, not by a flight.
  let carried=0;
  for(const step of stairTreads(level).filter(s=>!s.landing&&!s.arrival)){
   const f=stairFlights(level).find(f=>step.box[0]>=f.x[0]-eps&&step.box[2]<=f.x[1]+eps
    &&step.box[1]>=Math.min(f.a[0],f.b[0])-eps&&step.box[3]<=Math.max(f.a[0],f.b[0])+eps);
   if(!f){assert.equal(step.direction,'S');continue;}
   carried++;
   const line=y=>f.a[1]+(f.b[1]-f.a[1])*(y-f.a[0])/(f.b[0]-f.a[0]);
   const ends=[line(step.box[1]),line(step.box[3])].sort((a,b)=>a-b);
   near(ends[0],step.height-R);near(ends[1],step.height);
  }
  assert.equal(carried,level==='ground'?10:12); // ground: 6 west + 4 upper treads; first-to-roof: 8 west + 4 upper; the starter treads belong to no flight
 }
});
test('R7 whole-house frame is set out on existing wall lines and adds only one new member',()=>{
 near(FRAME.slab,.15);near(FRAME.memberWidth,.23);
 assert.equal(FRAME.status,'TO BE DESIGNED / VERIFIED BY STRUCTURAL ENGINEER');
 for(const re of [/CONCEPTUAL FRAMING MASSING ONLY/,/TO BE DESIGNED BY STRUCTURAL ENGINEER/,/NOT TO BE ASSUMED LOAD-BEARING/,/NOT A STRUCTURAL DESIGN/])assert.match(FRAME.note,re);
 // Every grid line is set out on a wall band that already exists in the plan data.
 const walls=plan.levels.ground.filter(c=>c.op==='wall').map(c=>c.args.slice(0,4));
 for(const g of FRAME.gridX)assert.ok(walls.some(w=>Math.abs(w[0]-g.host[0])<eps&&Math.abs(w[2]-g.host[1])<eps),`grid ${g.id} has no host wall`);
 for(const g of FRAME.gridY)assert.ok(walls.some(w=>Math.abs(w[1]-g.host[0])<eps&&Math.abs(w[3]-g.host[1])<eps),`grid ${g.id} has no host wall`);
 const X=Object.fromEntries(FRAME.gridX.map(g=>[g.id,g.at])),Y=Object.fromEntries(FRAME.gridY.map(g=>[g.id,g.at]));
 const X_=Object.fromEntries(FRAME.gridX.map(g=>[g.id,g])),Y_=Object.fromEntries(FRAME.gridY.map(g=>[g.id,g]));
 for(const c of frameColumns()){
  near(c.x,X[c.id[0]]);near(c.y,Y[c.id[1]]);
  // Members are the host wall's thickness on the outside grids and grid 2, otherwise 230 mm carried
  // across the wall to one declared side. Either way the member sits on its grid intersection.
  for(const [lo,hi,g] of [[c.box[0],c.box[2],X_[c.id[0]]],[c.box[1],c.box[3],Y_[c.id[1]]]]){
   near(hi-lo,['B','3','4','5'].includes(g.id)?FRAME.memberWidth:g.thickness);
   assert.ok(lo<=g.at+eps&&hi>=g.at-eps,`${g.id} retained member crosses its grid`);
  }
  assert.ok(c.x>=c.box[0]-eps&&c.x<=c.box[2]+eps&&c.y>=c.box[1]-eps&&c.y<=c.box[3]+eps,`${c.id} off its grid intersection`);
  const E=ENVELOPE.ground;
  assert.ok(c.box[0]>=E[0]-eps&&c.box[2]<=E[2]+eps&&c.box[1]>=E[1]-eps&&c.box[3]<=E[3]+eps,`${c.id} outside the envelope`);
  assert.ok(walls.some(w=>overlaps(w,c.box)),`${c.id} stands free of every wall`);
 }
 // Exactly one member is not already implied by an existing wall junction or pier.
 assert.deepEqual(frameColumns().filter(c=>/^ADDED/.test(c.within)).map(c=>c.id),['C4']);
 // No column stands on the stair, in the under-stair unit, or in the middle of a room.
 const clear=[revision.wash.box,revision.wash.standing,
  ...stairTreads().map(s=>s.box),...stairLandingExtensions().map(s=>s.box)];
 for(const m of [...frameColumns(),...frameBeams()])for(const b of clear)assert.ok(!overlaps(m.box,b),`${m.id??m.grid} intrudes on ${JSON.stringify(b)}`);
 // Grid 3 must not project over the stair starter landing: that would leave 2.20 m headroom.
 assert.equal(Y_['3'].project,'-');assert.equal(Y_['4'].project,'+');
 for(const m of [...frameColumns(),...frameBeams()])assert.ok(!overlaps(m.box,[.15,2.3,2.05,3.2]),`${m.id??m.grid} over the starter landing`);
 // Beams run centre to centre on their grid and stay within a sane span.
 for(const b of frameBeams()){
  assert.ok(b.span>0&&b.span<5,`${b.grid}: ${b.from}-${b.to} spans ${b.span}`);
  const [f,t]=[b.from,b.to].map(id=>frameColumns().find(c=>c.id===id));
  assert.ok(f&&t,`${b.grid}: ${b.from}-${b.to} has no end columns`);
  const run=b.runs==='y'?[b.box[1],b.box[3]]:[b.box[0],b.box[2]];
  assert.deepEqual(run,[Math.min(f[b.runs],t[b.runs]),Math.max(f[b.runs],t[b.runs])]);
 }
 // The R6 stair landing beam zone is the grid 4 beam between A4 and B4; the two agree.
 const landing=STAIR_BEAM_ZONES.find(z=>z.id==='landing-beam');
 const grid4=frameBeams().find(b=>b.grid==='4'&&b.from==='A4'&&b.to==='B4');
 assert.match(grid4.within,/landing beam/);
 assert.ok(landing.box[0]>=grid4.box[0]-eps&&landing.box[2]<=grid4.box[2]+eps&&landing.box[1]>=grid4.box[1]-eps&&landing.box[3]<=grid4.box[3]+eps);
 // Stairwell trimmers keep clear of everything stored under the stair; R9 splits the arrival
 // trimmer into a ground-only zone (moved to y = 4.2) and a roof-level zone, on the same line since 23 Dec 2026.
 for(const t of frameTrimmers()){
  assert.match(t.note,/TO BE DESIGNED \/ VERIFIED BY STRUCTURAL ENGINEER/);
  for(const b of [revision.wash.box])assert.ok(!overlaps(t.box,b),t.id);
 }
 assert.deepEqual(frameTrimmers().find(t=>t.id==='stair-arrival-ground').box,[1.05,3.95,2.05,4.2]);
 assert.deepEqual(frameTrimmers().find(t=>t.id==='stair-arrival-first').box,[1.05,3.95,2.05,4.2]);
 assert.ok(FRAME.coordination.some(c=>/wider than the wall/.test(c)&&/declared side/.test(c)));
 assert.ok(FRAME.coordination.some(c=>/Foundations/.test(c)));
});
test('R8 thickens the external walls per floor without moving a single inner face the stair needs',()=>{
 near(EXTERNAL_WALL.ground,.22);near(EXTERNAL_WALL.first,.18);
 assert.deepEqual(ENVELOPE.ground,[-.07,0,6,9.77]);
 assert.deepEqual(ENVELOPE.first,[-.03,0,6,9.73]);
 for(const level of ['ground','first']){
  const t=EXTERNAL_WALL[level],E=ENVELOPE[level],walls=plan.levels[level].filter(c=>c.op==='wall').map(c=>c.args.slice(0,4));
  const has=b=>walls.some(w=>sameBox(w,b));
  // West and rear grew outward; east and front thickened inward. Every inner face is unmoved.
  assert.ok(has([E[0],0,.15,E[3]]),`${level} west wall`);
  assert.ok(has([.15,9.55,3.25,E[3]]),`${level} rear wall`);
  assert.ok(has([6-t,1.2,6,8.5]),`${level} east wall`);
  assert.ok(has([.15,0,3.25,t]),`${level} front wall`);
  // 24 Dec 2026: main inside walls are as thick as the outside ones. They keep the stair faces and the living side (x = 3.25).
  for(const b of [[3.25-t,0,3.25,2.3],[.15,6.1,3.25,6.1+t],[2.05,2.3,2.2,6.1],...(level==='ground'?[[.15,2.08,3.25,2.3]]:[])])assert.ok(has(b),`${level} partition ${b}`);
  // 17 Dec 2026: the balcony's 0.40 m oak-faced end pier (fitout corners.balconyPier) is the one
  // deliberate exception, so the first-floor frame's north leg meets solid wall as in photograph 19.
  const bp=fitout.exterior.facadeFrames.corners.balconyPier.box;
  const thick=walls.filter(w=>!(level==='first'&&Math.abs(w[0]-bp[0])<eps)).map(w=>Math.min(w[2]-w[0],w[3]-w[1]));
  assert.ok(thick.every(v=>[.12,.15,.18,t].some(k=>Math.abs(v-k)<eps)),`${level} has an unexpected wall thickness`);
 }
 // The stair and everything built under it depend on the west and rear inner faces, which is
 // exactly why those two walls were grown outward rather than inward.
 isUpperStair();
 for(const f of stairFlights('ground'))near(f.x[1]-f.x[0],.9);
 near(revision.bedroomWallFace,6.1);
 assert.ok(revision.wash.box[0]>=.15-eps,'under-stair unit must not cross the west inner face');
 // The tight setbacks are the reason for the hybrid: they must not have moved.
 const site=plan.dimensions;
 near(site.setbacks_m.north_path,1.0);near(site.setbacks_m.front_yard,3.0);
 near(site.setbacks_m.south_parking_strip,2.63);near(site.setbacks_m.rear_garden,4.03);
 near(1+site.ground_envelope_m[0]+site.setbacks_m.south_parking_strip,9.7);
 near(3+site.ground_envelope_m[1]+site.setbacks_m.rear_garden,16.8);
 // 24 Dec 2026: 631.54 sq ft with 180 mm walls (629.84 with 170); the builder's plan draws the full 638 sq ft on this floor.
 assert.ok(site.first_envelope_sqft<=632,'first floor stays inside the published area guard');
});

// 24 Dec 2026, owner decision: wall thicknesses come from the builder's plan, room layout stays ours.
test('every inside wall has the thickness taken from the builder plan',()=>{
 const special={stair_side:.15,ensuite_divider:.12,north_bedroom_front:.12,ensuite_rear:.18};
 for(const [floor,main] of [['GF',.22],['FF',.18]])for(const [role,b] of Object.entries(plan.dimensions.internal_wall_boxes_m[floor]))
  near(Math.min(b[2]-b[0],b[3]-b[1]),special[role]??main);
 assert.deepEqual(plan.dimensions.internal_wall_mm,{GF:220,FF:180,ensuite_rear:180,light_partition:120,stair_side_header:150});
 // The first-floor walls stand on ground-floor walls: no upper wall line is left without one below, apart from the two new rooms' partitions.
 for(const role of ['front_spine','rear_spine','bedroom_front','ensuite_divider','ensuite_rear']){
  const [g,f]=['GF','FF'].map(k=>plan.dimensions.internal_wall_boxes_m[k][role]);assert.ok(overlaps(g,f),role);
  const thin=f[2]-f[0]<f[3]-f[1]?0:1;assert.ok(f[thin]>=g[thin]-eps&&f[thin+2]<=g[thin+2]+eps,`${role} stands fully on the wall below`);
 }
});
// 24 Dec 2026: areas typed into the pages were missed when the walls changed. No page may show the figures from before.
test('no page or room text still shows the areas and sizes from before the thicker walls',async()=>{
 const {readFile}=await import('node:fs/promises');
 for(const f of ['../index.html','../src/main.js','../src/geometry.js','../../drawings/compact-v4/index.html']){
  const text=(await readFile(new URL(f,import.meta.url),'utf8')).replace(/base64,[A-Za-z0-9+/=]+/g,'');
  for(const old of ['126.84','1,365.28','1,268.19','629.84','97.09','9.02 m²','1.215 ×','2.950 × 3.300','6.02 × 9.72','nternal walls: 150','nternal walls 150'])assert.ok(!text.includes(old),`${f} still says ${old}`);
 }
});
test('finished walls keep the upstairs passage, stairs, rooms and fittings clear',()=>{
 assert.match(plan.dimensions.internal_wall_spec.basis,/including plaster/i);
 // Walkable passage is defined independently of labels: opposed faces must remain 900 mm apart.
 const first=plan.levels.first.filter(c=>c.op==='wall').map(c=>c.args.slice(0,4));
 const stairWall=first.find(b=>sameBox(b,[2.05,2.3,2.2,6.1]));
 const bedroomWall=first.find(b=>sameBox(b,[3.07,2.3,3.25,6.1]));
 // 24 Dec 2026: the wall came 30 mm closer, so the guard moved 30 mm towards the stair; from wall to handrail it stays over 0.90 m.
 const pass=revision.stairPassage;assert.ok(stairWall&&bedroomWall);near(bedroomWall[0]-pass.passage.clearBox[0],.9);near(bedroomWall[0],pass.passage.clearBox[2]);
 assert.ok(pass.guards.floorEdge.x+pass.guards.handrailRadius<=pass.passage.clearBox[0]&&pass.guards.floorEdge.x-pass.guards.handrailRadius>=2.05,'guard stands between the stair and the passage');
 for(const level of ['ground','first']){
  for(const tread of stairTreads(level))for(const wall of wallPieces(level))assert.ok(!overlaps(tread.box,wall.box),`${level} wall intrudes on a stair or landing`);
  for(const room of rooms.filter(r=>r.level===level&&/kitchen|study|master|child|^g-bed$|bath/.test(r.id))){
   for(const wall of wallPieces(level))assert.ok(!overlaps(room.box,wall.box),`${room.id} clear floor overlaps a wall`);
  }
  const bedrooms=rooms.filter(r=>r.level===level&&['g-bed','f-master','f-child'].includes(r.id));
  for(const bed of plan.levels[level].filter(c=>c.op==='bed'))assert.ok(bedrooms.some(r=>bed.args[0]>=r.box[0]-eps&&bed.args[1]>=r.box[1]-eps&&bed.args[2]<=r.box[2]+eps&&bed.args[3]<=r.box[3]+eps),'bed fits within finished room faces');
 }
 const room=rooms.find(r=>r.id==='f-child');
 for(const b of [revision.wardrobe.existing,revision.wardrobe.extension,revision.wardrobe.filler])assert.ok(b[0]>=room.box[0]-eps&&b[1]>=room.box[1]-eps&&b[2]<=room.box[2]+eps&&b[3]<=room.box[3]+eps,'wardrobe fits inside finished bedroom');
 const door=openingsFor('first').find(o=>o.kind==='door'&&o.y===2.405);
 assert.ok(door.x+door.w<revision.wardrobe.extension[0],'north-bedroom entrance stays clear of wardrobe');
 for(const [id,w,d] of [['g-bed',2.88,3.23],['f-master',2.92,3.27],['f-child',2.57,3.575],['g-kitchen',2.88,1.86],['g-living',2.53,4.68]]){const b=rooms.find(r=>r.id===id).box;near(b[2]-b[0],w);near(b[3]-b[1],d);}
});

test('R17 wall junctions are flush in plan and the rear vent stays inside its bathroom',()=>{
 for(const floor of ['GF','FF']){
  const w=plan.dimensions.internal_wall_boxes_m[floor];
  assert.deepEqual([w.bedroom_front[1],w.bedroom_front[3]],[w.ensuite_front[1],w.ensuite_front[3]]);
  assert.deepEqual([w.front_spine[0],w.front_spine[2]],[w.rear_spine[0],w.rear_spine[2]]);
  if(floor==='FF')assert.deepEqual([w.rear_spine[0],w.rear_spine[2]],[w.passage_spine[0],w.passage_spine[2]]);
  const level=floor==='GF'?'ground':'first';
  const drawn=plan.levels[level].filter(c=>c.op==='wall').map(c=>c.args.slice(0,4));
  for(const y of [0,9.55]){
   const cap=drawn.find(b=>nearValue(b[0],level==='ground'?3.03:3.07)&&nearValue(b[1],y)&&nearValue(b[2],3.25)&&b[3]-b[1]<.3);
   assert.ok(cap,`${level} rear/front pier cap is aligned`);
  }
  assert.ok(!drawn.some(b=>nearValue(b[0],3.05)&&nearValue(b[2],3.2)),'old projecting pier is absent');
 }
 const bath=rooms.find(r=>r.id==='g-bath').box;
 const vent=openingsFor('ground').find(o=>o.kind==='obscured'&&o.y>8);
 assert.ok(vent.x>=bath[0]+.049&&vent.x+vent.w<=bath[2]-.049,'rear window has a jamb on both sides');
});
function nearValue(a,b){return Math.abs(a-b)<1e-7;}
test('R17 compact fixtures, private door routes and bed circulation are usable',()=>{
 const house=createHouse();house.root.updateMatrixWorld(true);
 for(const level of ['ground','first']){
  const floor=level==='ground'?'GF':'FF',fits=plan.dimensions.bathroom_layout_m[floor];
  for(const fit of fits){
   const b=fit.box;
   for(const fixture of [fit.wc_box,fit.basin_box,fit.shower])assert.ok(fixture[0]>=b[0]-eps&&fixture[1]>=b[1]-eps&&fixture[2]<=b[2]+eps&&fixture[3]<=b[3]+eps,'fixture stays inside finished room');
   assert.ok(!overlaps(fit.wc_box,fit.basin_box)&&!overlaps(fit.wc_box,fit.shower),'toilet is clear of basin and shower');
   assert.ok(fit.wc_front_clear_m>=.65);near(fit.shower[3]-fit.shower[1],.9);near(fit.shower_entry_width_m,.6);
   // 24 Dec 2026: the thicker front wall leaves 0.565 m from Ensuite 3's door to its WC (was 0.60); keep at least that.
   const route=fit.room==='ensuite_main'?[b[0],6.6,b[0]+.6,7.35]:[5,6.28,5.75,6.845];
   assert.ok(!overlaps(route,fit.wc_box)&&!overlaps(route,fit.basin_box),'750 mm private doorway has a clear approach inside the bath');
   const wc=house.levels[level].getObjectByName(`Compact WC ${level} ${fit.wc[0]}`);assert.ok(wc);
   const mesh=new Box3().setFromObject(wc);
   assert.ok(Math.abs(mesh.min.x+3-fit.wc_box[0])<1e-5&&Math.abs(mesh.max.x+3-fit.wc_box[2])<1e-5,'built WC uses the published installed projection');
   assert.ok(Math.abs(4.85-mesh.max.z-fit.wc_box[1])<1e-5&&Math.abs(4.85-mesh.min.z-fit.wc_box[3])<1e-5,'built WC uses the published width');
  }
  const bed=plan.levels[level].find(c=>c.op==='bed').args.slice(0,4),sw=rooms.find(r=>r.id===(level==='ground'?'g-bed':'f-master')).box;
  // 24 Dec 2026: 590 / 795 mm downstairs and 610 / 835 mm upstairs (were 625 / 865), from the thicker walls.
  const side=level==='ground'?.59:.61,wardrobe=storage.units.find(u=>u.id===(level==='ground'?'bedroom1':'bedroom2')).segments[0].box;near(wardrobe[1],sw[1]);
  near(bed[1]-wardrobe[3],side);near(sw[3]-bed[3],side);near(sw[2]-.035-bed[2],level==='ground'?.795:.835);
  const door=openingsFor(level).find(o=>o.kind==='surface-slider'&&o.axis==='v');near(door.w,.75);near(door.y,6.6);
 }
 const child=plan.levels.first.filter(c=>c.op==='bed').at(-1).args.slice(0,4),room=rooms.find(r=>r.id==='f-child').box;
 near(child[1]-revision.wardrobe.existing[3],.625);near(6.055-child[3],.6);near(room[2]-child[2],.57);
 assert.ok(openingsFor('first').some(o=>o.kind==='surface-slider'&&o.axis==='h'&&o.x===5&&o.y===6.1));
 const work=rooms.find(r=>r.id==='g-work').box;near(work[3]-8.95,.82);
});
test('R17 area totals use actual envelopes and clear zones without overlap',()=>{
 const d=plan.dimensions;
 near(d.both_floors_m2,6.07*9.77+6.03*9.73);
 near(d.total_including_roof_m2,d.both_floors_m2+2.26*4.16);
 near(d.total_including_roof_sqft,Math.round(d.total_including_roof_m2/.09290304*100)/100);
 assert.ok(!('gross_envelope_sqft_per_floor' in d),'obsolete equal-floor total is withdrawn');
 for(const level of ['ground','first']){
  const actual=rooms.filter(r=>r.level===level&&r.clearAreaM2!==undefined);
  for(let i=0;i<actual.length;i++)for(let j=i+1;j<actual.length;j++)
   for(const a of actual[i].regions??[actual[i].box])for(const b of actual[j].regions??[actual[j].box])
    assert.ok(!overlaps(a,b),`${actual[i].id} double-counts ${actual[j].id}`);
  const sum=actual.reduce((v,r)=>v+r.clearAreaM2,0);near(sum,d.named_clear_zone_totals_m2[level]);
  assert.ok(sum<d.gross_envelope_m2_by_floor[level]);
 }
});

test('R18 fitted storage keeps its footprints and clears beams, windows and doors',()=>{
 assert.deepEqual(plan.dimensions.storage_layout,storage);
 const h=createHouse();h.root.updateMatrixWorld(true,true);
 const planBox=o=>{const b=new Box3().setFromObject(o);return [b.min.x+3,4.85-b.max.z,b.max.x+3,4.85-b.min.z,b.min.y,b.max.y];};
 let loftGross=0;
 for(const unit of storage.units){
  const g=h.levels[unit.level].getObjectByName(unit.label);assert.ok(g);
  const z=LEVELS[unit.level],room=rooms.find(r=>r.id===unit.room).box;
  const boxes=unit.segments.map(s=>s.box).concat(unit.corner?[unit.corner]:[]);
  const area=boxes.reduce((v,b)=>v+(b[2]-b[0])*(b[3]-b[1]),0);
  near(area*(storage.loftTop-storage.mainHeight),unit.grossLoftM3);loftGross+=unit.grossLoftM3;
  g.traverse(o=>{
   if(!o.isMesh)return;const b=planBox(o);
   assert.ok(b[0]>=room[0]-.001&&b[1]>=room[1]-.001&&b[2]<=room[2]+.001&&b[3]<=room[3]+.001,'cabinet remains inside room');
   for(const beam of frameBeams(unit.level)){
    const lo=z+2.85-FRAME.indicativeBeam,hi=z+2.85;
    assert.ok(!(overlaps(b,beam.box)&&Math.min(b[5],hi)-Math.max(b[4],lo)>1e-7),`${unit.id} ${o.name} enters beam`);
   }
   for(const ap of openingsFor(unit.level)){
    const box=ap.box;
    if(!box)continue;
    assert.ok(!(overlaps(b,box)&&Math.min(b[5],z+ap.sill+ap.height)-Math.max(b[4],z+ap.sill)>1e-7),`${unit.id} blocks aperture`);
   }
   if(o.name==='main door'||o.name==='loft door')assert.ok(Math.max(b[2]-b[0],b[3]-b[1])<=.271,'door leaf stays narrow');
   if(o.name==='top / loft shelf')assert.ok(b[5]<=z+2.5+1e-7);
  });
 }
 near(loftGross,storage.capacity.additionalLoftsGrossM3);
 near(plan.dimensions.total_including_roof_sqft,1371.08);
});

test('R18 wardrobe lofts and lift-up bed bases contain actual storage cavities',()=>{
 const h=createHouse();h.root.updateMatrixWorld(true,true);
 let beds=0;
 for(const level of ['ground','first']){
  const z=LEVELS[level];
  for(const unit of storage.units.filter(u=>u.level===level)){
   const g=h.levels[level].getObjectByName(unit.label);
   for(const s of unit.segments){
    const b=s.box,along=s.face==='y1',a=along?(b[0]+(b[2]-b[0])/s.modules/2):(b[1]+(b[3]-b[1])/s.modules/2);
    const point=h.V(along?a:(b[0]+b[2])/2,z+2.3,along?(b[1]+b[3])/2:a);
    g.traverse(o=>{if(o.isMesh)assert.ok(!new Box3().setFromObject(o).containsPoint(point),'loft cavity is not a solid block');});
   }
  }
  h.levels[level].traverse(g=>{
   if(g.name!=='Lift-up storage bed base')return;beds++;
   const b=new Box3().setFromObject(g),point=b.getCenter(new Vector3());
   g.traverse(o=>{if(o.isMesh)assert.ok(!new Box3().setFromObject(o).containsPoint(point),'bed cavity is not a solid block');});
   near(b.max.y-b.min.y,.2);
  });
 }
 assert.equal(beds,3);
 near((2-2*storage.panel)*(1.5-2*storage.panel)*storage.beds.clearHeight,.471548544);
});

test('R18 Bedroom 3 has a continuous right-angle corner and no cosmetic ceiling bands',()=>{
 const unit=storage.units.find(u=>u.id==='bedroom3'),[front,side]=unit.segments;
 assert.equal(unit.cornerAngleDeg,90);assert.equal(front.face,'y1');assert.equal(side.face,'x0');
 near(front.box[2],side.box[0]);near(front.box[3],side.doorRange[0]);near(side.box[3],side.doorRange[1]);
 assert.equal(storage.ceilingInfill,false);
 const h=createHouse();h.root.updateMatrixWorld(true,true);
 for(const unit of storage.units){
  const group=h.levels[unit.level].getObjectByName(unit.label);
  group.traverse(o=>{
   assert.ok(!o.name.includes('cosmetic ceiling infill')&&!o.name.includes('closed corner return'));
   if(o.isMesh)assert.ok(new Box3().setFromObject(o).max.y<=LEVELS[unit.level]+storage.loftTop+1e-7);
  });
 }
 const group=h.levels.first.getObjectByName(unit.label),cornerPoint=h.V(5.28,LEVELS.first+2.3,3.0);
 group.traverse(o=>{if(o.isMesh)assert.ok(!new Box3().setFromObject(o).containsPoint(cornerPoint),'corner has no solid filler or dividing end wall');});
});

test('the front gallery has its small seat, ledge and mirror, clear of both doors',()=>{
 // 23 Dec 2026: owner decision. Photograph 17's sitting area is part of the design, not staging.
 const s=fitout.gallerySeat,g=rooms.find(r=>r.id==='f-gallery').box,z=LEVELS.first,h=createHouse();h.root.updateMatrixWorld(true);
 const find=n=>{const o=h.levels.first.getObjectByName(n);assert.ok(o,n);return planBounds(o);};
 const bench=find('gallery bench'),ledge=find('gallery side ledge'),seat=find('gallery bench cushion'),mirror=find('gallery mirror'),frame=find('gallery mirror frame');find('gallery bench back');
 for(const b of [bench,ledge,seat,mirror,frame])assert.ok(b[0]>=g[0]&&b[1]>=g[1]&&b[3]<=g[2]+1e-5&&b[4]<=g[3]+1e-5,'inside the gallery');
 assert.ok(Math.abs(seat[5]-z-.45)<1e-5,'seat height');assert.ok(mirror[2]>z+s.backTop&&mirror[5]<z+2.1,'mirror above the back, at eye height');
 assert.ok(mirror[0]<frame[0]+1e-5&&Math.abs(frame[3]-bench[3])<1e-5,'glass faces the room, frame on the end wall');
 // Bedroom 3's door, the slider's south half and a 0.80 m way past the ledge stay free.
 const door=openingsFor('first').find(o=>o.kind==='door'&&o.axis==='h'&&o.y>2&&o.y<3),slider=openingsFor('first').find(o=>o.axis==='h'&&o.x>3&&o.y<2);
 assert.ok(ledge[0]>=door.x+door.w+.5);assert.ok(bench[0]>=slider.x+slider.w/2+.8);assert.ok(ledge[1]-g[1]>=.8);
});
test('R18 opens study to stairs, keeps the gallery boundary and fits the tailoring workspace',()=>{
 const strip=storage.study.removedPartition;
 assert.ok(!wallPieces('first').some(p=>overlaps(p.box,[strip[0],strip[1],3.07,strip[3]])),'study/stair partition is absent at every height');
 assert.ok(wallPieces('ground').some(p=>overlaps(p.box,strip)),'ground kitchen wall retained');
 assert.ok(wallPieces('first').some(p=>overlaps(p.box,[3.07,.3,3.25,1.2])),'gallery/balcony boundary retained');
 assert.ok(!openingsFor('first').some(o=>o.x===.95&&o.y===2.15),'obsolete doorway removed with wall');
 const study=rooms.find(r=>r.id==='f-study').box;near(study[3],2.3);near(study[3]-study[1],2.12);
 near(plan.dimensions.room_clear_areas_m2['f-study'],Math.round(2.92*2.12*1e6)/1e6);
 const linen=storage.units.find(u=>u.id==='linen').segments[0].box;
 for(const table of storage.study.tables){
  assert.ok(!overlaps(table.box,linen));
  for(const route of [strip,revision.stairPassage.passage.clearBox,[3.07,1.38,3.25,2.15]])assert.ok(!overlaps(table.box,route),'workbench keeps routes clear');
 }
 assert.ok(!overlaps(linen,[.6,2.15,.6+storage.study.clearStairConnectionM,2.3]),'cabinet keeps a 2470 mm clear stair connection beside the west edge');
 const h=createHouse();let machines=0;h.levels.first.traverse(o=>{if(o.name==='Sewing machine')machines++});assert.equal(machines,3);
 near((storage.study.chairs[2][0]-.225)-(storage.study.chairs[0][0]+.225),storage.study.workingAisleM);
 assert.ok(frameBeams('first').some(b=>overlaps(b.box,strip)),'existing cross beam remains');
 near(plan.dimensions.total_including_roof_sqft,1371.08);
});


test('stair landing support meshes leave both bedroom entrances clear',()=>{
 const h=createHouse();h.root.updateMatrixWorld(true,true);
 for(const level of ['ground','first']){
  const group=h.levels[level].getObjectByName('Landing beam and trimmer zones (indicative)');
  assert.ok(group);
  const doors=openingsFor(level).filter(o=>['door','slider','surface-slider'].includes(o.kind));
  for(const mesh of group.children){
   const b=new Box3().setFromObject(mesh);
   const footprint=[b.min.x+3,4.85-b.max.z,b.max.x+3,4.85-b.min.z];
   for(const door of doors){
    const heightOverlap=Math.min(b.max.y,LEVELS[level]+door.sill+door.height)-Math.max(b.min.y,LEVELS[level]+door.sill)>1e-6;
    assert.ok(!heightOverlap||!overlaps(footprint,door.box),`${level} stair support blocks door at ${door.x},${door.y}`);
   }
  }
  const entrance=openingsFor(level).find(o=>o.kind==='door'&&o.axis==='h'&&Math.abs(o.y-6.1)<eps);
  assert.ok(entrance);assert.ok(stairBeamZones(level)[0].box[2]<=entrance.box[0]);
 }
 assert.equal(plan.dimensions.total_including_roof_sqft,1371.08);
});


test('R19 opens the upper stair side, retains structure and guards the actual drop',()=>{
 const cfg=revision.stairPassage,opening=openingsFor('first').find(o=>o.kind==='opening'&&sameBox(o.box,cfg.opening.box));
 assert.ok(opening);near(opening.height,2.55);
 const walls=wallPieces('first').filter(w=>overlaps(w.box,cfg.opening.box));
 assert.ok(walls.length);assert.ok(walls.every(w=>w.bottom>=2.55-eps&&w.top===2.85));
 assert.ok(wallPieces('ground').some(w=>overlaps(w.box,[2.05,2.3,2.2,2.35])),'ground entry jamb unchanged');
 const h=createHouse();h.root.updateMatrixWorld(true,true);const guards=h.levels.first.getObjectByName('R19 open stair passage guards');assert.ok(guards);
 const low=guards.getObjectByName('Level passage drop-edge guard'),high=guards.getObjectByName('First-to-roof outer flight guard');assert.ok(low&&high);
 const b=new Box3().setFromObject(low);near(cfg.guards.floorEdge.y[0],4.2);near(cfg.guards.floorEdge.y[1],6.1);
 assert.ok(b.min.x+3>2.05&&b.max.x+3<cfg.passage.clearBox[0],'guard fits former wall band and preserves passage');
 assert.ok(b.max.y-LEVELS.first>1.1-.001);
 for(const group of [low,high]){
  const bars=group.children.filter(o=>o.name==='Vertical guard baluster');assert.ok(bars.length>=(group===low?16:11));
  const centres=bars.map(o=>o.position.z).sort((a,b)=>a-b);
  for(let i=1;i<centres.length;i++)assert.ok(centres[i]-centres[i-1]-cfg.guards.balusterDiameter<.1);
 }
 isUpperStair();
 roofRoomKeepsItsInside();
 assert.ok(frameTrimmers().some(t=>t.id==='stair-arrival-first'),'roof-arrival trimmer retained');
 near(cfg.passage.clearBox[2]-cfg.passage.clearBox[0],.9);near(plan.dimensions.total_including_roof_sqft,1371.08);
 assert.deepEqual(plan.dimensions.first_stair_passage_opening,cfg);
});


test('R20 fit-out is published once and shared by drawings and model',()=>{
 assert.deepEqual(plan.dimensions.fitout_layout,fitout);assert.equal(fitout.revision,'R20');
 near(plan.dimensions.total_including_roof_sqft,1371.08);
 // Images may not change the architecture: walls, openings and rooms are unchanged on every level.
 for(const level of ['ground','first','roof'])assert.ok(openingsFor(level).length>0);
 const kitchen=rooms.find(r=>r.id==='g-kitchen').box,k=fitout.kitchen;
 for(const b of [...k.uppers.boxes,...k.lofts.boxes,k.pantry.box,k.fridgeHousing.box])
  assert.ok(b[0]>=kitchen[0]-eps&&b[1]>=kitchen[1]-eps&&b[2]<=kitchen[2]+eps&&b[3]<=kitchen[3]+eps,'kitchen joinery stays in the room');
 assert.ok(k.lofts.top<=2.85-FRAME.indicativeBeam+eps,'lofts stay below the indicative beam soffit');
 const window=openingsFor('ground').find(o=>o.axis==='h'&&o.y===0);near(window.sill+window.height,k.lofts.bottom);
 near(.70-k.pantry.box[2],.2);near(kitchen[3]-.82,k.aisleM);
});

test('R20 dining, living and terrace layouts keep their routes and supports',()=>{
 const d=fitout.dining,living=plan.dimensions.room_boxes_m['g-living'];
 for(const b of [d.table,d.bench])assert.ok(b[0]>=living[0]&&b[2]<=living[2]&&b[3]<=6.1,'dining set inside living');
 near(6.1-d.table[3],d.clearToRearRouteM);
 // 15 Dec 2026: six every day on two 1.50 m benches (0.50 m a seat), and the front-door route widens.
 assert.equal(d.seats,6);near(d.table[3]-d.table[1],1.5);near(d.table[2]-d.table[0],.8);
 for(const b of [d.bench,d.roomBench])assert.ok(b[3]-b[1]>=3*.5-1e-9,'each bench seats three at 0.50 m');
 assert.ok(d.roomBench[0]-living[0]>=.95-1e-9&&d.roomBench[2]<=d.table[0]+1e-9,'room-side bench keeps 0.95 m for the front-door route');
 const diningZone=[d.roomBench[0],d.table[1],d.bench[2],d.table[3]];
 assert.ok(!plan.levels.ground.some(c=>c.op==='chair'&&c.args[0]>=diningZone[0]&&c.args[0]<=diningZone[2]&&c.args[1]>=diningZone[1]&&c.args[1]<=diningZone[3]),'no leftover dining chairs drawn');
 const h0=createHouse();h0.root.updateMatrixWorld(true,true);
 for(const name of ['dining window bench','dining room-side bench'])assert.ok(h0.levels.ground.getObjectByName(name),`${name} modelled`);
 const globe=h0.levels.ground.getObjectByName('cane globe pendant');assert.ok(globe,'cane globe pendant modelled');
 const gb=new Box3().setFromObject(globe);
 near(Math.round((gb.min.y-LEVELS.ground-d.tableTop)*1000)/1000,d.pendant.bottomAboveTable);
 near(Math.round((gb.max.x-gb.min.x)*1000)/1000,d.pendant.diameter);
 assert.ok(gb.max.y<LEVELS.ground+2.85,'pendant hangs below the ceiling');
 // Corner sofa replaces the straight sofa and the NE prayer niche.
 const sofa=fitout.living.sofa,front=openingsFor('ground').find(o=>o.kind==='window'&&o.axis==='h'&&o.y<=1.2&&o.x>4),door=openingsFor('ground').find(o=>o.kind==='door'&&o.y===1.2);
 for(const b of [sofa.main,sofa.chaise,sofa.back])assert.ok(b[0]>=living[0]-1e-9&&b[1]>=living[1]-1e-9&&b[2]<=living[2]+1e-9,'sofa inside living');
 assert.ok(sofa.cushionTop<front.sill,'chaise stays below the front window sill');
 assert.ok(sofa.back[0]>=front.x+front.w,'sofa back clears the front window');
 assert.ok(sofa.chaise[0]>door.x+door.w,'chaise clears the front-door opening');
 const ct=fitout.living.coffeeTable;assert.ok(ct.centre[1]-ct.radius-sofa.chaise[3]>=.3,'coffee table clear of chaise');
 assert.ok(!plan.levels.ground.some(c=>c.op==='text'&&/PRAYER/.test(c.args[2])),'prayer niche removed from plan');
 const t=fitout.terrace,p=t.pergola.box,s=t.pergola.post;
 for(const [x,y] of [[p[0],p[1]],[p[0],p[3]-s],[p[2]-s,p[1]],[p[2]-s,p[3]-s]])
  assert.ok(frameColumns().some(c=>overlaps([x,y,x+s,y+s],c.box)),'pergola post stands over a column zone');
 assert.ok(t.planters.every(([x,y,r])=>![[p[0],p[1]],[p[0],p[3]-s],[p[2]-s,p[1]],[p[2]-s,p[3]-s]].some(([a,b])=>overlaps([x-r,y-r,x+r,y+r],[a,b,a+s,b+s]))),'planters clear the posts');
 const h=createHouse();h.root.updateMatrixWorld(true,true);
 assert.ok(h.levels.roof.getObjectByName('R20 terrace pergola, bench and planters'));
 assert.equal(t.pergola.phase,'later');
 // 18 Dec 2026: the bench is an L on the tank screen and the rear parapet; its guard has its own test.
});

test('R20 drying-balcony screen, under-stair basin and joinery lighting',()=>{
 // The span between the C5 cross-wall line and the C6 corner pier; the pier itself stays solid.
 const s=fitout.rearScreen.box,span=[s[0],8.6,s[2],9.5];
 assert.ok(wallPieces('ground').some(w=>overlaps(w.box,span)),'ground privacy wall retained');
 assert.ok(!wallPieces('first').some(w=>overlaps(w.box,span)),'first-floor solid wall replaced by louvres');
 const h=createHouse();h.root.updateMatrixWorld(true,true);
 const screen=h.levels.first.getObjectByName('R20 north drying-balcony louvre screen');assert.ok(screen);
 assert.ok(screen.children.filter(o=>o.name==='vertical louvre blade').length>10);
 const fin=revision.wash.finish;
 assert.ok(!fin.mirrorHalo&&!fin.downlight&&!fin.towelRing,'backlit mirror, downlight and ring removed');
 assert.ok(fin.sconce.z[1]<12*R-STAIR_STRUCTURE.landingSlab-STAIR_STRUCTURE.finish,'sconce stays under the landing soffit');
 near(fin.mirrorFrame.z[0],revision.wash.mirror.z[0]);near(fin.mirrorFrame.z[1],revision.wash.mirror.z[1]);
 assert.ok(fin.bowl.z[1]<=fin.vanity.counter[0]+eps,'basin sits under the counter');
 assert.equal(revision.tv.lighting.panelTop,undefined);
 const niche=fitout.bathrooms.niche,vent=openingsFor('ground').find(o=>o.kind==='obscured'&&o.axis==='h'&&o.y>=8.2);
 assert.ok(niche.bottom+niche.height<vent.sill,'shower niche stays below the ensuite window');
 let glow=0;h.levels.ground.getObjectByName('R14 fitted TV joinery under the lower flight').traverse(o=>{if(o.isMesh&&o.material===h.materials.glow)glow++});
 assert.equal(glow,1,'only the plinth strip remains lit');
});

test('R20 cubby clears the screen and every sofa seat sees the whole picture',()=>{
 const t=revision.tv,s=t.screen,fit=fitout.living.sofa;
 near(s.diagonalInches,43);assert.ok(t.endBay,'end-bay shelves retained');
 assert.ok(s.mount.stowedFace_x<=t.faceX,'stowed screen stays inside the joinery face');
 assert.ok(s.box[1]-t.shelves[0].y[1]>=.15,'cubby sits clear of the screen');
 const h=createHouse();h.root.updateMatrixWorld(true,true);
 const meshes=[];h.levels.ground.traverse(o=>{if(o.isMesh&&o.visible&&!o.material?.transparent)meshes.push(o)});
 const z=LEVELS.ground,headX=fit.back[0]-.17,eye=1.10;
 const seats=[fit.arm[1]-.25,(fit.main[1]+fit.arm[1])/2,fit.main[1]+.25,(fit.chaise[1]+fit.chaise[3])/2];
 for(const y of seats)for(const [cy,cz] of [[s.box[1],s.bottom],[s.box[3],s.bottom],[s.box[1],s.top],[s.box[3],s.top]]){
  const from=h.V(headX,z+eye,y),to=h.V(s.box[2]+.002,z+cz,cy),dir=to.clone().sub(from),L=dir.length();
  const hit=new Raycaster(from,dir.normalize(),0,L-.01).intersectObjects(meshes,false);
  assert.equal(hit.length,0,`seat y=${y} cannot see screen corner ${cy},${cz}: ${hit[0]?.object.name||hit[0]?.object.parent?.name}`);
 }
});

test('no furniture or fitted joinery stands in front of any window',()=>{
 // 7 Nov 2026, after the R18 wardrobes were found covering the first 0.50 m of both bedroom side
 // windows. Anything rising above a window's sill within the clear zone of its wall face fails.
 // 24 Dec 2026: both interior layouts are checked.
 const zone=fitout.windows.clearZone;for(const layout of [null,NEW_LAYOUT]){const h=createHouse({layout});h.root.updateMatrixWorld(true,true);
 // Deliberate, reviewed exceptions only. Each must name its reason.
 const allowed=[{level:'ground',name:/^hood /,kind:'window',why:'chimney hood over the hob hangs in front of the kitchen window by design; the sliding sash beside it stays operable'},
  {level:null,name:/^shower (riser|arm|head)$/,kind:'obscured',why:'shower fittings under a high obscured ensuite vent: a standard wet-room arrangement; frame and sill to be waterproofed'}];
 const problems=[];
 for(const level of Object.keys(LEVELS)){
  const z=LEVELS[level],furniture=h.furnitureGroups.find(f=>f.parent===h.levels[level]);
  for(const o of openingsFor(level,layout).filter(o=>['window','obscured'].includes(o.kind))){
   const b=o.box,area=o.axis==='h'?[b[0],b[1]-zone,b[2],b[3]+zone]:[b[0]-zone,b[1],b[2]+zone,b[3]];
   furniture.traverse(m=>{
    if(!m.isMesh||m.material?.transparent)return;
    const bb=new Box3().setFromObject(m),fp=[bb.min.x+3,4.85-bb.max.z,bb.max.x+3,4.85-bb.min.z];
    const plan=overlaps(fp,area),tall=Math.min(bb.max.y,z+o.sill+o.height)-Math.max(bb.min.y,z+o.sill)>.01;
    if(!plan||!tall)return;
    if(allowed.some(a=>(a.level===null||a.level===level)&&a.kind===o.kind&&a.name.test(m.name)))return;
    problems.push(`${level} window at ${o.x},${o.y}: ${m.name||m.parent?.name||'mesh'}`);
   });
  }
 }
 assert.deepEqual(problems,[]);}
 const h=createHouse();h.root.updateMatrixWorld(true,true);
 // The bedroom side windows now start clear of their wardrobes.
 for(const id of ['bedroom1','bedroom2']){
  const ward=storage.units.find(u=>u.id===id).segments[0].box,level=storage.units.find(u=>u.id===id).level;
  // 7 Nov 2026: no window on the wardrobe wall; the bedroom's tall window is on the rear wall.
  assert.ok(!openingsFor(level).some(o=>o.kind==='window'&&o.axis==='v'&&o.x<0&&o.y<ward[3]+.3&&o.y+o.w>ward[1]),`${id} has no window beside its wardrobe`);
  const tall=openingsFor(level).find(o=>o.kind==='window'&&o.axis==='h'&&o.y>9);near(tall.w,1.5);near(tall.sill,.3);
 }
 // The pelmets sit above the window heads and never run into a wardrobe.
 const pelmets=[];for(const level of ['ground','first'])h.levels[level].traverse(m=>{if(/^pelmet /.test(m.name))pelmets.push(m.name.slice(7));});
 assert.deepEqual(pelmets.sort(),['f-child','f-master','g-bed','g-living','g-living'],'one pelmet per bedroom window, two in living/dining');
});

test('every 1.50 m tall window is a three-panel slider in the model, as in the drawings',()=>{
 const h=createHouse();h.root.updateMatrixWorld(true,true);
 const tall=[];for(const level of ['ground','first'])for(const o of openingsFor(level).filter(o=>o.kind==='window'&&Math.abs(o.w-fitout.windows.tall.width)<eps))tall.push([level,o]);
 assert.equal(tall.length,5,'bedroom 1, master, bedroom 3, study and living/dining');
 for(const [level,o] of tall){
  let n=0;h.levels[level].traverse(m=>{if(m.name!=='window mullion')return;const b=new Box3().setFromObject(m),fp=[b.min.x+3,4.85-b.max.z,b.max.x+3,4.85-b.min.z];if(overlaps(fp,o.box))n++;});
  assert.equal(n,fitout.windows.tall.panels-1,`${level} window at ${o.x},${o.y} has ${n+1} panels`);
 }
});

test('master balcony door opens outward and its leaf sweeps only the drying balcony',()=>{
 const d=openingsFor('first').find(o=>o.kind==='door'&&o.axis==='v'&&o.x===3.07&&o.y===8.6);
 assert.ok(d);assert.equal(d.swing,1);assert.equal(d.hinge,'hi');
 const sweep=[d.x+d.t,d.y,d.x+d.t+d.w,d.y+d.w],balcony=plan.dimensions.room_boxes_m['f-drying'],master=plan.dimensions.room_boxes_m['f-master'];
 assert.ok(sweep[0]>=balcony[0]-eps&&sweep[2]<=balcony[2]&&sweep[1]>=balcony[1]&&sweep[3]<=balcony[3],'swing stays on the balcony');
 assert.ok(!overlaps(sweep,master),'no leaf sweeps the master bedroom floor');
 assert.ok(sweep[2]<fitout.rearScreen.box[0],'clear of the louvre screen');
});

test('the cane shelf divider hides the diners, keeps the TV in view and leaves the ways open',()=>{
 // 23 Dec 2026: owner decision. It replaces the slatted screen, which left about 65% of the diners in plain view.
 const dv=fitout.living.divider,[x0,y0,x1,y1]=dv.box,d=fitout.dining,sf=fitout.living.sofa,ct=fitout.living.coffeeTable;
 assert.ok(y1<d.table[1]&&y1<d.roomBench[1]&&y0>sf.arm[3],'between sofa arm and table');
 assert.ok(x0>=d.roomBench[0],'clear of the walkway beside the room-side bench');near(x1,plan.dimensions.room_boxes_m['g-living'][2]);
 const north=openingsFor('ground').find(o=>o.axis==='v'&&o.x>5&&o.kind==='window');assert.ok(y1<north.y,'beside the window, not in front of it');
 assert.ok(dv.height<=2.85-.7,'open above');near(dv.shelves.at(-1)+dv.board,dv.height);
 // Doors: only where the sofa does not stand in front, and an open leaf misses the coffee table.
 const doors=dv.base.doors,leaf=(doors.to-doors.from)/doors.count;assert.ok(doors.to<=sf.arm[0]);
 assert.ok(y0-doors.thickness-leaf>ct.centre[1]+ct.radius,'doors open clear of the coffee table');
 assert.ok(dv.cane.length<=8,'at least four openings stay open, so it does not read as a wall');
 const h=createHouse();h.root.updateMatrixWorld(true);const g=h.root.getObjectByName('Living/dining cane shelf divider');assert.ok(g&&!h.root.getObjectByName('Living/dining slatted screen'));
 const z=LEVELS.ground,ray=new Raycaster(),blocked=(e,t)=>{const a=h.V(e[0],z+e[1],e[2]),b=h.V(t[0],z+t[1],t[2]).sub(a),L=b.length();ray.set(a,b.normalize());ray.far=L-.02;return ray.intersectObject(g,true).length>0;};
 // Six seated diners, head to table, seen from three seated places.
 const diners=[],tv=[];for(const x of [4.38,5.47])for(const y of [4.05,4.5,4.95])for(const dx of [-.16,-.08,0,.08,.16])for(const u of [.8,.9,1,1.1,1.2,1.27])if(u<1.05||Math.abs(dx)<.1)diners.push([x,u,y+dx]);
 const s=revision.tv.screen;for(const y of [s.box[1],s.center,s.box[3]])for(const u of [s.bottom,s.centerHeight,s.top])tv.push([s.box[2]+.01,u,y]);
 for(const [name,eye,most] of [['end seat',[5.45,1.10,3.1],.15],['middle seat',[5.45,1.10,2.43],.15],['chaise',[4.7,1.12,1.65],.15]]){
  const seen=diners.filter(t=>!blocked(eye,t)).length/diners.length;assert.ok(seen<=most,`${name} sees ${Math.round(seen*100)}% of the diners`);
  assert.ok(tv.every(t=>!blocked(eye,t)),`${name} sees the whole TV`);}
});
test('stair windows are clear of the flights, stacked and hooded',()=>{
 // 15 Dec 2026: no tread or landing beside a stair window may rise above its sill.
 const wins={};
 for(const level of ['ground','first']){
  const w=openingsFor(level).find(o=>o.kind==='window'&&o.axis==='v'&&o.x<0);wins[level]=w;
  for(const t of stairTreads(level).filter(t=>t.box[0]<.2&&t.box[1]<w.y+w.w&&t.box[3]>w.y))
   assert.ok(t.height<=w.sill+eps,`${level} tread ${t.box} at +${t.height.toFixed(2)} crosses the +${w.sill} sill`);
  const col=frameColumns().find(c=>c.id==='A3');assert.ok(w.y>=col.box[3]+.049,'window clears column A3');
 }
 near(wins.ground.y,wins.first.y);near(wins.ground.w,wins.first.w);
 const h=createHouse();
 for(const level of ['ground','first']){let n=0;h.levels[level].traverse(o=>{if(o.name==='window hood')n++;});assert.equal(n,2,`${level} has a stair-window hood and a north hood`);}
});
test('the tall north windows have hoods',()=>{
 // 23 Dec 2026: owner decision. The same hood as the south side, clear of anyone on the north path.
 const hd=fitout.exterior.windowHoods,h=createHouse();h.root.updateMatrixWorld(true);
 for(const level of ['ground','first']){
  const w=openingsFor(level).find(o=>o.kind==='window'&&o.axis==='v'&&o.x>5),found=[];
  h.levels[level].traverse(o=>{if(/^window hood/.test(o.name)){const b=planBounds(o);if(b[0]>5)found.push([o.name,b]);}});
  assert.equal(found.length,3,`${level}: one hood and two cheeks`);
  const b=found.find(([n])=>n==='window hood')[1];
  [w.x+w.t,w.y-hd.overhang,w.x+w.t+hd.projection,w.y+w.w+hd.overhang].forEach((v,i)=>assert.ok(Math.abs([b[0],b[1],b[3],b[4]][i]-v)<1e-5,`${level} hood edge ${i}`));
  for(const [,c] of found)assert.ok(c[2]>=2.2,'head clearance over the north path');
 }
});
test('every ensuite has a matched high vent and an exhaust fan',()=>{
 // 15 Dec 2026: Ensuite 1's window matches the first-floor vents and sits under Ensuite 2's.
 const g=openingsFor('ground').find(o=>o.kind==='obscured'&&o.axis==='h'),f=openingsFor('first').find(o=>o.kind==='obscured'&&o.axis==='h'&&Math.abs(o.x-g.x)<eps);
 assert.ok(f,'ground vent stacks under a first-floor vent');near(g.w,f.w);near(g.sill,f.sill);near(g.height,f.height);
 const h=createHouse(),ef=fitout.bathrooms.exhaustFans;
 assert.deepEqual(ef.units.map(u=>u.room).sort(),['f-bath2','f-bath3','g-bath']);
 for(const u of ef.units){
  const fan=h.levels[u.level].getObjectByName(`${u.room} exhaust fan`);assert.ok(fan,`${u.room} fan modelled`);
  const room=rooms.find(r=>r.id===u.room).box,b=new Box3().setFromObject(fan.getObjectByName('exhaust fan housing'));
  const fp=[b.min.x+3,4.85-b.max.z,b.max.x+3,4.85-b.min.z];
  assert.ok(fp[0]>=room[0]-.2&&fp[2]<=room[2]+.2&&fp[1]>=room[1]-.2&&fp[3]<=room[3]+.2,`${u.room} fan is on its own room's wall`);
 }
});

// 17 Dec 2026: the user asked for the curved charcoal frames to project as sunshades, the rear one
// like the front, and for a small canopy over the rear work area in place of black posts and beam.
test('charcoal frames project 0.60 m as sunshades and stay clear of the entrance steps',()=>{
 const fr=fitout.exterior.facadeFrames,ext={ground:'groundFront',first:'firstFront',rear:'firstRear'};
 // Mesh positions are float32, and the extents are published to 0.1 mm.
 const close=(a,b,t)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
 for(const l of ['ground','first','rear']){
  const p=facadeProfiles[l],m=facadeBand(l,new MeshBasicMaterial()),{wall,outer}=bandPlanY(l);
  near(p.depth,fr.projection);near(Math.abs(outer-wall),fr.projection);
  m.updateMatrixWorld(true);const b=new Box3().setFromObject(m);
  // World z = 4.85 - plan y: front frames run from the front face outward, the rear one into the garden.
  if(p.face==='front'){close(4.85-b.max.z,-fr.projection,1e-6);close(4.85-b.min.z,0,1e-6);}
  else{close(4.85-b.min.z,ENVELOPE.first[3]+fr.projection,1e-6);assert.ok(4.85-b.max.z<ENVELOPE.first[3],'built into the rear wall');}
  // The drawings read these x extents for their dashed outlines.
  const xs=bandOutline(l).map(v=>v.x);close(Math.min(...xs),fr.planExtents[ext[l]][0],2e-4);close(Math.max(...xs),fr.planExtents[ext[l]][1],2e-4);
 }
 // Nothing of the ground frame below head height may stand over the entrance steps (x 3.25-5.65).
 for(const v of bandOutline('ground'))if(v.y<2.5)assert.ok(v.x<3.25||v.x>5.65,`frame at x ${v.x.toFixed(3)}, +${v.y.toFixed(2)} m over the steps`);
 // One rear frame mesh, no leftover boxes or tubes from the flat version.
 const h=createHouse(),rear=[];h.root.traverse(o=>{if(o.name==='rear-reference-charcoal-band')rear.push(o);});assert.equal(rear.length,1);
});

test('a slim canopy covers the rear work area and its steps, with no posts',()=>{
 const c=fitout.exterior.workCanopy,[x0,y0,x1,y1]=c.box,h=createHouse();h.root.updateMatrixWorld(true,true);
 const canopy=h.levels.ground.getObjectByName('rear work canopy');assert.ok(canopy,'canopy is modelled');
 const b=new Box3().setFromObject(canopy),z=LEVELS.ground;
 assert.ok(Math.abs(b.max.y-(z+c.top))<1e-6&&Math.abs(b.min.y-(z+c.top-c.thickness))<1e-6,'canopy height');
 // Covers the three back steps (x 4.60-5.70, nosing at y = 9.70 + 3 x 0.28) and stays inside the north face.
 assert.ok(x0<=4.6&&x1>=5.7&&y1>=9.70+3*.28,'covers the steps');assert.ok(x1<=ENVELOPE.ground[2],'clear of the north path');
 near(y0,ENVELOPE.ground[3]);near(y1-y0,.8);
 // Head height under the drip edge, above the work floor and the top step.
 assert.ok(c.top-c.thickness-c.drip.height>=2.2);
 // Nothing stands under it between the rear face and its edge: it is a cantilever.
 const under=[];h.root.traverse(o=>{if(!o.isMesh||o===canopy||/canopy/.test(o.name))return;const m=new Box3().setFromObject(o);
  const fp=[m.min.x+3,4.85-m.max.z,m.max.x+3,4.85-m.min.z];
  if(fp[0]<x1&&fp[2]>x0&&fp[1]>y0+.03&&fp[1]<y1&&m.max.y>z+.5&&m.min.y<b.min.y-.01)under.push(o.name||o.parent?.name||'mesh');});
 assert.deepEqual(under,[],'no posts under the canopy');
});

test('a wall closes the opening above the rear work canopy',()=>{
 // 23 Dec 2026: owner decision, against wind-driven rain. It runs jamb to jamb, canopy to slab, flush with the rear face.
 const c=fitout.exterior.workCanopy,z=LEVELS.ground,h=createHouse();h.root.updateMatrixWorld(true);
 const w=h.levels.ground.getObjectByName('rear work canopy wall above');assert.ok(w,'wall is modelled');const b=planBounds(w);
 [3.25,ENVELOPE.ground[3]-.22,z+c.top-c.thickness,5.78,ENVELOPE.ground[3],z+2.85].forEach((v,i)=>assert.ok(Math.abs(b[i]-v)<1e-5,`edge ${i}: ${b[i]} != ${v}`));
 assert.ok(b[2]-z>=2.2,'head clearance under it');
 // Rays straight in from the garden above the canopy all stop at the wall, right across the opening.
 for(const x of [3.27,3.8,4.5,5.2,5.76])for(const up of [2.42,2.6,2.83]){const ray=new Raycaster(h.V(x,z+up,11),new Vector3(0,0,1),0,3),hit=ray.intersectObject(w)[0];assert.ok(hit,`open at x ${x}, +${up}`);}
});

// 17 Dec 2026: the user found see-through slots beside the projecting frames and open sides at the
// sit-out and balcony; the frame ends now meet the house faces and both north sides are closed.
test('projecting frames close the corners and the front outdoor rooms have closed north sides',()=>{
 const fr=fitout.exterior.facadeFrames,xs=l=>bandOutline(l).map(v=>v.x);
 // 18 Dec 2026: the ground frame's south leg stands straight under the first-floor frame's drop,
 // on charcoal wall, as in photographs 19 and 21; its north leg stays flush with the north face.
 near(Math.min(...xs('ground')),Math.min(...xs('first')));near(Math.max(...xs('ground')),ENVELOPE.ground[2]);
 near(fr.planExtents.groundFront[0],Math.min(...xs('ground')));
 // The front's south half is finished to the corner and to the balcony edge: no white strips.
 const ff=fitout.exterior.facadeFinish;near(ff.groundCharcoal[0],ENVELOPE.ground[0]);near(ff.firstCharcoal[0],ENVELOPE.first[0]);
 // Ground oak sits only inside the frame's opening, so charcoal shows outside its rounded corners.
 near(ff.groundCharcoal[1],3.25);near(ff.groundOak[0],Math.min(...xs('ground'))+.145);near(ff.groundOak[1],3.25);
 near(.45+ff.groundOakHeights[1],Math.max(...bandOutline('ground').map(v=>v.y))-.145);near(ff.firstCharcoal[1],3.25);assert.ok(3.45+ff.firstBottom-(.45+ff.groundTop)<=.101,'only a slim white line between the floors');
 // 18 Dec 2026, owner review of photographs 20 and 22: the rear frame is as slim as the front ones
 // (it was 0.21 m thick) and its south leg is set in from the corner, with oak running past it.
 // 19 Dec 2026: the owner wants the plans and model the same as the accepted rear photographs, so the
 // rear band is 0.20 m; the front frames stay 0.145 m.
 assert.equal(facadeProfiles.rear.width,.2);assert.equal(facadeProfiles.ground.width,facadeProfiles.first.width);
 const inset=Math.min(...xs('rear'))-ENVELOPE.first[0];assert.ok(Math.abs(inset-.15)<1e-6,'rear south leg 0.15 m in from the corner');
 const tallRear=openingsFor('first').find(o=>o.kind==='window'&&o.axis==='h'&&o.y>9);assert.ok(tallRear.x-(Math.min(...xs('rear'))+facadeProfiles.rear.width)>=.165,"leg clear of the master's window");
 // The oak strip runs from the first-floor frame's north leg to the north face, flat on the wall:
 // the owner rejected a frame-deep oak return the same day, as photograph 19 shows a flat strip.
 const r=fr.corners.oakStrip.box;assert.ok(Math.abs(r[0]-Math.max(...xs('first')))<2e-4);near(r[2],ENVELOPE.first[2]);assert.ok(r[3]-r[1]<.01&&r[1]>-.01,'oak strip lies flat on the wall');
 const h=createHouse();h.root.updateMatrixWorld(true,true);
 // 18 Dec 2026: the rear oak panel lies on the actual first-floor rear face (it had been buried at
 // y = 9.70 inside the R8 wall), and front and rear windows have charcoal outer reveals, so no white
 // wall edge shows around them (photos 19, 20, 22).
 const rearOak=[];h.levels.first.traverse(o=>{if(o.isMesh&&o.material===h.materials.wood){const b=new Box3().setFromObject(o);if(Math.abs((4.85-b.max.z)-ENVELOPE.first[3])<.002&&b.max.y-b.min.y>.3)rearOak.push(b);}});
 assert.ok(rearOak.length>=3,'rear oak panel on the rear face');
 assert.ok(rearOak.some(b=>Math.abs(b.min.x+3-ENVELOPE.first[0])<.002)&&rearOak.some(b=>Math.abs(b.max.x+3-3.25)<.002),'rear oak runs from the south corner to the drying balcony');
 const bandTop=Math.max(...bandOutline('rear').map(v=>v.y));assert.ok(rearOak.some(b=>Math.abs(b.max.y-bandTop)<1e-3&&Math.abs(b.min.x+3-ENVELOPE.first[0])<.002),'oak reaches the frame top, so no white strip shows under the band');
 // The drying balcony has a full oak ceiling that the louvre screen meets: no gap above the screen.
 const so=fitout.exterior.rearBalconySoffit,ceil=new Box3().setFromObject(h.levels.first.getObjectByName('rear balcony oak ceiling'));
 near(fitout.rearScreen.top,so.bottom);assert.ok(Math.abs(ceil.min.y-(3.45+so.bottom))<1e-6&&Math.abs(ceil.max.y-6.30)<1e-6);assert.ok(so.box[2]>=fitout.rearScreen.box[0]-1e-6);
 assert.ok(3.45+so.bottom<=bandTop-facadeProfiles.rear.width,'ceiling no higher than the frame underside');
 // Owner comparison with the October picture: the north end is a short curl, not a hanging block, and
 // the oak runs on under the frame to just behind its front face.
 const tip=facadeProfiles.rear;assert.equal(tip.segments[0][0],'C','no straight drop at the north end');
 assert.ok(bandTop-tip.start[1]<=.33,'curl is at most 0.33 m deep');
 const u=so.underFrame,lining=h.levels.first.getObjectByName('oak under rear frame');assert.ok(lining,'oak under the frame');
 assert.ok(Math.abs(3.45+so.bottom+u.thickness-(bandTop-tip.width))<1e-6,'lining touches the frame underside');
 assert.ok(u.box[2]<=tip.segments[0][5]&&bandPlanY('rear').outer-u.box[3]>=.02,'lining stays on the flat part, behind the front face');
 const fs=fitout.exterior.frontBalconySoffit,fc=new Box3().setFromObject(h.levels.first.getObjectByName('front balcony oak ceiling'));
 near(fs.box[2],fr.corners.balconyPier.box[0]);assert.ok(Math.abs(fc.min.y-(3.45+fs.bottom))<1e-6&&3.45+fs.bottom<=Math.max(...bandOutline('first').map(v=>v.y))-.145,'front ceiling meets the frame underside');
 for(const l of ['ground','first']){let n=0;h.levels[l].traverse(o=>{if(o.name==='window outer reveal')n++;});assert.ok(n>=8,`${l} front and rear windows have charcoal outer reveals`);}
 // Sit-out: a charcoal perforated screen from the corner pier to the north wall, with its holes.
 const s=fitout.exterior.sitoutScreen,j=h.levels.ground.getObjectByName('sit-out jaali screen');assert.ok(j,'jaali modelled');
 const b=new Box3().setFromObject(j),close=(a,c)=>assert.ok(Math.abs(a-c)<1e-6,`${a} != ${c}`);
 // 23 Dec 2026: its sit-out face is 3 mm proud, level with the charcoal render on the corner pier and the frame leg.
 close(b.min.x+3,s.box[0]-.003);close(b.max.x+3,s.box[2]);close(4.85-b.max.z,s.box[1]);close(4.85-b.min.z,s.box[3]);
 assert.equal(j.geometry.parameters.shapes.holes.length,s.holes.length);
 const pier=wallPieces('ground').some(w=>w.box[0]<=s.box[0]+1e-6&&w.box[2]>=s.box[2]-1e-6&&w.box[1]<=1e-6&&w.box[3]>=s.box[1]-1e-6);assert.ok(pier,'corner pier meets the screen');
 const north=wallPieces('ground').some(w=>Math.abs(w.box[1]-s.box[3])<1e-6&&w.box[0]<=s.box[0]+1e-6);assert.ok(north,'north wall meets the screen');
 // Balcony: a full-height wall closes its north end; no glass side rail is left there.
 // 17 Dec 2026, third pass: that end is a 0.40 m oak-faced pier, as in photograph 19, and the frame's
 // north leg, the flat oak strip and the front rail all meet its south face, so no slot is left.
 const bp=fr.corners.balconyPier.box;assert.ok(Math.abs(Math.max(...xs('first'))-bp[0])<2e-4,'frame leg meets the pier');near(r[0],bp[0]);near(bp[2],ENVELOPE.first[2]);
 const end=wallPieces('first').filter(w=>Math.abs(w.box[0]-bp[0])<1e-6&&w.box[3]>=bp[3]-1e-6);assert.ok(end.some(w=>w.bottom===0&&w.top>=2.85-1e-6),'solid balcony end pier');
 assert.ok(wallPieces('first').some(w=>Math.abs(w.box[0]-bp[0])<1e-6&&w.box[1]<=1e-6),'pier reaches the front face');
 near(plan.dimensions.room_boxes_m['f-balcony'][2],bp[0]);
 const glass=[];h.levels.first.traverse(o=>{if(!o.isMesh||!o.material?.transparent)return;const m=new Box3().setFromObject(o);if(m.min.x+3>bp[0]-.05&&4.85-m.min.z>.5&&4.85-m.max.z<1.2)glass.push(o.name||'glass');});
 assert.deepEqual(glass,[],'no glass side rail at the balcony north end');
});

// 18 Dec 2026: the south-west roof corner, so far only a "services reserve", holds the water tank,
// because the dusk terrace photograph left no visible place for it or any way in.
test('roof water-tank yard holds a day of water, is reachable and stays out of sight',()=>{
 const t=fitout.terrace,w=t.waterYard,[x0,y0,x1,y1]=w.box,k=w.tank,d=k.diameter/2,D=w.demand;
 near(D.people*D.litresPerPersonDay,D.litresPerDay);assert.ok(k.litres>=D.litresPerDay,'one tank holds a day');
 const circle=([cx,cy])=>[cx-d,cy-d,cx+d,cy+d],tank=circle(k.centre),spare=circle(w.reserve.centre);
 for(const b of [tank,spare,k.base])assert.ok(b[0]>=x0&&b[1]>=y0&&b[2]<=x1&&b[3]<=y1,'tank and spare space fit in the yard');
 assert.ok(!overlaps(tank,spare)&&!overlaps(k.base,spare));
 assert.ok(x1-k.base[2]>=.7-eps,'0.70 m to walk beside the tank');
 assert.ok(w.gate.y[1]-w.gate.y[0]>=.8-eps,'gate 0.80 m');assert.ok(w.gate.floorGap>=.05-eps,'yard drains under the gate');
 const vent=openingsFor('roof').find(o=>o.kind==='obscured'&&o.y>6),top=k.baseHeight+k.height;
 assert.ok(top<=vent.sill,'tank stays below the stair-room vent');
 for(const b of [...t.bench.boxes,...t.planters.map(([x,y,r])=>[x-r,y-r,x+r,y+r]),...t.chairs.map(([x,y,s])=>[x-s/2,y-s/2,x+s/2,y+s/2])])assert.ok(!overlaps(b,w.gateClear),'gate swing is clear');
 // Seen over the screen from anywhere on the terrace, by someone 1.75 m tall (eyes at 1.65 m).
 const eye=1.65,sx=w.screen.x[1];for(let x=2.3;x<5.9;x+=.1)assert.ok(eye+(w.screen.top-eye)*(x-tank[0])/(x-sx)>=top,'tank hidden from the terrace');
 // Raised rear view of photograph 20: the rear band hides the tank.
 const cam={y:17.8,h:5.5},band={y:9.6,h:7.4},behind=cam.h+(band.h-cam.h)*(cam.y-tank[3])/(cam.y-band.y);
 assert.ok(LEVELS.roof+top<=behind+.02,'tank hidden behind the rear band');
 const h=createHouse();h.root.updateMatrixWorld(true,true);const g=h.levels.roof.getObjectByName('Water tank yard');assert.ok(g);
 const b=new Box3().setFromObject(g.getObjectByName('water tank'));assert.ok(Math.abs(b.min.x+3-tank[0])<.01&&Math.abs(4.85-b.max.z-tank[1])<.01);
 for(const n of ['tank yard screen slat','tank yard gate slat']){const s=[];g.traverse(o=>{if(o.name===n)s.push(new Box3().setFromObject(o));});s.sort((a,b)=>a.min.z-b.min.z);
  assert.ok(s.length>8,n);for(let i=1;i<s.length;i++)assert.ok(s[i].min.z-s[i-1].max.z<.04,'slats close enough to screen the tank');}
});

test('terrace guard is 1.10 m above every fixed foothold and the wall lights are modelled',()=>{
 const t=fitout.terrace,G=t.guards,edge={rear:9.675,north:5.975};
 near(G.raised,t.bench.seat+t.bench.guardAboveSeat);
 const raisedAt=(side,a)=>G.raisedRuns.some(r=>r.side===side&&a>=r.from-eps&&a<=r.to+eps);
 const fixed=[...t.bench.boxes.map(b=>[b,t.bench.seat]),[t.planterBox.box,t.planterBox.height]];
 for(const [b,height] of fixed)for(const [side,dist,a0,a1] of [['rear',edge.rear-b[3],b[0],b[2]],['north',edge.north-b[2],b[1],b[3]]])
  if(dist<.5)for(let a=a0;a<=a1;a+=.05){assert.ok(raisedAt(side,a),`${side} guard raised at ${a}`);assert.ok(G.raised-height>=1.1-eps);}
 for(const [x,y,r] of t.planters){
  if(edge.north-(x+r)<.5)assert.ok(raisedAt('north',y-r)&&raisedAt('north',y+r),'pot beside a raised north guard');
  if(edge.rear-(y+r)<.5)assert.ok(raisedAt('rear',x-r)&&raisedAt('rear',x+r),'pot beside a raised rear guard');
 }
 const h=createHouse();h.root.updateMatrixWorld(true,true);const roof=h.levels.roof,count=n=>{let c=0;roof.traverse(o=>{if(o.name===n)c++;});return c;};
 assert.ok(Math.abs(new Box3().setFromObject(roof.getObjectByName('roof guards')).max.y-LEVELS.roof-G.raised)<.03,'raised guard modelled');
 assert.equal(count('terrace up-and-down light'),2);assert.equal(count('terrace bench light'),2);assert.equal(count('terrace low light'),3);
 const door=openingsFor('roof').find(o=>o.kind==='door');for(const y of [...t.lights.upDown.y,...t.lights.low.stairWall])assert.ok(y>door.y+door.w&&y<6.25,'stair-wall lights clear the door');
});
// 19 Dec 2026: the owner had the wall light of photographs 14 added to the plans and model.
test('the balcony wall light sits on the end wall, clear of the sliding door',()=>{
 const l=fitout.exterior.balconyWallLight,fr=fitout.exterior.facadeFrames.corners,slider=openingsFor('first').find(o=>o.kind==='slider');
 near(l.face,fr.balconyPier.innerOak[0]);
 const h=createHouse();h.root.updateMatrixWorld(true);
 const found=[];h.levels.first.traverse(o=>{if(o.name==='balcony wall light')found.push(planBounds(o));});assert.equal(found.length,1);const b=found[0];
 assert.ok(Math.abs(b[3]-l.face)<1e-6,'the light touches the wall');assert.ok(b[0]>=slider.x+slider.w,'clear of the sliding door');
 assert.ok(b[4]<=1.2&&b[1]>=0&&b[2]>=LEVELS.first+1.8,'on the end wall, at least 1.80 m above the floor');
});
// 19 Dec 2026: the owner saw hollow corners beside the first-floor front frame in the explorer, where photographs 19
// and 21 show oak. Looking straight at the front, nothing open may remain between the frame, the oak strip and the floor line.
test('oak fills the first-floor frame corners and no slot stays open under the frame',()=>{
 const h=createHouse();h.root.updateMatrixWorld(true);const c=fitout.exterior.facadeFrames.corners,ray=new Raycaster(),facade=h.facades.find(f=>f.level==='first').group;
 const hit=(x,z)=>{ray.set(h.V(x,z,-3),new Vector3(0,0,-1));return ray.intersectObject(facade,true)[0]?.object;};
 const oak=new Set([h.materials.wood,h.materials.grain]),outline=bandOutline('first'),inBand=(x,z)=>{let r=false;for(let i=0,j=outline.length-1;i<outline.length;j=i++){const a=outline[i],b=outline[j];if((a.y>z)!==(b.y>z)&&x<(b.x-a.x)*(z-a.y)/(b.y-a.y)+a.x)r=!r;}return r;};
 const outside={top:(x,z)=>z>5.6&&x>4.8,bottom:(x,z)=>z<4.25&&x>=c.balconyInfill.oakFrom};let seen=0;
 for(const [where,pts] of Object.entries(balconyInfill())){const xs=pts.map(p=>p.x),zs=pts.map(p=>p.y);near(Math.max(...xs),c.oakStrip.box[0]);
  assert.ok(where==='top'?Math.abs(Math.max(...zs)-c.oakStrip.top)<1e-9:Math.abs(Math.min(...zs)-c.oakStrip.bottom)<1e-9);}
 // March left from the strip at each height until the band is met: every step must be oak.
 for(let z=3.42;z<6.29;z+=.02)for(let x=5.63;x>c.balconyInfill.oakFrom+.005;x-=.01){if(inBand(x,z))break;if(!outside.top(x,z)&&!outside.bottom(x,z))continue;assert.ok(oak.has(hit(x,z)?.material),`open at x ${x.toFixed(2)}, +${z.toFixed(2)} m`);seen++;}
 assert.ok(seen>300,String(seen));
 for(let x=3.27;x<c.balconyInfill.oakFrom;x+=.05)for(const z of [3.42,3.5,3.57])assert.ok(hit(x,z),`slot under the frame at x ${x.toFixed(2)}`);
 // The glass rail stays behind the oak, so no post or pane shows in front of it.
 assert.ok(c.balconyInfill.railY-.015>=c.balconyInfill.y[1]-1e-9);ray.set(h.V(5.5,3.6,-3),new Vector3(0,0,-1));assert.ok(oak.has(ray.intersectObject(h.levels.first,true)[0].object.material));
 near(c.oakStrip.bottom,3.45+fitout.exterior.facadeFinish.firstBottom);
});
// 23 Dec 2026: walk inside and the guided tour. The tour walks its route through the same collision code the
// explorer uses (walk.js), so every stop must be reached on foot, in both layouts: through the doors, up both stairs,
// never through a wall, rail or piece of furniture, and never stepping off an edge.
test('the guided tour walks every stop on foot in both layouts, and walls, rails and furniture stop a walker',async()=>{
 const {createWalker,TOUR,tourFor,TOUR_START,toWorld,toPlan,WALK}=await import('../src/walk.js');
 const floors={'g-':LEVELS.ground,'f-':LEVELS.first,'r-':LEVELS.roof};
 for(const title of Object.keys(NEW_LAYOUT.tour)){assert.ok(TOUR.some(s=>s.title===title),`${title} is a stop`);const id=NEW_LAYOUT.tour[title].sizeOf;assert.ok(!id||rooms.some(r=>r.id===id));}
 for(const [look,layout] of [['current',null],['new',NEW_LAYOUT]]){
  const h=createHouse({layout});
  h.dimensions.visible=false;h.structuralFrame.visible=false;h.arrivalStair.visible=false;
  const w=createWalker(h.root,{skip:[h.dimensions,h.siteDimensions,h.roofDimensions,h.structuralFrame]});w.refresh();
  let p=w.settle(toWorld(TOUR_START.x,TOUR_START.y,0));assert.ok(p.y>-.05&&p.y<.1,`${look}: the tour starts on the front yard`);
  for(const stop of tourFor(layout)){
   for(const [x,y] of stop.path){const t=toWorld(x,y),q=w.toward(p,t,80);
    assert.ok(Math.hypot(q.x-t.x,q.z-t.z)<.03,`${look}: ${stop.title} is blocked short of [${x}, ${y}] at ${JSON.stringify(toPlan(q))}`);p=q;}
   // The stair stop is the half landing, looking up the upper flight.
   const half=LEVELS.ground+stairTreads('ground').find(t=>t.landing&&t.box[1]===5.2).height;
   if(stop.room){const want=stop.room==='g-stair'?half:floors[stop.room.slice(0,2)];assert.ok(Math.abs(p.y-want)<.02,`${look}: ${stop.title} stands on its floor (${p.y.toFixed(3)} vs ${want})`);
    const r={...rooms.find(r=>r.id===stop.room)},[x0,y0,x1,y1]=r.box??r.rect??r.bounds,at=toPlan(p);
    if(stop.room!=='g-stair')assert.ok(at.x>x0-.05&&at.x<x1+.05&&at.y>y0-.05&&at.y<y1+.05,`${look}: ${stop.title} stands inside ${r.name}`);}
  }
  // Straight at a wall, at the rail of the front balcony and into the bed: each walker stops short.
  for(const [from,to,lvl,what] of [[[3.73,3.0],[3.73,9.0],'ground','the living-room wall to the ensuite'],[[3.8,.6],[3.8,-1.5],'first','the front balcony rail'],[[2.6,7.1],[1.2,8.2],'first','the master bed']]){
   const s=w.settle(toWorld(...from,LEVELS[lvl])),e=w.toward(s,toWorld(...to,LEVELS[lvl]),20),at=toPlan(e);
   assert.ok(Math.hypot(at.x-to[0],at.y-to[1])>.3,`${look}: a walker passes through ${what}`);assert.ok(Math.abs(e.y-LEVELS[lvl])<.02,`${look}: and stays on the floor`);
  }
  assert.ok(WALK.probes[0]>2*.1765&&WALK.probes[0]<.39,'the low feeler clears two stair risers but not the 0.39 m coffee table');
 }
});

// 23 Dec 2026: owner review of the sit-out corner against photograph 21, and of the kitchen door.
// The ground frame's north leg stands straight in a charcoal planter on a white base beside the steps, the corner
// pier between frame and jaali is charcoal (no white strip). The kitchen door was hinged on the north side then;
// later the same day the owner moved it to the south side, folded back flat on the wall (next test).
test('the sit-out corner matches photograph 21',()=>{
 const h=createHouse(),pl=fitout.exterior.sitoutPlanter,pier=fitout.exterior.sitoutScreen.pier,g=facadeProfiles.ground,end=g.segments.at(-1);
 assert.equal(end[0],'L','north leg ends straight, with no curl at its foot');near(end[1],g.segments.at(-2)[5]);
 assert.ok(end[2]<pl.top,'the leg ends inside the planter');
 const xs=profilePoints('ground').map(v=>v.x);assert.ok(Math.max(...xs)+g.width/2<=pl.box[2]+1e-6&&Math.min(...profilePoints('ground').slice(-3).map(v=>v.x))-g.width/2>=pl.box[0],'the leg stands over the planter');
 near(pl.box[1],-fitout.exterior.facadeFrames.projection);near(pl.box[3],0);
 assert.ok(pl.box[0]>=5.65-1e-6,'clear of the entrance steps');assert.ok(pl.base>0&&pl.base<pl.top);
 for(const n of ['sit-out planter','sit-out planter base','charcoal corner pier skin'])assert.ok(h.levels.ground.getObjectByName(n),n);
 const skin=new Box3().setFromObject(h.levels.ground.getObjectByName('charcoal corner pier skin'));
 assert.ok(skin.min.x+3<pier.box[0]&&4.85-skin.max.z<=0&&4.85-skin.min.z>=fitout.exterior.sitoutScreen.box[1]-1e-6,'charcoal from the frame to the jaali');
 assert.ok(skin.max.x+3<ENVELOPE.ground[2],'the north face stays white');
});

// 23 Dec 2026: owner decision. The kitchen door hinges on the south side (x = 2.05 since the thicker walls of 24 Dec) and folds back 180 degrees flat on
// the wall beside it, so the sink run could grow to an angled end with a slim cupboard up to the passage wall.
test('the kitchen door folds flat on the wall and the longer sink run stays clear of it',async()=>{
 const h=createHouse(),k=fitout.kitchen,g=h.levels.ground;
 const d=openingsFor('ground').find(o=>o.kind==='door'&&o.axis==='h'&&Math.abs(o.y-2.08)<1e-6&&Math.abs(o.x-2.05)<1e-6);
 assert.ok(d);assert.equal(d.hinge,'lo');assert.equal(d.swing,-1);assert.equal(d.flat,true);
 // Parked leaf: against the wall, off the doorway, and nothing in the room behind or through it.
 const leaf=planBounds(g.getObjectByName('folded door leaf'));near(leaf[3],2.05);near(leaf[0],1.25);assert.ok(leaf[4]<=2.08&&leaf[1]>=1.98,'flat on the wall');
 for(const n of ['sink run base','sink run counter','kitchen sink rim','kitchen tap','slim cupboard'])assert.ok(g.getObjectByName(n),n);
 // Every fitted piece stands outside the 0.80 m half circle the leaf sweeps, and the doorway itself is free.
 const hinge=k.door.opening,gap=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],u=Math.max(0,Math.min(1,((hinge[0]-a[0])*dx+(hinge[1]-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(a[0]+u*dx-hinge[0],a[1]+u*dy-hinge[1]);};
 const run=k.base.sinkRun;for(let i=1;i<run.length;i++)assert.ok(gap(run[i-1],run[i])>=.83,`counter edge ${i} is ${gap(run[i-1],run[i]).toFixed(3)} m from the hinge`);
 for(const b of [k.slimUnit.box,k.pantry.box,k.fridgeHousing.box,...k.uppers.boxes])assert.ok(Math.hypot(Math.max(b[0],Math.min(hinge[0],b[2]))-hinge[0],Math.max(b[1],Math.min(hinge[1],b[3]))-hinge[1])>=.8-1e-6,`${b} is in the way of the door`);
 assert.ok(k.slimUnit.box[0]>=d.x+d.w-1e-9,'the slim cupboard stands beside the doorway, not in it');
 // The basin sits on the counter with a rim all round, and the run is longer than the 0.48 m it was.
 const sk=k.base.sink;assert.ok(sk[0]>run[0][0]+.05&&sk[2]<3.03-.05&&sk[1]>.82&&sk[3]<run[1][1]);assert.ok(run[3][1]-.82>=.88-1e-9);
 const {createWalker,toWorld,toPlan}=await import('../src/walk.js');h.dimensions.visible=false;h.structuralFrame.visible=false;h.arrivalStair.visible=false;
 const w=createWalker(h.root,{skip:[h.dimensions,h.siteDimensions,h.roofDimensions,h.structuralFrame]});w.refresh();
 let p=w.settle(toWorld(2.5,2.7,LEVELS.ground));for(const [x,y] of [[2.5,2.0],[2.2,1.5],[1.6,1.15]]){p=w.toward(p,toWorld(x,y),10);}
 const at=toPlan(p);assert.ok(Math.hypot(at.x-1.6,at.y-1.15)<.03,`walker reaches the middle of the kitchen (${JSON.stringify(at)})`);
});

// 23 Dec 2026: the short handrail round the stair corner hung in the air, and the picture tool copied it as a floating
// bar. Two slim posts now carry it on each floor, standing on the steps.
test('the corner handrail stands on posts',()=>{
 const h=createHouse(),found=[];h.root.traverse(o=>{if(o.name==='stair corner post')found.push(new Box3().setFromObject(o));});
 assert.equal(new Set(found.map(b=>b.min.toArray().map(v=>v.toFixed(3)).join())).size,4,'two on each floor (the first-floor flight is also kept as the arrival copy)');for(const b of found)assert.ok(b.max.y-b.min.y>.85,'post reaches from step to rail');
});

// 23 Dec 2026: owner check against photograph 19 (with 21 and 15-terrace-evening-opposite).
// The front roof screen over the south 3.40 m is itself the 1.10 m guard, a solid white parapet with a charcoal
// coping and downlights; the railing stands only north of it (it ran in front of the screen like a picket fence).
// The two charcoal wall lights on the front oak, ground and first floor, are in the model.
test('the front roofline and wall lights match photograph 19',()=>{
 const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,`${a} != ${b}`),fp=fitout.terrace.frontParapet,L=fitout.exterior.frontWallLights,RF=LEVELS.roof,h=createHouse();h.root.updateMatrixWorld(true);
 const coping=h.root.getObjectByName('front roof-level render band coping');assert.ok(coping);
 const b=planBounds(coping);close(b[5],RF+fp.top);near(fp.top,fitout.terrace.guards.height);close(b[0],0);close(b[3],fp.x[1]);
 const wall=planBounds(h.root.getObjectByName('front roof-level render band'));close(wall[2],RF);close(wall[5],RF+fp.top-fp.coping);
 const front=[];h.root.getObjectByName('roof guards').traverse(o=>{if(o.isMesh){const q=planBounds(o);if(q[4]<.3&&q[1]<.2&&q[0]>.06)front.push(q);/* x > 0.06 leaves out the south run's corner posts */}});
 assert.ok(front.length>5,'the front railing is still there');
 assert.ok(front.every(q=>q[0]>=fp.x[1]-.03),'no railing in front of the parapet');
 assert.ok(Math.min(...front.map(q=>q[0]))<fp.x[1]+.15,'the railing starts at the parapet end');
 const lights=[];h.root.traverse(o=>{if(o.name==='front wall light')lights.push(planBounds(o));});
 assert.equal(lights.length,L.lights.length);
 for(const l of L.lights){const z=LEVELS[l.level]+l.height;assert.ok(lights.some(q=>Math.abs((q[0]+q[3])/2-l.x)<1e-5&&Math.abs((q[2]+q[5])/2-z)<1e-5&&q[4]<=0),`${l.level} light on the front face`);}
});

// 23 Dec 2026: owner review of the entrance view. The ground frame's north leg, the corner pier and the pierced
// screen are one flat charcoal face, as in photographs 01 and 21; the leg used to stand 75 mm back from the wall.
test('the sit-out frame leg and its charcoal side wall are one flat face',()=>{
 const r=fitout.exterior.facadeFrames.groundReturn,h=createHouse();h.root.updateMatrixWorld(true);
 const b=n=>planBounds(h.levels.ground.getObjectByName(n)),leg=b('ground frame north return'),pier=b('charcoal corner pier skin'),screen=b('sit-out jaali screen'),band=b('ground-reference-charcoal-band'),close=(a,c)=>assert.ok(Math.abs(a-c)<1e-5,`${a} != ${c}`);
 near(r.face,fitout.exterior.sitoutScreen.pier.box[0]);near(r.face,fitout.exterior.sitoutScreen.box[0]);
 // The curve bulges nowhere past the face it runs into, so the leg's inner line below the curve is that face.
 const pts=groundReturn(),low=pts.filter(p=>Math.abs(p.y-r.bottom)<1e-9);close(Math.min(...low.map(p=>p.x)),r.face);
 assert.ok(pts.slice(0,33).every(p=>p.x<=r.face+1e-9),'no step along the curve');
 close(pier[0],r.face-.003);close(screen[0],r.face-.003);
 close(leg[1],band[1]);assert.ok(Math.abs(leg[4]-pier[1])<.004&&Math.abs(pier[4]-screen[1])<1e-5,'no gap from the frame front to the screen');
 assert.ok(leg[3]<=band[3]+1e-6,'the outer face is unchanged');
 const pl=fitout.exterior.sitoutPlanter;assert.ok(r.bottom<=pl.top-pl.soilDrop+1e-9,'the leg reaches the soil');assert.ok(r.face-pl.box[0]-pl.soilInset>=.08,'planting strip');
 // 23 Dec 2026: no open slot above the frame's rounded corner; it showed the white sit-out wall through it.
 const o=r.outsideCorner,k=b('charcoal above frame north corner'),fill=groundOutsideCorner();
 close(k[1],pier[1]);close(k[4],pier[4]);close(k[3],pier[0]+.003);close(k[5],LEVELS.ground+fitout.exterior.facadeFinish.groundTop);close(o.top,k[5]);
 const outer=bandOutline('ground');for(const p of fill.slice(1,-1))assert.ok(outer.some(v=>Math.abs(v.x-p.x)<.12&&v.y>p.y),'the charcoal starts behind the band');
 const ray=new Raycaster();for(const [x,z] of [[5.5,3.28],[5.65,3.25],[5.74,3.2]]){ray.set(new Vector3(x-3,z,8),new Vector3(0,0,-1));
  const hit=ray.intersectObject(h.levels.ground,true).find(v=>v.object.visible);assert.ok(hit&&4.85-hit.point.z<.01,`closed at x ${x}`);}
});

// 23 Dec 2026: the wall light on the rear oak is in photographs 20 and 22 and the rear elevation, and now in the model.
test('the rear oak panel has its wall light',()=>{
 const l=fitout.exterior.rearWallLight,h=createHouse();h.root.updateMatrixWorld(true);const b=planBounds(h.root.getObjectByName('rear wall light')),close=(a,c)=>assert.ok(Math.abs(a-c)<1e-5,`${a} != ${c}`);
 close((b[0]+b[3])/2,l.x);close((b[2]+b[5])/2,LEVELS[l.level]+l.height);assert.ok(b[1]>=ENVELOPE.first[3]&&b[1]<ENVELOPE.first[3]+.02,'on the rear face');
 const win=openingsFor('first').find(o=>o.axis==='h'&&o.y>9&&o.x<1&&o.kind==='window');assert.ok(win&&b[0]>win.x+win.w+.25&&b[3]<3.0,'on the oak, clear of the window and the balcony');
});
test('every stair step has at least 2.20 m of headroom, measured on the model',()=>{
 // 23 Dec 2026: the ground west flight had 1.73 m under the first-to-roof stair. Rays go up from a grid on
 // every tread and landing to whatever is really built above it.
 for(const fl of revision.structure.walkingLineHeadroom.flights)assert.ok(fl.clear>=revision.headroomBenchmark&&fl.meetsBenchmark,fl.id);
 const h=createHouse();h.root.updateMatrixWorld(true);
 const meshes=[];h.root.traverse(o=>{if(o.isMesh&&!o.userData.room&&![o.material].flat().every(m=>m.transparent&&m.opacity===0)){for(const m of [o.material].flat())m.side=2;meshes.push(o);}});
 const ray=new Raycaster(),up=new Vector3(0,1,0),taken=revision.roofStair.slabCut[2]+.25;
 for(const level of ['ground','first'])for(const [i,s] of stairTreads(level).entries()){
  const [a,b,c,d]=s.box;
  for(let x=a+.12;x<=c-.1;x+=.13)for(const y of [b+.03,(b+d)/2,d-.03]){
   if(level==='ground'&&s.arrival&&x<taken+.02&&y<3.25)continue; // the next stair's own first steps stand on this floor
   ray.set(h.V(x,LEVELS[level]+s.height+.3,y),up);const hit=ray.intersectObjects(meshes,false)[0];
   assert.ok(!hit||hit.distance+.3>=revision.headroomBenchmark,`${level} step ${i+1} has ${(hit?.distance+.3).toFixed(2)} m under ${hit?.object.name} at ${x.toFixed(2)},${y.toFixed(2)}`);
  }
 }
});
test('the upper stair starts clear of the way in, with its slab cut and drops closed',()=>{
 // 23 Dec 2026: the first steps stop at x = 1.55, so the arrival floor opens on to the passage over y = 3.20-4.20.
 const rs=revision.roofStair,cfg=revision.stairPassage;
 assert.ok(Math.max(...rs.starterTreads.map(b=>b[2]))<=1.55+eps);near(cfg.guards.floorEdge.y[0],rs.trimmerY);near(cfg.guards.upperFlight.y[0],rs.trimmerY);
 const linen=storage.units.find(u=>u.id==='linen').segments[0];assert.ok(!overlaps(linen.box,rs.starterLanding));assert.equal(linen.face,'x1','cabinet doors open away from the landing');
 const h=createHouse();h.root.updateMatrixWorld(true);const side=h.levels.first.getObjectByName('Arrival floor side guard');assert.ok(side);
 const y=side.children.map(o=>4.85-o.position.z).sort((a,b)=>a-b);near(Math.round(y[0]*1e6)/1e6,3.2);near(Math.round(y.at(-1)*1e6)/1e6,4.2);
 for(let i=1;i<y.length;i++)assert.ok(y[i]-y[i-1]-cfg.guards.balusterDiameter<.1);
 let plates=0;h.levels.first.traverse(o=>{if(o.name==='corner landing closing plate')plates++;});assert.equal(plates,4);
});

// 24 Dec 2026: the owner asked for a second interior layout in the model, beside the current one: dining under the
// stair, TV on the Ensuite 1 wall, the washbasin left where it is, and one small south window (dining-layout.json).
const solids=(h,re)=>{const out=[];h.root.updateMatrixWorld(true);h.levels.ground.traverse(o=>{if(o.isMesh&&re.test(o.name))out.push(planBounds(o));});return out;};
const apart=(a,b)=>Math.min(a[3],b[3])-Math.max(a[0],b[0])<=1e-6||Math.min(a[4],b[4])-Math.max(a[1],b[1])<=1e-6||Math.min(a[5],b[5])-Math.max(a[2],b[2])<=1e-6;
test('the new layout keeps the walls, stair, basin, upper floors and outside, and leaves the current layout alone',()=>{
 const list=(g,skip=()=>false)=>{const out=[];g.traverse(o=>{if(o.isMesh&&!skip(o))out.push(planBounds(o).map(v=>v.toFixed(4)).join()+o.material.color.getHexString());});return out.sort();};
 const old=createHouse();old.root.updateMatrixWorld(true);const before=list(old.root),h=createHouse({layout:NEW_LAYOUT});h.root.updateMatrixWorld(true);assert.deepEqual(list(old.root),before);
 for(const level of ['first','roof'])assert.deepEqual(list(h.levels[level]),list(old.levels[level]),level);
 assert.deepEqual(list(h.site),list(old.site));
 const at=(x,n)=>x.levels.ground.getObjectByName(n);assert.deepEqual(list(at(h,'stairs')),list(at(old,'stairs')),'stair');
 for(const f of h.facades)f.group.updateMatrixWorld(true);assert.deepEqual(h.facades.map(f=>list(f.group)),old.facades.map(f=>list(f.group)));
 // The basin group loses only its old divider fin.
 const wash=x=>{let g;x.levels.ground.traverse(o=>{if(/^R15 washbasin/.test(o.name))g=o;});return list(g);},a=wash(old),b=wash(h);
 assert.equal(a.length-b.length,1);assert.ok(b.every(v=>a.includes(v)),'the basin, mirror and vanity do not move');
 // One new opening, and the same doors.
 const o=openingsFor('ground'),n=openingsFor('ground',NEW_LAYOUT);assert.equal(n.length,o.length+1);assert.deepEqual(n.slice(0,o.length),o);
});
test('the new layout seats six under the stair with real headroom, inside the bay and clear of the basin',()=>{
 const d=NEW_LAYOUT.dining,h=createHouse({layout:NEW_LAYOUT}),z=LEVELS.ground,w=NEW_LAYOUT.washScreen;h.root.updateMatrixWorld(true);
 assert.equal(d.seats.length,6);
 // Straight up from each seat to whatever is built above it (furniture left out).
 const above=(x,y,from)=>{const r=new Raycaster(h.V(x,z+from,y),new Vector3(0,1,0),0,4),hit=r.intersectObject(h.levels.ground.getObjectByName('stairs'),true).find(q=>q.object.isMesh);return hit?hit.point.y-z:2.85;};
 for(const [i,[x,y]] of d.seats.entries())for(const [dx,dy] of [[0,0],[.12,0],[-.12,0],[0,.1],[0,-.1]]){const up=above(x+dx,y+dy,.6);assert.ok(up>=1.8,`seat ${i+1} has ${up.toFixed(2)} m above the floor`);}
 assert.ok(d.table[2]-d.table[0]>=1.5&&d.table[3]-d.table[1]>=.75);
 for(const b of [d.table,d.farBench,d.nearBench,d.stool])assert.ok(b[2]<=2.2+1e-9,'nothing stands out past the stair opening');
 // The passage beside the table, with somebody on the stool, up to the open side of the central wall.
 assert.ok(3.25-d.stoolInUse[2]>=.75,'passage past the stool in use');
 // Basin: 0.65 m between the screen and the bedroom wall, and the screen never overlaps it.
 const face=revision.bedroomWallFace;assert.ok(face-w.tall[3]>=.6,`${face-w.tall[3]} m at the basin`);
 const screen=solids(h,/^(wash screen|bench back)/),wash=[];h.levels.ground.traverse(o=>{if(/^R15 washbasin/.test(o.name))o.traverse(m=>{if(m.isMesh)wash.push([m.name,planBounds(m)]);});});
 assert.ok(screen.length>5&&wash.length>5);for(const s of screen)for(const [n,b] of wash)assert.ok(apart(s,b),`the screen cuts into the basin (${n}) ${s.map(v=>v.toFixed(3))} / ${b.map(v=>v.toFixed(3))}`);
});
test('the new small south window sits under the stair slab, over the table, with its hood',()=>{
 const o=openingsFor('ground',NEW_LAYOUT).at(-1),h=createHouse({layout:NEW_LAYOUT}),z=LEVELS.ground,hd=fitout.exterior.windowHoods;h.root.updateMatrixWorld(true);
 near(o.x,ENVELOPE.ground[0]);near(o.x+o.t,.15);assert.ok(o.sill>NEW_LAYOUT.dining.tableTop);
 assert.ok(stairSoffit([.15,o.y,.3,o.y+o.w])>=o.sill+o.height+.05,'the glass ends under the stair slab');
 for(const p of wallPieces('ground',NEW_LAYOUT))assert.ok(apart([p.box[0],p.box[1],p.bottom,p.box[2],p.box[3],p.top],[o.x,o.y,o.sill,o.x+o.t,o.y+o.w,o.sill+o.height]),'no wall behind the glass');
 // Clear of the older south window, and the hood stays off it.
 for(const q of openingsFor('ground').filter(q=>q.axis==='v'&&q.x<.1))assert.ok(q.y+q.w+hd.overhang<=o.y-hd.overhang||q.y-hd.overhang>=o.y+o.w+hd.overhang);
 const hoods=solids(h,/^window hood$/);assert.ok(hoods.some(b=>Math.abs(b[1]-(o.y-hd.overhang))<1e-5&&b[0]<o.x&&b[2]>=z+o.sill+o.height-1e-6),'it has the same hood');
});
test('the new living room keeps its doors, windows and walkways clear and its TV in sight',()=>{
 const t=NEW_LAYOUT.tvWall,s=NEW_LAYOUT.sofa,c=NEW_LAYOUT.coffeeTable,h=createHouse({layout:NEW_LAYOUT}),z=LEVELS.ground;h.root.updateMatrixWorld(true);
 near(t.panel[3],6.1);assert.ok(Math.abs(Math.hypot(t.screen[2]-t.screen[0],t.screenZ[1]-t.screenZ[0])/.0254-55)<1.2,'a 55-inch screen');
 // Walkways: front door side, between sofa and table, and past the TV cabinet to the rear door.
 assert.ok(s.front[0]-3.25>=.9,'from the front door');assert.ok(s.side[0]-(c.centre[0]+c.radius)>=.35);assert.ok(c.centre[0]-c.radius-3.25>=.55);assert.ok(t.cabinet[1]-s.side[3]>=1.4,'across the room to the rear passage');assert.ok(5.78-t.cabinet[2]>=.9,'beside the cabinet');
 // From both front seats the whole screen is in sight.
 const eye=1.15,things=[];h.levels.ground.traverse(o=>{if(o.isMesh&&!/^TV (screen|mount|wall panel)/.test(o.name))things.push(o);});
 const seat=(s.sideBack[0]-s.frontArm[2])/s.frontSeats;
 for(let i=0;i<s.frontSeats;i++){const from=h.V(s.frontArm[2]+(i+.5)*seat,z+eye,1.9);
  for(const x of [t.screen[0]+.02,t.screen[2]-.02])for(const up of [t.screenZ[0]+.02,t.screenZ[1]-.02]){const to=h.V(x,z+up,t.screen[1]-.01),dir=to.clone().sub(from),len=dir.length(),hit=new Raycaster(from,dir.normalize(),.05,len).intersectObjects(things,false)[0];assert.ok(!hit,`seat ${i+1} cannot see the screen at x ${x}: ${hit?.object.name}`);}}
});
test('the two layouts label the same rooms in the same order',()=>{
 // The explorer swaps label i of one layout for label i of the other.
 const a=createHouse().labels,b=createHouse({layout:NEW_LAYOUT}).labels;assert.deepEqual(b.map(l=>[l.type,l.level,l.room?.id]),a.map(l=>[l.type,l.level,l.room?.id]));
 assert.ok(b.some((l,i)=>l.text!==a[i].text));
});
test('the new layout drawings were built from the same numbers as the model',async()=>{
 // 24 Dec 2026: the owner approved the layout and asked for its plans. drawings/new-layout must be rebuilt when dining-layout.json changes.
 const {readFile}=await import('node:fs/promises'),d=JSON.parse(await readFile(new URL('../../drawings/new-layout/dimensions.json',import.meta.url),'utf8'));
 for(const [k,v] of Object.entries(d.layout))assert.deepEqual(v,NEW_LAYOUT[k],k);
 const o=NEW_LAYOUT.openings.ground[0],w=d.window_schedule.filter(w=>w.floor==='GF'&&w.wall==='south side');
 assert.equal(w.length,2);assert.ok(w.some(w=>w.position_m===o.y&&w.width_m===o.w&&w.height_m===o.height&&w.sill_m===o.sill));
});
test('the LED profile lines sit flat on the ceiling, clear of cupboards and lamps, in both layouts',async()=>{
 // 24 Dec 2026, owner request: the lines of drawing sheet 13 are in the model. Both read ground-lights.json.
 const {default:lights}=await import('../src/ground-lights.json',{with:{type:'json'}});
 for(const [key,layout,total] of [['new',NEW_LAYOUT,7.8],['current',null,6.3]]){
  const h=createHouse({layout});h.root.updateMatrixWorld(true);const own=new Set(),others=[];h.ceilingLights.traverse(o=>own.add(o));
  h.root.traverse(o=>{if(o.isMesh&&o.visible&&!own.has(o)){o.material=new MeshBasicMaterial({side:2});others.push(o);}});
  let sum=0;const z=LEVELS.ground;
  for(const l of lights[key].lines){
   const body=h.ceilingLights.getObjectByName('LED profile '+l.id),glow=h.ceilingLights.getObjectByName('LED light '+l.id),b=new Box3().setFromObject(body),g=new Box3().setFromObject(glow);
   const length=Math.hypot(l.to[0]-l.from[0],l.to[1]-l.from[1]);sum+=length;
   assert.ok(Math.abs(b.max.y-(z+lights.ceiling))<1e-6&&g.min.y<b.min.y,key+l.id+' hangs from the ceiling, light side down');
   assert.ok(Math.abs(Math.max(b.max.x-b.min.x,b.max.z-b.min.z)-length)<1e-6,key+l.id+' length');
   // Off-centre steps, so no ray runs exactly through the joint between two slab pieces (y = 2.30).
   for(let i=0;i<40;i++){const t=(i+.37)/40,x=l.from[0]+(l.to[0]-l.from[0])*t,y=l.from[1]+(l.to[1]-l.from[1])*t;
    const hit=new Raycaster(h.V(x,z+2.2,y),new Vector3(0,1,0)).intersectObjects(others,false)[0];
    assert.ok(hit&&Math.abs(hit.point.y-(z+lights.ceiling))<.002,`${key} ${l.id}: something under the ceiling at ${x.toFixed(2)}, ${y.toFixed(2)}`);}
  }
  near(+sum.toFixed(6),total);
 }
});
