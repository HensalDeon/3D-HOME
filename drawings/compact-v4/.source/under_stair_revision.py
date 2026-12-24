"""Ground stair, washbasin and the dining under the stair, shared with the 3D model."""
from pathlib import Path
import json
from reportlab.lib.colors import HexColor, white
import make_ensuite_plans as h
import make_roof_study as roof
L=json.loads((Path(__file__).resolve().parents[3]/'model/src/under-stair-layout.json').read_text())
R=3/17
ST=L['structure']   # R6 conceptual RCC stair, shared with the 3D model
WAIST,LAND,FIN=ST['waist'],ST['landingSlab'],ST['finish']
SLOPE=(.25**2+R**2)**.5
WZONE=(WAIST+FIN)*SLOPE/.25   # vertical construction zone under the finished nosing line
LZONE=LAND+FIN                # landing slab plus its finish
NOSE=lambda d: 12*R+(d-.9)*4*R   # R9: upper-flight waist top, the internal-corner line one riser
                                 # below the nosing line, against distance from the bedroom wall.
                                 # 4 risers over 1.0 m (was 7 over 1.75 m), landing raised to 12R.
WALL=L['bedroomWallFace']
OLD_GROUND=h.ground
OLD_STAIR=h.stair
OAK=HexColor('#b69873'); CARCASS=HexColor('#e3cfaf'); BASIN=HexColor('#dce8e2'); SLAB=HexColor('#d2d6d3'); SEAT=HexColor('#ece5d8')

def steps():
 # R9: starter grows from 2 to 5 risers (S-going, using the nook beside the old riser 1); west
 # flight keeps its R2 tread positions, renumbered 3 risers higher; intermediate landing rises
 # from 9R to 12R; upper flight shrinks from 7 to 4 risers, arrival landing grows to y = 4.2.
 s=[([1.8-i*.25,2.3,2.05-i*.25,3.2],(i+1)*R) for i in range(4)]
 s += [([.15,2.3,1.05,3.2],5*R)]
 s += [([.15,3.2+i*.25,1.05,3.45+i*.25],(6+i)*R) for i in range(6)]
 s += [([.15,5.2,2.05,6.1],12*R)]
 s += [([1.15,4.95-i*.25,2.05,5.2-i*.25],(13+i)*R) for i in range(4)]
 s += [([1.15,2.3,2.05,4.2],3)]
 return s

def stair(p,floor,show_passage=True,continue_to_roof=False,show_stair_passage=True):
 if floor!='GF':return OLD_STAIR(p,floor,show_passage,continue_to_roof,show_stair_passage)
 p.fill_rect(.15,2.3,2.05,6.1,HexColor('#f4f5f3'))
 # R9: the upper flight is now only 4 risers (indices 12-15) plus the arrival (16); everything
 # from the intermediate landing (index 11) onward is dashed as overhead, same convention as R6.
 for i,(b,z) in enumerate(steps()):
  p.rect(*b,h.MUTED if i>=12 else h.INK,.45,dash=[2,2] if i>=12 else None)
 p.rect(*L['stair']['landingExtension'],h.INK,.45)
 p.line(.15,5.2,1.05,5.2,h.PALE,1)
 structure_plan(p)
 # R9: the basin has its own archway (y = 5.2-6.1). Route drawn from it to the standing zone.
 p.polyline([(2.9,5.65),(2.15,5.65),(1.7,5.5)],h.TEAL,.9,True)
 p.text(1.3,2.48,'UP / S',4.6,True,col=h.TEAL)
 if show_passage:p.text(2.63,4.25,'OPEN ACCESS',4.5,rot=90,col=h.MUTED)

def structure_plan(p,label=True):
 """R6 conceptual RCC support zones in plan: they sit inside walls and slab edges that already
 exist, so no room, no under-stair function and no living-area floor area is taken."""
 for zone in ST['beamZones']:
  b=zone['box']
  p.fill_rect(*b,HexColor('#c8ccc6'))
  p.rect(*b,h.INK,.35,dash=[2,1.5])
 if label:
  p.text(1.10,6.26,'LANDING BEAM ZONE / TO BE DESIGNED',3.4,col=h.MUTED)

def poly(p,pts,fill=None,stroke=None,lw=.6):
 c=p.c;c.saveState()
 if fill:c.setFillColor(fill)
 if stroke:c.setStrokeColor(stroke);c.setLineWidth(lw)
 q=c.beginPath();q.moveTo(p.X(pts[0][0]),p.Y(pts[0][1]))
 for x,y in pts[1:]:q.lineTo(p.X(x),p.Y(y))
 q.close();c.drawPath(q,fill=1 if fill else 0,stroke=1 if stroke else 0);c.restoreState()

