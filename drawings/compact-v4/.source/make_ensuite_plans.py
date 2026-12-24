#!/usr/bin/env python3
"""Compact concept v4. Run with reportlab and pymupdf installed.
Geometry is metres; output is A3 vector PDF plus SVG/PNG review sheets.
Original v2 is preserved. Elevation opening locations derive from plan data.
"""
from pathlib import Path
import math, json, textwrap
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A3, landscape
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor, Color, white, black
from make_plans import Plan, GREY_FURN

ROOT = Path(__file__).resolve().parent
STORAGE = json.loads((ROOT.parents[2] / 'model/src/storage-layout.json').read_text())
STAIR_PASSAGE = json.loads((ROOT.parents[2] / 'model/src/stair-passage-layout.json').read_text())
UNDER_STAIR = json.loads((ROOT.parents[2] / 'model/src/under-stair-layout.json').read_text())
# R20 fit-out and exterior finishes, shared with the 3D model.
FITOUT = json.loads((ROOT.parents[2] / 'model/src/fitout-layout.json').read_text())
OUT = ROOT / 'compact-v4'
PAGE = landscape(A3)
INK=HexColor('#25343b'); MUTED=HexColor('#60747c'); TEAL=HexColor('#197a77')
PALE=HexColor('#eaf3ef'); SAND=HexColor('#f0e7d9'); WOOD=HexColor(FITOUT['exterior']['timber'])
GRAIN=HexColor(FITOUT['exterior']['timberGrain'])
DARK=HexColor('#42494d'); WALL=HexColor('#f1eeE8'); GLASS=HexColor('#b1c7c9')
BLUE=HexColor('#457b9d'); ROSE=HexColor('#f3e6df'); LINE=HexColor('#bdcbc9')
W,D=6.0,9.7
# Wall thicknesses, all FINISHED, INCLUDING PLASTER. 24 Dec 2026, owner decision: the thicknesses follow
# the builder's own plan (HENSAL PLAN FINAL), while the rooms and layout stay ours. Ground floor: outside
# walls and main inside walls 220 mm (were 220 / 150). First floor: outside and main inside walls 180 mm
# (were 170 / 150). Rear walls of the ensuites 180 mm and light partitions 120 mm (were 150) on both floors.
# The headed stair-side wall stays 150 mm; the builder has no wall there. R8 hybrid growth: the
# west wall grows outward into the 2.70 m parking strip and the rear wall into the 4.10 m garden,
# while the east and front walls thicken inward so the 1.00 m path and 3.00 m front yard keep
# their setbacks. Every inner face the stair and the under-stair unit depend on stays put.
EXT={'GF':.22,'FF':.18}
MAIN={'GF':.22,'FF':.18}
REAR_WALL,SLIM,STAIR_SIDE=.18,.12,.15
WALL_SPEC={'main_mm':{'GF':220,'FF':180},'ensuite_rear_mm':180,'light_partition_mm':120,'stair_side_header_mm':150,
           'basis':'finished thickness including plaster','source':'24 Dec 2026, owner decision: thicknesses from the builder plan HENSAL PLAN FINAL; rooms and layout stay as in this set',
           'method':'thicker walls grow into the southwest bedrooms, kitchen, study and bathrooms; stair, basin, facades, living side of the central wall and first-floor passage width stay fixed',
           'masonry_and_plaster_build_up':'About 200, 150 and 100 mm masonry units with plaster on both faces; coats must total 220, 180 and 120 mm. Do not add plaster outside this allowance.',
           'wet_finish_note':'Bathroom dimensions are to plastered wall faces; final tile build-up requires coordination.'}
def grow(floor):
 """How far this floor's west and rear outer faces sit beyond the nominal envelope."""
 return EXT[floor]-.15
def west(floor):
 """West outer face. Avoids a negative zero on the floor that does not grow."""
 g=grow(floor);return -g if g else 0.0
def envelope(floor):
 return (west(floor),0,W,D+grow(floor))
AREA=W*D
def floor_area(floor):
 g=grow(floor);return (W+g)*(D+g)
GF_AREA=floor_area('GF');FF_AREA=floor_area('FF')
SQFT=AREA/0.09290304
GF_SQFT=GF_AREA/0.09290304;FF_SQFT=FF_AREA/0.09290304

# R17: shared finished face lines, rather than independently expanded wall centrelines. 24 Dec 2026: the
# central wall keeps its north face at x = 3.25 on both floors, so living, sit-out and facades do not move.
SPINE={f:[round(3.25-t,3),3.25] for f,t in MAIN.items()}
BATH_DIVIDER=[4.475,4.595]
BATH_FRONT={f:[6.10,round(6.10+t,3)] for f,t in MAIN.items()}
BATH_REAR=[8.32,8.50]
KITCHEN_BACK=[2.08,2.30]
OUTDOOR_WALL={f:[1.20,round(1.20+t,3)] for f,t in MAIN.items()}
GALLERY_WALL=[2.405,2.525]
# Clear strip of the first-floor passage; its guard stands in the band between the stair and this line.
PASSAGE_EDGE=STAIR_PASSAGE['passage']['clearBox'][0]
WC_SPEC={'projection_m':.55,'width_m':.36,'type':'compact WC with concealed cistern',
         'installation_note':'Maximum installed projection 550 mm from finished wall; coordinate cistern/carrier within the wall/service construction without taking space from the published clear room. Larger fixtures require a fresh clearance check.'}

def internal_walls(floor):
 """Finished wall bands; preserve stairs and the 900 mm passage."""
 n=5.85-grow(floor);sp,bf=SPINE[floor],BATH_FRONT[floor]
 boxes={
  'front_spine':[sp[0],0,sp[1],2.3],
  'rear_spine':[sp[0],bf[0],sp[1],D+grow(floor)],
  'kitchen_study_back':[.15,KITCHEN_BACK[0],sp[1],KITCHEN_BACK[1]],
  'bedroom_front':[.15,bf[0],sp[1],bf[1]],
  'stair_side':[2.05,2.3,round(2.05+STAIR_SIDE,3),6.1],
  'ensuite_front':[sp[1],bf[0],BATH_DIVIDER[1] if floor=='GF' else n,bf[1]],
  'ensuite_divider':[BATH_DIVIDER[0],bf[1],BATH_DIVIDER[1],BATH_REAR[0]],
  'ensuite_rear':[sp[1],BATH_REAR[0],n,BATH_REAR[1]],
 }
 if floor=='FF':
  del boxes['kitchen_study_back']  # R18: open study to stair base; retain the structural beam.
  boxes['passage_spine']=[sp[0],2.3,sp[1],bf[0]]
  boxes['north_bedroom_front']=[sp[1],GALLERY_WALL[0],n,GALLERY_WALL[1]]
 return boxes

def room_boxes(floor):
 n=5.85-grow(floor);rear=D+grow(floor);sp,bf,ow=SPINE[floor],BATH_FRONT[floor],OUTDOOR_WALL[floor]
 b={'kitchen' if floor=='GF' else 'study':[.15,.15+grow(floor),sp[0],KITCHEN_BACK[0]],
    'bedroom_sw':[.15,bf[1],sp[0],9.55],
    'ensuite_main':[sp[1],bf[1],BATH_DIVIDER[0],BATH_REAR[0]],
    'front_outdoor':[sp[1],0,n,ow[0]],
    'rear_outdoor':[sp[1],BATH_REAR[1],n,rear],
    'stair':[.15,2.3,2.05,6.1]}
 if floor=='GF':
  b.update(living=[sp[1],ow[1],n,bf[0]],passage=[2.2,2.3,sp[1],6.1],
           service_passage=[BATH_DIVIDER[1],bf[0],n,BATH_REAR[0]])
 else:
  b['study'][3]=2.30  # Include the former 150 mm partition band in the open study zone.
  # 17 Dec 2026: the front balcony ends at the oak-faced pier the first-floor frame meets.
  b['front_outdoor'][2]=FITOUT['exterior']['facadeFrames']['corners']['balconyPier']['box'][0]
  b.update(bedroom_north=[sp[1],GALLERY_WALL[1],n,bf[0]],
           ensuite_north=[BATH_DIVIDER[1],bf[1],n,BATH_REAR[0]],
           passage=[PASSAGE_EDGE,2.3,sp[0],6.1],gallery=[sp[1],ow[1],n,GALLERY_WALL[0]])
 return b

def bathroom_layout(floor):
 out=[]
 for key in ['ensuite_main']+(['ensuite_north'] if floor=='FF' else []):
  b=room_boxes(floor)[key];x0,y0,x1,y1=b
  # 24 Dec 2026: the WC is centred between the basin and the shower screen, as the rooms are a little shorter.
  basin=[x0,y0+.18,.35,.28,'x0'] if key=='ensuite_north' else [x0+.35,y0,.4,.28,'y0']
  bb=[x0,y0+.005,x0+.28,y0+.355] if key=='ensuite_north' else [x0+.15,y0,x0+.55,y0+.28]
  # Ensuite 3's WC stands ahead of its door, so it sits as near the shower as the 0.38 m rule allows.
  cy=round(y1-.915-.38,3) if key=='ensuite_north' else round((bb[3]+y1-.915)/2,3)
  out.append({'room':key,'box':b,'shower':[x0,y1-.9,x1,y1],
              'shower_entry_width_m':.6,
              'wc':[x1,cy,'-x',WC_SPEC['projection_m'],WC_SPEC['width_m']],
              'wc_box':[x1-WC_SPEC['projection_m'],cy-WC_SPEC['width_m']/2,x1,cy+WC_SPEC['width_m']/2],
              'basin':basin,'basin_box':bb,
              'wc_front_clear_m':round(x1-x0-WC_SPEC['projection_m'],3),
              'wc_centre_to_shower_m':round(y1-.915-cy,3),
              'wc_centre_to_basin_m':round(cy-bb[3],3)})

 return out


def clear_size(box):return f'{box[2]-box[0]:.3f} x {box[3]-box[1]:.3f}'
# x increases north; y increases west. External envelope includes all covered utility/balconies.
# Opening tuples: (x, width, sill above finished floor, height, kind).
FRONT_GF=[(.60,1.70,1.00,1.15,'window'),(3.28,.90,0,2.20,'door'),(4.55,1.05,.75,1.45,'window')]
# 7 Nov 2026 (user reference photos): tall three-panel windows, 1.50 m wide, sill +0.30 m, head +2.20 m,
# for the bedrooms and the study; the living/dining feature window sits at the dining-bench height.
TALL_W,TALL_SILL,TALL_H=1.50,.30,1.90
FRONT_FF=[(.75,TALL_W,TALL_SILL,TALL_H,'window'),(3.45,2.05,0,2.20,'slider')]
# Bedroom 1 rear opening enlarged at the user's request (9 October 2026).
# Keep its left edge and the bedroom furniture footprint; head aligns with the primary side window.
# 15 Dec 2026: the Ensuite 1 window becomes the same 650 x 500 mm high vent as the first-floor
# ensuites (sill +1.65 m), directly below the Ensuite 2 vent, so the rear reads as one stack.
REAR_GF=[(.50,TALL_W,TALL_SILL,TALL_H,'window'),(4.70,.90,0,2.15,'door'),(3.50,.65,1.65,.50,'obscured')]
REAR_FF=[(.50,TALL_W,TALL_SILL,TALL_H,'window'),(3.50,.65,1.65,.50,'obscured'),(4.90,.65,1.65,.50,'obscured')]
# Side-wall windows: (wall, y, width, sill above finished floor, height, kind, room).
# 7 Nov 2026: the bedroom side windows beside the wardrobes are removed on both floors (they stood
# partly behind the wardrobes). Bedroom 1 keeps its rear window, now tall; the master's window moves to
# the rear wall. Bedroom 3's north window becomes tall. The living/dining north window becomes the
# tall feature window, centred on the dining table with its sill at the 0.45 m bench seat.
# 15 Dec 2026: at y = 4.10 both stair windows sat behind the flight along the south wall (treads at
# +1.59..+1.94 m on the ground floor, crossing a +1.00 m sill). They move to y = 2.35..3.15, over the
# ground-floor first landing (+0.88 m) and the clear foot of the first-floor flight, stacked, 0.80 m
# wide between column A3 and the next flight, with a charcoal hood over each.
STAIR_WIN_Y,STAIR_WIN_W=2.35,.80
SIDE_GF=[('west',STAIR_WIN_Y,STAIR_WIN_W,1.00,1.20,'window','g-stair'),
         ('north',3.90,TALL_W,.45,1.75,'window','g-living')]
SIDE_FF=[('west',STAIR_WIN_Y,STAIR_WIN_W,1.00,1.20,'window','f-stair'),
         ('north',3.50,TALL_W,TALL_SILL,TALL_H,'window','f-child'),('north',7.00,.55,1.65,.50,'obscured','f-bath3')]
