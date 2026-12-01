"""Turn inline images into real files and add SEO metadata for GitHub Pages.

This modifies the checked out public site in place and is safe to rerun.
"""
from pathlib import Path
import base64
import hashlib
import html
import json
import re

ROOT = Path(__file__).resolve().parents[2]
IMAGES = ROOT / 'assets' / 'images'
IMAGES.mkdir(parents=True, exist_ok=True)
INDEX = ROOT / 'index.html'
text = INDEX.read_text(encoding='utf-8')
text = text.replace('https://skiff11.github.io/dnipro-rijeka/', 'https://dniprorijeka.com/')
text = text.replace('/dnipro-rijeka/favicon.png', 'favicon.png')
text = text.replace('/dnipro-rijeka/assets/icons/', 'assets/icons/')
base_url = 'https://dniprorijeka.com/'

pattern = re.compile(r'data:image/(png|jpeg|jpg|webp|gif|svg\+xml|avif);base64,([A-Za-z0-9+/=]+)', re.I)


def externalize(match):
    extension = {'jpeg': 'jpg', 'svg+xml': 'svg'}.get(match.group(1).lower(), match.group(1).lower())
    data = base64.b64decode(match.group(2), validate=True)
    filename = hashlib.sha256(data).hexdigest()[:16] + '.' + extension
    path = IMAGES / filename
    if not path.exists():
        path.write_bytes(data)
    return 'assets/images/' + filename


text, extracted = pattern.subn(externalize, text)
if 'data:image/' in text.lower():
    raise RuntimeError('One or more embedded images were not converted; stopping to prevent a partial deployment')

seo_title = '«Дніпро» — Рієка | Українське культурне товариство в Хорватії'
seo_description = 'Українське культурно-просвітнє товариство «Дніпро» — Рієка в Хорватії. Історія організації, учасники, концерти, культурні події та українські традиції.'

text, title_changes = re.subn(r'<title>.*?</title>', '<title>' + html.escape(seo_title) + '</title>',
                              text, count=1, flags=re.S | re.I)
text, description_changes = re.subn(r'<meta\s+name="description"\s+content="[^"]*"\s*/?>',
                                    '<meta name="description" content="' + html.escape(seo_description, quote=True) + '">',
                                    text, count=1, flags=re.I)
if title_changes != 1 or description_changes != 1:
    raise RuntimeError('Cannot find the expected HTML title and description')

# Keep the Open Graph metadata consistent whenever the editor build regenerates HTML.
# Do not erase existing favicon, branding, structured data or custom SEO snippets.
for prop, value in [('og:title', seo_title), ('og:description', seo_description),
                    ('og:site_name', '«Дніпро» — Рієка')]:
    meta_pattern = r'(<meta\s+property="' + re.escape(prop) + r'"\s+content=")[^"]*(")'
    text, _ = re.subn(meta_pattern,
                     lambda m: m.group(1) + html.escape(value, quote=True) + m.group(2),
                     text, count=1, flags=re.I)


# Match the website's own language manager so it won't revert the SEO metadata on load.
text = text.replace('«Дніпро»-Рієка | Українська культура в Хорватії', seo_title)
text = text.replace('Українська культурна спільнота «Дніпро»-Рієка в Хорватії: події, новини, культура та історії громади.', seo_description)
text = text.replace('Українська культурна спільнота «Дніпро»-Рієка в Хорватії', seo_description)

