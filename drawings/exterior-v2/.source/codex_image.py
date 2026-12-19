"""Run one prompt through the Codex CLI image tool in an isolated folder.
Usage: codex_image.py <jobs module> <job id> <work dir> <ref image>..."""
import importlib, os, shutil, subprocess, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
mod, job, work, refs = sys.argv[1], sys.argv[2], Path(sys.argv[3])/sys.argv[2], sys.argv[4:]
work.mkdir(parents=True, exist_ok=True)
names = []
for i, r in enumerate(refs, 1):
    n = f'ref{i}{Path(r).suffix}'; shutil.copy(r, work/n); names.append(n)
text = ('Use your built-in image generation tool to make exactly one image, landscape, highest quality, by editing/using the attached '
        'reference images (' + ', '.join(names) + ', in that order; they are also files in this folder). Do not write code to draw it, do not look at any other folder. '
        'Look at the result once; if a requirement under KEEP EXACTLY is clearly broken, regenerate once. Then copy the final image file '
        f'into the current folder as {job}.png and stop.\n\nIMAGE PROMPT:\n' + importlib.import_module(mod).JOBS[job])
cmd = ['codex', 'exec', '--skip-git-repo-check', '-s', 'workspace-write', '-m', os.environ.get('CODEX_MODEL', 'gpt-6.1-sol'), '-C', str(work), '-o', str(work/'last.txt')]
for n in names: cmd += ['-i', str(work/n)]
r = subprocess.run(cmd+['-'], input=text, text=True, capture_output=True)
(work/'log.txt').write_text(r.stdout+r.stderr)
print(job, r.returncode, (work/f'{job}.png').exists(), (work/'last.txt').read_text()[-500:] if (work/'last.txt').exists() else r.stderr[-800:])