# Furniture and fitted storage may not stand within this distance of a window's wall face while
# rising above its sill. Checked here for fitted joinery and in the model tests for every mesh.
WINDOW_CLEAR_ZONE=.25
SOURCES=[
 ('Stair placement / ascent','https://www.architectureideas.info/2008/11/vastu-shastra-guidelines-staircases/comment-page-1/'),
 ('Kitchen placement','https://www.architectureideas.info/2009/01/vastu-kitchen/'),
 ('Bedrooms / sleeping direction','https://www.architectureideas.info/2008/11/vastu-shastra-guidelines-bedrooms/'),
 ('Bathroom Vastu placement','https://www.architectureideas.info/2009/01/vastu-shastra-guidelines-toilets-and-bathrooms/'),
 ('Kerala rules portal (verify amendments)','https://lsgkerala.gov.in/en/news-scroll-news-departmentnews/kerala-municipality-building-rules-2019-kerala-panchayat-building'),
]

def tx(c,x,y,s,size=9,color=INK,bold=False):
 c.setFillColor(color); c.setFont('Helvetica-Bold' if bold else 'Helvetica',size); c.drawString(x*mm,y*mm,s)

def para(c,x,y,s,width=150,size=8,leading=4.8,color=MUTED):
 from reportlab.pdfbase.pdfmetrics import stringWidth
 words=s.split(); lines=[]; line=''
 for word in words:
  t=(line+' '+word).strip()
  if stringWidth(t,'Helvetica',size)>width*mm:
   lines.append(line); line=word
  else: line=t
 if line: lines.append(line)
 for ln in lines: tx(c,x,y,ln,size,color); y-=leading
 return y

def block(c,x,y,title,body,width=145):
 tx(c,x,y,title,10,TEAL,True)
 return para(c,x,y-6,body,width)-8

def base(c,n,title,sub):
 c.setFillColor(white); c.rect(0,0,*PAGE,fill=1,stroke=0)
 tx(c,16,280,'HENSAL / COMPACT HOUSE',9,TEAL,True)
 tx(c,16,266,title,23,INK,True)
 tx(c,16,256,sub,8,MUTED)
 c.setStrokeColor(LINE); c.setLineWidth(.5); c.line(16*mm,249*mm,404*mm,249*mm)
 c.line(16*mm,19*mm,404*mm,19*mm)
 tx(c,16,12,'V4  /  08 SEP 2026     |     EAST-FACING CONCEPT     |     ALL DIMENSIONS IN METRES',7,MUTED)
 tx(c,282,12,f'DESIGN STUDY - NOT FOR CONSTRUCTION     {n:02d} / 07',7,MUTED)

def compass(p,x,y):
 p.circle(x,y,.38,TEAL,.5)
 p.polyline([(x-.32,y),(x+.55,y)],TEAL,.9,True)
 for xx,yy,s in [(x+.72,y-.06,'N'),(x-.68,y-.06,'S'),(x,y+.62,'W'),(x,y-.70,'E')]:p.text(xx,yy,s,7,True,col=TEAL)

def fill(p,box,col):p.fill_rect(*box,col)
def label(p,x,y,s,dim=None):p.label(x,y,s,dim,7.2)

def outer(p,floor):
 g=grow(floor);n=5.85-g;r=room_boxes(floor)
 fill(p,envelope(floor),white)
 for key,col in [('front_outdoor',SAND),('rear_outdoor',PALE),('bedroom_sw',ROSE),('ensuite_main',HexColor('#e6eff3')),('kitchen' if floor=='GF' else 'study',SAND)]:fill(p,r[key],col)
 if floor=='FF':fill(p,r['ensuite_north'],HexColor('#e6eff3'))
 for box in [(west(floor),0,.15,D+g),(.15,0,3.25,.15+g),(.15,9.55,3.25,D+g),(n,1.2,6,8.50),(3.25,*[OUTDOOR_WALL[floor][0],6,OUTDOOR_WALL[floor][1]])]:p.wall(*box)
 for box in internal_walls(floor).values():p.wall(*box)
 # Door widths are retained; their reveals cross the complete wall band.
 t=MAIN[floor];s0=SPINE[floor][0]
 p.door(2.20,6.1,.80,t,'h',+1,'lo')
 p.opening(s0,6.60,.75,t,'v')
 p.rect(s0-.035,7.35,s0-.01,8.10,TEAL,.6);p.text(s0-.15,6.95,'SL',4.8,col=TEAL)
 if floor=='GF':p.door(4.70,BATH_REAR[0],.90,REAR_WALL,'h',-1,'hi')
 else:
  p.door(5.00,6.10,.75,t,'h',-1,'hi',leaf=False)
  p.rect(4.25,6.055,5.00,6.08,TEAL,.6);p.text(4.625,6.02,'SL / ENSUITE 3',3.8,col=TEAL)
  # 7 Nov 2026: the master's balcony door opens outward onto the covered drying balcony, parking
  # beside the railing, so no leaf sweeps the bedroom floor.
  p.door(s0,8.60,.85,t,'v',+1,'hi')
 for wall,y,w,sill,h,kind,room in (SIDE_GF if floor=='GF' else SIDE_FF):
  p.window(west(floor) if wall=='west' else n,y,w,.15+g,'v')
  # 15 Dec 2026: charcoal hood over each south-wall window, dashed because it is overhead.
  # 23 Dec 2026: and over the two tall north-wall windows.
  hd=FITOUT['exterior']['windowHoods']
  if kind=='window' and ('south' if wall=='west' else 'north') in hd['walls']:
   x0=west(floor)-hd['projection'] if wall=='west' else W
   p.rect(x0,y-hd['overhang'],x0+hd['projection'],y+w+hd['overhang'],DARK,.5,[2,1.5])
 # 17 Dec 2026: the projecting charcoal frames and the rear work canopy, dashed because they are overhead.
 fr=FITOUT['exterior']['facadeFrames'];pr=fr['projection'];ex=fr['planExtents']
 x0,x1=ex['groundFront' if floor=='GF' else 'firstFront'];p.rect(x0,-pr,x1,0,DARK,.5,[2,1.5])
 p.text((x0+x1)/2-.9,-pr/2-.04,'FRAME ABOVE, %.2f'%pr,4.4,col=MUTED)
 if floor=='GF':
  cb=FITOUT['exterior']['workCanopy']['box'];p.rect(*cb,DARK,.5,[2,1.5])
  p.text(3.85,(cb[1]+cb[3])/2-.04,'CANOPY %.2f'%(cb[3]-cb[1]),4.4,col=MUTED)
 else:
  x0,x1=ex['firstRear'];r=D+grow(floor);p.rect(x0,r,x1,r+pr,DARK,.5,[2,1.5])
  p.text((x0+x1)/2,r+pr/2-.04,'FRAME ABOVE, %.2f'%pr,4.4,col=MUTED)
 if floor=='FF':
  b=STAIR_PASSAGE['opening']['box'];p.opening(b[0],b[1],b[3]-b[1],STAIR_SIDE,'v')
 else:p.opening(2.05,2.35,.80,STAIR_SIDE,'v')
 for x,w,sill,h,kind in (FRONT_GF if floor=='GF' else FRONT_FF):
  yy=0 if x<3.05 else 1.2;t=.15+g if yy==0 else MAIN[floor]
  if kind=='door':p.door(x,yy,w,t,'h',+1,'lo')
  elif kind=='slider':p.window(x,yy,w,t,'h');p.text(x+w/2,yy+.25,'SLIDING DOOR',5,col=BLUE)
  else:p.window(x,yy,w,t,'h')
 for x,w,sill,h,kind in (REAR_GF if floor=='GF' else REAR_FF):
  if kind=='door':continue
  yy=9.55 if x<3.05 else BATH_REAR[0]
  p.window(x,yy,w,(.15+g) if x<3.05 else REAR_WALL,'h')
 if floor=='FF':
  # R20: ventilated oak-tone louvre screen at the north end of the drying balcony.
  p.fill_rect(n,8.50,6,D+g,WOOD)
  for i in range(1,int((D+g-8.50)/.08)):p.line(n,8.50+i*.08,6,8.50+i*.08,GRAIN,.25)
 else:p.fill_rect(n,8.50,6,D+g,DARK)
 for x0,x1 in [SPINE[floor],[n,6]]:
  for y in [0,9.55]:p.wall(x0,y,x1,y+.15+g)
 if floor=='FF':
  # 17 Dec 2026: the front balcony's north end is a solid wall, as in photograph 14, in place of
  # the glass side rail; the front and rear railings stay. Third pass the same day: the end wall is a
  # 0.40 m oak-faced pier (fitout corners.balconyPier) that the frame's north leg meets, as in photograph 19.
  bp=FITOUT['exterior']['facadeFrames']['corners']['balconyPier']['box']
  p.wall(bp[0],0,n,.15+g);p.wall(bp[0],.15+g,6,bp[3])
  p.fill_rect(bp[0],.02,bp[0]+.03,bp[3]-.02,WOOD);p.fill_rect(bp[0]+.03,-.03,6,0,WOOD)
  p.railing(3.25,0,bp[0],0);p.railing(3.25,D+g-.09,5.85,D+g-.09)
 else:
  # 17 Dec 2026: a charcoal perforated screen wall closes the sit-out's north side, as in photographs
  # 19, 21 and 01. Drawn as a fill, not a wall command: the model builds it with its holes.
  sc=FITOUT['exterior']['sitoutScreen']['box'];p.fill_rect(*sc,DARK)
  for y,h in FITOUT['exterior']['sitoutScreen']['holes']:
   if h<1.5:p.fill_rect(sc[0]+.06,y-.08,sc[2]-.06,y+.08,white)
  p.text(6.17,(sc[1]+sc[3])/2,'JAALI SCREEN',4.2,rot=90,col=MUTED)
  # 23 Dec 2026: the charcoal planter beside the steps that the frame's north leg stands in (photographs 01, 19, 21).
  pl=FITOUT['exterior'].get('sitoutPlanter')
  if pl:
   a=pl['box'];p.fill_rect(*a,DARK);i=pl['soilInset'];p.fill_rect(a[0]+i,a[1]+i,a[2]-i,a[3]-i,HexColor('#8d9a6c'))
   # The frame's north leg, as thick as the corner pier behind it (facadeFrames.groundReturn).
   p.fill_rect(FITOUT['exterior']['facadeFrames']['groundReturn']['face'],a[1],a[2],a[3],DARK)
   p.text((a[0]+a[2])/2+.07,(a[1]+a[3])/2,'PLANTER',3.6,rot=90,col=white)


def stair(p,floor,show_passage=True,continue_to_roof=False,show_stair_passage=True):
 # First-to-roof stair, 17 risers at 3/17 m. 23 Dec 2026: 3 + 9 + 4 and arrival (roofStair in
 # under-stair-layout.json): two steps and a corner landing, then the west run and a shorter return.
 # On the roof plan (continue_to_roof False) the roof floor hides the starter.
 RS=UNDER_STAIR['roofStair'];ty=RS['trimmerY']
 # 0.90 m clear flights + 0.10 central well, 0.90 m intermediate landing.
 fill(p,(.15,2.3,2.05,6.1),HexColor('#f4f5f3'))
 p.rect(.15,2.3,2.05,6.1,INK,.6)
 p.line(1.05,3.2,1.05,5.2,INK,.7);p.line(1.15,ty,1.15,5.2,INK,.7)
 for i in range(9):p.line(.15,3.2+i*.25,1.05,3.2+i*.25,INK,.4)
 for i in range(RS['upperFlightRisers']+1):p.line(1.15,ty+i*.25,2.05,ty+i*.25,INK,.4)
 if continue_to_roof:
  for b in RS['starterTreads']+[RS['starterLanding']]:p.rect(*b,INK,.4)
 p.line(.15,5.2,2.05,5.2,INK,.5)
 pts=[(1.92,2.75),(.60,2.75),(.60,5.65),(1.60,5.65),(1.60,ty+.02)] if continue_to_roof else [(.60,3.25),(.60,5.65),(1.60,5.65),(1.60,ty+.02)]
 if floor=='FF' and not continue_to_roof:pts=pts[::-1]
 p.polyline(pts,TEAL,.9,True)
 if continue_to_roof:
  p.text(1.80,2.90,'UP / ROOF',4.2,True,col=TEAL)
  p.text(1.60,3.60,'DN / GF',4.8,True,col=MUTED)
 else:
  p.text(.60 if floor=='GF' else 1.60,3.03,'UP' if floor=='GF' else 'DN',6,True,col=TEAL)
 p.text(1.10,5.80,'LANDING',5,True)
 p.text(1.10,5.38 if continue_to_roof else 2.55,'17R / 176.5 mm',4.8 if continue_to_roof else 5.4,col=BLUE)
 if show_passage:p.text(2.62,4.25,'PASSAGE 0.90',5.6,rot=90,col=MUTED)
 if floor=='FF' and show_stair_passage:
  b=STAIR_PASSAGE['opening']['box'];p.rect(*b,MUTED,.35,dash=[2,2])
  for name in ['floorEdge','upperFlight','arrivalFloor']:
   guard=STAIR_PASSAGE['guards'][name];p.railing(guard['x'],guard['y'][0],guard['x'],guard['y'][1])
  p.text(2.36,4.3,'OPEN STAIR / GUARD / BEAM ABOVE',3.4,rot=90,col=TEAL)
 # Roof arrival is guarded; the first-floor upward flight remains accessible.
 if floor=='FF' and not continue_to_roof:
  p.railing(.15,3.2,1.05,3.2);a=STAIR_PASSAGE['guards']['roofArrival'];p.railing(a['x'],a['y'][0],a['x'],a['y'][1])


