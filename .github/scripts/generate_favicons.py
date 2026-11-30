"""Generate transparent circular favicon assets from the official organization crest.

This intentionally preserves the artwork; only removes the square backdrop outside
the emblem and resizes the same artwork for browser / search / app icons.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageChops

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "assets" / "images" / "800bde911ee5bca5.webp"
ICON_DIR = ROOT / "assets" / "icons"

if not SOURCE.is_file():
    raise FileNotFoundError(f"Missing official crest: {SOURCE}")
ICON_DIR.mkdir(parents=True, exist_ok=True)
crest = Image.open(SOURCE).convert("RGBA")
if crest.width != crest.height:
    raise ValueError("Official crest must be square before circular masking")

# High-resolution antialiased circle. Keep white INSIDE the round insignia;
# pixels OUTSIDE the outer blue ring have alpha=0, not an opaque white square.
factor = 4
w, h = crest.size
inset = round(w * 0.021 * factor)
mask_large = Image.new("L", (w * factor, h * factor), 0)
ImageDraw.Draw(mask_large).ellipse(
    (inset, inset, w * factor - inset, h * factor - inset), fill=255
)
mask = mask_large.resize(crest.size, Image.Resampling.LANCZOS)
crest.putalpha(ImageChops.multiply(crest.getchannel("A"), mask))

def save_png(path, n):
    path.parent.mkdir(parents=True, exist_ok=True)
    crest.resize((n, n), Image.Resampling.LANCZOS).save(
        path, format="PNG", optimize=True
    )

save_png(ROOT / "favicon.png", 192)
for filename, side in (
    ("favicon-16x16.png", 16),
    ("favicon-32x32.png", 32),
    ("favicon-48x48.png", 48),
    ("apple-touch-icon.png", 180),
    ("android-chrome-192x192.png", 192),
    ("android-chrome-512x512.png", 512),
    ("crest-share.png", 512),
):
    save_png(ICON_DIR / filename, side)

ico_image = crest.resize((256, 256), Image.Resampling.LANCZOS)
for target in (ROOT / "favicon.ico", ICON_DIR / "favicon.ico"):
    ico_image.save(
        target,
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)],
    )

for path in (ROOT / "favicon.png", ICON_DIR / "favicon-48x48.png", ICON_DIR / "android-chrome-512x512.png"):
    with Image.open(path) as icon:
        if icon.convert("RGBA").getpixel((0, 0))[3] != 0:
            raise AssertionError(f"Nontransparent corner in {path}")
print("Created transparent round emblem favicons from", SOURCE.relative_to(ROOT))
