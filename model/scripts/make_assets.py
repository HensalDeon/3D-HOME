from pathlib import Path
import json,base64
root=Path(__file__).resolve().parents[2]
p=root/'drawings/compact-v4'
names=['00-cover','01-site','02-ground','03-first','08-roof-plan','04-elevations','05-stair-vastu','09-stair-section','11-structural-framing','10-roof-setbacks','06-reference-comparison','07-exterior-concept']
def data(path,mime): return 'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()
(root/'model/src/assets.json').write_text(json.dumps({'sheets':[data(p/(n+'.png'),'image/png') for n in names],'pdf':data(p/'Hensal_Complete_House_Plans.pdf','application/pdf')}))

# 19 Dec 2026: the new look's own sheets and PDF, for the explorer's old/new switch. Build exterior-v2 first. The two
# sheets that carry photographs go in as JPEG, which keeps the standalone file about 4 MB smaller.
import io,re
from PIL import Image
v2=root/'drawings/exterior-v2'
entries=re.findall(r"\('(\d\d-[a-z-]+)', '([^']+)'",(v2/'.source/make_v2_plans.py').read_text().split('SHEETS = [')[1].split(')]')[0])
assert [n for n,_ in entries]==sorted(p.stem for p in (v2/'sheets').glob('*.png')),'the new look sheet list and its folder differ'
def sheet(name):
    path=v2/'sheets'/(name+'.png')
    if path.stat().st_size<600_000: return data(path,'image/png')
    b=io.BytesIO(); Image.open(path).convert('RGB').save(b,'JPEG',quality=88,optimize=True)
    return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
(root/'model/src/assets-v2.json').write_text(json.dumps({'titles':[t for _,t in entries],'sheets':[sheet(n) for n,_ in entries],'pdf':data(v2/'Hensal_Exterior_V2_Plans.pdf','application/pdf')}))
