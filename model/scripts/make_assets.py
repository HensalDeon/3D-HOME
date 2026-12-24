from pathlib import Path
import json,base64
root=Path(__file__).resolve().parents[2]
p=root/'drawings/compact-v4'
names=['00-cover','01-site','02-ground','03-first','08-roof-plan','04-elevations','05-stair-vastu','09-stair-section','11-structural-framing','10-roof-setbacks','06-reference-comparison','07-exterior-concept','12-ground-lights']
def data(path,mime): return 'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()
(root/'model/src/assets.json').write_text(json.dumps({'sheets':[data(p/(n+'.png'),'image/png') for n in names],'pdf':data(p/'Hensal_Complete_House_Plans.pdf','application/pdf')}))

# 24 Dec 2026: the new layout (dining under the stair) has its own sheets and PDF, for the explorer's layout switch.
# Build drawings/new-layout first. The two sheets that carry photographs go in as JPEG, to keep the standalone file small.
import io,re
from PIL import Image
n=root/'drawings/new-layout'
entries=re.findall(r"^    \('(\d\d-[a-z-]+)', '([^']+)'",(n/'.source/make_new_layout_plans.py').read_text(),re.M)
assert [e for e,_ in entries]==sorted(q.stem for q in (n/'sheets').glob('*.png')),'the new layout sheet list and its folder differ'
def sheet(name):
    path=n/'sheets'/(name+'.png')
    if path.stat().st_size<600_000: return data(path,'image/png')
    b=io.BytesIO(); Image.open(path).convert('RGB').save(b,'JPEG',quality=88,optimize=True)
    return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
(root/'model/src/assets-new-layout.json').write_text(json.dumps({'titles':[t for _,t in entries],'sheets':[sheet(e) for e,_ in entries],'pdf':data(n/'Hensal_New_Layout_Plans.pdf','application/pdf')}))
