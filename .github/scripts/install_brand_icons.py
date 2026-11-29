#!/usr/bin/env python3
"""Generate browser and search favicons from the site's existing organisation crest.
Never accesses the inactive redesign/ folder or the public /preview/ UI.
"""
from pathlib import Path
from PIL import Image
import json

root = Path(__file__).resolve().parents[2]
source = root / "assets/images/800bde911ee5bca5.webp"
if not source.is_file():
    raise SystemExit("Missing original organisation crest " + str(source))
icons = root / "assets/icons"
icons.mkdir(parents=True, exist_ok=True)
img = Image.open(source).convert("RGBA")
side = max(img.size)
canvas = Image.new("RGBA", (side,side), (255,255,255,255))
canvas.alpha_composite(img, ((side-img.width)//2,(side-img.height)//2))
canvas = canvas.convert("RGB")
for name, size in [
    ("favicon-16x16.png",16),("favicon-32x32.png",32),
    ("favicon-48x48.png",48),("apple-touch-icon.png",180),
    ("android-chrome-192x192.png",192),
    ("android-chrome-512x512.png",512),("crest-share.png",512)
]:
    canvas.resize((size,size),Image.Resampling.LANCZOS).save(icons/name,"PNG",optimize=True)
for dest in [icons/"favicon.ico",root/"favicon.ico"]:
    canvas.save(dest,sizes=[(16,16),(32,32),(48,48)])
manifest = {
  "name":"«Дніпро» — Рієка", "short_name":"Dnipro Rijeka",
  "icons":[
    {"src":"/dnipro-rijeka/assets/icons/android-chrome-192x192.png","sizes":"192x192","type":"image/png"},
    {"src":"/dnipro-rijeka/assets/icons/android-chrome-512x512.png","sizes":"512x512","type":"image/png"}
  ],
  "theme_color":"#101c31","background_color":"#ffffff","display":"standalone"
}
(root/"site.webmanifest").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
index=root/"index.html"
html=index.read_text(encoding="utf-8")
at=html.find("</head>")
if at==-1: raise SystemExit("HTML head not found")
head=html[:at]
canonical='<link rel="canonical" href="https://skiff11.github.io/dnipro-rijeka/">'
if canonical not in head: raise SystemExit("Unexpected canonical URL: refusing to edit")
marker="<!-- Dnipro branded favicon and mobile icons -->"
if marker not in head:
    links = """<!-- Dnipro branded favicon and mobile icons -->
<link rel="icon" href="/dnipro-rijeka/favicon.ico" sizes="any">
<link rel="icon" type="image/png" href="/dnipro-rijeka/assets/icons/favicon-48x48.png" sizes="48x48">
<link rel="icon" type="image/png" href="/dnipro-rijeka/assets/icons/favicon-32x32.png" sizes="32x32">
<link rel="apple-touch-icon" href="/dnipro-rijeka/assets/icons/apple-touch-icon.png" sizes="180x180">
<link rel="manifest" href="/dnipro-rijeka/site.webmanifest">
<meta name="theme-color" content="#101c31">
"""
    head=head.replace(canonical,canonical+"\n"+links,1)
old="https://skiff11.github.io/dnipro-rijeka/assets/images/800bde911ee5bca5.webp"
new="https://skiff11.github.io/dnipro-rijeka/assets/icons/crest-share.png"
head=head.replace(old,new)
index.write_text(head+html[at:],encoding="utf-8")
print("Branded icons ready; production markup preserved; redesign/ untouched.")
