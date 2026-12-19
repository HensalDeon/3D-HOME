"""Usage: GEMINI_API_KEY=... generate_v2.py <jobs module> <out dir> <ref image>... -- [job ids]. Key is read from the environment only."""
import base64, importlib, json, mimetypes, os, sys, urllib.error, urllib.request
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
args = sys.argv[1:]; cut = args.index('--') if '--' in args else len(args)
mod, out, refs, only = args[0], Path(args[1]), args[2:cut], args[cut+1:]
model = os.environ.get('IMAGE_MODEL', 'gemini-3-pro-image')
def part(p): return {'inline_data': {'mime_type': mimetypes.guess_type(p)[0], 'data': base64.b64encode(Path(p).read_bytes()).decode()}}
for name, prompt in importlib.import_module(mod).JOBS.items():
    if only and name not in only: continue
    body = {'contents': [{'role': 'user', 'parts': [part(r) for r in refs]+[{'text': prompt}]}],
            'generationConfig': {'responseModalities': ['IMAGE', 'TEXT'], 'imageConfig': {'aspectRatio': '16:9', 'imageSize': '2K'}}}
    req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent', json.dumps(body).encode(),
                                 {'Content-Type': 'application/json', 'x-goog-api-key': os.environ['GEMINI_API_KEY']})
    try: data = json.load(urllib.request.urlopen(req, timeout=600))
    except urllib.error.HTTPError as e: print(name, 'HTTP', e.code, e.read().decode()[:900]); continue
    parts = (data.get('candidates') or [{}])[0].get('content', {}).get('parts', [])
    img = [p['inlineData'] for p in parts if 'inlineData' in p]
    if not img: print(name, 'no image', json.dumps(data)[:500]); continue
    ext = 'jpg' if 'jpeg' in img[-1]['mimeType'] else 'png'
    (out/f'{name}.{ext}').write_bytes(base64.b64decode(img[-1]['data'])); print(out/f'{name}.{ext}', model)
