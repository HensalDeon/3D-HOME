"""The plan library of the explorer: the 13 sheets, their titles and the PDF. Build the drawings first."""
from pathlib import Path
import base64,io,json,re
from PIL import Image
root=Path(__file__).resolve().parents[2]
p=root/'drawings/compact-v4'
entries=re.findall(r"^        \('(\d\d-[a-z-]+)', '([^']+)',",(p/'.source/make_complete_plans.py').read_text(),re.M)
assert [e for e,_ in entries]==sorted(q.stem for q in p.glob('[01][0-9]-*.png')) and len(entries)==13,'the sheet list and the folder differ'
def data(b,mime): return 'data:'+mime+';base64,'+base64.b64encode(b).decode()
def sheet(name):
    # The two sheets that carry photographs go in as JPEG, to keep the standalone file small.
    path=p/(name+'.png')
    if path.stat().st_size<600_000: return data(path.read_bytes(),'image/png')
    b=io.BytesIO(); Image.open(path).convert('RGB').save(b,'JPEG',quality=88,optimize=True); return data(b.getvalue(),'image/jpeg')
(root/'model/src/assets.json').write_text(json.dumps({'titles':[t for _,t in entries],'sheets':[sheet(e) for e,_ in entries],'pdf':data((p/'Hensal_Complete_House_Plans.pdf').read_bytes(),'application/pdf')}))
