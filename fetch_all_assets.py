#!/usr/bin/env python3
"""Download images once and distribute across all five designs."""
from pathlib import Path
import subprocess,sys,shutil
root=Path(__file__).resolve().parent
sites=sorted(p for p in root.glob('0*') if (p/'tools/fetch_assets.py').is_file())
if not sites: raise SystemExit('No theme folders found')
first=sites[0]
# Reuse approved images supplied in any theme.
for d in sites[1:]:
 for f in (d/'assets/images').iterdir():
  if f.suffix.lower() in ('.jpg','.jpeg','.png','.webp') and not (first/'assets/images'/f.name).exists(): shutil.copy2(f, first/'assets/images'/f.name)
code=subprocess.call([sys.executable,str(first/'tools/fetch_assets.py')])
for d in sites[1:]:
 for f in (first/'assets/images').iterdir():
  if f.suffix.lower() in ('.jpg','.jpeg','.png','.webp'): shutil.copy2(f,d/'assets/images'/f.name)
 # rewrite using cached files only; no repeat network calls
 import runpy
 mod=runpy.run_path(str(d/'tools/fetch_assets.py'))
 mod['rewrite']({n for n in mod['SOURCES'] if (d/'assets/images'/n).is_file()})
print('Available cached images distributed to all five themes.')
sys.exit(code)
