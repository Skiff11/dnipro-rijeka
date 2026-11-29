#!/usr/bin/env python3
"""Update public YouTube snapshot for the static GitHub Pages social hub."""
from __future__ import annotations
import datetime as dt
import html
import json
import re
import sys
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "preview" / "social-data.json"
HANDLE = "UKPDDnjiproRijeka"
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36"

def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers={
        "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9",
        "Accept": "text/html,application/xml,application/atom+xml;q=0.9,*/*;q=0.8"
    })
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read().decode("utf-8", "replace")

def resolve_channel(page: str) -> str | None:
    patterns = [
        r'"channelId"\s*:\s*"(UC[A-Za-z0-9_-]{22})"',
        r'"externalId"\s*:\s*"(UC[A-Za-z0-9_-]{22})"',
        r'<meta[^>]+itemprop="channelId"[^>]+content="(UC[A-Za-z0-9_-]{22})"',
        r'"browseId"\s*:\s*"(UC[A-Za-z0-9_-]{22})"',
        r'youtube\.com/channel/(UC[A-Za-z0-9_-]{22})'
    ]
    for pattern in patterns:
        m = re.search(pattern, page)
        if m:
            return m.group(1)
    return None

def meta_value(page: str, prop: str) -> str | None:
    for m in re.finditer(r"<meta\s+[^>]*>", page, re.I):
        tag = m.group(0)
        if f'property="{prop}"' not in tag and f'name="{prop}"' not in tag:
            continue
        val = re.search(r'content="([^"]+)"', tag)
        if val:
            return html.unescape(val.group(1))
    return None

def from_feed(xml_text: str) -> dict | None:
    root = ET.fromstring(xml_text)
    entry = root.find('{http://www.w3.org/2005/Atom}entry')
    if entry is None:
        return None
    vid = entry.findtext('{http://www.youtube.com/xml/schemas/2015}videoId')
    if not vid or not re.fullmatch(r'[a-zA-Z0-9_-]{11}', vid):
        return None
    title = entry.findtext('{http://www.w3.org/2005/Atom}title') or 'YouTube video'
    published = entry.findtext('{http://www.w3.org/2005/Atom}published')
    return {"id": vid, "title": title, "published": published,
            "url": "https://www.youtube.com/watch?v=" + vid}

def from_videos_page(page: str) -> dict | None:
    m = re.search(r'"videoRenderer":\{"videoId":"([A-Za-z0-9_-]{11})"[\s\S]{0,2200}?"title":\{"runs":\[\{"text":"((?:\\.|[^"\\])*)"', page)
    if not m:
        return None
    vid, escaped = m.groups()
    try:
        title = json.loads('"' + escaped + '"')
    except json.JSONDecodeError:
        title = 'YouTube video'
    return {"id": vid, "title": title, "published": None,
            "url": "https://www.youtube.com/watch?v=" + vid}

def main() -> int:
    state = json.loads(DATA.read_text(encoding="utf-8"))
    yt = state.setdefault("youtube", {})
    yt.setdefault("channel_url", "https://www.youtube.com/@" + HANDLE)
    channel_id = yt.get("channel_id")
    now = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
    errors = []
    try:
        page = fetch("https://www.youtube.com/@" + HANDLE)
        channel_id = resolve_channel(page) or channel_id
        if channel_id:
            yt["channel_id"] = channel_id
        title = meta_value(page, 'og:title')
        avatar = meta_value(page, 'og:image')
        if title:
            yt["channel_title"] = title
        if avatar and avatar.startswith('https://'):
            yt["avatar_url"] = avatar
    except (OSError, urllib.error.URLError, ValueError) as exc:
        errors.append('channel page: ' + str(exc))
    video = None
    if channel_id:
        try:
            video = from_feed(fetch('https://www.youtube.com/feeds/videos.xml?channel_id=' + channel_id))
        except (OSError, urllib.error.URLError, ValueError, ET.ParseError) as exc:
            errors.append('uploads feed: ' + str(exc))
    if video is None:
        try:
            video = from_videos_page(fetch('https://www.youtube.com/@' + HANDLE + '/videos'))
        except (OSError, urllib.error.URLError, ValueError) as exc:
            errors.append('videos page: ' + str(exc))
    yt["last_checked"] = now
    if video:
        yt["video"] = video
        yt["last_success"] = now
        state["updated_at"] = now
        print('Fetched latest YouTube video:', video['id'], video['title'])
    else:
        print('YouTube update unavailable; retaining last verified video.', '; '.join(errors), file=sys.stderr)
    # Current Facebook URL is a Group, not a Page. No supported official group feed.
    state['facebook'] = {"type": "group", "url": "https://www.facebook.com/share/g/1DWaWAJCNk/",
                          "page_url": None, "posts": [], "automated_feed_supported": False}
    DATA.write_text(json.dumps(state, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    return 0

if __name__ == '__main__':
    raise SystemExit(main())
