"""Fast CI smoke test for the generated static site (no extra packages)."""
from pathlib import Path
import re
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[2]
html = (ROOT / 'index.html').read_text(encoding='utf-8')
assert len(html.encode('utf-8')) < 2_000_000, 'HTML too large for Googlebot'
assert 'data:image/' not in html.lower(), 'Inline images remain'
assert '<link rel="canonical"' in html
assert 'application/ld+json' in html and 'name="robots"' in html
assert '<title>«Дніпро» — Рієка | Українське культурне товариство в Хорватії</title>' in html, 'Short-name SEO title was lost'
assert 'Дніпро-Рієка' in html and 'Dnjipro Rijeka' in html, 'Organization naming variants missing'
assert '«Дніпро»' in html and 'Рієка' in html, 'Organization name missing'

assert '<link rel="icon" type="image/png" sizes="192x192" href="https://dniprorijeka.com/favicon.png">' in html, 'Canonical crest favicon missing'
# The first portion of <head> must contain actual newlines, not visible "\n" strings.
head_prefix = html.split('<head>', 1)[1].split('<script>', 1)[0]
assert '\\n' not in head_prefix, 'Literal newline escape was inserted into HTML head'
assert 'href="favicon.png"' not in head_prefix, 'Duplicate relative favicon declaration'
assert (ROOT / 'CNAME').read_text(encoding='utf-8').strip() == 'dniprorijeka.com'
assert '<link rel="canonical" href="https://dniprorijeka.com/">' in html
assert '<meta name="robots" content="index, follow, max-image-preview:large">' in html
assert 'content="noindex' not in html
assert 'src="preview/app.js?' in html and 'src="preview/social-panel.js?' in html
assert (ROOT / 'preview/social-panel.js').is_file()
assert 'https://skiff11.github.io/dnipro-rijeka/' not in html
assert (ROOT / 'favicon.png').is_file(), 'Official crest favicon file missing'
assert 'dn-website-identity' in html, 'WebSite identity metadata missing'
assert 'Віктор Камінський' in html and 'Віталій Клок' in html, 'Participants missing'
assert 'page-uchasnyky-orhanizatsiyi' in html, 'Participants page missing'
assert 'page-istoriya' in html or 'Історія створення' in html, 'History page missing'
images = sorted(set(re.findall(r'assets/images/[0-9a-f]{16}[.](?:png|jpg|gif|webp|svg|avif)', html)))
assert len(images) >= 100, f'Too few image links: {len(images)}'
missing = [path for path in images if not (ROOT / path).is_file()]
assert not missing, f'Missing images: {missing[:5]}'
ET.parse(ROOT / 'sitemap.xml')
assert (ROOT / '.nojekyll').exists()
print('SEO STATIC TEST PASSED:', len(images), 'linked assets;', len(html.encode('utf-8')), 'HTML bytes')

# Icon dimensions and alpha channel are critical: favicon must be a round
# organization's emblem with transparent corners, never a solid white square.
from PIL import Image
for icon_path, expected_side in [
    ("favicon.png", 192),
    ("assets/icons/favicon-48x48.png", 48),
    ("assets/icons/favicon-32x32.png", 32),
    ("assets/icons/android-chrome-192x192.png", 192),
    ("assets/icons/android-chrome-512x512.png", 512),
    ("assets/icons/apple-touch-icon.png", 180),
]:
    with Image.open(ROOT / icon_path) as logo:
        assert logo.size == (expected_side, expected_side), icon_path
        alpha = logo.convert("RGBA").getchannel("A")
        assert alpha.getpixel((0, 0)) == 0, f"{icon_path} has a square backdrop"
        assert alpha.getpixel((expected_side // 2, expected_side // 2)) == 255, f"{icon_path} center is transparent"