def bathroom(p,floor):
 for fit in bathroom_layout(floor):
  x0,y0,x1,y1=fit['box'];cx=(x0+x1)/2
  p.shower(*fit['shower']);p.wc(*fit['wc']);p.basin(*fit['basin'])
  p.line(x0+.6,y1-.9,x1,y1-.9,TEAL,.5)
  number='3' if fit['room']=='ensuite_north' else ('1' if floor=='GF' else '2')
  p.text(cx,y1-.30,'SHOWER / 900',4.4,col=MUTED)
  p.text(cx,y0+.375,'ENSUITE '+number,5.8,True)
  p.text(cx,y0+.19,clear_size(fit['box']),5.1,col=BLUE)
 # 15 Dec 2026: one exhaust fan per ensuite, in its high vent (EF).
 for fx,fy in fan_points(floor):
  p.circle(fx,fy,FITOUT['bathrooms']['exhaustFans']['diameter']/2,DARK,.6);p.text(fx,fy-.05,'EF',3.6,True,col=DARK)


def fan_points(floor):
 """Plan centres of the exhaust fans, just inside their vents."""
 level='ground' if floor=='GF' else 'first';out=[]
 for u in FITOUT['bathrooms']['exhaustFans']['units']:
  if u['level']!=level:continue
  if u['wall']=='rear':
   x,w=next((x,w) for x,w,sill,h,kind in (REAR_GF if floor=='GF' else REAR_FF) if kind=='obscured' and abs(x-u['at'])<1e-6)
   out.append((x+w/2,BATH_REAR[0]-.12))
  else:
   y,w=next((y,w) for wall,y,w,sill,h,kind,room in (SIDE_GF if floor=='GF' else SIDE_FF) if wall=='north' and kind=='obscured' and abs(y-u['at'])<1e-6)
   out.append((5.85-grow(floor)-.12,y+w/2))
 return out



def storage_plan(p,unit_id):
 unit=next(u for u in STORAGE['units'] if u['id']==unit_id)
 if unit_id=='bedroom3':
  # A continuous L outline, with no separate closed corner filler cell.
  front,side=unit['segments'];x0,y0,xj,yf=front['box'];_,_,x1,y1=side['box']
  outline=[(x0,y0),(x1,y0),(x1,y1),(xj,y1),(xj,yf),(x0,yf)]
  for a,b in zip(outline,outline[1:]+outline[:1]):p.line(*a,*b,MUTED,.35)
  for i in range(1,front['modules']):
   x=x0+(xj-x0)*i/front['modules'];p.line(x,y0,x,yf,MUTED,.35)
  p.text((x0+xj)/2,(y0+yf)/2,'WARD. + LOFT',4.2,col=TEAL)
  p.text((xj+x1)/2,(y0+y1)/2,'WARD. + LOFT',4.2,rot=90,col=TEAL)
  return
 for s in unit['segments']:
  b=s['box'];p.rect(*b)
  if s['face']=='y1':
   for i in range(1,s['modules']):
    x=b[0]+(b[2]-b[0])*i/s['modules'];p.line(x,b[1],x,b[3],MUTED,.35)
   p.text((b[0]+b[2])/2,(b[1]+b[3])/2,'WARD. + LOFT' if unit_id!='linen' else 'LINEN + LOFT',4.2,col=TEAL)
  else:
   p.text((b[0]+b[2])/2,(b[1]+b[3])/2,'WARD. + LOFT' if unit_id!='linen' else 'LINEN + LOFT',4.2,rot=90,col=TEAL)
 if unit.get('corner'):p.rect(*unit['corner'])


def bedroom(p,floor):
 # Bed turned 90 deg from the earlier head-west layout so the sleeper's head points
 # south, the classical preference for the SW corner; south window moved clear of it.
 # 24 Dec 2026: centred between the wardrobe and the rear wall, 590 mm each side downstairs and 610 mm upstairs.
 wy=next(u for u in STORAGE['units'] if u['id']==('bedroom1' if floor=='GF' else 'bedroom2'))['segments'][0]['box'][3]
 by=round((wy+9.55-1.5)/2,3);p.bed(.20,by,2.20,by+1.5,'x0')
 storage_plan(p,'bedroom1' if floor=='GF' else 'bedroom2')
 p.text(1.91,8.2,'LIFT-UP BASE',4.2,rot=90,col=TEAL)
 label(p,1.65,7.19,'BED 1 / SW' if floor=='GF' else 'MASTER / SW',clear_size(room_boxes(floor)['bedroom_sw']))
 p.text(1.25,9.96 if floor=='GF' else 9.91,'TALL W 1.50 x 1.90 / SILL 0.30',4.4,col=TEAL)
 p.text(.35,8.45,'HEAD SOUTH',5,rot=90,col=TEAL)


def ground(p):
 outer(p,'GF');stair(p,'GF');bedroom(p,'GF');bathroom(p,'GF')
 # SE kitchen with east-facing cook and separate sink on north counter.
 kb=FITOUT['kitchen']['base'];p.rect(*kb['main'])
 for a,b in zip(kb['sinkRun'],kb['sinkRun'][1:]):p.line(*a,*b,GREY_FURN,.4)
 p.rect(.70,.29,1.32,.72)
 for x in [.86,1.16]:p.circle(x,.49,.09)
 p.polyline([(1.01,1.20),(1.01,.80)],TEAL,.5,True)
 p.text(1.07,1.35,'FACE EAST',5,col=TEAL)
 p.rect(*kb['sink']);p.circle((kb['sink'][0]+kb['sink'][2])/2,(kb['sink'][1]+kb['sink'][3])/2,.05)
 kitchen_fitout(p)
 # Door moved off the living-facing wall onto the passage wall, so cooking odours
 # vent through the service corridor rather than straight into the sitting/dining room.
 # 23 Dec 2026, owner decision: hinged on the south side and folded back flat on the free wall
 # beside it, so the sink run could grow to the passage wall (fitout kitchen.door, base and slimUnit).
 # 24 Dec 2026: the opening starts at x = 2.05 (was 2.10), because the thicker central wall takes 70 mm.
 p.door(*FITOUT['kitchen']['door']['opening'],.80,MAIN['GF'],'h',-1,'lo',flat=True)
 label(p,1.86,1.62,'KITCHEN / SE',clear_size(room_boxes('GF')['kitchen']))
 # Indicative store/wash nook in the tallest part of the void under the rising
 # flight, near the mid-landing; headroom tapers toward the ground-floor entry,
 # so treat as a study item pending a stair section check.
 p.rect(.15,4.50,1.05,5.10,TEAL,.7,dash=[2,2])
 p.text(.60,4.80,'STORE/WASH - VERIFY HEADROOM',4,True,rot=90,col=TEAL)
 living_dining(p)
 p.text(5.20,7.3,'REAR ROUTE %.3f'%(room_boxes('GF')['service_passage'][2]-room_boxes('GF')['service_passage'][0]),5.5,rot=90,col=MUTED)
 p.chair(4.65,.65,.45);p.chair(5.32,.65,.45)
 label(p,4.23,.23,'SIT-OUT / 2.530 x 1.200')
 p.steps(3.25,5.65,0,3,tread=.28)
 p.polyline([(3.73,-.95),(3.73,.70)],TEAL,.7,True)
 p.text(3.7,-1.15,'EAST ENTRY',6,True,col=TEAL)
 # Rear covered wash-only area, no cooking hearth in NW.
 p.rect(3.25,8.50,4.40,8.95)
 p.basin(3.83,8.93,.60,.36,'y1')
 p.rect(3.25,8.95,3.85,9.55);p.text(3.45,9.16,'WM',5.6)
 label(p,4.8,9.28,'REAR WORK',clear_size(room_boxes('GF')['rear_outdoor']))
 p.text(4.8,8.96,'WASH / PREP ONLY',5,col=TEAL)
 p.steps(4.6,5.7,9.7,3,rise_dir=1,tread=.28)
 p.polyline([(5.15,10.65),(5.15,9.90)],TEAL,.6,True)
 p.text(4.55,10.63,'BACK YARD ACCESS',5.8,col=TEAL)
 # Side windows aligned to the rooms, away from parked-car doors.
 dimensions(p,'GF')


# 24 Dec 2026: its own function, because the new layout set (drawings/new-layout) draws this room differently.
def living_dining(p):
 # NE living and dining share the north bay; central walking route stays open.
 # Corner sofa with chaise (25 Oct 2026), shared with the 3D model; the NE prayer niche is removed.
 sf=FITOUT['living']['sofa'];c0,c1=sf['chaise'],sf['main']
 outline=[(c0[2],c0[1]),(c1[2],c1[3]),(c1[0],c1[3]),(c1[0],c0[3]),(c0[0],c0[3]),(c0[0],c0[1])]
 for a,b in zip(outline,outline[1:]+outline[:1]):p.line(*a,*b,INK,.35)
 p.line(sf['back'][0],sf['back'][1],sf['back'][0],sf['back'][3],MUTED,.3)
 p.line(c1[0],sf['arm'][1],c1[2],sf['arm'][1],MUTED,.3)
 p.line(c1[0],c0[3],sf['back'][0],c0[3],MUTED,.3)
 # Cushion split between the two main-run seats, derived so it stays centred when the sofa changes.
 y=(c1[1]+sf['arm'][1])/2;p.line(c1[0],y,sf['back'][0],y,MUTED,.3)
 p.rect(3.2,3.4,3.43,4.4);p.text(3.32,3.9,'TV',5,rot=90)
 label(p,3.75,2.25,'LIVING / NE')
 # R20: round coffee table. 15 Dec 2026: 1.50 x 0.80 m dining table for six between a window bench
 # and a room-side bench; the north sofa run is 0.30 m shorter to make the room.
 ct=FITOUT['living']['coffeeTable'];p.circle(*ct['centre'],ct['radius'])
 dn=FITOUT['dining'];p.rect(*dn['table']);p.rect(*dn['bench'])
 p.rect(*dn['roomBench'])
 # 23 Dec 2026: open oak shelves with cane panels between sofa and dining (owner decision), in
 # place of the slatted screen. The middle line is the cane, the cross lines the uprights.
 dv=FITOUT['living']['divider'];db=dv['box'];p.rect(*db,INK,.45);ym=(db[1]+db[3])/2
 ec=dv['endCut'];p.line(ec['frontX'],db[1],db[0],ec['backY'],MUTED,.3)  # shelves cut back at the free end, for the TV sight line
 for a,b in zip(dv['uprights'],dv['uprights'][1:]):p.line(a+dv['board'],ym,b,ym,MUTED,.3)
 for u in dv['uprights'][1:-1]:p.line(u,db[1],u,db[3],MUTED,.3);p.line(u+dv['board'],db[1],u+dv['board'],db[3],MUTED,.3)
 label(p,4.62,5.70,'DINING','OPEN WITH LIVING')

def kitchen_fitout(p):
 # R20 kitchen joinery. Solid: floor-standing pantry and fridge housing. Dashed: wall uppers,
 # the loft bridge and the hood, all overhead at the plan cut.
 k=FITOUT['kitchen'];pb=k['pantry']['box'];mid=(pb[1]+pb[3])/2
 p.rect(*pb);p.line(pb[0],mid,pb[2],mid,MUTED,.3)
 p.text(.33,1.125,'PANTRY 350',3.6,rot=90,col=TEAL)
 p.rect(*k['slimUnit']['box']);p.text(2.96,1.89,'SLIM 180',3.0,rot=90,col=TEAL)
 f=k['fridgeHousing']['box'];t=k['fridgeHousing']['panel']
 p.rect(*f);p.rect(f[0],f[1]+t,f[2]-.02,f[3]-t,MUTED,.3);p.text(.47,1.73,'FR',6)
 for b in k['uppers']['boxes']:p.rect(*b,MUTED,.35,dash=[1.5,1.5])
 bridge=k['lofts']['boxes'][2];p.rect(*bridge,MUTED,.3,dash=[1,2])
 p.rect(*k['hood']['canopy'],DARK,.45,dash=[1.5,1])
 p.text(1.95,1.0,'HOOD, UPPERS + LOFT OVER',3.4,col=MUTED)


