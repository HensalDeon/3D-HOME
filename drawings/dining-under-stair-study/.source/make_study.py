"""24 Dec 2026: feasibility sketch only. Dining under the stair, TV on the Ensuite 1 wall. Nothing here feeds the plans or model."""
import json,math
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
R=Path(__file__).resolve().parents[3];OUT=Path(__file__).resolve().parents[1]
D=json.loads((R/'drawings/compact-v4/dimensions.json').read_text());F=json.loads((R/'model/src/fitout-layout.json').read_text())
# ---- proposal, plan metres (x north, y west) ----
N=dict(table=[.50,4.95,2.10,5.75],benchWall=[.15,5.70,2.05,6.10],benchRoom=[.50,4.60,2.10,4.95],
 tvUnit=[3.10,5.75,4.55,6.10],tv=[3.235,5.99,4.465,6.05],basin=[4.595,6.42,4.915,7.02],
 store=[.15,3.20,1.05,4.35],screen=[2.08,3.30,2.16,4.55],window=[-.07,5.00,.15,5.70],
 sofaFront=[4.25,1.42,5.78,2.20],sofaSide=[5.00,2.20,5.78,3.85],coffee=[4.22,3.00,.375])
soffit=lambda y:min(1.95,.74+(y-3.3)*.706)          # west flight, measured on the model; landing underside 1.95
HEAD=1.37                                           # tall adult sitting on a 0.45 m bench
dB=[(.50+.533*(i+.5),4.74) for i in range(3)];dA=[(.50+.533*(i+.5),5.92) for i in range(3)]
clear=[(round(x,2),y,round((soffit(y) if x<1.10 or y>5.2 else 1.95+(5.2-y)*.706),2)) for x,y in dB+dA]
seats=[(4.65,1.95),(5.15,1.95),(5.30,2.60),(5.30,3.10),(5.30,3.55)]
def cross(a,b,c,d):
 f=lambda p,q,r:(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return f(a,b,c)*f(a,b,d)<0 and f(c,d,a)*f(c,d,b)<0
walls=[((2.12,2.3),(2.12,3.2)),((3.03,2.3),(3.25,2.3)),((3.25,1.4),(3.25,2.3))]
def seen(screen):
 w=walls+([((2.12,screen[1]),(2.12,screen[3]))] if screen else [])
 r=[not any(cross(s,d,*k) for k in w) for s in seats for d in dA+dB];return round(100*sum(r)/len(r))
report=dict(headroom_over_each_diner_m=clear,tightest_head_gap_m=round(min(c[2] for c in clear)-HEAD,2),
 walkway_table_to_living_edge_m=round(3.25-2.10,2),bedroom_door_to_tv_unit_m=round(3.10-3.0,2),
 rear_route_beside_basin_m=round(5.78-4.915,3),rear_route_beside_tv_unit_m=round(5.78-4.55,2),
 tv_distance_m=[round(math.dist(s,(3.85,6.02)),1) for s in seats],tv_off_centre_deg=[round(math.degrees(math.atan2(abs(s[0]-3.85),6.02-s[1]))) for s in seats],
 diners_seen_from_sofa_pct=dict(open=seen(None),with_screen=seen(N['screen'])),open_floor_sofa_to_tv_unit_m=round(5.75-3.85,2))
# ---- drawing ----
S=118;W,H=2100,1210;im=Image.new('RGB',(W,H),'white');d=ImageDraw.Draw(im)
fnt=lambda s,b=False:ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial%s.ttf'%(' Bold' if b else ''),s)
INK='#25343b';WALL='#1f1f1f';OAK='#e2cba4';SOFA='#ddd6c8';GRN='#16796f';RED='#b5482f'
def T(x,y,s,size=17,col=INK,b=False,a='mm'):d.text((x,y),s,font=fnt(size,b),fill=col,anchor=a,align='center')
def plan(ox,new):
 P=lambda x,y:(ox+x*S,1130-(y-.9)*S)
 def box(b,fill=None,line=INK,w=2):
  a,c=P(b[0],b[3]),P(b[2],b[1]);d.rectangle([*a,*c],fill=fill,outline=line,width=w)
 def tx(x,y,s,size=16,col=INK,b=False):T(*P(x,y),s,size,col,b)
 rb=D['room_boxes_m']
 for k,c in [('g-stair','#f1f1ee'),('g-bath','#e6eff3'),('g-living','#fbf8f1'),('g-route','#fbf8f1')]:box(rb[k],c,c,0)
 box([2.05,2.3,3.25,6.1],'#fbf8f1','#fbf8f1',0)
 for b in [[-.07,.9,.15,8.6],[5.78,.9,6.0,8.6]]:box(b,WALL,WALL)
 for k,b in D['internal_wall_boxes_m']['GF'].items():
  if k=='stair_side':continue
  b=[b[0],max(b[1],.9),b[2],min(b[3],8.6)];box(b,WALL,WALL)
 box([3.25,1.2,5.78,1.42],WALL,WALL)
 for b in [[2.2,6.1,3.0,6.32],[2.05,2.08,2.85,2.3],[3.28,1.2,4.18,1.42],[4.7,8.32,5.6,8.5],[3.03,6.6,3.25,7.35]]:box(b,'white','white')
 for b in [[4.55,1.2,5.6,1.42],[5.78,3.9,6.0,5.4],[-.07,2.35,.15,3.15]]+([N['window']] if new else []):box(b,'#a9cdd6',RED if new and b==N['window'] else INK,3)
 # stair
 for i in range(5):box([2.05-.25*i-.25,2.3,2.05-.25*i,3.2] if i<4 else [.15,2.3,1.05,3.2],None,'#9aa3a3',1)
 for i in range(8):d.line([P(.15,3.2+.25*i),P(1.05,3.2+.25*i)],fill='#9aa3a3',width=1)
 for i in range(4):d.line([P(1.15,4.2+.25*i),P(2.05,4.2+.25*i)],fill='#c2c8c8',width=1)
 d.line([P(.15,5.2),P(2.05,5.2)],fill='#9aa3a3',width=1)
 tx(1.55,2.75,'stair up',14,'#7a8585')
 def person(x,y):p=P(x,y);d.ellipse([p[0]-20,p[1]-20,p[0]+20,p[1]+20],fill='#cfe3df',outline=GRN,width=2)
 if new:
  box(N['store'],'#efe3cc');tx(.60,3.78,'low\ncupboard',14)
  box(N['benchWall'],'#d6b98a');box(N['benchRoom'],'#d6b98a')
  for p in dA+dB:person(*p)
  box(N['table'],OAK);tx(1.30,5.35,'DINING for 6\n1.60 x 0.80',16,INK,True)
  box(N['screen'],'#c99a55');tx(2.52,3.95,'cane\nscreen',14,'#8a6426')
  box(N['tvUnit'],OAK);box(N['tv'],'#1b2326');tx(5.10,5.92,'TV up to\n55 inch',15,INK,True)
  box(N['basin'],'#cfe4ea');tx(5.33,6.72,'wash\nbasin',14)
  box(N['sofaFront'],SOFA);box(N['sofaSide'],SOFA);tx(5.02,1.82,'2 seats face the TV',14);tx(5.39,3.05,'3\nseats',14)
  c=N['coffee'];a,b=P(c[0]-c[2],c[1]+c[2]),P(c[0]+c[2],c[1]-c[2]);d.ellipse([*a,*b],fill=OAK,outline=INK,width=2)
  tx(3.45,4.55,'LIVING\nopen floor',17,GRN,True);tx(.62,6.22,'',12)
  for s in seats:d.line([P(*s),P(3.85,5.98)],fill='#9cc7c0',width=1)
  tx(.95,6.75,'BEDROOM 1',15,'#7a8585');tx(3.87,7.6,'ENSUITE 1',15,'#7a8585')
 else:
  L=F['living'];K=F['dining'];box([.69,3.2,1.04,5.45],OAK);box([.75,4.16,.80,5.12],'#1b2326');tx(1.42,4.64,'TV',17,INK,True)
  box([.69,5.48,1.04,6.10],'#cfe4ea');tx(1.42,5.8,'basin',14)
  box(L['divider']['box'],'#c99a55');box(L['sofa']['chaise'],SOFA);box(L['sofa']['main'],SOFA)
  c=L['coffeeTable'];a,b=P(c['centre'][0]-.375,c['centre'][1]+.375),P(c['centre'][0]+.375,c['centre'][1]-.375);d.ellipse([*a,*b],fill=OAK,outline=INK,width=2)
  box(K['bench'],'#d6b98a');box(K['roomBench'],'#d6b98a');box(K['table'],OAK);tx(4.95,4.5,'DINING\nfor 6',16,INK,True)
  tx(5.05,2.45,'SOFA',15);tx(.95,6.75,'BEDROOM 1',15,'#7a8585');tx(3.87,7.6,'ENSUITE 1',15,'#7a8585')
 tx(1.5,1.55,'KITCHEN',15,'#7a8585');tx(3.73,1.05,'front door',13,'#7a8585');tx(2.6,6.22,'bedroom door',12,'#7a8585');tx(5.15,8.42,'back door',12,'#7a8585')
T(60,50,'Dining under the stair, TV on the Ensuite 1 wall',34,INK,True,'lm')
T(60,92,'Space check, 24 Dec 2026. Drawn to scale from the current plan. A study only: nothing in the plans or model has changed.',18,'#66757b',False,'lm')
T(390,165,'TODAY',22,GRN,True);T(1120,165,'YOUR IDEA',22,GRN,True);plan(40,False);plan(770,True)
# section along the bay (looking south), y increases to the right
sx=lambda y:1560+(y-3.1)*165
sz=lambda z:640-z*165
T(1800,165,'SIDE VIEW UNDER THE STAIR',22,GRN,True)
pts=[(3.2,.67),(5.0,1.94),(5.2,1.95),(6.1,1.95)]
d.polygon([(sx(y),sz(z)) for y,z in pts]+[(sx(6.1),sz(2.12)),(sx(5.2),sz(2.12))]+[(sx(3.2),sz(.88))],fill='#d3d7d3',outline=INK)
d.rectangle([sx(6.1),sz(2.5),sx(6.32),sz(0)],fill=WALL);d.line([sx(3.1),sz(0),sx(6.32),sz(0)],fill=INK,width=3)
def r(y0,z0,y1,z1,f):d.rectangle([sx(y0),sz(z1),sx(y1),sz(z0)],fill=f,outline=INK,width=2)
r(4.95,.71,5.75,.75,OAK);r(5.32,0,5.38,.71,OAK);r(4.60,.40,4.95,.45,'#d6b98a');r(5.70,0,6.10,.45,'#d6b98a')
for y in (4.74,5.92):
 d.rounded_rectangle([sx(y-.11),sz(1.10),sx(y+.11),sz(.45)],14,fill='#cfe3df',outline=GRN,width=2);d.ellipse([sx(y-.10),sz(HEAD),sx(y+.10),sz(1.12)],fill='#cfe3df',outline=GRN,width=2)
for y in (4.74,5.92):
 d.line([sx(y),sz(HEAD+.02),sx(y),sz(soffit(y))],fill=RED,width=3);T(sx(y)-(34 if y<5 else 0),sz(soffit(y))-(46 if y<5 else 48),'%.2f m'%soffit(y),17,RED,True)
T(sx(3.75),sz(.32),'low cupboard',14);r(3.2,0,4.35,.62,None)
T(1800,680,'Lowest seat: %d cm of space above a tall diner'%round(report['tightest_head_gap_m']*100),17,RED,True)
y=750;T(1530,y,'WHAT THE CHECK FOUND',20,GRN,True,'lm')
s=report['diners_seen_from_sofa_pct']
for t in ['Six people fit, on two benches','%.2f m walkway from table to living'%report['walkway_table_to_living_edge_m'],'TV is %.1f to %.1f m from the sofa'%(min(report['tv_distance_m']),max(report['tv_distance_m'])),
 '%.1f m of open floor in front of the TV unit'%report['open_floor_sofa_to_tv_unit_m'],'Back route is %.2f m beside the new basin'%report['rear_route_beside_basin_m'],
 'Diners in view from the sofa: %d%% open,'%s['open'],'   %d%% with the cane screen'%s['with_screen'],'','To decide or confirm','The wash basin has to move','A new small south window (red outline)','   gives the table daylight; engineer to check','The front window can reflect in the TV by day']:
 y+=32;T(1530,y,t,17,GRN if t.startswith('To decide') else INK,t.startswith('To decide'),'lm')
im.save(OUT/'dining-under-stair.png');print(json.dumps(report,indent=1))
