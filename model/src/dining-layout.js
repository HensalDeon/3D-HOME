// 24 Dec 2026, owner decision: a second interior layout, shown beside the current one. The dining goes under the
// stair, the TV on the Ensuite 1 wall, and the washbasin stays. Every number is read from dining-layout.json.
// Node-safe, like house.js. createHouse({layout:NEW_LAYOUT}) builds it; without a layout the house is the current one.
import * as THREE from 'three';
import data from './dining-layout.json' with {type:'json'};
import {stairSoffit} from './geometry.js';

export const NEW_LAYOUT=data;
const group=(parent,name)=>{const g=new THREE.Group();g.name=name;parent.add(g);return g;};

export function addDiningUnderStair({parent,z,box,soft,cylinder,rod,profilePrism,materials}){
 const d=data.dining,g=group(parent,'Dining under the stair'),[x0,y0,x1,y1]=d.table,s=d.seatHeight,oak=materials.oak;
 box(g,x0,y0,x1,y1,z+d.tableTop-.04,z+d.tableTop,oak).name='dining table top';
 for(const x of [x0+.04,x1-.09])for(const y of [y0+.04,y1-.09])box(g,x,y,x+.05,y+.05,z,z+d.tableTop-.04,oak).name='dining table leg';
 {const b=d.farBench;box(g,b[0],b[1]+.03,b[2]-.03,b[3],z,z+.08,materials.noir).name='bench plinth';box(g,...b,z+.08,z+s-.04,oak).name='dining wash-side bench';
  soft(g,b[0]+.01,b[1]+.01,b[2]-.01,b[3]-.01,z+s-.04,z+s,materials.fabric,.015).name='bench cushion';}
 {const b=d.nearBench;box(g,...b,z+s-.09,z+s-.04,oak).name='dining stair-side bench';soft(g,b[0]+.01,b[1]+.01,b[2]-.01,b[3]-.01,z+s-.04,z+s,materials.fabric,.015).name='bench cushion';
  for(const x of [b[0]+.03,b[2]-.07])box(g,x,b[1]+.03,x+.04,b[3]-.03,z,z+s-.09,oak).name='bench leg';}
 {const b=d.stool;box(g,...b,z+s-.04,z+s,oak).name='dining stool';for(const x of [b[0]+.02,b[2]-.055])for(const y of [b[1]+.02,b[3]-.055])box(g,x,y,x+.035,y+.035,z,z+s-.04,oak).name='stool leg';}
 // Small cane pendant on a cord from the underside of the upper flight.
 {const p=d.pendant,r=p.diameter/2,[x,y]=p.at,top=stairSoffit([x-.01,y-.01,x+.01,y+.01]),globe=cylinder(g,x,y,z+p.bottom,z+p.bottom+p.diameter,r,materials.cane,32);
  globe.geometry.dispose();globe.geometry=new THREE.SphereGeometry(r,32,20);globe.name='cane globe pendant';
  cylinder(g,x,y,z+p.bottom+.02,z+p.bottom+.022,r*.45,materials.glow,24).name='pendant glow';rod(g,[x,y,z+p.bottom+p.diameter],[x,y,z+top],.004,materials.noir).name='pendant cord';}
 // Separation from the wash area.
 {const w=data.washScreen,[a,b,c,e]=w.tall,f=w.frame,top=z+w.tallTop,k=w.solidTo,sc=group(g,'Wash area screen');
  box(sc,a,b,k,e,z,top,oak).name='wash screen oak';box(sc,k,b,c,e,z,z+w.splashTop,oak).name='wash screen splash part';
  box(sc,k,b,c,e,top-f,top,oak).name='wash screen frame';box(sc,c-f,b,c,e,z+w.splashTop,top-f,oak).name='wash screen frame';
  box(sc,k,(b+e)/2-.004,c-f,(b+e)/2+.004,z+w.splashTop,top-f,materials.caneWeb).name='wash screen cane panel';
  box(sc,...w.low,z,z+w.lowTop,oak).name='bench back';}
 // Low cupboard under the flight; its top follows the slab.
 {const c=data.cupboard,[ya,yb]=c.y,[xa,xb]=c.x,h=y=>stairSoffit([xa,y-.001,xb,y+.001])-c.gapUnderStair,cg=group(g,'Low cupboard under the stair'),
   pts=[[ya,c.bottom],[yb,c.bottom],[yb,h(yb)],[ya,h(ya)]];
  profilePrism(cg,xa,xb-xa,pts,z,oak).name='low cupboard';box(cg,xa,ya,xb-.03,yb,z,z+c.bottom,materials.noir).name='low cupboard plinth';
  const w=(yb-ya)/c.doors,top=y=>h(ya)+(h(yb)-h(ya))*(y-ya)/(yb-ya);
  for(let i=0;i<c.doors;i++){const p=ya+i*w+.004,q=ya+(i+1)*w-.004;profilePrism(cg,xb,c.door,[[p,c.bottom+.01],[q,c.bottom+.01],[q,top(q)-.012],[p,top(p)-.012]],z,materials.ivory).name='low cupboard door';
   const m=i%2?p+.03:q-.03;box(cg,xb+c.door,m-.006,xb+c.door+.012,m+.006,z+.32,z+.46,materials.noir).name='low cupboard pull';}}
 return g;
}