def first(p):
 outer(p,'FF');stair(p,'FF',continue_to_roof=True);bedroom(p,'FF');bathroom(p,'FF')
 # SE study opens to the front gallery and stair base/arrival landing.
 for bench in STORAGE['study']['tables']:
  p.rect(*bench['box'])
  x0,y0,x1,y1=bench['box']
  for i in range(bench['stations']):
   cy=y0+(i+.5)*(y1-y0)/bench['stations'];p.rect(x0+.06,cy-.18,x1-.06,cy+.18)
 for seat in STORAGE['study']['chairs']:p.chair(*seat)
 storage_plan(p,'linen')
 p.text(1.65,2.23,'OPEN TO STAIRS / BEAM ABOVE',4.5,col=TEAL)
 p.opening(SPINE['FF'][0],OUTDOOR_WALL['FF'][1],.85,MAIN['FF'],'v')
 label(p,1.65,1.90,'STUDY / FAMILY',clear_size(room_boxes('FF')['study']))
 # Removing the public rear lobby makes the north bedroom rectangular.
 p.door(3.35,GALLERY_WALL[0],.80,SLIM,'h',+1,'lo')
 p.bed(3.25,3.955,5.25,5.455,'x0')
 storage_plan(p,'bedroom3')
 p.text(4.97,4.7,'LIFT-UP BASE',4.2,rot=90,col=TEAL)
 label(p,4.5,3.62,'BED 3 / NORTH',clear_size(room_boxes('FF')['bedroom_north']))
 p.text(3.40,4.50,'HEAD SOUTH',5,rot=90,col=TEAL)
 # 23 Dec 2026: the small seat, side ledge and mirror at the gallery's north end, as in photograph 17.
 gs=FITOUT['gallerySeat'];p.rect(*gs['bench']);p.rect(*gs['cushion']);p.rect(*gs['ledge'])
 m=gs['mirror'];p.fill_rect(gs['bench'][2]-.03,m['centreY']-m['width']/2,gs['bench'][2],m['centreY']+m['width']/2,TEAL)
 p.text(5.63,1.86,'SEAT',4.2,rot=90,col=TEAL)
 p.text(4.45,1.9,'FRONT GALLERY',5.5,col=MUTED)
 p.chair(4.30,.62,.42);p.chair(5.05,.62,.42)
 fo=room_boxes('FF')['front_outdoor'];p.text(4.4,.20,'FRONT BALCONY %.3f x %.3f'%(fo[2]-fo[0],fo[3]-fo[1]),6,True)
 # 19 Dec 2026: the up-and-down wall light on the balcony's end wall, as in photograph 14.
 wl=FITOUT['exterior']['balconyWallLight'];d,w,_=wl['size'];p.fill_rect(wl['face']-d,wl['y']-w/2,wl['face'],wl['y']+w/2,DARK)
 p.text(wl['face']-d-.05,wl['y']-.03,'WALL LIGHT +%.2f'%wl['height'],4.2,col=TEAL,align='r')
 p.line(3.4,9.07,5.6,9.07,MUTED,.5,dash=[2,2])
 p.line(3.4,9.32,5.6,9.32,MUTED,.5,dash=[2,2])
 label(p,4.48,8.78,'REAR DRYING',clear_size(room_boxes('FF')['rear_outdoor']))
 p.text(4.5,9.48,'COVERED / VENTILATED',5,col=TEAL)
 dimensions(p,'FF')


def dimensions(p,floor='GF'):
 g=grow(floor);e=.15+g;wx=west(floor)
 # The rear chain is through the southwest bedroom and the central wall.
 sp,bf,ow=SPINE[floor],BATH_FRONT[floor],OUTDOOR_WALL[floor];t=MAIN[floor]
 p.dims('x',D+g+.50,wx,[e,sp[0]-.15,t,5.85-g-sp[1],e],size=6,precision=3)
 p.dims('x',D+g+1.05,wx,[W+g],size=7)
 chain=[e,KITCHEN_BACK[0]-e,t,3.80,t,9.55-bf[1],e] if floor=='GF' else [e,2.30-e,3.80,t,9.55-bf[1],e]
 p.dims('y',wx-.60,0,chain,size=6,precision=3)
 p.dims('y',wx-1.2,0,[D+g],size=7)
 p.dims('y',W+.60,0,[ow[0],t,bf[0]-ow[1],t,BATH_REAR[0]-bf[1],REAR_WALL,D+g-BATH_REAR[1]],size=6,side=-1)
 if floor=='FF':
  p.dims('x',5.05,PASSAGE_EDGE,[sp[0]-PASSAGE_EDGE],size=5.0,precision=3)
 p.text(wx-.22,D+g+.25,'SW',6,True,col=TEAL);p.text(W+.22,D+g+.25,'NW',6,True,col=TEAL)
 p.text(wx-.22,-.3,'SE',6,True,col=TEAL);p.text(W+.22,-.3,'NE',6,True,col=TEAL)


def site(c):
 base(c,1,'A smaller footprint. More useful yard.','SITE STUDY  /  1:100 AT A3  /  ROOF ENCLOSURE ADDITIONAL: 9.40 m2 / 101.2 SQ FT')
 p=Plan(c,35,61,10)
 p.fill_rect(0,0,9.7,16.8,PALE)
 p.fill_rect(0,0,2.7,16.8,SAND);p.fill_rect(8.7,0,9.7,16.8,SAND)
 p.fill_rect(-.5,-3.6,10.2,0,HexColor('#e2e6e7'))
 p.rect(0,0,9.7,16.8,INK,1)
 p.rect(2.7,3,8.7,12.7,INK,.8)
 p.fill_rect(2.7,3,8.7,12.7,HexColor('#d5e2de'))
 p.fill_rect(5.85,3,8.7,4.2,white);p.fill_rect(5.85,11.3,8.7,12.7,white)
 p.text(5.7,8.6,'6.07 x 9.77 m',11,True,col=TEAL)
 p.text(5.7,7.8,f'{GF_AREA:.2f} / {FF_AREA:.2f} m2',8,True)
 p.text(5.7,7.1,f'GF {GF_SQFT:.2f} / FF {FF_SQFT:.2f} sq ft',7)
 p.text(7.25,3.5,'SIT-OUT',6)
 p.text(7.25,11.8,'REAR WORK',6,True)
 p.steps(5.95,8.35,3,3,tread=.28)
 p.text(9.25,7.3,'WALKWAY / NOMINAL 1.00',6,rot=90)
 # 23 Dec 2026: the words on this sheet now give the same 2.63 m, 4.03 m and 6.07 x 9.77 m as its dimension lines.
 # Nominal 2.63 m south strip, swapped from the north so the car gate clears the
 # open-well corner the Vastu review reserves in the northeast (sheet 07/05).
 p.rect(.10,3.7,2.60,8.7,TEAL,.9,dash=[3,2])
 p.rect(.65,4.1,2.4,8.3,INK,.7)
 p.rect(.77,5.25,2.28,7.0,MUTED,.5)
 p.text(1.54,6.1,'COMPACT CAR',5.7,rot=90)
 p.text(1.47,9.05,'2.50 x 5.00 BAY',6,True,col=TEAL)
 p.text(1.4,11.3,'SOUTH / PARKING STRIP',6,rot=90)
 p.polyline([(1.3,.4),(1.3,3.45)],TEAL,.8,True)
 p.line(.05,0,2.65,0,white,2);p.line(.05,0,2.65,0,TEAL,.6,dash=[2,2])
 p.text(1.35,-.48,'2.60 CLEAR GATE*',5.8)
 p.line(5.95,0,7.1,0,white,2);p.line(5.95,0,7.1,0,TEAL,.6,dash=[2,2])
 p.text(6.55,1.0,'SEPARATE ENTRY PATH',5.5)
 p.text(4.85,14.7,'REAR GARDEN / 4.03 NOMINAL',7,True)
 p.text(4.85,13.9,'Work area opens directly to this yard',6)
 p.text(4.85,-2,'EAST / PRIVATE ROAD 3.60 m',7,True)
 g=grow('GF')
 p.dims('x',17.4,0,[2.7-g,W+g,1],size=7);p.dims('x',18.15,0,[9.7],size=7)
 p.dims('y',-1.1,0,[3,D+g,4.1-g],size=7)
 # Indicative well (NE) and septic tank (NW) positions, both along the long 16.8 m
 # axis rather than across the tight 9.7 m width, so the KPBR 7.5 m separation clears.
 p.circle(9.20,1.30,.28,TEAL,.7)
 p.text(9.55,1.30,'WELL - INDICATIVE',4.6,rot=90,col=TEAL)
 p.rect(8.85,13.30,9.55,14.30,MUTED,.7,dash=[1,1])
 p.text(9.55,13.80,'SEPTIC TANK - INDICATIVE',4.6,rot=90,col=MUTED)
 compass(p,12.8,15.8)
 tx(c,180,237,'AREA LIMIT / COUNTED CONSERVATIVELY',10,TEAL,True)
 y=225
 for a,b in [('Ground external envelope',f'{GF_AREA:.2f} m2 / {GF_SQFT:.1f} sq ft'),('First external envelope',f'{FF_AREA:.2f} m2 / {FF_SQFT:.1f} sq ft'),('Main floors only (roof additional)',f'{GF_AREA+FF_AREA:.2f} m2 / {GF_SQFT+FF_SQFT:,.1f} sq ft'),('Included on each floor','Walls, stairs + covered open spaces')]:
  tx(c,180,y,a,8);tx(c,290,y,b,8,INK,True);y-=8
 y=block(c,180,185,'SIDE PARKING - FITS AS A SPACE STUDY','A 2.50 x 5.00 m stall fits in the nominal 2.63 m south strip. The drawn car is 1.75 x 4.20 m without mirrors. This is for a compact car, with tight door clearance; no covered carport is added.',213)
 y=block(c,180,y,'THE GATE IS THE UNRESOLVED PART','The 3.60 m road, boundary-wall thickness and actual vehicle turning circle control entry. The arrow shows approach only, not a verified swept path. Confirm with the real car and surveyed gate position; do not infer parking approval from this rectangle.',213)
 y=block(c,180,y,'SOURCE PLOT IS SLIGHTLY SKEWED','The 4-cent plot sketch gives 9.70 m frontage/rear and side lengths 16.82 / 16.84 m, with 1.62 are stated area. This study uses a nominal 9.70 x 16.80 m rectangle. The separate old site plan has different geometry; a measured boundary overlay is needed before fixing yard clearances.',213)
 y=block(c,180,y,'WALKWAY AND BUILDING EDGES','Keep the north path free of equipment and the south parking strip free of projecting fins or drains. Yard widths shown are nominal wall-to-boundary distances, not guaranteed finished clear widths. Front and rear steps sit in the yards.',213)
 y=block(c,180,y,'INDICATIVE WELL AND SEPTIC POSITIONS','A well/borewell is marked in the northeast corner and a septic tank in the northwest corner, about 12.5 m apart along the plot depth. KPBR 2019 Rule 75 requires at least 7.5 m between any well and a septic tank or soak pit, plus 1.2 m from boundaries; this does not clear reliably across the 9.7 m width, only along the 16.8 m depth. Confirm exact points, and check for any neighbouring well within 7.5 m, with the panchayat engineer.',213)