if 'rel="canonical"' not in text:
    logo_matches = re.findall(r'(?is)<img[^>]*?alt="Логотип організації"[^>]*?src="([^"]+)', text)
    logo = logo_matches[0] if logo_matches else None
    if not logo:
        image_matches = re.findall(r'<img[^>]*src="(assets/images/[^"]+)"', text)
        logo = image_matches[0] if image_matches else ''
    absolute_logo = base_url + logo if logo and not logo.startswith('http') else (logo or base_url)
    organization = {
        '@context': 'https://schema.org', '@type': 'Organization',
        'name': '«Дніпро» — Рієка',
        'alternateName': ['Дніпро Рієка', 'Дніпро-Рієка', 'Dnipro Rijeka', 'Dnjipro Rijeka'],
        'url': base_url,
        'description': 'Українська культурна спільнота в Рієці, Хорватія. Підтримка української мови, культури і традицій через події, творчість і освіту.',
        'logo': absolute_logo,
        'areaServed': {'@type': 'Place', 'name': 'Rijeka, Croatia'},
        'sameAs': ['https://www.youtube.com/@UKPDDnjiproRijeka', 'https://www.facebook.com/share/g/1DWaWAJCNk/'],
    }
    seo_head = '\n'.join([
        '<!-- DNIPRO SEO v1: images stored as standalone assets for search crawlers -->',
        '<link rel="canonical" data-dn-seo="v1" href="' + base_url + '">',
        '<meta name="robots" content="index, follow, max-image-preview:large">',
        '<meta property="og:type" content="website">',
        '<meta property="og:locale" content="uk_UA">',
        '<meta property="og:site_name" content="Дніпро Рієка">',
        '<meta property="og:title" content="' + html.escape(seo_title, quote=True) + '">',
        '<meta property="og:description" content="' + html.escape(seo_description, quote=True) + '">',
        '<meta property="og:url" content="' + base_url + '">',
        '<meta property="og:image" content="' + absolute_logo + '">',
        '<meta name="twitter:card" content="summary">',
        '<script type="application/ld+json">' + json.dumps(organization, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + '</script>',
    ])
    if '<head>' not in text:
        raise RuntimeError('Missing HTML head')
    text = text.replace('<head>', '<head>\n' + seo_head + '\n', 1)


# Keep the official canonical-domain crest favicon discoverable.
# Older SEO builds inserted a second favicon followed by the two VISIBLE
# characters \n in <head>. Remove that legacy artifact on every export.
legacy_favicon = '<link rel="icon" type="image/png" sizes="192x192" href="favicon.png">'
text = text.replace(legacy_favicon + '\\n', '')
text = text.replace(legacy_favicon + '\n', '')
canonical_favicon = '<link rel="icon" type="image/png" sizes="192x192" href="' + base_url + 'favicon.png">'
if canonical_favicon not in text:
    if '<head>' not in text:
        raise RuntimeError('Missing HTML head')
    text = text.replace('<head>', '<head>\n' + canonical_favicon + '\n', 1)

# Characters outside metadata tags can implicitly open the body before <body>.
# Preserve escapes inside comments, raw text elements and quoted attributes.
head_markup = re.compile(
    r'''(<!--.*?-->|<(?P<raw>script|style|title|noscript)\b[^>]*>.*?</(?P=raw)\s*>|'''
    r'''<(?:"[^"]*"|'[^']*'|[^'">])*>)|\\n''',
    re.I | re.S,
)
head_end = re.search(r'</head\s*>', text, re.I)
if head_end is None:
    raise RuntimeError('Missing HTML head end tag')
text = head_markup.sub(lambda match: match.group(1) or '\n', text[:head_end.end()]) + text[head_end.end():]
text = re.sub(r'(<body\b[^>]*>)((?:\s|\\n)+)',
              lambda match: match[1] + match[2].replace('\\n', '\n'), text, count=1, flags=re.I)

# Google supports data-nosnippet on div, span and section. Keep the controls
# available for visitors and exclude only their text from search snippets.
text = text.replace('<div id="dnNativeLanguageDock"', '<div data-nosnippet id="dnNativeLanguageDock"')
text = text.replace("w.setAttribute('translate','no');\n  w.innerHTML=",
                    "w.setAttribute('translate','no');w.setAttribute('data-nosnippet','');\n  w.innerHTML=")
text = re.sub(r'(<button class="site-theme-toggle"[^>]*>)([^<]+)(</button>)',
              r'\1<span data-nosnippet>\2</span>\3', text)
text = text.replace('preview/app.js?v=20261130v48-foundation-back-wave',
                    'preview/app.js?v=20261201-snippet-controls')

# WebSite identity is useful to other crawlers. Google's automatic site-name
# system does not support separate subdirectory names on shared GitHub Pages hosts.
website_info = {
    '@context': 'https://schema.org', '@type': 'WebSite',
    'name': '«Дніпро» — Рієка',
    'alternateName': ['Дніпро Рієка', 'Дніпро-Рієка', 'Dnipro Rijeka', 'Dnjipro Rijeka'],
    'url': base_url, 'inLanguage': ['uk', 'hr', 'en'],
}
if 'id="dn-website-identity"' not in text:
    identity = '<script id="dn-website-identity" type="application/ld+json">' + json.dumps(
        website_info, ensure_ascii=False, separators=(',', ':')
    ).replace('</', '<\\/') + '</script>'
    text = text.replace('<head>', '<head>\n' + identity + '\n', 1)

if len(text.encode('utf-8')) >= 2_000_000:
    raise RuntimeError('Optimized HTML is still >= 2 MB; refusing to publish')

INDEX.write_text(text, encoding='utf-8')
(ROOT / 'sitemap.xml').write_text('''<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://dniprorijeka.com/</loc>
  </url>
</urlset>
''', encoding='utf-8')
(ROOT / '.nojekyll').touch()
if not (ROOT / 'README-SEO.txt').exists():
    (ROOT / 'README-SEO.txt').write_text('''Дніпро — Рієка: SEO для GitHub Pages

Сайт: https://skiff11.github.io/dnipro-rijeka/
Sitemap: https://skiff11.github.io/dnipro-rijeka/sitemap.xml

Для Google Search Console:
1. Добавьте ресурс типа URL prefix с адресом сайта выше.
2. Скачайте googleXXXXXXXX.html из Search Console и разместите его рядом с index.html.
3. В Search Console подтвердите владение сайтом.
4. Отправьте URL Sitemap и запросите индексацию главной страницы.

Страница хранит фотографии в папке assets/images, поэтому index.html теперь меньше 2 МБ.
Не удаляйте папку assets/images. Экспорт из визуального редактора может вернуть большие
встроенные фотографии: в этом случае следует снова выполнить этот SEO-скрипт.
Подстраницы открываются внутри одной HTML-страницы и не индексируются отдельно.
''', encoding='utf-8')
print('SEO build complete: extracted', extracted, 'image references; assets:', len(list(IMAGES.iterdir())),
      '; HTML bytes:', INDEX.stat().st_size)
