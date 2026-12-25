"""Build the logo into the page, so it never needs its own download.
Usage, from the project root: python3 scripts/art/logo.py public/brand/dough-beirut-logo.png
Only resizes the file. Never recolors or redraws it."""
import sys, io, base64
from PIL import Image
im = Image.open(sys.argv[1]); im = im.convert('RGBA' if 'A' in im.getbands() else 'RGB')
w = 312; h = round(w * im.height / im.width); b = io.BytesIO()
im.resize((w, h), Image.LANCZOS).save(b, 'WEBP', quality=88, method=6)
open('src/data/logo.ts', 'w').write(
    '/** Made by scripts/art/logo.py. Do not edit by hand. */\n'
    f"export const logo = {{ width: {w}, height: {h}, src: 'data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}' }};\n")
print(len(b.getvalue()) // 1024, 'KB')