def ground_sheet(c):
 base(c,2,'Ground floor / bedroom with ensuite','DIMENSIONED PLAN  /  1:55 AT A3  /  EAST AT BOTTOM, NORTH TO THE RIGHT')
 p=Plan(c,44,45,1000/55)
 ground(p)
 compass(Plan(c,0,0,10),23.4,22.1)
 y=231
 y=block(c,246,y,'638.3 AND 631.5 SQ FT, INCLUDING THE WORK AREA','The 220 mm ground walls make that floor 6.07 x 9.77 m / 638.3 sq ft; the 180 mm first-floor walls make that one 6.03 x 9.73 m / 631.5 sq ft. Both include the front sit-out and the rear work area. Neither is added beyond the floor-area limit.',149)
 y=block(c,246,y,'SOUTH STAIR / NE KEPT LIGHT','The stair is in the south band. The main entrance and living room occupy the east/northeast. A corner sofa fills the northeast corner of the living room.',149)
 y=block(c,246,y,'SE KITCHEN / SW BEDROOM','The hob faces east. The ground bedroom occupies the southwest, with the bed head to the south. Cooking remains in the kitchen; the rear work area has a sink and washing machine, with no second stove.',149)
 y=block(c,246,y,'A CONTINUOUS REAR ROUTE','The 1.185 m north-side internal passage leads from dining to the rear work area. It does not pass through the bedroom or its bathroom. The bedroom entrance is separately reached from the level passage beside the stair.',149)
 y=block(c,246,y,'PRIVATE ATTACHED BATHROOM','Ensuite 1 opens directly from Bedroom 1 through a sliding door. Its clear size is 1.225 x 2.000 m, with WC, basin and shower. There is no shared-bathroom entrance. All three bedrooms in this house have their own bathroom.',149)
 y=block(c,246,y,'DRAWING CONVENTIONS','Dark: walls. Fine lines: furniture. Dashed arcs: door swings. Blue: dimensions. Main walls are 220 mm on the ground floor and 180 mm on the first; light partitions are 120 mm, all including plaster; this is a concept for an engineered frame, not a load-bearing masonry design.',149)


def first_sheet(c):
 base(c,3,'First floor / open stair passage and fitted storage','R20 / 23 OCT 2026 / OPEN STAIR SIDE WITH GUARDS / PLAN 1:55 AT A3 / MAIN WALLS 180 MM INCLUDING PLASTER')
 p=Plan(c,44,45,1000/55);first(p)
 compass(Plan(c,0,0,10),23.4,22.1)
 y=231
 y=block(c,246,y,'R18 / FITTED WARDROBES AND LINEN STORAGE','All wardrobes keep their footprints and gain 400 mm lofts above the 2100 mm main units. R20: muted oak main doors, ivory lofts and sides, narrow paired leaves and short recessed pulls. Cabinet tops at 2500 mm leave 50 mm below the indicative beam soffit; the space above is left open. Bedroom 3 has a continuous 90-degree L carcass with no solid filler. The study opens to the stairs below the retained beam. A 750 x 450 mm ivory linen cabinet sits beside the tailoring benches, which now have oak waterfall ends. All beds gain lift-up storage bases.',149)
 y=block(c,246,y,'BEDROOMS IN SW AND NORTH','24 Dec 2026: with 180 mm main walls and 120 mm light partitions, the southwest master is 2.920 x 3.270 m and Bedroom 3 is 2.570 x 3.575 m. The passage stays 900 mm clear. Both ensuites are 1.225 x 2.040 m, with a 900 mm deep shower zone and compact WC. Ensuite 3 uses a surface-sliding door. 7 Nov 2026: tall three-panel windows, 1500 x 1900 mm, sill +0.30 m: the master window moves to the rear wall, Bedroom 3 and the study windows become tall, with full-height grill bars.',149)
 y=block(c,246,y,'NO BEDROOM IN THE SOUTHEAST','The southeast room remains a study above the kitchen. Bed heads retain their southward orientation. The master keeps 610 mm at each side of the double bed and 835 mm at its foot with the sliding leaf parked (870 mm to the wall). Bedroom 3 keeps 625 mm to its wardrobe, 600 mm behind the bed and 570 mm at the foot: compact, with a sliding ensuite door.',149)
 y=block(c,246,y,'REAR DRYING TERRACE','The covered rear balcony remains above the work area, now 2.570 x 1.230 m clear. Its 850 mm side door at y = 8.60 now opens outward onto the balcony. R20 makes the north end a ventilated oak-tone louvre screen; the long rear railing stays open. Access stays private to the master.',149)
 y=block(c,246,y,'OPEN STAIR SIDE / GUARDED PASSAGE','The first-floor stair-side partition opens below +2.55 m; the overhead beam/soffit band to +2.85 m remains. Slim charcoal vertical guards with oak rails protect the passage drop and upper return flight. Proposed guards are 1100 mm high with 100 mm maximum baluster centre pitch. The former wall band is reserved for edge/guard details; the passage keeps its 900 mm design clear width. Level stair entry remains open. The gallery boundary, bedrooms and private ensuites are retained. Verify support, rail connections and fixings.',149)
 y=block(c,246,y,'WALL THICKNESS, AREA AND STRUCTURE','24 Dec 2026, thicknesses from the builder plan: outside and main inside walls 180 mm, the wall between the two ensuites and the gallery / Bedroom 3 wall 120 mm, all including plaster. Gross floor envelope 58.67 m2 / 631.54 sq ft, including stairs and covered balconies. Bathroom WC projection is limited to 550 mm installed, giving 675 mm clear in front; it is a compact layout. Coordinate carrier/cistern, tiles, services and structural pier sizes without consuming the published clearances.',149)


def rr(p,x,y,w,h,r,fillcol,stroke=None,lw=1):
 c=p.c;c.saveState();c.setFillColor(fillcol);c.setStrokeColor(stroke or fillcol);c.setLineWidth(lw)
 c.roundRect(p.X(x),p.Y(y),p.L(w),p.L(h),p.L(r),stroke=bool(stroke),fill=1);c.restoreState()

def timber(p,x0,z0,x1,z1,vertical=False):
 p.fill_rect(x0,z0,x1,z1,WOOD)
 if vertical:
  for i in range(int((x1-x0)/.13)+1):p.line(x0+i*.13,z0,x0+i*.13,z1,GRAIN,.3)
 else:
  for i in range(int((z1-z0)/.16)+1):p.line(x0,z0+i*.16,x1,z0+i*.16,GRAIN,.3)

def glazing(p,x,z,w,h,kind,door=None):
 p.fill_rect(x-.045,z-.045,x+w+.045,z+h+.045,HexColor('#473e35'))
 p.fill_rect(x,z,x+w,z+h,GLASS if kind!='obscured' else HexColor('#d0d8d5'))
 if kind=='door':
  p.fill_rect(x,z,x+w,z+h,door or HexColor(FITOUT['exterior']['frontDoor']))
  p.line(x+w-.1,z+.95,x+w-.1,z+1.15,GLASS,1)
 else:
  n=3 if w>1.3 or h>1.6 else 2
  for i in range(1,n):p.line(x+w*i/n,z,x+w*i/n,z+h,HexColor('#473e35'),1.5)
  # Horizontal charcoal safety-grill flat bars behind the glass (7 Nov 2026 window style).
  if kind=='window':
   pitch=FITOUT['windows']['grill']['pitch']
   for i in range(1,int(h/pitch)+1):p.line(x+.02,z+i*pitch,x+w-.02,z+i*pitch,HexColor('#30302B'),.45)
  if kind=='obscured':
   for i in range(int(w/.08)):p.line(x+.04+i*.08,z,x+.04+i*.08,z+h,white,.2)

def band_outline(level):
 # The frame shapes come from the shared fit-out, as in model/src/facade.js: the centreline offset by
 # half the width on each side.
 f=FITOUT['exterior']['facadeFrames']['profiles'][level];last=f['start'];pts=[tuple(last)]
 for kind,*v in f['segments']:
  if kind=='L':pts.append(tuple(v))
  else:
   a,b,c,d=last,v[0:2],v[2:4],v[4:6]
   for i in range(1,25):
    t=i/24;u=1-t
    pts.append(tuple(u**3*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t**3*d[k] for k in (0,1)))
  last=v[-2:]
 left=[];right=[]
 for i,(x,y) in enumerate(pts):
  a,b=pts[max(i-1,0)],pts[min(i+1,len(pts)-1)];n=math.hypot(b[0]-a[0],b[1]-a[1])
  nx,ny=-(b[1]-a[1])/n*f['width']/2,(b[0]-a[0])/n*f['width']/2
  left.append((x+nx,y+ny));right.append((x-nx,y-ny))
 return left+right[::-1]

def balcony_infill():
 # The two oak corners outside the first-floor frame's north curves, as in model/src/facade.js balconyInfill().
 e=FITOUT['exterior']['facadeFrames'];f=e['profiles']['first'];g=e['corners']['balconyInfill'];x1=e['corners']['oakStrip']['box'][0]+.01;off=f['width']/2-.01
 def edge(i):
  a=f['segments'][i-1][-2:];v=f['segments'][i][1:];P=[a,v[0:2],v[2:4],v[4:6]];out=[]
  for k in range(49):
   t=k/48;u=1-t
   x,z=[u**3*P[0][j]+3*u*u*t*P[1][j]+3*u*t*t*P[2][j]+t**3*P[3][j] for j in (0,1)]
   dx,dz=[u*u*(P[1][j]-P[0][j])+2*u*t*(P[2][j]-P[1][j])+t*t*(P[3][j]-P[2][j]) for j in (0,1)];n=math.hypot(dx,dz)
   out.append((x-dz/n*off,z+dx/n*off))
  return out
 top=edge(3);low=[q for q in edge(5) if q[0]>=g['oakFrom']]
 return [top+[(x1,top[-1][1]),(x1,g['top']),(top[0][0],g['top'])],low+[(g['oakFrom'],low[-1][1]),(g['oakFrom'],g['bottom']),(x1,g['bottom']),(x1,low[0][1])]]

def ground_return():
 # 23 Dec 2026: the ground frame's north leg brought in to the corner pier's face, as in model/src/facade.js groundReturn().
 e=FITOUT['exterior']['facadeFrames'];r=e['groundReturn'];s=e['profiles']['ground']['segments']
 def bez(P,n=32):return [tuple((1-k/n)**3*P[0][j]+3*(1-k/n)**2*(k/n)*P[1][j]+3*(1-k/n)*(k/n)**2*P[2][j]+(k/n)**3*P[3][j] for j in (0,1)) for k in range(n+1)]
 c=r['curve'];a=s[4][1:];b=s[5][1:]
 return bez([r['from'],c[0:2],c[2:4],c[4:6]])+[(r['face'],r['bottom']),(b[4],r['bottom'])]+bez([a,b[0:2],b[2:4],b[4:6]])[::-1]+[(r['from'][0],a[1])]

def ground_outside_corner():
 # 23 Dec 2026: charcoal above the ground frame's rounded north corner, as in model/src/facade.js groundOutsideCorner().
 e=FITOUT['exterior']['facadeFrames'];o=e['groundReturn']['outsideCorner'];s=e['profiles']['ground']['segments'];P=[s[4][1:],s[5][1:3],s[5][3:5],s[5][5:7]]
 pts=[tuple((1-t)**3*P[0][j]+3*(1-t)**2*t*P[1][j]+3*(1-t)*t*t*P[2][j]+t**3*P[3][j] for j in (0,1)) for t in [k/64 for k in range(65)]]
 low=[q for q in pts if q[0]<=o['to']]
 # Runs 20 mm over the pier strip, so no hairline shows between the two fills.
 return [(o['from'],o['top'])]+low+[(o['to']+.02,low[-1][1]),(o['to']+.02,o['top'])]

def frame_band(p,level,rear=False):
 c=p.c;c.saveState();c.setFillColor(DARK);q=c.beginPath()
 for i,(x,z) in enumerate(band_outline(level)):
  (q.lineTo if i else q.moveTo)(p.X(6-x if rear else x),p.Y(z))
 q.close();c.drawPath(q,fill=1,stroke=0);c.restoreState()

