#!/usr/bin/env python3
"""Fetch the newest public Facebook group post into the static preview JSON.

Run on GitHub Actions. SOCIALCRAWL_API_KEY is read from Actions secrets, never
written to disk, rendered in the browser, or checked into this repository.

SocialCrawl API: GET /v1/facebook/group/posts (sort_by=CHRONOLOGICAL).
The endpoint uses a third-party public-data extractor, not Meta's retired Groups API.
"""
from __future__ import annotations

import datetime as dt
import json
import os
import re
import sys
import time
import uuid
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
JSON_FILE = ROOT / "preview" / "social-data.json"
DEFAULT_GROUP_URL = "https://www.facebook.com/groups/611586899868948/"
API = "https://www.socialcrawl.dev/v1/facebook/group/posts"


def stamp() -> str:
    return dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")


def facebook_post_url(value: object) -> str | None:
    if not isinstance(value, str) or not value.startswith("https://"):
        return None
    parsed = urllib.parse.urlsplit(value)
    domain = (parsed.hostname or "").lower()
    if domain == "facebook.com" or domain.endswith(".facebook.com"):
        return value
    return None


def facebook_image_url(value: object) -> str | None:
    if isinstance(value, list):
        for item in value:
            result = facebook_image_url(item)
            if result:
                return result
        return None
    if not isinstance(value, str) or not value.startswith("https://"):
        return None
    domain = (urllib.parse.urlsplit(value).hostname or "").lower()
    if domain == "fbcdn.net" or domain.endswith(".fbcdn.net") or domain in (
        "facebook.com", "www.facebook.com", "scontent.xx.fbcdn.net"
    ):
        return value
    return None


def post_from_item(item: object) -> dict | None:
    if not isinstance(item, dict):
        return None
    post = item.get("post") or item
    if not isinstance(post, dict):
        return None
    flags = post.get("flags") or {}
    if isinstance(flags, dict) and flags.get("deleted") is True:
        return None
    url = facebook_post_url(post.get("url") or post.get("postUrl"))
    if not url:
        return None
    content = post.get("content") or {}
    if isinstance(content, str):
        content = {"text": content}
    if not isinstance(content, dict):
        content = {}
    author = post.get("author") or {}
    if not isinstance(author, dict):
        author = {}
    date = post.get("published_at") or post.get("publishedAt") or post.get("time")
    if not isinstance(date, str):
        date = None
    image = facebook_image_url(
        content.get("media_urls") or content.get("thumbnail_url")
        or post.get("image") or post.get("image_url")
    )
    text = content.get("text") or post.get("text") or ""
    return {
        "id": str(post.get("id") or url.rsplit("/", 2)[-2])[:100],
        "url": url,
        "text": str(text)[:4000],
        "published_at": date,
        "author_name": str(author.get("display_name") or author.get("name") or "")[:100],
        "image_url": image,
    }


def timestamp_of(post: dict) -> float:
    raw = post.get("published_at")
    if not raw:
        return 0.0
    try:
        return dt.datetime.fromisoformat(raw.replace("Z", "+00:00")).timestamp()
    except (TypeError, ValueError, OverflowError):
        return 0.0


def choose_latest(items: list) -> dict | None:
    valid = [p for item in items if (p := post_from_item(item)) is not None]
    # Feed is requested chronologically; sorting parsed dates also avoids pinned posts
    # being confused with the newest publication.
    return max(valid, key=timestamp_of) if valid else None


def canonical_group_url(url: str) -> str | None:
    """SocialCrawl requires the group page, not Facebook's share/g redirect."""
    parsed = urllib.parse.urlsplit(url)
    host = (parsed.hostname or "").lower()
    if host not in ("facebook.com", "www.facebook.com", "m.facebook.com"):
        return None
    match = re.fullmatch(r"/groups/([A-Za-z0-9._-]+)/?", parsed.path)
    if not match:
        return None
    return "https://www.facebook.com/groups/" + match.group(1) + "/"


def resolve_share_url(url: str) -> str | None:
    """Follow Facebook's public link redirects without login or private cookies."""
    canonical = canonical_group_url(url)
    if canonical:
        return canonical
    if "/share/g/" not in urllib.parse.urlsplit(url).path:
        return None
    req = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/125.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml",
    })
    try:
        with urllib.request.urlopen(req, timeout=12) as response:
            destination = canonical_group_url(response.url)
            if destination:
                return destination
            # Some public group share links perform a meta-refresh.
            body = response.read(250000).decode("utf-8", "replace")
            match = re.search(r"https?://(?:www\.)?facebook\.com/groups/[A-Za-z0-9._-]+", body)
            if match:
                return canonical_group_url(match.group(0))
    except (OSError, ValueError):
        pass
    return None


