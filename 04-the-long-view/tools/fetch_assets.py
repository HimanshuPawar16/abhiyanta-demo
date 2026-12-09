#!/usr/bin/env python3
"""Cache verified source images; reuse an approved local file if supplied."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import json, urllib.request, html, re, sys
from io import BytesIO
ROOT=Path(__file__).resolve().parent.parent
IMAGES=ROOT/'assets/images'
SOURCES=json.loads((IMAGES/'sources.json').read_text())
try:
 from PIL import Image, ImageOps
except ImportError:
 Image=None

def download(item):
 name,url=item; target=IMAGES/name
 try:
  if target.exists() and target.stat().st_size:
   if Image:
    with Image.open(target) as im: im.verify()
   return name,True
  req=urllib.request.Request(url,headers={'User-Agent':'AbhiyantaStudentDemo/1.0 (educational asset preparation; contact via source site)'} )
  with urllib.request.urlopen(req,timeout=15) as response:
   if not response.headers.get_content_type().startswith('image/'): raise ValueError('not an image')
   data=response.read(15000001)
   if len(data)>15000000: raise ValueError('image exceeds 15 MB')
  if Image:
   with Image.open(BytesIO(data)) as orig:
    im=ImageOps.exif_transpose(orig); im.thumbnail((1200,1400) if name.startswith('coep-') and name.endswith('.jpg') else (420,420) if name in ('coep-crest.png','abhiyanta-logo.jpg') else (900,1000))
    if target.suffix=='.jpg': im.convert('RGB').save(target,quality=83,optimize=True,progressive=True)
    else: im.save(target,optimize=True)
  else: target.write_bytes(data)
  print('Cached',name,target.stat().st_size,flush=True); return name,True
 except Exception as e:
  print('Unavailable:',name,str(e),flush=True); return name,False

def rewrite(success):
 for path in [ROOT/'index.html',ROOT/'js/main.js']:
  text=path.read_text(encoding='utf-8')
  if path.suffix=='.html':
   def swap(match):
    tag=match.group(0); local=re.search(r'data-local="assets/images/([^"]+)"',tag)
    if local and local.group(1) in success: tag=re.sub(r'\bsrc="[^"]*"', 'src="assets/images/'+local.group(1)+'"',tag,count=1)
    return tag
   text=re.sub(r'<img\b[^>]*>',swap,text)
  else:
   for name in success:
    # JS photo manifest only, leaving external source attribution links intact.
    text=text.replace(json.dumps(SOURCES[name]),json.dumps('assets/images/'+name))
  path.write_text(text,encoding='utf-8')

def main():
 with ThreadPoolExecutor(max_workers=3) as pool: results=dict(pool.map(download,SOURCES.items()))
 success={name for name,ok in results.items() if ok};rewrite(success)
 print('Local:',', '.join(sorted(success)) or 'none');print('Missing:',', '.join(sorted(set(SOURCES)-success)) or 'none')
 return int(len(success)!=len(SOURCES))
if __name__=='__main__': sys.exit(main())
