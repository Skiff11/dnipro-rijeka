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
assert 'dn-short-name' in html, 'Natural visible reference to short name was lost'
assert 'href="/dnipro-rijeka/favicon.png"' in html, 'Official crest favicon missing'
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