def fetch_socialcrawl(api_key: str, group_url: str) -> list:
    # Numeric group_id is accepted directly by SocialCrawl and avoids
    # ambiguous share links. One request = one public feed page.
    canonical = canonical_group_url(group_url)
    group_key = canonical.rstrip("/").rsplit("/", 1)[-1] if canonical else ""
    params = urllib.parse.urlencode({
        **({"group_id": group_key} if group_key.isdigit() else {"url": group_url}),
        "sort_by": "CHRONOLOGICAL"
    })
    request_id = str(uuid.uuid4())
    endpoint = API + "?" + params
    for attempt in range(3):
        req = urllib.request.Request(endpoint, headers={
            "x-api-key": api_key,
            "Idempotency-Key": request_id,
            "Accept": "application/json",
            "User-Agent": "Dnipro-Rijeka-Website-Social-Sync/1.0",
        })
        try:
            with urllib.request.urlopen(req, timeout=45) as response:
                result = json.loads(response.read(2_000_000).decode("utf-8"))
            if result.get("success") is not True:
                raise RuntimeError("SocialCrawl returned success=false")
            data = result.get("data") or {}
            if not isinstance(data, dict) or not isinstance(data.get("items"), list):
                raise ValueError("API response does not contain data.items")
            return data["items"]
        except urllib.error.HTTPError as ex:
            # Inspect the safe API error envelope, without revealing credentials.
            try:
                error_body = json.loads(ex.read(12000).decode("utf-8", "replace"))
            except (ValueError, UnicodeDecodeError):
                error_body = {}
            error = error_body.get("error") or {}
            kind = str(error.get("type") or error.get("code") or "UNKNOWN")[:80]
            message = str(error.get("message") or "")[:180]
            request_id_from_api = str(error_body.get("request_id") or "")[:100]
            if ex.code in (429, 500, 502, 503, 504) and error.get("retryable", True) and attempt < 2:
                time.sleep(min(12, (2 ** attempt) * 2))
                continue
            raise RuntimeError(f"Facebook API HTTP {ex.code} {kind}: {message} request_id={request_id_from_api}") from ex
    raise RuntimeError("Facebook API unavailable after retries")


def save(state: dict) -> None:
    JSON_FILE.write_text(json.dumps(state, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main() -> int:
    if "--self-test" in sys.argv:
        example = {"post": {"id": "123", "url": "https://www.facebook.com/groups/1/posts/123/",
                            "content": {"text": "Public group event", "media_urls": None},
                            "published_at": "2026-11-30T10:00:00Z",
                            "author": {"display_name": "Public author"}}}
        chosen = choose_latest([example])
        assert chosen and chosen["text"] == "Public group event"
        assert chosen["published_at"] == "2026-11-30T10:00:00Z"
        assert not facebook_post_url("https://example.com/invalid")
        assert canonical_group_url("https://www.facebook.com/groups/2204685680") == "https://www.facebook.com/groups/2204685680/"
        assert canonical_group_url(DEFAULT_GROUP_URL) == DEFAULT_GROUP_URL
        print("Facebook parser self-test passed.")
        return 0

    state = json.loads(JSON_FILE.read_text(encoding="utf-8"))
    fb = state.setdefault("facebook", {})
    fb["type"] = "group"
    fb["url"] = DEFAULT_GROUP_URL
    group_url = os.environ.get("FACEBOOK_GROUP_URL", "").strip() or DEFAULT_GROUP_URL
    key = os.environ.get("SOCIALCRAWL_API_KEY", "").strip()
    if not key:
        fb["sync_status"] = "needs_api_key"
        save(state)
        print("Facebook: waiting for SOCIALCRAWL_API_KEY Actions secret.")
        return 0

    fb["last_checked"] = stamp()
    group_canonical = resolve_share_url(group_url)
    if not group_canonical:
        fb["sync_status"] = "needs_group_url"
        # Avoid spending API credits on a known unsupported share/g link.
        save(state)
        print("Facebook: group share link cannot be resolved to a normal /groups/ URL. "
              "Set Actions variable FACEBOOK_GROUP_URL to the group's full URL from the browser.")
        return 0
    fb["canonical_url"] = group_canonical
    try:
        rows = fetch_socialcrawl(key, group_canonical)
        latest = choose_latest(rows)
        if latest:
            fb["last_post"] = latest
            fb["last_success"] = stamp()
            fb["sync_status"] = "ok"
            print("Facebook: found public post", latest["id"], latest["published_at"])
        else:
            fb["sync_status"] = "no_visible_posts"
            print("Facebook: no accessible group posts returned; kept previous snapshot.")
    except (OSError, ValueError, RuntimeError) as exc:
        fb["sync_status"] = "unavailable"
        # Retain last successfully fetched post, but don't claim it is fresh.
        print("Facebook sync unavailable:", type(exc).__name__, str(exc)[:200], file=sys.stderr)
    save(state)
    return 0


if __name__ == "__main__":
    sys.exit(main())