def elevation(p,rear=False,labels=True):
 # Height datum: ground 0, GF FFL .45, FF FFL 3.45, roof top 6.45, screen 7.40.
 p.fill_rect(0,.45,6,6.45,WALL)
 p.fill_rect(0,.22,6,.45,HexColor('#c9c6bf'))
 if not rear:
  # 18 Dec 2026 (fitout facadeFinish): charcoal from the south corner, oak inside the ground frame,
  # finished up to x = 3.25, with a slim white line between the floors, as in photographs 19 and 21.
  ff=FITOUT['exterior']['facadeFinish']
  p.fill_rect(0,.45,ff['groundCharcoal'][1],.45+ff['groundTop'],DARK)
  p.fill_rect(0,3.45+ff['firstBottom'],ff['firstCharcoal'][1],6.30,DARK)
  ffw=FRONT_FF[0]
  fc=FITOUT['exterior']['facadeFrames']['corners'];st,bi=fc['oakStrip'],fc['balconyInfill']
  timber(p,st['box'][0],st['bottom'],6,st['top'])
  # Elevated screen sits along the south wing, visible left at front and right at rear. At the front
  # it is warm-white render with downlights (25 Oct 2026); the rear screen stays oak.
  # 23 Dec 2026 (fitout terrace.frontParapet): the screen is itself the 1.10 m guard, as in photographs 19
  # and 21, with the downlights under its charcoal coping; the railing stands only north of it.
  fp=FITOUT['terrace']['frontParapet'];cz=6.45+fp['top']-fp['coping']
  p.fill_rect(.05,6.35,fp['x'][1]-.15,cz,WALL)
  for x in fp['downlights']:p.line(x,cz-.04,x+.07,cz-.04,HexColor('#ffe2a1'),1.8)
  p.fill_rect(0,cz,fp['x'][1],6.45+fp['top'],DARK);p.fill_rect(.04,cz,fp['x'][1]-.05,cz+fp['trim'],WALL)
  # 18 Dec 2026: the frames are drawn last from the shared profiles, over the finishes they stand on.
  go,gh=ff['groundOak'],ff['groundOakHeights']
  p.fill_rect(3.25,.45,5.85,3.16,HexColor('#ded8ce'))
  timber(p,go[0],.45+gh[0],go[1],.45+gh[1])
  # Charcoal outside the frame's two rounded south corners, as in the model (cornerOutside).
  g=FITOUT['exterior']['facadeFrames']['profiles']['ground'];c=p.c
  for i,cz in ((1,g['start'][1]),(3,g['segments'][4][2])):
   a,v=g['segments'][i-1][-2:],g['segments'][i][1:];c.saveState();c.setFillColor(DARK);q=c.beginPath()
   q.moveTo(p.X(g['segments'][2][1]),p.Y(cz));q.lineTo(p.X(a[0]),p.Y(a[1]))
   q.curveTo(*[f(t) for t,f in zip(v,(p.X,p.Y)*3)]);q.close();c.drawPath(q,fill=1,stroke=0);c.restoreState()
  for x,w,sill,h,kind in FRONT_GF:glazing(p,x,.45+sill,w,h,kind)
  # First floor: the open balcony with its oak ceiling edge, and the bedroom window on charcoal.
  p.fill_rect(3.25,3.45,5.6,3.45+FITOUT['exterior']['frontBalconySoffit']['bottom'],HexColor('#ddd5ca'))
  fs=FITOUT['exterior']['frontBalconySoffit'];timber(p,3.25,3.45+fs['bottom'],5.6,3.45+fs['top'])
  if 3.45+ffw[2]-.05>3.75:p.fill_rect(.55,3.75,2.39,3.45+ffw[2]-.05,WALL)
  for x,w,sill,h,kind in FRONT_FF:glazing(p,x,3.45+sill,w,h,kind)
  # Transparent rail, all within footprint in plan.
  p.fill_rect(3.2,3.72,5.46,4.54,Color(.67,.78,.78,alpha=.40))
  p.line(3.18,4.55,5.46,4.55,WOOD,1.4)
  p.line(4.35,3.72,4.35,4.55,MUTED,.6)
  # Entry steps and seat silhouettes.
  for i in range(3):p.fill_rect(3.23-i*.08,.15*i,5.68+i*.08,.15*(i+1),HexColor('#c8c5bd'))
  # R20 woven-cane oak armchairs at the sit-out and on the front balcony.
  for x in [4.67,5.28]:rr(p,x-.16,.62,.32,.40,.05,HexColor('#9c7a55'))
  for x in [3.8,5.0]:rr(p,x,3.72,.35,.45,.06,HexColor('#9c7a55'))
  p.line(.75,6.11,5.2,6.11,HexColor('#ead1a1'),1)
  # 19 Dec 2026: oak behind the first-floor frame's rounded north corners, white wall under the rest of it
  # (fitout corners.balconyInfill, as in model/src/facade.js).
  p.fill_rect(bi['white'][0],bi['bottom'],bi['white'][1],bi['whiteTop'],WALL)
  for pts in balcony_infill():
   c=p.c;c.saveState();q=c.beginPath()
   for i,(x,z) in enumerate(pts):(q.lineTo if i else q.moveTo)(p.X(x),p.Y(z))
   q.close();c.clipPath(q,stroke=0,fill=0);timber(p,bi['oakFrom']-.4,st['bottom'],st['box'][0]+.01,st['top']);c.restoreState()
  # 23 Dec 2026: the corner pier behind the frame's north leg is charcoal (fitout sitoutScreen.pier).
  pb=FITOUT['exterior']['sitoutScreen']['pier']['box'];p.fill_rect(pb[0],.45,pb[2],.45+FITOUT['exterior']['sitoutScreen']['top'],DARK)
  for pts in (ground_outside_corner(),ground_return()):
   c=p.c;c.saveState();c.setFillColor(DARK);q=c.beginPath()
   for i,(x,z) in enumerate(pts):(q.lineTo if i else q.moveTo)(p.X(x),p.Y(z))
   q.close();c.drawPath(q,fill=1,stroke=0);c.restoreState()
  frame_band(p,'ground');frame_band(p,'first')
  # The planter the north leg stands in, drawn over the leg's foot and the end of the steps.
  pl=FITOUT['exterior']['sitoutPlanter'];a=pl['box']
  p.fill_rect(a[0],0,a[2],pl['base'],WALL);p.rect(a[0],0,a[2],pl['base'],LINE,.4);p.fill_rect(a[0],pl['base'],a[2],pl['top'],DARK)
  rr(p,a[0]+.01,pl['top']-.03,FITOUT['exterior']['facadeFrames']['groundReturn']['face']-a[0]-.01,.26,.05,HexColor('#6f8a5a'))
  # 23 Dec 2026 (fitout exterior.frontWallLights): the two charcoal wall lights on the front oak, photograph 19.
  fl=FITOUT['exterior']['frontWallLights'];w,_,t=fl['size']
  for l in fl['lights']:
   z=(.45 if l['level']=='ground' else 3.45)+l['height']
   p.fill_rect(l['x']-w/2,z-t/2,l['x']+w/2,z+t/2,DARK)
   for s_ in (-1,1):p.line(l['x']-w/2+.01,z+s_*(t/2+.012),l['x']+w/2-.01,z+s_*(t/2+.012),HexColor('#ffe2a1'),1.2)
 else:
  # Rear reference: open left balcony, short canopy downturn and tall right jamb.
  # The source image does NOT have a full-height charcoal frame at the left.
  p.fill_rect(.68,5.55,2.68,6.65,WALL)
  p.fill_rect(.64,6.60,2.68,6.68,HexColor('#c9c6bf'))
  timber(p,2.48,6.35,5.95,7.2,True)
  p.fill_rect(2.40,7.20,6,7.40,DARK)
  p.fill_rect(2.44,7.18,5.96,7.28,WALL)
  # 18 Dec 2026: the oak panel runs to the south corner and up to the frame's top edge, and the drying
  # balcony has a full oak ceiling, seen here as its edge (fitout rearBalconySoffit).
  so=FITOUT['exterior']['rearBalconySoffit'];oak=max(z for x,z in band_outline('rear'))
  p.fill_rect(6-so['box'][2],3.52,2.75,3.45+so['bottom'],HexColor('#ddd5ca'))
  timber(p,2.75,3.52,6,oak)
  timber(p,6-so['box'][2],3.45+so['bottom'],2.75,3.45+so['top'])
  for x in [3.15,5.20]:p.line(x,7.10,x+.07,7.10,HexColor('#ffe2a1'),1.8)
  # Work canopy below, north screen left.
  p.fill_rect(.15,.45,2.85,3.15,HexColor('#ddd8ce'))
  for x,w,sill,h,kind in REAR_GF:glazing(p,6-x-w,.45+sill,w,h,kind,HexColor(FITOUT['exterior']['rearDoor']))
  for x,w,sill,h,kind in REAR_FF:glazing(p,6-x-w,3.45+sill,w,h,kind)
  # 15 Dec 2026: exhaust fans in the rear ensuite vents.
  for u in [u for u in FITOUT['bathrooms']['exhaustFans']['units'] if u['wall']=='rear']:
   ops,z0=(REAR_GF,.45) if u['level']=='ground' else (REAR_FF,3.45)
   x,w,sill,h=next((x,w,sill,h) for x,w,sill,h,kind in ops if kind=='obscured' and abs(x-u['at'])<1e-6)
   p.circle(6-x-w/2,z0+sill+h/2,FITOUT['bathrooms']['exhaustFans']['diameter']/2,DARK,.8)
  # 17 Dec 2026: no charcoal posts or beam around the work area; its piers and beam are plain render.
  # A slim warm-white canopy with a fine charcoal drip edge shelters the work area and its steps.
  wc=FITOUT['exterior']['workCanopy'];u0,u1=6-wc['box'][2],6-wc['box'][0];top=.45+wc['top'];bot=top-wc['thickness']
  # 23 Dec 2026: plain wall closes the opening above the canopy, against wind-driven rain.
  p.fill_rect(.15,bot,2.85,3.16,WALL)
  p.fill_rect(u0,bot,u1,top,HexColor('#f4f1ea'),1,.35)
  p.fill_rect(u0,bot-wc['drip']['height'],u1,bot,DARK)
  # Recessed counter and freestanding sink; aligns with x4.25..5.85 plan counter.
  p.fill_rect(1.60,.45,2.85,1.20,HexColor('#a09d94'))
  p.fill_rect(1.87,.88,2.47,1.26,HexColor('#c4c7be'))
  p.line(2.17,1.26,2.17,1.5,DARK,1);p.line(2.17,1.5,2.27,1.5,DARK,1)
  p.fill_rect(.02,.45,.15,3.0,HexColor('#777874'))
  # Balcony rail and hanging lines, no opaque panel across its left opening. R20: the north end
  # is a full-height oak-tone louvre screen, seen edge-on; the long railing is charcoal and open.
  timber(p,.02,3.45,.19,3.45+FITOUT['rearScreen']['top'],True)
  p.fill_rect(.12,3.45,2.85,3.61,WALL)
  p.line(.16,4.55,2.83,4.55,DARK,1)
  for i in range(18):p.line(.17+i*.15,3.6,.17+i*.15,4.55,DARK,.5)
  for z in [4.85,5.0]:p.line(.27,z,2.4,z,MUTED,.4)
  for x in [1.45,2.35]:p.line(x,6.19,x+.07,6.19,HexColor('#ffe2a1'),1.8)
  frame_band(p,'rear',True)
  for i in range(4):p.fill_rect(.35+i*.43,4.44,.63+i*.43,4.93,HexColor(['#d8e2e1','#8faeba','#e5d7ce','#d3d9d1'][i]))
  p.fill_rect(2.84,3.24,6,3.44,WALL)
  for i in range(3):p.fill_rect(.3-i*.05,.15*i,1.4+i*.05,.15*(i+1),HexColor('#c8c5bd'))
  # Warm wall lights on opaque cladding.
  # On the oak beside the master's tall rear window (7 Nov 2026), not on its glass.
  # 23 Dec 2026: from the shared fit-out (exterior.rearWallLight), at the height photographs 20 and 22 show.
  rl=FITOUT['exterior']['rearWallLight'];w,_,t=rl['size'];z=3.45+rl['height'];p.fill_rect(6-rl['x']-w/2,z-t/2,6-rl['x']+w/2,z+t/2,DARK)
  for s_ in (-1,1):p.line(6-rl['x']-w/2+.01,z+s_*(t/2+.012),6-rl['x']+w/2-.01,z+s_*(t/2+.012),HexColor('#ffe2a1'),1.2)
 p.line(-.25,0,6.3,0,MUTED,.6)
 if labels:
  for z,s in [(0,'GROUND'),(.45,'GF +0.45'),(3.45,'FF +3.45'),(6.45,'ROOF +6.45'),(7.40,'SCREEN +7.40') if rear else (7.55,'PARAPET +7.55')]:
   p.line(6.10,z,6.50,z,BLUE,.5);p.text(6.57,z-.07,s,6,col=BLUE,align='l')
  p.dims('x',-.65,0,[6],size=7)
  p.text(3,-1.15,'NORTH / LEFT' if rear else 'SOUTH / LEFT',5,align='r',col=MUTED)
  p.text(3.2,-1.15,'SOUTH / RIGHT' if rear else 'NORTH / RIGHT',5,align='l',col=MUTED)


def elevations_sheet(c):
 base(c,4,'Front and rear / one coordinated house','COLOURED ORTHOGRAPHIC ELEVATIONS  /  1:50 AT A3  /  OPENINGS TRACK THE FLOOR PLANS')
 tx(c,30,236,'EAST / FRONT',11,TEAL,True);tx(c,232,236,'WEST / REAR',11,TEAL,True)
 elevation(Plan(c,30,77,20),False)
 elevation(Plan(c,232,77,20),True)
 para(c,30,41,'Front: left stacked windows, right sit-out and balcony, rounded charcoal frames, timber soffits and a raised south-wing roof screen.',160,8,4.3)
 para(c,232,41,'Rear upper floor follows the reference: open left balcony, short rounded canopy return, timber right wall and raised screen. Two toilet vents replace the rear-facing door; master entry is on the side. Ground service openings retain the plan positions.',165,8,4.3)


