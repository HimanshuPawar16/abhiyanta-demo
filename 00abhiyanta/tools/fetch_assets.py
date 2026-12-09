#!/usr/bin/env python3
"""Run from any directory with Python 3; optional Pillow optimizes downloaded images."""
import html, json, re, sys, urllib.request
from pathlib import Path
from io import BytesIO
ROOT = Path(__file__).resolve().parent.parent
IMAGES = ROOT / 'assets' / 'images'
index = ROOT / 'index.html'
sources = json.loads((IMAGES / 'sources.json').read_text())
try:
    from PIL import Image, ImageOps
except ImportError:
    Image = None
page = index.read_text(encoding='utf-8')
failed = []
for name, url in sources.items():
    target = IMAGES / name
    try:
        if target.exists() and target.stat().st_size:
            print('Using existing:', name)
        else:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Abhiyanta student demo asset preparation)'})
            with urllib.request.urlopen(req, timeout=20) as response:
                if not response.headers.get_content_type().startswith('image/'):
                    raise ValueError('response was not an image')
                data = response.read(12_000_001)
                if len(data) > 12_000_000:
                    raise ValueError('image too large')
            if Image:
                with Image.open(BytesIO(data)) as original:
                    im = ImageOps.exif_transpose(original)
                    im.thumbnail((1100, 1400) if name == 'coep-campus.jpg' else (360, 360) if name in ('coep-crest.png','abhiyanta-logo.jpg') else (720, 950))
                    if target.suffix == '.jpg':
                        im.convert('RGB').save(target, quality=82, optimize=True, progressive=True)
                    else:
                        im.save(target, optimize=True)
            else:
                target.write_bytes(data)
            print('Saved:', name, target.stat().st_size, 'bytes')
        # Swap only the matching img source; preserve credit links and source manifest.
        page = re.sub(r'(<img\b[^>]*?\bsrc=")[^"]*("[^>]*?\bdata-local="assets/images/'+re.escape(name)+r'"[^>]*>)',lambda m:m.group(1)+'assets/images/'+name+m.group(2),page)
    except Exception as exc:
        failed.append(name)
        print('Could not save:',name, '-',exc)
index.write_text(page,encoding='utf-8')
print('Finished. Missing:', ', '.join(failed) if failed else 'none')
if failed:
    print('Obtain approved files from your seniors, put them in assets/images with the names above, then rerun this script.')
sys.exit(bool(failed))
