"""Builds the single-file offline preview (one .html you can open from phone storage).
Run from the repo root:  python3 scripts/make-preview.py <output.html>
Inlines the logo and the star pattern so nothing is fetched. The pattern/icon URLs appear as
'./pattern.svg' in the built CSS, so the longer form is replaced first (a bare '/pattern.svg'
replace would leave a stray '.' and hide the pattern)."""
import base64, re, subprocess, sys, shutil, os
out = sys.argv[1]
app = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'apps', 'pwa')
shutil.rmtree('/home/claude/tmp-single', ignore_errors=True)
subprocess.run(['npx', 'vite', 'build', '-c', 'vite.single.config.ts'], cwd=app, check=True, capture_output=True)
s = open('/home/claude/tmp-single/index.html').read()
b64 = lambda f: 'data:image/svg+xml;base64,' + base64.b64encode(open(os.path.join(app, 'public', f), 'rb').read()).decode()
for f in ('pattern.svg', 'pattern-lattice.svg', 'pattern-scales.svg', 'icon.svg'):
    for form in ('./' + f, '/' + f):
        s = s.replace(form, b64(f))
assert 'url(.data:' not in s and 'url(/data:' not in s
s = re.sub(r'<link[^>]*rel="(manifest|icon|apple-touch-icon)"[^>]*>', '', s)
s = re.sub(r'<title>.*?</title>', '<title>Tasbeeh Al-Ehsan (preview)</title>', s)
open(out, 'w').write(s)
print('wrote', out, len(s))