def detail_sheet(c):
 base(c,5,'Stair geometry and Vastu review','REVIEW NOTES  /  STAIR PLAN 1:35 AT A3')
 tx(c,25,235,'SOUTH STAIR / CLOCKWISE ASCENT',11,TEAL,True)
 p=Plan(c,23,110-2.3*(1000/35),1000/35);stair(p,'GF',False)
 p.dims('x',6.35,.15,[.90,.10,.90],size=7)
 p.dims('y',2.5,2.3,[.90,2.0,.90],size=7,side=-1)
 tx(c,25,95,'17 risers x 176.47 mm = 3.00 m',9,INK,True)
 tx(c,25,88,'Flights: 9 risers + 8 risers; treads 250 mm.',8,MUTED)
 tx(c,25,82,'Clear flights / mid-landing: 900 mm.',8,MUTED)
 tx(c,25,76,'900 mm ground entry landing; 1,150 mm upper landing.',8,MUTED)
 para(c,25,66,'Count is the designed number of risers, including the top-floor rise. Equal risers govern; do not change them on site to alter the traditional step count.',140,8,4.5)
 para(c,25,43,'The south stair continues from first floor to roof. Keep the upward flight accessible and verify clear headroom along both storeys, including stair thickness and beams. See sheet 08 for the developed profile.',140,8,4.5)
 y=235
 y=block(c,181,y,'VASTU PRINCIPLES APPLIED','East/northeast entrance and living, kept open and light; southeast kitchen with east-facing cook; south stair rising clockwise; southwest principal bedrooms with heads south; north child\'s bedroom; three private bathrooms in the northwest/west band, with no toilet over a bedroom or the kitchen.',215)
 y=block(c,181,y,'WHY THE REAR WORK AREA HAS NO STOVE','Its northwest location is used for washing, laundry and preparation. Keeping the principal cooking fire southeast avoids adding another fire zone at the rear merely to reproduce the reference\'s outdoor hearth.',215)
 y=block(c,181,y,'WHAT IS NOT CLAIMED','This is a layout following the stated directional Vastu preferences, not a certificate of universal Vastu compliance. Exact compass bearing, entrance pada, site slope, well/septic locations and the chosen Kerala Vastu tradition remain to be checked. The plot sketch supports east-facing access but not an accurate surveyed azimuth.',215)
 y=block(c,181,y,'STRUCTURE AND PERMIT REVIEW','The old load-bearing scheme is not carried over. Allow for an engineered RCC frame, particularly the front recesses and balcony frames. Verify current local rules, room dimensions, daylight, setbacks, parking access and fire/escape requirements with the local architect. No current permit compliance is asserted.',215)
 tx(c,181,y,'REFERENCE BASIS',10,TEAL,True);y-=7
 for title,url in SOURCES:
  tx(c,181,y,title,8,BLUE);c.linkURL(url,(181*mm,(y-1)*mm,390*mm,(y+3)*mm),relative=0)
  y-=7
 para(c,181,y-2,'Vastu sources describe traditional design preferences. They are used here for spatial choices, not as evidence of health or prosperity effects.',215,8,4.5)


def references_sheet(c):
 base(c,6,'Reference fidelity / what was translated','YOUR PROVIDED IMAGES, COMPARED WITH THE COMPACT ELEVATIONS  /  DIAGRAMS NOT TO SCALE')
 tx(c,25,234,'FRONT REFERENCE',10,TEAL,True);tx(c,231,234,'REAR REFERENCE / UPPER OPENINGS UPDATED',10,TEAL,True)
 c.drawImage(str(ROOT.parent/'frontview.jpeg'),25*mm,78*mm,width=104*mm,height=151*mm,preserveAspectRatio=True,anchor='c')
 c.drawImage(str(ROOT.parent/'rearview-updated.png'),231*mm,78*mm,width=104*mm,height=151*mm,preserveAspectRatio=True,anchor='c')
 elevation(Plan(c,140,120,10.5),False,False)
 elevation(Plan(c,343,120,9),True,False)
 tx(c,141,106,'COMPACT FRONT',8,TEAL,True);tx(c,343,106,'COMPACT REAR',8,TEAL,True)
 para(c,25,65,'Kept: stacked left windows; right recessed porch and balcony; charcoal rounded frames; warm timber accents; glass railing; raised roof screen on the left. The upper left room is a study, so the SE kitchen below does not force an SE bedroom.',177,8,4.5)
 para(c,231,65,'Upper reference revised: old door replaced by two toilet vents; balcony entry is on its side. The vector retains the short curved canopy return, open left balcony and timber screen. The photo keeps the original ground floor; the coordinated plan/vector governs the revised ground service openings and wash-only use.',173,8,4.5)


def window_schedule():
 """Every window and glazed door on both floors, with its size, sill, head and room."""
 out=[]
 for floor,front,rear,side in [('GF',FRONT_GF,REAR_GF,SIDE_GF),('FF',FRONT_FF,REAR_FF,SIDE_FF)]:
  for wall,ops in [('front / east',front),('rear / west',rear)]:
   for x,w,sill,h,kind in ops:
    if kind=='door':continue
    out.append({'floor':floor,'wall':wall,'position_m':x,'width_m':w,'height_m':h,'sill_m':sill,'head_m':round(sill+h,3),'kind':kind})
  for wall,y,w,sill,h,kind,room in side:
   row={'floor':floor,'wall':'south side' if wall=='west' else 'north side','position_m':y,'width_m':w,'height_m':h,'sill_m':sill,'head_m':round(sill+h,3),'kind':kind,'room':room}
   if kind=='window' and ('south' if wall=='west' else 'north') in FITOUT['exterior']['windowHoods']['walls']:row['hood_projection_m']=FITOUT['exterior']['windowHoods']['projection']
   out.append(row)
 return out