def basin(p,detail=False):
 w=L['wash']
 # The basin stands under the landing, facing east, with its mirror on the oak backing panel.
 b=w['box'];cy=(b[1]+b[3])/2
 p.fill_rect(*b,BASIN);p.rect(*b,h.TEAL,.7);p.rect(b[0]+.04,b[1]+.05,b[2]-.03,b[3]-.05,h.TEAL,.4)
 p.text((b[0]+b[2])/2,cy,'BASIN',3.8 if detail else 3.3,rot=90,col=h.TEAL)
 p.rect(*w['standing'],h.TEAL,.6,dash=[2,2])
 my=w['mirror']['y'];mf=w['finish']['panelling']['box'][2]+.012
 p.line(mf,my[0],mf,my[1],h.GLASS,1.2)
 p.polyline([(w['faceX']+.06,cy),(w['faceX']+.42,cy)],h.TEAL,.7,True)

def size(b): return f'{b[2]-b[0]:.2f} x {b[3]-b[1]:.2f}'


def dining(p, detail=False):
    D, SCREEN, CUP = h.LIVING['dining'], h.LIVING['washScreen'], h.LIVING['cupboard']; INK, MUTED, TEAL, OAKLIGHT, solid = h.INK, h.MUTED, h.TEAL, h.OAKLIGHT, h.solid
    k = 1.25 if detail else 1
    c = CUP; solid(p, [c['x'][0], c['y'][0], c['x'][1], c['y'][1]], OAKLIGHT)
    p.line(c['x'][1]-.02, (c['y'][0]+c['y'][1])/2, c['x'][1]+.02, (c['y'][0]+c['y'][1])/2, INK, .5)
    p.text(sum(c['x'])/2, sum(c['y'])/2-.03, 'LOW CUPBOARD', 3.6*k, col=INK)
    solid(p, D['farBench'], SEAT); solid(p, D['nearBench'], SEAT)
    p.rect(*D['stoolInUse'], MUTED, .4, dash=[1.5, 1.2])
    solid(p, D['stool'], SEAT); solid(p, D['table'], OAKLIGHT, .6)
    t = D['table']
    p.text((t[0]+t[2])/2, (t[1]+t[3])/2+.02, 'DINING FOR 6', 5.2*k, True, col=INK)
    p.text((t[0]+t[2])/2, (t[1]+t[3])/2-.13, size(t), 4.4*k, col=INK)
    for x, y in D['seats'][:5]: p.circle(x, y, .13, TEAL, .45)
    w = SCREEN; a = w['tall']
    p.fill_rect(*a, h.OAK); p.fill_rect(w['solidTo'], a[1]+.018, a[2]-w['frame'], a[3]-.018, white); p.rect(*a, INK, .4)
    solid(p, w['low'], h.OAK, .35)


def fixtures(p, detail=False):
    basin(p, detail); dining(p, detail)
    p.rect(2.05, 5.2, 2.2, 6.1, h.TEAL, .6, dash=[2, 2])
    if detail: p.wall(.15, 6.1, 2.3, 6.1+h.MAIN['GF'])


class GroundProxy:
 def __init__(self,p):self.p=p
 def __getattr__(self,n):return getattr(self.p,n)
 def wall(self,*a,**kw):
  if list(a[:4])==[3.05,0,3.15,h.D+h.grow('GF')]:
   # The rear wall grew outward in R8. Match the current full-length partition, so the
   # former passage stays open to living/dining in the PDF as it already does in 3D.
   self.p.wall(3.05,0,3.15,2.3);self.p.wall(3.05,6.1,3.15,a[3])
  elif list(a[:4])==[2.05,2.3,2.2,6.1]:
   # R10: only the stair-entry jamb (y = 2.3-3.2) is still blockwork at plan-cut height. From
   # y = 3.2 to 5.2 the partition is open below +2.10 m; the last 0.90 m is the basin archway.
   self.p.wall(2.05,2.3,2.2,3.2)
  else:self.p.wall(*a,**kw)
 def opening(self,*a,**kw):
  if a[0]==3.05 and a[1] in [2.45,5.2]:return
  if a[0]==2.05 and a[1]==2.35:a=(2.05,2.3,.9,*a[3:])
  self.p.opening(*a,**kw)

def ground(p):
 OLD_GROUND(GroundProxy(p));fixtures(p)
 # Dashed lines denote the existing overhead header, not a floor-level partition.
 p.rect(*L['wallOpening']['box'],h.BLUE,.55,dash=[2,2])
 p.text(2.22,3.45,'HEADER OVER +2.10 TO +2.85',3.6,rot=90,col=h.BLUE)  # clear of the stool

RAKE=4*R
def lower_soffit(y):
 """Underside of the lower/west flight at plan y, in this set's construction convention: the
 internal-corner line of the flight less the waist construction zone, stepping to the flat 12R
 landing slab soffit once the flight ends at y = 4.70."""
 if y<=4.7:return 5*R+(y-3.2)*(6*R/1.5)-WZONE
 return 12*R-LZONE

