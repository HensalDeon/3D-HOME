"""24 Dec 2026: option C. Basin stays, table goes back under the stair, wash area separated by a cane panel and bench back. Sketch only.
Heights in the text are the lowest measured on the stair meshes of the model, 0.12 m around each head."""
import json,contextlib,io
with contextlib.redirect_stdout(io.StringIO()):import make_study as m
from PIL import Image,ImageDraw
S=m.S;im=Image.new('RGB',(2100,1180),'white');m.d=ImageDraw.Draw(im);d=m.d;T=m.T;HEAD=m.HEAD
C=dict(basin=[.69,5.48,1.04,6.10],stand=[1.04,5.48,1.64,6.10],cane=[.15,5.41,1.25,5.45],back=[1.25,5.41,2.05,5.45],far=[.15,5.03,2.05,5.41],
 table=[.45,4.33,2.10,5.08],near=[1.15,4.00,2.10,4.33],stool=[2.12,4.53,2.47,4.88],store=[.15,3.20,1.05,4.10],window=[-.07,4.62,.15,5.32])
soff=lambda x,y:m.soffit(y) if x<1.10 else (min(2.69,1.95+(5.2-y)*.706) if y<5.2 else 1.95)
far=[(.72,5.20),(1.25,5.20),(1.78,5.20)];near=[(1.42,4.17),(1.90,4.17)];end=[(2.32,4.70)]
rep=dict(far=[round(soff(*p),2) for p in far],near=[round(soff(*p),2) for p in near],sixth_inside=round(soff(.72,4.17),2),wash_width=round(6.10-5.45,2),stool_past_stair=round(2.47-2.20,2),table_past_opening=round(2.10-2.20,2),window_soffit=round(m.soffit(4.62),2))
print(rep)
P=lambda x,y:(40+x*S,1130-(y-.9)*S)
def box(b,f=None,l=m.INK,w=2):a,c=P(b[0],b[3]),P(b[2],b[1]);d.rectangle([*a,*c],fill=f,outline=l,width=w)
def tx(x,y,s,z=15,c=m.INK,b=False):T(*P(x,y),s,z,c,b)
rb=m.D['room_boxes_m']
for k,c in [('g-stair','#f1f1ee'),('g-bath','#e6eff3'),('g-living','#fbf8f1'),('g-route','#fbf8f1')]:box(rb[k],c,c,0)
box([2.05,2.3,3.25,6.1],'#fbf8f1','#fbf8f1',0)
for b in [[-.07,.9,.15,8.6],[5.78,.9,6,8.6],[3.25,1.2,5.78,1.42]]:box(b,m.WALL,m.WALL)
for k,b in m.D['internal_wall_boxes_m']['GF'].items():
 if k!='stair_side':box([b[0],max(b[1],.9),b[2],min(b[3],8.6)],m.WALL,m.WALL)