def validate():
 # 24 Dec 2026: 180 mm first-floor walls make 631.5 sq ft (629.8 with 170 mm); the builder's plan draws 638 sq ft here.
 assert FF_SQFT<=632
 assert GF_SQFT<=645       # ground floor with its 220 mm walls; see R8
 # The plot is fixed. The west wall grows into the parking strip and the rear into the garden,
 # so those two setbacks absorb the whole increase; the 1.00 m path and 3.00 m yard do not move.
 assert abs(1+W+(2.7-grow('GF'))+grow('GF')-9.7)<1e-9
 assert abs(3+D+(4.1-grow('GF'))+grow('GF')-16.8)<1e-9
 RS=UNDER_STAIR['roofStair'];assert abs((RS['starterRisers']+RS['westRisers']+RS['upperFlightRisers']+1)*(3/17)-3)<1e-9
 # 23 Dec 2026: every published stair headroom must meet the 2.20 m benchmark.
 HR=UNDER_STAIR['structure']['walkingLineHeadroom'];assert all(f['clear']>=HR['benchmark'] and f['meetsBenchmark'] for f in HR['flights'])
 assert .9+8*.25+.9<=3.8+1e-9
 assert .9+7*.25+.9<=3.8+1e-9
 for ops in [FRONT_GF,FRONT_FF,REAR_GF,REAR_FF]:
  for x,w,sill,h,kind in ops:
   assert 0<=x<x+w<=W and sill+h<=3
 # 17 Dec 2026: the rear work canopy covers the three back steps (nosing at y = 9.70 + 3 x 0.28),
 # leaves at least 2.20 m under it, and stays inside the north face so the 1.00 m path stays open.
 wc=FITOUT['exterior']['workCanopy'];assert wc['box'][3]>=9.70+3*.28 and wc['box'][0]<=4.6 and wc['box'][2]>=5.7
 assert wc['top']-wc['thickness']-wc['drip']['height']>=2.2 and wc['box'][2]<=W
 wa=wc['wallAbove'];assert wa['top']==2.85 and abs(wa['box'][3]-wc['box'][1])<1e-9 and wa['box'][0]==3.25 and wa['box'][2]==5.78  # closes the opening, jamb to jamb
 # 23 Dec 2026: the cane shelf divider stands between the sofa arm and the table, reaches the north
 # wall, leaves the walkway beside the room-side bench free and keeps 0.70 m open to the ceiling.
 dv=FITOUT['living']['divider'];db=dv['box'];sf=FITOUT['living']['sofa'];dn=FITOUT['dining']
 assert sf['arm'][3]<db[1] and db[3]<dn['table'][1] and db[0]>=dn['roomBench'][0]+.1 and abs(db[2]-room_boxes('GF')['living'][2])<1e-6
 assert dv['height']<=2.85-.7 and dv['base']['doors']['to']<=sf['arm'][0]
 # 23 Dec 2026: the kitchen door folds back 180 degrees. Nothing stands inside its swing, and the wall it parks on is free.
 k=FITOUT['kitchen'];hinge=tuple(k['door']['opening']);assert hinge[1]==KITCHEN_BACK[0]
 def off(a,b):
  dx,dy=b[0]-a[0],b[1]-a[1];u=max(0,min(1,((hinge[0]-a[0])*dx+(hinge[1]-a[1])*dy)/(dx*dx+dy*dy)));return ((a[0]+u*dx-hinge[0])**2+(a[1]+u*dy-hinge[1])**2)**.5
 run=k['base']['sinkRun'];assert min(off(a,b) for a,b in zip(run,run[1:]))>=.83
 for b in k['uppers']['boxes']+[k['slimUnit']['box'],k['pantry']['box'],k['fridgeHousing']['box']]:
  x=max(b[0],min(hinge[0],b[2]));y=max(b[1],min(hinge[1],b[3]));assert ((x-hinge[0])**2+(y-hinge[1])**2)**.5>=.8-1e-9
 assert k['fridgeHousing']['box'][2]<=hinge[0]-.80-.45+1e-9 and k['slimUnit']['box'][0]>=hinge[0]+.80-1e-9
 # Frames project as sunshades, but leave most of each yard open.
 assert .3<=FITOUT['exterior']['facadeFrames']['projection']<=.75
 # R17 checks geometry at junctions, circulation and fixture clearances.
 g=room_boxes('GF');f=room_boxes('FF')
 area=lambda b:round((b[2]-b[0])*(b[3]-b[1]),6)
 assert abs(f['passage'][2]-f['passage'][0]-.9)<1e-9
 for floor in ['GF','FF']:
  w=internal_walls(floor);assert w['stair_side']==[2.05,2.3,2.2,6.1]  # exact: sheet 03 matches this box to leave the TV opening out
  assert w['bedroom_front'][1::2]==w['ensuite_front'][1::2]
  want={'stair_side':STAIR_SIDE,'ensuite_divider':SLIM,'north_bedroom_front':SLIM,'ensuite_rear':REAR_WALL}
  for role,box in w.items():assert abs(min(box[2]-box[0],box[3]-box[1])-want.get(role,MAIN[floor]))<1e-9,role
  for fit in bathroom_layout(floor):
   assert fit['wc_front_clear_m']>=.65
   assert fit['shower'][3]-fit['shower'][1]>=.9-1e-9
   # 24 Dec 2026: 2.45 m2 downstairs and 2.50 m2 upstairs, with at least 0.38 m from the WC centre to its neighbours.
   assert area(fit['box'])>=2.44 and min(fit['wc_centre_to_shower_m'],fit['wc_centre_to_basin_m'])>=.38
 assert internal_walls('FF')['front_spine'][::2]==internal_walls('FF')['passage_spine'][::2]==internal_walls('FF')['rear_spine'][::2]
 # No fitted joinery may stand in front of a window (7 Nov 2026, after the R18 wardrobes were found
 # covering the first 0.50 m of both bedroom side windows). Full-height storage counts at any height.
 # 23 Dec 2026: the gallery seat stays inside the gallery, clear of the Bedroom 3 door and the slider's opening half.
 gs=FITOUT['gallerySeat'];gb=f['gallery'];sl=next(o for o in FRONT_FF if o[4]=='slider')
 for b in (gs['bench'],gs['ledge']):assert gb[0]<=b[0] and gb[1]<=b[1] and b[2]<=gb[2]+1e-9 and b[3]<=gb[3]+1e-9 and b[0]>=4.15+.5
 assert gs['bench'][0]>=sl[0]+sl[1]/2+.8 and gs['ledge'][1]-gb[1]>=.8
 for floor in ['GF','FF']:
  level='ground' if floor=='GF' else 'first';gr=grow(floor);zones=[]
  for wall,y,w,sill,h,kind,room in (SIDE_GF if floor=='GF' else SIDE_FF):
   x0=west(floor) if wall=='west' else 5.85-gr
   zones.append(((x0-WINDOW_CLEAR_ZONE,y,x0+.15+gr+WINDOW_CLEAR_ZONE,y+w),f'{room} side window at y = {y}'))
  for yy,t,ops in [(0,.15+gr,FRONT_GF if floor=='GF' else FRONT_FF),(9.55,.15+gr,REAR_GF if floor=='GF' else REAR_FF)]:
   for x,w,sill,h,kind in ops:
    if kind in ('window','obscured'):
     wy=yy if x<3.05 else (1.2 if yy==0 else BATH_REAR[0])
     zones.append(((x,wy-WINDOW_CLEAR_ZONE,x+w,wy+t+WINDOW_CLEAR_ZONE),f'{floor} window at x = {x}'))
  for unit in [u for u in STORAGE['units'] if u['level']==level]:
   for b in [seg['box'] for seg in unit['segments']]+([unit['corner']] if unit.get('corner') else []):
    for zone,name in zones:
     assert not(min(b[2],zone[2])-max(b[0],zone[0])>1e-6 and min(b[3],zone[3])-max(b[1],zone[1])>1e-6),f"{unit['id']} stands in front of the {name}"
 ids={'g-kitchen':g['kitchen'],'g-living':g['living'],'g-bed':g['bedroom_sw'],
      'g-bath':g['ensuite_main'],'g-sit':g['front_outdoor'],'g-work':g['rear_outdoor'],
      'g-route':g['service_passage'],'g-stair':g['stair'],
      'f-study':f['study'],'f-master':f['bedroom_sw'],'f-child':f['bedroom_north'],
      'f-bath2':f['ensuite_main'],'f-bath3':f['ensuite_north'],
      'f-balcony':f['front_outdoor'],'f-drying':f['rear_outdoor'],'f-gallery':f['gallery'],
      'f-stair':f['stair'],'f-passage':f['passage']}
 areas={k:area(b) for k,b in ids.items()}
 areas['g-living']=round(area(g['living'])+area(g['passage']),6)
 clear_totals={floor:round(sum(v for k,v in areas.items() if k.startswith(prefix)),6) for floor,prefix in [('ground','g-'),('first','f-')]}
 return {'window_schedule':window_schedule(),'window_clear_zone_m':WINDOW_CLEAR_ZONE,'width_m':W,'depth_m':D,'external_wall_mm':{k:round(v*1000) for k,v in EXT.items()},
         'internal_wall_mm':{'GF':220,'FF':180,'ensuite_rear':180,'light_partition':120,'stair_side_header':150},'internal_wall_spec':WALL_SPEC,
         'storage_layout':STORAGE,
         'study_stair_opening':STORAGE['study'],
         'first_stair_passage_opening':STAIR_PASSAGE,
         'internal_wall_boxes_m':{k:internal_walls(k) for k in ['GF','FF']},
         'room_boxes_m':ids,
         'room_regions_m':{'g-living':[g['living'],g['passage']],
                          'f-gallery':[f['gallery']]},
         'ground_envelope_m':[round(W+grow('GF'),3),round(D+grow('GF'),3)],
         'ground_envelope_m2':round(GF_AREA,4),'ground_envelope_sqft':round(GF_SQFT,2),
         'first_envelope_m':[round(W+grow('FF'),3),round(D+grow('FF'),3)],
         'first_envelope_m2':round(FF_AREA,4),'first_envelope_sqft':round(FF_SQFT,2),
         'setbacks_m':{'north_path':1.0,'front_yard':3.0,'south_parking_strip':round(2.7-grow('GF'),3),'rear_garden':round(4.1-grow('GF'),3)},
         'gross_envelope_m2_by_floor':{'ground':round(GF_AREA,4),'first':round(FF_AREA,4)},
         'gross_envelope_sqft_by_floor':{'ground':round(GF_SQFT,2),'first':round(FF_SQFT,2)},
         'both_floors_sqft':round(GF_SQFT+FF_SQFT,2),
         'both_floors_m2':round(GF_AREA+FF_AREA,4),
         'bedroom_sw_clear_m2':area(g['bedroom_sw']),'child_clear_m2':area(f['bedroom_north']),
         'front_sitout_balcony_clear_m2':area(g['front_outdoor']),'rear_work_drying_clear_m2':area(g['rear_outdoor']),
         'ensuite_count':3,
         'ensuite_clear_sizes_m':{k:[round(b[2]-b[0],3),round(b[3]-b[1],3)] for k,b in [('GF_Ensuite1',g['ensuite_main']),('FF_Ensuite2',f['ensuite_main']),('FF_Ensuite3',f['ensuite_north'])]},
         'bedroom_bathroom_pairs':{'GF_Bed1':'GF_Ensuite1','FF_Master':'FF_Ensuite2','FF_Bed3':'FF_Ensuite3'},
         'rear_balcony_access':'private side door from master, opening outward onto the balcony','rear_work_access':'independent north passage',
         'facade_frame_projection_m':FITOUT['exterior']['facadeFrames']['projection'],
         'rear_work_canopy':{'box_m':FITOUT['exterior']['workCanopy']['box'],'projection_m':round(FITOUT['exterior']['workCanopy']['box'][3]-FITOUT['exterior']['workCanopy']['box'][1],3),'top_above_ground_floor_m':FITOUT['exterior']['workCanopy']['top'],'clear_under_m':round(FITOUT['exterior']['workCanopy']['top']-FITOUT['exterior']['workCanopy']['thickness'],3),'wall_above_m':FITOUT['exterior']['workCanopy']['wallAbove']['box'],'wall_above_top_m':FITOUT['exterior']['workCanopy']['wallAbove']['top']},
         'room_clear_areas_m2':areas,
         'room_clear_areas_sqft':{k:round(v/.09290304,2) for k,v in areas.items()},
         'named_clear_zone_totals_m2':clear_totals,
         'named_clear_zone_totals_sqft':{k:round(v/.09290304,2) for k,v in clear_totals.items()},
         'clear_area_basis':'Named clear zones to plastered wall faces; stairs and covered outdoor zones included; removed study/stair partition band included; remaining wall bands/door reveals and the stair guard reserve excluded. Not a statutory carpet-area measurement.',
         'bathroom_layout_m':{floor:bathroom_layout(floor) for floor in ['GF','FF']},
         'compact_wc_spec':WC_SPEC,
         'comfort_clearances_mm':{'first_passage':900,'ground_service_route':1185,
           'southwest_bed_sides':{'GF':[590,590],'FF':[610,610]},'southwest_bed_foot':{'GF':795,'FF':835},'southwest_bed_foot_to_wall':{'GF':830,'FF':870},
           'north_bed_to_wardrobe':625,'north_bed_rear':600,'north_bed_foot':570,
           'bathroom_wc_front':675,'shower_depth':900,'shower_entry':600,'rear_work_counter_aisle':820},
         'comfort_basis':'Compact single-user planning; not universal-access or full NKBA clearance compliance. Fixture selection, tile finish and structural projections need coordination.',
         'comfort_references':['https://media.nkba.org/uploads/2022/05/Bath-Planning-Guidelines.pdf',
           'https://www.uk.roca.com/products/vitreous-china-wall-hung-rimless-wc-34647L..0?sku=A34647L000'],
         'first_passage_clear_mm':900,'stair_risers':17,'stair_riser_mm':3000/17,'stair_tread_mm':250,'stair_clear_width_mm':900,
         'assumed_car_body_m':[1.75,4.2],'parking_stall_m':[2.5,5.0],
         'parking_access_verified':False,'survey_setout_verified':False,'vastu_certified':False,
         'vastu_orientation_basis':'drawing compass confirmed correct by user; directional room arrangement retained'}


def exterior_sheet(c):
 base(c,7,'Exterior concept / reference-led appearance','PHOTOREALISTIC STUDY  /  NOT TO SCALE  /  DIMENSIONED PLANS GOVERN')
 c.drawImage(str(OUT/'exterior-concept.png'),50*mm,43*mm,width=320*mm,height=200*mm,preserveAspectRatio=True,anchor='c')
 para(c,25,34,'Reference materials and curved frames are retained. Rear service openings adapt to three private ensuites; the rear balcony has a master-bedroom side entrance. The generated image illustrates appearance, not exact construction dimensions.',370,8,4.3)


def gallery():
 import base64
 pages=[('07-exterior-concept','Exterior'),('02-ground','Ground floor'),('03-first','First floor'),('04-elevations','Elevations'),('01-site','Site + parking'),('05-stair-vastu','Stair + Vastu'),('06-reference-comparison','References')]
 buttons=''.join(f'<button role="tab" aria-selected="{str(i==0).lower()}" data-target="{slug}" aria-controls="{slug}" id="tab-{slug}">{name}</button>' for i,(slug,name) in enumerate(pages))
 panels=''.join(f'<section role="tabpanel" id="{slug}" aria-labelledby="tab-{slug}" '+('' if i==0 else 'hidden')+'><img alt="'+name+' drawing sheet" src="data:image/png;base64,'+base64.b64encode((OUT/f'{slug}.png').read_bytes()).decode()+'"></section>' for i,(slug,name) in enumerate(pages))
 html='''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hensal / Three ensuites v4</title><style>*{box-sizing:border-box}body{margin:0;background:#edf0eb;color:#25343b;font:15px system-ui,sans-serif}header{max-width:1450px;margin:auto;padding:30px 28px 20px}small{color:#197a77;letter-spacing:.15em;font-weight:700}h1{font-size:34px;letter-spacing:-.04em;margin:10px 0}p{line-height:1.6;max-width:1100px}nav{display:flex;flex-wrap:wrap;gap:8px;margin-top:24px}button{border:1px solid #b8c6c0;border-radius:30px;padding:11px 18px;color:#25343b;background:transparent;cursor:pointer;font:inherit}button[aria-selected=true]{background:#197a77;color:white;border-color:#197a77}button:focus-visible{outline:3px solid #ca9b56;outline-offset:3px}main{max-width:1450px;margin:0 auto;padding:0 18px 24px}img{width:100%;display:block;background:white;box-shadow:0 6px 28px #25343b14}footer{max-width:1450px;margin:auto;padding:0 28px 30px;color:#60747c;font-size:13px}@media(max-width:600px){header{padding:20px 16px}h1{font-size:26px}button{font-size:13px;padding:9px 12px}main{padding:0 6px 20px}}</style><header><small>HENSAL / COMPACT VARIANT V4</small><h1>Three bedrooms. Three attached bathrooms.</h1><p>Ground 638.34 sq ft; first 631.54 sq ft, including the covered outdoor spaces. The rear work area has independent access; the drying balcony is private to the master bedroom. South staircase, southeast kitchen and side parking retained.</p><nav role="tablist" aria-label="Drawing sheets">'''+buttons+'''</nav></header><main>'''+panels+'''</main><footer>Exterior appearance follows your references, with service-opening changes for the ensuites. Concept for review: measured boundaries, vehicle entry, detailed Vastu and structural design remain to be verified. Use the A3 PDF for drawing scales.</footer><script>const tabs=[...document.querySelectorAll('[role=tab]')];function activate(t){tabs.forEach(b=>b.setAttribute('aria-selected',String(b===t)));document.querySelectorAll('[role=tabpanel]').forEach(p=>p.hidden=p.id!==t.dataset.target)}tabs.forEach((t,i)=>{t.onclick=()=>activate(t);t.onkeydown=e=>{let j;if(e.key==='ArrowRight')j=(i+1)%tabs.length;else if(e.key==='ArrowLeft')j=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=tabs.length-1;else return;e.preventDefault();activate(tabs[j]);tabs[j].focus()}});</script></html>'''
 (OUT/'index.html').write_text(html)


def main():
 data=validate()
 pdf=OUT/'Hensal_Compact_630_v4.pdf'
 c=canvas.Canvas(str(pdf),pagesize=PAGE)
 c.setTitle('Hensal - Compact plans - v4');c.setAuthor('Hensal residence design study')
 for fn in [site,ground_sheet,first_sheet,elevations_sheet,detail_sheet,references_sheet,exterior_sheet]:fn(c);c.showPage()
 c.save()
 import pymupdf
 doc=pymupdf.open(pdf)
 names=['01-site','02-ground','03-first','04-elevations','05-stair-vastu','06-reference-comparison','07-exterior-concept']
 for page,name in zip(doc,names):
  page.get_pixmap(matrix=pymupdf.Matrix(1.3,1.3),alpha=False).save(OUT/f'{name}.png')
  (OUT/f'{name}.svg').write_text(page.get_svg_image())
 (OUT/'dimensions.json').write_text(json.dumps(data,indent=2)+'\n')
 gallery()
 print(pdf)
 print(json.dumps(data,indent=2))

if __name__=='__main__':main()
