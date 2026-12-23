"""Put the owner's Gemini results in as photographs and update every record (23 Dec 2026).

Usage: /usr/bin/python3 interiors/.source/place_gemini_results.py JOBS.json
JOBS.json: {"date","revision","history_key","folder","camera","approval","photos":{"<photo>.png":{"dir","result","review"}}}
Look at each result against its model-view.png before running this. It does not write IMAGE_REVIEW.md.
"""
import hashlib, json, os, re, shutil, struct, subprocess, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')); os.chdir(ROOT)
job = json.load(open(sys.argv[1])); S = 'interiors/.source/'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
size = lambda p: list(struct.unpack('>II', open(p, 'rb').read(24)[16:24]))
rel = json.load(open(S + 'image-release.json')); inv = json.load(open(S + 'image-inventory.json')); hs = json.load(open(S + 'house-style.json'))
html = open('interiors/STYLE_REFERENCE.html').read(); hist = rel.setdefault(job['history_key'], [])
for name, p in job['photos'].items():
    src = f"{job['folder']}/{p['dir']}/{p.get('result', 'result.png')}"; guide = f"{job['folder']}/{p['dir']}/model-view.png"; out = f'interiors/images/{name}'
    assert open(src, 'rb').read(8) == b'\x89PNG\r\n\x1a\n', src
    old = {'path': out, 'git_commit': subprocess.check_output(['git', 'log', '-1', '--format=%h', '--', out], text=True).strip(), 'sha256': sha(out), 'size': size(out)}
    assert old['sha256'] == rel['images'][name]['sha256'], 'record out of step: ' + name
    shutil.copy(src, out); new = sha(out); pid = f"{job['revision']}-{name[:-4]}"
    rel['images'][name] = {'status': 'assistant-reviewed', 'sha256': new, 'review': p['review'], 'reviewed_at': job['date'], 'revision': job['revision'],
        'method': 'gemini-app-imagegen (run by the owner in the Gemini web app)', 'user_approval': job['approval'], 'presentation_revision': job['revision'], 'prompt_id': pid,
        'style_source': ['described in the prompt only; no photograph was attached'], 'render_review': p['review'],
        'geometry_source': {'path': guide, 'sha256': sha(guide), 'camera': job['camera']}, 'prompt_file': '.source/image-release.json', 'prompt_key': job['history_key'],
        'superseded': old, 'dimension_review': {'source': size(guide), 'output': size(out)}}
    hist.append({'id': pid, 'date': job['date'], 'image': name, 'mode': 'Gemini web app, run by the owner', 'prompt': open(f"{job['folder']}/{p['dir']}/PROMPT.txt").read(),
        'references': [{'path': guide, 'sha256': sha(guide), 'role': 'The only attachment: geometry; materials and light described in words'}],
        'output': {'path': out, 'sha256': new, 'size': size(out)}, 'result': 'placed ' + job['date']})
    row = [r for r in inv if r['file'] == name]; assert len(row) == 1, name; row[0].update(size=size(out), sha256=new)
    def walk(o):
        if isinstance(o, dict):
            if o.get('file', o.get('image')) == 'images/' + name and 'sha256' in o:
                o['sha256'] = new
                if 'presentation_revision' in o: o['presentation_revision'] = job['revision']
                if 'role' in o: o['role'] = p['review']
            for k, v in o.items():
                if v == old['sha256']: o[k] = new
                else: walk(v)
        elif isinstance(o, list):
            for v in o: walk(v)
    walk(hs)
    html, n = re.subn(r'(images/' + re.escape(name) + r'\?v=)[0-9a-f]{12}', lambda m: m[1] + new[:12], html); assert n, name
    html = re.sub(r'(<strong>' + re.escape(name) + r'</strong><span>)[^<]*', lambda m: m[1] + p['review'], html)
    print(name, old['git_commit'], new[:12], size(out))
json.dump(rel, open(S + 'image-release.json', 'w'), indent=2, ensure_ascii=False); open(S + 'image-release.json', 'a').write('\n')
json.dump(inv, open(S + 'image-inventory.json', 'w'), indent=2); open(S + 'image-inventory.json', 'a').write('\n')
json.dump(hs, open(S + 'house-style.json', 'w'), indent=2, ensure_ascii=False); open(S + 'house-style.json', 'a').write('\n')
open('interiors/STYLE_REFERENCE.html', 'w').write(html)