for b in [[2.2,6.1,3.0,6.32],[2.05,2.08,2.85,2.3],[3.28,1.2,4.18,1.42],[4.7,8.32,5.6,8.5],[3.03,6.6,3.25,7.35]]:box(b,'white','white')
for b in [[4.55,1.2,5.6,1.42],[5.78,3.9,6,5.4],[-.07,2.35,.15,3.15]]:box(b,'#a9cdd6',m.INK,3)
box(C['window'],'#a9cdd6',m.RED,3)
for i in range(5):box([1.8-.25*i,2.3,2.05-.25*i,3.2] if i<4 else [.15,2.3,1.05,3.2],None,'#9aa3a3',1)
tx(1.55,2.75,'stair up',14,'#7a8585');box(C['store'],'#efe3cc');tx(.60,3.65,'low\ncupboard',14)
for k in ('far','near'):box(C[k],'#d6b98a')
box(C['stool'],'#d6b98a')
for x,y in far+near+end:p=P(x,y);d.ellipse([p[0]-19,p[1]-19,p[0]+19,p[1]+19],fill='#cfe3df',outline=m.GRN,width=2)
box(C['table'],m.OAK);tx(1.27,4.72,'DINING for 6',16,m.INK,True)
box(C['cane'],'#c99a55');box(C['back'],m.OAK)
box(C['stand'],None,m.GRN,1);box(C['basin'],'#9fcbd8',m.RED,3);tx(1.34,5.79,'wash\nbasin',14,m.RED,True)
o=m.N;box(o['tvUnit'],m.OAK);box(o['tv'],'#1b2326');tx(5.1,5.92,'TV',16,m.INK,True);box(o['sofaFront'],m.SOFA);box(o['sofaSide'],m.SOFA);tx(5.02,1.82,'SOFA')
c=o['coffee'];a,e=P(c[0]-c[2],c[1]+c[2]),P(c[0]+c[2],c[1]-c[2]);d.ellipse([*a,*e],fill=m.OAK,outline=m.INK,width=2);tx(4.05,4.6,'LIVING',17,m.GRN,True)
for x,y,s in [(.95,6.75,'BEDROOM 1'),(3.87,7.6,'ENSUITE 1'),(1.5,1.55,'KITCHEN'),(3.73,1.05,'front door'),(2.6,6.22,'bedroom door'),(5.15,8.42,'back door'),(5.2,7.2,'passage\nstays clear')]:tx(x,y,s,13,'#7a8585')
T(60,50,'Basin stays, table goes back under the stair',34,m.INK,True,'lm');T(60,92,'Option C, space check, 24 Dec 2026. Drawn to scale. A study only: nothing in the plans or model has changed.',18,'#66757b',False,'lm')
T(390,165,'C / PLAN',20,m.GRN,True)
# side view: low flight in front of the inner seats, higher ceiling over the two stair-side seats
K=205;sx=lambda y:820+(y-3.1)*K;sz=lambda z:760-z*K
T(1140,165,'SIDE VIEW',20,m.GRN,True)
d.polygon([(sx(3.2),sz(.67)),(sx(5.0),sz(1.94)),(sx(5.2),sz(1.95)),(sx(6.1),sz(1.95)),(sx(6.1),sz(2.12)),(sx(5.2),sz(2.12)),(sx(3.2),sz(.88))],fill='#d3d7d3',outline=m.INK)
d.rectangle([sx(6.1),sz(2.5),sx(6.32),sz(0)],fill=m.WALL);d.line([sx(3.1),sz(0),sx(6.32),sz(0)],fill=m.INK,width=3)
def r(y0,z0,y1,z1,f):d.rectangle([sx(y0),sz(z1),sx(y1),sz(z0)],fill=f,outline=m.INK,width=2)
r(5.03,0,5.41,.45,'#d6b98a');r(5.41,0,5.45,1.90,'#c99a55');r(4.33,.71,5.08,.75,m.OAK);r(4.68,0,4.74,.71,m.OAK);r(4.0,.40,4.33,.45,'#d6b98a');r(3.2,0,3.95,.62,None);T(sx(3.57),sz(.3),'low\ncupboard',14)
r(5.48,.56,6.10,.86,'#9fcbd8');T(sx(5.79),sz(.71),'basin',15);r(5.59,1.0,5.99,1.8,'#dcecef');T(sx(5.79),sz(1.4),'mirror',14)
def man(y,col,fill):
 d.rounded_rectangle([sx(y-.11),sz(1.10),sx(y+.11),sz(.45)],14,fill=fill,outline=col,width=2);d.ellipse([sx(y-.10),sz(HEAD),sx(y+.10),sz(1.12)],fill=fill,outline=col,width=2)
man(5.20,m.GRN,'#cfe3df');man(4.17,m.GRN,None)
T(sx(5.2),sz(2.24),'1.95 m',17,m.RED,True);d.line([sx(5.2),sz(HEAD+.02),sx(5.2),sz(1.95)],fill=m.RED,width=3)
T(1140,800,'The stair-side pair (outline) sit beside the low slope, not under it.',16,m.RED,True);T(1140,824,'Above them the clear height is about 2.55 m.',16,m.RED,True)
y=230
for h,ls in [('What works',['Basin and its pipes do not move','Table stays inside the stair bay','Three seats on the wash side, 1.87 m clear','Two seats on the stair side, high ceiling','Sixth seat: a stool at the open end','Cane panel beside the basin, then a low','   bench back, so washing feels open']),
 ('What to know',['The inner corner on the stair side is only','   about 1.2 m high, so no seat there','With the stool in use, it stands 0.27 m','   past the stair; otherwise it tucks in','Wash space is %.2f m wide'%rep['wash_width'],'Small new window (red outline): optional,','   engineer to check'])]:
 T(1530,y,h,20,m.GRN,True,'lm')
 for s in ls:y+=32;T(1530,y,s,17,m.INK,False,'lm')
 y+=70
im.save(m.OUT/'option-c-basin-stays.png')