export function addLivingWithTvWall({parent,z,box,soft,cylinder,materials}){
 const t=data.tvWall,g=group(parent,'TV wall on Ensuite 1'),[x0,y0,x1,y1]=t.cabinet,oak=materials.oak;
 box(g,x0+.03,y0+.04,x1-.03,y1,z,z+t.plinth,materials.noir).name='TV cabinet plinth';
 box(g,x0+.04,y0+.034,x1-.04,y0+.04,z+t.plinth-.012,z+t.plinth-.002,materials.glow).name='TV cabinet strip light';
 box(g,x0,y0,x1,y1,z+t.plinth,z+t.cabinetTop,oak).name='TV cabinet';
 const w=(x1-x0)/t.drawers;for(let i=0;i<t.drawers;i++)box(g,x0+i*w+.004,y0-.018,x0+(i+1)*w-.004,y0,z+t.plinth+.01,z+t.cabinetTop-.035,materials.ivory).name='TV cabinet drawer';
 box(g,...t.panel,z+t.cabinetTop,z+t.panelTop,oak).name='TV wall panel';
 const s=t.screen,cx=(s[0]+s[2])/2;box(g,cx-.2,s[3],cx+.2,t.panel[1],z+t.screenZ[0]+.2,z+t.screenZ[1]-.2,materials.noir).name='TV mount';
 box(g,...s,z+t.screenZ[0],z+t.screenZ[1],materials.noir).name='TV screen';
 const o=data.sofa,sf=group(parent,'Corner sofa, five seats');
 for(const b of [o.front,o.side])soft(sf,...b,z+o.base,z+o.seat,materials.fabric,.04).name='sofa base';
 soft(sf,...o.frontBack,z+o.seat-.07,z+o.frontBackTop,materials.fabric,.05).name='sofa front back';soft(sf,...o.sideBack,z+o.seat-.07,z+o.sideBackTop,materials.fabric,.06).name='sofa side back';
 for(const b of [o.frontArm,o.sideArm])soft(sf,...b,z+o.seat-.07,z+o.armTop,materials.fabric,.045).name='sofa arm';
 {const a=o.frontArm[2],n=(o.sideBack[0]-a)/o.frontSeats;for(let i=0;i<o.frontSeats;i++)soft(sf,a+i*n+.01,o.frontBack[3],a+(i+1)*n-.01,o.front[3]-.02,z+o.seat-.04,z+o.cushionTop,materials.linen,.05).name='sofa front cushion';}
 {const a=o.side[1],n=(o.sideArm[1]-a)/o.sideSeats;for(let i=0;i<o.sideSeats;i++)soft(sf,o.side[0]+.02,a+i*n+.01,o.sideBack[0],a+(i+1)*n-.01,z+o.seat-.04,z+o.cushionTop,materials.linen,.05).name='sofa side cushion';}
 const c=data.coffeeTable,l=group(parent,'Round coffee table');
 cylinder(l,...c.centre,z+c.top-.04,z+c.top,c.radius,oak,32);cylinder(l,...c.centre,z,z+c.top-.04,c.radius*.55,oak,32);
 return g;
}