def wash_section(q,U):
 """The basin in the bay section; U maps plan y to the section horizontal axis."""
 w=L['wash'];fin=w['finish'];b=w['box']
 # The oak backing panel behind the vanity.
 q.fill_rect(U(b[1]),0,U(b[3]),fin['panelling']['top'],OAK)
 q.rect(U(b[1]),0,U(b[3]),fin['panelling']['top'],h.INK,.35)
 # Floating vanity: oak carcass, stone counter, R20 under-counter basin let into the counter.
 va=fin['vanity']
 q.fill_rect(U(b[1]),va['carcass'][0],U(b[3]),va['carcass'][1],CARCASS)
 q.rect(U(b[1]),va['carcass'][0],U(b[3]),va['carcass'][1],h.INK,.55)
 q.fill_rect(U(b[1]),va['counter'][0],U(b[3]),va['counter'][1],h.INK)
 bw=fin['bowl']['box'];bz=fin['bowl']['z']
 q.fill_rect(U(bw[1]),bz[0],U(bw[3]),bz[1],BASIN);q.rect(U(bw[1]),bz[0],U(bw[3]),bz[1],h.TEAL,.5)
 # R20: plain mirror in a thin oak frame on the backing, with one charcoal sconce above it.
 mz=w['mirror']['z'];my=w['mirror']['y'];gz=fin['mirror']['z'];gy=fin['mirror']['box'][1::2]
 q.fill_rect(U(my[0]),mz[0],U(my[1]),mz[1],OAK);q.rect(U(my[0]),mz[0],U(my[1]),mz[1],h.INK,.4)
 q.fill_rect(U(gy[0]),gz[0],U(gy[1]),gz[1],h.GLASS)
 sc=fin['sconce'];q.fill_rect(U(sc['at'][1]-sc['radius']),sc['z'][0],U(sc['at'][1]+sc['radius']),sc['z'][1],h.INK)
 q.text((U(b[1])+U(b[3]))/2,mz[1]-.10,'MIRROR TOP +%.2f'%mz[1],2.9,col=h.TEAL)
 q.text((U(b[1])+U(b[3]))/2,va['counter'][1]+.20,'RIM +%.2f'%w['height'],3.0,col=h.TEAL)

def section(p):
 # Developed paths: GF now 5 + 7 + (4 + arrival) risers under R9; roof stair is 3 + 9 + (4 + arrival) since 23 Dec 2026. Every
 # flight is a continuous RCC waist slab and every turn a landing slab, so nothing reads as floating.
 for x0,x1,z in [(-.35,5.7,roof.GF),(-.35,0,roof.FF),(5.8,6.35,roof.FF),(5.3,5.85,roof.RF)]:
  p.fill_rect(x0,z-.15,x1,z,SLAB)
 for z0,groups in [(roof.GF,[(5,.9),(7,1.4),(5,0)]),(roof.FF,[(3,.9),(9,.9),(5,0)])]:
  top=[(0,z0)];bot=[];x=0;z=z0
  for count,landing in groups:
   fx,fz=x,z
   for i in range(count):
    z+=R;top.append((x,z))
    if i<count-1:x+=.25;top.append((x,z))
   # The waist soffit is the nosing line dropped by one construction zone; it dies into the
   # slab or landing it springs from at each end.
   bot+=[(fx,fz-WZONE),(x,z-R-WZONE)]
   if landing:
    bot+=[(x,z-LZONE)];x+=landing;top.append((x,z));bot+=[(x,z-LZONE)]
  poly(p,top+bot[::-1],SLAB,h.INK,.85)
  p.text(2.7,z0+.25,'5 + 7 + 5 / GF (R9)' if z0==roof.GF else '3 + 9 + 5 / TO ROOF',5,col=h.TEAL)
  p.text(2.7,z0+.05,'CONTINUOUS RCC WAIST SLAB / LANDING SLAB',3.8,col=h.MUTED)
 p.fill_rect(-.1,roof.COVER_UNDER,5.7,roof.COVER_TOP,SLAB)
 p.dims('y',6.0,roof.RF,[2.4],size=6,side=-1)
 for z,t in [(roof.GF,'GF +0.45'),(roof.FF,'FF +3.45'),(roof.RF,'ROOF +6.45'),(9,'COVER +9.00')]:roof.level(p,z,t)
 p.text(2.5,-.25,'UNFOLDED PATHS / NOT HORIZONTAL SET-OUT / %d mm WAIST + %d mm FINISH, INDICATIVE'%(WAIST*1000,FIN*1000),5,col=h.MUTED)

def install():
 h.stair=stair;h.ground=ground;roof.section=section
