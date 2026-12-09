"""Make a portable HTML demo for Google Drive. No third-party packages needed."""
from pathlib import Path
import base64
import mimetypes
import re
import sys

root = Path(__file__).resolve().parent.parent
output = Path(sys.argv[1]) if len(sys.argv) > 1 else root.parent / 'Abhiyanta-V5-subtle.html'
html = (root / 'index.html').read_text(encoding='utf-8')
css = (root / 'css/style.css').read_text(encoding='utf-8')
js = (root / 'js/main.js').read_text(encoding='utf-8')
html = html.replace('<link rel="stylesheet" href="css/style.css?v=5-subtle-1">', '<style>\n' + css + '\n</style>')
html = html.replace('<script src="js/main.js?v=5-subtle-1" defer></script>', '')
html = html.replace('</body>', '<script>\n' + js + '\n</script>\n</body>')
html = html.replace('href="index.html"', 'href="#top"').replace('<body>', '<body id="top">')
credits = (root / 'credits.html').read_text(encoding='utf-8').split('<div class="dialog-prose">', 1)[1].split('</div>',1)[0]
html = html.replace('href="credits.html"', 'href="#asset-credits"')
html = html.replace('</footer>', '</footer><details id="asset-credits" style="margin:16px 0;padding:12px;border:1px solid var(--line)"><summary style="cursor:pointer">Asset credits &amp; demo status</summary><div class="dialog-prose">'+credits+'</div></details>')
html = html.replace('href="#asset-credits"', 'href="#asset-credits" onclick="document.getElementById(\'asset-credits\').open=true"')
# Embed any actual local image assets; remote URLs remain references with CSS fallbacks.
def embed(match):
    path = root / match.group(2)
    if not path.is_file():
        return match.group(0)
    mime = mimetypes.guess_type(path.name)[0] or 'application/octet-stream'
    return match.group(1) + '="data:' + mime + ';base64,' + base64.b64encode(path.read_bytes()).decode('ascii') + '"'
html = re.sub(r'\b(src|href)="(assets/images/[^"\s]+)"', embed, html)
output.write_text(html, encoding='utf-8')
print(output)
