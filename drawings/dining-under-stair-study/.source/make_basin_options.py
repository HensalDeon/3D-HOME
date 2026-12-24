"""24 Dec 2026: two places for the wash basin that keep it out of the back passage. Sketch only."""
import math,json,contextlib,io
with contextlib.redirect_stdout(io.StringIO()):import make_study as m
from PIL import Image,ImageDraw
S=m.S;W,H=2100,1330;im=Image.new('RGB',(W,H),'white');m.d=ImageDraw.Draw(im);d=m.d;T=m.T
base={k:v for k,v in m.N.items()}
A=dict(base,basin=[1.06,3.80,1.41,4.40],stand=[1.41,3.75,2.01,4.45],cane=[1.10,4.49,2.12,4.55],store=[.15,3.20,1.05,3.75],panel=[1.03,3.75,1.06,4.45])
B=dict(tvUnit=base['tvUnit'],tv=base['tv'],sofaFront=base['sofaFront'],sofaSide=base['sofaSide'],coffee=base['coffee'],
 table=[1.20,3.95,2.70,4.75],b1=[1.20,3.60,2.70,3.95],b2=[1.20,4.72,2.70,5.07],basin=[.69,5.48,1.04,6.10],stand=[1.04,5.48,1.64,6.08],store=[.15,3.20,1.05,5.40])
dinA=m.dB+m.dA;dinB=[(1.45+.5*i,y) for i in range(3) for y in (3.76,4.91)]
def pct(din,scr):
 w=m.walls+([((scr[0],4.52),(scr[2],4.52))] if scr else []);r=[not any(m.cross(s,p,*k) for k in w) for s in m.seats for p in din];return round(100*sum(r)/len(r))
# overlap checks between fixed pieces
def hit(a,b):return min(a[2],b[2])-max(a[0],b[0])>1e-6 and min(a[3],b[3])-max(a[1],b[1])>1e-6
for n,o,ks in [('A',A,['table','benchWall','cane','basin','stand','store','tvUnit','sofaFront','sofaSide']),('B',B,['table','basin','stand','b1','store','tvUnit','sofaFront','sofaSide'])]:
 for i,a in enumerate(ks):
  for b in ks[i+1:]:
   if hit(o[a],o[b]) and {a,b}!={'table','benchWall'}:print(n,'overlap',a,b)
rep=dict(A_seen=pct(dinA,A['cane']),B_seen=pct(dinB,None),A_nook_depth=round(4.49-3.2,2),A_stand_to_living=round(3.25-2.05,2),A_stand_headroom=round(1.95+(5.2-4.45)*.706,2),
 B_table_past_stair=round(2.70-2.05,2),B_table_to_tvunit=round(math.dist((2.70,5.07),(3.10,5.75)),2),B_table_to_sofa=round(4.25-2.70,2),B_bench_to_stair=round(3.60-3.2,2));print(json.dumps(rep))
def draw(ox,o,kind):
 P=lambda x,y:(ox+x*S,1130-(y-.9)*S)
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
 if kind=='A':box(m.N['window'],'#a9cdd6',m.RED,3)
 for i in range(5):box([1.8-.25*i,2.3,2.05-.25*i,3.2] if i<4 else [.15,2.3,1.05,3.2],None,'#9aa3a3',1)
 for i in range(8):d.line([P(.15,3.2+.25*i),P(1.05,3.2+.25*i)],fill='#9aa3a3',width=1)
 for i in range(5):d.line([P(1.15,4.2+.25*i),P(2.05,4.2+.25*i)],fill='#c2c8c8',width=1)
 tx(1.55,2.75,'stair up',14,'#7a8585');box(o['store'],'#efe3cc');tx(.60,3.48 if kind=='A' else 4.3,'low\ncupboard',14)
 box(o['stand'],None,m.GRN,1)
 if kind=='A':
  box(o['benchWall'],'#d6b98a');box(o['benchRoom'],'#d6b98a');din=dinA;box(o['panel'],m.OAK);box(o['cane'],'#c99a55');tx(2.52,4.52,'cane\nscreen',14,'#8a6426')
 else:box(o['b1'],'#d6b98a');box(o['b2'],'#d6b98a');din=dinB
 for x,y in din:p=P(x,y);d.ellipse([p[0]-19,p[1]-19,p[0]+19,p[1]+19],fill='#cfe3df',outline=m.GRN,width=2)
 box(o['table'],m.OAK);t=o['table'];tx((t[0]+t[2])/2,(t[1]+t[3])/2,'DINING for 6',16,m.INK,True)
 box(o['basin'],'#9fcbd8',m.RED,3);b=o['stand'];tx((b[0]+b[2])/2,(b[1]+b[3])/2,'wash\nbasin',14,m.RED,True)
 box(o['tvUnit'],m.OAK);box(o['tv'],'#1b2326');tx(5.1,5.92,'TV',16,m.INK,True);box(o['sofaFront'],m.SOFA);box(o['sofaSide'],m.SOFA);tx(5.02,1.82,'SOFA')
 c=o['coffee'];a,e=P(c[0]-c[2],c[1]+c[2]),P(c[0]+c[2],c[1]-c[2]);d.ellipse([*a,*e],fill=m.OAK,outline=m.INK,width=2);tx(4.05,4.6,'LIVING',17,m.GRN,True)
 for x,y,s in [(.95,6.75,'BEDROOM 1'),(3.87,7.6,'ENSUITE 1'),(1.5,1.55,'KITCHEN'),(3.73,1.05,'front door'),(2.6,6.22,'bedroom door'),(5.15,8.42,'back door'),(5.2,7.2,'passage\nstays clear')]:tx(x,y,s,13,'#7a8585')
T(60,50,'Two better places for the wash basin',34,m.INK,True,'lm');T(60,92,'Space check, 24 Dec 2026. Drawn to scale. A study only: nothing in the plans or model has changed.',18,'#66757b',False,'lm')
T(390,165,'A / WASH CORNER BESIDE THE TABLE',20,m.GRN,True);T(1120,165,'B / BASIN STAYS, TABLE SLIDES OUT',20,m.GRN,True);draw(40,A,'A');draw(770,B,'B')
y=230
for h,ls in [('A / Wash corner (suggested)',['Basin faces the living, like today','User stands inside the stair bay,','   not in any walkway','Cane screen between basin and table',f"Diners in view from the sofa: {rep['A_seen']}%",'A 0.70 m oak panel with the mirror','   replaces some stair railing bars','Water and drain are a new run']),
 ('B / Basin stays where it is',['No plumbing change','Full height above every seat',f"Table stands {rep['B_table_past_stair']:.2f} m out past the stair",f"Diners in view from the sofa: {rep['B_seen']}%",'Less open floor in the middle'])]:
 T(1530,y,h,20,m.GRN,True,'lm')
 for s in ls:y+=32;T(1530,y,s,17,m.INK,False,'lm')
 y+=70
im.crop((0,0,2100,1180)).save(m.OUT/'basin-options.png')
